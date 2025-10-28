import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ServerStatusService } from '../../service/server-status-service';
import { error } from 'console';
@Component({
  selector: 'sts-splash',
  imports: [CommonModule],
  templateUrl: './splash.html',
  styleUrl: './splash.css'
})
export class Splash implements OnInit {
  statusMessage: string = '正在检测服务器连接...';
  isConnecting: boolean = true;
  connectionFailed: boolean = false

  constructor(
    private serverStatusService: ServerStatusService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.appForwordProcess();
  }
  
  appForwordProcess():void {
    this.isConnecting = true;
    this.connectionFailed = false;
    this.serverStatusService.checkServerStatus().subscribe({
      next: (isConnected) => {
        this.isConnecting = false;
        if(isConnected) {
          this.statusMessage = 'server is connected, access into system...'
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 8000);
        } else {
          this.handleConnectionFailure();
        }
      },
      error:(error)=>{
        console.error('connection test error:',error);
        this.handleConnectionFailure();
      }
    });
  }

  private handleConnectionFailure(): void {
    this.connectionFailed = true;
    this.statusMessage = '服务器连接失败，请检查网络连接或联系管理员';
  }

  retryConnection(): void {
    this.appForwordProcess();
  }
}
