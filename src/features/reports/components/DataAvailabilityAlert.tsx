// ============================================================================
// FILE: src/features/reports/components/DataAvailabilityAlert.tsx
// ============================================================================

import { CustomAlert, CustomAlertDescription } from './CustomAlert';

interface DataAvailabilityAlertProps {
  reportId: string;
}

export default function DataAvailabilityAlert({ reportId }: DataAvailabilityAlertProps) {
  // Define data availability info for different reports
  const dataInfo: Record<string, { dateRange: string; note: string }> = {
    wordcloud: {
      dateRange: 'January 22, 2020 - December 31, 2020',
      note: 'Word cloud requires data from the specified date. Please select a date within the available range.',
    },
    'epidemic-waves': {
      dateRange: 'January 22, 2020 - December 31, 2020',
      note: 'Epidemic wave analysis requires historical data. Ensure the country has sufficient data points.',
    },
    anomalies: {
      dateRange: 'Full dataset available',
      note: 'Anomaly detection analyzes the entire dataset to identify unusual patterns.',
    },
    clustering: {
      dateRange: 'Full dataset available',
      note: 'Clustering analysis uses aggregated data from the entire time period.',
    },
  };

  const info = dataInfo[reportId];

  if (!info) return null;

  return (
    <CustomAlert variant="info">
      <CustomAlertDescription>
        <div className="space-y-1">
          <p className="font-semibold">Data Availability:</p>
          <p className="text-xs opacity-90">{info.dateRange}</p>
          <p className="text-xs mt-2 opacity-90">{info.note}</p>
        </div>
      </CustomAlertDescription>
    </CustomAlert>
  );
}