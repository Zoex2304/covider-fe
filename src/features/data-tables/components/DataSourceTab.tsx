// ============================================================================
// FILE: src/features/data-tables/components/DataSourceTab.tsx
// ============================================================================

import React from 'react';
import { useDataSource } from '../hooks/useDataSources';
import type { DataSourceType } from '../types';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, FileWarning, Info } from 'lucide-react';

interface DataSourceTabProps {
  fileType: DataSourceType;
  fileId: string;
}

export default function DataSourceTab({ fileType, fileId }: DataSourceTabProps) {
  const { data, isLoading, isError, error } = useDataSource(fileType, fileId);

  if (isLoading) {
    return <DataSourceLoadingSkeleton />;
  }

  if (isError) {
    return (
      <Alert variant="destructive" className="mt-4">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error Loading Data</AlertTitle>
        <AlertDescription>
          {error?.message || `Gagal memuat ${fileId}.`}
        </AlertDescription>
      </Alert>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <Alert variant="default" className="mt-4">
        <FileWarning className="h-4 w-4" />
        <AlertTitle>No Data Available</AlertTitle>
        <AlertDescription>
          Tidak ada data yang ditemukan untuk file {fileId}.
        </AlertDescription>
      </Alert>
    );
  }

  const columns = Object.keys(data.data[0] || {});

  return (
    <div className="space-y-4 mt-4">
      <Alert variant="default" className="bg-muted/50">
        <Info className="h-4 w-4" />
        <AlertTitle className="font-semibold">{data.description}</AlertTitle>
        <AlertDescription>
          <div className="flex flex-col md:flex-row md:gap-4">
            <span>
              Total baris di file:{" "}
              <strong>{data.total_rows.toLocaleString()}</strong> {/* Diubah */}
            </span>
            <span>
              Baris ditampilkan:{" "}
              <strong>{data.returned_rows.toLocaleString()}</strong> {/* Diubah */}
            </span>
            <span>
              Metode: <strong>{data.slicing_applied}</strong>
            </span>
          </div>
        </AlertDescription>
      </Alert>

      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto relative max-h-[600px]">
          <Table>
            <TableHeader className="sticky top-0 bg-muted/95 z-10">
              <TableRow>
                {columns.map((colName) => (
                  <TableHead key={colName} className="whitespace-nowrap">
                    {colName}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {columns.map((colName) => (
                    <TableCell key={`${rowIndex}-${colName}`} className="whitespace-nowrap">
                      {String(row[colName] ?? 'null')}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
            <TableCaption>
              Pratinjau data untuk file {data.file_id}.
            </TableCaption>
          </Table>
        </div>
      </div>
    </div>
  );
}

const DataSourceLoadingSkeleton: React.FC = () => (
  <div className="space-y-4 mt-4">
    <Skeleton className="h-20 w-full" />
    <div className="border rounded-lg p-4">
      <Skeleton className="h-10 w-full mb-2" />
      <div className="space-y-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  </div>
);