'use client'

import React, { useState, useEffect } from 'react'
import {
  UserCheck,
  Lock,
  CheckCircle,
  AlertCircle,
  Loader2,
  ShieldAlert,
} from 'lucide-react'

interface UserSession {
  id: string
  name: string
  email: string
  role_id: string
  role_name: string
}

export default function ProfilePage() {
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null)
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.authenticated) setCurrentUser(data.user)
      })
  }, [])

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

      setSuccessMsg('Kata sandi berhasil diperbarui! Gunakan kata sandi baru saat login berikutnya.')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      setErrorMsg('Terjadi kesalahan sistem saat memperbarui kata sandi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-forest-950 flex items-center gap-2.5">
          <UserCheck className="w-7 h-7 text-forest-800" />
          Profil & Keamanan Akun
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Kelola informasi identitas administrator dan perbarui kata sandi sistem
        </p>
      </div>

      {/* Admin Info Card */}
      {currentUser && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-forest-950">Informasi Akun</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-surfaceAlt rounded-2xl border border-gray-100">
              <span className="text-xs text-gray-400 block font-semibold uppercase">
                Nama Pengguna
              </span>
              <span className="font-bold text-forest-950 mt-1 block">{currentUser.name}</span>
            </div>
            <div className="p-4 bg-surfaceAlt rounded-2xl border border-gray-100">
              <span className="text-xs text-gray-400 block font-semibold uppercase">
                Alamat Email
              </span>
              <span className="font-bold text-forest-950 mt-1 block">{currentUser.email}</span>
            </div>
            <div className="p-4 bg-surfaceAlt rounded-2xl border border-gray-100">
              <span className="text-xs text-gray-400 block font-semibold uppercase">
                Tingkat Otoritas (Role)
              </span>
              <span className="font-bold text-emerald-800 uppercase mt-1 block">
                {currentUser.role_name}
              </span>
            </div>
            <div className="p-4 bg-surfaceAlt rounded-2xl border border-gray-100">
              <span className="text-xs text-gray-400 block font-semibold uppercase">
                Status Keamanan
              </span>
              <span className="font-bold text-forest-900 mt-1 block">
                Terenkripsi Bcrypt & JWT Protected
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Change Password Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/80 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Lock className="w-5 h-5 text-forest-800" />
          <h2 className="text-base font-bold text-forest-950">Ganti Kata Sandi Administrator</h2>
        </div>
        <p className="text-xs text-gray-500 mb-6 leading-relaxed">
          Sangat disarankan untuk mengubah kata sandi default (<code className="bg-gray-100 px-1 py-0.5 rounded font-mono">123456</code>) agar sistem terlindungi sebelum publikasi.
        </p>

        {errorMsg && (
          <div className="mb-5 p-4 bg-red-50 border border-red-200 rounded-2xl text-xs sm:text-sm text-red-700 flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm text-emerald-800 flex items-start gap-2.5">
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Kata Sandi Lama *
            </label>
            <input
              type="password"
              required
              placeholder="Masukkan kata sandi lama Anda"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Kata Sandi Baru * (Minimal 6 karakter)
            </label>
            <input
              type="password"
              required
              placeholder="Masukkan kata sandi baru yang kuat"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Konfirmasi Kata Sandi Baru *
            </label>
            <input
              type="password"
              required
              placeholder="Ulangi kata sandi baru"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 px-6 py-3 text-sm font-bold text-white bg-forest-800 hover:bg-forest-700 rounded-xl shadow transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Perbarui Kata Sandi
          </button>
        </form>
      </div>

      {/* Production Security Alert */}
      <div className="p-5 bg-forest-50 border border-forest-200/80 rounded-2xl flex items-start gap-3.5 text-forest-900 text-xs sm:text-sm">
        <ShieldAlert className="w-5 h-5 text-forest-700 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Perhatian Produksi:</strong> Seluruh kata sandi yang Anda masukkan selalu di-hash menggunakan algoritma <strong>Bcrypt</strong> sebelum dikirimkan ke Google Spreadsheet. Database tidak pernah menyimpan kata sandi dalam bentuk teks polos (*plain-text*).
        </p>
      </div>
    </div>
  )
}

