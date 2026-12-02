'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Users,
  Newspaper,
  Shield,
  ArrowRight,
  PlusCircle,
  AlertTriangle,
  Lock,
  PackageCheck,
  Clock,
  CheckCircle2,
  Calendar,
} from 'lucide-react'
import { Order } from '@/lib/db'

export default function DashboardOverviewPage() {
  const [stats, setStats] = useState({
    usersCount: 0,
    newsCount: 0,
    rolesCount: 0,
    ordersCount: 0,
    pendingOrdersCount: 0,
    recentOrders: [] as Order[],
    loading: true,
  })

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/users').then((r) => r.json()).catch(() => ({})),
      fetch('/api/admin/news').then((r) => r.json()).catch(() => ({})),
      fetch('/api/admin/roles').then((r) => r.json()).catch(() => ({})),
      fetch('/api/admin/orders').then((r) => r.json()).catch(() => ({})),
    ])
      .then(([usersRes, newsRes, rolesRes, ordersRes]) => {
        const ordersList: Order[] = ordersRes.data || []
        const pending = ordersList.filter((o) => o.status === 'menunggu_konfirmasi')

        setStats({
          usersCount: usersRes.data ? usersRes.data.length : 0,
          newsCount: newsRes.data ? newsRes.data.length : 0,
          rolesCount: rolesRes.data ? rolesRes.data.length : 0,
          ordersCount: ordersList.length,
          pendingOrdersCount: pending.length,
          recentOrders: ordersList.slice(0, 5),
          loading: false,
        })
      })
      .catch(() => {
        setStats((s) => ({ ...s, loading: false }))
      })
  }, [])

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-forest-900 to-forest-800 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-700/80 text-emeraldAccent-light text-xs font-semibold mb-3">
            <span className="w-2 h-2 rounded-full bg-emeraldAccent animate-pulse" />
            Portal Administrator GreenLoop
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Selamat Datang di Pusat Manajemen
          </h1>
          <p className="mt-2 text-sm sm:text-base text-gray-200 leading-relaxed">
            Kelola data akun pengguna, publikasikan berita ESG, dan verifikasi konfirmasi pembayaran tiket penjemputan limbah QRIS.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-leaf hover:bg-forest-700 text-white font-bold text-xs sm:text-sm shadow transition-colors"
            >
              <PackageCheck className="w-4 h-4" />
              Kelola Pesanan Masuk ({stats.pendingOrdersCount} Baru)
            </Link>
            <Link
              href="/dashboard/news"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm transition-colors border border-white/20"
            >
              <PlusCircle className="w-4 h-4" />
              Tulis Berita Baru
            </Link>
          </div>
        </div>
      </div>

      {/* Security Warning Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-amber-900">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm">
          <span className="font-bold">Pengingat Keamanan Administrator:</span> Akun admin awal menggunakan kredensial publik (<code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-amber-950">admin@gmail.com / 123456</code>). Harap segera ubah kata sandi Anda melalui menu{' '}
          <Link href="/dashboard/profile" className="font-bold underline hover:text-amber-950">
            Profil & Keamanan
          </Link>{' '}
          sebelum website diluncurkan ke production.
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase">Pesanan Masuk</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-forest-950 mt-1">
              {stats.loading ? '...' : stats.ordersCount}
            </p>
            <Link
              href="/dashboard/orders"
              className="text-xs font-bold text-forest-800 hover:underline inline-flex items-center gap-1 mt-2"
            >
              Kelola pesanan <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-leaf flex items-center justify-center">
            <PackageCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-amber-200 bg-amber-50/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-amber-800 uppercase">Menunggu Konfirmasi</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-900 mt-1">
              {stats.loading ? '...' : stats.pendingOrdersCount}
            </p>
            <Link
              href="/dashboard/orders"
              className="text-xs font-bold text-amber-800 hover:underline inline-flex items-center gap-1 mt-2"
            >
              Verifikasi transfer <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase">Artikel Berita</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-forest-950 mt-1">
              {stats.loading ? '...' : stats.newsCount}
            </p>
            <Link
              href="/dashboard/news"
              className="text-xs font-bold text-forest-800 hover:underline inline-flex items-center gap-1 mt-2"
            >
              Kelola berita <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center">
            <Newspaper className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase">Total Pengguna</p>
            <p className="text-2xl sm:text-3xl font-extrabold text-forest-950 mt-1">
              {stats.loading ? '...' : stats.usersCount}
            </p>
            <Link
              href="/dashboard/users"
              className="text-xs font-bold text-forest-800 hover:underline inline-flex items-center gap-1 mt-2"
            >
              Kelola user <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/80 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Pesanan Penjemputan Terbaru</h2>
            <p className="text-xs text-gray-500 mt-0.5">Tiket masuk yang perlu dicek status konfirmasi pembayarannya</p>
          </div>
          <Link
            href="/dashboard/orders"
            className="text-xs font-bold text-leaf hover:text-forest-800 inline-flex items-center gap-1"
          >
            Lihat Semua Pesanan <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {stats.loading ? (
          <div className="p-8 text-center text-xs text-gray-400">Memuat data pesanan...</div>
        ) : stats.recentOrders.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-400">Belum ada pesanan masuk.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {stats.recentOrders.map((ord) => (
              <div key={ord.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-2 py-1 rounded">
                    #{ord.id}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-gray-900">{ord.service_name}</p>
                    <p className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-2">
                      <span>{ord.contact_name}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-leaf" />
                        {ord.pickup_date}
                      </span>
                      <span>•</span>
                      <span className="font-semibold text-forest-800">{formatRupiah(ord.total_amount)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  {ord.status === 'dikonfirmasi' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-leaf" />
                      Dikonfirmasi
                    </span>
                  ) : ord.status === 'menunggu_konfirmasi' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                      <Clock className="w-3 h-3 text-amber-600" />
                      Menunggu
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full">
                      Dibatalkan
                    </span>
                  )}

                  <Link
                    href="/dashboard/orders"
                    className="px-3 py-1 rounded-lg bg-gray-100 hover:bg-forest-800 hover:text-white text-xs font-semibold text-gray-700 transition-colors"
                  >
                    Detail
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-900">Hak Akses & Role</h3>
              <p className="text-xs text-gray-500">Atur izin sistem role admin dan pengguna</p>
            </div>
          </div>
          <Link
            href="/dashboard/roles"
            className="text-xs font-bold text-forest-800 hover:underline inline-flex items-center gap-1 mt-3"
          >
            Buka manajemen role <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-gray-900">Keamanan Administrator</h3>
              <p className="text-xs text-gray-500">Perbarui kata sandi akun sebelum deploy ke Vercel</p>
            </div>
          </div>
          <Link
            href="/dashboard/profile"
            className="text-xs font-bold text-forest-800 hover:underline inline-flex items-center gap-1 mt-3"
          >
            Ubah kata sandi <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  )
}
