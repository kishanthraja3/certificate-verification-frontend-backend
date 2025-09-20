#!/usr/bin/env python3
"""
Unified certificate verification script that efficiently determines and runs the appropriate pipeline.
This script optimizes performance by:
1. Quick metadata check for PDFs
2. Parallel processing where possible
3. Early exit strategies
4. Optimized resource usage
"""

import os, sys, json, argparse, time
from pathlib import Path

# Add current directory to path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def quick_pdf_metadata_check(pdf_path, base_path=None):
    """Quick check for PDF metadata without full signature verification."""
    try:
        import pikepdf
        with pikepdf.Pdf.open(pdf_path) as pdf:
            # Check for actual digital signature metadata, not just any metadata
            print(f"Checking PDF metadata for signatures: {pdf_path}", file=sys.stderr)
            
            # Check for signature-specific metadata in docinfo
            if pdf.docinfo:
                signed_meta = pdf.docinfo.get("/SignedMetaJSON")
                signature = pdf.docinfo.get("/Signature")
                if signed_meta or signature:
                    print(f"Found signature metadata in docinfo: {signed_meta or signature}", file=sys.stderr)
                    return True
            
            # Check for signature objects in the PDF
            if "/AcroForm" in pdf.Root and pdf.Root.AcroForm:
                acroform = pdf.Root.AcroForm
                if "/SigFlags" in acroform and acroform.SigFlags > 0:
                    print(f"Found SigFlags: {acroform.SigFlags}", file=sys.stderr)
                    return True
                
                # Check for signature fields
                if "/Fields" in acroform:
                    for field in acroform.Fields:
                        if field.get("/FT") == "/Sig":
                            print("Found signature field", file=sys.stderr)
                            return True
            
            # Check for signature objects in the PDF catalog
            if "/DSS" in pdf.Root:
                print("Found DSS (Document Security Store)", file=sys.stderr)
                return True
            
            # Check for signature objects in the PDF trailer
            if hasattr(pdf, 'trailer') and pdf.trailer:
                if "/Root" in pdf.trailer:
                    root = pdf.trailer["/Root"]
                    if "/AcroForm" in root and root["/AcroForm"]:
                        acroform = root["/AcroForm"]
                        if "/SigFlags" in acroform and acroform["/SigFlags"] > 0:
                            print(f"Found SigFlags in trailer: {acroform['/SigFlags']}", file=sys.stderr)
                            return True
            
            # If pikepdf doesn't detect it, try a quick signature verification check
            print("Pikepdf didn't detect signature, trying quick signature check", file=sys.stderr)
            try:
                import subprocess
                # Use base_path if provided, otherwise try to construct it
                if base_path:
                    public_key_path = os.path.join(base_path, 'keys', 'pub.pem')
                else:
                    public_key_path = os.path.join(os.path.dirname(pdf_path), '..', 'keys', 'pub.pem')
                
                result = subprocess.run([
                    sys.executable,
                    os.path.join(os.path.dirname(__file__), 'verify_signature.py'),
                    '--pdf-path', pdf_path,
                    '--public-key', public_key_path
                ], capture_output=True, text=True, timeout=5)
                
                if result.returncode == 0 or result.returncode == 1:  # 0 = valid, 1 = invalid but signed
                    try:
                        sig_result = json.loads(result.stdout)
                        # Only return true if there's actually a VALID signature with stored hash
                        if (sig_result.get('signed_present', False) and 
                            sig_result.get('stored_signed_hash') is not None and
                            sig_result.get('status') == 'valid'):
                            print(f"Quick signature check found VALID signature: {sig_result.get('status')}", file=sys.stderr)
                            return True
                        else:
                            print(f"Quick signature check found signature but not valid: {sig_result.get('status')}", file=sys.stderr)
                            return False
                    except:
                        pass
            except:
                pass
            
            print("No signature metadata found", file=sys.stderr)
            return False
    except Exception as e:
        print(f"Error checking PDF metadata: {e}", file=sys.stderr)
        return False

def run_signature_verification(pdf_path, base_path, original_hash=None):
    """Run signature verification pipeline."""
    try:
        print(f"Running signature verification for: {pdf_path}", file=sys.stderr)
        
        # Debug: Check if file exists and get its size
        if os.path.exists(pdf_path):
            file_size = os.path.getsize(pdf_path)
            print(f"File exists, size: {file_size} bytes", file=sys.stderr)
            
            # Calculate file hash for verification
            import hashlib
            with open(pdf_path, 'rb') as f:
                file_hash = hashlib.sha256(f.read()).hexdigest()
            print(f"File SHA256 hash: {file_hash[:16]}...", file=sys.stderr)
            
            # If original hash is provided, use it instead
            if original_hash:
                print(f"Using original hash: {original_hash[:16]}...", file=sys.stderr)
                print(f"Full original hash: {original_hash}", file=sys.stderr)
                file_hash = original_hash
        else:
            print(f"ERROR: File does not exist: {pdf_path}", file=sys.stderr)
            return {"status": "error", "message": "File not found"}
        
        from verify_signature import main as sig_main
        import tempfile
        import subprocess
        
        # Use subprocess for better control and timeout
        public_key = os.path.join(base_path, 'keys', 'pub.pem')
        if not os.path.exists(public_key):
            print(f"Public key not found at: {public_key}", file=sys.stderr)
            return {"status": "error", "message": "Public key not found"}
        
        print(f"Using public key: {public_key}", file=sys.stderr)
        
        # Build command with original hash if provided
        cmd = [
            sys.executable, 
            os.path.join(os.path.dirname(__file__), 'verify_signature.py'),
            '--pdf-path', pdf_path,
            '--public-key', public_key
        ]
        
        if original_hash:
            cmd.extend(['--original-hash', original_hash])
        
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
        
        print(f"Signature verification result: {result.returncode}", file=sys.stderr)
        print(f"Signature verification stdout: {result.stdout}", file=sys.stderr)
        print(f"Signature verification stderr: {result.stderr}", file=sys.stderr)
        
        if result.returncode == 0:
            return json.loads(result.stdout)
        else:
            return json.loads(result.stdout) if result.stdout else {"status": "error", "message": result.stderr}
    except subprocess.TimeoutExpired:
        return {"status": "error", "message": "Signature verification timeout"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

def run_qr_verification(file_path):
    """Run QR verification pipeline."""
    try:
        print(f"Running QR verification for: {file_path}", file=sys.stderr)
        import subprocess
        
        result = subprocess.run([
            sys.executable,
            os.path.join(os.path.dirname(__file__), 'verify_certificate_image.py'),
            file_path
        ], capture_output=True, text=True, timeout=20)
        
        print(f"QR verification result: {result.returncode}", file=sys.stderr)
        print(f"QR verification stdout: {result.stdout}", file=sys.stderr)
        print(f"QR verification stderr: {result.stderr}", file=sys.stderr)
        
        if result.returncode == 0:
            return json.loads(result.stdout)
        else:
            return json.loads(result.stdout) if result.stdout else {"status": "error", "message": result.stderr}
    except subprocess.TimeoutExpired:
        return {"status": "error", "message": "QR verification timeout"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

def run_legacy_verification(file_path, base_path):
    """Run legacy verification pipeline."""
    try:
        print(f"Running legacy verification for: {file_path}", file=sys.stderr)
        import subprocess
        
        # Check if CSV exists for fallback
        csv_path = os.path.join(base_path, 'data', 'certificates_legacy.csv')
        csv_exists = os.path.exists(csv_path)
        
        if csv_exists:
            print(f"CSV fallback available at: {csv_path}", file=sys.stderr)
        else:
            print("No CSV fallback available, using MySQL only", file=sys.stderr)
        
        # Build command - use MySQL by default, CSV as fallback
        cmd = [
            sys.executable,
            os.path.join(os.path.dirname(__file__), 'verify_legacy.py'),
            file_path
        ]
        
        # Only add CSV flag if we want to force CSV usage
        # (remove this line to use MySQL by default)
        # cmd.extend(['--csv', csv_path])
        
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=25)
        
        print(f"Legacy verification result: {result.returncode}", file=sys.stderr)
        print(f"Legacy verification stdout: {result.stdout}", file=sys.stderr)
        print(f"Legacy verification stderr: {result.stderr}", file=sys.stderr)
        
        if result.returncode == 0:
            return json.loads(result.stdout)
        else:
            return json.loads(result.stdout) if result.stdout else {"status": "error", "message": result.stderr}
    except subprocess.TimeoutExpired:
        return {"status": "error", "message": "Legacy verification timeout"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

def main():
    parser = argparse.ArgumentParser(description="Unified certificate verification")
    parser.add_argument("file_path", help="Path to certificate file")
    parser.add_argument("--base-path", default=".", help="Base path for keys and data")
    parser.add_argument("--force-pipeline", choices=['signature', 'qr', 'legacy'], 
                       help="Force specific pipeline (for testing)")
    parser.add_argument("--original-hash", help="Original file hash for signature verification")
    args = parser.parse_args()
    
    start_time = time.time()
    file_path = args.file_path
    base_path = args.base_path
    
    if not os.path.exists(file_path):
        result = {"status": "error", "message": "File not found"}
        print(json.dumps(result))
        sys.exit(1)
    
    # Determine file type
    file_ext = Path(file_path).suffix.lower()
    is_pdf = file_ext == '.pdf'
    
    try:
        if args.force_pipeline:
            # Force specific pipeline for testing
            if args.force_pipeline == 'signature':
                result = run_signature_verification(file_path, base_path)
                pipeline = 'signature'
            elif args.force_pipeline == 'qr':
                result = run_qr_verification(file_path)
                pipeline = 'qr'
            elif args.force_pipeline == 'legacy':
                result = run_legacy_verification(file_path, base_path)
                pipeline = 'legacy'
        else:
            # Automatic pipeline selection with better logic
            if is_pdf:
                # For PDFs, check signature metadata first (most reliable check)
                if quick_pdf_metadata_check(file_path, base_path):
                    print("PDF has signature metadata, using signature pipeline", file=sys.stderr)
                    result = run_signature_verification(file_path, base_path, args.original_hash)
                    pipeline = 'signature'
                else:
                    # No signature metadata, try QR first
                    print("PDF has no signature metadata, trying QR pipeline", file=sys.stderr)
                    result = run_qr_verification(file_path)
                    pipeline = 'qr'
                    
                    # If QR fails, use legacy
                    if result.get('status') in ['no_qr', 'error']:
                        print("QR pipeline failed, using legacy pipeline", file=sys.stderr)
                        result = run_legacy_verification(file_path, base_path)
                        pipeline = 'legacy'
            else:
                # For images, go directly to QR pipeline
                print("Image file, using QR pipeline", file=sys.stderr)
                result = run_qr_verification(file_path)
                pipeline = 'qr'
                
                # If QR fails, use legacy
                if result.get('status') in ['no_qr', 'error']:
                    print("QR pipeline failed for image, using legacy pipeline", file=sys.stderr)
                    result = run_legacy_verification(file_path, base_path)
                    pipeline = 'legacy'
        
        # Add metadata
        processing_time = time.time() - start_time
        result['pipeline'] = pipeline
        result['processing_time'] = round(processing_time, 3)
        result['timestamp'] = time.strftime('%Y-%m-%dT%H:%M:%S')
        
        print(json.dumps(result, indent=2))
        
    except Exception as e:
        error_result = {
            "status": "error",
            "message": str(e),
            "pipeline": "error",
            "processing_time": time.time() - start_time,
            "timestamp": time.strftime('%Y-%m-%dT%H:%M:%S')
        }
        print(json.dumps(error_result, indent=2))
        sys.exit(1)

if __name__ == "__main__":
    main()


