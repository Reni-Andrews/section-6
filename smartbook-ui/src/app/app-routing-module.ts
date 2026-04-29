import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login.component';
import { DashboardAdminComponent } from './components/dashboard-admin.component';
import { DashboardStaffComponent } from './components/dashboard-staff.component';
import { DashboardCustomerComponent } from './components/dashboard-customer.component';
import { AuthGuard } from './auth.guard';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { 
    path: 'admin', 
    component: DashboardAdminComponent, 
    canActivate: [AuthGuard], 
    data: { roles: ['Admin'] } 
  },
  { 
    path: 'staff', 
    component: DashboardStaffComponent, 
    canActivate: [AuthGuard], 
    data: { roles: ['Staff'] } 
  },
  { 
    path: 'customer', 
    component: DashboardCustomerComponent, 
    canActivate: [AuthGuard], 
    data: { roles: ['Customer'] } 
  },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
