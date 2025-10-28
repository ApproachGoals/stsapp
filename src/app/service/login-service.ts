import { inject, Injectable } from '@angular/core';
import { LoginResponse } from '../interfaces/login-response';
import { Observable, tap } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { TokenService } from './token-service';
import { environment } from '../../environments/environment.development';
import { RefreshTokenResponse } from '../interfaces/refresh-token-response';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private http = inject(HttpClient);
  private tokenService = inject(TokenService);
  private loggedIn: boolean = false;

  private apiUrl = environment.apiBaseUrl;

  login(username: string, password: string): Observable<LoginResponse> {
    const params = new HttpParams()
      .set('username', username)
      .set('password', password);
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    this.loggedIn = false;
    return this.http.post<LoginResponse>(
      `${this.apiUrl}login`,
      params,
      { headers }
    ).pipe(
      tap(response => {
        // 登录成功后保存 token
        this.loggedIn = true;
        this.tokenService.setToken(
          response.token,
          response.username,
          response.expiresIn
        );
      })
    );
  }

  refreshToken(): Observable<RefreshTokenResponse> {
    const currentToken = this.tokenService.getToken();
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${currentToken}`
    });

    return this.http.post<RefreshTokenResponse>(
      `${this.apiUrl}refresh-token`,
      {},
      { headers }
    ).pipe(
      tap(response => {
        this.loggedIn = false;
        const username = this.tokenService.getUsername();
        if (username) {
          this.loggedIn = true;
          this.tokenService.setToken(
            response.token,
            username,
            response.expiresIn
          );
        }
      })
    );
  }

  // 检查服务器状态
  checkServerStatus(): Observable<any> {
    return this.http.get(`${this.apiUrl}ping`, {
      responseType: 'text'
    });
  }

  public isLoggedIn() : boolean {
    return this.loggedIn;
  }
}
