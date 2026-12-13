import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '../../auth/auth-store';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styleUrl: './sidebar.scss',
  templateUrl: './sidebar.html',
})
export class Sidebar {

  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);

  logout():void{
    this.authStore.logout().subscribe();
    this.router.navigate(['/login']);
  }
}
