import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-config-card',
  imports: [CommonModule],
  templateUrl: './config-card.html',
  styleUrl: './config-card.scss',
})
export class ConfigCard {
  @Input() titulo: string = '';
}
