import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const FieldMappingWizard = ({ csvData, onMappingComplete, onBack }) => {
  const [mappings, setMappings] = useState({});
  const [previewData, setPreviewData] = useState([]);
  const [validationErrors, setValidationErrors] = useState({});

  const requiredFields = [
    { key: 'studentName', label: 'Student Name', required: true },
    { key: 'institution', label: 'Institution', required: true },
    { key: 'course', label: 'Course/Program', required: true },
    { key: 'grade', label: 'Grade/Result', required: true },
    { key: 'issueDate', label: 'Issue Date', required: true }
  ];

  const optionalFields = [
    { key: 'certificateId', label: 'Certificate ID', required: false },
    { key: 'studentId', label: 'Student ID', required: false },
    { key: 'graduationYear', label: 'Graduation Year', required: false },
    { key: 'duration', label: 'Course Duration', required: false }
  ];

  const allFields = [...requiredFields, ...optionalFields];
  const csvHeaders = csvData?.length > 0 ? Object.keys(csvData?.[0]) : [];

  const columnOptions = [
    { value: '', label: 'Select column...' },
    ...csvHeaders?.map(header => ({
      value: header,
      label: header
    }))
  ];

  useEffect(() => {
    // Auto-detect mappings based on column names
    const autoMappings = {};
    allFields?.forEach(field => {
      const matchingHeader = csvHeaders?.find(header => 
        header?.toLowerCase()?.includes(field?.key?.toLowerCase()) ||
        field?.label?.toLowerCase()?.includes(header?.toLowerCase())
      );
      if (matchingHeader) {
        autoMappings[field.key] = matchingHeader;
      }
    });
    setMappings(autoMappings);
  }, [csvData]);

  useEffect(() => {
    // Generate preview data
    const preview = csvData?.slice(0, 5)?.map((row, index) => {
      const mappedRow = { originalIndex: index };
      allFields?.forEach(field => {
        const columnName = mappings?.[field?.key];
        mappedRow[field.key] = columnName ? row?.[columnName] : '';
      });
      return mappedRow;
    });
    setPreviewData(preview);

    // Validate mappings
    const errors = {};
    requiredFields?.forEach(field => {
      if (!mappings?.[field?.key]) {
        errors[field.key] = 'This field is required';
      }
    });
    setValidationErrors(errors);
  }, [mappings, csvData]);

  const handleMappingChange = (fieldKey, columnName) => {
    setMappings(prev => ({
      ...prev,
      [fieldKey]: columnName
    }));
  };

  const handleContinue = () => {
    if (Object.keys(validationErrors)?.length === 0) {
      onMappingComplete(mappings);
    }
  };

  const validateFieldData = (fieldKey, value) => {
    if (!value) return { isValid: true, message: '' };

    switch (fieldKey) {
      case 'issueDate':
        const dateRegex = /^(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})$/;
        return {
          isValid: dateRegex?.test(value),
          message: dateRegex?.test(value) ? '' : 'Invalid date format'
        };
      case 'grade':
        const gradeRegex = /^(\d{1,3}(\.\d{1,2})?%?|[A-F][+-]?|First Class|Second Class|Third Class|Pass|Fail)$/i;
        return {
          isValid: gradeRegex?.test(value),
          message: gradeRegex?.test(value) ? '' : 'Invalid grade format'
        };
      case 'graduationYear':
        const year = parseInt(value);
        const currentYear = new Date()?.getFullYear();
        return {
          isValid: year >= 1950 && year <= currentYear,
          message: (year >= 1950 && year <= currentYear) ? '' : 'Invalid year'
        };
      default:
        return { isValid: true, message: '' };
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Field Mapping</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Map CSV columns to certificate data fields
            </p>
          </div>
          <Button variant="ghost" onClick={onBack} iconName="ArrowLeft">
            Back to Upload
          </Button>
        </div>

        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Icon name="FileText" size={16} />
          <span>{csvData?.length} records found</span>
          <span>•</span>
          <span>{csvHeaders?.length} columns detected</span>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mapping Configuration */}
        <div className="space-y-4">
          <h4 className="font-medium text-foreground">Column Mapping</h4>
          
          {/* Required Fields */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Icon name="AlertCircle" size={16} className="text-error" />
              <span className="text-sm font-medium text-foreground">Required Fields</span>
            </div>
            
            {requiredFields?.map(field => (
              <div key={field?.key} className="space-y-2">
                <Select
                  label={field?.label}
                  options={columnOptions}
                  value={mappings?.[field?.key] || ''}
                  onChange={(value) => handleMappingChange(field?.key, value)}
                  error={validationErrors?.[field?.key]}
                  required
                />
              </div>
            ))}
          </div>

          {/* Optional Fields */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Icon name="Info" size={16} className="text-primary" />
              <span className="text-sm font-medium text-foreground">Optional Fields</span>
            </div>
            
            {optionalFields?.map(field => (
              <div key={field?.key} className="space-y-2">
                <Select
                  label={field?.label}
                  options={columnOptions}
                  value={mappings?.[field?.key] || ''}
                  onChange={(value) => handleMappingChange(field?.key, value)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <h4 className="font-medium text-foreground">Data Preview</h4>
          
          <div className="border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    {allFields?.map(field => (
                      <th key={field?.key} className="px-3 py-2 text-left font-medium text-foreground">
                        {field?.label}
                        {field?.required && <span className="text-error ml-1">*</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewData?.map((row, index) => (
                    <tr key={index} className="border-t border-border">
                      {allFields?.map(field => {
                        const value = row?.[field?.key];
                        const validation = validateFieldData(field?.key, value);
                        
                        return (
                          <td key={field?.key} className="px-3 py-2">
                            <div className="flex items-center space-x-2">
                              <span className={`truncate max-w-[120px] ${
                                !validation?.isValid ? 'text-error' : 'text-foreground'
                              }`}>
                                {value || '-'}
                              </span>
                              {!validation?.isValid && value && (
                                <Icon 
                                  name="AlertTriangle" 
                                  size={14} 
                                  className="text-error flex-shrink-0"
                                  title={validation?.message}
                                />
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="text-xs text-muted-foreground">
            Showing first 5 records. {csvData?.length > 5 && `${csvData?.length - 5} more records will be processed.`}
          </div>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-success rounded-full"></div>
            <span className="text-muted-foreground">Mapped ({Object.keys(mappings)?.filter(k => mappings?.[k])?.length})</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-error rounded-full"></div>
            <span className="text-muted-foreground">Required ({Object.keys(validationErrors)?.length})</span>
          </div>
        </div>

        <Button
          variant="default"
          onClick={handleContinue}
          disabled={Object.keys(validationErrors)?.length > 0}
          iconName="ArrowRight"
          iconPosition="right"
        >
          Continue to Preview
        </Button>
      </div>
    </div>
  );
};

export default FieldMappingWizard;