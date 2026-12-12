// =========================
// mantenimientos.component.ts (CORREGIDO)
// =========================

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';

import { MantenimientoService } from 'src/app/services/mantenimiento.service';
import { environment } from 'src/environment/environment';

@Component({
  selector: 'app-mantenimientos',
  templateUrl: './mantenimientos.component.html',
  styleUrls: ['./mantenimientos.component.scss']
})
export class MantenimientosComponent implements OnInit {

  readonly apiUrl = environment.apiUrl;

  // =========================
  // LISTADO
  // =========================
  mantenimientos: any[] = [];
  loading = false;
  page = 1;
  pageSize = 10;

  // =========================
  // FILTROS
  // =========================
  placa?: string ;
  tipo?: string;
  desde?: string;
  hasta?: string;

  // =========================
  // MODAL
  // =========================
  showModal = false;
  editandoId: number | null = null;

  // =========================
  // DATA
  // =========================
  vehiculos: any[] = [];
  planItems: any[] = [];

  busquedaVehiculo = '';
  busquedaPlan = '';

  vehiculoSeleccionado: any = null;
  planSeleccionado: any = null;

  // =========================
  // ARCHIVO
  // =========================
  archivoSeleccionado: File | null = null;

  // =========================
  // NUEVO
  // =========================
  nuevo: any = {
    vehiculo_id: null,
    vehiculo_plan_item_id: null,
    fecha: '',
    km: null,
    tipo: 'PR',
    proveedor: '',
    observaciones: '',
    costo: null,
    lugar: '',
    responsable: ''
  };

  constructor(
    private mantenimientoService: MantenimientoService,
    private route: ActivatedRoute
  ) {}

  // =========================
  // INIT
  // =========================
  ngOnInit(): void {

    this.route.params.subscribe(params => {

      if (params['id']) {
        this.placa = params['id'];
      }

      this.cargarDatos();
    });
  }

  // =========================
  // CARGAR LISTADO
  // =========================
  cargarDatos(): void {

    this.loading = true;
    this.page = 1;
    this.mantenimientoService.listar({
      placa: this.placa,
      tipo: this.tipo,
      desde: this.desde,
      hasta: this.hasta
    }).subscribe({
      next: (res: any) => {
        this.mantenimientos = res || [];
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  // =========================
  // FILTROS
  // =========================
  filtrar(): void {
    this.cargarDatos();
  }

  limpiar(): void {
    this.placa = "";
    this.tipo = undefined;
    this.desde = undefined;
    this.hasta = undefined;
    this.cargarDatos();
  }

  // =========================
  // BADGES
  // =========================
  getTipoClass(tipo: string): string {
    switch (tipo) {
      case 'Preventivo': return 'badge-operativo';
      case 'Correctivo': return 'badge-inactivo';
      case 'Inspección': return 'badge-info';
      case 'Cambio': return 'badge-taller';
      default: return 'badge-default';
    }
  }

  getTipoTexto(tipo: string): string {
    switch (tipo) {
      case 'Preventivo': return 'Preventivo';
      case 'Correctivo': return 'Correctivo';
      case 'Inspección': return 'Inspección';
      case 'Cambio': return 'Cambio';
      default: return tipo;
    }
  }

  // =========================
  // MODAL
  // =========================
  abrirModal(): void {

    this.showModal = true;
    this.editandoId = null;

    this.busquedaVehiculo = '';
    this.busquedaPlan = '';

    this.vehiculoSeleccionado = null;
    this.planSeleccionado = null;

    this.archivoSeleccionado = null;

    this.mantenimientoService.getVehiculos().subscribe({
      next: (res) => this.vehiculos = res || [],
      error: (err) => console.error(err)
    });
  }

  abrirModalEditar(m: any): void {

    this.showModal = true;
    this.editandoId = m.id;

    this.archivoSeleccionado = null;

    this.vehiculoSeleccionado = m.vehiculo || null;
    this.busquedaVehiculo = m.vehiculo?.placa || '';

    this.planSeleccionado = {
      plan_item: m.plan_item || null,
      vehiculo_plan_item_id: m.vehiculo_plan_item_id,
    };

    this.busquedaPlan = m.plan_item?.nombre || '';

    this.nuevo = {
      vehiculo_id: m.vehiculo_id,
      vehiculo_plan_item_id: m.vehiculo_plan_item_id,
      fecha: (m.fecha || '').toString().slice(0, 10),
      km: m.km,
      tipo: m.tipo || 'PREVENTIVO',
      proveedor: m.proveedor || '',
      observaciones: m.observaciones || '',
      costo: m.costo,
      lugar: m.lugar || '',
      responsable: m.responsable || ''
    };

    if (m.vehiculo_id) {
      this.mantenimientoService
        .getPlanPorVehiculo(m.vehiculo_id)
        .subscribe({
          next: (res) => this.planItems = res || [],
          error: () => this.planItems = []
        });
    }
  }

  eliminarMantenimiento(m: any): void {

    Swal.fire({
      icon: 'warning',
      title: 'Eliminar mantenimiento',
      html: `
        <p>Se eliminará el mantenimiento de
        <b>${m.vehiculo?.placa || m.vehiculo_id}</b>
        del <b>${m.fecha}</b>.</p>
        <p style="color:#dc2626;font-size:12px;">
          Esta acción no se puede deshacer.
        </p>
      `,
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      reverseButtons: true
    }).then((resultado) => {
      if (!resultado.isConfirmed) return;

      this.mantenimientoService.eliminar(m.id).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Mantenimiento eliminado',
            timer: 1600,
            showConfirmButton: false
          });
          this.cargarDatos();
        },
        error: (err) => {
          Swal.fire(
            'Error',
            err?.error?.error || 'No se pudo eliminar el mantenimiento',
            'error'
          );
        }
      });
    });
  }

  cerrarModal(): void {

    this.showModal = false;
    this.editandoId = null;

    this.archivoSeleccionado = null;
    this.planItems = [];

    this.vehiculoSeleccionado = null;
    this.planSeleccionado = null;

    this.nuevo = {
      vehiculo_id: null,
      vehiculo_plan_item_id: null,
      fecha: '',
      km: null,
      tipo: 'PR',
      proveedor: '',
      observaciones: '',
      costo: null,
      lugar: '',
      responsable: ''
    };
  }

  // =========================
  // FILTROS VEHICULOS
  // =========================
  get vehiculosFiltrados(): any[] {
    return this.vehiculos.filter(v =>
      (v.placa || '').toLowerCase()
        .includes(this.busquedaVehiculo.toLowerCase())
    );
  }

  // =========================
  // FILTROS PLAN
  // =========================
  get planFiltrados(): any[] {
    return this.planItems.filter(p =>
      (p.plan_item?.nombre || p.plan_item?.descripcion || '')
        .toLowerCase()
        .includes(this.busquedaPlan.toLowerCase())
    );
  }

  get esCorrectivo(): boolean {
    const tipo = (
      this.planSeleccionado?.plan_item?.tipo_mantenimiento ||
      this.nuevo?.tipo ||
      ''
    ).toString().toUpperCase();

    return tipo === 'CORRECTIVO' || tipo === 'CR' || tipo === 'CO';
  }

  // =========================
  // SELECCIONAR VEHICULO
  // =========================
  seleccionarVehiculo(v: any): void {

  this.vehiculoSeleccionado = v;
  this.nuevo.vehiculo_id = v.id;

  // Se llena automáticamente
  this.nuevo.km = v.km_estimado;

  this.busquedaVehiculo = v.placa;

  this.mantenimientoService.getPlanPorVehiculo(v.id).subscribe({
    next: (res) => this.planItems = res || [],
    error: (err) => console.error(err)
  });

}

  limpiarVehiculo(): void {

    this.vehiculoSeleccionado = null;
    this.planItems = [];

    this.nuevo.vehiculo_id = null;
    this.nuevo.vehiculo_plan_item_id = null;

    this.busquedaVehiculo = '';
  }

  // =========================
  // SELECCIONAR PLAN
  // =========================
  seleccionarPlan(p: any): void {

    this.planSeleccionado = p;

    this.nuevo.vehiculo_plan_item_id = p.vehiculo_plan_item_id;

    const tipo = (
      p.plan_item?.tipo_mantenimiento || 'PREVENTIVO'
    ).toString().toUpperCase();

    this.nuevo.tipo = tipo;

    // En correctivo el km es opcional (solo trazabilidad).
    if (tipo === 'CORRECTIVO') {
      this.nuevo.km = this.vehiculoSeleccionado?.km_estimado || null;
    }

    this.busquedaPlan = p.plan_item?.nombre || p.plan_item?.descripcion || '';
  }

  limpiarPlan(): void {

    this.planSeleccionado = null;
    this.nuevo.vehiculo_plan_item_id = null;
    this.busquedaPlan = '';
  }

  // =========================
  // ARCHIVO
  // =========================
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) this.archivoSeleccionado = file;
  }

  // =========================
  // GUARDAR
  // =========================
  guardar(): void {

    if (
      !this.editandoId
      && this.vehiculoSeleccionado
      && (
        (this.vehiculoSeleccionado.estado || '').toString().toUpperCase()
          === 'INACTIVO'
        || this.vehiculoSeleccionado.activo === false
      )
    ) {
      Swal.fire({
        icon: 'warning',
        title: 'Vehículo inactivo',
        text: 'No se pueden registrar mantenimientos para un vehículo inactivo.'
      });
      return;
    }

    if (!this.nuevo.vehiculo_id) {
      Swal.fire('Falta el vehículo', 'Seleccione un vehículo.', 'warning');
      return;
    }

    if (!this.nuevo.vehiculo_plan_item_id) {
      Swal.fire('Falta el mantenimiento', 'Seleccione el plan.', 'warning');
      return;
    }

    if (!this.nuevo.fecha) {
      Swal.fire('Falta la fecha', 'Seleccione la fecha.', 'warning');
      return;
    }

    if (!this.esCorrectivo && !this.nuevo.km) {
      Swal.fire('Falta el kilometraje', 'Ingrese el kilometraje.', 'warning');
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.editandoId
        ? 'Actualizar mantenimiento'
        : 'Registrar mantenimiento',
      html: `
        <div style="text-align:left;font-size:14px;">
          <p><b>Vehículo:</b> ${this.vehiculoSeleccionado?.placa || ''}</p>
          <p><b>Plan:</b> ${this.planSeleccionado?.plan_item?.nombre || ''}</p>
          <p><b>Tipo:</b> ${this.nuevo.tipo}</p>
          <p><b>Fecha:</b> ${this.nuevo.fecha}</p>
          <p><b>Kilometraje:</b>
            ${this.nuevo.km ? Number(this.nuevo.km).toLocaleString() + ' km' : 'No aplica'}
          </p>
          ${this.esCorrectivo ? `
            <p style="color:#64748b;font-size:12px;">
              Un correctivo se registra solo para trazabilidad: no
              recalibra el odómetro ni vuelve a pedirse.
            </p>` : ''}
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: this.editandoId
        ? 'Sí, actualizar'
        : 'Sí, registrar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#64748b',
      reverseButtons: true
    }).then((resultado) => {
      if (!resultado.isConfirmed) return;

      this.enviarMantenimiento();
    });
  }

  private construirFormData(extra?: {
    confirmarKm?: boolean;
    forzarKm?: boolean;
    motivoKm?: string;
  }): FormData {

    const formData = new FormData();

    Object.keys(this.nuevo).forEach(key => {
      formData.append(key, this.nuevo[key] ?? '');
    });

    if (extra?.confirmarKm) {
      formData.append('confirmar_km', 'true');
    }

    if (extra?.forzarKm) {
      formData.append('forzar_km', 'true');
    }

    if (extra?.motivoKm) {
      formData.append('motivo_km', extra.motivoKm);
    }

    if (this.archivoSeleccionado) {
      formData.append('soporte', this.archivoSeleccionado);
    }

    return formData;
  }

  private enviarMantenimiento(extra?: {
    confirmarKm?: boolean;
    forzarKm?: boolean;
    motivoKm?: string;
  }): void {

    const editando = !!this.editandoId;

    const peticion = this.editandoId
      ? this.mantenimientoService.actualizar(
          this.editandoId,
          {
            fecha: this.nuevo.fecha,
            km: this.nuevo.km,
            tipo: this.nuevo.tipo,
            proveedor: this.nuevo.proveedor,
            observaciones: this.nuevo.observaciones,
            costo: this.nuevo.costo,
            lugar: this.nuevo.lugar,
            responsable: this.nuevo.responsable
          }
        )
      : this.mantenimientoService.crear(
          this.construirFormData(extra)
        );

    peticion.subscribe({
        next: () => {
          Swal.close();
          this.cerrarModal();
          this.cargarDatos();

          Swal.fire({
            icon: 'success',
            title: editando
              ? 'Mantenimiento actualizado'
              : 'Mantenimiento registrado',
            timer: 1800,
            showConfirmButton: false
          });
        },
        error: (err) => {
          const validacion = err?.error?.validacion_km;

          if (err?.status === 409 && validacion) {
            this.confirmarKilometraje(validacion);
            return;
          }

          Swal.fire({
            icon: 'error',
            title: 'No se pudo registrar',
            text: err?.error?.error || 'Revise los datos e intente nuevamente.'
          });
        }
      });
  }

  private confirmarKilometraje(validacion: any): void {

    const errores: string[] = validacion.errores || [];
    const advertencias: string[] = validacion.advertencias || [];
    const requiereForzar = errores.length > 0;

    const lista = (titulo: string, items: string[], color: string) => {
      if (!items.length) return '';

      return `
        <div style="text-align:left;margin-top:10px;">
          <b style="color:${color};">${titulo}</b>
          <ul style="margin:6px 0 0 18px;padding:0;">
            ${items.map(i => `<li>${i}</li>`).join('')}
          </ul>
        </div>
      `;
    };

    Swal.fire({
      icon: 'warning',
      title: 'Kilometraje sospechoso',
      html: `
        <div style="text-align:left;font-size:14px;">
          <p><b>Km anterior:</b> ${Number(validacion.antes?.km_actual || 0).toLocaleString()}</p>
          <p><b>Km nuevo:</b> ${Number(validacion.despues?.km_actual || 0).toLocaleString()}</p>
          ${lista('Errores', errores, '#dc2626')}
          ${lista('Advertencias', advertencias, '#d97706')}
        </div>
      `,
      input: requiereForzar ? 'text' : undefined,
      inputLabel: requiereForzar
        ? 'Motivo para forzar (obligatorio)'
        : undefined,
      showCancelButton: true,
      confirmButtonText: requiereForzar
        ? 'Forzar y registrar'
        : 'Sí, usar esta lectura',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: requiereForzar ? '#dc2626' : '#2563eb',
      cancelButtonColor: '#64748b',
      reverseButtons: true,
      inputValidator: (value: any) => {
        if (requiereForzar && !value) {
          return 'Escriba el motivo para forzar la lectura';
        }
        return null;
      }
    }).then((resultado) => {
      if (!resultado.isConfirmed) return;

      this.enviarMantenimiento({
        confirmarKm: true,
        forzarKm: requiereForzar,
        motivoKm: resultado.value || ''
      });
    });
  }
}