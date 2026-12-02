import fs from 'fs'
import path from 'path'

/**
 * ============================================================================
 * GreenLoop Storage Module
 * File: src/lib/storage.ts
 * ============================================================================
 * CATATAN PENTING MEDIA & VERCEL:
 * Di lingkungan lokal (development), fungsi ini menyimpan file ke folder `public/uploads/`.
 * Pada production di Vercel, disk server bersifat sementara (ephemeral) dan read-only saat runtime.
 * Karena itu, seluruh operasi penyimpanan diisolasi di modul ini sehingga pada Step 4 dapat
 * dengan mulus dialihkan ke Cloud Storage (Vercel Blob, Cloudinary, atau Google Drive)
 * tanpa perlu mengubah kode komponen atau database.
 */

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

// Pastikan folder uploads tersedia
function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true })
  }
}

export interface SaveFileResult {
  success: boolean
  path?: string
  error?: string
}

export async function saveFile(file: File, prefix = 'media'): Promise<SaveFileResult> {
  try {
    if (!file) {
      return { success: false, error: 'File tidak ditemukan.' }
    }

    if (file.size > MAX_FILE_SIZE) {
      return { success: false, error: 'Ukuran file melebihi batas maksimal 5 MB.' }
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return {
        success: false,
        error: 'Format file tidak didukung. Harap unggah format JPG, PNG, atau WebP.',
      }
    }

    ensureUploadDir()

    const ext = path.extname(file.name) || '.png'
    const safeName = file.name
      .replace(ext, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .slice(0, 30)

    const uniqueFilename = `${prefix}-${Date.now()}-${safeName}${ext}`
    const targetPath = path.join(UPLOAD_DIR, uniqueFilename)

    const buffer = Buffer.from(await file.arrayBuffer())
    fs.writeFileSync(targetPath, buffer)

    return {
      success: true,
      path: `/uploads/${uniqueFilename}`,
    }
  } catch (error: any) {
    console.error('Error saat menyimpan file:', error)
    return { success: false, error: error.message || 'Gagal menyimpan file media.' }
  }
}

export async function deleteFile(filePath: string): Promise<boolean> {
  try {
    if (!filePath || !filePath.startsWith('/uploads/')) {
      return false
    }

    const filename = path.basename(filePath)
    const targetPath = path.join(UPLOAD_DIR, filename)

    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath)
      return true
    }
    return false
  } catch (error) {
    console.error('Error saat menghapus file:', error)
    return false
  }
}

