import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environment';

@Injectable({
  providedIn: 'root',
})
export class AlbumService {
  private apiUrl = `${environment.apiUrl}/api/albumes`;

  constructor(private http: HttpClient) { }

  getMisAlbumes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user-albumes`);
  }

  getImagenesAlbum(albumId: number, count: number, soloNuevas: boolean = false): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/${albumId}/imagenes?count=${count}&soloNuevas=${soloNuevas}`
    );
  }

  eliminarAlbum(albumId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/delete-album/${albumId}`);
  }
}
