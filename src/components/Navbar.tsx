'use client'

import React, { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Menu, X, ArrowRight, PackageCheck, LayoutDashboard, LogOut, User } from 'lucide-react'
import { siteConfig } from '@/config/site'

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')
  const [currentUser, setCurrentUser] = useState<any>(null)

  const isManualClickRef = useRef(false)
  const manualClickTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const isHomePage = pathname === '/'

  const navLinks = [
    { name: 'Beranda', href: isHomePage ? '#hero' : '/#hero', id: 'hero' },
    { name: 'Tentang Kami', href: isHomePage ? '#about' : '/#about', id: 'about' },
    { name: 'Layanan', href: isHomePage ? '#services' : '/#services', id: 'services' },
    { name: 'Berita & Artikel', href: isHomePage ? '#news' : '/#news', id: 'news' },
    { name: 'Kontak', href: isHomePage ? '#contact' : '/#contact', id: 'contact' },
  ]

  const handleNavClick = (id: string) => {
    setActiveSection(id)
    isManualClickRef.current = true

    if (manualClickTimeoutRef.current) {
      clearTimeout(manualClickTimeoutRef.current)
    }

    manualClickTimeoutRef.current = setTimeout(() => {
      isManualClickRef.current = false
    }, 850)
  }

  const checkAuth = async () => {
    try {
      const r = await fetch('/api/auth/me', { cache: 'no-store' })
      if (!r.ok) {
        setCurrentUser(null)
        return
      }
      const data = await r.json()
      if ((data.authenticated || data.success) && data.user) {
        setCurrentUser(data.user)
      } else {
        setCurrentUser(null)
      }
    } catch {
      setCurrentUser(null)
    }
  }

  useEffect(() => {
    checkAuth()

    const onAuthEvent = () => checkAuth()
    window.addEventListener('focus', onAuthEvent)
    window.addEventListener('storage', onAuthEvent)
    window.addEventListener('greenloop_auth_changed', onAuthEvent)

    return () => {
      window.removeEventListener('focus', onAuthEvent)
      window.removeEventListener('storage', onAuthEvent)
      window.removeEventListener('greenloop_auth_changed', onAuthEvent)
    }
  }, [pathname])

  useEffect(() => {
    if (!isHomePage) return

    const sectionIds = ['hero', 'about', 'services', 'news', 'contact']
    const handleScroll = () => {
      if (isManualClickRef.current) return

      const scrollPosition = window.scrollY + 160

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const element = document.getElementById(sectionIds[i])
        if (element) {
          const top = element.offsetTop
          if (scrollPosition >= top) {
            setActiveSection(sectionIds[i])
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (manualClickTimeoutRef.current) {
        clearTimeout(manualClickTimeoutRef.current)
      }
    }
  }, [isHomePage])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      setCurrentUser(null)
      try {
        window.dispatchEvent(new Event('greenloop_auth_changed'))
      } catch {}
      router.push('/')
      router.refresh()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link
          href={isHomePage ? '#hero' : '/'}
          onClick={() => handleNavClick('hero')}
          className="flex items-center gap-2 group outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 rounded-lg p-1"
          aria-label={`${siteConfig.name} Beranda`}
        >
          <div className="relative h-11 sm:h-13 w-44 sm:w-52 md:w-60">
            <Image
              src={siteConfig.logo}
              alt={`${siteConfig.name} Logo`}
              fill
              className="object-contain object-left transition-transform group-hover:scale-105"
              priority
            />
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
          {navLinks.map((link) => {
            const isActive = isHomePage && activeSection === link.id
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => handleNavClick(link.id)}
                className={`text-sm font-semibold px-3.5 py-2 rounded-full border transition-all duration-200 outline-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 ${
                  isActive
                    ? 'text-forest-950 bg-forest-100/90 border-forest-300 shadow-xs'
                    : 'text-gray-600 border-transparent hover:text-forest-900 hover:bg-forest-50/70'
                }`}
              >
                {link.name}
              </Link>
            )
          })}

          {/* Menu Pesanan Anda (Hanya jika Login & bukan Admin) */}
          {currentUser && currentUser.role_name !== 'admin' && (
            <Link
              href="/user/orders"
              className={`text-sm font-semibold px-3.5 py-2 rounded-full border transition-all duration-200 flex items-center gap-1.5 outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 ${
                pathname === '/user/orders' || pathname === '/orders'
                  ? 'text-forest-950 bg-emerald-100/80 border-leaf font-bold'
                  : 'text-forest-900 border-emerald-200/80 bg-emerald-50/50 hover:bg-emerald-100/60'
              }`}
            >
              <PackageCheck className="w-4 h-4 text-leaf" />
              <span>Pesanan Anda</span>
            </Link>
          )}

          {/* Dashboard shortcut if Admin */}
          {currentUser && currentUser.role_name === 'admin' && (
            <Link
              href="/dashboard"
              className="text-sm font-semibold px-3 py-2 rounded-full text-forest-800 hover:bg-forest-50 flex items-center gap-1.5 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 text-forest-700" />
              <span>Dashboard</span>
            </Link>
          )}

          {/* Login or User Menu */}
          {currentUser ? (
            <div className="ml-2 flex items-center gap-2 pl-2 border-l border-gray-200">
              <span className="text-xs font-semibold text-gray-700 flex items-center gap-1 px-2.5 py-1 rounded-full bg-sand">
                <User className="w-3.5 h-3.5 text-forest-800" />
                {currentUser.name ? currentUser.name.split(' ')[0] : 'Akun'}
              </span>
              <button
                onClick={handleLogout}
                title="Keluar / Logout"
                className="p-2 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="ml-3 inline-flex items-center justify-center px-5 py-2 text-sm font-semibold text-white bg-forest-800 hover:bg-forest-700 active:bg-forest-900 rounded-full shadow-sm hover:shadow transition-all duration-150 outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-forest-800"
            >
              Masuk / Login
            </Link>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-2">
          {currentUser ? (
            currentUser.role_name === 'admin' ? (
              <Link
                href="/dashboard"
                className="px-3 py-1.5 text-xs font-semibold text-forest-900 bg-emerald-100 rounded-full flex items-center gap-1"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-leaf" />
                Dashboard
              </Link>
            ) : (
              <Link
                href="/user/orders"
                className="px-3 py-1.5 text-xs font-semibold text-forest-900 bg-emerald-100 rounded-full flex items-center gap-1"
              >
                <PackageCheck className="w-3.5 h-3.5 text-leaf" />
                Pesanan
              </Link>
            )
          ) : (
            <Link
              href="/login"
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-forest-800 rounded-full outline-none focus:outline-none"
            >
              Login
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-gray-700 hover:text-forest-800 hover:bg-forest-50 rounded-lg outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
            aria-expanded={mobileMenuOpen}
            aria-label="Buka menu navigasi"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 space-y-1.5 shadow-lg animate-in slide-in-from-top duration-200">
          {navLinks.map((link) => {
            const isActive = isHomePage && activeSection === link.id
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => {
                  handleNavClick(link.id)
                  setMobileMenuOpen(false)
                }}
                className={`block py-2.5 rounded-xl text-base font-semibold transition-colors outline-none focus:outline-none ${
                  isActive
                    ? 'bg-forest-100 text-forest-950 border-l-4 border-forest-800 pl-3.5'
                    : 'text-gray-700 hover:text-forest-800 hover:bg-forest-50 pl-3 border-l-4 border-transparent'
                }`}
              >
                {link.name}
              </Link>
            )
          })}

          {/* Mobile "Pesanan Anda" jika login dan bukan admin */}
          {currentUser && currentUser.role_name !== 'admin' && (
            <Link
              href="/user/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2.5 rounded-xl text-base font-semibold bg-emerald-50 text-forest-900 border-l-4 border-leaf pl-3.5"
            >
              <div className="flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-leaf" />
                <span>Pesanan Anda</span>
              </div>
            </Link>
          )}

          {/* Mobile Booking Link */}
          <Link
            href="/booking"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 rounded-xl text-base font-semibold text-leaf hover:bg-emerald-50 pl-3 border-l-4 border-transparent"
          >
            Booking Penjemputan
          </Link>

          {/* Mobile Admin Dashboard & Auth */}
          <div className="pt-4 border-t border-gray-100 flex flex-col gap-2">
            {currentUser ? (
              <>
                {currentUser.role_name === 'admin' && (
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 text-center text-sm font-bold text-forest-800 bg-sand rounded-xl shadow-xs"
                  >
                    <LayoutDashboard className="w-4 h-4 text-leaf" />
                    Dashboard Admin
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleLogout()
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 text-center text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl"
                >
                  <LogOut className="w-4 h-4" />
                  Logout ({currentUser.name})
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-3 text-center text-sm font-bold text-white bg-forest-800 hover:bg-forest-700 rounded-xl shadow outline-none focus:outline-none"
              >
                Portal Karyawan / Admin
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
