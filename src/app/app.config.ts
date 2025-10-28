import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
//import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideEchartsCore } from 'ngx-echarts';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { authInterceptor } from './interceptors/auth-interceptor';
import { serverStatusInterceptor } from './interceptors/server-status-interceptor';
import { TokenRefreshService } from './service/token-refresh-service';

import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { TitleComponent, TooltipComponent, GridComponent, LegendComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  BarChart,
  LineChart,
  PieChart,
  CanvasRenderer
]);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideHttpClient(
      withFetch(),
      withInterceptors([serverStatusInterceptor, authInterceptor])
    ),
    provideRouter(routes),
    provideEchartsCore({echarts}),
    provideClientHydration(withEventReplay()),
    //provideAnimationsAsync(),
    // 启动 token 刷新服务
    {
      provide: 'APP_INITIALIZER',
      useFactory: () => {
        const tokenRefreshService = inject(TokenRefreshService);
        return () => tokenRefreshService.startTokenRefresh();
      },
      multi: true
    }
  ]
};
