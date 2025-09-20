import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const UploadHistory = ({ onRetryBatch, onViewDetails }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const mockHistory = [
    {
      id: 'batch-001',
      fileName: 'certificates_batch_1.csv',
      uploadDate: '2025-09-07',
      uploadTime: '10:30 AM',
      totalRecords: 150,
      successCount: 142,
      failureCount: 8,
      status: 'completed',
      uploadedBy: 'Dr. Priya Sharma',
      institution: 'Ranchi University',
      processingTime: '4m 32s'
    },
    {
      id: 'batch-002',
      fileName: 'engineering_graduates_2024.csv',
      uploadDate: '2025-09-06',
      uploadTime: '2:15 PM',
      totalRecords: 89,
      successCount: 89,
      failureCount: 0,
      status: 'completed',
      uploadedBy: 'Prof. Rajesh Kumar',
      institution: 'BIT Mesra',
      processingTime: '2m 18s'
    },
    {
      id: 'batch-003',
      fileName: 'medical_certificates.csv',
      uploadDate: '2025-09-06',
      uploadTime: '11:45 AM',
      totalRecords: 67,
      successCount: 45,
      failureCount: 22,
      status: 'completed_with_errors',
      uploadedBy: 'Dr. Anita Singh',
      institution: 'Jharkhand University',
      processingTime: '3m 45s'
    },
    {
      id: 'batch-004',
      fileName: 'commerce_batch_2023.csv',
      uploadDate: '2025-09-05',
      uploadTime: '4:20 PM',
      totalRecords: 234,
      successCount: 0,
      failureCount: 234,
      status: 'failed',
      uploadedBy: 'Mr. Suresh Gupta',
      institution: 'Central University of Jharkhand',
      processingTime: '1m 12s'
    },
    {
      id: 'batch-005',
      fileName: 'arts_graduates_2024.csv',
      uploadDate: '2025-09-05',
      uploadTime: '9:30 AM',
      totalRecords: 178,
      successCount: 165,
      failureCount: 13,
      status: 'completed',
      uploadedBy: 'Dr. Meera Devi',
      institution: 'Sido Kanhu Murmu University',
      processingTime: '5m 8s'
    }
  ];

  const filteredHistory = mockHistory?.filter(batch => {
    const matchesSearch = batch?.fileName?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
                         batch?.uploadedBy?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
                         batch?.institution?.toLowerCase()?.includes(searchQuery?.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || batch?.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <Icon name="CheckCircle" size={16} className="text-success" />;
      case 'completed_with_errors':
        return <Icon name="AlertTriangle" size={16} className="text-warning" />;
      case 'failed':
        return <Icon name="XCircle" size={16} className="text-error" />;
      case 'processing':
        return <Icon name="Loader2" size={16} className="text-primary animate-spin" />;
      default:
        return <Icon name="Circle" size={16} className="text-muted-foreground" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Completed';
      case 'completed_with_errors':
        return 'Completed with Errors';
      case 'failed':
        return 'Failed';
      case 'processing':
        return 'Processing';
      default:
        return 'Unknown';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-success';
      case 'completed_with_errors':
        return 'text-warning';
      case 'failed':
        return 'text-error';
      case 'processing':
        return 'text-primary';
      default:
        return 'text-muted-foreground';
    }
  };

  const calculateSuccessRate = (success, total) => {
    return total > 0 ? ((success / total) * 100)?.toFixed(1) : 0;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Upload History</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Previous bulk upload batches and their processing results
        </p>
      </div>
      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <Input
            type="search"
            placeholder="Search by filename, uploader, or institution..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e?.target?.value)}
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e?.target?.value)}
            className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="completed_with_errors">With Errors</option>
            <option value="failed">Failed</option>
            <option value="processing">Processing</option>
          </select>
        </div>
      </div>
      {/* History List */}
      <div className="space-y-4">
        {filteredHistory?.length > 0 ? (
          filteredHistory?.map((batch) => (
            <div key={batch?.id} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <Icon name="FileText" size={20} className="text-primary" />
                    <div>
                      <h4 className="font-medium text-foreground">{batch?.fileName}</h4>
                      <p className="text-sm text-muted-foreground">
                        {batch?.uploadDate} at {batch?.uploadTime} • {batch?.uploadedBy}
                      </p>
                    </div>
                  </div>
                  
                  <div className="ml-8 space-y-2">
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="text-muted-foreground">Institution:</span>
                      <span className="font-medium text-foreground">{batch?.institution}</span>
                    </div>
                    
                    <div className="flex items-center space-x-6 text-sm">
                      <div className="flex items-center space-x-2">
                        <span className="text-muted-foreground">Total:</span>
                        <span className="font-medium text-foreground">{batch?.totalRecords}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-muted-foreground">Success:</span>
                        <span className="font-medium text-success">{batch?.successCount}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-muted-foreground">Failed:</span>
                        <span className="font-medium text-error">{batch?.failureCount}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-muted-foreground">Success Rate:</span>
                        <span className="font-medium text-foreground">
                          {calculateSuccessRate(batch?.successCount, batch?.totalRecords)}%
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-muted-foreground">Time:</span>
                        <span className="font-medium text-foreground">{batch?.processingTime}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(batch?.status)}
                    <span className={`text-sm font-medium ${getStatusColor(batch?.status)}`}>
                      {getStatusText(batch?.status)}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewDetails(batch)}
                      iconName="Eye"
                    >
                      Details
                    </Button>
                    
                    {batch?.failureCount > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onRetryBatch(batch)}
                        iconName="RotateCcw"
                      >
                        Retry Failed
                      </Button>
                    )}
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        // Download error report
                        console.log('Download error report for', batch?.id);
                      }}
                      iconName="Download"
                    >
                      Export
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Progress Bar for Success Rate */}
              <div className="ml-8 mt-3">
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-success h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${calculateSuccessRate(batch?.successCount, batch?.totalRecords)}%` 
                    }}
                  />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <Icon name="FileText" size={48} className="mx-auto text-muted-foreground mb-4" />
            <h4 className="text-lg font-medium text-foreground mb-2">No Upload History</h4>
            <p className="text-muted-foreground">
              {searchQuery || filterStatus !== 'all' ?'No batches match your search criteria' :'Start by uploading your first CSV batch'}
            </p>
          </div>
        )}
      </div>
      {/* Summary Stats */}
      {filteredHistory?.length > 0 && (
        <div className="mt-6 pt-6 border-t border-border">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">
                {filteredHistory?.length}
              </p>
              <p className="text-sm text-muted-foreground">Total Batches</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">
                {filteredHistory?.reduce((sum, batch) => sum + batch?.totalRecords, 0)}
              </p>
              <p className="text-sm text-muted-foreground">Total Records</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-success">
                {filteredHistory?.reduce((sum, batch) => sum + batch?.successCount, 0)}
              </p>
              <p className="text-sm text-muted-foreground">Verified</p>
            </div>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-error">
                {filteredHistory?.reduce((sum, batch) => sum + batch?.failureCount, 0)}
              </p>
              <p className="text-sm text-muted-foreground">Failed</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadHistory;