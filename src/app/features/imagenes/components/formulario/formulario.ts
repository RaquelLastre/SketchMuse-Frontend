import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { Auth } from '../../../../core/services/auth';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-formulario',
  imports: [FormsModule, RouterModule],
  templateUrl: './formulario.html',
  styleUrl: './formulario.scss',
})
export class Formulario {
  @Input() tipo: 'login' | 'register' = 'login';

  email = '';
  password = '';
  error = '';
  cargando = false;
  mostrarPassword = false;

  constructor(
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  private emailValido(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  onSubmit() {
    this.error = '';

    if (!this.email) {
      this.error = 'Introduce tu correo electronico.';
      return;
    }

    if (!this.emailValido(this.email)) {
      this.error = 'El formato de correo no es valido. Ejemplo: usuario@dominio.com';
      return;
    }

    if (!this.password) {
      this.error = 'Introduce tu contraseña.';
      return;
    }

    if (this.tipo === 'register') {
      if (this.password.length < 6) {
        this.error = 'La contraseña debe tener al menos 6 caracteres.';
        return;
      }
      if (!/[A-Z]/.test(this.password)) {
        this.error = 'La contraseña debe contener al menos una letra mayuscula.';
        return;
      }
    }

    this.cargando = true;

    const accion = this.tipo === 'login'
      ? this.authService.login(this.email, this.password)
      : this.authService.register(this.email, this.password);

    accion.subscribe({
      next: (res) => {
        localStorage.setItem('token', res.token);
        this.router.navigate(['/me']);
      },
      error: (err) => {
        this.cargando = false;
        const serverMsg: string = err.error?.message || '';

        if (this.tipo === 'register') {
          if (serverMsg) {
            this.error = serverMsg;
          } else if (err.status === 409 || serverMsg.toLowerCase().includes('exist')) {
            this.error = 'Este correo ya esta registrado. Prueba a iniciar sesion.';
          } else {
            this.error = 'No se pudo crear la cuenta. Revisa los datos e intentalo de nuevo.';
          }
        } else {
          this.error = 'Este correo no existe o su contraseña no es la correcta.';
        }

        this.cdr.detectChanges();
      }
    });
  }
}
