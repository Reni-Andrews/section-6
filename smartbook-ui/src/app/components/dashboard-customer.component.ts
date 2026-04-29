import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api.service';
import { AuthService } from '../auth.service';
import { ChatPanelComponent } from './chat-panel.component';

@Component({
  selector: 'app-dashboard-customer',
  standalone: true,
  imports: [CommonModule, FormsModule, ChatPanelComponent],
  template: `
    <div class="customer-layout">
      <!-- Navbar -->
      <nav class="top-nav glass">
        <div class="brand">✨ SmartBook</div>
        <div class="user-menu">
          <span>Welcome, <strong>Customer</strong></span>
          <button (click)="logout()" class="btn-logout">Logout</button>
        </div>
      </nav>

      <div class="scroll-container">
        <!-- Hero Section -->
        <section class="hero animate-fade">
          <h1>Find your perfect service.</h1>
          <p>Book professional staff for your needs in seconds.</p>
        </section>

        <!-- Services Section -->
        <section class="content-section">
          <div class="section-header">
            <h3>Explore Services</h3>
          </div>
          <div class="grid-responsive mt-3">
            <div class="service-card glass animate-fade" *ngFor="let s of services; let i = index" [style.animation-delay.ms]="i * 100">
              <div class="service-img">
                <div class="overlay">✨ \${{ s.price }}</div>
              </div>
              <div class="service-info">
                <h4>{{ s.name }}</h4>
                <p>{{ s.description }}</p>
                <div class="service-meta">
                  <span>⏱ {{ s.durationMinutes }} mins</span>
                </div>
                <button class="btn btn-primary w-full mt-2" (click)="openBooking(s)">Book Appointment</button>
              </div>
            </div>
          </div>
        </section>

        <!-- Appointments Section -->
        <section class="content-section mt-5 pb-5">
          <div class="section-header">
            <h3>My Appointments</h3>
          </div>
          <div class="appt-list mt-3">
            <div class="appt-card glass animate-fade" *ngFor="let a of appointments">
              <div class="appt-time">
                <div class="date">{{ a.startTime | date:'MMM d' }}</div>
                <div class="hour">{{ a.startTime | date:'h:mm a' }}</div>
              </div>
              <div class="appt-details">
                <strong>{{ a.serviceName }}</strong>
                <span>with {{ a.staffName }}</span>
              </div>
              <div class="appt-status">
                <span class="status-pill" [ngClass]="a.status.toLowerCase()">{{ a.status }}</span>
              </div>
              <button class="btn-ai-summary" (click)="viewSummary(a.id)">✨ AI Summary</button>
            </div>
            <div *ngIf="appointments.length === 0" class="empty-state">
              You haven't booked any services yet.
            </div>
          </div>
        </section>
      </div>

      <!-- Modals -->
      <div class="modal-overlay" *ngIf="selectedSummary">
        <div class="modal glass animate-fade">
          <h3>Personalized Summary ✨</h3>
          <p class="summary-text">{{ selectedSummary }}</p>
          <button (click)="selectedSummary = null" class="btn btn-primary w-full">Close</button>
        </div>
      </div>
      
      <div class="modal-overlay" *ngIf="bookingService">
        <div class="modal glass animate-fade booking-modal">
          <div class="modal-header">
            <h3>Book {{ bookingService.name }}</h3>
            <span class="price-tag">\${{ bookingService.price }}</span>
          </div>
          
          <div class="form-stack mt-3">
            <div class="form-group">
              <label>Choose a Professional</label>
              <select [(ngModel)]="bookingData.staffId" class="form-control">
                <option value="">Select Staff...</option>
                <option *ngFor="let st of availableStaff" [value]="st.userId">{{ st.name }}</option>
              </select>
            </div>
            
            <div class="form-group">
              <label>Pick a Date & Time</label>
              <input type="datetime-local" [(ngModel)]="bookingData.startTime" class="form-control">
            </div>
            
            <div *ngIf="bookingError" class="error-msg">{{ bookingError }}</div>
            
            <div class="modal-actions">
              <button (click)="confirmBooking()" class="btn btn-primary" [disabled]="!bookingData.staffId || !bookingData.startTime">Confirm My Booking</button>
              <button (click)="bookingService = null" class="btn">Cancel</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Floating Chat Panel -->
      <app-chat-panel></app-chat-panel>
    </div>
  `,
  styles: [`
    .customer-layout { height: 100vh; display: flex; flex-direction: column; background: #fdfdfd; }
    
    .top-nav { height: 70px; padding: 0 40px; display: flex; align-items: center; justify-content: space-between; position: fixed; width: 100%; top: 0; z-index: 100; border-bottom: 1px solid rgba(0,0,0,0.05); }
    .brand { font-family: 'Outfit'; font-weight: 800; font-size: 1.5rem; color: #6366f1; }
    .user-menu { display: flex; align-items: center; gap: 20px; font-size: 0.9rem; }
    .btn-logout { background: none; border: 1px solid #ef4444; color: #ef4444; padding: 5px 12px; border-radius: 6px; cursor: pointer; transition: 0.2s; }
    .btn-logout:hover { background: #ef4444; color: white; }
    
    .scroll-container { flex: 1; overflow-y: auto; padding-top: 70px; }
    
    .hero { padding: 100px 40px 60px; text-align: center; background: radial-gradient(circle at top right, rgba(99,102,241,0.05), transparent); }
    .hero h1 { font-size: 3.5rem; margin-bottom: 16px; color: #1e293b; }
    .hero p { font-size: 1.2rem; color: #64748b; }
    
    .content-section { max-width: 1200px; margin: 0 auto; padding: 40px; }
    .grid-responsive { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 32px; }
    
    .service-card { border-radius: 24px; overflow: hidden; display: flex; flex-direction: column; transition: 0.3s; }
    .service-card:hover { transform: translateY(-10px); }
    .service-img { height: 160px; background: linear-gradient(135deg, #e0e7ff 0%, #ede9fe 100%); position: relative; }
    .service-img .overlay { position: absolute; bottom: 16px; right: 16px; background: white; padding: 4px 12px; border-radius: 12px; font-weight: 800; color: #6366f1; }
    .service-info { padding: 24px; flex: 1; display: flex; flex-direction: column; }
    .service-info h4 { font-size: 1.25rem; margin-bottom: 8px; color: #1e293b; }
    .service-info p { font-size: 0.9rem; color: #64748b; margin-bottom: 16px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .service-meta { color: #94a3b8; font-size: 0.8rem; font-weight: 600; margin-top: auto; }
    .w-full { width: 100%; }
    
    .appt-list { display: flex; flex-direction: column; gap: 16px; }
    .appt-card { padding: 20px 32px; border-radius: 20px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
    .appt-time { min-width: 100px; }
    .appt-time .date { font-weight: 800; color: #1e293b; font-size: 1.1rem; }
    .appt-time .hour { font-size: 0.8rem; color: #64748b; }
    .appt-details { flex: 1; display: flex; flex-direction: column; }
    .appt-details strong { font-size: 1.1rem; color: #1e293b; }
    .appt-details span { color: #64748b; font-size: 0.9rem; }
    
    .status-pill { padding: 4px 12px; border-radius: 12px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; }
    .status-pill.confirmed { background: #dcfce7; color: #10b981; }
    .status-pill.completed { background: #e0f2fe; color: #0284c7; }
    .status-pill.cancelled { background: #fee2e2; color: #ef4444; }
    
    .btn-ai-summary { background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%); color: white; border: none; padding: 8px 16px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: 0.2s; }
    .btn-ai-summary:hover { opacity: 0.9; transform: scale(1.05); }
    
    .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .modal { background: white; width: 100%; max-width: 500px; padding: 40px; border-radius: 32px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25); }
    .summary-text { line-height: 1.8; color: #475569; margin: 24px 0; font-size: 1rem; }
    
    .booking-modal .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .booking-modal .price-tag { font-size: 1.5rem; font-weight: 800; color: #6366f1; }
    .form-group label { display: block; font-size: 0.9rem; font-weight: 600; color: #475569; margin-bottom: 8px; }
    .modal-actions { display: flex; gap: 12px; margin-top: 32px; }
    .error-msg { color: #ef4444; font-size: 0.8rem; margin-top: 10px; }
    .empty-state { text-align: center; padding: 40px; color: #94a3b8; font-style: italic; }

    @media (max-width: 768px) {
      .hero h1 { font-size: 2.2rem; }
      .appt-card { flex-direction: column; text-align: center; padding: 24px; }
      .top-nav { padding: 0 20px; }
    }
  `]
})
export class DashboardCustomerComponent implements OnInit {
  services: any[] = [];
  appointments: any[] = [];
  selectedSummary: string | null = null;
  
  availableStaff: any[] = [];
  bookingService: any = null;
  bookingData: any = { staffId: '', startTime: '' };
  bookingError: string = '';

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit() {
    this.api.getServices().subscribe(res => this.services = res);
    this.api.getAppointments().subscribe(res => this.appointments = res);
    this.api.getStaff().subscribe(res => this.availableStaff = res);
  }

  openBooking(service: any) {
    this.bookingService = service;
    this.bookingData = { staffId: '', startTime: '' };
    this.bookingError = '';
  }

  confirmBooking() {
    const start = new Date(this.bookingData.startTime);
    const end = new Date(start.getTime() + this.bookingService.durationMinutes * 60000);
    
    const payload = {
      serviceId: this.bookingService.id,
      staffId: parseInt(this.bookingData.staffId),
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      status: 'Confirmed'
    };

    this.api.bookAppointment(payload).subscribe({
      next: () => {
        this.bookingService = null;
        this.api.getAppointments().subscribe(res => this.appointments = res);
      },
      error: (err) => {
        this.bookingError = err.error?.message || 'Failed to book appointment.';
      }
    });
  }

  viewSummary(bookingId: number) {
    this.selectedSummary = "Loading AI Summary...";
    this.api.getAppointmentSummary(bookingId).subscribe({
      next: (res) => this.selectedSummary = res.summary,
      error: () => this.selectedSummary = "No AI summary is available for this appointment yet."
    });
  }

  logout() {
    this.auth.logout();
  }
}
