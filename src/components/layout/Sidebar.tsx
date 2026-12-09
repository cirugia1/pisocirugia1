'use client'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Users, FileText, CheckSquare, Pill,
  FlaskConical, BookOpen, Settings, LogOut, ChevronRight,
  UserCircle, Menu, X, Scissors
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import type { Profile } from '@/types'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, match: (p: string) => p === '/dashboard' },
  { href: '/patients', label: 'Pacientes', icon: Users, match: (p: string) => p === '/patients' || p === '/patients/new' || /^\/patients\/[^/]+(\/edit)?$/.test(p) },
  { href: '/notes', label: 'Notas Clínicas', icon: FileText, match: (p: string) => p.startsWith('/notes') || /\/notes(\/|$)/.test(p) },
  { href: '/tasks', label: 'Pendientes', icon: CheckSquare, match: (p: string) => p.startsWith('/tasks') || /\/tasks(\/|$)/.test(p) },
  { href: '/surgical-record', label: 'Récord Quirúrgico', icon: Scissors, match: (p: string) => p.startsWith('/surgical-record') },
  { href: '/prescriptions', label: 'Recetas', icon: Pill, match: (p: string) => p.startsWith('/prescriptions') || /\/prescriptions(\/|$)/.test(p) },
  { href: '/orders', label: 'Órdenes', icon: FlaskConical, match: (p: string) => p.startsWith('/orders') || /\/orders(\/|$)/.test(p) },
  { href: '/vademecum', label: 'Vademécum', icon: BookOpen, match: (p: string) => p.startsWith('/vademecum') },
]

const adminItems = [
  { href: '/admin', label: 'Administración', icon: Settings },
]

interface SidebarProps {
  profile: Profile
}

export default function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  function close() { setOpen(false) }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-700">
        <Image src="/logo.png" alt="Logo" width={40} height={40} className="rounded-full flex-shrink-0" />
        <div className="min-w-0">
          <p className="font-bold text-sm leading-tight">Cirugia 1 Piso</p>
          <p className="text-xs text-slate-400 truncate">H. Dr. Domingo Luciani</p>
        </div>
        {/* Close button — only shown on mobile overlay */}
        <button
          onClick={close}
          className="ml-auto lg:hidden p-1 rounded hover:bg-slate-700 text-slate-400"
          aria-label="Cerrar menú"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User info */}
      <div className="px-4 py-3 mx-3 mt-3 rounded-lg bg-slate-800">
        <p className="text-xs text-slate-400 uppercase tracking-wider mb-0.5">
          {profile.role === 'admin' ? 'Administrador' :
           profile.role === 'medico' ? 'Médico' :
           profile.role === 'residente' ? 'Residente' : 'Enfermería'}
        </p>
        <p className="text-sm font-medium text-white truncate">
          {(profile as any).prefix && (
            <span className="text-blue-400 mr-1">{(profile as any).prefix}</span>
          )}
          {(profile as any).alias || profile.full_name}
        </p>
        {profile.specialty && (
          <p className="text-xs text-slate-400 truncate">{profile.specialty}</p>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">Principal</p>
        {navItems.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname)
          return (
            <Link
              key={href}
              href={href}
              onClick={close}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group',
                active
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3 h-3 opacity-70" />}
            </Link>
          )
        })}

        {profile.role === 'admin' && (
          <>
            <p className="px-3 py-1 mt-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sistema</p>
            {adminItems.map(({ href, label, icon: Icon }) => {
              const active = pathname.startsWith(href)
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    active ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              )
            })}
          </>
        )}
      </nav>

      {/* Profile + Logout */}
      <div className="px-3 py-4 border-t border-slate-700 space-y-1">
        <Link
          href="/profile"
          onClick={close}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <UserCircle className="w-4 h-4" />
          Mi perfil
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Cerrar sesión
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* ── Desktop sidebar (lg+) ── */}
      <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-slate-900 text-white flex-shrink-0">
        {sidebarContent}
      </aside>

      {/* ── Mobile / Tablet top bar ── */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 flex items-center gap-3 px-4 py-3 bg-slate-900 text-white shadow-md">
        <button
          onClick={() => setOpen(true)}
          className="p-1.5 rounded-lg hover:bg-slate-700 transition-colors"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 min-w-0">
          <Image src="/logo.png" alt="Logo" width={28} height={28} className="rounded-full flex-shrink-0" />
          <p className="font-bold text-sm truncate">Cirugia 1 Piso</p>
        </div>
        <div className="ml-auto text-xs text-slate-400 truncate max-w-[140px]">
          {(profile as any).prefix && <span className="text-blue-400 mr-1">{(profile as any).prefix}</span>}
          {(profile as any).alias || profile.full_name}
        </div>
      </div>

      {/* ── Mobile drawer overlay ── */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={close}
          />
          {/* Drawer */}
          <aside className="relative z-10 flex flex-col w-72 max-w-[85vw] bg-slate-900 text-white h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}
