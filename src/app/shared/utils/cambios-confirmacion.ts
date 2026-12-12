export interface CambioConfirmacion {
  campo: string;
  antes: string;
  despues: string;
}

function normalizar(valor: any): string {
  if (valor === null || valor === undefined) return '';
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No';
  if (typeof valor === 'object') return JSON.stringify(valor);
  return String(valor).trim();
}

export function construirCambios(
  original: any,
  valores: any,
  etiquetas: Record<string, string>,
  mapas?: Record<string, (valor: any) => any>
): CambioConfirmacion[] {
  const cambios: CambioConfirmacion[] = [];

  for (const [key, label] of Object.entries(etiquetas)) {
    if (!(key in valores)) continue;

    const mapa = mapas?.[key] || ((v: any) => v);
    const antes = normalizar(mapa(original?.[key]));
    const despues = normalizar(mapa(valores?.[key]));

    if (antes !== despues) {
      cambios.push({
        campo: label,
        antes: antes || '—',
        despues: despues || '—',
      });
    }
  }

  return cambios;
}

export function encodeCambios(cambios: CambioConfirmacion[]): string {
  if (!cambios.length) return '';

  return encodeURIComponent(JSON.stringify(cambios.slice(0, 25)));
}

export function normalizarValor(valor: any): string {
  return normalizar(valor);
}
