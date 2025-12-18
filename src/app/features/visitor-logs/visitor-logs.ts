import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AnalyticsService } from '../../core/services/analytics.service';
import { SiteStateService } from '../../core/services/site-state.service';
import { AuthService } from '../../core/services/auth.service';
import { VisitorLog, Site } from '../../core/models/analytics.model';

@Component({
  selector: 'app-visitor-logs',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './visitor-logs.html',
  styleUrl: './visitor-logs.scss'
})
export class VisitorLogs {
  private readonly analyticsService = inject(AnalyticsService);
  private readonly authService = inject(AuthService);
  public readonly siteState = inject(SiteStateService);

  isLoading = signal(false);
  currentPage = signal(1);
  itemsPerPage = 10;
  totalRecords = signal(0);
  totalPages = signal(1);
  visitors = signal<VisitorLog[]>([]);
  
  selectedDate = signal(new Date().toISOString().split('T')[0]);

  constructor() {
    effect(() => {
      const site = this.siteState.currentSite();
      if (site) {
        this.currentPage.set(1);
        this.loadData(site.siteId);
      }
    });
  }

  loadData(siteId: string) {
    this.isLoading.set(true);
    
    const targetDate = new Date(this.selectedDate());
    const { fromUtc, toUtc } = this.analyticsService.getDateRange(targetDate);

    const request = {
      siteId,
      fromUtc,
      toUtc,
      pageSize: this.itemsPerPage,
      pageNumber: this.currentPage()
    };

    this.analyticsService.getEntries(request).subscribe({
      next: (response) => {
        this.totalRecords.set(response.totalRecords);
        this.totalPages.set(response.totalPages);
        
        const mappedData: VisitorLog[] = response.records.map(r => ({
          id: r.personId,
          name: r.personName,
          avatar: `https://ui-avatars.com/api/?name=${r.personName}&background=random&color=fff`,
          sex: '-', 
          entryTime: r.entryLocal,
          exitTime: r.exitLocal || '--',
          dwellTime: r.dwellMinutes > 0 ? `${r.dwellMinutes}m` : '--'
        }));

        this.visitors.set(mappedData);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
      }
    });
  }

  onSiteChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const siteId = select.value;
    const selected = this.siteState.sites().find((s: Site) => s.siteId === siteId);
    
    if (selected) {
      this.siteState.setSite(selected);
    }
  }

  onDateChange(dateString: string) {
    this.selectedDate.set(dateString);
    this.currentPage.set(1);
    this.refreshData();
  }
  
  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
      this.refreshData();
    }
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
      this.refreshData();
    }
  }

  logout() {
    this.authService.logout();
  }

  private refreshData() {
    const siteId = this.siteState.currentSiteId();
    if (siteId) this.loadData(siteId);
  }
}