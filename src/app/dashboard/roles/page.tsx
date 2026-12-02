'use client'

import React, { useState, useEffect } from 'react'
import {
  Shield,
  Plus,
  Trash2,
  Lock,
  CheckCircle,
  AlertCircle,
  Loader2,
  X,
  Edit2,
} from 'lucide-react'

interface RoleItem {
  id: string
  name: string
  description: string
  permissions: string[]
  is_system: boolean
  created_at: string
}

export default function RolesManagementPage() {
  const [roles, setRoles] = useState<RoleItem[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Modal State
  const [showModal, setShowModal] = useState(false)
  const [editingRole, setEditingRole] = useState<RoleItem | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [permissions, setPermissions] = useState<string[]>(['read'])
  const [saving, setSaving] = useState(false)

  const fetchRoles = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/roles')
      const data = await res.json()
      if (data.success) {
        setRoles(data.data)
      }
    } catch {
      setErrorMsg('Gagal memuat daftar role.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRoles()
  }, [])

  const openCreateModal = () => {
    setEditingRole(null)
    setName('')
    setDescription('')
    setPermissions(['read'])
    setShowModal(true)
  }

  const openEditModal = (r: RoleItem) => {
    setEditingRole(r)
    setName(r.name)
    setDescription(r.description)
    setPermissions(r.permissions || ['read'])
    setShowModal(true)
  }

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      if (editingRole) {
        // Edit Role
        const res = await fetch('/api/admin/roles', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingRole.id,
            description,
            permissions,
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.success) {
          setErrorMsg(data.error || 'Gagal memperbarui role.')
          setSaving(false)
          return
        }
        setSuccessMsg(`Role ${editingRole.name} berhasil diperbarui.`)
      } else {
        // Create Role
        const res = await fetch('/api/admin/roles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            description,
            permissions,
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.success) {
          setErrorMsg(data.error || 'Gagal membuat role.')
          setSaving(false)
          return
        }
        setSuccessMsg('Role baru berhasil dibuat!')
      }

      setShowModal(false)
      fetchRoles()
    } catch {
      setErrorMsg('Terjadi kesalahan saat menyimpan data role.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteRole = async (r: RoleItem) => {
    if (r.is_system) {
      alert('Role sistem bawaan tidak dapat dihapus.')
      return
    }

    if (!confirm(`Hapus role "${r.name}"?`)) return

    setErrorMsg('')
    setSuccessMsg('')

    try {
      const res = await fetch(`/api/admin/roles?id=${r.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Gagal menghapus role.')
        return
      }
      setSuccessMsg(`Role "${r.name}" berhasil dihapus.`)
      fetchRoles()
    } catch {
      setErrorMsg('Gagal menghapus role.')
    }
  }

  const togglePermission = (perm: string) => {
    if (permissions.includes(perm)) {
      setPermissions(permissions.filter((p) => p !== perm))
    } else {
      setPermissions([...permissions, perm])
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-950 flex items-center gap-2.5">
            <Shield className="w-7 h-7 text-forest-800" />
            Manajemen Role & Izin Akses
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Konfigurasi tingkat otoritas dan hak akses operasional pengguna
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-sm shadow transition-colors"
        >
          <Plus className="w-4 h-4" />
          Tambah Role Kustom
        </button>
      </div>

      {/* Alerts */}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs sm:text-sm text-red-700 flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm text-emerald-800 flex items-start gap-2.5">
          <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Roles Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-gray-400 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-forest-800" />
          <p className="text-sm">Memuat daftar role...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {roles.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-3xl p-6 border border-gray-200/80 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-forest-950 uppercase tracking-wide">
                      {r.name}
                    </span>
                    {r.is_system && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-forest-800 bg-forest-50 px-2 py-0.5 rounded-full border border-forest-200">
                        <Lock className="w-3 h-3" />
                        Sistem
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed mb-4 min-h-[36px]">
                  {r.description || 'Tidak ada deskripsi.'}
                </p>

                <div className="border-t border-gray-100 pt-3">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
                    Hak Izin (Permissions):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {r.permissions && r.permissions.length > 0 ? (
                      r.permissions.map((p) => (
                        <span
                          key={p}
                          className="text-[11px] font-semibold bg-gray-100 text-gray-700 px-2.5 py-1 rounded-lg"
                        >
                          {p}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-400">Tidak ada izin.</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(r)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Ubah
                </button>
                {!r.is_system && (
                  <button
                    type="button"
                    onClick={() => handleDeleteRole(r)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Role Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-gray-100 relative">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-extrabold text-forest-950 mb-1">
              {editingRole ? `Ubah Role: ${editingRole.name}` : 'Tambah Role Baru'}
            </h3>
            <p className="text-xs text-gray-500 mb-6">
              Tentukan deskripsi dan batas perizinan role ini
            </p>

            <form onSubmit={handleSaveRole} className="space-y-4">
              {!editingRole && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Nama Role *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="misal: editor, supervisor"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Deskripsi Role
                </label>
                <textarea
                  rows={2}
                  placeholder="Keterangan tugas dan otoritas role ini..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Hak Izin Sederhana
                </label>
                <div className="space-y-2">
                  {[
                    { id: 'read', label: 'Baca Data Publik (Read)' },
                    { id: 'write_news', label: 'Kelola Berita & Media (Write News)' },
                    { id: 'manage_users', label: 'Kelola Pengguna (Manage Users)' },
                  ].map((perm) => (
                    <label
                      key={perm.id}
                      className="flex items-center gap-2.5 text-xs font-medium text-gray-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={permissions.includes(perm.id)}
                        onChange={() => togglePermission(perm.id)}
                        className="rounded text-forest-800 focus:ring-forest-700 w-4 h-4"
                      />
                      {perm.label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 text-sm font-bold text-white bg-forest-800 hover:bg-forest-700 rounded-xl shadow disabled:opacity-50 flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Simpan Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

