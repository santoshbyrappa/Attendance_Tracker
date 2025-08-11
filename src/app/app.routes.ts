import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { AddMemberComponent } from './features/add-edit/add.component';
import { EditMemberComponent } from './features/add-edit/edit.component';
import { MemberHistoryComponent } from './features/member/member-history.component';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'add', component: AddMemberComponent, canActivate: [AuthGuard] },
  { path: 'edit/:id', component: EditMemberComponent, canActivate: [AuthGuard] },
  { path: 'member/:id', component: MemberHistoryComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }