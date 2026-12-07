import React, { useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  Handshake,
  Inbox,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Building2,
  Users,
  X
} from 'lucide-react';
import type { StaffUser } from './AuthScreens';

type Item = { to: string; label: string; icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }> };
type Group = { title: string; items: Item[] };

// Module ids that gerencia can switch off from Empresa > Módulos.
export const MODULE_BY_PATH: Record<string, string> = {
  '/interno/embudo': 'embudo',
  '/interno/agenda': 'agenda',
  '/interno/aliados': 'aliados',
  '/interno/cobros': 'cobros',
  '/interno/reportes': 'reportes'
};

export function menuFor(role: string, hidden: string[] = []): Group[] {
  const groups: Group[] = [
    {
      title: 'Operación',
      items: [
        { to: '/interno', label: 'Tablero', icon: LayoutDashboard },
        { to: '/interno/solicitudes', label: 'Solicitudes', icon: Inbox },
        { to: '/interno/embudo', label: 'Embudo', icon: KanbanSquare },
        { to: '/interno/agenda', label: 'Agenda', icon: CalendarDays }
      ]
    }
  ];
  if (role !== 'administracion') groups.push({ title: 'Red', items: [{ to: '/interno/aliados', label: 'Aliados', icon: Handshake }] });
  if (role !== 'asesor') {
    groups.push({
      title: 'Finanzas',
      items: [
        { to: '/interno/cobros', label: 'Cobros', icon: CreditCard },
        { to: '/interno/reportes', label: 'Reportes', icon: BarChart3 }
      ]
    });
  }
  if (role === 'gerencia') {
    groups.push({
      title: 'Administración',
      items: [
        { to: '/interno/empresa', label: 'Empresa', icon: Building2 },
        { to: '/interno/equipo', label: 'Equipo', icon: Users },
        { to: '/interno/ajustes', label: 'Ajustes', icon: Settings }
      ]
    });
  }
  return groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !hidden.includes(MODULE_BY_PATH[i.to])) }))
    .filter((g) => g.items.length > 0);
}

export function Shell({
  user,
  pathname,
  go,
  onLogout,
  hiddenModules = [],
  children
}: {
  user: StaffUser;
  pathname: string;
  go: (to: string) => void;
  onLogout: () => void;
  hiddenModules?: string[];
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const groups = menuFor(user.role, hiddenModules);
  const active = (to: string) => (to === '/interno' ? pathname === '/interno' : pathname === to || pathname.startsWith(`${to}/`));
  const current = groups.flatMap((g) => g.items).find((i) => active(i.to));
  const initials = user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  const canCreate = user.role === 'gerencia' || user.role === 'asesor';

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().slice(0, 80);
    if (!q) return;
    setOpen(false);
    go(`/interno/solicitudes?q=${encodeURIComponent(q)}`);
  };

  const nav = (
    <nav aria-label="Principal" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {groups.map((group) => (
        <div key={group.title}>
          <div className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#8a8e9b]">{group.title}</div>
          <ul className="space-y-0.5">
            {group.items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <a
                  href={to}
                  aria-current={active(to) ? 'page' : undefined}
                  onClick={(e) => { e.preventDefault(); setOpen(false); go(to); }}
                  className={`flex items-center gap-3 px-3 py-2 rounded-[8px] text-sm font-medium transition-colors ${active(to) ? 'bg-[#eef0ff] text-[#5B5DF5]' : 'text-[#5c606b] hover:bg-[#f4f5f8] hover:text-[#111a4a]'}`}
                >
                  <Icon size={18} aria-hidden />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  const sidebar = (
    <div className="flex h-full flex-col bg-white border-r border-[#e3e4e8]">
      <div className="h-16 flex items-center px-6 border-b border-[#e3e4e8]">
        <span className="text-lg font-bold tracking-wide text-[#111a4a]">NEXO</span>
        <span className="ml-2 text-xs text-[#5c606b]">Reclamaciones</span>
      </div>
      {nav}
      <div className="border-t border-[#e3e4e8] p-3">
        <div className="flex items-center gap-3 rounded-[10px] bg-[#f4f5f8] px-3 py-2.5">
          <div className="h-9 w-9 shrink-0 rounded-full bg-[#5B5DF5] text-white text-sm font-semibold flex items-center justify-center">{initials}</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-[#111a4a]">{user.name}</div>
            <div className="truncate text-xs text-[#5c606b]">{user.roleLabel}</div>
          </div>
        </div>
        <button onClick={onLogout} className="mt-2 flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-sm text-[#5c606b] hover:bg-[#f4f5f8] hover:text-[#111a4a]">
          <LogOut size={18} aria-hidden /> Cerrar sesión
        </button>
        <div className="mt-2 px-3 text-[11px] text-[#8a8e9b]">v1.2</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f5f8]">
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-60 z-30">{sidebar}</aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="w-64 max-w-[80%]">{sidebar}</div>
          <button aria-label="Cerrar menú" className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 min-h-16 bg-white border-b border-[#e3e4e8] flex items-center gap-2 sm:gap-3 px-3 sm:px-4 lg:px-8">
          <button className="lg:hidden h-9 w-9 shrink-0 flex items-center justify-center rounded-[8px] border border-[#e3e4e8]" aria-label="Abrir menú" onClick={() => setOpen(true)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
          {current && (
            <div className="hidden xl:block text-xs text-[#5c606b] shrink-0">
              NEXO / <span className="font-semibold text-[#111a4a]">{current.label}</span>
            </div>
          )}
          <form role="search" onSubmit={submitSearch} className="relative flex-1 max-w-md lg:ml-4">
            <Search size={16} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8e9b]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              maxLength={80}
              aria-label="Buscar solicitudes por nombre, referencia o ciudad"
              placeholder="Buscar solicitudes"
              className="h-9 w-full rounded-[8px] border border-[#e3e4e8] bg-[#f4f5f8] pl-9 pr-3 text-sm text-[#111a4a] placeholder:text-[#8a8e9b] focus:outline-none focus:border-[#5B5DF5] focus:bg-white"
            />
          </form>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 ml-auto">
            {canCreate && (
              <button onClick={() => go('/interno/nuevo')} aria-label="Nuevo caso" className="h-9 px-3 sm:px-4 rounded-[8px] bg-[#5B5DF5] text-white text-sm font-medium inline-flex items-center gap-1.5 hover:bg-[#4a4cdc]">
                <Plus size={16} aria-hidden /> <span className="hidden sm:inline">Nuevo caso</span>
              </button>
            )}
            <div className="hidden md:flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-[#eef0ff] text-[#5B5DF5] text-xs font-semibold flex items-center justify-center" aria-hidden>{initials}</div>
              <span className="text-sm font-medium text-[#111a4a] max-w-[10rem] truncate">{user.name}</span>
            </div>
          </div>
        </header>
        <main className="px-4 lg:px-8 py-6 max-w-[1280px]">{children}</main>
      </div>
    </div>
  );
}
