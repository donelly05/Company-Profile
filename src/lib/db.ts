import fs from 'fs'
import path from 'path'
import { siteConfig } from '@/config/site'

export interface Role {
  id: string
  name: string
  description: string
  permissions: string[]
  is_system: boolean
  created_at: string
}

export interface User {
  id: string
  name: string
  email: string
  password_hash: string
  role_id: string
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
  role?: Role
}

export interface NewsArticle {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  thumbnail_path: string
  status: 'published' | 'draft'
  author_id: string
  created_at: string
  updated_at: string
  author_name?: string
}

export interface Order {
  id: string
  user_id: string
  service_id: string
  service_name: string
  volume_estimate: string
  pickup_date: string
  pickup_time: string
  pickup_address: string
  contact_name: string
  whatsapp_number: string
  total_amount: number
  status: 'menunggu_konfirmasi' | 'dikonfirmasi' | 'dibatalkan'
  notes?: string
  admin_notes?: string
  created_at: string
  updated_at: string
}

const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL
const APPS_SCRIPT_SECRET = process.env.APPS_SCRIPT_SECRET

// ============================================================================
// Local Fallback Storage (Aktif jika Apps Script belum dikonfigurasi)
// ============================================================================
const LOCAL_DB_PATH = path.join(process.cwd(), '.local-db.json')

interface LocalDatabase {
  Roles: Role[]
  Users: User[]
  News: NewsArticle[]
  Orders: Order[]
}

function getInitialLocalData(): LocalDatabase {
  const now = new Date().toISOString()
  return {
    Roles: [
      {
        id: 'role-admin',
        name: 'admin',
        description: 'Administrator sistem dengan hak akses penuh dashboard dan kelola berita.',
        permissions: ['all'],
        is_system: true,
        created_at: now,
      },
      {
        id: 'role-user',
        name: 'user',
        description: 'Pengguna standar untuk akses fitur publik dan portal.',
        permissions: ['read'],
        is_system: true,
        created_at: now,
      },
    ],
    Users: [
      {
        id: 'usr-admin-initial',
        name: 'Administrator GreenLoop',
        email: 'admin@gmail.com',
        // Hash bcrypt untuk "123456"
        password_hash: '$2b$10$58ngTVrzkC2gMtMYD4e8uukb9dsXiSgwEdhZwlmCF.D.wLrIJEHDW',
        role_id: 'role-admin',
        status: 'active',
        created_at: now,
        updated_at: now,
      },
    ],
    News: siteConfig.initialNews.map((n) => ({
      id: `news-${n.id}`,
      title: n.title,
      slug: n.slug,
      excerpt: n.excerpt,
      content: n.content,
      thumbnail_path: n.thumbnail,
      status: 'published' as const,
      author_id: 'usr-admin-initial',
      created_at: '2024-05-14T08:00:00.000Z',
      updated_at: now,
    })),
    Orders: [
      {
        id: 'GL-ORD-8821',
        user_id: 'usr-admin-initial',
        service_id: 'korporasi',
        service_name: 'Manajemen Sampah Korporasi & Komersial',
        volume_estimate: '50 - 200 kg',
        pickup_date: '2026-11-25',
        pickup_time: '09:00 - 12:00 WIB',
        pickup_address: 'Gedung Menara Hijau Lt. 5, Jl. MT Haryono Kav. 33, Jakarta Selatan',
        contact_name: 'Budi Santoso',
        whatsapp_number: '081234567890',
        total_amount: 250000,
        status: 'menunggu_konfirmasi',
        notes: 'Akses lift barang tersedia di basement 2.',
        admin_notes: '',
        created_at: now,
        updated_at: now,
      },
    ],
  }
}

function readLocalDb(): LocalDatabase {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      const init = getInitialLocalData()
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(init, null, 2), 'utf-8')
      return init
    }
    const content = fs.readFileSync(LOCAL_DB_PATH, 'utf-8')
    const parsed = JSON.parse(content)
    if (!parsed.Orders) {
      parsed.Orders = getInitialLocalData().Orders
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(parsed, null, 2), 'utf-8')
    }
    return parsed
  } catch {
    return getInitialLocalData()
  }
}

function writeLocalDb(data: LocalDatabase) {
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf-8')
  } catch (err) {
    console.error('Error saat menulis local database:', err)
  }
}

// ============================================================================
// Apps Script Web App Communication
// ============================================================================
async function callAppsScript<T = any>(action: string, table?: string, payload: any = {}): Promise<{ success: boolean; data?: T; error?: string }> {
  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes('your-deployment-id')) {
    // Mode fallback lokal
    return handleLocalAction<T>(action, table, payload)
  }

  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        secret: APPS_SCRIPT_SECRET,
        action,
        table,
        ...payload,
      }),
      redirect: 'follow',
      cache: 'no-store',
    })

    if (!res.ok) {
      return { success: false, error: `Apps Script merespons status ${res.status}` }
    }

    const data = await res.json()
    if (!data.success && data.error && (data.error.includes('tidak ditemukan') || data.error.includes('not found'))) {
      console.warn(`Apps Script tabel ${table} belum ada di spreadsheet, beralih ke local fallback:`, data.error)
      return handleLocalAction<T>(action, table, payload)
    }
    return data
  } catch (error: any) {
    console.warn('Gagal menghubungi Apps Script, beralih ke local fallback:', error.message)
    return handleLocalAction<T>(action, table, payload)
  }
}

function handleLocalAction<T>(action: string, table?: string, payload: any = {}): { success: boolean; data?: T; error?: string } {
  const db = readLocalDb()
  const tableName = table as keyof LocalDatabase

  if (action === 'init') {
    return { success: true, data: { message: 'Database lokal siap' } as any }
  }

  if (!tableName || !db[tableName]) {
    return { success: false, error: `Tabel ${table} tidak ditemukan.` }
  }

  const list: any[] = db[tableName]

  switch (action) {
    case 'select': {
      const filters = payload.filters || {}
      const filtered = list.filter((item) => {
        for (const key in filters) {
          if (item[key] !== filters[key]) return false
        }
        return true
      })
      return { success: true, data: filtered as unknown as T }
    }

    case 'insert': {
      const newItem = { ...payload.data }
      if (!newItem.id) {
        newItem.id = `id-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`
      }
      const now = new Date().toISOString()
      if (!newItem.created_at) newItem.created_at = now
      newItem.updated_at = now

      // Cek duplikasi email
      if (tableName === 'Users') {
        const dup = list.find((u) => u.email === newItem.email)
        if (dup) return { success: false, error: 'Alamat email sudah terdaftar.' }
      }

      // Cek duplikasi slug
      if (tableName === 'News') {
        const dupSlug = list.find((n) => n.slug === newItem.slug)
        if (dupSlug) return { success: false, error: 'Slug berita sudah ada, gunakan judul lain.' }
      }

      list.push(newItem)
      writeLocalDb(db)
      return { success: true, data: newItem as unknown as T }
    }

    case 'update': {
      const id = payload.id
      const updateData = payload.data || {}
      const idx = list.findIndex((i) => i.id === id)
      if (idx === -1) return { success: false, error: 'Record tidak ditemukan.' }

      list[idx] = {
        ...list[idx],
        ...updateData,
        id, // jangan ganti id
        updated_at: new Date().toISOString(),
      }
      writeLocalDb(db)
      return { success: true, data: list[idx] as unknown as T }
    }

    case 'delete': {
      const id = payload.id
      const idx = list.findIndex((i) => i.id === id)
      if (idx === -1) return { success: false, error: 'Record tidak ditemukan.' }

      if (tableName === 'Roles' && list[idx].is_system) {
        return { success: false, error: 'Role sistem bawaan tidak dapat dihapus.' }
      }

      if (tableName === 'Users' && list[idx].role_id === 'role-admin') {
        const adminCount = list.filter((u) => u.role_id === 'role-admin').length
        if (adminCount <= 1) {
          return { success: false, error: 'Tidak dapat menghapus admin terakhir pada sistem.' }
        }
      }

      list.splice(idx, 1)
      writeLocalDb(db)
      return { success: true, data: { message: 'Berhasil dihapus' } as unknown as T }
    }

    default:
      return { success: false, error: `Aksi ${action} tidak dikenal.` }
  }
}

// ============================================================================
// Public Helper Functions (Users, Roles, News)
// ============================================================================

export async function getUsers(): Promise<User[]> {
  const usersRes = await callAppsScript<User[]>('select', 'Users')
  const rolesRes = await callAppsScript<Role[]>('select', 'Roles')

  if (!usersRes.success || !usersRes.data) return []

  const rolesMap = new Map<string, Role>()
  if (rolesRes.data) {
    rolesRes.data.forEach((r) => rolesMap.set(r.id, r))
  }

  return usersRes.data.map((u) => ({
    ...u,
    role: rolesMap.get(u.role_id),
  }))
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const res = await callAppsScript<User[]>('select', 'Users', { filters: { email } })
  if (res.success && res.data && res.data.length > 0) {
    const user = res.data[0]
    const roleRes = await callAppsScript<Role[]>('select', 'Roles', { filters: { id: user.role_id } })
    if (roleRes.success && roleRes.data && roleRes.data.length > 0) {
      user.role = roleRes.data[0]
    }
    return user
  }
  return null
}

export async function getUserById(id: string): Promise<User | null> {
  const res = await callAppsScript<User[]>('select', 'Users', { filters: { id } })
  if (res.success && res.data && res.data.length > 0) {
    const user = res.data[0]
    const roleRes = await callAppsScript<Role[]>('select', 'Roles', { filters: { id: user.role_id } })
    if (roleRes.success && roleRes.data && roleRes.data.length > 0) {
      user.role = roleRes.data[0]
    }
    return user
  }
  return null
}

export async function createUser(data: Partial<User>): Promise<{ success: boolean; user?: User; error?: string }> {
  const res = await callAppsScript<User>('insert', 'Users', { data })
  if (res.success && res.data) {
    return { success: true, user: res.data }
  }
  return { success: false, error: res.error || 'Gagal mendaftarkan pengguna.' }
}

export async function updateUser(id: string, data: Partial<User>): Promise<{ success: boolean; error?: string }> {
  const res = await callAppsScript('update', 'Users', { id, data })
  return { success: res.success, error: res.error }
}

export async function deleteUser(id: string): Promise<{ success: boolean; error?: string }> {
  const res = await callAppsScript('delete', 'Users', { id })
  return { success: res.success, error: res.error }
}

// Roles
export async function getRoles(): Promise<Role[]> {
  const res = await callAppsScript<Role[]>('select', 'Roles')
  return res.success && res.data ? res.data : []
}

export async function createRole(data: Partial<Role>): Promise<{ success: boolean; role?: Role; error?: string }> {
  const res = await callAppsScript<Role>('insert', 'Roles', { data })
  if (res.success && res.data) {
    return { success: true, role: res.data }
  }
  return { success: false, error: res.error || 'Gagal membuat role.' }
}

export async function updateRole(id: string, data: Partial<Role>): Promise<{ success: boolean; error?: string }> {
  const res = await callAppsScript('update', 'Roles', { id, data })
  return { success: res.success, error: res.error }
}

export async function deleteRole(id: string): Promise<{ success: boolean; error?: string }> {
  const res = await callAppsScript('delete', 'Roles', { id })
  return { success: res.success, error: res.error }
}

// News
export async function getNews(publishedOnly = false): Promise<NewsArticle[]> {
  const filters: any = {}
  if (publishedOnly) {
    filters.status = 'published'
  }
  const res = await callAppsScript<NewsArticle[]>('select', 'News', { filters })
  if (!res.success || !res.data) return []

  // Urutkan artikel dari yang terbaru
  return res.data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

export async function getNewsById(id: string): Promise<NewsArticle | null> {
  const res = await callAppsScript<NewsArticle[]>('select', 'News', { filters: { id } })
  if (res.success && res.data && res.data.length > 0) {
    return res.data[0]
  }
  return null
}

export async function createNews(data: Partial<NewsArticle>): Promise<{ success: boolean; news?: NewsArticle; error?: string }> {
  const res = await callAppsScript<NewsArticle>('insert', 'News', { data })
  if (res.success && res.data) {
    return { success: true, news: res.data }
  }
  return { success: false, error: res.error || 'Gagal membuat artikel berita.' }
}

export async function updateNews(id: string, data: Partial<NewsArticle>): Promise<{ success: boolean; error?: string }> {
  const res = await callAppsScript('update', 'News', { id, data })
  return { success: res.success, error: res.error }
}

export async function deleteNews(id: string): Promise<{ success: boolean; error?: string }> {
  const res = await callAppsScript('delete', 'News', { id })
  return { success: res.success, error: res.error }
}

// ============================================================================
// Orders / Booking Management
// ============================================================================

export async function getOrders(userId?: string): Promise<Order[]> {
  const filters: any = {}
  if (userId) {
    filters.user_id = userId
  }
  const res = await callAppsScript<Order[]>('select', 'Orders', { filters })
  if (!res.success || !res.data) return []

  // Urutkan dari pesanan terbaru
  return res.data.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

export async function getOrderById(id: string): Promise<Order | null> {
  const res = await callAppsScript<Order[]>('select', 'Orders', { filters: { id } })
  if (res.success && res.data && res.data.length > 0) {
    return res.data[0]
  }
  return null
}

export async function createOrder(data: Partial<Order>): Promise<{ success: boolean; order?: Order; error?: string }> {
  // Generate kode tiket rapi: GL-ORD-XXXX
  if (!data.id) {
    const randomHex = Math.floor(1000 + Math.random() * 9000)
    data.id = `GL-ORD-${randomHex}`
  }
  if (!data.status) {
    data.status = 'menunggu_konfirmasi'
  }

  const res = await callAppsScript<Order>('insert', 'Orders', { data })
  if (res.success && res.data) {
    return { success: true, order: res.data }
  }
  return { success: false, error: res.error || 'Gagal membuat pesanan.' }
}

export async function updateOrderStatus(
  id: string,
  status: Order['status'],
  admin_notes?: string
): Promise<{ success: boolean; error?: string }> {
  const updateData: any = { status }
  if (admin_notes !== undefined) {
    updateData.admin_notes = admin_notes
  }
  const res = await callAppsScript('update', 'Orders', { id, data: updateData })
  return { success: res.success, error: res.error }
}

export async function deleteOrder(id: string): Promise<{ success: boolean; error?: string }> {
  const res = await callAppsScript('delete', 'Orders', { id })
  return { success: res.success, error: res.error }
}


