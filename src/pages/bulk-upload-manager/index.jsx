import React, { useState } from 'react';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

// Import components
import FileUploadArea from './components/FileUploadArea';
import FieldMappingWizard from './components/FieldMappingWizard';
import DataPreviewTable from './components/DataPreviewTable';
import ProcessingProgress from './components/ProcessingProgress';
import UploadHistory from './components/UploadHistory';
import ValidationRules from './components/ValidationRules';

const BulkUploadManager = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedFile, setSelectedFile] = useState(null);
  const [csvData, setCsvData] = useState([]);
  const [fieldMappings, setFieldMappings] = useState({});
  const [mappedData, setMappedData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingComplete, setProcessingComplete] = useState(false);
  const [processingResults, setProcessingResults] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showValidationRules, setShowValidationRules] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');

  const breadcrumbItems = [
    { label: 'Dashboard', path: '/verifier-dashboard' },
    { label: 'Bulk Upload Manager', path: '/bulk-upload-manager' }
  ];

  const steps = [
    { id: 1, title: 'Upload CSV', description: 'Select and upload your certificate data file' },
    { id: 2, title: 'Map Fields', description: 'Map CSV columns to certificate data fields' },
    { id: 3, title: 'Preview & Validate', description: 'Review data and fix validation errors' },
    { id: 4, title: 'Process', description: 'Verify certificates and generate results' }
  ];

  const mockUser = {
    name: 'Rajesh Kumar',
    role: 'Certificate Verifier',
    institution: 'Jharkhand Education Department'
  };

  const mockNotifications = [
    {
      title: 'Batch Processing Complete',
      message: 'Engineering certificates batch processed successfully',
      time: '2 minutes ago',
      type: 'success',
      read: false
    },
    {
      title: 'Validation Errors Found',
      message: '12 records require attention in medical batch',
      time: '1 hour ago',
      type: 'warning',
      read: false
    }
  ];

  const parseCSV = (file) => {
    setIsUploading(true);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e?.target?.result;
      const lines = text?.split('\n')?.filter(line => line?.trim());
      
      if (lines?.length < 2) {
        alert('CSV file must contain at least a header row and one data row');
        setIsUploading(false);
        return;
      }

      const headers = lines?.[0]?.split(',')?.map(h => h?.trim()?.replace(/"/g, ''));
      const data = lines?.slice(1)?.map(line => {
        const values = line?.split(',')?.map(v => v?.trim()?.replace(/"/g, ''));
        const row = {};
        headers?.forEach((header, index) => {
          row[header] = values?.[index] || '';
        });
        return row;
      });

      setCsvData(data);
      setCurrentStep(2);
      setIsUploading(false);
    };
    
    reader.onerror = () => {
      alert('Error reading file. Please try again.');
      setIsUploading(false);
    };
    
    reader?.readAsText(file);
  };

  const handleFileSelect = (file) => {
    if (file) {
      setSelectedFile(file);
      parseCSV(file);
    } else {
      setSelectedFile(null);
      setCsvData([]);
      setCurrentStep(1);
    }
  };

  const handleMappingComplete = (mappings) => {
    setFieldMappings(mappings);
    
    // Transform data based on mappings
    const transformed = csvData?.map((row, index) => {
      const mappedRow = { originalIndex: index };
      Object.keys(mappings)?.forEach(fieldKey => {
        const columnName = mappings?.[fieldKey];
        mappedRow[fieldKey] = columnName ? row?.[columnName] : '';
      });
      return mappedRow;
    });
    
    setMappedData(transformed);
    setCurrentStep(3);
  };

  const handleStartProcessing = (validData) => {
    setIsProcessing(true);
    setCurrentStep(4);
  };

  const handleProcessingComplete = (results) => {
    setIsProcessing(false);
    setProcessingComplete(true);
    setProcessingResults(results);
  };

  const handleProcessingPause = () => {
    console.log('Processing paused');
  };

  const handleProcessingResume = () => {
    console.log('Processing resumed');
  };

  const handleProcessingCancel = () => {
    setIsProcessing(false);
    setCurrentStep(3);
  };

  const handleRetryBatch = (batch) => {
    console.log('Retry batch:', batch?.id);
  };

  const handleViewBatchDetails = (batch) => {
    console.log('View batch details:', batch?.id);
  };

  const resetWizard = () => {
    setCurrentStep(1);
    setSelectedFile(null);
    setCsvData([]);
    setFieldMappings({});
    setMappedData([]);
    setIsProcessing(false);
    setProcessingComplete(false);
    setProcessingResults(null);
    setActiveTab('upload');
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <FileUploadArea
            onFileSelect={handleFileSelect}
            isUploading={isUploading}
            acceptedFile={selectedFile}
          />
        );
      case 2:
        return (
          <FieldMappingWizard
            csvData={csvData}
            onMappingComplete={handleMappingComplete}
            onBack={() => setCurrentStep(1)}
          />
        );
      case 3:
        return (
          <DataPreviewTable
            mappedData={mappedData}
            onStartProcessing={handleStartProcessing}
            onBack={() => setCurrentStep(2)}
            isProcessing={isProcessing}
          />
        );
      case 4:
        return (
          <ProcessingProgress
            validData={mappedData}
            isProcessing={isProcessing}
            onComplete={handleProcessingComplete}
            onPause={handleProcessingPause}
            onResume={handleProcessingResume}
            onCancel={handleProcessingCancel}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        isCollapsed={isSidebarCollapsed}
        onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        user={mockUser}
        notifications={mockNotifications}
        onLogout={() => {
          try {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user_role');
            localStorage.removeItem('user_data');
            localStorage.removeItem('remember_me');
          } catch (e) {}
          window.location.href = '/login';
        }}
        onSearch={(query) => console.log('Search:', query)}
      />
      <div className="flex">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />

        <main className={`flex-1 transition-all duration-300 pt-16 ${
          isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        }`}>
          <div className="p-6">
            {/* Breadcrumb */}
            <div className="mb-6">
              <Breadcrumb items={breadcrumbItems} />
            </div>

            {/* Page Header */}
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Bulk Upload Manager</h1>
                  <p className="text-muted-foreground mt-2">
                    Process multiple certificates efficiently through CSV upload and automated verification
                  </p>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowValidationRules(!showValidationRules)}
                    iconName="HelpCircle"
                  >
                    Validation Rules
                  </Button>
                  
                  {currentStep > 1 && (
                    <Button
                      variant="ghost"
                      onClick={resetWizard}
                      iconName="RotateCcw"
                    >
                      Start Over
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="mb-6">
              <div className="flex space-x-1 bg-muted p-1 rounded-lg w-fit">
                <button
                  onClick={() => setActiveTab('upload')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === 'upload' ?'bg-background text-foreground shadow-sm' :'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon name="Upload" size={16} />
                  <span>Upload & Process</span>
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === 'history' ?'bg-background text-foreground shadow-sm' :'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon name="History" size={16} />
                  <span>Upload History</span>
                </button>
              </div>
            </div>

            {activeTab === 'upload' && (
              <div className="space-y-6">
                {/* Progress Steps */}
                <div className="bg-card border border-border rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    {steps?.map((step, index) => (
                      <div key={step?.id} className="flex items-center">
                        <div className="flex items-center">
                          <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-200 ${
                            currentStep >= step?.id
                              ? 'bg-primary border-primary text-primary-foreground'
                              : 'border-border text-muted-foreground'
                          }`}>
                            {currentStep > step?.id ? (
                              <Icon name="Check" size={16} />
                            ) : (
                              <span className="text-sm font-medium">{step?.id}</span>
                            )}
                          </div>
                          <div className="ml-3 hidden sm:block">
                            <p className={`text-sm font-medium ${
                              currentStep >= step?.id ? 'text-foreground' : 'text-muted-foreground'
                            }`}>
                              {step?.title}
                            </p>
                            <p className="text-xs text-muted-foreground">{step?.description}</p>
                          </div>
                        </div>
                        
                        {index < steps?.length - 1 && (
                          <div className={`w-16 h-0.5 mx-4 ${
                            currentStep > step?.id ? 'bg-primary' : 'bg-border'
                          }`} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step Content */}
                {renderStepContent()}

                {/* Processing Complete */}
                {processingComplete && processingResults && (
                  <div className="bg-card border border-border rounded-lg p-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Icon name="CheckCircle" size={32} className="text-success" />
                      </div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        Processing Complete!
                      </h3>
                      <p className="text-muted-foreground mb-6">
                        Your certificate batch has been processed successfully
                      </p>
                      
                      <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mb-6">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-foreground">{processingResults?.total}</p>
                          <p className="text-sm text-muted-foreground">Total</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-success">{processingResults?.success}</p>
                          <p className="text-sm text-muted-foreground">Verified</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-error">{processingResults?.failed}</p>
                          <p className="text-sm text-muted-foreground">Failed</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-center space-x-3">
                        <Button
                          variant="outline"
                          onClick={() => console.log('Download results')}
                          iconName="Download"
                        >
                          Download Report
                        </Button>
                        <Button
                          variant="default"
                          onClick={resetWizard}
                          iconName="Plus"
                        >
                          Process Another Batch
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <UploadHistory
                onRetryBatch={handleRetryBatch}
                onViewDetails={handleViewBatchDetails}
              />
            )}
          </div>
        </main>
      </div>
      {/* Validation Rules Panel */}
      <ValidationRules
        isVisible={showValidationRules}
        onToggle={() => setShowValidationRules(!showValidationRules)}
      />
    </div>
  );
};

export default BulkUploadManager;