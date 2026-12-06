// Small client for the internal API. Cookies are HttpOnly; the custom header blocks cross-site requests.

export interface ApiResult<T = any> {
  status: number;
  ok: boolean;
  data: T;
}

export async function api<T = any>(path: string, method = 'GET', body?: unknown): Promise<ApiResult<T>> {
  try {
    const response = await fetch(`/api/internal${path}`, {
      method,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-Nexo-Internal': '1' },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    return { status: response.status, ok: response.ok, data };
  } catch {
    return { status: 0, ok: false, data: { message: 'Sin conexión. Intenta de nuevo.' } as T };
  }
}

export const CATEGORY_LABELS: Record<string, string> = {
  vehiculos: 'Vehículos, motos y bicicletas',
  propiedades: 'Viviendas y propiedad horizontal',
  negocios: 'Negocios',
  lesiones: 'Lesiones',
  otros: 'Otros daños'
};

export const URGENCY_LABELS: Record<string, string> = {
  reciente_48h: 'Ocurrió hace menos de 48 h',
  semana_mes: 'Entre una semana y un mes',
  mas_de_un_mes: 'Más de un mes',
  Con_respuesta_previa: 'Ya tiene respuesta previa'
};

export const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
