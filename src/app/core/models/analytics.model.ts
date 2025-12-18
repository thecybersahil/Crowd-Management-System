export interface SiteZone {
  zoneId: string;
  name: string;
  securityLevel: string;
}

export interface Site {
  siteId: string;
  name: string;
  timezone: string;
  country: string;
  city: string;
  zones: SiteZone[];
}

export interface BaseAnalyticsRequest {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}

export interface EntryExitRequest extends BaseAnalyticsRequest {
  pageSize: number;
  pageNumber: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface FootfallResponse {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  footfall: number;
}

export interface DwellTimeResponse {
  siteId: string;
  fromUtc: number;
  toUtc: number;
  avgDwellMinutes: number;
  dwellRecords: number;
}

export interface OccupancyBucket {
  timestamp: number;
  count: number;
}

export interface OccupancyResponse {
  siteId: string;
  data: OccupancyBucket[];
}

export interface DemographicBucket {
  hour: string;
  male: number;
  female: number;
}

export interface DemographicsResponse {
  siteId: string;
  data: DemographicBucket[];
}

export interface VisitorRecord {
  personId: string;
  personName: string;
  zoneId: string;
  zoneName: string;
  severity: string;
  entryUtc: number;
  entryLocal: string;
  exitUtc: number;
  exitLocal: string;
  dwellMinutes: number;
}

export interface EntryExitResponse {
  siteId: string;
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: VisitorRecord[];
}

export interface VisitorLog {
  id: string;
  avatar: string;
  name: string;
  sex: string; 
  entryTime: string;
  exitTime: string;
  dwellTime: string;
}