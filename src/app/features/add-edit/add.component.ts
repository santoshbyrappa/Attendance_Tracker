import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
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
import { AttendanceStatus, Department } from '../../../Models/data.constants';

interface TeamMember {
  id: number;
  name: string;
  role: string;
  department: Department;
  attendance: { [date: string]: AttendanceStatus };
}

@Component({
  selector: 'app-add-member',
  templateUrl: './add.html',
  styleUrl: './add.css',
  imports: [MatCardModule,MatIconModule, MatListModule, MatToolbarModule, MatError,MatIcon
    ,MatOption,MatSelect,MatLabel,MatFormField,ReactiveFormsModule,NgIf,MatFormFieldModule, MatInput,
    MatChip, MatChipSet]
})
export class AddMemberComponent implements OnInit {
  memberForm: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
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
    // Focus on first field when component loads
    setTimeout(() => {
      const nameInput = document.querySelector('input[formControlName="name"]') as HTMLInputElement;
      if (nameInput) {
        nameInput.focus();
      }
    }, 100);
  }

  onSubmit() {
    if (this.memberForm.valid) {
      this.isSubmitting = true;
      
      const formValue = this.memberForm.value;
      const newMember: Omit<TeamMember, 'id'> = {
        name: formValue.name.trim(),
        role: formValue.role.trim(),
        department: formValue.department,
        attendance: {}
      };

      // Simulate API delay
      setTimeout(() => {
        try {
          this.dataService.addTeamMember(newMember);
          this.showSuccess(`${newMember.name} has been added to the team successfully!`);
          this.router.navigate(['/dashboard']);
        } catch (error) {
          this.showError('Failed to add team member. Please try again.');
          this.isSubmitting = false;
        }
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

  goBack() {
    this.router.navigate(['/dashboard']);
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

  // Getter methods for template
  get nameControl() { return this.memberForm.get('name'); }
  get roleControl() { return this.memberForm.get('role'); }
  get departmentControl() { return this.memberForm.get('department'); }
}