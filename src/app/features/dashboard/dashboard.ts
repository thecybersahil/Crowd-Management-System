import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule, ApexOptions } from "ng-apexcharts";
import { forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { SiteStateService } from '../../core/services/site-state.service';
import { Site } from '../../core/models/analytics.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule, RouterLink, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {
  private readonly authService = inject(AuthService);
  private readonly analyticsService = inject(AnalyticsService);
  public readonly siteState = inject(SiteStateService);
  private readonly router = inject(Router);

  footfall = signal(0);
  footfallTrend = signal(0);
  occupancy = signal(0);
  avgDwellMinutes = signal(0);
  avgDwellSeconds = signal(0);
  dwellTrend = signal(0);
  malePercentage = signal(0);
  femalePercentage = signal(0);
  loading = signal(false);
  
  selectedDate = signal(new Date().toISOString().split('T')[0]);
  today = new Date().toISOString().split('T')[0];

  private commonChartOptions = { foreColor: '#94a3b8', fontFamily: 'Inter, sans-serif', toolbar: { show: false } };

  public overallOccupancyChart: ApexOptions = {
    ...this.commonChartOptions,
    series: [{ name: "Occupancy", data: [] }],
    chart: { type: "area", height: 300, toolbar: { show: false }, background: 'transparent' },
    colors: ['#2dd4bf'],
    fill: { type: "gradient", gradient: { shadeIntensity: 1, opacityFrom: 0.7, opacityTo: 0.1, stops: [0, 90, 100] } },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 2 },
    xaxis: { 
      categories: [],
      axisBorder: { show: false }, axisTicks: { show: false },
      title: { text: "Time", style: { fontSize: '12px', fontWeight: 500, color: '#64748b' }, offsetY: -5 }
    },
    yaxis: { title: { text: "Count", style: { fontSize: '12px', fontWeight: 500, color: '#64748b' } } },
    grid: { borderColor: '#334155', strokeDashArray: 4 }
  };

  public demoDonutChart: ApexOptions = {
    series: [0, 0],
    chart: { type: "donut", height: 280, background: 'transparent' },
    labels: ["Male", "Female"],
    colors: ['#2dd4bf', '#64748b'],
    dataLabels: { enabled: false },
    legend: { show: false },
    plotOptions: { pie: { donut: { size: '75%', labels: { show: true, name: { show: true, fontSize: '14px', color: '#94a3b8', offsetY: -5 }, value: { show: true, fontSize: '24px', color: '#f8fafc', fontWeight: 600, offsetY: 5 }, total: { show: true, showAlways: true, label: 'Total', fontSize: '12px', color: '#94a3b8' } } } } },
    stroke: { show: false }
  };

  public demoLineChart: ApexOptions = {
    ...this.commonChartOptions,
    series: [{ name: "Male", data: [] }, { name: "Female", data: [] }],
    chart: { type: "line", height: 280, toolbar: { show: false }, background: 'transparent' },
    colors: ['#2dd4bf', '#94a3b8'],
    stroke: { curve: 'smooth', width: 2 },
    xaxis: { 
      categories: [], 
      axisBorder: { show: false }, axisTicks: { show: false },
      title: { text: "Time", style: { fontSize: '12px', fontWeight: 500, color: '#64748b' }, offsetY: -5 }
    },
    yaxis: { title: { text: "Count", style: { fontSize: '12px', fontWeight: 500, color: '#64748b' } } },
    grid: { borderColor: '#334155', strokeDashArray: 4 },
    legend: { position: 'top', horizontalAlign: 'right', labels: { colors: '#94a3b8' } }
  };

  constructor() {
    effect(() => {
      const site = this.siteState.currentSite();
      if (site) {
        this.fetchDashboardData(site.siteId);
      }
    });
  }

  fetchDashboardData(siteId: string) {
    this.loading.set(true);
    
    const targetDate = new Date(this.selectedDate());
    const { fromUtc, toUtc } = this.analyticsService.getDateRange(targetDate);
    
    const yesterdayStart = fromUtc - 86400;
    const yesterdayEnd = toUtc - 86400;

    const reqToday = { siteId, fromUtc, toUtc };
    const reqYesterday = { siteId, fromUtc: yesterdayStart, toUtc: yesterdayEnd };

    forkJoin({
      footfallToday: this.analyticsService.getFootfall(reqToday),
      footfallYesterday: this.analyticsService.getFootfall(reqYesterday),
      dwellToday: this.analyticsService.getDwellTime(reqToday),
      dwellYesterday: this.analyticsService.getDwellTime(reqYesterday),
      occupancy: this.analyticsService.getOccupancy(reqToday),
      demographics: this.analyticsService.getDemographics(reqToday)
    }).subscribe({
      next: (res) => {
        this.footfall.set(res.footfallToday.footfall);
        this.footfallTrend.set(this.calculateTrend(res.footfallToday.footfall, res.footfallYesterday.footfall));

        const totalMinutes = res.dwellToday.avgDwellMinutes || 0;
        this.avgDwellMinutes.set(Math.floor(totalMinutes));
        this.avgDwellSeconds.set(Math.round((totalMinutes - Math.floor(totalMinutes)) * 60));
        
        const prevMinutes = res.dwellYesterday.avgDwellMinutes || 0;
        this.dwellTrend.set(this.calculateTrend(totalMinutes, prevMinutes));

        if (res.occupancy.data && res.occupancy.data.length > 0) {
           this.occupancy.set(res.occupancy.data[res.occupancy.data.length - 1].count);
           
           const categories = res.occupancy.data.map(d => new Date(d.timestamp * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}));
           const counts = res.occupancy.data.map(d => d.count);
           this.overallOccupancyChart = { ...this.overallOccupancyChart, series: [{ name: "Occupancy", data: counts }], xaxis: { ...this.overallOccupancyChart.xaxis, categories }};
        }

        let totalMale = 0, totalFemale = 0;
        const categories: string[] = [], maleData: number[] = [], femaleData: number[] = [];

        if (res.demographics.data) {
          res.demographics.data.forEach(bucket => {
            totalMale += bucket.male;
            totalFemale += bucket.female;
            categories.push(bucket.hour); 
            maleData.push(bucket.male);
            femaleData.push(bucket.female);
          });
        }
        
        const totalVisitors = totalMale + totalFemale;
        this.malePercentage.set(totalVisitors > 0 ? Math.round((totalMale / totalVisitors) * 100) : 0);
        this.femalePercentage.set(totalVisitors > 0 ? Math.round((totalFemale / totalVisitors) * 100) : 0);

        this.demoDonutChart = { ...this.demoDonutChart, series: [totalMale, totalFemale] };
        this.demoLineChart = { ...this.demoLineChart, series: [{ name: "Male", data: maleData }, { name: "Female", data: femaleData }], xaxis: { ...this.demoLineChart.xaxis, categories }};
        
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  private calculateTrend(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    const diff = ((current - previous) / previous) * 100;
    return Math.round(diff);
  }

  onSiteChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const siteId = select.value;
    const selected = this.siteState.sites().find((s: Site) => s.siteId === siteId);
    if (selected) this.siteState.setSite(selected);
  }

  onDateChange(dateString: string) {
    this.selectedDate.set(dateString);
    const siteId = this.siteState.currentSiteId();
    if (siteId) this.fetchDashboardData(siteId);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}