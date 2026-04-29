import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { ChatPanelComponent } from './chat-panel.component';

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ChatPanelComponent],
  template: `
    <div class="admin-layout">
      <!-- Backdrop for mobile -->
      <div class="sidebar-backdrop" *ngIf="sidebarOpen" (click)="sidebarOpen = false"></div>

      <!-- Sidebar -->
      <aside class="sidebar glass" [class.open]="sidebarOpen">
        <div class="brand">
          <div class="logo-icon">SB</div>
          <span>SmartBook Admin</span>
        </div>
        <nav>
          <div class="nav-item" (click)="activeTab = 'dashboard'; sidebarOpen = false" [class.active]="activeTab === 'dashboard'">
            <span class="icon">📊</span> Dashboard
          </div>
          <div class="nav-item" (click)="activeTab = 'services'; sidebarOpen = false" [class.active]="activeTab === 'services'">
            <span class="icon">🛠</span> Services
          </div>
          <div class="nav-item" (click)="activeTab = 'staff'; sidebarOpen = false" [class.active]="activeTab === 'staff'">
            <span class="icon">👥</span> Staff
          </div>
          <div class="nav-item" (click)="activeTab = 'users'; sidebarOpen = false" [class.active]="activeTab === 'users'">
            <span class="icon">👤</span> All Users
          </div>
          <div class="nav-divider"></div>
          <div class="nav-item logout" (click)="logout()">
            <span class="icon">🚪</span> Logout
          </div>
        </nav>
      </aside>

      <!-- Main Content -->
      <main class="main-content">
        <header class="top-nav glass">
          <button class="mobile-toggle" (click)="sidebarOpen = !sidebarOpen">☰</button>
          <div class="admin-profile" style="margin-left: auto;">
            <span class="name">System Admin</span>
            <div class="avatar">AD</div>
          </div>
        </header>

        <div class="scroll-area">
          <!-- Dashboard Tab -->
          <div *ngIf="activeTab === 'dashboard'" class="tab-content animate-fade">
            <div class="metrics-grid">
              <div class="metric-card glass">
                <div class="label">Total Revenue</div>
                <div class="value">\${{ metrics?.totalRevenue || 0 | number:'1.2-2' }}</div>
                <div class="trend up">↑ 12% vs last month</div>
              </div>
              <div class="metric-card glass">
                <div class="label">Bookings (30d)</div>
                <div class="value">{{ metrics?.totalBookings || 0 }}</div>
                <div class="trend up">↑ 8% vs last month</div>
              </div>
              <div class="metric-card glass">
                <div class="label">Top Service</div>
                <div class="value">{{ metrics?.topService || 'N/A' }}</div>
                <div class="trend">Most popular choice</div>
              </div>
            </div>

            <div class="chart-container glass mt-4">
              <h3>Booking Trends (Last 30 Days)</h3>
              <div class="bar-chart">
                <div class="bar-wrapper" *ngFor="let b of metrics?.bookingsPerDay">
                  <div class="bar" [style.height.%]="(b.count / (maxBookings || 5)) * 100">
                    <span class="tooltip">{{ b.count }} bookings on {{ b.date | date:'MMM d' }}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div *ngIf="errorMessage" class="error-msg mt-4">{{ errorMessage }}</div>
          </div>

          <!-- Services Tab -->
          <div *ngIf="activeTab === 'services'" class="tab-content animate-fade">
            <div class="section-header">
              <h2>Service Management</h2>
              <button class="btn btn-primary" (click)="selectedService = {}; isEditing = true">+ New Service</button>
            </div>
            
            <div class="grid-responsive mt-3">
              <div class="data-card glass" *ngFor="let s of services">
                <div class="card-header">
                  <h4>{{ s.name }}</h4>
                  <span class="price-tag">\${{ s.price }}</span>
                </div>
                <p>{{ s.description }}</p>
                <div class="card-footer">
                  <span>⏱ {{ s.durationMinutes }}m</span>
                  <div class="actions">
                    <button class="icon-btn" (click)="selectedService = s; isEditing = true">✏️</button>
                    <button class="icon-btn delete" (click)="deleteService(s.id)">🗑️</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Staff Tab -->
          <div *ngIf="activeTab === 'staff'" class="tab-content animate-fade">
            <div class="section-header">
              <h2>Staff Directory</h2>
            </div>
            <div class="grid-responsive mt-3">
              <div class="data-card glass staff-card" *ngFor="let st of staff">
                <div class="staff-header">
                  <div class="staff-avatar">{{ st.name.substring(0,2).toUpperCase() }}</div>
                  <div>
                    <h4>{{ st.name }}</h4>
                    <span class="badge" [class.active]="st.isActive">{{ st.isActive ? 'Active' : 'Inactive' }}</span>
                  </div>
                </div>
                <div class="staff-details">
                  <div class="detail-row"><span>Hours:</span> <strong>{{ st.workingHours || 'Not set' }}</strong></div>
                  <div class="detail-row"><span>Services:</span> <strong>{{ st.assignedServiceIds?.length || 0 }} assigned</strong></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Users Tab -->
          <div *ngIf="activeTab === 'users'" class="tab-content animate-fade">
            <div class="section-header">
              <h2>Registered Users</h2>
            </div>
            <div class="table-container glass mt-3">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let u of users">
                    <td>{{ u.name }}</td>
                    <td>{{ u.email }}</td>
                    <td><span class="role-badge" [ngClass]="u.role.toLowerCase()">{{ u.role }}</span></td>
                    <td>{{ u.isActive ? 'Active' : 'Deactivated' }}</td>
                    <td>
                      <button *ngIf="u.isActive && u.role !== 'Admin'" (click)="deactivateUser(u.id)" class="btn-small danger">Deactivate</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Modals -->
        <div class="modal-overlay" *ngIf="isEditing">
          <div class="modal glass animate-fade">
            <h3>{{ selectedService.id ? 'Edit Service' : 'Add New Service' }}</h3>
            <div class="form-stack mt-3" style="display: flex; flex-direction: column; gap: 15px;">
              <input [(ngModel)]="selectedService.name" placeholder="Service Name" class="form-control" />
              <textarea [(ngModel)]="selectedService.description" placeholder="Description" class="form-control"></textarea>
              <div class="form-row" style="display: flex; gap: 10px;">
                <input [(ngModel)]="selectedService.durationMinutes" type="number" placeholder="Duration (min)" class="form-control" />
                <input [(ngModel)]="selectedService.price" type="number" placeholder="Price ($)" class="form-control" />
              </div>
              <div class="modal-actions" style="display: flex; gap: 10px; margin-top: 20px;">
                <button class="btn btn-primary" (click)="saveService()">Save Service</button>
                <button class="btn" (click)="isEditing = false">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <app-chat-panel [contextData]="metricsContext"></app-chat-panel>
    </div>
  `,
  styles: [`
    .admin-layout { display: flex; height: 100vh; overflow: hidden; background: #f8fafc; }
    
    .sidebar-backdrop { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.3); z-index: 90; display: none; }
    
    /* Sidebar */
    .sidebar { width: 280px; height: 100vh; padding: 32px 16px; display: flex; flex-direction: column; border-right: 1px solid #e2e8f0; z-index: 100; transition: 0.3s; }
    .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 48px; padding-left: 12px; }
    .logo-icon { width: 40px; height: 40px; background: #6366f1; color: white; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 800; font-family: 'Outfit'; }
    .brand span { font-weight: 700; font-size: 1.2rem; color: #1e293b; }
    
    nav { flex: 1; }
    .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; cursor: pointer; color: #64748b; font-weight: 500; transition: 0.2s; margin-bottom: 4px; }
    .nav-item:hover { background: rgba(99, 102, 241, 0.05); color: #6366f1; }
    .nav-item.active { background: #6366f1; color: white; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3); }
    .nav-item.logout { color: #ef4444; }
    .nav-divider { height: 1px; background: #e2e8f0; margin: 24px 16px; }
    
    /* Main Content */
    .main-content { flex: 1; display: flex; flex-direction: column; position: relative; }
    .top-nav { height: 80px; padding: 0 40px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e2e8f0; background: rgba(255,255,255,0.8); z-index: 50; }
    .admin-profile { display: flex; align-items: center; gap: 12px; }
    .admin-profile .name { font-weight: 600; font-size: 0.9rem; color: #1e293b; }
    .avatar { width: 36px; height: 36px; border-radius: 50%; background: #e2e8f0; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; }
    
    .scroll-area { flex: 1; overflow-y: auto; padding: 40px; }
    
    /* Metrics */
    .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 24px; }
    .metric-card { padding: 24px; border-radius: 20px; }
    .metric-card .label { color: #64748b; font-size: 0.9rem; margin-bottom: 8px; }
    .metric-card .value { font-size: 2rem; font-weight: 700; color: #1e293b; margin-bottom: 8px; }
    .trend { font-size: 0.8rem; font-weight: 600; color: #94a3b8; }
    .trend.up { color: #10b981; }
    
    /* Charts */
    .chart-container { padding: 32px; border-radius: 24px; }
    .bar-chart { height: 200px; display: flex; align-items: flex-end; gap: 8px; margin-top: 24px; }
    .bar-wrapper { flex: 1; height: 100%; position: relative; }
    .bar { background: #6366f1; border-radius: 4px 4px 0 0; width: 100%; position: relative; cursor: pointer; transition: 0.3s; }
    .bar:hover { background: #a855f7; }
    .tooltip { position: absolute; bottom: 110%; left: 50%; transform: translateX(-50%); background: #1e293b; color: white; padding: 4px 8px; border-radius: 4px; font-size: 10px; opacity: 0; pointer-events: none; transition: 0.2s; white-space: nowrap; }
    .bar:hover .tooltip { opacity: 1; }
    
    /* Tables & Cards */
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .data-card { padding: 24px; border-radius: 20px; display: flex; flex-direction: column; gap: 16px; }
    .card-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .price-tag { background: #f1f5f9; padding: 4px 12px; border-radius: 12px; font-weight: 700; color: #6366f1; }
    .card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: auto; border-top: 1px solid #f1f5f9; padding-top: 16px; }
    .icon-btn { background: none; border: none; cursor: pointer; font-size: 18px; padding: 5px; border-radius: 8px; transition: 0.2s; }
    .icon-btn:hover { background: #f1f5f9; }
    
    .staff-header { display: flex; gap: 16px; align-items: center; }
    .staff-avatar { width: 48px; height: 48px; border-radius: 14px; background: #ede9fe; color: #a855f7; display: flex; align-items: center; justify-content: center; font-weight: 700; }
    .badge { font-size: 10px; padding: 2px 8px; border-radius: 10px; background: #fee2e2; color: #ef4444; }
    .badge.active { background: #dcfce7; color: #10b981; }
    
    .table-container { border-radius: 20px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; text-align: left; background: white; }
    th { padding: 16px 24px; background: #f8fafc; color: #64748b; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; }
    td { padding: 16px 24px; border-bottom: 1px solid #f1f5f9; font-size: 0.95rem; }
    .role-badge { padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 600; }
    .role-badge.admin { background: #ede9fe; color: #7c3aed; }
    .role-badge.staff { background: #e0f2fe; color: #0284c7; }
    .role-badge.customer { background: #fef3c7; color: #d97706; }
    
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .modal { width: 100%; max-width: 500px; padding: 40px; border-radius: 32px; background: white; }
    .btn-small { padding: 6px 12px; font-size: 12px; }
    .danger { background: #ef4444; color: white; border: none; border-radius: 6px; cursor: pointer; }
    
    /* Mobile Responsiveness */
    .mobile-toggle { display: none; font-size: 24px; background: none; border: none; cursor: pointer; color: #64748b; }
    
    @media (max-width: 1024px) {
      .sidebar-backdrop { display: block; }
      .sidebar { position: fixed; left: -280px; top: 0; background: white !important; }
      .sidebar.open { left: 0; box-shadow: 20px 0 50px rgba(0,0,0,0.1); }
      .mobile-toggle { display: block; }
      .top-nav { padding: 0 20px; }
    }
  `]
})
export class DashboardAdminComponent implements OnInit {
  activeTab = 'dashboard';
  sidebarOpen = false;
  services: any[] = [];
  staff: any[] = [];
  users: any[] = [];
  metrics: any = null;
  maxBookings = 0;
  errorMessage = '';

  isEditing = false;
  selectedService: any = {};
  selectedStaff: any = null;

  constructor(private api: ApiService, private auth: AuthService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.api.getServices().subscribe((res: any) => this.services = res);
    this.api.getStaff().subscribe((res: any) => this.staff = res);
    this.api.getUsers().subscribe((res: any) => this.users = res);
    this.api.getDashboardMetrics().subscribe({
      next: (res: any) => { 
        this.metrics = res;
        if (res.bookingsPerDay) {
          this.maxBookings = Math.max(...res.bookingsPerDay.map((b: any) => b.count));
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Backend API is currently unavailable.';
        this.cdr.detectChanges();
      }
    });
  }

  get metricsContext(): string {
    if (!this.metrics) return "";
    return `Admin Dashboard Context: Revenue is $${this.metrics.totalRevenue}, Total Bookings: ${this.metrics.totalBookings}, Top Service: ${this.metrics.topService}. Use this for reporting questions.`;
  }

  saveService() {
    if (this.selectedService.id) {
      this.api.updateService(this.selectedService.id, this.selectedService).subscribe(() => this.resetServiceForm());
    } else {
      this.api.createService(this.selectedService).subscribe(() => this.resetServiceForm());
    }
  }

  deleteService(id: number) {
    if (confirm('Delete this service?')) {
      this.api.deleteService(id).subscribe(() => this.loadData());
    }
  }

  resetServiceForm() {
    this.isEditing = false;
    this.selectedService = {};
    this.loadData();
  }

  deactivateUser(id: number) {
    if (confirm('Deactivate this user?')) {
      this.api.deactivateUser(id).subscribe(() => this.loadData());
    }
  }

  logout() {
    this.auth.logout();
  }
}
