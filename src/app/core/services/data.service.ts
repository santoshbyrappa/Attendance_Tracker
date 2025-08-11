// src/app/core/services/data.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Department, AttendanceStatus, StorageKeys } from '../../../Models/data.constants';

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  department: Department;
  attendance: { [date: string]: AttendanceStatus };
}

@Injectable({ providedIn: 'root' })
export class DataService {
  private teamMembersSubject = new BehaviorSubject<TeamMember[]>([]);
  private nextId = 1;

  constructor() {
    this.loadDataFromStorage();
  }

  getTeamMembers(): Observable<TeamMember[]> {
    return this.teamMembersSubject.asObservable();
  }

  getTeamMemberById(id: number): Observable<TeamMember | null> {
    const member = this.teamMembersSubject.value.find(m => m.id === id) || null;
    return of(member);
  }

  addTeamMember(memberData: Omit<TeamMember, 'id'>): void {
    const newMember: TeamMember = { ...memberData, id: this.nextId++ };
    this.updateTeamMembers([...this.teamMembersSubject.value, newMember]);
  }

  updateTeamMember(updatedMember: TeamMember): void {
    const updatedList = this.teamMembersSubject.value.map(m =>
      m.id === updatedMember.id ? updatedMember : m
    );
    this.updateTeamMembers(updatedList);
  }

  deleteTeamMember(id: number): void {
    this.updateTeamMembers(
      this.teamMembersSubject.value.filter(m => m.id !== id)
    );
  }

  updateMemberAttendance(memberId: number, date: string, status: AttendanceStatus): void {
    const updatedList = this.teamMembersSubject.value.map(member => {
      if (member.id === memberId) {
        return {
          ...member,
          attendance: { ...member.attendance, [date]: status },
        };
      }
      return member;
    });
    this.updateTeamMembers(updatedList);
  }

  findUserMember(username: string): TeamMember | null {
    return (
      this.teamMembersSubject.value.find(
        m => m.name.toLowerCase() === username.toLowerCase()
      ) || null
    );
  }

  createTodayAttendanceIfNeeded(): void {
    const today = new Date().toISOString().split('T')[0];
    let hasUpdates = false;

    const updatedList = this.teamMembersSubject.value.map(member => {
      if (!member.attendance[today]) {
        hasUpdates = true;
        return {
          ...member,
          attendance: { ...member.attendance, [today]: AttendanceStatus.Absent },
        };
      }
      return member;
    });

    if (hasUpdates) {
      this.updateTeamMembers(updatedList);
    }
  }

  initializeSampleData(): void {
    if (this.teamMembersSubject.value.length === 0) {
      const sampleMembers: TeamMember[] = [
        {
          id: 1,
          name: 'Alice Manager',
          role: 'TeamLead',
          department: Department.Engineering,
          attendance: this.generateSampleAttendance(),
        },
        {
          id: 2,
          name: 'Bob Developer',
          role: 'Senior Developer',
          department: Department.Engineering,
          attendance: this.generateSampleAttendance(),
        },
        {
          id: 3,
          name: 'Carol Tester',
          role: 'QA Engineer',
          department: Department.QA,
          attendance: this.generateSampleAttendance(),
        },
        {
          id: 4,
          name: 'David Support',
          role: 'Support Specialist',
          department: Department.Support,
          attendance: this.generateSampleAttendance(),
        },
      ];

      this.nextId = sampleMembers.length + 1;
      this.updateTeamMembers(sampleMembers);
    }
  }

  private generateSampleAttendance(): { [date: string]: AttendanceStatus } {
    const attendance: { [date: string]: AttendanceStatus } = {};
    const statuses = [
      AttendanceStatus.Present,
      AttendanceStatus.Absent,
      AttendanceStatus.WFH,
      AttendanceStatus.Leave,
    ];

    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];

      const random = Math.random();
      if (random < 0.7) {
        attendance[dateString] = AttendanceStatus.Present;
      } else if (random < 0.85) {
        attendance[dateString] = AttendanceStatus.WFH;
      } else if (random < 0.95) {
        attendance[dateString] = AttendanceStatus.Absent;
      } else {
        attendance[dateString] = AttendanceStatus.Leave;
      }
    }

    return attendance;
  }

  private updateTeamMembers(members: TeamMember[]): void {
    this.teamMembersSubject.next(members);
    this.saveDataToStorage(members);
  }

  private loadDataFromStorage(): void {
    const membersJson = localStorage.getItem(StorageKeys.TeamMembers);
    if (membersJson) {
      try {
        const members: TeamMember[] = JSON.parse(membersJson);
        this.teamMembersSubject.next(members);
        this.nextId =
          Math.max(...members.map(m => m.id), 0) + 1;
      } catch (error) {
        console.error('Error loading team members from localStorage:', error);
      }
    }
  }

  private saveDataToStorage(members: TeamMember[]): void {
    localStorage.setItem(StorageKeys.TeamMembers, JSON.stringify(members));
  }
}
