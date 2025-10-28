import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, of, timeout } from 'rxjs';
import { environment } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ServerStatusService {
  private http = inject(HttpClient);

  // 使用 BehaviorSubject 来存储和广播服务器状态
  private serverOnlineSubject = new BehaviorSubject<boolean>(true);
  public serverOnline$ = this.serverOnlineSubject.asObservable();

  // 定义一个简单的 API 端点用于检查状态，你的后端可能需要提供这样一个接口
  private statusUrl = `${environment.apiBaseUrl}ping`;

  /**
   * 检查服务器状态
   */
  checkServerStatus(): Observable<any> {
    return this.http.get(this.statusUrl, { 
      observe: 'response', // 获取完整响应，包括状态码
      responseType: 'text' // 即使响应体为空也要设置
    }).pipe(
      timeout(5000), // 5秒超时
      map(response => {
        // 只要收到 200 响应，就认为服务器在线
        const isOnline = response.status === 200;
        this.serverOnlineSubject.next(isOnline);
        return isOnline;
      }),
      catchError(error => {
        // 任何错误（404、超时、网络错误）都认为服务器离线
        console.warn('服务器状态检查失败:', error);
        this.serverOnlineSubject.next(false);
        return of(false);
      })
    );
  }

  /**
   * 更新服务器状态
   */
  setServerStatus(isOnline: boolean): void {
    this.serverOnlineSubject.next(isOnline);
  }

  /**
   * 获取当前服务器状态
   */
  get isServerOnline(): boolean {
    return this.serverOnlineSubject.value;
  }
}
