import { Component } from '@angular/core';
import { Auth } from '../../../../core/services/auth';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  mostrarConfirmacion = false;

  constructor(private authService: Auth, private router: Router) {}

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get isAdmin(): boolean {
    return this.authService.getRol() === 'admin';
  }

  pedirConfirmacion() {
    this.mostrarConfirmacion = true;
  }

  cancelar() {
    this.mostrarConfirmacion = false;
  }

  confirmarLogout() {
    this.mostrarConfirmacion = false;
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
