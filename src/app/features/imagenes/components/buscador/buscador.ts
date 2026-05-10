import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-buscador',
  imports: [CommonModule, FormsModule],
  templateUrl: './buscador.html',
  styleUrl: './buscador.scss',
})
export class Buscador {
  texto = ''

  @Output()
  buscar = new EventEmitter<string>()

  get palabrasExcedidas(): boolean {
    return this.texto.trim().split(/\s+/).filter(p => p).length > 3;
  }

  onBuscar() {
    const query = this.texto.trim();
    if (!query || this.palabrasExcedidas) return;
    this.buscar.emit(query);
  }
}
