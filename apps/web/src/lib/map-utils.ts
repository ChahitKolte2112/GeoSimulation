/**
 * Map utilities for world map visualization.
 * Using react-simple-maps with Natural Earth TopoJSON data.
 */

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export { GEO_URL };

/**
 * Map ISO 3166-1 alpha-2 codes to ISO 3166-1 numeric codes used in TopoJSON.
 * This allows matching our region codes to map geometry.
 */
export const COUNTRY_CODE_TO_NUMERIC: Record<string, string> = {
  US: "840", CN: "156", RU: "643", IN: "356", IR: "364",
  SA: "682", KP: "408", TW: "158", UA: "804", SY: "760",
  KR: "410", JP: "392", IL: "376", PS: "275", AF: "004",
  PK: "586", GB: "826", FR: "250", DE: "276", BR: "076",
  AU: "036", TR: "792", EG: "818", NG: "566", ZA: "710",
  MX: "484", AR: "032", ID: "360", VN: "704",
};

/**
 * Map ISO alpha-2 codes to ISO alpha-3 codes (used in some TopoJSON datasets).
 */
export const ALPHA2_TO_ALPHA3: Record<string, string> = {
  US: "USA", CN: "CHN", RU: "RUS", IN: "IND", IR: "IRN",
  SA: "SAU", KP: "PRK", TW: "TWN", UA: "UKR", SY: "SYR",
  KR: "KOR", JP: "JPN", IL: "ISR", PS: "PSE", AF: "AFG",
  PK: "PAK", GB: "GBR", FR: "FRA", DE: "DEU", BR: "BRA",
  AU: "AUS", TR: "TUR", EG: "EGY", NG: "NGA", ZA: "ZAF",
  MX: "MEX", AR: "ARG", ID: "IDN", VN: "VNM",
};
