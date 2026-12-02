import { spawn } from 'child_process'

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function runTests() {
  console.log('1. Memulai server GreenLoop di port 3000...')
  const proc = spawn('npm.cmd', ['start'], { stdio: 'inherit', shell: true })

  // Berikan waktu 4 detik agar Next.js server aktif
  await sleep(4000)

  try {
    const baseUrl = 'http://localhost:3000'

    // ========================================================================
    // Test 1: Validasi Akses Pemesanan Tanpa Login (Harus Ditolak 401)
    // ========================================================================
    console.log('\n--- Test 1: Validasi Unauthenticated Booking (Harus 401) ---')
    const unauthOrderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: 'ewaste',
        volume_estimate: '50 - 200 kg',
        pickup_date: '2026-11-28',
        pickup_time: 'Pagi (08:00 - 12:00 WIB)',
        pickup_address: 'Jl. Sudirman No 1',
        contact_name: 'Tanpa Login',
        whatsapp_number: '0811223344',
      }),
    })
    const unauthData = await unauthOrderRes.json()
    console.log('Status:', unauthOrderRes.status, 'Respon:', unauthData)
    if (unauthOrderRes.status === 401 && !unauthData.success) {
      console.log('✅ PASS: Pemesanan tanpa login berhasil ditolak dengan benar (401 Unauthorized).')
    } else {
      throw new Error('FAIL: Pemesanan tanpa login seharusnya ditolak.')
    }

    // ========================================================================
    // Test 2: Registrasi Pelanggan Baru & Pembuatan Sesi
    // ========================================================================
    console.log('\n--- Test 2: Registrasi Akun Pelanggan ---')
    const customerEmail = `pelanggan_${Date.now()}@test.com`
    const registerRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Rian Pratama',
        email: customerEmail,
        password: 'password123',
      }),
    })
    const registerData = await registerRes.json()
    const customerCookieHeader = registerRes.headers.get('set-cookie')
    if (registerRes.status === 200 && registerData.success && customerCookieHeader) {
      console.log('✅ PASS: Pelanggan Rian Pratama berhasil terdaftar.')
    } else {
      throw new Error('FAIL: Registrasi pelanggan gagal.')
    }
    const customerCookie = customerCookieHeader.split(';')[0]

    // ========================================================================
    // Test 3: Pelanggan Membuat Tiket Pemesanan Penjemputan Limbah
    // ========================================================================
    console.log('\n--- Test 3: Pembuatan Tiket Booking Penjemputan Limbah ---')
    const createOrderRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: customerCookie,
      },
      body: JSON.stringify({
        service_id: 'ewaste',
        volume_estimate: '50 - 200 kg (Pick-up Bak)',
        pickup_date: '2026-11-28',
        pickup_time: 'Pagi (08:00 - 12:00 WIB)',
        pickup_address: 'Gedung Menara Mandiri Lt. 14, Jl. Jend. Sudirman Kav 54, Senayan, Jakarta Selatan',
        contact_name: 'Rian Pratama',
        whatsapp_number: '081298765432',
        notes: 'Perlu troli angkut dan akses loading dock gedung.',
      }),
    })
    const orderData = await createOrderRes.json()
    console.log('Status:', createOrderRes.status, 'Tiket:', orderData.order)

    if (
      createOrderRes.status === 200 &&
      orderData.success &&
      orderData.order &&
      orderData.order.status === 'menunggu_konfirmasi' &&
      orderData.order.total_amount === 200000 &&
      orderData.order.id.startsWith('GL-ORD-')
    ) {
      console.log(`✅ PASS: Tiket #${orderData.order.id} berhasil dibuat dengan status "menunggu_konfirmasi" & deposit Rp 200.000.`)
    } else {
      throw new Error('FAIL: Pembuatan tiket pesanan gagal.')
    }

    const testOrderId = orderData.order.id

    // ========================================================================
    // Test 4: Pelanggan Mengambil Riwayat Tiket di "Pesanan Anda"
    // ========================================================================
    console.log('\n--- Test 4: Pelanggan Membaca Pesanan Miliknya Sendiri ---')
    const userOrdersRes = await fetch(`${baseUrl}/api/orders`, {
      headers: { Cookie: customerCookie },
    })
    const userOrdersData = await userOrdersRes.json()
    console.log('Jumlah pesanan pelanggan:', userOrdersData.data?.length)
    const myOrder = userOrdersData.data?.find((o) => o.id === testOrderId)

    if (userOrdersRes.status === 200 && myOrder && myOrder.id === testOrderId) {
      console.log('✅ PASS: Tiket pesanan ditemukan di portal "Pesanan Anda" milik pengguna.')
    } else {
      throw new Error('FAIL: Pelanggan tidak dapat melihat pesanannya.')
    }

    // ========================================================================
    // Test 5: Detail Tiket Melalui API /api/orders/[id]
    // ========================================================================
    console.log('\n--- Test 5: Ambil Detail Tiket Spesifik ---')
    const detailRes = await fetch(`${baseUrl}/api/orders/${testOrderId}`, {
      headers: { Cookie: customerCookie },
    })
    const detailData = await detailRes.json()
    if (detailRes.status === 200 && detailData.order?.id === testOrderId) {
      console.log('✅ PASS: Detail tiket berhasil diakses oleh pemiliknya.')
    } else {
      throw new Error('FAIL: Gagal mengambil detail tiket.')
    }

    // ========================================================================
    // Test 6: Login Admin & Pengambilan Seluruh Pesanan
    // ========================================================================
    console.log('\n--- Test 6: Admin Login & Ambil Semua Pesanan ---')
    const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@gmail.com', password: '123456' }),
    })
    const adminCookieHeader = adminLoginRes.headers.get('set-cookie')
    const adminCookie = adminCookieHeader.split(';')[0]

    const adminOrdersRes = await fetch(`${baseUrl}/api/admin/orders`, {
      headers: { Cookie: adminCookie },
    })
    const adminOrdersData = await adminOrdersRes.json()
    console.log('Total tiket di dashboard admin:', adminOrdersData.data?.length)
    if (adminOrdersRes.status === 200 && adminOrdersData.data?.length >= 1) {
      console.log('✅ PASS: Admin berhasil melihat seluruh daftar tiket pesanan masuk.')
    } else {
      throw new Error('FAIL: Admin gagal mengambil daftar pesanan.')
    }

    // ========================================================================
    // Test 7: Admin Mengonfirmasi Pembayaran QRIS
    // ========================================================================
    console.log('\n--- Test 7: Admin Mengonfirmasi Pembayaran QRIS ---')
    const confirmRes = await fetch(`${baseUrl}/api/admin/orders/${testOrderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        status: 'dikonfirmasi',
        admin_notes: 'Transfer QRIS valid via Bank Mandiri. Armada Unit 04 ditugaskan.',
      }),
    })
    const confirmData = await confirmRes.json()
    console.log('Hasil konfirmasi admin:', confirmData)
    if (confirmRes.status === 200 && confirmData.success) {
      console.log('✅ PASS: Admin berhasil mengonfirmasi status tiket menjadi "dikonfirmasi".')
    } else {
      throw new Error('FAIL: Admin gagal mengonfirmasi status pesanan.')
    }

    // ========================================================================
    // Test 8: Verifikasi Pelanggan Melihat Status "dikonfirmasi"
    // ========================================================================
    console.log('\n--- Test 8: Verifikasi Pelanggan Menerima Status Dikonfirmasi ---')
    const checkUserOrderRes = await fetch(`${baseUrl}/api/orders/${testOrderId}`, {
      headers: { Cookie: customerCookie },
    })
    const checkUserData = await checkUserOrderRes.json()
    console.log('Status baru pesanan di sisi pelanggan:', checkUserData.order?.status)
    if (checkUserData.order?.status === 'dikonfirmasi') {
      console.log('✅ PASS: Pelanggan secara instan melihat status telah "dikonfirmasi".')
    } else {
      throw new Error('FAIL: Status pesanan di pelanggan tidak berubah.')
    }

    // ========================================================================
    // Test 9: Pengujian Pembatalan Pesanan oleh Admin dengan Catatan
    // ========================================================================
    console.log('\n--- Test 9: Pembatalan Pesanan oleh Admin dengan Catatan ---')
    // Buat pesanan kedua untuk diuji pembatalannya
    const createOrder2Res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: customerCookie,
      },
      body: JSON.stringify({
        service_id: 'organik',
        volume_estimate: '< 50 kg',
        pickup_date: '2026-11-29',
        pickup_time: 'Siang (13:00 - 17:00 WIB)',
        pickup_address: 'Alamat Test Luar Kota',
        contact_name: 'Rian Pratama',
        whatsapp_number: '081298765432',
      }),
    })
    const order2Data = await createOrder2Res.json()
    const testOrderId2 = order2Data.order.id

    const cancelRes = await fetch(`${baseUrl}/api/admin/orders/${testOrderId2}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        status: 'dibatalkan',
        admin_notes: 'Lokasi penjemputan berada di luar jangkauan armada operasional saat ini.',
      }),
    })
    const cancelData = await cancelRes.json()
    if (cancelRes.status === 200 && cancelData.success) {
      console.log(`✅ PASS: Tiket #${testOrderId2} berhasil dibatalkan dengan catatan admin.`)
    } else {
      throw new Error('FAIL: Gagal membatalkan tiket.')
    }

    console.log('\n======================================================')
    console.log('🎉 SEMUA 9 PENGUJIAN INTEGRASI STEP 3 BERHASIL 100%!')
    console.log('======================================================\n')
  } catch (err) {
    console.error('\n❌ ERROR SAAT PENGUJIAN:', err)
    process.exitCode = 1
  } finally {
    console.log('Menghentikan server pengujian...')
    proc.kill('SIGTERM')
    // Kill child processes on Windows
    try {
      spawn('taskkill', ['/pid', proc.pid.toString(), '/f', '/t'], { stdio: 'ignore' })
    } catch {}
    await sleep(1500)
    process.exit(process.exitCode || 0)
  }
}

runTests()
