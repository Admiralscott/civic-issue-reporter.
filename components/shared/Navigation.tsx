'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils/cn'
import {
  Home,
  PlusCircle,
  FileText,
  MapPin,
  LayoutDashboard,
  Building2,
  BarChart3,
  LogOut,
  MapPin as LogoIcon,
} from 'lucide-react'
import NotificationBell from '@/components/citizen/NotificationBell'

interface NavProps {
  theme?: 'blue' | 'orange' | 'purple' | 'terracotta'
}

const THEME_CLASSES = {
  terracotta: {
    bar: 'bg-[#202A28] text-white shadow-md',
    active: 'bg-[#00A86B] text-white font-bold',
    hover: 'hover:bg-[#0B6B4F] text-white/90',
    logo: 'text-white',
  },
  blue: {
    bar: 'bg-[#202A28] text-white shadow-md',
    active: 'bg-[#00A86B] text-white font-bold',
    hover: 'hover:bg-[#0B6B4F] text-white/90',
    logo: 'text-white',
  },
  orange: {
    bar: 'bg-[#172B4D] text-white shadow-lg',
    active: 'bg-[#ED1C2E] text-white font-bold',
    hover: 'hover:bg-white/15 text-white/90',
    logo: 'text-white',
  },
  purple: {
    bar: 'bg-[#172B4D]/95 backdrop-blur-md text-white shadow-lg',
    active: 'bg-white text-[#172B4D] font-bold shadow-sm',
    hover: 'hover:bg-white/15 text-white/90',
    logo: 'text-white',
  },
}

const LINKS = {
  citizen: [
    { href: '/home',       label: 'Home',            icon: Home },
    { href: '/report',     label: 'Report an Issue', icon: PlusCircle },
    { href: '/my-reports', label: 'My Reports',      icon: FileText },
    { href: '/map',        label: 'Map',             icon: MapPin },
  ],
  department: [
    { href: '/queue',      label: 'Departments', icon: Building2 },
  ],
  admin: [
    { href: '/overview',    label: 'Overview',    icon: LayoutDashboard },
    { href: '/departments', label: 'Departments', icon: Building2 },
    { href: '/analytics',   label: 'Analytics',   icon: BarChart3 },
  ],
}

export default function Navigation({ theme = 'terracotta' }: NavProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [userId, setUserId] = useState<string | null>(null)

  const role = theme === 'purple' ? 'admin' : theme === 'orange' ? 'department' : 'citizen'
  const links = LINKS[role] ?? LINKS.citizen
  const isCitizen = role === 'citizen'
  const t = THEME_CLASSES[theme] ?? THEME_CLASSES.terracotta

  useEffect(() => {
    if (isCitizen) {
      import('@/lib/client-auth').then(({ getClientUser }) => {
        getClientUser().then((u) => setUserId(u?.id ?? null))
      })
    }
  }, [isCitizen])

  const handleLogout = async () => {
    document.cookie = 'civic_demo_user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } catch {}
    router.push(isCitizen ? '/auth/login' : '/auth/admin')
  }

  return (
    <>
      <nav className={cn('sticky top-0 z-40 shadow-md', t.bar)}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Link
                href={isCitizen ? '/home' : '/'}
                className="flex items-center gap-2 font-black tracking-wide text-lg text-white uppercase shrink-0"
              >
                {isCitizen ? (
                  <img
                    src="/emblem.png"
                    alt="CivicTrack Emblem"
                    className="w-7 h-7 object-contain rounded-full bg-white/95 p-0.5 shadow-xs"
                  />
                ) : (
                  <LogoIcon className="w-5 h-5 text-amber-200" />
                )}
                <span>CIVIC SERVICE</span>
                {role === 'admin' && (
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-extrabold bg-[#8ED081] text-[#172B4D] px-2.5 py-0.5 rounded-full tracking-wide normal-case ml-1 shadow-xs">
                    🇮🇳 Govt Executive Portal
                  </span>
                )}
                {role === 'department' && (
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-extrabold bg-[#ED1C2E] text-white px-2.5 py-0.5 rounded-full tracking-wide normal-case ml-1 shadow-xs">
                    🏛️ Department Portal
                  </span>
                )}
              </Link>

              {/* Desktop Nav Links */}
              <div className="hidden md:flex items-center gap-1 ml-4">
                {links.map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap',
                      pathname === href || (href === '/queue' && pathname.startsWith('/queue')) ? t.active : t.hover
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {role === 'admin' && (
                <span className="hidden lg:inline-block text-[11px] font-semibold bg-white/20 px-2.5 py-1 rounded-full text-white/90">
                  Official Govt Portal
                </span>
              )}
              {isCitizen && userId && (
                <NotificationBell userId={userId} />
              )}
              <button
                onClick={handleLogout}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer',
                  t.hover
                )}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* PWA Mobile Bottom Navigation Bar (Citizen Only) */}
      {isCitizen && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 py-1 px-2 shadow-2xl flex items-center justify-around max-w-lg mx-auto sm:rounded-t-2xl md:hidden">
          <Link
            href="/home"
            className={cn(
              'flex flex-col items-center gap-0.5 py-1 px-2 text-[10px] font-bold transition',
              pathname === '/home' ? 'text-[#C4511E]' : 'text-gray-500 hover:text-gray-900'
            )}
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </Link>

          <Link
            href="/report"
            className={cn(
              'flex flex-col items-center gap-0.5 py-1 px-2 text-[10px] font-bold transition',
              pathname === '/report' ? 'text-[#C4511E]' : 'text-gray-500 hover:text-gray-900'
            )}
          >
            <PlusCircle className="w-5 h-5" />
            <span>Report</span>
          </Link>

          <Link
            href="/my-reports"
            className={cn(
              'flex flex-col items-center gap-0.5 py-1 px-2 text-[10px] font-bold transition',
              pathname === '/my-reports' ? 'text-[#C4511E]' : 'text-gray-500 hover:text-gray-900'
            )}
          >
            <FileText className="w-5 h-5" />
            <span>My Reports</span>
          </Link>

          <Link
            href="/map"
            className={cn(
              'flex flex-col items-center gap-0.5 py-1 px-2 text-[10px] font-bold transition',
              pathname === '/map' ? 'text-[#C4511E]' : 'text-gray-500 hover:text-gray-900'
            )}
          >
            <MapPin className="w-5 h-5" />
            <span>Map</span>
          </Link>

          <button
            onClick={handleLogout}
            className="flex flex-col items-center gap-0.5 py-1 px-2 text-[10px] font-bold text-gray-500 hover:text-gray-900 transition cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </>
  )
}
