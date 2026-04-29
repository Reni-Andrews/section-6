import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-dashboard-staff',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="staff-layout">
      <!-- Backdrop for mobile -->
      <div class="sidebar-backdrop" *ngIf="sidebarOpen" (click)="sidebarOpen = false"></div>

      <!-- Sidebar -->
      <aside class="sidebar glass" [class.open]="sidebarOpen">
        <div class="brand">
          <div class="logo-icon">SB</div>
          <span>Staff Portal</span>
        </div>
        <nav>
          <div class="nav-item" (click)="activeTab = 'appointments'; sidebarOpen = false" [class.active]="activeTab === 'appointments'">
            <span class="icon">📅</span> My Schedule
          </div>
          <div class="nav-item" (click)="activeTab = 'availability'; sidebarOpen = false" [class.active]="activeTab === 'availability'">
            <span class="icon">⏰</span> Availability
          </div>
          <div class="nav-divider"></div>
          <div class="nav-item logout" (click)="logout()">
            <span class="icon">🚪</span> Logout
          </div>
        </nav>
      </aside>

      <!-- Main -->
      <main class="main-content">
        <header class="top-nav glass">
          <button class="mobile-toggle" (click)="sidebarOpen = !sidebarOpen">☰</button>
          <div class="staff-profile" style="margin-left: auto;">
            <div class="info">
              <span class="name">{{ staffProfile?.name || 'Staff Member' }}</span>
              <span class="role">Professional Staff</span>
            </div>
            <div class="avatar">{{ staffProfile?.name?.substring(0,2).toUpperCase() || 'ST' }}</div>
          </div>
        </header>

        <div class="scroll-area">
          <div [ngSwitch]="activeTab">
            
            <!-- Schedule Tab -->
            <div *ngSwitchCase="'appointments'" class="animate-fade">
              <div class="section-header">
                <h2>Today's Schedule</h2>
                <div class="date-badge">{{ today | date:'EEEE, MMM d' }}</div>
              </div>

              <div class="appt-timeline mt-4" *ngIf="appointments.length; else noAppts">
                <div class="timeline-item glass" *ngFor="let a of appointments">
                  <div class="time-col">
                    <span class="start">{{ a.startTime | date:'h:mm a' }}</span>
                    <span class="duration">{{ getDuration(a.startTime, a.endTime) }}m</span>
                  </div>
                  <div class="info-col">
                    <div class="service-name">{{ a.serviceName }}</div>
                    <div class="customer-name">👤 {{ a.customerName }}</div>
                  </div>
                  <div class="status-col">
                    <span class="status-pill" [ngClass]="a.status.toLowerCase()">{{ a.status }}</span>
                  </div>
                  <div class="actions-col" *ngIf="a.status === 'Confirmed'">
                    <button class="btn-action complete" (click)="updateStatus(a.id, 'Completed')">✓</button>
                    <button class="btn-action noshow" (click)="updateStatus(a.id, 'No-show')">✗</button>
                  </div>
                </div>
              </div>

              <ng-template #noAppts>
                <div class="empty-state glass">
                  <div class="icon">🍃</div>
                  <p>Your schedule is clear for now.</p>
                </div>
              </ng-template>
            </div>

            <!-- Availability Tab -->
            <div *ngSwitchCase="'availability'" class="animate-fade">
              <div class="section-header">
                <h2>Manage Availability</h2>
              </div>
              <div class="availability-card glass mt-4">
                <p class="instruction">Set your daily working hours below to let customers book your services.</p>
                <div class="form-group mt-3">
                  <label>Daily Working Hours</label>
                  <div class="input-group">
                    <input #hours [value]="staffProfile?.workingHours || '09:00-17:00'" class="form-control" placeholder="e.g. 09:00-18:00">
                    <button class="btn btn-primary" (click)="updateAvailability(hours.value)">Save Changes</button>
                  </div>
                </div>
                <div class="hint">Format: HH:MM-HH:MM (e.g., 08:30-16:30)</div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .staff-layout { display: flex; height: 100vh; overflow: hidden; background: #fafafa; }
    
    .sidebar-backdrop { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.3); z-index: 90; display: none; }
    
    .sidebar { width: 280px; height: 100vh; padding: 32px 16px; display: flex; flex-direction: column; border-right: 1px solid #eef2f6; z-index: 100; transition: 0.3s; }
    .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 48px; padding-left: 12px; }
    .logo-icon { width: 40px; height: 40px; background: #a855f7; color: white; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-weight: 800; font-family: 'Outfit'; }
    .brand span { font-weight: 700; font-size: 1.2rem; color: #1e293b; }
    
    nav { flex: 1; }
    .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 12px; cursor: pointer; color: #64748b; font-weight: 500; transition: 0.2s; margin-bottom: 4px; }
    .nav-item:hover { background: rgba(168, 85, 247, 0.05); color: #a855f7; }
    .nav-item.active { background: #a855f7; color: white; box-shadow: 0 4px 12px rgba(168, 85, 247, 0.3); }
    .nav-item.logout { color: #ef4444; margin-top: 20px; }
    .nav-divider { height: 1px; background: #e2e8f0; margin: 24px 16px; }

    .main-content { flex: 1; display: flex; flex-direction: column; }
    .top-nav { height: 80px; padding: 0 40px; display: flex; align-items: center; border-bottom: 1px solid #eef2f6; background: rgba(255,255,255,0.8); }
    .staff-profile { display: flex; align-items: center; gap: 16px; }
    .staff-profile .info { text-align: right; display: flex; flex-direction: column; }
    .staff-profile .name { font-weight: 700; color: #1e293b; }
    .staff-profile .role { font-size: 0.75rem; color: #94a3b8; }
    .avatar { width: 44px; height: 44px; border-radius: 12px; background: #f3f4f6; color: #a855f7; display: flex; align-items: center; justify-content: center; font-weight: 800; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }

    .scroll-area { flex: 1; overflow-y: auto; padding: 40px; }
    .section-header { display: flex; justify-content: space-between; align-items: center; }
    .date-badge { background: white; padding: 8px 16px; border-radius: 12px; font-weight: 600; color: #a855f7; box-shadow: 0 2px 4px rgba(0,0,0,0.03); border: 1px solid #f1f5f9; }

    .appt-timeline { display: flex; flex-direction: column; gap: 16px; }
    .timeline-item { padding: 24px 32px; border-radius: 20px; display: flex; align-items: center; gap: 32px; border-left: 5px solid #a855f7; transition: 0.2s; }
    .timeline-item:hover { transform: scale(1.01); }
    
    .time-col { min-width: 100px; display: flex; flex-direction: column; }
    .time-col .start { font-weight: 800; color: #1e293b; font-size: 1.1rem; }
    .time-col .duration { font-size: 0.75rem; color: #94a3b8; }
    
    .info-col { flex: 1; }
    .info-col .service-name { font-weight: 700; color: #1e293b; font-size: 1.1rem; margin-bottom: 4px; }
    .info-col .customer-name { font-size: 0.9rem; color: #64748b; }
    
    .status-pill { padding: 4px 12px; border-radius: 12px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; }
    .status-pill.confirmed { background: #f0fdf4; color: #16a34a; }
    .status-pill.completed { background: #f0f9ff; color: #0369a1; }
    .status-pill.noshow { background: #fef2f2; color: #dc2626; }
    
    .actions-col { display: flex; gap: 8px; }
    .btn-action { width: 36px; height: 36px; border-radius: 50%; border: none; cursor: pointer; color: white; font-weight: 900; transition: 0.2s; }
    .btn-action.complete { background: #10b981; }
    .btn-action.noshow { background: #ef4444; }
    .btn-action:hover { transform: translateY(-2px); filter: brightness(1.1); }

    .availability-card { padding: 40px; border-radius: 24px; max-width: 600px; }
    .instruction { color: #64748b; line-height: 1.6; }
    .input-group { display: flex; gap: 12px; }
    .hint { font-size: 0.8rem; color: #94a3b8; margin-top: 12px; }
    .empty-state { text-align: center; padding: 80px; border-radius: 24px; color: #94a3b8; }
    .empty-state .icon { font-size: 3rem; margin-bottom: 16px; }

    .mobile-toggle { display: none; font-size: 24px; background: none; border: none; cursor: pointer; color: #64748b; }

    @media (max-width: 1024px) {
      .sidebar-backdrop { display: block; }
      .sidebar { position: fixed; left: -280px; top: 0; background: white !important; }
      .sidebar.open { left: 0; box-shadow: 20px 0 50px rgba(0,0,0,0.1); }
      .mobile-toggle { display: block; }
      .top-nav { padding: 0 20px; }
      .timeline-item { flex-direction: column; align-items: flex-start; gap: 16px; }
    }
  `]
})
export class DashboardStaffComponent implements OnInit {
  activeTab = 'appointments';
  sidebarOpen = false;
  appointments: any[] = [];
  staffProfile: any = null;
  today = new Date();

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.api.getAppointments().subscribe(res => this.appointments = res);
    this.api.getStaff().subscribe(res => {
      const currentUser = this.auth.currentUserValue;
      if (currentUser) {
        this.staffProfile = res.find((s: any) => s.userId === currentUser.id);
      }
    });
  }

  getDuration(start: string, end: string): number {
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();
    return Math.floor((e - s) / 60000);
  }

  updateStatus(id: number, status: string) {
    this.api.updateAppointmentStatus(id, status).subscribe(() => this.loadData());
  }

  updateAvailability(hours: string) {
    if (!this.staffProfile) return;
    this.api.updateStaff(this.staffProfile.id, { 
      userId: this.staffProfile.userId,
      workingHours: hours, 
      assignedServiceIds: this.staffProfile.assignedServiceIds 
    }).subscribe(() => {
      alert("Availability updated successfully!");
      this.loadData();
    });
  }

  logout() {
    this.auth.logout();
  }
}
