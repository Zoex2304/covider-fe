// ============================================================================
// FILE: src/features/reports/ReportsPage.tsx
// ============================================================================
import { useState } from 'react';
import { toast } from 'sonner';
import PageHeader from '@/components/layout/PageHeader';
import LoadingOverlay from '@/components/feedback/LoadingOverlay';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Image, Download, Settings, Loader2 } from 'lucide-react';
import ImageModal from './components/ImageModal';
import DynamicReportModal from './components/DynamicReportModal';
import { useReports, useReportManager } from './hooks/useReports';
import { reportService } from './services/reportService';
import type { StaticReport, DynamicReport, ReportParams } from './types';

export default function ReportsPage() {
  const [dynamicModalOpen, setDynamicModalOpen] = useState(false);
  const [selectedDynamicReport, setSelectedDynamicReport] = useState<DynamicReport | null>(null);
  const [downloadingReportId, setDownloadingReportId] = useState<string | null>(null);

  const { staticReports, dynamicReports } = useReports();
  const { selectedImage, modalOpen, viewReport, closeModal, isViewing } = useReportManager();

  const handleViewStaticReport = async (report: StaticReport) => {
    try {
      const endpointData = reportService.prepareStaticEndpoint(report);
      const result = await viewReport(endpointData, report);

      if (!result.success) {
        toast.error(`Failed to load report: ${result.error}`);
      }
    } catch (error) {
      toast.error('An error occurred while viewing the report');
    }
  };

  const handleDownloadStaticReport = async (report: StaticReport) => {
    setDownloadingReportId(report.id);
    try {
      const endpointData = reportService.prepareStaticEndpoint(report);
      const result = await reportService.downloadReport(endpointData);

      if (result.success) {
        toast.success(`Downloaded ${result.filename}`);
      } else {
        toast.error(`Download failed: ${result.error}`);
      }
    } catch (error) {
      toast.error('An error occurred while downloading the report');
    } finally {
      setDownloadingReportId(null);
    }
  };

  const handleViewDynamicReport = (report: DynamicReport) => {
    setSelectedDynamicReport(report);
    setDynamicModalOpen(true);
  };

  const handleDynamicReportAction = async (
    report: DynamicReport,
    params: ReportParams,
    action: 'view' | 'download'
  ) => {
    if (action === 'download') {
      setDownloadingReportId(report.id);
    }

    try {
      const endpointData = reportService.prepareDynamicEndpoint(report, params);

      if (action === 'view') {
        const result = await viewReport(endpointData, report);
        if (!result.success) {
          toast.error(`Failed to load report: ${result.error}`);
        }
      } else {
        const result = await reportService.downloadReport(endpointData);
        if (result.success) {
          toast.success(`Downloaded ${result.filename}`);
        } else {
          toast.error(`Download failed: ${result.error}`);
        }
      }

      setDynamicModalOpen(false);
    } catch (error) {
      toast.error(`Failed to ${action} report`);
    } finally {
      if (action === 'download') {
        setDownloadingReportId(null);
      }
    }
  };

  return (
    <>
      <div className="space-y-6">
        <PageHeader
          title="Reports"
          description="Backend-generated visualization reports and images"
        />

        {/* Static Reports Section */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Static Reports</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {staticReports.map((report) => {
              const isDownloading = downloadingReportId === report.id;
              
              return (
                <Card key={report.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Image className="h-5 w-5" />
                      {report.title}
                    </CardTitle>
                    <CardDescription>{report.description}</CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        onClick={() => handleViewStaticReport(report)}
                        disabled={isDownloading}
                      >
                        View Image
                      </Button>

                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDownloadStaticReport(report)}
                        disabled={isDownloading}
                      >
                        {isDownloading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Dynamic Reports Section */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Dynamic Reports</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {dynamicReports.map((report) => {
              const isDownloading = downloadingReportId === report.id;
              
              return (
                <Card key={report.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      {report.title}
                    </CardTitle>
                    <CardDescription>{report.description}</CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        onClick={() => handleViewDynamicReport(report)}
                        disabled={isDownloading}
                      >
                        Configure & View
                      </Button>

                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleViewDynamicReport(report)}
                        disabled={isDownloading}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </div>

      {/* Loading Overlay - Shows when viewing report */}
      <LoadingOverlay
        isLoading={isViewing}
        text="Loading report image..."
        size="lg"
      />

      {/* Modals */}
      <ImageModal
        open={modalOpen}
        onOpenChange={closeModal}
        imageUrl={selectedImage || ''}
      />

      <DynamicReportModal
        open={dynamicModalOpen}
        onOpenChange={setDynamicModalOpen}
        report={selectedDynamicReport}
        onGenerate={handleDynamicReportAction}
      />
    </>
  );
}