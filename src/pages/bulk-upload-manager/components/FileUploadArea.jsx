import React, { useState, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const FileUploadArea = ({ onFileSelect, isUploading, acceptedFile }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e?.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e?.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e?.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e?.dataTransfer?.files);
    const csvFile = files?.find(file => file?.type === 'text/csv' || file?.name?.endsWith('.csv'));
    
    if (csvFile) {
      onFileSelect(csvFile);
    }
  };

  const handleFileInput = (e) => {
    const file = e?.target?.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef?.current?.click();
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i))?.toFixed(2)) + ' ' + sizes?.[i];
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">Upload CSV File</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Upload a CSV file containing certificate data for bulk processing
        </p>
      </div>
      {!acceptedFile ? (
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
            isDragOver
              ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50 hover:bg-muted/50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center space-y-4">
            <div className={`p-4 rounded-full ${isDragOver ? 'bg-primary/10' : 'bg-muted'}`}>
              <Icon 
                name="Upload" 
                size={32} 
                className={isDragOver ? 'text-primary' : 'text-muted-foreground'} 
              />
            </div>
            
            <div className="space-y-2">
              <p className="text-lg font-medium text-foreground">
                {isDragOver ? 'Drop your CSV file here' : 'Drag & drop your CSV file here'}
              </p>
              <p className="text-sm text-muted-foreground">
                or click to browse and select a file
              </p>
            </div>

            <Button
              variant="outline"
              onClick={handleBrowseClick}
              disabled={isUploading}
              iconName="FolderOpen"
              iconPosition="left"
            >
              Browse Files
            </Button>

            <div className="text-xs text-muted-foreground space-y-1">
              <p>• Supported format: CSV (.csv)</p>
              <p>• Maximum file size: 10 MB</p>
              <p>• Maximum records: 1,000 certificates</p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isUploading}
          />
        </div>
      ) : (
        <div className="border border-border rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-success/10 rounded-lg">
                <Icon name="FileText" size={20} className="text-success" />
              </div>
              <div>
                <p className="font-medium text-foreground">{acceptedFile?.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatFileSize(acceptedFile?.size)} • CSV File
                </p>
              </div>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onFileSelect(null)}
              iconName="X"
              disabled={isUploading}
            >
              Remove
            </Button>
          </div>

          {isUploading && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Processing file...</span>
                <span className="text-foreground">Reading CSV</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '60%' }} />
              </div>
            </div>
          )}
        </div>
      )}
      <div className="mt-6 p-4 bg-muted/50 rounded-lg">
        <h4 className="font-medium text-foreground mb-2 flex items-center">
          <Icon name="Info" size={16} className="mr-2 text-primary" />
          CSV Format Requirements
        </h4>
        <div className="text-sm text-muted-foreground space-y-1">
          <p>• Required columns: Student Name, Institution, Course, Grade, Issue Date</p>
          <p>• Optional columns: Certificate ID, Student ID, Graduation Year</p>
          <p>• Date format: DD/MM/YYYY or YYYY-MM-DD</p>
          <p>• Grade format: Percentage (85.5) or Grade (A+, First Class)</p>
        </div>
      </div>
    </div>
  );
};

export default FileUploadArea;