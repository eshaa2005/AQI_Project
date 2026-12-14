export interface DistrictMonthlyHCHO {
  month: string;
  mean_hcho: number;
  image_count: number;
}

export interface DistrictHotspot {
  district: string;
  hq: string;
  zone: string;
  type: string;
  cpcb_stations: number;
  has_cpcb_ground_truth: boolean;
  annual_mean_hcho: number;
  min_hcho: number;
  max_hcho: number;
  std_hcho: number;
  total_satellite_images: number;
  centroid: [number, number]; // [lat, lng]
  monthly_series: DistrictMonthlyHCHO[];
  rank?: number;
}

export interface MumbaiDailyRecord {
  date: string;
  aqi: number;
  predicted_aqi: number;
  residual: number;
  persistence_aqi: number;
  category: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor' | 'Very Poor' | 'Severe';
  pollutants: string;
  t2m: number;
  d2m: number;
  wind_speed: number;
  u10: number;
  v10: number;
  hcho: number;
  hcho_sci: string;
}

export interface ModelFeature {
  feature: string;
  label: string;
  importance: number;
  observed_in_rural: boolean;
  source: string;
}

export interface ModelBenchmark {
  MAE: number;
  RMSE: number;
  R2: number;
}

export interface ModelEvaluation {
  benchmarks: {
    Persistence: ModelBenchmark;
    RandomForest_without_HCHO: ModelBenchmark;
    RandomForest_with_HCHO: ModelBenchmark;
  };
  model_type: string;
  features: ModelFeature[];
  hcho_impact_summary: {
    mae_reduction: number;
    rmse_reduction: number;
    r2_gain: number;
  };
  scientific_conclusion: string;
}

export interface MaharashtraSummary {
  total_districts: number;
  reporting_period: string;
  latest_month: string;
  total_satellite_observations: number;
  statewide_annual_mean: number;
  highest_district: {
    name: string;
    mean: number;
    rank: number;
  };
  lowest_district: {
    name: string;
    mean: number;
    rank: number;
  };
  highest_month: {
    month: string;
    name: string;
    mean: number;
  };
  lowest_month: {
    month: string;
    name: string;
    mean: number;
  };
  monthly_trend: {
    month: string;
    mean_hcho: number;
  }[];
  unmonitored_districts_count: number;
  monitored_districts_count: number;
  mumbai_model_mae: number;
  mumbai_model_r2: number;
}

export type PageView = 
  | 'overview'
  | 'rural-explorer'
  | 'hotspots'
  | 'mumbai-aqi'
  | 'model-perf'
  | 'data-catalog';
