import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { MatCardModule } from '@angular/material/card';
import { NgIf } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatError, MatFormField, MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatOption } from '@angular/material/autocomplete';
import { MatSelect } from '@angular/material/select';
import { MatInput } from '@angular/material/input';
import { UserRole } from '../../../Models/AppRoutes';

interface User {
  id: number;
  name: string;
  role: UserRole;
}

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.css',
  imports: [MatCardModule,MatIconModule, MatListModule, MatToolbarModule, MatError
    ,MatOption,MatSelect,MatLabel,MatFormField,ReactiveFormsModule,NgIf,MatFormFieldModule, MatInput
  ]
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private authService: AuthService,
    private dataService: DataService
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      role: ['', Validators.required]
    });
  }

  ngOnInit() {
    // Check if already logged in
    if (this.authService.isLoggedIn()) {
      const user = this.authService.getCurrentUser();
      if (user?.role === 'TeamLead') {
        this.router.navigate(['/dashboard']);
      } else {
        // For team members, find their member ID and navigate to their history
        const member = this.dataService.findUserMember(user?.name || "");
        if (member) {
          this.router.navigate(['/member', member.id]);
        }
      }
    }
  }

  onLogin() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const { username, role } = this.loginForm.value;
      
      // Simulate API delay
      setTimeout(() => {
        const user = this.authenticateUser(username.trim(), role);
        
        if (user) {
          this.authService.login(user);
          this.showSuccess(`Welcome, ${user.name}!`);
          
          if (user.role === 'TeamLead') {
            this.router.navigate(['/dashboard']);
          } else {
            // For team members, navigate to their own history
            const member = this.dataService.findUserMember(user.name);
            if (member) {
              this.router.navigate(['/member', member.id]);
            } else {
              this.showError('Member not found in system');
            }
          }
        } else {
          this.showError('Invalid username or role combination');
        }
        
        this.isLoading = false;
      }, 1000);
    }
  }

  private authenticateUser(username: string, role: UserRole): User | null {
    // Sample users for authentication
    const membersJson = localStorage.getItem('teamMembers');
    
    return JSON.parse(membersJson)?.find(user => 
      user.name.toLowerCase() === username.toLowerCase() && 
      user.role === role
    ) || null;
  }

  private showSuccess(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }
}