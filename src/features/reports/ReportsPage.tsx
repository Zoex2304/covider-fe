// ============================================================================
// FILE: src/features/reports/ReportsPage.tsx
// ============================================================================
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import PageHeader from '@/components/layout/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Image, Download, Settings, Loader2 } from 'lucide-react';
import ImageModal from './components/ImageModal';
import DynamicReportModal from './components/DynamicReportModal';
import { useReports } from './hooks/useReports';
import { reportService } from './services/reportService';
import type { StaticReport, DynamicReport, ReportParams } from './types';
import { useImageGenerationStore } from '@/features/advanced-insights/stores/useImageGenerationStore';

export default function ReportsPage() {
  const [dynamicModalOpen, setDynamicModalOpen] = useState(false);
  const [selectedDynamicReport, setSelectedDynamicReport] = useState<DynamicReport | null>(null);
  const [downloadingReportId, setDownloadingReportId] = useState<string | null>(null);

  const { staticReports, dynamicReports } = useReports();

  // Local state for image viewing (replacing blocking useReportManager)
  const [localModalOpen, setLocalModalOpen] = useState(false);
  const [localSelectedImage, setLocalSelectedImage] = useState<string>('');

  // Store for background generation
  const { generateImage, jobs } = useImageGenerationStore();

  const handleViewStaticReport = async (report: StaticReport) => {
    // Get the endpoint URL
    try {
      const endpointData = reportService.prepareStaticEndpoint(report);
      const url = endpointData.url;

      // Check cache first
      if (jobs[url]?.imageData && jobs[url].status === 'ready') {
        setLocalSelectedImage(jobs[url].imageData!);
        setLocalModalOpen(true);
        return;
      }

      toast.info("Report generation started", { description: "You will be notified when it is ready." });

      // Trigger background job
      generateImage(url, false, { type: 'report', title: report.title, sourcePage: '/reports' });
    } catch {
      toast.error("Failed to prepare report request.");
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
    } catch {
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
        // Construct clean URL depending on params
        let cleanUrl = endpointData.url;
        if (endpointData.params && Object.keys(endpointData.params).length > 0) {
          // Check if params are already in URL (path params)
          // If they are query params, append them.
          // Simplified check: assume reportService returns base URL + params separately if not path params.
          // But generateImage expects a full URL if it's GET.
          // We can reconstruct query string.
          const searchParams = new URLSearchParams();
          Object.entries(endpointData.params).forEach(([key, val]) => {
            if (val) searchParams.append(key, String(val));
          });
          const qs = searchParams.toString();
          if (qs && !cleanUrl.includes('?')) {
            cleanUrl += `?${qs}`;
          } else if (qs) {
            cleanUrl += `&${qs}`;
          }
        }

        if (jobs[cleanUrl]?.imageData && jobs[cleanUrl].status === 'ready') {
          setDynamicModalOpen(false);
          setLocalSelectedImage(jobs[cleanUrl].imageData!);
          setLocalModalOpen(true);
          return;
        }

        setDynamicModalOpen(false);
        toast.info("Report generation started", { description: "You will be notified when it is ready." });
        generateImage(cleanUrl, false, { type: 'report', title: report.title, sourcePage: '/reports' });
      } else {
        const result = await reportService.downloadReport(endpointData);
        if (result.success) {
          toast.success(`Downloaded ${result.filename}`);
        } else {
          toast.error(`Download failed: ${result.error}`);
        }
      }
    } catch {
      toast.error(`Failed to ${action} report`);
    } finally {
      if (action === 'download') {
        setDownloadingReportId(null);
      }
    }
  };

  // Listen for OPEN_REPORT_MODAL events
  useEffect(() => {
    const handleOpenReport = (event: Event) => {
      const customEvent = event as CustomEvent;
      const { url } = customEvent.detail || {};
      if (url && jobs[url]?.imageData) {
        setLocalSelectedImage(jobs[url].imageData!);
        setLocalModalOpen(true);
      }
    };

    window.addEventListener('OPEN_REPORT_MODAL', handleOpenReport);
    return () => window.removeEventListener('OPEN_REPORT_MODAL', handleOpenReport);
  }, [jobs]);

  // Handle pending modal events after navigation
  useEffect(() => {
    const pendingEvent = sessionStorage.getItem('pendingModalEvent');
    if (pendingEvent) {
      try {
        const { eventType, detail } = JSON.parse(pendingEvent);
        sessionStorage.removeItem('pendingModalEvent');
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent(eventType, detail ? { detail } : undefined));
        }, 100);
      } catch (e) {
        console.error('Failed to parse pending modal event', e);
      }
    }
  }, []);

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
              const endpointData = reportService.prepareStaticEndpoint(report);
              const url = endpointData.url;
              const jobStatus = jobs[url]?.status;
              const isProcessing = jobStatus === 'processing';
              const isDownloading = downloadingReportId === report.id;
              const isDisabled = isDownloading || isProcessing;

              return (
                <Card key={report.id} className="bg-card/30 backdrop-blur-md border-border/40">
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
                        disabled={isDisabled}
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          'View Image'
                        )}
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
                <Card key={report.id} className="bg-card/30 backdrop-blur-md border-border/40">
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

      {/* Modals */}
      <ImageModal
        open={localModalOpen}
        onOpenChange={setLocalModalOpen}
        imageUrl={localSelectedImage}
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
