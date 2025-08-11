import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { DataService } from '../services/data.service';
import { UserRole, AppRoutes, RestrictedRoutesForTeamLead } from '../../../Models/AppRoutes';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private dataService: DataService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const user = this.authService.getCurrentUser();

    // 1. Not logged in → redirect to login
    if (!user) {
      this.router.navigate([AppRoutes.Login]);
      return false;
    }

    const url = state.url;

    // 2. TeamLead-only pages restriction
    if (RestrictedRoutesForTeamLead.some(r => url.includes(r))) {
      if (user.role !== UserRole.TeamLead) {
        const member = this.dataService.findUserMember(user.name);
        this.router.navigate(
          member ? [AppRoutes.Member, member.id] : [AppRoutes.Login]
        );
        return false;
      }
    }

    // 3. Member route restriction - team members can only see their own data
    if (url.includes(`${AppRoutes.Member}/`)) {
      const memberId = +route.params['id'];

      if (user.role === UserRole.TeamMember) {
        const member = this.dataService.findUserMember(user.name);
        if (!member || member.id !== memberId) {
          this.router.navigate(
            member ? [AppRoutes.Member, member.id] : [AppRoutes.Login]
          );
          return false;
        }
      }
    }

    // ✅ Allowed
    return true;
  }
}
