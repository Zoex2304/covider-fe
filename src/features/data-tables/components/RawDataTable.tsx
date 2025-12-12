// ============================================================================
// FILE: src/features/data-tables/components/RawDataTable.tsx
// ============================================================================

import React from 'react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import DataSourceTab from './DataSourceTab';

const dataSources = [
  {
    trigger: 'processed-covid',
    label: 'Processed: COVID-19',
    fileType: 'processed' as const,
    fileId: 'covid_19_processed.csv',
  },
  {
    trigger: 'processed-population',
    label: 'Processed: Population (Merged)',
    fileType: 'processed' as const,
    fileId: 'world_population_merged.csv',
  },
  {
    trigger: 'raw-covid',
    label: 'Raw: COVID-19',
    fileType: 'raw' as const,
    fileId: 'covid_19_data.csv',
  },
  {
    trigger: 'raw-population',
    label: 'Raw: Population',
    fileType: 'raw' as const,
    fileId: 'worldpop2025.csv',
  },
  {
    trigger: 'raw-flags',
    label: 'Raw: Flags & Continents',
    fileType: 'raw' as const,
    fileId: 'countries_continents_codes_flags_url.csv',
  },
] as const;

export default function RawDataTable() {
  const defaultTab = dataSources[0].trigger;

  return (
    <Tabs defaultValue={defaultTab} className="w-full">
      <div className="overflow-x-auto pb-1">
        <TabsList className="flex w-max">
          {dataSources.map((source) => (
            <TabsTrigger key={source.trigger} value={source.trigger}>
              {source.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {dataSources.map((source) => (
        <TabsContent key={source.trigger} value={source.trigger}>
          <DataSourceTab
            fileType={source.fileType}
            fileId={source.fileId}
          />
        </TabsContent>
      ))}
    </Tabs>
  );
}