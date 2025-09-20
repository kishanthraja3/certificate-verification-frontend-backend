import React from 'react';
import Icon from '../../../components/AppIcon';

const MetricsPanel = ({ metrics = {} }) => {
  const defaultMetrics = {
    dailyVerifications: 47,
    fraudAlerts: 3,
    pendingReviews: 12,
    successRate: 94.2,
    ...metrics
  };

  const metricCards = [
    {
      title: 'Daily Verifications',
      value: defaultMetrics?.dailyVerifications,
      icon: 'CheckCircle',
      color: 'text-success',
      bgColor: 'bg-success/10',
      change: '+12%',
      changeType: 'positive'
    },
    {
      title: 'Fraud Alerts',
      value: defaultMetrics?.fraudAlerts,
      icon: 'AlertTriangle',
      color: 'text-warning',
      bgColor: 'bg-warning/10',
      change: '-8%',
      changeType: 'positive'
    },
    {
      title: 'Pending Reviews',
      value: defaultMetrics?.pendingReviews,
      icon: 'Clock',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      change: '+3',
      changeType: 'neutral'
    },
    {
      title: 'Success Rate',
      value: `${defaultMetrics?.successRate}%`,
      icon: 'TrendingUp',
      color: 'text-success',
      bgColor: 'bg-success/10',
      change: '+2.1%',
      changeType: 'positive'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {metricCards?.map((metric, index) => (
        <div key={index} className="bg-card border border-border rounded-lg p-6 hover:shadow-card transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <div className={`flex items-center justify-center w-12 h-12 rounded-lg ${metric?.bgColor}`}>
              <Icon name={metric?.icon} size={24} className={metric?.color} />
            </div>
            <div className={`text-xs font-medium px-2 py-1 rounded-full ${
              metric?.changeType === 'positive' ?'text-success bg-success/10' 
                : metric?.changeType === 'negative' ?'text-error bg-error/10' :'text-muted-foreground bg-muted'
            }`}>
              {metric?.change}
            </div>
          </div>
          
          <div className="space-y-1">
            <p className="text-2xl font-bold text-foreground">{metric?.value}</p>
            <p className="text-sm text-muted-foreground">{metric?.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MetricsPanel;