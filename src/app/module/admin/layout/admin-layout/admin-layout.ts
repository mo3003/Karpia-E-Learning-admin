import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminNavbar } from '../admin-navbar/admin-navbar';
import { AdminSidebar } from '../admin-sidebar/admin-sidebar';

@Component({
  imports: [RouterOutlet, AdminNavbar, AdminSidebar],
  selector: 'app-admin-layout',
  styleUrl: './admin-layout.css',
  templateUrl: './admin-layout.html',
})
export class AdminLayout {}
