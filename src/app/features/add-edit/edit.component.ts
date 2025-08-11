import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { switchMap, map, tap } from 'rxjs';
import { DataService } from '../../core/services/data.service';
import { NgIf } from '@angular/common';
import { MatOption } from '@angular/material/autocomplete';
import { MatCardModule } from '@angular/material/card';
import { MatError, MatLabel, MatFormField, MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatSelect } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatChip, MatChipSet } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatSpinner } from '@angular/material/progress-spinner';
import { AttendanceStatus, Department } from '../../../Models/data.constants';

interface TeamMember {
  id: number;
  name: string;
  role: string;
  department: Department;
  attendance: { [date: string]: AttendanceStatus };
}

@Component({
  selector: 'app-edit-member',
  templateUrl: './edit.html',
  styleUrl: './edit.css',
  imports: [MatCardModule,MatIconModule, MatListModule, MatToolbarModule, MatError,MatIcon
    ,MatOption,MatSelect,MatLabel,MatFormField,ReactiveFormsModule,NgIf,MatFormFieldModule, MatInput,
  MatChip, MatChipSet,MatTableModule, MatSpinner]
})
export class EditMemberComponent implements OnInit {
  memberForm: FormGroup;
  currentMember: TeamMember | null = null;
  isSubmitting = false;
  isLoading = true;
  errorMessage = '';
  memberId: number;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar,
    private dataService: DataService
  ) {
    this.memberForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      role: ['', [Validators.required, Validators.minLength(2)]],
      department: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadMemberData();
  }

  private loadMemberData() {
    this.route.params.pipe(
      map(params => +params['id']),
      tap(id => this.memberId = id),
      switchMap(id => this.dataService.getTeamMemberById(id))
    ).subscribe({
      next: (member) => {
        if (member) {
          this.currentMember = member;
          this.populateForm(member);
          this.isLoading = false;
        } else {
          this.errorMessage = `Team member with ID ${this.memberId} was not found.`;
          this.isLoading = false;
        }
      },
      error: (error) => {
        console.error('Error loading member:', error);
        this.errorMessage = 'An error occurred while loading the member data.';
        this.isLoading = false;
      }
    });
  }

  private populateForm(member: TeamMember) {
    this.memberForm.patchValue({
      name: member.name,
      role: member.role,
      department: member.department
    });
  }

  onSubmit() {
    if (this.memberForm.valid && this.currentMember) {
      this.isSubmitting = true;
      
      const formValue = this.memberForm.value;
      const updatedMember: TeamMember = {
        ...this.currentMember,
        name: formValue.name.trim(),
        role: formValue.role.trim(),
        department: formValue.department
      };

      // Simulate API delay
      setTimeout(() => {
        try {
          this.dataService.updateTeamMember(updatedMember);
          this.showSuccess(`${updatedMember.name}'s information has been updated successfully!`);
          this.currentMember = updatedMember;
          this.memberForm.markAsPristine();
        } catch (error) {
          this.showError('Failed to update team member. Please try again.');
        }
        this.isSubmitting = false;
      }, 1000);
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel() {
    if (this.memberForm.dirty) {
      if (confirm('You have unsaved changes. Are you sure you want to cancel?')) {
        this.goBack();
      }
    } else {
      this.goBack();
    }
  }

  resetForm() {
    if (this.currentMember) {
      this.populateForm(this.currentMember);
      this.showSuccess('Form has been reset to original values');
    }
  }

  deleteMember() {
    if (this.currentMember) {
      const confirmDelete = confirm(
        `Are you sure you want to delete ${this.currentMember.name}? This action cannot be undone.`
      );
      
      if (confirmDelete) {
        this.dataService.deleteTeamMember(this.currentMember.id);
        this.showSuccess(`${this.currentMember.name} has been removed from the team`);
        this.router.navigate(['/dashboard']);
      }
    }
  }

  viewMemberHistory() {
    if (this.currentMember) {
      this.router.navigate(['/member', this.currentMember.id]);
    }
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  getAttendanceStats() {
    if (!this.currentMember) {
      return { present: 0, wfh: 0, absent: 0 };
    }

    const attendance = this.currentMember.attendance;
    const stats = { present: 0, wfh: 0, absent: 0 };

    Object.values(attendance).forEach(status => {
      switch (status) {
        case 'Present': stats.present++; break;
        case 'WFH': stats.wfh++; break;
        case 'Absent':
        case 'Leave': stats.absent++; break;
      }
    });

    return stats;
  }

  private markFormGroupTouched() {
    Object.keys(this.memberForm.controls).forEach(key => {
      const control = this.memberForm.get(key);
      control?.markAsTouched();
    });
  }

  private showSuccess(message: string) {
    this.snackBar.open(message, 'Close', {
      duration: 4000,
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