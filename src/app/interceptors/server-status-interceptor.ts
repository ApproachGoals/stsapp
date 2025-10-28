import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ServerStatusService } from '../service/server-status-service';

export const serverStatusInterceptor: HttpInterceptorFn = (req, next) => {
  const serverStatusService = inject(ServerStatusService);
  const router = inject(Router);
  
  if (req.url.includes('/api/status') || req.url.includes('/api/login')) {
    return next(req);
  }

  return next(req).pipe(
    catchError((error) => {
      if (error.status === 0 || error.status === 404 || error.status === 500) {
        console.error('服务器连接失败:', error);
        serverStatusService.setServerStatus(false);
        //router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
