import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ValidationRules = ({ isVisible, onToggle }) => {
  const [activeTab, setActiveTab] = useState('required');

  const validationRules = {
    required: [
      {
        field: 'Student Name',
        rules: [
          'Must not be empty or contain only spaces',
          'Should contain only alphabetic characters and spaces',
          'Maximum length: 100 characters',
          'Minimum length: 2 characters'
        ],
        examples: ['Valid: "Rahul Kumar Singh"', 'Invalid: "R123" or ""']
      },
      {
        field: 'Institution',
        rules: [
          'Must match registered institution names',
          'Case-insensitive matching supported',
          'Abbreviations accepted (e.g., "BIT" for "Birla Institute of Technology")',
          'Must be from Jharkhand state registry'
        ],
        examples: ['Valid: "Ranchi University", "BIT Mesra"', 'Invalid: "Unknown College"']
      },
      {
        field: 'Course/Program',
        rules: [
          'Must be a valid course name',
          'Should include degree type (B.Tech, M.A., etc.)',
          'Specialization can be included',
          'Maximum length: 150 characters'
        ],
        examples: ['Valid: "B.Tech Computer Science", "M.A. English"', 'Invalid: "Course123"']
      },
      {
        field: 'Grade/Result',
        rules: [
          'Percentage: 0-100 with up to 2 decimal places',
          'Letter grades: A+, A, B+, B, C+, C, D, F',
          'Class divisions: First Class, Second Class, Third Class',
          'Pass/Fail status accepted'
        ],
        examples: ['Valid: "85.5%", "A+", "First Class"', 'Invalid: "150%", "Grade A"']
      },
      {
        field: 'Issue Date',
        rules: [
          'Format: DD/MM/YYYY or YYYY-MM-DD',
          'Must be a valid calendar date',
          'Cannot be in the future',
          'Should be within reasonable academic years (1950-present)'
        ],
        examples: ['Valid: "15/06/2024", "2024-06-15"', 'Invalid: "32/13/2024", "2025-12-31"']
      }
    ],
    optional: [
      {
        field: 'Certificate ID',
        rules: [
          'Alphanumeric characters allowed',
          'Hyphens and underscores permitted',
          'Maximum length: 50 characters',
          'Should be unique within the batch'
        ],
        examples: ['Valid: "CERT-2024-001", "RU_CSE_2024_123"', 'Invalid: "CERT@2024"']
      },
      {
        field: 'Student ID',
        rules: [
          'Institution-specific format',
          'Usually numeric or alphanumeric',
          'Maximum length: 20 characters',
          'Should match institution\'s ID pattern'
        ],
        examples: ['Valid: "2020CSE001", "ST123456"', 'Invalid: "ID@123"']
      },
      {
        field: 'Graduation Year',
        rules: [
          'Four-digit year format',
          'Range: 1950 to current year',
          'Should align with issue date',
          'Must be numeric'
        ],
        examples: ['Valid: "2024", "2023"', 'Invalid: "24", "2025"']
      },
      {
        field: 'Course Duration',
        rules: [
          'Format: "X years" or "X months"',
          'Numeric value followed by unit',
          'Common durations: 3-4 years for UG, 2 years for PG',
          'Maximum: 10 years'
        ],
        examples: ['Valid: "4 years", "2 years"', 'Invalid: "4", "four years"']
      }
    ],
    formats: [
      {
        category: 'Date Formats',
        items: [
          { format: 'DD/MM/YYYY', example: '15/06/2024', description: 'Day/Month/Year with slashes' },
          { format: 'YYYY-MM-DD', example: '2024-06-15', description: 'ISO format with hyphens' },
          { format: 'DD-MM-YYYY', example: '15-06-2024', description: 'Day-Month-Year with hyphens' }
        ]
      },
      {
        category: 'Grade Formats',
        items: [
          { format: 'Percentage', example: '85.5%, 92%', description: 'Numeric percentage with % symbol' },
          { format: 'Letter Grades', example: 'A+, A, B+, B, C', description: 'Standard letter grading system' },
          { format: 'Class Division', example: 'First Class, Second Class', description: 'Traditional Indian grading' },
          { format: 'CGPA', example: '8.5, 9.2', description: 'Cumulative Grade Point Average' }
        ]
      },
      {
        category: 'Name Formats',
        items: [
          { format: 'Full Name', example: 'Rahul Kumar Singh', description: 'First Middle Last name format' },
          { format: 'With Titles', example: 'Dr. Priya Sharma', description: 'Professional titles allowed' },
          { format: 'Single Name', example: 'Suresh', description: 'Single name accepted' }
        ]
      }
    ]
  };

  const tabs = [
    { key: 'required', label: 'Required Fields', icon: 'AlertCircle' },
    { key: 'optional', label: 'Optional Fields', icon: 'Info' },
    { key: 'formats', label: 'Format Guide', icon: 'BookOpen' }
  ];

  if (!isVisible) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={onToggle}
          variant="default"
          size="lg"
          iconName="HelpCircle"
          className="rounded-full shadow-lg"
        >
          Validation Rules
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Validation Rules & Guidelines</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Data format requirements and validation criteria
          </p>
        </div>
        <Button variant="ghost" onClick={onToggle} iconName="X">
          Close
        </Button>
      </div>
      {/* Tabs */}
      <div className="flex space-x-1 mb-6 bg-muted p-1 rounded-lg">
        {tabs?.map(tab => (
          <button
            key={tab?.key}
            onClick={() => setActiveTab(tab?.key)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
              activeTab === tab?.key
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon name={tab?.icon} size={16} />
            <span>{tab?.label}</span>
          </button>
        ))}
      </div>
      {/* Content */}
      <div className="space-y-6">
        {activeTab === 'required' && (
          <div className="space-y-6">
            {validationRules?.required?.map((rule, index) => (
              <div key={index} className="border border-border rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Icon name="AlertCircle" size={16} className="text-error" />
                  <h4 className="font-medium text-foreground">{rule?.field}</h4>
                  <span className="text-xs bg-error/10 text-error px-2 py-1 rounded">Required</span>
                </div>
                
                <ul className="space-y-1 mb-3">
                  {rule?.rules?.map((r, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground flex items-start space-x-2">
                      <Icon name="Check" size={12} className="text-success mt-0.5 flex-shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="bg-muted/50 rounded-md p-3">
                  <p className="text-xs font-medium text-foreground mb-1">Examples:</p>
                  {rule?.examples?.map((example, idx) => (
                    <p key={idx} className="text-xs text-muted-foreground font-mono">{example}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'optional' && (
          <div className="space-y-6">
            {validationRules?.optional?.map((rule, index) => (
              <div key={index} className="border border-border rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Icon name="Info" size={16} className="text-primary" />
                  <h4 className="font-medium text-foreground">{rule?.field}</h4>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">Optional</span>
                </div>
                
                <ul className="space-y-1 mb-3">
                  {rule?.rules?.map((r, idx) => (
                    <li key={idx} className="text-sm text-muted-foreground flex items-start space-x-2">
                      <Icon name="Check" size={12} className="text-success mt-0.5 flex-shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="bg-muted/50 rounded-md p-3">
                  <p className="text-xs font-medium text-foreground mb-1">Examples:</p>
                  {rule?.examples?.map((example, idx) => (
                    <p key={idx} className="text-xs text-muted-foreground font-mono">{example}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'formats' && (
          <div className="space-y-6">
            {validationRules?.formats?.map((category, index) => (
              <div key={index} className="border border-border rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Icon name="BookOpen" size={16} className="text-primary" />
                  <h4 className="font-medium text-foreground">{category?.category}</h4>
                </div>
                
                <div className="space-y-3">
                  {category?.items?.map((item, idx) => (
                    <div key={idx} className="flex items-start space-x-4 p-3 bg-muted/30 rounded-md">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{item?.format}</p>
                        <p className="text-xs text-muted-foreground mt-1">{item?.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-mono bg-background px-2 py-1 rounded border">
                          {item?.example}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Quick Tips */}
      <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
        <div className="flex items-start space-x-3">
          <Icon name="Lightbulb" size={20} className="text-primary flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-foreground mb-2">Quick Tips</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Use consistent date formats throughout your CSV file</li>
              <li>• Ensure institution names match exactly with registered names</li>
              <li>• Include headers in your CSV file for automatic field detection</li>
              <li>• Remove any special characters or formatting from Excel before saving as CSV</li>
              <li>• Test with a small batch first to verify your data format</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ValidationRules;