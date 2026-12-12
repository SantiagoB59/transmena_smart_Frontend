import { Component, OnInit } from '@angular/core';

import { AuditoriaService } from 'src/app/services/auditoria.service';

@Component({
  selector: 'app-auditoria',
  templateUrl: './auditoria.component.html',
  styleUrls: ['./auditoria.component.scss']
})
export class AuditoriaComponent implements OnInit {

  movimientos: any[] = [];
  loading = false;

  page = 1;
  pages = 1;
  total = 0;
  per_page = 50;

  filtros: any = {
    q: '',
    modulo: '',
    accion: '',
    fecha_desde: '',
    fecha_hasta: ''
  };

  opciones: any = {
    modulos: [],
    acciones: []
  };

  detalle: any = null;

  constructor(private service: AuditoriaService) { }

  ngOnInit(): void {
    this.cargarOpciones();
    this.cargar();
  }

  cargarOpciones(): void {
    this.service.opciones().subscribe({
      next: (resp) => this.opciones = resp,
      error: () => { }
    });
  }

  cargar(): void {
    this.loading = true;

    this.service.listar({
      ...this.filtros,
      page: this.page,
      per_page: this.per_page
    }).subscribe({
      next: (resp) => {
        this.movimientos = resp.items || [];
        this.pages = resp.pages || 1;
        this.total = resp.total || 0;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  filtrar(): void {
    this.page = 1;
    this.cargar();
  }

  limpiar(): void {
    this.filtros = {
      q: '',
      modulo: '',
      accion: '',
      fecha_desde: '',
      fecha_hasta: ''
    };
    this.page = 1;
    this.cargar();
  }

  irPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.pages) return;
    this.page = pagina;
    this.cargar();
  }

  cambiarPageSize(size: number): void {
    this.per_page = size;
    this.page = 1;
    this.cargar();
  }

  verDetalle(movimiento: any): void {
    this.detalle = movimiento;
  }

  cerrarDetalle(): void {
    this.detalle = null;
  }

  formatearJson(valor: any): string {
    if (!valor) return '—';

    try {
      return JSON.stringify(JSON.parse(valor), null, 2);
    } catch {
      return valor;
    }
  }

  claseAccion(accion: string): string {
    switch ((accion || '').toUpperCase()) {
      case 'CREAR': return 'badge-operativo';
      case 'ELIMINAR': return 'badge-inactivo';
      case 'ACTUALIZAR':
      case 'ACTUALIZAR_KM': return 'badge-warning';
      case 'LOGIN': return 'badge-info';
      case 'DESCARGAR': return 'badge-info';
      default: return 'badge-default';
    }
  }
}
