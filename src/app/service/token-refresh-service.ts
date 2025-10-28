import { inject, Injectable } from '@angular/core';
import { AuthService } from './auth-service';
import { LoginService } from './login-service';
import { catchError, filter, interval, of, switchMap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TokenRefreshService {
  private authService = inject(AuthService);
  private loginService = inject(LoginService);

  startTokenRefresh(): void {
    // 每分钟检查一次 token 是否需要刷新
    interval(60000).pipe(
      filter(() => this.authService.isAuthenticated()), // 只在已认证状态下检查
      filter(() => this.authService.shouldRefreshToken()), // 只在 token 即将过期时刷新
      switchMap(() => this.loginService.refreshToken().pipe(
        catchError(error => {
          console.error('Token 刷新失败:', error);
          // 刷新失败，清除 token 让用户重新登录
          this.authService.logout();
          return of(null);
        })
      ))
    ).subscribe();
  }
}
