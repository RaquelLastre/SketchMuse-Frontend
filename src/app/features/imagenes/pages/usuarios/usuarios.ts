import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { UsuarioService, UsuarioAdmin } from '../../../../core/services/usuario';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss',
})
export class Usuarios implements OnInit {

  usuarios: UsuarioAdmin[] = [];
  usuarioAEliminar: number | null = null;
  mostrarModal = false;
  eliminando = false;

  constructor(
    private usuarioService: UsuarioService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  private cargarUsuarios(): void {
    this.usuarioService.getUsuarios().subscribe({
      next: data => {
        this.usuarios = data;
        this.cdr.detectChanges();
      },
      error: err => console.error(err)
    });
  }

  abrirModal(id: number): void {
    this.usuarioAEliminar = id;
    this.mostrarModal = true;
  }

  cancelar(): void {
    this.mostrarModal = false;
    this.usuarioAEliminar = null;
  }

  confirmarEliminar(): void {
    if (!this.usuarioAEliminar) return;

    this.eliminando = true;

    this.usuarioService.eliminarUsuario(this.usuarioAEliminar).subscribe({
      next: () => {
        this.usuarios = this.usuarios.filter(u => u.id !== this.usuarioAEliminar);
        this.mostrarModal = false;
        this.usuarioAEliminar = null;
        this.eliminando = false;
        this.cdr.detectChanges();
      },
      error: err => console.error(err)
    });
  }
}
