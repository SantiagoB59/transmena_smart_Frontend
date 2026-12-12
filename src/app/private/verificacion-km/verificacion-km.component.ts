import { Component, OnInit } from '@angular/core';
import { VehiculoService } from 'src/app/services/vehiculo.service';
import { Location } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-verificacion-km',
  templateUrl: './verificacion-km.component.html',
  styleUrls: ['./verificacion-km.component.scss']
})
export class VerificacionKmComponent implements OnInit {

  vehiculos: any[] = [];
  loading = false;
  page = 1;
  pageSize = 10;
  mensaje = '';
  tipoMensaje: 'success' | 'error' | 'warning' = 'success';

  constructor(
    private vehiculoService: VehiculoService,
    private location: Location
  ) { }

  ngOnInit(): void {
    this.cargarVehiculos();
  }

  mostrarMensaje(
    texto: string,
    tipo: 'success' | 'error' | 'warning'
  ) {
    this.mensaje = texto;
    this.tipoMensaje = tipo;

    setTimeout(() => {
      this.mensaje = '';
    }, 5000);
  }

  cargarVehiculos() {
    this.loading = true;
    this.page = 1;

    this.vehiculoService.getVehiculosVerificacionKm()
      .subscribe({
        next: (resp) => {
          this.vehiculos = resp.map(v => ({
            ...v,
            nuevoKm: v.km_actual
          }));
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
  }

  /**
   * Guarda una lectura de kilometraje.
   *
   * 1. Envía la lectura sin confirmar.
   * 2. Si el backend detecta algo sospechoso responde 409.
   * 3. Se muestra el detalle y solo se guarda si el usuario
   *    confirma de forma explícita.
   */
  guardar(v: any, confirmar = false, forzar = false, motivo = '') {

    if (v.nuevoKm === null || v.nuevoKm === undefined || v.nuevoKm === '') {
      this.mostrarMensaje(
        'Debe ingresar el kilometraje del vehículo.',
        'warning'
      );
      return;
    }

    this.vehiculoService
      .actualizarKm(v.placa, Number(v.nuevoKm), {
        confirmar,
        forzar,
        motivo
      })
      .subscribe({
        next: (resp: any) => {
          this.mostrarMensaje(
            `Kilometraje de ${v.placa} actualizado a ${Number(v.nuevoKm).toLocaleString()} km.`,
            'success'
          );

          const propagacion = resp?.despues?.propagacion_asociacion;

          if (propagacion?.requiere_revision) {
            Swal.fire({
              icon: 'warning',
              title: 'Kilometraje del tanque no actualizado',
              html: `
                <p>${propagacion.motivo || 'La diferencia es demasiado grande.'}</p>
                <p style="color:#64748b;font-size:12px;">
                  El kilometraje de la tractomula sí fue guardado. Revise la
                  asociación y sincronice manualmente si corresponde.
                </p>
              `
            });
          } else if (propagacion && propagacion.delta > 0) {
            Swal.fire({
              icon: 'info',
              title: 'Kilometraje propagado',
              html: `
                <p>El avance también se sumó al tanque asociado:</p>
                <p><b>${propagacion.no_automotor_placa}</b></p>
                <p>${Number(propagacion.km_anterior).toLocaleString()} →
                    ${Number(propagacion.km_nuevo).toLocaleString()} km</p>
              `
            });
          }

          this.cargarVehiculos();
        },
        error: (err) => {
          if (err?.status === 409 && err?.error?.validacion) {
            this.confirmarLectura(v, err.error.validacion);
            return;
          }

          this.mostrarMensaje(
            err?.error?.error || 'No fue posible actualizar el kilometraje.',
            'error'
          );
        }
      });
  }

  private confirmarLectura(v: any, validacion: any) {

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

    const antes = validacion.antes || {};
    const despues = validacion.despues || {};

    const html = `
      <div style="text-align:left;font-size:14px;">
        <p>
          <b>Vehículo:</b> ${v.placa}<br>
          <b>Lectura actual:</b> ${Number(antes.km_actual || 0).toLocaleString()} km<br>
          <b>Lectura estimada:</b> ${Number(antes.km_estimado || 0).toLocaleString()} km<br>
          <b>Nueva lectura:</b> ${Number(despues.km_actual || v.nuevoKm).toLocaleString()} km
        </p>
        ${lista('Errores detectados', errores, '#dc2626')}
        ${lista('Advertencias', advertencias, '#d97706')}
        <p style="margin-top:12px;color:#64748b;font-size:12px;">
          El cambio quedará registrado en auditoría con el valor anterior
          y el nuevo.
        </p>
      </div>
    `;

    Swal.fire({
      icon: 'warning',
      title: 'Lectura de kilometraje sospechosa',
      html,
      input: requiereForzar ? 'text' : undefined,
      inputLabel: requiereForzar
        ? 'Motivo para forzar la lectura (obligatorio)'
        : undefined,
      inputPlaceholder: requiereForzar
        ? 'Ej: cambio de odómetro autorizado'
        : undefined,
      showCancelButton: true,
      confirmButtonText: requiereForzar
        ? 'Forzar y guardar'
        : 'Sí, guardar lectura',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: requiereForzar ? '#dc2626' : '#2563eb',
      cancelButtonColor: '#64748b',
      reverseButtons: true,
      focusCancel: true,
      inputValidator: (value: any) => {
        if (requiereForzar && !value) {
          return 'Debe escribir el motivo para forzar la lectura';
        }
        return null;
      }
    }).then((resultado) => {
      if (!resultado.isConfirmed) return;

      this.guardar(
        v,
        true,
        requiereForzar,
        resultado.value || ''
      );
    });
  }

  volver(): void {
    this.location.back();
  }
}
