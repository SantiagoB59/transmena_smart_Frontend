import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';

import { MantenimientoService } from 'src/app/services/mantenimiento.service';
import { environment } from 'src/environment/environment';

@Component({
  selector: 'app-mantenimientos-maquinaria',
  templateUrl: './mantenimientos-maquinaria.component.html',
  styleUrls: ['./mantenimientos-maquinaria.component.scss']
})
export class MantenimientosMaquinariaComponent implements OnInit {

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
  maquinaria_id?: number;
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
  maquinarias: any[] = [];
  planItems: any[] = [];

  busquedaMaquinaria = '';
  busquedaPlan = '';

  maquinariaSeleccionada: any = null;
  planSeleccionado: any = null;

  // =========================
  // ARCHIVO
  // =========================
  archivoSeleccionado: File | null = null;

  // =========================
  // NUEVO
  // =========================
  nuevo: any = {
    maquinaria_id: null,
    maquinaria_plan_item_id: null,

    fecha: '',

    horas: null,

    tipo: 'PR',

    proveedor: '',

    costo: null,

    lugar: '',

    responsable: '',

    observaciones: ''
  };

  constructor(
    private mantenimientoService: MantenimientoService
  ) { }

  // =========================
  // INIT
  // =========================
  ngOnInit(): void {

    this.cargarDatos();

  }

  // =========================
  // CARGAR DATOS
  // =========================
  // =========================
  // CARGAR LISTADO
  // =========================
  cargarDatos(): void {

    this.loading = true;
    this.page = 1;

    this.mantenimientoService.listarMaquinaria({

      maquinaria_id: this.maquinaria_id,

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

    this.maquinaria_id = undefined;

    this.tipo = undefined;

    this.desde = undefined;

    this.hasta = undefined;

    this.cargarDatos();

  }

  // =========================
  // ABRIR MODAL
  // =========================
  abrirModal(): void {

    this.showModal = true;
    this.editandoId = null;

    this.busquedaMaquinaria = '';

    this.busquedaPlan = '';

    this.maquinariaSeleccionada = null;

    this.planSeleccionado = null;

    this.archivoSeleccionado = null;

    this.mantenimientoService.getMaquinarias().subscribe({

      next: (res: any) => {

        this.maquinarias = res || [];

      },

      error: (err) => {

        console.error(err);

      }

    });

  }

  abrirModalEditar(m: any): void {

    this.showModal = true;
    this.editandoId = m.id;
    this.archivoSeleccionado = null;

    this.maquinariaSeleccionada = m.maquinaria || null;
    this.busquedaMaquinaria = m.maquinaria?.codigo || '';

    this.planSeleccionado = {
      plan_item: m.plan_item || null,
      maquinaria_plan_item_id: m.maquinaria_plan_item_id,
    };

    this.busquedaPlan = m.plan_item?.nombre || '';

    this.nuevo = {
      maquinaria_id: m.maquinaria_id,
      maquinaria_plan_item_id: m.maquinaria_plan_item_id,
      fecha: (m.fecha || '').toString().slice(0, 10),
      horas: m.horas,
      tipo: m.tipo || 'PR',
      proveedor: m.proveedor || '',
      costo: m.costo,
      lugar: m.lugar || '',
      responsable: m.responsable || '',
      observaciones: m.observaciones || ''
    };

    if (m.maquinaria_id) {
      this.mantenimientoService
        .getPlanPorMaquinaria(m.maquinaria_id)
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
        <b>${m.maquinaria?.codigo || m.maquinaria_id}</b>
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

      this.mantenimientoService.eliminarMaquinaria(m.id).subscribe({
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

  // =========================
  // CERRAR MODAL
  // =========================
  cerrarModal(): void {

    this.showModal = false;
    this.editandoId = null;

    this.archivoSeleccionado = null;

    this.planItems = [];

    this.maquinariaSeleccionada = null;

    this.planSeleccionado = null;

    this.busquedaMaquinaria = '';

    this.busquedaPlan = '';

    this.nuevo = {

      maquinaria_id: null,

      maquinaria_plan_item_id: null,

      fecha: '',

      horas: null,

      tipo: 'PR',

      proveedor: '',

      costo: null,

      lugar: '',

      responsable: '',

      observaciones: ''

    };

  }

  // =========================
  // BADGES
  // =========================
  getTipoClass(tipo: string): string {

    switch (tipo) {

      case 'PR':
        return 'badge-operativo';

      case 'CR':
        return 'badge-inactivo';

      case 'I':
        return 'badge-info';

      case 'C':
        return 'badge-taller';

      default:
        return 'badge-default';

    }

  }

  getTipoTexto(tipo: string): string {

    switch (tipo) {

      case 'PR':
        return 'Preventivo';

      case 'CR':
        return 'Correctivo';

      case 'I':
        return 'Inspección';

      case 'C':
        return 'Cambio';

      default:
        return tipo;

    }

  }


  // =========================
  // FILTRAR MAQUINARIAS
  // =========================
  get maquinariasFiltradas(): any[] {

    return this.maquinarias.filter(m =>

      (m.codigo || '')
        .toLowerCase()
        .includes(this.busquedaMaquinaria.toLowerCase())

    );

  }

  // =========================
  // FILTRAR PLAN
  // =========================
  get planFiltrados(): any[] {

    return this.planItems.filter(p =>

      (
        p.plan_item?.nombre ||
        p.plan_item?.descripcion ||
        ''
      )
        .toLowerCase()
        .includes(this.busquedaPlan.toLowerCase())

    );

  }
  // =========================
  // SELECCIONAR MAQUINARIA
  // =========================
  seleccionarMaquinaria(m: any): void {

    this.maquinariaSeleccionada = m;

    this.nuevo.maquinaria_id = m.id;

    this.nuevo.horas = m.horometro_actual;

    this.busquedaMaquinaria = m.codigo;

    this.mantenimientoService
      .getPlanPorMaquinaria(m.id)
      .subscribe({

        next: (res) => {

          this.planItems = res || [];

        },

        error: (err) => {

          console.error(err);

        }

      });

  }

  // =========================
  // LIMPIAR MAQUINARIA
  // =========================
  limpiarMaquinaria(): void {

    this.maquinariaSeleccionada = null;

    this.planItems = [];

    this.busquedaMaquinaria = '';

    this.nuevo.maquinaria_id = null;

    this.nuevo.maquinaria_plan_item_id = null;

  }

  // =========================
  // SELECCIONAR PLAN
  // =========================
seleccionarPlan(p: any): void {

  this.planSeleccionado = p;

  this.nuevo.maquinaria_plan_item_id =
    p.maquinaria_plan_item_id;

  const tipo =
    p.plan_item?.tipo_mantenimiento;

  switch (tipo) {

    case 'PREVENTIVO':
      this.nuevo.tipo = 'PR';
      break;

    case 'CORRECTIVO':
      this.nuevo.tipo = 'CR';
      break;

    case 'INSPECCION':
      this.nuevo.tipo = 'I';
      break;

    case 'CAMBIO':
      this.nuevo.tipo = 'C';
      break;

    default:
      this.nuevo.tipo = 'PR';

  }

}


  // =========================
  // LIMPIAR PLAN
  // =========================
  limpiarPlan(): void {

    this.planSeleccionado = null;

    this.nuevo.maquinaria_plan_item_id = null;

    this.busquedaPlan = '';

  }
  // =========================
  // ARCHIVO
  // =========================
  onFileSelected(event: any): void {

    const file = event.target.files[0];

    if (file) {

      this.archivoSeleccionado = file;

    }

  }

  // =========================
  // GUARDAR
  // =========================
  guardar(): void {

    if (!this.nuevo.maquinaria_id) {
      Swal.fire('Falta la maquinaria', 'Seleccione una maquinaria.', 'warning');
      return;
    }

    if (!this.nuevo.maquinaria_plan_item_id) {
      Swal.fire('Falta el mantenimiento', 'Seleccione un mantenimiento.', 'warning');
      return;
    }

    if (!this.nuevo.fecha) {
      Swal.fire('Falta la fecha', 'Seleccione la fecha.', 'warning');
      return;
    }

    if (!this.nuevo.horas) {
      Swal.fire('Faltan las horas', 'Ingrese las horas.', 'warning');
      return;
    }

    Swal.fire({
      icon: 'question',
      title: this.editandoId
        ? 'Actualizar mantenimiento'
        : 'Registrar mantenimiento',
      html: `
        <div style="text-align:left;font-size:14px;">
          <p><b>Maquinaria:</b> ${this.maquinariaSeleccionada?.codigo || ''}</p>
          <p><b>Plan:</b> ${this.planSeleccionado?.plan_item?.nombre || ''}</p>
          <p><b>Fecha:</b> ${this.nuevo.fecha}</p>
          <p><b>Horas:</b> ${this.nuevo.horas}</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: this.editandoId ? 'Sí, actualizar' : 'Sí, registrar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#64748b',
      reverseButtons: true
    }).then((resultado) => {
      if (!resultado.isConfirmed) return;

      this.enviar();
    });
  }

  private enviar(): void {

    const editando = !!this.editandoId;

    const peticion = this.editandoId
      ? this.mantenimientoService.actualizarMaquinaria(
          this.editandoId,
          {
            fecha: this.nuevo.fecha,
            horas: this.nuevo.horas,
            tipo: this.nuevo.tipo,
            proveedor: this.nuevo.proveedor,
            costo: this.nuevo.costo,
            lugar: this.nuevo.lugar,
            responsable: this.nuevo.responsable,
            observaciones: this.nuevo.observaciones
          }
        )
      : this.mantenimientoService.crearMaquinaria(this.construirFormData());

    peticion.subscribe({
      next: () => {
        this.cerrarModal();
        this.cargarDatos();

        Swal.fire({
          icon: 'success',
          title: editando
            ? 'Mantenimiento actualizado'
            : 'Mantenimiento registrado',
          timer: 1700,
          showConfirmButton: false
        });
      },
      error: (err) => {
        Swal.fire(
          'Error',
          err?.error?.error || 'No se pudo guardar el mantenimiento',
          'error'
        );
      }
    });
  }

  private construirFormData(): FormData {

    const formData = new FormData();

    Object.keys(this.nuevo).forEach(key => {
      formData.append(
        key,
        this.nuevo[key] ?? ''
      );
    });

    if (this.archivoSeleccionado) {
      formData.append('soporte', this.archivoSeleccionado);
    }

    return formData;
  }
}
