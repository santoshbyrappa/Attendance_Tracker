import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, map, switchMap } from 'rxjs';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { AsyncPipe, NgIf } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatOption } from '@angular/material/autocomplete';
import { MatCardModule } from '@angular/material/card';
import { MatChip, MatChipSet } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule, MatIcon } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSelect } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { AttendanceStatus, Department } from '../../../Models/data.constants';

interface TeamMember {
  id: number;
  name: string;
  role: string;
  department: Department;
  attendance: { [date: string]: AttendanceStatus };
}

interface AttendanceRecord {
  date: string;
  status: AttendanceStatus;
  displayDate: string;
  dayOfWeek: string;
}

@Component({
  selector: 'app-member-history',
  templateUrl: './member-history.html',
  styleUrl: './member-history.css',
  imports: [MatCardModule,MatIconModule, MatListModule, MatToolbarModule,MatIcon,AsyncPipe
    ,MatOption,MatSelect,ReactiveFormsModule,NgIf,MatFormFieldModule,
  MatChip, MatChipSet,MatTableModule]
})
export class MemberHistoryComponent implements OnInit {
  displayedColumns = ['date', 'status'];
  member$: Observable<TeamMember | null>;
  attendanceRecords$: Observable<AttendanceRecord[]>;
  canEdit = false;
  canGoBackToDashboard = false;
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dataService: DataService,
    private authService: AuthService
  ) {
    this.member$ = this.route.params.pipe(
      map(params => +params['id']),
      switchMap(id => this.dataService.getTeamMemberById(id))
    );

    this.attendanceRecords$ = this.member$.pipe(
      map(member => {
        if (!member) return [];
        
        const records: AttendanceRecord[] = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateString = date.toISOString().split('T')[0];
          
          records.push({
            date: dateString,
            status: member.attendance[dateString] || AttendanceStatus.Absent,
            displayDate: date.toLocaleDateString(),
            dayOfWeek: date.toLocaleDateString('en', { weekday: 'short' })
          });
        }
        
        return records;
      })
    );
  }

  ngOnInit() {
    const currentUser = this.authService.getCurrentUser();
    this.canEdit = currentUser?.role === 'TeamLead';
    this.canGoBackToDashboard = currentUser?.role === 'TeamLead';
  }

  updateAttendance(date: string, status: AttendanceStatus) {
    if (this.canEdit) {
      this.route.params.pipe(
        map(params => +params['id'])
      ).subscribe(memberId => {
        this.dataService.updateMemberAttendance(memberId, date, status);
      });
    }
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}