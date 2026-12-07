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
  Settings,
  Users,
  X
} from 'lucide-react';
import type { StaffUser } from './AuthScreens';

type Item = { to: string; label: string; icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }> };
type Group = { title: string; items: Item[] };

export function menuFor(role: string): Group[] {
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
        { to: '/interno/equipo', label: 'Equipo', icon: Users },
        { to: '/interno/ajustes', label: 'Ajustes', icon: Settings }
      ]
    });
  }
  return groups;
}

export function Shell({
  user,
  pathname,
  go,
  onLogout,
  children
}: {
  user: StaffUser;
  pathname: string;
  go: (to: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const groups = menuFor(user.role);
  const active = (to: string) => (to === '/interno' ? pathname === '/interno' : pathname === to || pathname.startsWith(`${to}/`));
  const current = groups.flatMap((g) => g.items).find((i) => active(i.to));
  const initials = user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  const nav = (
    <nav aria-label="Principal" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {groups.map((group) => (
        <div key={group.title}>
          <div className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#8f9bd0]">{group.title}</div>
          <ul className="space-y-0.5">
            {group.items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <a
                  href={to}
                  aria-current={active(to) ? 'page' : undefined}
                  onClick={(e) => { e.preventDefault(); setOpen(false); go(to); }}
                  className={`flex items-center gap-3 px-3 py-2 rounded-[8px] text-sm font-medium transition-colors ${active(to) ? 'bg-white/12 text-white' : 'text-[#c5ccec] hover:bg-white/8 hover:text-white'}`}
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
    <div className="flex h-full flex-col bg-[#111a4a]">
      <div className="h-16 flex items-center px-6 border-b border-white/10">
        <span className="text-lg font-bold tracking-wide text-white">NEXO</span>
        <span className="ml-2 text-xs text-[#8f9bd0]">Reclamaciones</span>
      </div>
      {nav}
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="h-9 w-9 shrink-0 rounded-full bg-white/15 text-white text-sm font-semibold flex items-center justify-center">{initials}</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-white">{user.name}</div>
            <div className="truncate text-xs text-[#8f9bd0]">{user.roleLabel}</div>
          </div>
        </div>
        <button onClick={onLogout} className="mt-1 flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-sm text-[#c5ccec] hover:bg-white/8 hover:text-white">
          <LogOut size={18} aria-hidden /> Cerrar sesión
        </button>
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
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-[#e3e4e8] flex items-center gap-3 px-4 lg:px-8">
          <button className="lg:hidden h-9 w-9 flex items-center justify-center rounded-[8px] border border-[#e3e4e8]" aria-label="Abrir menú" onClick={() => setOpen(true)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="text-sm text-[#5c606b]">
            Panel interno{current ? <span> / <span className="font-semibold text-[#111a4a]">{current.label}</span></span> : null}
          </div>
        </header>
        <main className="px-4 lg:px-8 py-6 max-w-[1280px]">{children}</main>
      </div>
    </div>
  );
}
