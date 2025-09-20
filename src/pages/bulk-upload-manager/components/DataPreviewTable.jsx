import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const DataPreviewTable = ({ mappedData, onStartProcessing, onBack, isProcessing }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  
  const itemsPerPage = 10;

  const validateRecord = (record) => {
    const errors = [];
    const warnings = [];

    // Required field validation
    if (!record?.studentName?.trim()) errors?.push('Student name is required');
    if (!record?.institution?.trim()) errors?.push('Institution is required');
    if (!record?.course?.trim()) errors?.push('Course is required');
    if (!record?.grade?.trim()) errors?.push('Grade is required');
    if (!record?.issueDate?.trim()) errors?.push('Issue date is required');

    // Date validation
    if (record?.issueDate) {
      const dateRegex = /^(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})$/;
      if (!dateRegex?.test(record?.issueDate)) {
        errors?.push('Invalid date format');
      } else {
        const date = new Date(record.issueDate);
        const currentDate = new Date();
        if (date > currentDate) {
          warnings?.push('Future issue date');
        }
      }
    }

    // Grade validation
    if (record?.grade) {
      const gradeRegex = /^(\d{1,3}(\.\d{1,2})?%?|[A-F][+-]?|First Class|Second Class|Third Class|Pass|Fail)$/i;
      if (!gradeRegex?.test(record?.grade)) {
        warnings?.push('Unusual grade format');
      }
    }

    // Institution validation (mock check)
    const recognizedInstitutions = [
      'Ranchi University', 'Jharkhand University', 'BIT Mesra', 'NIT Jamshedpur',
      'Central University of Jharkhand', 'Sido Kanhu Murmu University'
    ];
    
    if (record?.institution && !recognizedInstitutions?.some(inst => 
      record?.institution?.toLowerCase()?.includes(inst?.toLowerCase())
    )) {
      warnings?.push('Institution not in registry');
    }

    return {
      isValid: errors?.length === 0,
      errors,
      warnings,
      status: errors?.length > 0 ? 'error' : warnings?.length > 0 ? 'warning' : 'valid'
    };
  };

  const processedData = useMemo(() => {
    return mappedData?.map((record, index) => ({
      ...record,
      id: index,
      validation: validateRecord(record)
    }));
  }, [mappedData]);

  const filteredData = useMemo(() => {
    let filtered = processedData;

    if (searchQuery) {
      filtered = filtered?.filter(record =>
        Object.values(record)?.some(value =>
          value?.toString()?.toLowerCase()?.includes(searchQuery?.toLowerCase())
        )
      );
    }

    if (sortConfig?.key) {
      filtered?.sort((a, b) => {
        const aValue = a?.[sortConfig?.key] || '';
        const bValue = b?.[sortConfig?.key] || '';
        
        if (sortConfig?.direction === 'asc') {
          return aValue?.localeCompare(bValue);
        } else {
          return bValue?.localeCompare(aValue);
        }
      });
    }

    return filtered;
  }, [processedData, searchQuery, sortConfig]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredData?.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, currentPage]);

  const totalPages = Math.ceil(filteredData?.length / itemsPerPage);
  const validRecords = processedData?.filter(r => r?.validation?.isValid)?.length;
  const errorRecords = processedData?.filter(r => r?.validation?.status === 'error')?.length;
  const warningRecords = processedData?.filter(r => r?.validation?.status === 'warning')?.length;

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev?.key === key && prev?.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleSelectAll = () => {
    if (selectedRows?.size === paginatedData?.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(paginatedData.map(r => r.id)));
    }
  };

  const handleSelectRow = (id) => {
    const newSelected = new Set(selectedRows);
    if (newSelected?.has(id)) {
      newSelected?.delete(id);
    } else {
      newSelected?.add(id);
    }
    setSelectedRows(newSelected);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'valid':
        return <Icon name="CheckCircle" size={16} className="text-success" />;
      case 'warning':
        return <Icon name="AlertTriangle" size={16} className="text-warning" />;
      case 'error':
        return <Icon name="XCircle" size={16} className="text-error" />;
      default:
        return <Icon name="Circle" size={16} className="text-muted-foreground" />;
    }
  };

  const columns = [
    { key: 'studentName', label: 'Student Name', sortable: true },
    { key: 'institution', label: 'Institution', sortable: true },
    { key: 'course', label: 'Course', sortable: true },
    { key: 'grade', label: 'Grade', sortable: true },
    { key: 'issueDate', label: 'Issue Date', sortable: true }
  ];

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Data Preview & Validation</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Review and validate certificate data before processing
            </p>
          </div>
          <Button variant="ghost" onClick={onBack} iconName="ArrowLeft">
            Back to Mapping
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-muted/50 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <Icon name="FileText" size={16} className="text-primary" />
              <span className="text-sm font-medium text-foreground">Total Records</span>
            </div>
            <p className="text-2xl font-bold text-foreground mt-1">{processedData?.length}</p>
          </div>
          
          <div className="bg-success/10 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <Icon name="CheckCircle" size={16} className="text-success" />
              <span className="text-sm font-medium text-foreground">Valid</span>
            </div>
            <p className="text-2xl font-bold text-success mt-1">{validRecords}</p>
          </div>
          
          <div className="bg-warning/10 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <Icon name="AlertTriangle" size={16} className="text-warning" />
              <span className="text-sm font-medium text-foreground">Warnings</span>
            </div>
            <p className="text-2xl font-bold text-warning mt-1">{warningRecords}</p>
          </div>
          
          <div className="bg-error/10 rounded-lg p-3">
            <div className="flex items-center space-x-2">
              <Icon name="XCircle" size={16} className="text-error" />
              <span className="text-sm font-medium text-foreground">Errors</span>
            </div>
            <p className="text-2xl font-bold text-error mt-1">{errorRecords}</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <Input
              type="search"
              placeholder="Search records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e?.target?.value)}
              className="w-64"
            />
            <div className="text-sm text-muted-foreground">
              {filteredData?.length} of {processedData?.length} records
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAll}
              iconName={selectedRows?.size === paginatedData?.length ? "CheckSquare" : "Square"}
            >
              {selectedRows?.size === paginatedData?.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>
        </div>
      </div>
      {/* Data Table */}
      <div className="border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedRows?.size === paginatedData?.length && paginatedData?.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-border"
                  />
                </th>
                <th className="px-4 py-3 text-left font-medium text-foreground">Status</th>
                {columns?.map(column => (
                  <th key={column?.key} className="px-4 py-3 text-left font-medium text-foreground">
                    {column?.sortable ? (
                      <button
                        onClick={() => handleSort(column?.key)}
                        className="flex items-center space-x-1 hover:text-primary transition-colors"
                      >
                        <span>{column?.label}</span>
                        <Icon 
                          name={sortConfig?.key === column?.key && sortConfig?.direction === 'desc' ? 'ChevronDown' : 'ChevronUp'} 
                          size={14} 
                        />
                      </button>
                    ) : (
                      column?.label
                    )}
                  </th>
                ))}
                <th className="px-4 py-3 text-left font-medium text-foreground">Issues</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData?.map((record) => (
                <tr key={record?.id} className="border-t border-border hover:bg-muted/50">
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedRows?.has(record?.id)}
                      onChange={() => handleSelectRow(record?.id)}
                      className="rounded border-border"
                    />
                  </td>
                  <td className="px-4 py-3">
                    {getStatusIcon(record?.validation?.status)}
                  </td>
                  {columns?.map(column => (
                    <td key={column?.key} className="px-4 py-3">
                      <span className="truncate max-w-[150px] block" title={record?.[column?.key]}>
                        {record?.[column?.key] || '-'}
                      </span>
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    {record?.validation?.errors?.length > 0 && (
                      <div className="space-y-1">
                        {record?.validation?.errors?.map((error, idx) => (
                          <div key={idx} className="text-xs text-error">{error}</div>
                        ))}
                      </div>
                    )}
                    {record?.validation?.warnings?.length > 0 && (
                      <div className="space-y-1">
                        {record?.validation?.warnings?.map((warning, idx) => (
                          <div key={idx} className="text-xs text-warning">{warning}</div>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-muted-foreground">
            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredData?.length)} of {filteredData?.length} records
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              iconName="ChevronLeft"
            >
              Previous
            </Button>
            
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1;
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              iconName="ChevronRight"
            >
              Next
            </Button>
          </div>
        </div>
      )}
      {/* Action Buttons */}
      <div className="mt-6 flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          {errorRecords > 0 && (
            <div className="flex items-center space-x-2 text-error">
              <Icon name="AlertCircle" size={16} />
              <span>{errorRecords} records have errors and will be skipped</span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={() => {
              // Export errors functionality
              console.log('Export errors');
            }}
            iconName="Download"
            disabled={errorRecords === 0}
          >
            Export Errors
          </Button>
          
          <Button
            variant="default"
            onClick={() => onStartProcessing(processedData?.filter(r => r?.validation?.isValid))}
            disabled={validRecords === 0 || isProcessing}
            loading={isProcessing}
            iconName="Play"
            iconPosition="left"
          >
            Start Processing ({validRecords} records)
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DataPreviewTable;