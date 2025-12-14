// ============================================================================
// FILE: src/features/countries/CountriesPage.tsx
// ============================================================================
import { useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { useCountriesSummary } from "@/services/queries/countryQueries";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {
  Search,
  ExternalLink,
  TrendingUp,
  Activity,
  Users,
  RefreshCw,
} from "lucide-react";
import LoadingSpinner from "@/components/feedback/LoadingSpinner";
import ErrorAlert from "@/components/feedback/ErrorAlert";
import CountryDetailModal from "./components/CountryDetailModal";
import { formatNumber } from "@/utils/formatters";
import type {
  GeographicalCountry,
  CountriesSummaryResponse,
} from "./types/geographical";
import { Button } from "@/components/ui/button";
import { useRefreshQuery } from "@/hooks/useRefreshQuery";

export default function CountriesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { data, isLoading, error, refetch } = useCountriesSummary();
  const { refresh } = useRefreshQuery(['countries-summary']);

  const handleCountryClick = (country: string) => {
    setSelectedCountry(country);
    setModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" text="Loading countries data..." />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorAlert
        title="Failed to load countries"
        message="Unable to fetch countries data. Please try again."
        onRetry={() => refetch()}
      />
    );
  }

  const countries = (data as CountriesSummaryResponse)?.data || [];
  const filteredCountries = countries.filter((country: GeographicalCountry) =>
    country.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Countries"
        description="Detailed COVID-19 statistics by country"
      >
        <Button onClick={refresh} variant="outline" size="sm" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Refresh Data
        </Button>
      </PageHeader>

      {/* Search Bar */}
      <Card className="bg-card/30 backdrop-blur-md border-border/40">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search countries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {/* Countries Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredCountries.map((country: GeographicalCountry) => (
          <Card
            key={country.country}
            className="group relative overflow-hidden rounded-xl border-2 border-border/40 bg-gradient-to-br from-card/40 via-card/30 to-card/40 backdrop-blur-lg shadow-lg hover:border-primary/60 hover:shadow-2xl hover:shadow-primary/20 transition-all duration-300 cursor-pointer hover:scale-[1.02]"
            onClick={() => handleCountryClick(country.country)}
          >
            {/* Gradient accent on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            <CardHeader className="relative pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-xl font-bold truncate flex items-center gap-2">
                    {country.image_url && (
                      <img
                        src={country.image_url}
                        alt={`${country.country} flag`}
                        className="w-6 h-4 object-cover rounded shadow-sm flex-shrink-0"
                      />
                    )}
                    <span className="truncate">{country.country}</span>
                  </CardTitle>
                  <CardDescription className="text-sm mt-1">
                    {country.region || "Unknown Region"} {country.alpha2 && `• ${country.alpha2}`}
                  </CardDescription>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </CardHeader>

            <CardContent className="space-y-4 relative">
              {/* Main Statistics Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">Confirmed</p>
                  <p className="text-lg font-bold text-blue-700 dark:text-blue-300">
                    {formatNumber(country.confirmed)}
                  </p>
                </div>
                <div className="bg-red-50 dark:bg-red-950/30 rounded-lg p-3 border border-red-200 dark:border-red-800">
                  <p className="text-xs font-medium text-red-600 dark:text-red-400 mb-1">Deaths</p>
                  <p className="text-lg font-bold text-red-700 dark:text-red-300">
                    {formatNumber(country.deaths)}
                  </p>
                </div>
                <div className="bg-green-50 dark:bg-green-950/30 rounded-lg p-3 border border-green-200 dark:border-green-800">
                  <p className="text-xs font-medium text-green-600 dark:text-green-400 mb-1">Recovered</p>
                  <p className="text-lg font-bold text-green-700 dark:text-green-300">
                    {formatNumber(country.recovered)}
                  </p>
                </div>
                <div className="bg-orange-50 dark:bg-orange-950/30 rounded-lg p-3 border border-orange-200 dark:border-orange-800">
                  <p className="text-xs font-medium text-orange-600 dark:text-orange-400 mb-1">Active</p>
                  <p className="text-lg font-bold text-orange-700 dark:text-orange-300">
                    {formatNumber(country.active)}
                  </p>
                </div>
              </div>

              {/* Population Data */}
              {country.population_2024 && (
                <div className="bg-muted/50 rounded-lg p-3 border">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <p className="text-xs font-medium text-muted-foreground">Population 2024</p>
                  </div>
                  <p className="text-base font-semibold text-center">
                    {formatNumber(country.population_2024)}
                  </p>
                </div>
              )}

              {/* Rate Statistics */}
              <div className="flex items-center justify-between pt-3 border-t">
                <div className="flex flex-col items-center gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">CFR</span>
                  </div>
                  <Badge variant="secondary" className="text-xs font-semibold">
                    {country.cfr?.toFixed(2) || "0.00"}%
                  </Badge>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">Recovery</span>
                  </div>
                  <Badge variant="secondary" className="text-xs font-semibold">
                    {country.recoveryrate?.toFixed(2) || "0.00"}%
                  </Badge>
                </div>
              </div>

              {/* Last Updated */}
              <div className="text-xs text-center text-muted-foreground pt-2 border-t">
                Last updated: {country.observationdate || "N/A"}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCountries.length === 0 && (
        <Card className="bg-card/30 backdrop-blur-md border-border/40">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No countries found matching your search.
            </p>
          </CardContent>
        </Card>
      )}

      <CountryDetailModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        country={selectedCountry || ""}
      />
    </div>
  );
}
