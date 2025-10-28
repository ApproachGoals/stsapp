import { Routes } from '@angular/router';
import { Splash } from './components/splash/splash';
import { Login } from './components/login/login';

export const routes: Routes = [
    { path: '', component: Splash }, // 根路径显示Splash页面
    { path: 'login', component: Login },
    { path: 'dashboard', loadComponent: ()=> import('./components/dashboard/dashboard').then(m=> m.Dashboard)},
    { path: '**', redirectTo: '/login', pathMatch: 'full' }
];
