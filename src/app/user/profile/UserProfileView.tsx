'use client'

import React, { useState } from 'react'
import {
  User,
  Mail,
  ShieldCheck,
  Calendar,
  Lock,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react'

export default function UserProfileView({
  user,
}: {
  user: {
    id: string
    name: string
    email: string
    role_name: string
    created_at: string
  }
}) {
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi baru tidak sesuai.')
      return
    }

    if (newPassword.length < 6) {
      setErrorMsg('Kata sandi baru minimal harus 6 karakter.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword, newPassword }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Gagal mengubah kata sandi.')
        setLoading(false)
        return
      }

      setSuccessMsg('Kata sandi berhasil diperbarui!')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setLoading(false)
    } catch {
      setErrorMsg('Gagal terhubung ke server. Periksa koneksi internet Anda.')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-forest-900 tracking-tight">Profil & Keamanan Akun</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          Perbarui informasi kredensial dan kata sandi akun GreenLoop Anda.
        </p>
      </div>

      {/* Profil Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 border-b border-gray-100 pb-6 mb-6">
          <div className="w-16 h-16 rounded-full bg-forest-800 text-white flex items-center justify-center font-black text-2xl shadow-sm flex-shrink-0 ring-4 ring-emerald-100">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-forest-950">{user.name}</h2>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-forest-800">
                <ShieldCheck className="w-3.5 h-3.5 text-leaf" />
                Mitra Sirkular ({user.role_name})
              </span>
              <span className="text-xs text-gray-400">•</span>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                Bergabung{' '}
                {new Date(user.created_at).toLocaleDateString('id-ID', {
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-600">
          <div className="p-4 rounded-2xl bg-sand/60 border border-gray-200/60">
            <span className="text-gray-400 font-medium block mb-1">Nama Lengkap</span>
            <div className="font-bold text-sm text-forest-900 flex items-center gap-2">
              <User className="w-4 h-4 text-leaf" />
              <span>{user.name}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-sand/60 border border-gray-200/60">
            <span className="text-gray-400 font-medium block mb-1">Alamat Email</span>
            <div className="font-bold text-sm text-forest-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-leaf" />
              <span>{user.email}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Ganti Password */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-xs">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-leaf" />
          </div>
          <div>
            <h2 className="text-base font-bold text-forest-900">Ubah Kata Sandi</h2>
            <p className="text-xs text-gray-500">Pastikan akun Anda selalu terlindungi dengan kata sandi yang aman</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-forest-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-leaf flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-gray-400" />
              Kata Sandi Lama *
            </label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
              placeholder="Masukkan kata sandi lama Anda"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-leaf focus:ring-1 focus:ring-leaf bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-leaf" />
              Kata Sandi Baru *
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Minimal 6 karakter"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-leaf focus:ring-1 focus:ring-leaf bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-leaf" />
              Ulangi Kata Sandi Baru *
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Ketik ulang kata sandi baru"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:border-leaf focus:ring-1 focus:ring-leaf bg-white"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Menyimpan...' : 'Perbarui Kata Sandi'}
            </button>
          </div>
        </form>
      </div>

      {/* Security Privacy Notice */}
      <div className="p-4 rounded-2xl bg-sand/60 border border-gray-200/60 flex items-start gap-3 text-xs text-gray-500">
        <ShieldAlert className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
        <div>
          Kata sandi Anda dienkripsi secara aman menggunakan standar enkripsi Bcrypt. GreenLoop tidak pernah menyimpan kata sandi dalam bentuk teks terbuka (*plain text*).
        </div>
      </div>
    </div>
  )
}
