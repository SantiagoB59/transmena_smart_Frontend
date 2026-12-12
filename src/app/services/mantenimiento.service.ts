import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from 'src/environment/environment';
import { Mantenimiento } from '../shared/models/mantenimiento.model';

@Injectable({
  providedIn: 'root'
})
export class MantenimientoService {

  private base = `${environment.apiUrl}/api/mantenimientos`;

  constructor(private http: HttpClient) {}

  // ==========================
  // LISTADO
  // ==========================
  listar(filters?: {
    placa?: string;
    tipo?: string;
    desde?: string;
    hasta?: string;
    search?: string;
  }): Observable<Mantenimiento[]> {

    let params = new HttpParams();
    
    if (filters?.placa) {
      params = params.set('placa', filters.placa);
    }

    if (filters?.tipo) {
      params = params.set('tipo', filters.tipo);
    }

    if (filters?.desde) {
      params = params.set('desde', filters.desde);
    }

    if (filters?.hasta) {
      params = params.set('hasta', filters.hasta);
    }

    if (filters?.search) {
      params = params.set('search', filters.search);
    }

    return this.http.get<Mantenimiento[]>(this.base, { params });
  }

  // ==========================
  // DETALLE VEHICULO
  // ==========================
  porVehiculo(id: number): Observable<any> {
    return this.http.get<any>(`${this.base}/vehiculo/${id}`);
  }

  // ==========================
  // CREAR
  // ==========================
  crear(data: FormData): Observable<Mantenimiento> {
    const headers = new HttpHeaders({ 'X-Skip-Confirm': '1' });
    return this.http.post<Mantenimiento>(this.base, data, { headers });
  }

  actualizar(id: number, data: any): Observable<Mantenimiento> {
    const headers = new HttpHeaders({ 'X-Skip-Confirm': '1' });
    return this.http.put<Mantenimiento>(
      `${this.base}/${id}`,
      data,
      { headers }
    );
  }

  eliminar(id: number): Observable<any> {
    const headers = new HttpHeaders({ 'X-Skip-Confirm': '1' });
    return this.http.delete(
      `${this.base}/${id}`,
      { headers }
    );
  }

  // ==========================
  // VEHICULOS
  // ==========================
  getVehiculos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/vehiculos-simple`);
  }

  // ==========================
  // PLAN POR VEHICULO (CORREGIDO)
  // ==========================
  getPlanPorVehiculo(id: number): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.base}/vehiculo-plan/${id}`
    );
  }

  // ==========================
// LISTADO MAQUINARIA
// ==========================
listarMaquinaria(filters?: {
  maquinaria_id?: number;
  tipo?: string;
  desde?: string;
  hasta?: string;
  search?: string;
}): Observable<any[]> {

  let params = new HttpParams();

  if (filters?.maquinaria_id) {
    params = params.set(
      'maquinaria_id',
      filters.maquinaria_id
    );
  }

  if (filters?.tipo) {
    params = params.set(
      'tipo',
      filters.tipo
    );
  }

  if (filters?.desde) {
    params = params.set(
      'desde',
      filters.desde
    );
  }

  if (filters?.hasta) {
    params = params.set(
      'hasta',
      filters.hasta
    );
  }

  if (filters?.search) {
    params = params.set(
      'search',
      filters.search
    );
  }

  return this.http.get<any[]>(
    `${this.base}/maquinaria`,
    { params }
  );

}

// ==========================
// DETALLE MAQUINARIA
// ==========================
porMaquinaria(id: number): Observable<any> {

  return this.http.get<any>(
    `${this.base}/maquinaria/${id}`
  );

}

// ==========================
// CREAR MANTENIMIENTO MAQUINARIA
// ==========================
crearMaquinaria(data: FormData): Observable<any> {

  const headers = new HttpHeaders({ 'X-Skip-Confirm': '1' });

  return this.http.post<any>(
    `${this.base}/maquinaria`,
    data,
    { headers }
  );

}

actualizarMaquinaria(id: number, data: any): Observable<any> {
  const headers = new HttpHeaders({ 'X-Skip-Confirm': '1' });
  return this.http.put<any>(
    `${this.base}/maquinaria/${id}`,
    data,
    { headers }
  );
}

eliminarMaquinaria(id: number): Observable<any> {
  const headers = new HttpHeaders({ 'X-Skip-Confirm': '1' });
  return this.http.delete<any>(
    `${this.base}/maquinaria/${id}`,
    { headers }
  );
}

// ==========================
// MAQUINARIAS SIMPLE
// ==========================
getMaquinarias(): Observable<any[]> {

  return this.http.get<any[]>(
    `${this.base}/maquinarias-simple`
  );

}

// ==========================
// PLAN POR MAQUINARIA
// ==========================
getPlanPorMaquinaria(id: number): Observable<any[]> {

  return this.http.get<any[]>(
    `${this.base}/maquinaria-plan/${id}`
  );

}





}