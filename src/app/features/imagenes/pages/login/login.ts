import { Component } from '@angular/core';
import { Formulario } from '../../components/formulario/formulario';

@Component({
  selector: 'app-login',
  imports: [Formulario],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {}