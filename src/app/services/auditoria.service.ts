import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from 'src/environment/environment';

@Injectable({ providedIn: 'root' })
export class AuditoriaService {

  private readonly base = `${environment.apiUrl}/api/auditoria`;

  constructor(private http: HttpClient) { }

  listar(filtros?: {
    page?: number;
    per_page?: number;
    q?: string;
    modulo?: string;
    accion?: string;
    fecha_desde?: string;
    fecha_hasta?: string;
  }): Observable<any> {

    let params = new HttpParams();

    Object.entries(filtros || {}).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<any>(this.base, { params });
  }

  opciones(): Observable<any> {
    return this.http.get<any>(`${this.base}/opciones`);
  }
}
