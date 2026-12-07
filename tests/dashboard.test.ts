import { describe, expect, it } from 'vitest';
import { bogotaDate, fillSeries, monthStartUtc, priorityFor, rankAttention } from '../server/internal/dashboard.js';

describe('priorityFor', () => {
  it('unattended requests: alta after 48 h, media otherwise', () => {
    expect(priorityFor(25, 'sin_atender')).toBe('media');
    expect(priorityFor(48, 'sin_atender')).toBe('media');
    expect(priorityFor(49, 'sin_atender')).toBe('alta');
  });
  it('stalled cases: baja up to 14 days, media after', () => {
    expect(priorityFor(24 * 8, 'detenido')).toBe('baja');
    expect(priorityFor(24 * 15, 'detenido')).toBe('media');
  });
});

describe('fillSeries', () => {
  it('fills missing days with zero, oldest first, ending today', () => {
    const out = fillSeries([{ date: '2026-12-05', count: 3 }, { date: '2026-12-01', count: 1 }], 7, '2026-12-06');
    expect(out).toHaveLength(7);
    expect(out[0]).toEqual({ date: '2026-11-30', count: 0 });
    expect(out[6]).toEqual({ date: '2026-12-06', count: 0 });
    expect(out.find((d: any) => d.date === '2026-12-05')?.count).toBe(3);
    expect(out.reduce((s: number, d: any) => s + d.count, 0)).toBe(4);
  });
  it('ignores rows outside the window and handles empty input', () => {
    expect(fillSeries([{ date: '2020-01-01', count: 9 }], 3, '2026-12-06').every((d: any) => d.count === 0)).toBe(true);
    expect(fillSeries([], 30, '2026-03-01')).toHaveLength(30);
  });
});

describe('Colombia time helpers', () => {
  it('uses UTC-5 for the local date', () => {
    expect(bogotaDate(new Date('2026-12-06T03:00:00Z'))).toBe('2026-12-05');
    expect(bogotaDate(new Date('2026-12-06T05:00:00Z'))).toBe('2026-12-06');
  });
  it('month starts at 05:00 UTC', () => {
    expect(monthStartUtc(new Date('2026-12-06T12:00:00Z'))).toBe('2026-12-01 05:00:00');
    expect(monthStartUtc(new Date('2026-12-01T02:00:00Z'))).toBe('2026-11-01 05:00:00');
  });
});

describe('rankAttention', () => {
  it('orders by priority then waiting time and caps rows', () => {
    const items = [
      { id: 1, priority: 'baja', waitHours: 500 },
      { id: 2, priority: 'alta', waitHours: 50 },
      { id: 3, priority: 'alta', waitHours: 90 },
      { id: 4, priority: 'media', waitHours: 30 }
    ];
    expect(rankAttention(items, 3).map((i: any) => i.id)).toEqual([3, 2, 4]);
  });
});
