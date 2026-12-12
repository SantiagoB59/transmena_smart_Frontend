import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import Swal from 'sweetalert2';

import { MantenimientoPlanService } from '../../services/mantenimiento-plan.service';
import { VehiculoService } from '../../services/vehiculo.service';
import { MaquinariaService } from '../../services/maquinaria.service';

interface PlanVehiculo {

  id: number;

  vehiculo_id?: number;

  maquinaria_id?: number;

  plan_item: any;

  sistema: string;

  nombre: string;

  descripcion: string;

  tipo_mantenimiento: string;

  tipo_control: 'KM' | 'DIAS' | 'HORAS';

  frecuencia_valor: number;

  alerta_valor: number;

  ultimo_km?: number;

  ultima_horas?: number;

  ultima_fecha?: string;

  km_total?: number;

  programado: any;

  restante: number;

  estado: string;
  horometro_actual?: number;

  tiene_articulos?: boolean;

  inventario?: any[];
}

@Component({
  selector: 'app-mantenimiento-plan',
  templateUrl: './mantenimiento-plan.component.html',
  styleUrls: ['./mantenimiento-plan.component.scss']
})
export class MantenimientoPlanComponent implements OnInit {

  // =========================
  // ROUTE PARAMS
  // =========================
  tipo!: 'vehiculo' | 'maquinaria';

  entityId!: number;

  // =========================
  // DATA
  // =========================
  vehiculo: any = null;

  maquinaria: any = null;

  planes: PlanVehiculo[] = [];
  page = 1;
  pageSize = 10;

  planItems: any[] = [];

  // =========================
  // MODAL
  // =========================
  showModal = false;
  editandoPlanId = 0;

  // =========================
  // FORM
  // =========================
  plan_item_id = 0;

  tipo_control: 'KM' | 'DIAS' | 'HORAS' = 'KM';

  frecuencia_valor = 0;

  alerta_valor = 0;

  notas = '';

  // Correctivo = arreglo de una sola vez
  esCorrectivo = false;

  km_realizado = 0;

  // =========================
  // INVENTARIO DE ARTÍCULOS
  // =========================
  showInventarioModal = false;

  inventarioLoading = false;

  inventarioError = '';

  inventario: any = null;

  planInventarioSeleccionado: PlanVehiculo | null = null;

  // =========================
  // LOTE
  // =========================
  showLoteModal = false;

  savingLote = false;

  loteError = '';

  loteEditando: any = null;

  loteArticulo: any = null;

  loteCantidad = 1;

  loteFecha = '';

  constructor(
    private service: MantenimientoPlanService,
    private vehiculoService: VehiculoService,
    private maquinariaService: MaquinariaService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {

    // =========================
    // PARAMS
    // =========================
    this.tipo = this.route.snapshot.paramMap.get(
      'tipo'
    ) as 'vehiculo' | 'maquinaria';

    this.entityId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    // =========================
    // VALIDAR
    // =========================
    if (!this.entityId || !this.tipo) {

      this.router.navigate(['/dashboard/flota']);

      return;
    }

    // =========================
    // VEHÍCULO
    // =========================
    if (this.tipo === 'vehiculo') {

      this.cargarVehiculo();

      this.cargarPlanesVehiculo();
    }

    // =========================
    // MAQUINARIA
    // =========================
    if (this.tipo === 'maquinaria') {

      this.cargarMaquinaria();

      this.cargarPlanesMaquinaria();
    }

    // =========================
    // CATÁLOGO PLAN ITEMS
    // =========================
    this.cargarPlanItems();
  }

  // =====================================
  // VEHÍCULO
  // =====================================
  cargarVehiculo(): void {

    this.vehiculoService
      .obtenerPorId(this.entityId)
      .subscribe({

        next: (res) => {
          this.vehiculo = res;
        },

        error: (err) => {
          console.error(err);
        }
      });
  }

  // =====================================
  // MAQUINARIA
  // =====================================
  cargarMaquinaria(): void {

  this.maquinariaService
    .getById(this.entityId)
    .subscribe({

      next: (res) => {

        console.log("MAQUINARIA:", res);

        this.maquinaria = res;

      },

      error: (err) => {
        console.error(err);
      }
    });
}

  // =====================================
  // PLANES VEHÍCULO
  // =====================================
  cargarPlanesVehiculo(): void {

    this.service
      .getPlanVehiculo(this.entityId)
      .subscribe({

        next: (res) => {
          this.planes = res;
          this.page = 1;
        },

        error: (err) => {
          console.error(err);
        }
      });
  }

  // =====================================
  // PLANES MAQUINARIA
  // =====================================
  cargarPlanesMaquinaria(): void {

    this.service
      .getPlanMaquinaria(this.entityId)
      .subscribe({

        next: (res) => {
          this.planes = res;
          this.page = 1;
        },

        error: (err) => {
          console.error(err);
        }
      });
  }

  // =====================================
  // PLAN ITEMS
  // =====================================
  cargarPlanItems(): void {

    this.service.getPlanItems()
      .subscribe({

        next: (res) => {
          this.planItems = res;
        },

        error: (err) => {
          console.error(err);
        }
      });
  }

  // =====================================
  // MODAL
  // =====================================
  abrirModal(): void {

    if (this.tipo === 'vehiculo' && this.vehiculoBloqueado()) {
      Swal.fire(
        'Vehículo bloqueado',
        'El vehículo está inactivo o congelado: no se pueden crear planes ni alertas.',
        'warning'
      );
      return;
    }

    if (
      this.tipo === 'maquinaria'
      && this.maquinaria
      && this.maquinaria.sistema_activo === false
    ) {
      Swal.fire(
        'Maquinaria congelada',
        'Reactívela antes de crear planes de mantenimiento.',
        'warning'
      );
      return;
    }

    this.resetForm();
    this.editandoPlanId = 0;
    this.showModal = true;
  }

  abrirModalEditarPlan(p: any): void {

    this.editandoPlanId = p.id;
    this.showModal = true;

    this.plan_item_id = p.plan_item_id || p.plan_item?.id || 0;

    this.tipo_control = (
      p.tipo_control || (this.tipo === 'maquinaria' ? 'HORAS' : 'KM')
    ) as any;

    this.frecuencia_valor = Number(
      p.frecuencia_horas ?? p.frecuencia_valor ?? 0
    );

    this.alerta_valor = Number(
      p.alerta_horas ?? p.alerta_valor ?? 0
    );

    this.km_realizado = Number(
      p.ultima_horas ?? p.ultimo_km ?? 0
    );

    this.esCorrectivo = false;
    this.notas = '';
  }

  eliminarPlan(p: any): void {

    Swal.fire({
      icon: 'warning',
      title: 'Retirar plan',
      html: `
        <p>Se retirará el plan
        <b>${p.nombre || p.plan_item?.nombre || ''}</b>
        de ${this.tipo === 'vehiculo' ? 'este vehículo' : 'esta maquinaria'}.</p>
        <p style="color:#64748b;font-size:12px;">
          El historial de mantenimientos se conserva.
        </p>
      `,
      showCancelButton: true,
      confirmButtonText: 'Sí, retirar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      reverseButtons: true
    }).then((resultado) => {
      if (!resultado.isConfirmed) return;

      const peticion = this.tipo === 'vehiculo'
        ? this.service.eliminarPlanVehiculo(p.id)
        : this.service.eliminarPlanMaquinaria(p.id);

      peticion.subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Plan retirado',
            timer: 1600,
            showConfirmButton: false
          });

          this.tipo === 'vehiculo'
            ? this.cargarPlanesVehiculo()
            : this.cargarPlanesMaquinaria();
        },
        error: (err) => {
          Swal.fire(
            'Error',
            err?.error?.error || 'No se pudo retirar el plan',
            'error'
          );
        }
      });
    });
  }

  // =====================================
  // VEHÍCULO BLOQUEADO
  // =====================================
  vehiculoBloqueado(): boolean {
    if (!this.vehiculo) {
      return false;
    }
    return (
      (this.vehiculo.estado || '').toString().toUpperCase() === 'INACTIVO'
      || this.vehiculo.activo === false
      || this.vehiculo.sistema_activo === false
    );
  }

  cerrarModal(): void {

    this.showModal = false;
    this.editandoPlanId = 0;

    this.resetForm();
  }

  // =====================================
  // RESET FORM
  // =====================================
  resetForm(): void {

    this.plan_item_id = 0;

    this.tipo_control = 'KM';

    this.frecuencia_valor = 0;

    this.alerta_valor = 0;

    this.esCorrectivo = false;

    this.km_realizado = 0;

    this.notas = '';
  }

  // =====================================
  // CAMBIO PLAN ITEM
  // =====================================
  onPlanItemChange(): void {

    const plan = this.planItems.find(
      p => p.id == this.plan_item_id
    );

    if (!plan) {
      return;
    }

    // En vehículo, el correctivo no se programa: se registra una sola vez.
    this.esCorrectivo =
      this.tipo === 'vehiculo'
      && this.esTipoCorrectivo(plan.tipo_mantenimiento);

    if (this.esCorrectivo) {

      this.tipo_control = 'KM';
      this.frecuencia_valor = 0;
      this.alerta_valor = 0;
      this.km_realizado =
        (this.vehiculo && this.vehiculo.km_actual) || 0;
      return;
    }

    this.tipo_control =
      plan.tipo_control || 'KM';

    this.frecuencia_valor =
      plan.frecuencia_valor || 0;

    this.alerta_valor =
      plan.alerta_valor || 0;
  }

  // =====================================
  // CORRECTIVO
  // =====================================
  esTipoCorrectivo(valor: any): boolean {
    const tipo = (valor || '').toString().trim().toUpperCase();
    return ['CORRECTIVO', 'COR', 'CO'].includes(tipo);
  }

  // =====================================
  // GUARDAR EDICIÓN DE PLAN EXISTENTE
  // =====================================
  private guardarEdicionPlan(): void {

    if (this.tipo === 'vehiculo') {

      if (
        this.tipo_control !== 'DIAS'
        && (!this.frecuencia_valor || this.frecuencia_valor <= 0)
      ) {
        Swal.fire(
          'Falta la frecuencia',
          'Ingrese una frecuencia mayor a cero.',
          'warning'
        );
        return;
      }

      this.service.actualizarPlanVehiculo(
        this.editandoPlanId,
        {
          tipo_control: this.tipo_control,
          frecuencia_valor: this.frecuencia_valor,
          alerta_valor: this.alerta_valor,
          ...(this.km_realizado > 0
            ? { ultimo_km: this.km_realizado }
            : {})
        }
      ).subscribe({
        next: () => {
          this.cerrarModal();
          this.cargarPlanesVehiculo();
          Swal.fire({
            icon: 'success',
            title: 'Plan actualizado',
            timer: 1600,
            showConfirmButton: false
          });
        },
        error: (err) => {
          Swal.fire(
            'Error',
            err?.error?.error || 'No se pudo actualizar el plan',
            'error'
          );
        }
      });

      return;
    }

    if (!this.frecuencia_valor || this.frecuencia_valor <= 0) {
      Swal.fire(
        'Falta la frecuencia',
        'Ingrese una frecuencia de horas mayor a cero.',
        'warning'
      );
      return;
    }

    this.service.actualizarPlanMaquinaria(
      this.editandoPlanId,
      {
        frecuencia_horas: this.frecuencia_valor,
        alerta_horas: this.alerta_valor,
        ...(this.km_realizado > 0
          ? { ultima_horas: this.km_realizado }
          : {})
      }
    ).subscribe({
      next: () => {
        this.cerrarModal();
        this.cargarPlanesMaquinaria();
        Swal.fire({
          icon: 'success',
          title: 'Plan actualizado',
          timer: 1600,
          showConfirmButton: false
        });
      },
      error: (err) => {
        Swal.fire(
          'Error',
          err?.error?.error || 'No se pudo actualizar el plan',
          'error'
        );
      }
    });
  }

  // =====================================
  // GUARDAR
  // =====================================
  guardar(): void {

    if (this.editandoPlanId) {
      this.guardarEdicionPlan();
      return;
    }

    if (this.tipo === 'vehiculo' && this.vehiculoBloqueado()) {
      Swal.fire(
        'Vehículo bloqueado',
        'El vehículo está inactivo o congelado: no se pueden crear planes ni alertas.',
        'warning'
      );
      return;
    }

    if (
      this.tipo === 'maquinaria'
      && this.maquinaria
      && this.maquinaria.sistema_activo === false
    ) {
      Swal.fire(
        'Maquinaria congelada',
        'Reactívela antes de crear planes de mantenimiento.',
        'warning'
      );
      return;
    }

    // =========================
    // VEHÍCULO
    // =========================
    if (this.tipo === 'vehiculo') {

      if (this.esCorrectivo) {

        if (!this.plan_item_id) {
          alert('Seleccione el correctivo');
          return;
        }

        if (!this.km_realizado) {
          Swal.fire(
            'Falta el kilometraje',
            'Ingrese el kilometraje cuando se realizó el correctivo.',
            'warning'
          );
          return;
        }

        Swal.fire({
          icon: 'question',
          title: 'Registrar correctivo',
          html: `
            <div style="text-align:left;font-size:14px;">
              <p><b>Correctivo:</b> ${this.planItems.find(p => p.id == this.plan_item_id)?.nombre || ''}</p>
              <p><b>Kilometraje:</b> ${Number(this.km_realizado).toLocaleString()} km</p>
              <p style="color:#64748b;font-size:12px;margin-top:10px;">
                Se registrará una sola vez. No recalibra el odómetro ni
                vuelve a pedirse en los siguientes ciclos.
              </p>
            </div>
          `,
          showCancelButton: true,
          confirmButtonText: 'Sí, registrar',
          cancelButtonText: 'Cancelar',
          confirmButtonColor: '#2563eb',
          cancelButtonColor: '#64748b',
          reverseButtons: true
        }).then((confirmacion) => {

          if (!confirmacion.isConfirmed) return;

          this.service
            .registrarCorrectivoVehiculo(this.entityId, {
              plan_item_id: this.plan_item_id,
              km_realizado: this.km_realizado,
              fecha_realizado: new Date().toISOString().slice(0, 10),
              observaciones: this.notas
            })
            .subscribe({

              next: () => {

                this.cerrarModal();

                Swal.fire({
                  icon: 'success',
                  title: 'Correctivo registrado',
                  timer: 1800,
                  showConfirmButton: false
                });

                this.cargarPlanesVehiculo();
              },

              error: (err) => {
                Swal.fire(
                  'No se pudo registrar',
                  err?.error?.error || 'Intente nuevamente.',
                  'error'
                );
              }
            });

        });

        return;
      }

      const data = {

        plan_item_id: this.plan_item_id,

        tipo_control: this.tipo_control,

        frecuencia_valor: this.frecuencia_valor,

        alerta_valor: this.alerta_valor
      };

      this.service
        .crearPlan(this.entityId, data)
        .subscribe({

          next: () => {

            this.cerrarModal();

            this.cargarPlanesVehiculo();
          },

          error: (err) => {
            console.error(err);
          }
        });
    }

    // =========================
    // MAQUINARIA
    // =========================
    if (this.tipo === 'maquinaria') {

      const data = {

        plan_item_id: this.plan_item_id,

        frecuencia_horas: this.frecuencia_valor,

        alerta_horas: this.alerta_valor
      };

      this.service
        .crearPlanMaquinaria(this.entityId, data)
        .subscribe({

          next: () => {

            this.cerrarModal();

            this.cargarPlanesMaquinaria();
          },

          error: (err) => {
            console.error(err);
          }
        });
    }
  }

  // =====================================
  // COMPLETAR
  // =====================================
  completar(id: number): void {

    // =========================
    // VEHÍCULO
    // =========================
    if (this.tipo === 'vehiculo') {

      this.service
        .completarPlan(id)
        .subscribe({

          next: () => {
            this.cargarPlanesVehiculo();
          },

          error: (err) => {
            console.error(err);
          }
        });
    }

    // =========================
    // MAQUINARIA
    // =========================
    if (this.tipo === 'maquinaria') {

      this.service
        .completarPlanMaquinaria(id)
        .subscribe({

          next: () => {
            this.cargarPlanesMaquinaria();
          },

          error: (err) => {
            console.error(err);
          }
        });
    }
  }

  // =====================================
  // INVENTARIO DE ARTÍCULOS
  // =====================================
  puedeAdministrarArticulos(plan: PlanVehiculo): boolean {

    if (this.tipo !== 'vehiculo') {
      return false;
    }

    return !!(
      plan?.tiene_articulos ||
      plan?.plan_item?.articulos?.length
    );
  }

  abrirInventario(plan: PlanVehiculo): void {

    this.planInventarioSeleccionado = plan;

    this.inventario = null;

    this.inventarioError = '';

    this.showInventarioModal = true;

    this.cargarInventario();
  }

  cerrarInventario(): void {

    this.showInventarioModal = false;

    this.planInventarioSeleccionado = null;

    this.inventario = null;

    this.inventarioError = '';

    this.cerrarLoteModal();
  }

  cargarInventario(): void {

    if (!this.planInventarioSeleccionado) {
      return;
    }

    this.inventarioLoading = true;

    this.service
      .getInventarioPlan(
        this.entityId,
        this.planInventarioSeleccionado.id
      )
      .subscribe({

        next: (res) => {

          this.inventario = res;

          this.inventarioLoading = false;
        },

        error: (err) => {

          console.error(err);

          this.inventarioError =
            err?.error?.error ||
            'No fue posible cargar el inventario del vehículo.';

          this.inventarioLoading = false;
        }
      });
  }

  // =====================================
  // LOTES
  // =====================================
  abrirNuevoLote(articulo: any): void {

    this.loteEditando = null;

    this.loteArticulo = articulo;

    this.loteCantidad =
      articulo?.cantidad_minima || 1;

    this.loteFecha = '';

    this.loteError = '';

    this.showLoteModal = true;
  }

  abrirEditarLote(articulo: any, lote: any): void {

    this.loteEditando = lote;

    this.loteArticulo = articulo;

    this.loteCantidad = lote.cantidad;

    this.loteFecha = lote.fecha_vencimiento || '';

    this.loteError = '';

    this.showLoteModal = true;
  }

  cerrarLoteModal(): void {

    this.showLoteModal = false;

    this.loteEditando = null;

    this.loteArticulo = null;

    this.loteError = '';

    this.savingLote = false;
  }

  guardarLote(): void {

    if (!this.planInventarioSeleccionado || !this.loteArticulo) {
      return;
    }

    const cantidad = Number(this.loteCantidad);

    if (!Number.isInteger(cantidad) || cantidad < 1) {

      this.loteError =
        'La cantidad debe ser un entero mayor que cero.';

      return;
    }

    this.savingLote = true;

    this.loteError = '';

    const data = {
      cantidad,
      fecha_vencimiento: this.loteFecha || null
    };

    const peticion = this.loteEditando
      ? this.service.actualizarLote(
          this.entityId,
          this.planInventarioSeleccionado.id,
          this.loteEditando.id,
          data
        )
      : this.service.agregarLote(
          this.entityId,
          this.planInventarioSeleccionado.id,
          this.loteArticulo.plan_item_detalle_id,
          data
        );

    peticion.subscribe({

      next: () => {

        this.savingLote = false;

        this.cerrarLoteModal();

        this.cargarInventario();
      },

      error: (err) => {

        console.error(err);

        this.loteError =
          err?.error?.error ||
          'No fue posible guardar el lote.';

        this.savingLote = false;
      }
    });
  }

  eliminarLote(articulo: any, lote: any): void {

    if (!this.planInventarioSeleccionado) {
      return;
    }

    const confirmar = confirm(
      `¿Eliminar el lote de "${articulo.nombre}" con cantidad ${lote.cantidad}?`
    );

    if (!confirmar) {
      return;
    }

    this.service
      .eliminarLote(
        this.entityId,
        this.planInventarioSeleccionado.id,
        lote.id
      )
      .subscribe({

        next: () => {
          this.cargarInventario();
        },

        error: (err) => {

          console.error(err);

          this.inventarioError =
            err?.error?.error ||
            'No fue posible eliminar el lote.';
        }
      });
  }

  // =====================================
  // ESTADOS DE ARTÍCULOS
  // =====================================
  estadoArticuloClass(estado: string): string {

    switch (estado) {

      case 'VIGENTE':
        return 'estado-articulo vigente';

      case 'PROXIMO':
        return 'estado-articulo proximo';

      case 'VENCIDO':
        return 'estado-articulo vencido';

      case 'SIN_FECHA':
        return 'estado-articulo sin-fecha';

      default:
        return 'estado-articulo sin-registro';
    }
  }

  estadoArticuloLabel(estado: string): string {

    switch (estado) {

      case 'VIGENTE':
        return 'Vigente';

      case 'PROXIMO':
        return 'Próximo a vencer';

      case 'VENCIDO':
        return 'Vencido';

      case 'SIN_FECHA':
        return 'Sin vencimiento';

      case 'SIN_REGISTRO':
        return 'Sin registrar';

      default:
        return estado || 'Sin estado';
    }
  }

  formatearFecha(fecha: string | null): string {

    if (!fecha) {
      return 'Sin vencimiento';
    }

    const partes = fecha.split('-');

    if (partes.length !== 3) {
      return fecha;
    }

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  // =====================================
  // BADGES
  // =====================================
  estadoClass(estado: string): string {

    switch (estado) {

      case 'ACTIVO':
        return 'badge-operativo';

      case 'PENDIENTE':
        return 'badge-taller';

      case 'VENCIDO':
        return 'badge-inactivo';

      default:
        return 'badge-default';
    }
  }

  // =====================================
  // VOLVER
  // =====================================
  volver(): void {

    this.router.navigate(['/dashboard/flota']);
  }
}