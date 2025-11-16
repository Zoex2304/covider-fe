// ============================================================================
// FILE: src/features/reports/hooks/useReports.ts
// React hooks for report operations
// ============================================================================

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useCallback, useMemo } from 'react';
import { reportService } from '../services/reportService';
import type {
  Report,
  StaticReport,
  DynamicReport,
  ReportParams,
  ReportEndpointData,
  ValidationResult,
} from '../types';
import { isDynamicReport } from '../types';

// ===== Query Keys =====
const QUERY_KEYS = {
  reports: ['reports'] as const,
  staticReports: ['reports', 'static'] as const,
  dynamicReports: ['reports', 'dynamic'] as const,
  reportById: (id: string) => ['reports', id] as const,
  reportImage: (url: string, params: ReportParams) =>
    ['reports', 'image', url, params] as const,
};

// ===== Main Reports Hook =====
export function useReports() {
  const staticReports = useMemo(
    () => reportService.getStaticReports(),
    []
  );

  const dynamicReports = useMemo(
    () => reportService.getDynamicReports(),
    []
  );

  const allReports = useMemo(
    () => reportService.getAllReports(),
    []
  );

  return {
    staticReports,
    dynamicReports,
    allReports,
    isLoading: false,
  };
}

// ===== Report by ID Hook =====
export function useReportById(id: string) {
  const report = useMemo(
    () => reportService.findReportById(id),
    [id]
  );

  return {
    report,
    isStatic: report ? !isDynamicReport(report) : false,
    isDynamic: report ? isDynamicReport(report) : false,
    exists: !!report,
  };
}

// ===== Report Operations Hook =====
export function useReportOperations() {
  const queryClient = useQueryClient();

  const viewMutation = useMutation({
    mutationFn: (endpointData: ReportEndpointData) =>
      reportService.viewReport(endpointData),
    onSuccess: (result, endpointData) => {
      if (result.success && result.imageUrl) {
        queryClient.setQueryData(
          QUERY_KEYS.reportImage(endpointData.url, endpointData.params),
          result.imageUrl
        );
      }
    },
  });

  const downloadMutation = useMutation({
    mutationFn: (endpointData: ReportEndpointData) =>
      reportService.downloadReport(endpointData),
  });

  const downloadMultipleMutation = useMutation({
    mutationFn: (reports: Array<{ report: Report; params?: ReportParams }>) =>
      reportService.downloadMultipleReports(reports),
  });

  return {
    viewReport: viewMutation.mutateAsync,
    downloadReport: downloadMutation.mutateAsync,
    downloadMultiple: downloadMultipleMutation.mutateAsync,
    isViewing: viewMutation.isPending,
    isDownloading: downloadMutation.isPending,
    isDownloadingMultiple: downloadMultipleMutation.isPending,
    viewError: viewMutation.error,
    downloadError: downloadMutation.error,
  };
}

// ===== Report Manager Hook =====
export function useReportManager() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeReport, setActiveReport] = useState<Report | null>(null);

  const { viewReport, isViewing, viewError } = useReportOperations();

  const viewReportImage = useCallback(
    async (endpointData: ReportEndpointData, report?: Report) => {
      const result = await viewReport(endpointData);

      if (result.success && result.imageUrl) {
        setSelectedImage(result.imageUrl);
        setActiveReport(report || null);
        setModalOpen(true);
      }

      return result;
    },
    [viewReport]
  );

  const closeModal = useCallback(() => {
    if (selectedImage) {
      reportService.cleanupBlobUrl(selectedImage);
    }
    setModalOpen(false);
    setSelectedImage(null);
    setActiveReport(null);
  }, [selectedImage]);

  return {
    selectedImage,
    modalOpen,
    activeReport,
    isViewing,
    viewError,
    viewReport: viewReportImage,
    closeModal,
  };
}

// ===== Dynamic Report Params Hook =====
export function useDynamicReportParams(report: DynamicReport | null) {
  const [params, setParams] = useState<ReportParams>({});
  const [validationErrors, setValidationErrors] = useState<readonly string[]>(
    []
  );

  const initializeParams = useCallback(() => {
    if (report) {
      const defaultParams = reportService.getDefaultParams(report);
      setParams(defaultParams);
      validateCurrentParams(report, defaultParams);
    }
  }, [report]);

  const validateCurrentParams = useCallback(
    (report: DynamicReport, paramsToValidate: ReportParams) => {
      const validation = reportService.validateDynamicParams(
        report,
        paramsToValidate
      );
      setValidationErrors(validation.errors);
      return validation;
    },
    []
  );

  const updateParam = useCallback(
    (key: string, value: string) => {
      const newParams = { ...params, [key]: value };
      setParams(newParams);

      if (report) {
        validateCurrentParams(report, newParams);
      }
    },
    [params, report, validateCurrentParams]
  );

  const isValid = useMemo(() => {
    if (!report) return false;
    const validation = validateCurrentParams(report, params);
    return validation.isValid;
  }, [report, params, validateCurrentParams]);

  const resetParams = useCallback(() => {
    setParams({});
    setValidationErrors([]);
  }, []);

  return {
    params,
    validationErrors,
    isValid,
    initializeParams,
    updateParam,
    resetParams,
  };
}

// ===== Quick Operations Hooks =====
export function useQuickReportView() {
  const mutation = useMutation({
    mutationFn: ({
      reportId,
      params,
    }: {
      reportId: string;
      params?: ReportParams;
    }) => reportService.quickViewStaticReport(reportId, params),
  });

  return {
    viewReport: mutation.mutateAsync,
    isViewing: mutation.isPending,
    error: mutation.error,
  };
}

export function useQuickReportDownload() {
  const mutation = useMutation({
    mutationFn: ({
      reportId,
      params,
    }: {
      reportId: string;
      params?: ReportParams;
    }) => reportService.quickDownloadStaticReport(reportId, params),
  });

  return {
    downloadReport: mutation.mutateAsync,
    isDownloading: mutation.isPending,
    error: mutation.error,
  };
}