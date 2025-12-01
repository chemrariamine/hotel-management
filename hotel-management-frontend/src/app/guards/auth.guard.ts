import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export class authGuard  {
   constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    if (this.authService.isAuthenticated()) {
      return true;
    } else {
      this.router.navigate(['/login']);
      return false;
    }
  }
};
