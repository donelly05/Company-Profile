'use client'

import React, { useState, Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Lock, Mail, AlertCircle, Loader2 } from 'lucide-react'
import { siteConfig } from '@/config/site'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'
  const errorParam = searchParams.get('error')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState(
    errorParam === 'unauthorized'
      ? 'Akses ditolak: Akun Anda bukan administrator.'
      : ''
  )

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Login gagal, periksa email dan kata sandi Anda.')
        setLoading(false)
        return
      }

      // Beritahu navbar bahwa auth telah berhasil
      try {
        window.dispatchEvent(new Event('greenloop_auth_changed'))
      } catch {}

      if (data.user.role_name === 'admin') {
        router.push(callbackUrl)
      } else {
        const dest = callbackUrl && callbackUrl !== '/dashboard' ? callbackUrl : '/user'
        router.push(dest)
      }
      router.refresh()
    } catch {
      setErrorMsg('Gagal terhubung ke server. Periksa koneksi internet Anda.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surfaceAlt flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-block mb-4 outline-none">
          <div className="relative h-12 w-48 mx-auto">
            <Image
              src={siteConfig.logo}
              alt={siteConfig.name}
              fill
              className="object-contain"
              priority
            />
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-forest-950">
          Masuk ke Portal GreenLoop
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Akses dashboard manajemen dan sistem pelaporan limbah
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl border border-gray-200/80 sm:px-10">
          {errorMsg && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="mb-6 p-3.5 bg-forest-50 border border-forest-200 rounded-xl text-xs text-forest-800 leading-relaxed">
            <span className="font-bold">Akun Default Administrator:</span>
            <br />
            Email: <code className="font-mono text-forest-950 font-semibold">admin@gmail.com</code> | Password: <code className="font-mono text-forest-950 font-semibold">123456</code>
          </div>

          <form className="space-y-4" onSubmit={handleLogin}>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Alamat Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="admin@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 focus:border-forest-800 transition-all"
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Kata Sandi (Password)
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 focus:border-forest-800 transition-all"
                />
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 text-sm font-bold text-white bg-forest-800 hover:bg-forest-700 active:bg-forest-900 rounded-xl shadow transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Memverifikasi...
                </>
              ) : (
                'Masuk Sekarang'
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between text-xs gap-3">
            <Link
              href="/"
              className="inline-flex items-center text-gray-500 hover:text-forest-800 gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Beranda
            </Link>
            <Link
              href="/register"
              className="font-bold text-forest-800 hover:underline"
            >
              Belum punya akun? Daftar
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surfaceAlt flex items-center justify-center text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin text-forest-800" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
