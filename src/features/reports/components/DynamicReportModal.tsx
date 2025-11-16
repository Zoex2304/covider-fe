// ============================================================================
// FILE: src/features/reports/components/DynamicReportModal.tsx
// ============================================================================
import { useEffect, useState } from 'react';
import BaseModal from '@/components/modals/BaseModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Download, Eye, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CustomAlert, CustomAlertDescription } from './CustomAlert';
import { useDynamicReportParams } from '../hooks/useReports';
import DataAvailabilityAlert from './DataAvailabilityAlert';
import type { DynamicReport, ReportParams } from '../types';

interface DynamicReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  report: DynamicReport | null;
  onGenerate: (
    report: DynamicReport,
    params: ReportParams,
    action: 'view' | 'download'
  ) => Promise<void>;
}

export default function DynamicReportModal({
  open,
  onOpenChange,
  report,
  onGenerate,
}: DynamicReportModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentAction, setCurrentAction] = useState<'view' | 'download' | null>(null);

  const {
    params,
    validationErrors,
    isValid,
    initializeParams,
    updateParam,
    resetParams,
  } = useDynamicReportParams(report);

  // Initialize params when modal opens
  useEffect(() => {
    if (open && report) {
      initializeParams();
      setIsProcessing(false);
      setCurrentAction(null);
    } else {
      resetParams();
    }
  }, [open, report, initializeParams, resetParams]);

  const handleView = async () => {
    if (report && isValid && !isProcessing) {
      setIsProcessing(true);
      setCurrentAction('view');
      try {
        await onGenerate(report, params, 'view');
      } finally {
        setIsProcessing(false);
        setCurrentAction(null);
      }
    }
  };

  const handleDownload = async () => {
    if (report && isValid && !isProcessing) {
      setIsProcessing(true);
      setCurrentAction('download');
      try {
        await onGenerate(report, params, 'download');
      } finally {
        setIsProcessing(false);
        setCurrentAction(null);
      }
    }
  };

  const handleDownloadWithTimestamp = async () => {
    if (report && isValid && !isProcessing) {
      setIsProcessing(true);
      setCurrentAction('download');
      try {
        const timestampedParams: ReportParams = {
          ...params,
          timestamp: new Date().toISOString(),
        };
        await onGenerate(report, timestampedParams, 'download');
      } finally {
        setIsProcessing(false);
        setCurrentAction(null);
      }
    }
  };

  if (!report) return null;

  const isViewProcessing = isProcessing && currentAction === 'view';
  const isDownloadProcessing = isProcessing && currentAction === 'download';

  return (
    <BaseModal
      open={open}
      onOpenChange={(newOpen) => {
        if (!isProcessing) {
          onOpenChange(newOpen);
        }
      }}
      title={report.title}
      size="md"
      description={report.description}
    >
      <div className="space-y-6">
        {/* Data Availability Info */}
        <DataAvailabilityAlert reportId={report.id} />

        {/* Parameter Inputs */}
        <div className="space-y-4">
          <h3 className="font-medium text-sm">Report Parameters</h3>

          {report.paramConfigs.map((config) => (
            <div key={config.key} className="space-y-2">
              <Label htmlFor={config.key} className="flex items-center gap-2">
                {config.label}
                {config.required && (
                  <span className="text-red-500 text-xs">*</span>
                )}
              </Label>

              {config.type === 'select' ? (
                <Select
                  value={params[config.key] || ''}
                  onValueChange={(value) => updateParam(config.key, value)}
                  disabled={isProcessing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={`Select ${config.label}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {config.options?.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : config.type === 'date' ? (
                <>
                  <Input
                    id={config.key}
                    type="date"
                    value={params[config.key] || ''}
                    onChange={(e) => updateParam(config.key, e.target.value)}
                    required={config.required}
                    disabled={isProcessing}
                    max="2020-12-31"
                    min="2020-01-22"
                  />
                  <p className="text-xs text-muted-foreground">
                    Data available: Jan 22, 2020 - Dec 31, 2020
                  </p>
                </>
              ) : config.type === 'number' ? (
                <Input
                  id={config.key}
                  type="number"
                  value={params[config.key] || ''}
                  onChange={(e) => updateParam(config.key, e.target.value)}
                  min={config.min}
                  max={config.max}
                  required={config.required}
                  placeholder={`Enter ${config.label}`}
                  disabled={isProcessing}
                />
              ) : (
                <Input
                  id={config.key}
                  type="text"
                  value={params[config.key] || ''}
                  onChange={(e) => updateParam(config.key, e.target.value)}
                  required={config.required}
                  placeholder={`Enter ${config.label}`}
                  disabled={isProcessing}
                />
              )}

              {config.defaultValue && (
                <p className="text-xs text-muted-foreground">
                  Default: {config.defaultValue}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <AlertDescription>
              <ul className="list-disc list-inside space-y-1">
                {validationErrors.map((error, index) => (
                  <li key={index} className="text-sm">
                    {error}
                  </li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {/* Validation Success */}
        {isValid && validationErrors.length === 0 && !isProcessing && (
          <Alert variant="default" className="border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-800">
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-500 shrink-0" />
            <AlertDescription className="text-green-800 dark:text-green-300">
              All parameters are valid. You can now generate the report.
            </AlertDescription>
          </Alert>
        )}

        {/* Processing Alert */}
        {isProcessing && (
          <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800">
            <Loader2 className="h-4 w-4 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
            <AlertDescription className="text-blue-800 dark:text-blue-300">
              {currentAction === 'view' 
                ? 'Loading report preview...' 
                : 'Preparing download...'}
            </AlertDescription>
          </Alert>
        )}

        {/* Current Parameters Summary */}
        {isValid && Object.keys(params).length > 0 && !isProcessing && (
          <div className="p-3 bg-muted rounded-lg">
            <h4 className="font-medium text-sm mb-2">Current Configuration:</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {Object.entries(params).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground">{key}:</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 pt-2">
          <div className="flex gap-2">
            <Button
              className="flex-1"
              onClick={handleView}
              disabled={!isValid || isProcessing}
              size="lg"
            >
              {isViewProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Loading...
                </>
              ) : (
                <>
                  <Eye className="mr-2 h-4 w-4" />
                  View Report
                </>
              )}
            </Button>

            <Button
              variant="outline"
              onClick={handleDownload}
              disabled={!isValid || isProcessing}
              size="lg"
            >
              {isDownloadProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
            </Button>
          </div>

          <Button
            variant="secondary"
            onClick={handleDownloadWithTimestamp}
            disabled={!isValid || isProcessing}
            size="sm"
          >
            {isDownloadProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Downloading...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Download with Timestamp
              </>
            )}
          </Button>
        </div>

        {/* Help Text */}
        <div className="text-xs text-muted-foreground border-t pt-3">
          <p>
            <strong>View:</strong> Opens the report in a modal for preview.
          </p>
          <p>
            <strong>Download:</strong> Downloads the report immediately.
          </p>
          <p>
            <strong>Download with Timestamp:</strong> Includes timestamp in
            filename for unique identification.
          </p>
        </div>
      </div>
    </BaseModal>
  );
}