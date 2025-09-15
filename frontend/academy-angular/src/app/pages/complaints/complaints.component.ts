import { Component, OnInit } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-complaints',
  template: `
    <section class="relative isolate overflow-hidden">
      <div class="absolute inset-0 -z-10 animated-gradient opacity-90"></div>
      <div class="absolute inset-0 z-0 bg-black/55"></div>
      <div class="absolute -top-20 -left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl hidden md:block"></div>
      <div class="absolute -bottom-24 -right-24 w-80 h-80 bg-black/10 rounded-full blur-3xl hidden md:block"></div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 lg:py-28 relative z-10">
        <!-- Header -->
        <div class="text-center mb-16">
          <h1 class="text-4xl lg:text-6xl font-bold text-white mb-4">{{ 'complaints_title' | t }}</h1>
          <p class="text-xl text-white/90 max-w-3xl mx-auto">{{ 'complaints_desc' | t }}</p>
      </div>

        <!-- Filters -->
        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4">
            <label class="block text-white/80 text-sm mb-2">{{ 'text_search' | t }}</label>
            <input class="w-full rounded-xl px-3 py-2 bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none" type="text" [(ngModel)]="q" (keydown.enter)="applyFilters()" [placeholder]="'search_in_title_desc' | t" />
        </div>
          <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4">
            <label class="block text-white/80 text-sm mb-2">{{ 'status_lbl' | t }}</label>
            <select class="w-full rounded-xl px-3 py-2 bg-white/10 border border-white/20 text-white focus:outline-none" [(ngModel)]="selectedStatus" (change)="applyFilters()">
              <option class="text-black" [ngValue]="null">{{ 'all_statuses' | t }}</option>
              <option class="text-black" *ngFor="let s of complaintStatuses" [ngValue]="s?.Id || s?.id">{{ s?.statusesNameL1 || s?.StatusesNameL1 || s?.name }}</option>
          </select>
        </div>
          <div class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4">
            <label class="block text-white/80 text-sm mb-2">{{ 'type_lbl' | t }}</label>
            <select class="w-full rounded-xl px-3 py-2 bg-white/10 border border-white/20 text-white focus:outline-none" [(ngModel)]="selectedType" (change)="applyFilters()">
              <option class="text-black" [ngValue]="null">{{ 'all_types' | t }}</option>
              <option class="text-black" *ngFor="let t of complaintTypes" [ngValue]="t?.Id || t?.id">{{ t?.typeNameL1 || t?.TypeNameL1 || t?.name }}</option>
          </select>
        </div>
        </div>

        <!-- Loading / Error -->
        <div *ngIf="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <div class="h-40 rounded-2xl bg-white/10 animate-pulse" *ngFor="let i of [1,2,3,4,5,6]"></div>
        </div>
        <div *ngIf="error" class="text-center text-red-200 mb-6">{{ 'error_prefix' | t }} {{ error }}</div>

        <!-- Complaints list -->
        <ng-container *ngIf="!loading && !error">
          <ng-container *ngIf="pagedComplaints?.length; else noData">
            <div class="space-y-6">
              <div *ngFor="let c of pagedComplaints" class="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 hover:bg-white/15 transition-all duration-300">
                <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                  <div class="flex-1">
                    <div class="flex items-start justify-between mb-4">
                      <div class="flex-1">
                        <h3 class="text-2xl font-bold text-white mb-2">{{ c?.Title || c?.Subject || ('complaint' | t) }}</h3>
                        <p class="text-white/70 mb-4">{{ c?.description || c?.Description || '-' }}</p>
                      </div>
                      <div class="text-right">
                        <span class="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm font-medium">#{{ c?.complaintsNo || c?.id }}</span>
        </div>
      </div>

                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div class="text-white/80" *ngIf="c?.complaintsStatusesId">
                        <div class="text-sm opacity-80 mb-1">{{ 'status_lbl' | t }}</div>
                        <div class="inline-flex items-center gap-2">
                          <span class="inline-block bg-emerald-500/20 text-emerald-200 px-3 py-1 rounded-full text-sm font-medium">
                            {{ getDisplayName(c?.complaintsStatusesId, complaintStatuses, 'statusNameL1') }}
                          </span>
                        </div>
                      </div>
                      <div class="text-white/80" *ngIf="c?.complaintsTypeId">
                        <div class="text-sm opacity-80 mb-1">{{ 'type_lbl' | t }}</div>
                        <div class="inline-flex items-center gap-2">
                          <span class="inline-block bg-indigo-500/20 text-indigo-200 px-3 py-1 rounded-full text-sm font-medium">
                            {{ getDisplayName(c?.complaintsTypeId, complaintTypes, 'typeNameL1') }}
                          </span>
                        </div>
                      </div>
                      <div class="text-white/80">
                        <div class="text-sm opacity-80 mb-1">{{ 'student_lbl' | t }}</div>
                        <div class="inline-flex items-center gap-2">
                          <span class="inline-block bg-sky-500/20 text-sky-200 px-3 py-1 rounded-full text-sm font-medium">
                            {{ getDisplayName(c?.studentsDataId, students, 'studentNameL1') }}
                          </span>
                        </div>
                      </div>
      </div>

                    <div class="text-white/60 text-sm">
                      {{ 'date_lbl' | t }} {{ c?.date ? (c.date | date:'mediumDate') : '-' }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Pagination -->
            <div class="flex items-center justify-center gap-4 mt-10" *ngIf="total > pageSize">
              <button class="rounded-full academy-button" (click)="prevPage()" [disabled]="page<=1">{{ 'prev' | t }}</button>
              <span class="text-white/80">{{ ('page_of' | t).replace('{{page}}', page) .replace('{{total}}', totalPages) }}</span>
              <button class="rounded-full academy-button" (click)="nextPage()" [disabled]="page>=totalPages">{{ 'next' | t }}</button>
            </div>
          </ng-container>
        <ng-template #noData>
            <div class="text-center bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-12">
              <div class="text-5xl mb-3">🙌</div>
              <div class="text-white text-xl font-bold mb-1">{{ 'no_complaints_title' | t }}</div>
              <div class="text-white/70">{{ 'no_complaints_sub' | t }}</div>
          </div>
        </ng-template>
        </ng-container>
      </div>
    </section>
  `,
  styles: []
})
export class ComplaintsComponent implements OnInit {
  complaints: any[] = [];
  filtered: any[] = [];
  loading = false;
  error: string | null = null;
  // filters
  q = '';
  statuses: any[] = [];
  selectedStatus: string | null = null;
  fromDate: string | null = null;
  toDate: string | null = null;
  // lookups
  complaintTypes: any[] = [];
  complaintStatuses: any[] = [];
  students: any[] = [];
  academies: any[] = [];
  branches: any[] = [];
  // pagination
  page = 1;
  pageSize = 10;
  get total() { return this.filtered.length; }
  get totalPages() { return Math.max(1, Math.ceil(this.total / this.pageSize)); }
  get pagedComplaints() {
    const start = (this.page - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }
  // extra filter (type) for parity with React page
  selectedType: string | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadAllData();
  }

  private loadAllData(): void {
    this.loading = true;
    this.error = null;
    forkJoin({
      complaints: this.api.getComplaintsStudent().pipe(catchError(_ => of([]))),
      types: this.api.getComplaintsType().pipe(catchError(_ => of([]))),
      statuses: this.api.getComplaintsStatus().pipe(catchError(_ => of([]))),
      students: this.api.getStudentData().pipe(catchError(_ => of([]))),
      academies: this.api.getAcademyData().pipe(catchError(_ => of([]))),
      branches: this.api.getBranchesData().pipe(catchError(_ => of([])))
    }).subscribe({
      next: ({ complaints, types, statuses, students, academies, branches }) => {
        this.complaints = this.ensureArray(complaints) || this.getMockComplaints();
        this.complaintTypes = this.ensureArray(types) || this.getMockComplaintTypes();
        this.complaintStatuses = this.ensureArray(statuses) || this.getMockComplaintStatuses();
        this.students = this.ensureArray(students) || this.getMockStudents();
        this.academies = Array.isArray(academies) ? academies : (academies?.items || academies?.data || []);
        this.branches = Array.isArray(branches) ? branches : (branches?.items || branches?.data || []);
        this.applyClientFilter();
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.message || 'خطأ غير متوقع';
        this.loading = false;
      }
    });
  }

  fetchComplaints(): void {
    this.loading = true;
    this.error = null;
    this.api.getComplaintsStudent().subscribe({
      next: (res) => {
        // Backend returns array directly or wrapped; support both
        this.complaints = Array.isArray(res) ? res : (res?.complaints || []);
        this.applyClientFilter();
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.message || 'خطأ غير متوقع';
        this.loading = false;
      }
    });
  }

  fetchStatuses(): void {
    try {
      this.api.getComplaintsStatus().subscribe({
        next: res => {
          this.statuses = Array.isArray(res) ? res : (res?.status || res?.items || []);
        },
        error: _ => {}
      });
    } catch {}
  }

  applyClientFilter() {
    const q = (this.q || '').toLowerCase().trim();
    let list = [...this.complaints];
    if (q) {
      list = list.filter(c =>
        (c?.Title || c?.Subject || c?.description || '').toString().toLowerCase().includes(q) ||
        (c?.Description || c?.description || '').toString().toLowerCase().includes(q)
      );
    }
    if (this.selectedStatus) {
      list = list.filter(c => String(c?.complaintsStatusesId || c?.ComplaintsStatusesId) === String(this.selectedStatus));
    }
    if (this.selectedType) {
      list = list.filter(c => String(c?.complaintsTypeId || c?.ComplaintsTypeId) === String(this.selectedType));
    }
    if (this.fromDate || this.toDate) {
      const from = this.fromDate ? new Date(this.fromDate) : null;
      const to = this.toDate ? new Date(this.toDate) : null;
      list = list.filter(c => {
        const d = c?.date || c?.Date;
        if (!d) return false;
        const cd = new Date(d);
        const afterFrom = from ? cd >= from : true;
        const beforeTo = to ? cd <= to : true;
        return afterFrom && beforeTo;
      });
    }
    this.filtered = list;
    this.page = 1;
  }

  applyFilters() { this.applyClientFilter(); }

  resetFilters() {
    this.q = '';
    this.selectedStatus = null;
    this.selectedType = null;
    this.fromDate = null;
    this.toDate = null;
    this.applyFilters();
  }

  getDisplayName(id: any, dataArray: any[], nameField: string): string {
    if (!id || !Array.isArray(dataArray)) return '-';
    const item = dataArray.find(x => (x?.id || x?.Id) === id);
    if (!item) return '-';
    const l1 = item[nameField] || item.statusNameL1 || item.statusesNameL1 || item.name || item.Name;
    const l2 = item.statusNameL2 || item.statusesNameL2 || item.name || item.Name;
    return l1 || l2 || (item?.id || item?.Id);
  }

  nextPage() { if (this.page < this.totalPages) this.page += 1; }
  prevPage() { if (this.page > 1) this.page -= 1; }

  // Helpers to match React page behavior
  private ensureArray<T = any>(res: any): T[] {
    if (Array.isArray(res)) return res as T[];
    if (res && Array.isArray(res.items)) return res.items as T[];
    if (res && Array.isArray(res.data)) return res.data as T[];
    return [] as T[];
  }

  private getMockComplaintTypes() { return [
    { id: '1', typeNameL1: 'شكوى أكاديمية', typeNameL2: 'Academic Complaint' },
    { id: '2', typeNameL1: 'شكوى إدارية', typeNameL2: 'Administrative Complaint' },
    { id: '3', typeNameL1: 'شكوى تقنية', typeNameL2: 'Technical Complaint' },
    { id: '4', typeNameL1: 'شكوى مالية', typeNameL2: 'Financial Complaint' }
  ]; }

  private getMockComplaintStatuses() { return [
    { id: '1', statusNameL1: 'جديد', statusNameL2: 'New' },
    { id: '2', statusNameL1: 'قيد المعالجة', statusNameL2: 'In Progress' },
    { id: '3', statusNameL1: 'محلول', statusNameL2: 'Resolved' },
    { id: '4', statusNameL1: 'مرفوض', statusNameL2: 'Rejected' },
    { id: '5', statusNameL1: 'معلق', statusNameL2: 'Pending' }
  ]; }

  private getMockStudents() { return [
    { id: '1', studentNameL1: 'أحمد محمد', studentNameL2: 'Ahmed Mohamed' },
    { id: '2', studentNameL1: 'فاطمة علي', studentNameL2: 'Fatima Ali' },
    { id: '3', studentNameL1: 'محمد حسن', studentNameL2: 'Mohamed Hassan' },
    { id: '4', studentNameL1: 'سارة أحمد', studentNameL2: 'Sara Ahmed' }
  ]; }

  private getMockComplaints() { return [
    { id: '1', complaintsNo: '001', description: 'مشكلة في تسجيل الدخول للمنصة التعليمية - لا يمكن الوصول للمحتوى الدراسي', date: '2024-01-15', complaintsTypeId: '3', complaintsStatusesId: '2', studentsDataId: '1' },
    { id: '2', complaintsNo: '002', description: 'طلب تعديل في الجدول الدراسي للفصل الثاني', date: '2024-01-16', complaintsTypeId: '1', complaintsStatusesId: '1', studentsDataId: '2' },
    { id: '3', complaintsNo: '003', description: 'مشكلة في دفع الرسوم الدراسية عبر البطاقة الائتمانية', date: '2024-01-17', complaintsTypeId: '4', complaintsStatusesId: '3', studentsDataId: '3' },
    { id: '4', complaintsNo: '004', description: 'طلب إعادة اختبار في مادة الرياضيات', date: '2024-01-18', complaintsTypeId: '1', complaintsStatusesId: '5', studentsDataId: '4' }
  ]; }
}
