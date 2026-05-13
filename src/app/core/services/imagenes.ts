import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environment';

@Injectable({
  providedIn: 'root',
})
export class Imagenes {
  private apiUrl = `${environment.apiUrl}/api/imagenes/`

  constructor(private http: HttpClient) { }

  buscarImagenes(query: string, count: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}?query=${query}&count=${count}`)
  }
}
