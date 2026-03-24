export interface RegionTension {
  id: string;
  scenario_id: string;
  region_code: string;
  region_name: string;
  tension_level: number;
  turn_number: number;
  contributing_factors: string[];
  updated_at: string;
}

export interface MapData {
  regions: RegionTension[];
  hot_spots: HotSpot[];
}

export interface HotSpot {
  region_code: string;
  region_name: string;
  tension_level: number;
  recent_events: string[];
}

export const REGIONS: Record<string, string> = {
  "US": "United States",
  "CN": "China",
  "RU": "Russia",
  "EU": "European Union",
  "IN": "India",
  "IR": "Iran",
  "SA": "Saudi Arabia",
  "KP": "North Korea",
  "TW": "Taiwan",
  "UA": "Ukraine",
  "SY": "Syria",
  "KR": "South Korea",
  "JP": "Japan",
  "IL": "Israel",
  "PS": "Palestine",
  "AF": "Afghanistan",
  "PK": "Pakistan",
  "GB": "United Kingdom",
  "FR": "France",
  "DE": "Germany",
  "BR": "Brazil",
  "AU": "Australia",
  "TR": "Turkey",
  "EG": "Egypt",
  "NG": "Nigeria",
  "ZA": "South Africa",
  "MX": "Mexico",
  "AR": "Argentina",
  "ID": "Indonesia",
  "VN": "Vietnam",
};
