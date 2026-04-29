import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private dotNetUrl = 'http://localhost:5091/api';
  public fastApiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  // Services
  getServices(): Observable<any> { return this.http.get(`${this.dotNetUrl}/services`); }
  createService(data: any): Observable<any> { return this.http.post(`${this.dotNetUrl}/services`, data); }
  updateService(id: number, data: any): Observable<any> { return this.http.put(`${this.dotNetUrl}/services/${id}`, data); }
  deleteService(id: number): Observable<any> { return this.http.delete(`${this.dotNetUrl}/services/${id}`); }

  // Staff
  getStaff(): Observable<any> { return this.http.get(`${this.dotNetUrl}/staff`); }
  updateStaff(id: number, data: any): Observable<any> { return this.http.put(`${this.dotNetUrl}/staff/${id}`, data); }
  
  // Appointments
  getAppointments(): Observable<any> { return this.http.get(`${this.dotNetUrl}/appointments`); }
  getAllAppointments(): Observable<any> { return this.http.get(`${this.dotNetUrl}/appointments/all`); }
  bookAppointment(data: any): Observable<any> { return this.http.post(`${this.dotNetUrl}/appointments`, data); }
  deleteAppointment(id: number): Observable<any> { return this.http.delete(`${this.dotNetUrl}/appointments/${id}`); }
  updateAppointmentStatus(id: number, status: string): Observable<any> { 
    return this.http.put(`${this.dotNetUrl}/appointments/${id}/status`, `"${status}"`, {headers: {'Content-Type': 'application/json'}}); 
  }

  // Reports
  getDashboardMetrics(): Observable<any> { return this.http.get(`${this.dotNetUrl}/reports/dashboard`); }

  // AI Chat & Summaries
  chatWithAi(session_id: string, message: string): Observable<any> {
    return this.http.post(`${this.fastApiUrl}/ai/chat`, { session_id, message });
  }
  getChatHistory(session_id: string): Observable<any> {
    return this.http.get(`${this.fastApiUrl}/ai/history/${session_id}`);
  }
  getAppointmentSummary(booking_id: number): Observable<any> {
    return this.http.get(`${this.fastApiUrl}/ai/summary/${booking_id}`);
  }

  // Users Management (Admin)
  getUsers(): Observable<any> { return this.http.get(`${this.dotNetUrl}/auth/users`); }
  deactivateUser(id: number): Observable<any> { return this.http.post(`${this.dotNetUrl}/auth/deactivate-user/${id}`, {}); }
}
