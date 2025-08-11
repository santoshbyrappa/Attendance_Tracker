export enum UserRole {
    TeamLead = 'TeamLead',
    TeamMember = 'TeamMember',
  }
  
  export enum AppRoutes {
    Login = '/login',
    Dashboard = '/dashboard',
    Add = '/add',
    Edit = '/edit',
    Member = '/member', // base member route
  }
  
  export const RestrictedRoutesForTeamLead = [
    AppRoutes.Dashboard,
    AppRoutes.Add,
    AppRoutes.Edit,
  ];

  export enum StorageKeys {
    CurrentUser = 'currentUser',
  }