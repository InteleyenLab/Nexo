import { describe, expect, it } from 'vitest';
import { menuFor } from '../src/internal/Shell';

describe('menu by role', () => {
  const labels = (role: string) => menuFor(role).flatMap((g) => g.items.map((i) => i.label));

  it('gerencia sees everything', () => {
    expect(labels('gerencia')).toEqual(expect.arrayContaining(['Tablero', 'Aliados', 'Cobros', 'Reportes', 'Equipo', 'Ajustes']));
  });
  it('asesor sees no money or admin screens', () => {
    const l = labels('asesor');
    expect(l).toContain('Aliados');
    for (const hidden of ['Cobros', 'Reportes', 'Equipo', 'Ajustes']) expect(l).not.toContain(hidden);
  });
  it('administracion sees money but not allies or admin', () => {
    const l = labels('administracion');
    expect(l).toEqual(expect.arrayContaining(['Cobros', 'Reportes']));
    for (const hidden of ['Aliados', 'Equipo', 'Ajustes']) expect(l).not.toContain(hidden);
  });
});
