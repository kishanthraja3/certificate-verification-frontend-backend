import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ProcessingProgress = ({ 
  validData, 
  isProcessing, 
  onComplete, 
  onPause, 
  onResume, 
  onCancel 
}) => {
  const [processedCount, setProcessedCount] = useState(0);
  const [successCount, setSuccessCount] = useState(0);
  const [failureCount, setFailureCount] = useState(0);
  const [currentRecord, setCurrentRecord] = useState(null);
  const [processingResults, setProcessingResults] = useState([]);
  const [isPaused, setIsPaused] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  const totalRecords = validData?.length;
  const progressPercentage = totalRecords > 0 ? (processedCount / totalRecords) * 100 : 0;

  useEffect(() => {
    if (isProcessing && !isPaused) {
      if (!startTime) {
        setStartTime(Date.now());
      }
      
      const timer = setInterval(() => {
        setElapsedTime(Date.now() - (startTime || Date.now()));
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isProcessing, isPaused, startTime]);

  useEffect(() => {
    if (isProcessing && !isPaused && processedCount < totalRecords) {
      const timer = setTimeout(() => {
        const currentIndex = processedCount;
        const record = validData?.[currentIndex];
        setCurrentRecord(record);

        // Simulate processing with random success/failure
        const isSuccess = Math.random() > 0.15; // 85% success rate
        const result = {
          id: record?.id,
          studentName: record?.studentName,
          institution: record?.institution,
          status: isSuccess ? 'success' : 'failed',
          message: isSuccess 
            ? 'Certificate verified successfully'
            : 'Verification failed - Institution not found in registry',
          timestamp: new Date()?.toLocaleTimeString(),
          certificateId: isSuccess ? `CERT-${Date.now()}-${Math.random()?.toString(36)?.substr(2, 6)?.toUpperCase()}` : null
        };

        setProcessingResults(prev => [...prev, result]);
        setProcessedCount(prev => prev + 1);
        
        if (isSuccess) {
          setSuccessCount(prev => prev + 1);
        } else {
          setFailureCount(prev => prev + 1);
        }

        if (currentIndex + 1 >= totalRecords) {
          onComplete({
            total: totalRecords,
            success: successCount + (isSuccess ? 1 : 0),
            failed: failureCount + (isSuccess ? 0 : 1),
            results: [...processingResults, result]
          });
        }
      }, 1500); // Simulate processing time

      return () => clearTimeout(timer);
    }
  }, [isProcessing, isPaused, processedCount, totalRecords, validData, successCount, failureCount, processingResults, onComplete]);

  const handlePauseResume = () => {
    if (isPaused) {
      setIsPaused(false);
      onResume();
    } else {
      setIsPaused(true);
      onPause();
    }
  };

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const estimatedTimeRemaining = () => {
    if (processedCount === 0 || !startTime) return 'Calculating...';
    
    const avgTimePerRecord = elapsedTime / processedCount;
    const remainingRecords = totalRecords - processedCount;
    const remainingTime = avgTimePerRecord * remainingRecords;
    
    return formatTime(remainingTime);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Processing Certificates</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Verifying certificates against institutional registries
        </p>
      </div>
      {/* Progress Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="FileText" size={16} className="text-primary" />
            <span className="text-sm font-medium text-foreground">Total</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalRecords}</p>
        </div>
        
        <div className="bg-success/10 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="CheckCircle" size={16} className="text-success" />
            <span className="text-sm font-medium text-foreground">Verified</span>
          </div>
          <p className="text-2xl font-bold text-success">{successCount}</p>
        </div>
        
        <div className="bg-error/10 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="XCircle" size={16} className="text-error" />
            <span className="text-sm font-medium text-foreground">Failed</span>
          </div>
          <p className="text-2xl font-bold text-error">{failureCount}</p>
        </div>
        
        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="Clock" size={16} className="text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Remaining</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalRecords - processedCount}</p>
        </div>
      </div>
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">
            Progress: {processedCount} of {totalRecords} certificates
          </span>
          <span className="text-sm text-muted-foreground">
            {progressPercentage?.toFixed(1)}%
          </span>
        </div>
        
        <div className="w-full bg-muted rounded-full h-3">
          <div 
            className="bg-primary h-3 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        
        <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
          <span>Elapsed: {formatTime(elapsedTime)}</span>
          <span>ETA: {estimatedTimeRemaining()}</span>
        </div>
      </div>
      {/* Current Processing */}
      {currentRecord && isProcessing && (
        <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="animate-spin">
              <Icon name="Loader2" size={20} className="text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground">Currently Processing</p>
              <p className="text-sm text-muted-foreground">
                {currentRecord?.studentName} - {currentRecord?.institution}
              </p>
            </div>
          </div>
        </div>
      )}
      {/* Control Buttons */}
      <div className="flex items-center justify-center space-x-3 mb-6">
        {isProcessing && (
          <Button
            variant="outline"
            onClick={handlePauseResume}
            iconName={isPaused ? "Play" : "Pause"}
            iconPosition="left"
          >
            {isPaused ? 'Resume' : 'Pause'}
          </Button>
        )}
        
        <Button
          variant="destructive"
          onClick={onCancel}
          iconName="X"
          iconPosition="left"
        >
          Cancel Processing
        </Button>
      </div>
      {/* Recent Results */}
      {processingResults?.length > 0 && (
        <div className="border border-border rounded-lg overflow-hidden">
          <div className="bg-muted px-4 py-2">
            <h4 className="font-medium text-foreground">Recent Results</h4>
          </div>
          
          <div className="max-h-64 overflow-y-auto">
            {processingResults?.slice(-10)?.reverse()?.map((result, index) => (
              <div key={result?.id} className="flex items-center justify-between p-3 border-b border-border last:border-b-0">
                <div className="flex items-center space-x-3">
                  {result?.status === 'success' ? (
                    <Icon name="CheckCircle" size={16} className="text-success" />
                  ) : (
                    <Icon name="XCircle" size={16} className="text-error" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {result?.studentName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {result?.institution}
                    </p>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className={`text-xs font-medium ${
                    result?.status === 'success' ? 'text-success' : 'text-error'
                  }`}>
                    {result?.status === 'success' ? 'Verified' : 'Failed'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {result?.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Status Messages */}
      {isPaused && (
        <div className="mt-4 p-3 bg-warning/10 border border-warning/20 rounded-lg">
          <div className="flex items-center space-x-2">
            <Icon name="Pause" size={16} className="text-warning" />
            <span className="text-sm font-medium text-warning">Processing Paused</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Click Resume to continue processing certificates
          </p>
        </div>
      )}
    </div>
  );
};

export default ProcessingProgress;