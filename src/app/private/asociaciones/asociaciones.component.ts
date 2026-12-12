import { Component, OnInit } from '@angular/core';
import Swal from 'sweetalert2';

import { AsociacionService } from 'src/app/services/asociacion.service';

@Component({
  selector: 'app-asociaciones',
  templateUrl: './asociaciones.component.html',
  styleUrls: ['./asociaciones.component.scss']
})
export class AsociacionesComponent implements OnInit {

  loading = false;

  opciones: any = {
    cabezotes: [],
    no_automotores: [],
    asociaciones_activas: []
  };

  asociaciones: any[] = [];

  page = 1;
  pageSize = 10;

  form: any = {
    cabezote_id: null,
    no_automotor_id: null,
    km_cabezote_inicial: null,
    lugar: '',
    observaciones: ''
  };

  constructor(private service: AsociacionService) { }

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.loading = true;

    this.service.getOpciones().subscribe({
      next: (resp) => {
        this.opciones = resp;

        const activo = this.opciones.cabezotes.find(
          (c: any) => c.id === this.form.cabezote_id
        );

        if (activo) {
          this.form.km_cabezote_inicial = activo.km_actual;
        }

        this.service.listar().subscribe({
          next: (asociaciones) => {
            this.asociaciones = asociaciones || [];
            this.loading = false;
          },
          error: () => { this.loading = false; }
        });
      },
      error: () => { this.loading = false; }
    });
  }

  onCabezoteChange(): void {
    const cabezote = this.opciones.cabezotes.find(
      (c: any) => c.id === Number(this.form.cabezote_id)
    );

    this.form.km_cabezote_inicial = cabezote
      ? cabezote.km_actual
      : null;
  }

  get tanqueSeleccionado(): any {
    return this.opciones.no_automotores.find(
      (t: any) => t.id === Number(this.form.no_automotor_id)
    );
  }

  get cabezoteSeleccionado(): any {
    return this.opciones.cabezotes.find(
      (t: any) => t.id === Number(this.form.cabezote_id)
    );
  }

  get asociacionesActivas(): any[] {
    return this.asociaciones.filter(a => a.activo);
  }

  crear(): void {
    if (!this.form.cabezote_id || !this.form.no_automotor_id) {
      Swal.fire({
        icon: 'warning',
        title: 'Datos incompletos',
        text: 'Seleccione la tractomula y el tanque.'
      });
      return;
    }

    if (Number(this.form.cabezote_id) === Number(this.form.no_automotor_id)) {
      Swal.fire({
        icon: 'warning',
        title: 'Datos inválidos',
        text: 'La tractomula y el tanque deben ser diferentes.'
      });
      return;
    }

    const cabezote = this.cabezoteSeleccionado;
    const tanque = this.tanqueSeleccionado;

    Swal.fire({
      icon: 'question',
      title: 'Confirmar asociación',
      html: `
        <div style="text-align:left;font-size:14px;">
          <p><b>Tractomula:</b> ${cabezote?.placa || ''}</p>
          <p><b>Tanque:</b> ${tanque?.placa || ''}</p>
          <p><b>Lectura inicial tractomula:</b>
             ${Number(this.form.km_cabezote_inicial || 0).toLocaleString()} km</p>
          <p><b>Kilometraje actual del tanque:</b>
             ${Number(tanque?.km_actual || 0).toLocaleString()} km</p>
          <p style="color:#64748b;font-size:12px;margin-top:10px;">
            Desde este momento el avance de la tractomula se sumará
            automáticamente al tanque. Si alguno tenía una asociación
            activa, se cerrará.
          </p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Sí, asociar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#64748b',
      reverseButtons: true
    }).then((resultado) => {
      if (!resultado.isConfirmed) return;

      this.service.crear({
        ...this.form,
        cabezote_id: Number(this.form.cabezote_id),
        no_automotor_id: Number(this.form.no_automotor_id),
        km_cabezote_inicial: Number(this.form.km_cabezote_inicial || 0)
      }).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Asociación creada',
            text: 'La tractomula quedó asociada al tanque.'
          });

          this.form = {
            cabezote_id: null,
            no_automotor_id: null,
            km_cabezote_inicial: null,
            lugar: '',
            observaciones: ''
          };

          this.page = 1;
          this.cargarDatos();
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'No se pudo asociar',
            text: err?.error?.error || 'Revise los datos e intente nuevamente.'
          });
        }
      });
    });
  }

  desasociar(asociacion: any): void {
    Swal.fire({
      icon: 'warning',
      title: 'Desasociar tractomula y tanque',
      html: `
        <p>${asociacion.cabezote_placa} dejará de sumar kilometraje a
        ${asociacion.no_automotor_placa}.</p>
        <p style="color:#64748b;font-size:12px;">
          El historial y el kilometraje ya acumulado se conservan.
        </p>
      `,
      input: 'number',
      inputLabel: 'Lectura final de la tractomula (opcional)',
      inputPlaceholder: String(asociacion.cabezote_km_actual || ''),
      showCancelButton: true,
      confirmButtonText: 'Sí, desasociar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      reverseButtons: true
    }).then((resultado) => {
      if (!resultado.isConfirmed) return;

      const lectura = resultado.value
        ? Number(resultado.value)
        : null;

      this.service.desasociar(asociacion.id, lectura).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Desasociado',
            text: 'La asociación se cerró correctamente.'
          });
          this.cargarDatos();
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'No se pudo desasociar',
            text: err?.error?.error || 'Intente nuevamente.'
          });
        }
      });
    });
  }

  sincronizar(asociacion: any): void {
    Swal.fire({
      icon: 'question',
      title: 'Sincronizar kilometraje',
      html: `
        <p>Se trasladará el avance de
        <b>${asociacion.cabezote_placa}</b> al tanque
        <b>${asociacion.no_automotor_placa}</b>.</p>
      `,
      input: 'number',
      inputLabel: 'Lectura actual de la tractomula (estimado GPS)',
      inputValue: String(
        asociacion.cabezote_km_estimado
        ?? asociacion.cabezote_km_actual
        ?? ''
      ),
      showCancelButton: true,
      confirmButtonText: 'Sincronizar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#2563eb',
      cancelButtonColor: '#64748b',
      reverseButtons: true
    }).then((resultado) => {
      if (!resultado.isConfirmed) return;

      this.service.sincronizar(
        asociacion.cabezote_id,
        Number(resultado.value)
      ).subscribe({
        next: (resp: any) => {
          Swal.fire({
            icon: resp?.requiere_revision ? 'warning' : 'success',
            title: resp?.requiere_revision
              ? 'Requiere revisión'
              : 'Kilometraje sincronizado',
            html: resp?.motivo
              ? `<p>${resp.motivo}</p>`
              : `<p>Diferencia aplicada:
                 <b>${Number(resp?.delta || 0).toLocaleString()} km</b></p>
                 <p>Tanque: ${Number(resp?.km_anterior || 0).toLocaleString()}
                 → ${Number(resp?.km_nuevo || 0).toLocaleString()} km</p>`
          });
          this.cargarDatos();
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            title: 'No se pudo sincronizar',
            text: err?.error?.error || 'Intente nuevamente.'
          });
        }
      });
    });
  }
}
