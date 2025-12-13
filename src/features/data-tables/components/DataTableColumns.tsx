// ============================================================================
// FILE: src/features/data-tables/components/DataTableColumns.tsx
// ============================================================================
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown } from "lucide-react";
import { formatNumber, formatDate } from "@/utils/formatters";

export interface CovidDataRow {
  country: string;
  confirmed: number;
  deaths: number;
  recovered: number;
  active: number;
  cfr?: number;
  recoveryrate?: number;
  observationdate: string;
  [key: string]: string | number | undefined;
}

export const createCovidDataColumns = (): ColumnDef<CovidDataRow>[] => [
  {
    accessorKey: "country",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Country
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="font-medium">{row.getValue("country")}</div>
    ),
  },
  {
    accessorKey: "confirmed",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Confirmed
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="text-blue-600 font-semibold">
        {formatNumber(row.getValue("confirmed"))}
      </div>
    ),
  },
  {
    accessorKey: "deaths",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Deaths
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="text-red-600 font-semibold">
        {formatNumber(row.getValue("deaths"))}
      </div>
    ),
  },
  {
    accessorKey: "recovered",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Recovered
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="text-green-600 font-semibold">
        {formatNumber(row.getValue("recovered"))}
      </div>
    ),
  },
  {
    accessorKey: "active",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Active
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <div className="text-orange-600 font-semibold">
        {formatNumber(row.getValue("active"))}
      </div>
    ),
  },
  {
    accessorKey: "observationdate",
    header: "Last Updated",
    cell: ({ row }) => (
      <div className="text-muted-foreground">
        {formatDate(row.getValue("observationdate"))}
      </div>
    ),
  },
];
