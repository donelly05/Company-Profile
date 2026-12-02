'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  PackageCheck,
  CalendarPlus,
  UserCheck,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { siteConfig } from '@/config/site'

interface UserSession {
  id: string
  name: string
  email: string
  role_id: string
  role_name: string
}

export default function UserPortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Unauthenticated')
        return res.json()
      })
      .then((data) => {
        if (data.authenticated && data.user) {
          setCurrentUser(data.user)
        } else {
          router.push(`/login?callbackUrl=${encodeURIComponent('/user')}`)
        }
      })
      .catch(() => {
        router.push(`/login?callbackUrl=${encodeURIComponent('/user')}`)
      })
  }, [router])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      try {
        window.dispatchEvent(new Event('greenloop_auth_changed'))
      } catch {}
      router.push('/')
      router.refresh()
    } catch {
      router.push('/')
    }
  }

  const menuItems = [
    { name: 'Ikhtisar Akun', href: '/user', icon: LayoutDashboard },
    { name: 'Tiket & Pesanan Saya', href: '/user/orders', icon: PackageCheck },
    { name: 'Jadwalkan Penjemputan', href: '/booking', icon: CalendarPlus },
    { name: 'Profil & Keamanan', href: '/user/profile', icon: UserCheck },
  ]

  return (
    <div className="min-h-screen bg-sand flex flex-col lg:flex-row selection:bg-leaf selection:text-white">
      {/* Mobile Topbar */}
      <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <Link href="/user" className="flex items-center gap-2">
          <div className="relative h-8 w-32">
            <Image
              src={siteConfig.logo}
              alt={siteConfig.name}
              fill
              className="object-contain object-left"
            />
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 rounded-lg text-gray-600 hover:text-forest-800 hover:bg-gray-100"
          aria-label="Toggle Menu"
        >
          {mobileSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Desktop & Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${
          mobileSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Logo & Portal Badge */}
          <div className="h-20 border-b border-gray-100 px-6 flex flex-col justify-center">
            <Link href="/" className="inline-block">
              <div className="relative h-9 w-36">
                <Image
                  src={siteConfig.logo}
                  alt={siteConfig.name}
                  fill
                  className="object-contain object-left"
                  priority
                />
              </div>
            </Link>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-leaf" />
              <span className="text-[10px] font-bold tracking-wider text-forest-800 uppercase">
                Portal Akun Pengguna
              </span>
            </div>
          </div>

          {/* User Profile Mini Card */}
          <div className="p-4 mx-3 my-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-forest-800 text-white flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="font-bold text-xs text-forest-950 truncate">
                  {currentUser?.name || 'Pengguna'}
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 font-semibold">
                  <ShieldCheck className="w-3 h-3 text-leaf" />
                  Mitra Sirkular
                </span>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="px-3 space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-forest-900 text-white shadow-sm'
                      : 'text-gray-600 hover:text-forest-900 hover:bg-forest-50/70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-gray-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-gray-400" />}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          {currentUser?.role_name === 'admin' && (
            <Link
              href="/dashboard"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-forest-800 bg-sand hover:bg-emerald-100/60 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-leaf" />
              <span>Buka Dashboard Admin</span>
            </Link>
          )}

          <Link
            href="/"
            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:text-forest-900 hover:bg-gray-50 transition-colors"
          >
            <span>Kembali ke Beranda</span>
            <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar / Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden lg:flex h-20 bg-white border-b border-gray-200 px-8 items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>Portal Pengguna</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
            <span className="font-semibold text-forest-900 capitalize">
              {pathname === '/user'
                ? 'Ikhtisar'
                : pathname.replace('/user/', '').replace('-', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/booking"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-leaf hover:bg-forest-800 text-white font-bold text-xs transition-colors shadow-xs"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Jadwalkan Penjemputan</span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sand hover:bg-gray-100 text-gray-700 text-xs font-semibold transition-colors"
            >
              <span>Website Utama</span>
              <ExternalLink className="w-3 h-3 text-gray-400" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
