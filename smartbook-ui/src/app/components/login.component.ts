import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-page">
      <div class="blob-bg"></div>
      <div class="login-card glass animate-fade">
        <div class="header">
          <div class="logo">✨</div>
          <h2>{{ isRegister ? 'Join SmartBook' : 'Welcome Back' }}</h2>
          <p class="subtitle">{{ isRegister ? 'Start your journey with us today' : 'Manage your bookings with ease' }}</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="form-stack">
          
          <div class="form-group" *ngIf="isRegister">
            <label>Full Name</label>
            <div class="input-wrapper">
              <input type="text" formControlName="name" class="form-control" placeholder="John Doe" />
            </div>
          </div>

          <div class="form-group">
            <label>Email Address</label>
            <div class="input-wrapper">
              <input type="email" formControlName="email" class="form-control" placeholder="name@company.com" />
            </div>
          </div>

          <div class="form-group">
            <label>Password</label>
            <div class="input-wrapper">
              <input type="password" formControlName="password" class="form-control" placeholder="••••••••" />
            </div>
          </div>

          <div class="form-group" *ngIf="isRegister">
            <label>I am a...</label>
            <select formControlName="role" class="form-control select-role">
              <option value="Customer">Customer (Client)</option>
              <option value="Staff">Staff (Employee)</option>
              <option value="Admin">Admin (Owner)</option>
            </select>
          </div>

          <button type="submit" [disabled]="loginForm.invalid" class="btn btn-primary submit-btn">
            {{ isRegister ? 'Create Account' : 'Sign In' }}
          </button>
          
          <div class="footer">
            <span (click)="toggleMode()" class="toggle-link">
              {{ isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register" }}
            </span>
          </div>

          <div *ngIf="error" class="error-msg animate-fade">{{error}}</div>
          <div *ngIf="successMsg" class="success-msg animate-fade">{{successMsg}}</div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-page { 
      display: flex; 
      justify-content: center; 
      align-items: center; 
      min-height: 100vh; 
      background: #fdfdfd;
      position: relative;
      overflow: hidden;
    }
    .blob-bg {
      position: absolute;
      width: 600px;
      height: 600px;
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%);
      border-radius: 50%;
      filter: blur(80px);
      top: -200px;
      right: -200px;
      z-index: 0;
    }
    .login-card {
      width: 100%;
      max-width: 420px;
      padding: 48px;
      border-radius: 24px;
      position: relative;
      z-index: 1;
      margin: 20px;
    }
    .header { text-align: center; margin-bottom: 32px; }
    .logo { font-size: 40px; margin-bottom: 12px; }
    h2 { font-size: 28px; color: #1e293b; margin-bottom: 8px; }
    .subtitle { color: #64748b; font-size: 15px; }
    
    .form-stack { display: flex; flex-direction: column; gap: 20px; }
    .form-group label { display: block; font-size: 14px; font-weight: 500; color: #475569; margin-bottom: 8px; }
    
    .submit-btn { width: 100%; height: 48px; font-size: 16px; margin-top: 12px; }
    
    .footer { text-align: center; margin-top: 24px; }
    .toggle-link { color: #6366f1; font-weight: 600; cursor: pointer; font-size: 14px; }
    .toggle-link:hover { text-decoration: underline; }
    
    .error-msg { color: #ef4444; background: #fef2f2; padding: 12px; border-radius: 8px; font-size: 13px; text-align: center; margin-top: 16px; border: 1px solid #fee2e2; }
    .success-msg { color: #10b981; background: #ecfdf5; padding: 12px; border-radius: 8px; font-size: 13px; text-align: center; margin-top: 16px; border: 1px solid #d1fae5; }

    @media (max-width: 480px) {
      .login-card { padding: 32px 24px; }
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  isRegister = false;
  error = '';
  successMsg = '';

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      name: [''],
      role: ['Customer']
    });
  }

  toggleMode() {
    this.isRegister = !this.isRegister;
    this.error = '';
    this.successMsg = '';
  }

  onSubmit() {
    if (this.loginForm.invalid) return;
    this.error = '';
    this.successMsg = '';

    if (this.isRegister) {
      this.authService.register(this.loginForm.value).subscribe({
        next: () => {
          this.successMsg = 'Registration successful! Please login.';
          this.isRegister = false;
        },
        error: (err) => this.error = err.error?.message || 'Registration failed'
      });
    } else {
      this.authService.login(this.loginForm.value).subscribe({
        next: (res) => {
          const role = res.user.role;
          if (role === 'Admin') this.router.navigate(['/admin']);
          else if (role === 'Staff') this.router.navigate(['/staff']);
          else this.router.navigate(['/customer']);
        },
        error: (err) => this.error = err.error?.message || 'Login failed'
      });
    }
  }
}
