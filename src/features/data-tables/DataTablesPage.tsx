// ============================================================================
// FILE: src/features/data-tables/DataTablesPage.tsx
// ============================================================================
import { useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ProcessedDataTable from './components/ProcessedDataTable';
import RawDataTable from './components/RawDataTable';

// ... imports

export default function DataTablesPage() {
  const [activeTab, setActiveTab] = useState('processed');

  return (
    <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
      <PageHeader
        title="Data Tables"
        description="Browse and analyze COVID-19 data with advanced filtering and sorting"
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
        <TabsList className="justify-start w-fit">
          <TabsTrigger value="processed">Processed Data</TabsTrigger>
          <TabsTrigger value="raw">Raw Data</TabsTrigger>
        </TabsList>

        <TabsContent value="processed" className="mt-6 flex-1 min-h-0">
          <ProcessedDataTable />
        </TabsContent>

        <TabsContent value="raw" className="mt-6 flex-1 min-h-0">
          <RawDataTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}
