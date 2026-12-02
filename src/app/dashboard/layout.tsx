'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Shield,
  Newspaper,
  UserCheck,
  PackageCheck,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react'
import { siteConfig } from '@/config/site'

interface UserSession {
  id: string
  name: string
  email: string
  role_id: string
  role_name: string
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) throw new Error('Unauthenticated')
        return res.json()
      })
      .then((data) => {
        if (data.authenticated && data.user) {
          if (data.user.role_name !== 'admin') {
            router.push('/user')
            return
          }
          setCurrentUser(data.user)
        } else {
          router.push('/login')
        }
      })
      .catch(() => {
        router.push('/login')
      })
  }, [router])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/login')
      router.refresh()
    } catch {
      router.push('/login')
    }
  }

  const menuItems = [
    { name: 'Ikhtisar', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Pesanan Masuk', href: '/dashboard/orders', icon: PackageCheck },
    { name: 'Manajemen User', href: '/dashboard/users', icon: Users },
    { name: 'Manajemen Role', href: '/dashboard/roles', icon: Shield },
    { name: 'Kelola Berita', href: '/dashboard/news', icon: Newspaper },
    { name: 'Profil & Keamanan', href: '/dashboard/profile', icon: UserCheck },
  ]

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Mobile Topbar */}
      <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <Link href="/dashboard" className="flex items-center gap-2">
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
          {/* Logo Area */}
          <div className="h-20 px-6 border-b border-gray-100 flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="relative h-10 w-40">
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
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-3 mb-2">
              Menu Utama
            </div>
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-forest-800 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-forest-50 hover:text-forest-800'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-emeraldAccent-light' : 'text-gray-400'}`} />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Bottom User Area */}
        <div className="p-4 border-t border-gray-100 space-y-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-forest-700" />
              Lihat Website Utama
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
          </Link>

          {currentUser && (
            <div className="p-3 bg-surfaceAlt rounded-2xl border border-gray-200/80">
              <div className="flex items-center justify-between">
                <div className="min-w-0 pr-2">
                  <p className="text-xs font-bold text-forest-950 truncate">{currentUser.name}</p>
                  <p className="text-[11px] text-gray-500 truncate">{currentUser.email}</p>
                </div>
                <span className="flex-shrink-0 text-[10px] font-bold text-forest-800 bg-forest-100 px-2 py-0.5 rounded-full uppercase">
                  {currentUser.role_name}
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Keluar (Logout)
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

