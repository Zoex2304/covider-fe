// ============================================================================
// FILE: src/features/reports/services/ReportDataTransformer.ts
// ============================================================================

export interface ReportImageConfig {
  id: string;
  title: string;
  description: string;
  endpoint: string;
  params?: Record<string, string>;
  requiresParams?: boolean;
}

export interface ParamConfig {
  key: string;
  label: string;
  type: 'select' | 'input' | 'date' | 'number';
  options?: { value: string; label: string }[];
  defaultValue?: string;
  required?: boolean;
  min?: number;
  max?: number;
}

export interface DynamicReportConfig {
  id: string;
  title: string;
  description: string;
  baseEndpoint: string;
  paramConfigs: ParamConfig[];
}

export interface ReportEndpointData {
  url: string;
  filename: string;
  params: Record<string, string>;
}

export interface ParamValidationResult {
  isValid: boolean;
  errors: string[];
}

// ============================================================================
// DATA TRANSFORMATION SERVICE
// ============================================================================
export class ReportDataTransformer {
  private static readonly STATIC_REPORTS: ReportImageConfig[] = [
    {
      id: 'time-series',
      title: 'Time Series Report',
      description: 'Global timeline visualization',
      endpoint: '/api/v1/visualizations/time-series-chart',
    },
    {
      id: 'geographical',
      title: 'Geographical Report',
      description: 'Top countries by cases',
      endpoint: '/api/v1/visualizations/geographical-chart',
    },
    {
      id: 'dashboard',
      title: 'Dashboard Report',
      description: 'Comprehensive overview',
      endpoint: '/api/v1/visualizations/dashboard',
    },
    {
      id: 'correlation',
      title: 'Correlation Heatmap',
      description: 'Metric correlations',
      endpoint: '/api/v1/visualizations/correlation-heatmap',
    },
    {
      id: 'comparison-timeline',
      title: 'Comparison Timeline',
      description: 'Country comparison over time',
      endpoint: '/api/v1/comparisons/timeline-chart',
    },
    {
      id: 'comparison-composition',
      title: 'Case Composition',
      description: 'Case distribution by type',
      endpoint: '/api/v1/comparisons/composition-chart',
    },
  ];

  private static readonly DYNAMIC_REPORTS: DynamicReportConfig[] = [
    {
      id: 'wordcloud',
      title: 'Word Cloud',
      description: 'Dynamic word cloud visualization',
      baseEndpoint: '/api/v1/visualizations/wordcloud',
      paramConfigs: [
        {
          key: 'date',
          label: 'Date',
          type: 'date',
          defaultValue: new Date().toISOString().split('T')[0],
          required: true,
        },
        {
          key: 'metric',
          label: 'Metric',
          type: 'select',
          options: [
            { value: 'confirmed', label: 'Confirmed Cases' },
            { value: 'deaths', label: 'Deaths' },
            { value: 'recovered', label: 'Recovered' },
            { value: 'active', label: 'Active Cases' },
          ],
          defaultValue: 'confirmed',
          required: true,
        },
      ],
    },
    {
      id: 'anomalies',
      title: 'Anomaly Detection',
      description: 'Detect anomalies in COVID-19 data',
      baseEndpoint: '/api/v1/advanced-analytics/anomalies',
      paramConfigs: [
        {
          key: 'metric',
          label: 'Metric',
          type: 'select',
          options: [
            { value: 'confirmed', label: 'Confirmed Cases' },
            { value: 'deaths', label: 'Deaths' },
            { value: 'recovered', label: 'Recovered' },
          ],
          defaultValue: 'confirmed',
          required: true,
        },
        {
          key: 'format',
          label: 'Output Format',
          type: 'select',
          options: [
            { value: 'chart', label: 'Chart Image' },
          ],
          defaultValue: 'chart',
          required: true,
        },
      ],
    },
    {
      id: 'clustering',
      title: 'Country Clustering',
      description: 'Cluster countries by COVID-19 patterns',
      baseEndpoint: '/api/v1/advanced-analytics/clustering',
      paramConfigs: [
        {
          key: 'n_clusters',
          label: 'Number of Clusters',
          type: 'select',
          options: [
            { value: '3', label: '3 Clusters' },
            { value: '5', label: '5 Clusters' },
            { value: '7', label: '7 Clusters' },
          ],
          defaultValue: '5',
          required: true,
        },
        {
          key: 'format',
          label: 'Output Format',
          type: 'select',
          options: [
            { value: 'chart', label: 'Chart Image' },
          ],
          defaultValue: 'chart',
          required: true,
        },
      ],
    },
    {
      id: 'epidemic-waves',
      title: 'Epidemic Waves',
      description: 'Identify epidemic waves for a country',
      baseEndpoint: '/api/v1/advanced-analytics/epidemic-waves',
      paramConfigs: [
        {
          key: 'country',
          label: 'Country',
          type: 'input',
          defaultValue: 'US',
          required: true,
        },
        {
          key: 'format',
          label: 'Output Format',
          type: 'select',
          options: [
            { value: 'chart', label: 'Chart Image' },
          ],
          defaultValue: 'chart',
          required: true,
        },
      ],
    },
  ];

  transformStaticReport(report: ReportImageConfig, params?: Record<string, string>): ReportEndpointData {
    const url = this.buildEndpointUrl(report.endpoint, params);
    return {
      url,
      filename: `${report.id}.png`,
      params: params || {},
    };
  }

  transformDynamicReport(report: DynamicReportConfig, params: Record<string, string>): ReportEndpointData {
    const url = this.buildEndpointUrl(report.baseEndpoint, params);
    return {
      url,
      filename: `${report.id}_${this.generateParamSuffix(params)}.png`,
      params,
    };
  }

  private buildEndpointUrl(baseEndpoint: string, params?: Record<string, string>): string {
    if (!params || Object.keys(params).length === 0) {
      return baseEndpoint;
    }

    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) {
        queryParams.append(key, value);
      }
    });

    return `${baseEndpoint}?${queryParams.toString()}`;
  }

  private generateParamSuffix(params: Record<string, string>): string {
    return Object.entries(params)
      .map(([key, value]) => `${key}_${value}`)
      .join('_')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .toLowerCase();
  }

  validateParams(report: DynamicReportConfig, params: Record<string, string>): ParamValidationResult {
    const errors: string[] = [];

    report.paramConfigs.forEach(config => {
      const value = params[config.key];

      if (config.required && (!value || value.trim() === '')) {
        errors.push(`${config.label} is required`);
        return;
      }

      if (value && config.type === 'number') {
        const numValue = Number(value);
        if (isNaN(numValue)) {
          errors.push(`${config.label} must be a number`);
        } else {
          if (config.min !== undefined && numValue < config.min) {
            errors.push(`${config.label} must be at least ${config.min}`);
          }
          if (config.max !== undefined && numValue > config.max) {
            errors.push(`${config.label} must be at most ${config.max}`);
          }
        }
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  getStaticReports(): ReportImageConfig[] {
    return ReportDataTransformer.STATIC_REPORTS;
  }

  getDynamicReports(): DynamicReportConfig[] {
    return ReportDataTransformer.DYNAMIC_REPORTS;
  }

  getReportById(id: string): ReportImageConfig | DynamicReportConfig | undefined {
    const allReports = [...this.getStaticReports(), ...this.getDynamicReports()];
    return allReports.find(report => report.id === id);
  }

  isDynamicReport(report: ReportImageConfig | DynamicReportConfig): report is DynamicReportConfig {
    return 'paramConfigs' in report;
  }

  getDefaultParams(report: DynamicReportConfig): Record<string, string> {
    const params: Record<string, string> = {};
    
    report.paramConfigs.forEach(config => {
      if (config.defaultValue) {
        params[config.key] = config.defaultValue;
      }
    });

    return params;
  }
}