export interface GeographicalCountry {
  country: string;
  confirmed: number;
  deaths: number;
  recovered: number;
  active: number;
  cfr: number;
  recoveryrate: number;
  activerate: number;
  observationdate?: string;
  population_2020?: number;
  population_2021?: number;
  population_2024?: number;
  image_url?: string;
  alpha2?: string;
  alpha3?: string;
  region?: string;
  subregion?: string;
  regioncode?: number;
  subregioncode?: number;
}

export interface CountriesSummaryResponse {
  status: string;
  data: GeographicalCountry[];
  total_countries: number;
}

export interface TopCountriesResponse {
  status: string;
  metric: string;
  data: GeographicalCountry[];
  total_records: number;
  summary: {
    total_countries: number;
    total_metric_value: number;
    average_metric_value: number;
    max_metric_value: number;
    min_metric_value: number;
    top_country: {
      name: string;
      value: number;
    };
  };
}

export interface CountryDetailResponse {
  status: string;
  data: GeographicalCountry & {
    last_updated?: string;
  };
}

export interface ProvinceData {
  provincestate: string;
  confirmed: number;
  deaths: number;
  recovered: number;
  active: number;
  cfr: number;
  recoveryrate: number;
  activerate: number;
  population_2024?: number;
  image_url?: string;
  alpha2?: string;
  region?: string;
}

export interface ProvincesResponse {
  status: string;
  country: string;
  data: ProvinceData[];
  total_provinces: number;
}

export interface CompareCountriesResponse {
  status: string;
  countries: string[];
  data: GeographicalCountry[];
}

export interface TimeSeriesData {
  observationdate: string;
  confirmed: number;
  deaths: number;
  recovered: number;
  active: number;
  daily_confirmed: number;
  daily_deaths: number;
  daily_recovered: number;
  [key: string]: unknown;
}

export interface TimeSeriesResponse {
  status: string;
  country: string;
  data: TimeSeriesData[];
  total_records: number;
}

export interface GlobalTimeSeriesResponse {
  status: string;
  data: TimeSeriesData[];
  total_records: number;
}
