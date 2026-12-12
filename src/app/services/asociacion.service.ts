import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from 'src/environment/environment';

@Injectable({ providedIn: 'root' })
export class AsociacionService {

  private readonly base = `${environment.apiUrl}/api/asociaciones`;

  constructor(private http: HttpClient) { }

  getOpciones(): Observable<any> {
    return this.http.get<any>(`${this.base}/opciones`);
  }

  listar(activo?: boolean): Observable<any[]> {
    let params = new HttpParams();

    if (activo !== undefined) {
      params = params.set('activo', activo ? '1' : '0');
    }

    return this.http.get<any[]>(this.base, { params });
  }

  crear(data: any): Observable<any> {
    const headers = new HttpHeaders({ 'X-Skip-Confirm': '1' });
    return this.http.post(this.base, data, { headers });
  }

  actualizar(id: number, data: any): Observable<any> {
    return this.http.put(`${this.base}/${id}`, data);
  }

  desasociar(id: number, lecturaCierre?: number | null): Observable<any> {
    const headers = new HttpHeaders({ 'X-Skip-Confirm': '1' });

    return this.http.put(
      `${this.base}/${id}/desasociar`,
      { lectura_cierre: lecturaCierre ?? null },
      { headers }
    );
  }

  sincronizar(cabezoteId: number, lectura?: number | null): Observable<any> {
    const headers = new HttpHeaders({ 'X-Skip-Confirm': '1' });

    return this.http.post(
      `${this.base}/sincronizar`,
      { cabezote_id: cabezoteId, lectura },
      { headers }
    );
  }

  activaPorCabezote(cabezoteId: number): Observable<any> {
    return this.http.get<any>(
      `${this.base}/cabezote/${cabezoteId}/activa`
    );
  }
}
