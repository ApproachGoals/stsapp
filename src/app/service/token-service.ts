import { inject, Injectable, makeStateKey, PLATFORM_ID, TransferState } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { TokenData } from '../interfaces/token-data';
import { isPlatformBrowser, isPlatformServer } from '@angular/common';

const TOKEN_DATA_KEY = makeStateKey<TokenData>('tokenData');

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  private transferState = inject(TransferState);

  private tokenDataSubject = new BehaviorSubject<TokenData | null>(null);
  public tokenData$ = this.tokenDataSubject.asObservable();

  constructor() {
    this.loadTokenFromStorage();
  }

  private loadTokenFromStorage(): void {
    if (this.isBrowser()) {
      // 浏览器环境：从 localStorage 读取
      const stored = localStorage.getItem('tokenData');
      if (stored) {
        this.tokenDataSubject.next(JSON.parse(stored));
      }
    } else if (this.isServer()) {
      // 服务器环境：从 TransferState 读取
      const tokenData = this.transferState.get(TOKEN_DATA_KEY, null);
      if (tokenData) {
        this.tokenDataSubject.next(tokenData);
      }
    }
  }

  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private isServer(): boolean {
    return isPlatformServer(this.platformId);
  }

  setToken(token: string, username: string, expiresIn: number): void {
    const tokenData: TokenData = {
      token,
      username,
      expiresAt: Date.now() + (expiresIn * 1000),
      issuedAt: Date.now()
    };

    if (this.isBrowser()) {
      localStorage.setItem('tokenData', JSON.stringify(tokenData));
    } else if (this.isServer()) {
      this.transferState.set(TOKEN_DATA_KEY, tokenData);
    }

    this.tokenDataSubject.next(tokenData);
  }

  // 其他方法保持不变...
  getToken(): string | null {
    const tokenData = this.tokenDataSubject.value;
    return tokenData?.token || null;
  }

  getUsername(): string | null {
    const tokenData = this.tokenDataSubject.value;
    return tokenData?.username || null;
  }

  isTokenValid(): boolean {
    const tokenData = this.tokenDataSubject.value;
    if (!tokenData) return false;
    return Date.now() < tokenData.expiresAt;
  }

  isTokenExpiringSoon(thresholdMinutes: number = 5): boolean {
    const tokenData = this.tokenDataSubject.value;
    if (!tokenData) return false;
    const thresholdMs = thresholdMinutes * 60 * 1000;
    return (tokenData.expiresAt - Date.now()) <= thresholdMs;
  }

  clearToken(): void {
    if (this.isBrowser()) {
      localStorage.removeItem('tokenData');
    }
    this.tokenDataSubject.next(null);
    this.router.navigate(['/login']);
  }

  getTokenData(): TokenData | null {
    return this.tokenDataSubject.value;
  }
}
