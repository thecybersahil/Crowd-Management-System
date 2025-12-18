import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { 
  Site, 
  FootfallResponse, 
  DwellTimeResponse, 
  OccupancyResponse, 
  DemographicsResponse, 
  EntryExitResponse, 
  BaseAnalyticsRequest, 
  EntryExitRequest 
} from '../models/analytics.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://hiring-dev.internal.kloudspot.com/api';

  getSites() {
    return this.http.get<Site[]>(`${this.apiUrl}/sites`);
  }

  getFootfall(request: BaseAnalyticsRequest) {
    return this.http.post<FootfallResponse>(`${this.apiUrl}/analytics/footfall`, request);
  }

  getDwellTime(request: BaseAnalyticsRequest) {
    return this.http.post<DwellTimeResponse>(`${this.apiUrl}/analytics/dwell`, request);
  }

  getOccupancy(request: BaseAnalyticsRequest) {
    return this.http.post<OccupancyResponse>(`${this.apiUrl}/analytics/occupancy`, request);
  }

  getDemographics(request: BaseAnalyticsRequest) {
    return this.http.post<DemographicsResponse>(`${this.apiUrl}/analytics/demographics`, request);
  }

  getEntries(request: EntryExitRequest) {
    return this.http.post<EntryExitResponse>(`${this.apiUrl}/analytics/entry-exit`, request);
  }

  getDateRange(date: Date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    return {
      fromUtc: Math.floor(start.getTime() / 1000),
      toUtc: Math.floor(end.getTime() / 1000)
    };
  }

  getTodayRange() {
    return this.getDateRange(new Date());
  }
}