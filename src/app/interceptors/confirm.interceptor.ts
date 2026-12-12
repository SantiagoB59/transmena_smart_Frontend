import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { EMPTY, Observable, from } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import Swal, { SweetAlertResult } from 'sweetalert2';

/**
 * Confirmación global antes de cualquier cambio.
 *
 * Intercepta POST / PUT / PATCH / DELETE y muestra un resumen claro
 * de la acción. Las pantallas con confirmaciones propias envían el
 * header X-Skip-Confirm.
 */
@Injectable()
export class ConfirmInterceptor implements HttpInterceptor {

  private readonly metodos = ['POST', 'PUT', 'PATCH', 'DELETE'];

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {

    if (!this.debeConfirmar(req)) {
      return next.handle(req);
    }

    const detalle = this.detalle(req);

    return from(this.abrirConfirmacion(detalle)).pipe(
      switchMap((resultado) => {
        if (!resultado.isConfirmed) {
          Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'info',
            title: 'Operación cancelada',
            timer: 1500,
            showConfirmButton: false,
          });

          return EMPTY;
        }

        return next.handle(req);
      })
    );
  }

  /**
   * Cierra cualquier modal de carga que haya quedado abierto y
   * abre una confirmación limpia con botones visibles.
   */
  private async abrirConfirmacion(detalle: string): Promise<SweetAlertResult> {
    try {
      Swal.close();
    } catch {
      // sin modal abierto
    }

    // Permite que SweetAlert cierre el modal anterior antes de abrir
    // la confirmación.
    await new Promise((resolve) => setTimeout(resolve, 60));

    return Swal.fire({
      icon: 'question',
      title: '¿Confirmar cambio?',
      html: detalle,
      showConfirmButton: true,
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      reverseButtons: true,
      focusCancel: true,
      allowOutsideClick: false,
      allowEscapeKey: true,
    });
  }

  private debeConfirmar(req: HttpRequest<any>): boolean {

    if (!this.metodos.includes(req.method.toUpperCase())) {
      return false;
    }

    if (!req.url.includes('/api/')) {
      return false;
    }

    if (
      req.url.includes('/api/auth/') ||
      req.url.includes('/api/test/')
    ) {
      return false;
    }

    if (req.headers.has('X-Skip-Confirm')) {
      return false;
    }

    return true;
  }

  private detalle(req: HttpRequest<any>): string {
    const metodo = req.method.toUpperCase();

    const rutaCompleta = req.url.replace(/^https?:\/\/[^/]+/, '');

    const ruta = rutaCompleta.replace(/^\/api\//, '');

    const partes = ruta.split('/').filter(Boolean);

    const modulos: Record<string, string> = {
      vehiculos: 'Vehículos',
      maquinaria: 'Maquinaria',
      mantenimientos: 'Mantenimientos',
      mantenimiento_plan: 'Planes de mantenimiento',
      mantenimiento_plan_maquinaria: 'Planes de mantenimiento',
      plan: 'Plan de mantenimiento',
      alertas: 'Alertas',
      viajes: 'Viajes',
      'plan-items': 'Catálogo de mantenimientos',
      reportes: 'Reportes',
      asociaciones: 'Asociaciones tractomula / tanque',
      auditoria: 'Auditoría',
      importador: 'Importador',
      inspeccion_mensual: 'Inspecciones mensuales',
    };

    const modulo = modulos[partes[0]] || partes[0] || 'Sistema';

    let accion = 'Guardar cambio';

    if (metodo === 'DELETE') {
      accion = 'Eliminar registro';
    } else if (metodo === 'POST') {
      accion = 'Crear registro';
    } else if (metodo === 'PATCH' || metodo === 'PUT') {
      accion = 'Actualizar registro';
    }

    if (ruta.includes('/sistema')) {
      accion = 'Congelar / reactivar sistema';
    } else if (ruta.includes('/km')) {
      accion = 'Actualizar kilometraje';
    } else if (ruta.includes('/resolver')) {
      accion = 'Resolver alerta';
    } else if (ruta.includes('/ignorar')) {
      accion = 'Ignorar alerta';
    } else if (ruta.includes('/completar')) {
      accion = 'Completar mantenimiento';
    } else if (ruta.includes('/correctivo')) {
      accion = 'Registrar correctivo';
    } else if (ruta.includes('/desasociar')) {
      accion = 'Desasociar tractomula / tanque';
    } else if (ruta.includes('/sincronizar')) {
      accion = 'Sincronizar kilometraje';
    } else if (ruta.includes('/estado')) {
      accion = 'Actualizar estado';
    }

    const cambios = this.leerCambios(req);

    const tablaCambios = cambios.length
      ? `
        <div style="margin-top:14px;">
          <p style="margin:0 0 6px;"><b>Cambios detectados:</b></p>
          <table style="width:100%;border-collapse:collapse;font-size:12px;">
            <thead>
              <tr style="background:#0f172a;color:#fff;">
                <th style="padding:6px;text-align:left;">Campo</th>
                <th style="padding:6px;text-align:left;">Antes</th>
                <th style="padding:6px;text-align:left;">Después</th>
              </tr>
            </thead>
            <tbody>
              ${cambios.map((c: any) => `
                <tr>
                  <td style="padding:6px;border-bottom:1px solid #e2e8f0;font-weight:700;">
                    ${this.escapar(c.campo)}
                  </td>
                  <td style="padding:6px;border-bottom:1px solid #e2e8f0;color:#b91c1c;">
                    ${this.escapar(c.antes)}
                  </td>
                  <td style="padding:6px;border-bottom:1px solid #e2e8f0;color:#047857;font-weight:700;">
                    ${this.escapar(c.despues)}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `
      : '';

    return `
      <div style="text-align:left;font-size:14px;line-height:1.6;">
        <p style="margin:0 0 8px;">
          <b>Acción:</b> ${accion}
        </p>
        <p style="margin:0 0 8px;">
          <b>Módulo:</b> ${modulo}
        </p>
        <p style="color:#64748b;font-size:12px;word-break:break-all;margin:0;">
          ${metodo} ${rutaCompleta}
        </p>
        ${tablaCambios}
        <p style="margin-top:12px;color:#64748b;font-size:12px;">
          Esta acción quedará registrada en la auditoría del sistema.
        </p>
      </div>
    `;
  }

  private leerCambios(req: HttpRequest<any>): any[] {
    const header = req.headers.get('X-Confirm-Detalle');

    if (!header) return [];

    try {
      const cambios = JSON.parse(decodeURIComponent(header));

      return Array.isArray(cambios) ? cambios : [];
    } catch {
      return [];
    }
  }

  private escapar(valor: any): string {
    if (valor === null || valor === undefined) return '—';

    return String(valor)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}
