import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export class roleGuard  {
   constructor(private authService: AuthService, private router: Router) {}

  canActivate(requiredRole: string): boolean {
    if (this.authService.isAuthenticated() && this.authService.hasRole(requiredRole)) {
      return true;
    } else {
      this.router.navigate(['/unauthorized']);
      return false;
    }
  }
  
};
