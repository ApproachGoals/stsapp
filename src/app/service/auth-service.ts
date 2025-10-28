import { inject, Injectable } from '@angular/core';
import { TokenService } from './token-service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private tokenService = inject(TokenService);
  private router = inject(Router);

  isAuthenticated(): boolean {
    return this.tokenService.isTokenValid();
  }

  // 检查是否需要刷新 token
  shouldRefreshToken(): boolean {
    return this.tokenService.isTokenExpiringSoon();
  }

  getCurrentUser(): string | null {
    return this.tokenService.getUsername();
  }

  logout(): void {
    this.tokenService.clearToken();
  }

  // 重定向到登录页（如果没有认证）
  redirectToLogin(): void {
    if (!this.isAuthenticated()) {
      this.router.navigate(['/login']);
    }
  }
}
