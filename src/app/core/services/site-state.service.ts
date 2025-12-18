import { Injectable, inject, signal, computed } from '@angular/core';
import { AnalyticsService } from './analytics.service';
import { Site } from '../models/analytics.model';

@Injectable({ providedIn: 'root' })
export class SiteStateService {
  private readonly analyticsService = inject(AnalyticsService);

  sites = signal<Site[]>([]);
  currentSite = signal<Site | null>(null);
  
  currentSiteId = computed(() => this.currentSite()?.siteId ?? '');

  constructor() {
    this.loadSites();
  }

  private loadSites() {
    this.analyticsService.getSites().subscribe({
      next: (siteList) => {
        if (!siteList || siteList.length === 0) return;

        this.sites.set(siteList);

        const savedId = localStorage.getItem('selected_site_id');
        const foundSite = siteList.find(s => s.siteId === savedId);
        
        this.setSite(foundSite || siteList[0]);
      },
      error: () => {} 
    });
  }

  setSite(site: Site) {
    this.currentSite.set(site);
    localStorage.setItem('selected_site_id', site.siteId);
  }
}