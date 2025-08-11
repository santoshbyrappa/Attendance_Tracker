import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Observable, combineLatest, map, startWith } from 'rxjs';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { ExportService } from '../../core/services/export.service';
import { AsyncPipe, NgIf } from '@angular/common';
import { MatOption } from '@angular/material/autocomplete';
import { MatCardModule } from '@angular/material/card';
import { MatLabel, MatFormField, MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule, MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatSelect } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatChip, MatChipSet } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { AttendanceStatus, Department } from '../../../Models/data.constants';

interface TeamMember {
  id: number;
  name: string;
  role: string;
  department: Department;
  attendance: { [date: string]: AttendanceStatus };
}

interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  wfh: number;
  leave: number;
}

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  imports: [MatCardModule, MatIconModule, MatListModule, MatToolbarModule,MatIcon,AsyncPipe
    ,MatOption,MatSelect,MatLabel,MatFormField,ReactiveFormsModule,NgIf,MatFormFieldModule, MatInput,
  MatChip, MatChipSet,MatTableModule]
})
export class DashboardComponent implements OnInit {
  displayedColumns: string[] = ['name', 'department', 'attendance', 'actions'];
  
  searchControl = new FormControl('');
  departmentControl = new FormControl('');
  attendanceControl = new FormControl('');
  
  teamMembers$: Observable<TeamMember[]>;
  filteredMembers$: Observable<TeamMember[]>;
  attendanceSummary$: Observable<AttendanceSummary>;
  
  today = new Date().toISOString().split('T')[0];

  constructor(
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private dataService: DataService,
    private authService: AuthService,
    private exportService: ExportService
  ) {
    this.teamMembers$ = this.dataService.getTeamMembers();
    this.setupFilteredMembers();
    this.setupAttendanceSummary();
  }

  ngOnInit() {
    // Auto-create today's attendance if not exists
    this.dataService.createTodayAttendanceIfNeeded();
  }

  private setupFilteredMembers() {
    this.filteredMembers$ = combineLatest([
      this.teamMembers$,
      this.searchControl.valueChanges.pipe(startWith('')),
      this.departmentControl.valueChanges.pipe(startWith('')),
      this.attendanceControl.valueChanges.pipe(startWith(''))
    ]).pipe(
      map(([members, search, department, attendance]) => {
        return members.filter(member => {
          const matchesSearch = !search || 
            member.name.toLowerCase().includes(search.toLowerCase());
          
          const matchesDepartment = !department || 
            member.department === department;
          
          const matchesAttendance = !attendance || 
            this.getTodayAttendance(member) === attendance;
          
          return matchesSearch && matchesDepartment && matchesAttendance;
        });
      })
    );
  }

  private setupAttendanceSummary() {
    this.attendanceSummary$ = this.filteredMembers$.pipe(
      map(members => {
        const summary: AttendanceSummary = {
          total: members.length,
          present: 0,
          absent: 0,
          wfh: 0,
          leave: 0
        };

        members.forEach(member => {
          const todayAttendance = this.getTodayAttendance(member);
          switch (todayAttendance) {
            case 'Present': summary.present++; break;
            case 'Absent': summary.absent++; break;
            case 'WFH': summary.wfh++; break;
            case 'Leave': summary.leave++; break;
          }
        });

        return summary;
      })
    );
  }

  getTodayAttendance(member: TeamMember): AttendanceStatus {
    return member.attendance[this.today] || AttendanceStatus.Absent;
  }

  updateAttendance(memberId: number, status: AttendanceStatus) {
    this.dataService.updateMemberAttendance(memberId, this.today, status);
    this.showSuccess(`Attendance updated to ${status}`);
  }

  clearFilters() {
    this.searchControl.setValue('');
    this.departmentControl.setValue('');
    this.attendanceControl.setValue('');
  }

  addMember() {
    this.router.navigate(['/add']);
  }

  editMember(id: number) {
    this.router.navigate(['/edit', id]);
  }

  viewMemberHistory(id: number) {
    this.router.navigate(['/member', id]);
  }

  exportAttendance() {
    this.filteredMembers$.pipe(
      map(members => {
        const exportData = members.map(member => ({
          Name: member.name,
          Role: member.role,
          Department: member.department,
          'Today\'s Attendance': this.getTodayAttendance(member),
          Date: this.today
        }));
        
        this.exportService.exportToCSV(exportData, `attendance-${this.today}`);
        this.showSuccess('Attendance exported successfully');
      })
    ).subscribe();
  }

  private showSuccess(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }
}