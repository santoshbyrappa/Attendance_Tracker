import { NgIf, AsyncPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterModule, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { DataService } from './core/services/data.service';
import { MatCard, MatCardFooter, MatCardModule } from '@angular/material/card';
import { ReactiveFormsModule } from '@angular/forms';
import { MatOption } from '@angular/material/autocomplete';
import { MatError, MatLabel, MatFormField, MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet,MatSidenavModule,MatCardModule,
    NgIf, MatIconModule, MatListModule, AsyncPipe, MatToolbarModule,ReactiveFormsModule,
    MatCardModule,MatIconModule, MatListModule, MatToolbarModule
    ,ReactiveFormsModule,NgIf,MatFormFieldModule, RouterModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('Attandance-tracker');

  currentUser: any = null;
  isTeamLead = false;

  constructor(
    public authService: AuthService,
    private router: Router,
    private dataService: DataService
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isTeamLead = user?.role === 'TeamLead';
    });

    // Initialize sample data
    this.dataService.initializeSampleData();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
