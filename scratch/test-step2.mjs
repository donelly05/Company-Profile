import { spawn } from 'child_process'

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function runTests() {
  console.log('1. Starting production server on port 3000...')
  const proc = spawn('npm.cmd', ['start'], { stdio: 'inherit', shell: true })

  // Wait 4 seconds for server to start
  await sleep(4000)

  try {
    const baseUrl = 'http://localhost:3000'

    // Test 1: Invalid Login
    console.log('\n--- Test 1: Invalid Login ---')
    const badLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@gmail.com', password: 'wrongpassword' }),
    })
    const badLoginData = await badLoginRes.json()
    console.log('Status:', badLoginRes.status, 'Result:', badLoginData)
    if (badLoginRes.status === 401 && !badLoginData.success) {
      console.log('✅ PASS: Invalid login properly rejected.')
    } else {
      throw new Error('FAIL: Invalid login test failed.')
    }

    // Test 2: Valid Admin Login
    console.log('\n--- Test 2: Valid Admin Login (admin@gmail.com / 123456) ---')
    const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@gmail.com', password: '123456' }),
    })
    const adminLoginData = await adminLoginRes.json()
    const setCookie = adminLoginRes.headers.get('set-cookie')
    console.log('Status:', adminLoginRes.status, 'User:', adminLoginData.user)
    if (adminLoginRes.status === 200 && adminLoginData.success && setCookie) {
      console.log('✅ PASS: Admin login successful & session cookie issued.')
    } else {
      throw new Error('FAIL: Admin login test failed.')
    }

    const adminCookie = setCookie.split(';')[0]

    // Test 3: Standard User Register
    console.log('\n--- Test 3: Standard User Registration ---')
    const testEmail = `user_${Date.now()}@test.com`
    const registerRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Testing User', email: testEmail, password: 'password123' }),
    })
    const registerData = await registerRes.json()
    const userCookieHeader = registerRes.headers.get('set-cookie')
    console.log('Status:', registerRes.status, 'User:', registerData.user)
    if (registerRes.status === 200 && registerData.success && registerData.user.role_name === 'user') {
      console.log('✅ PASS: Standard user registered with role "user".')
    } else {
      throw new Error('FAIL: Standard user registration failed.')
    }

    const userCookie = userCookieHeader.split(';')[0]

    // Test 4: RBAC Check - User blocked from accessing Admin API
    console.log('\n--- Test 4: RBAC Authorization Check ---')
    const userAccessAdminRes = await fetch(`${baseUrl}/api/admin/users`, {
      headers: { Cookie: userCookie },
    })
    console.log('User accessing /api/admin/users status:', userAccessAdminRes.status)
    if (userAccessAdminRes.status === 403) {
      console.log('✅ PASS: Standard user correctly blocked from admin endpoints (403 Forbidden).')
    } else {
      throw new Error('FAIL: RBAC failed, expected 403.')
    }

    // Test 5: Admin fetches Users & Roles
    console.log('\n--- Test 5: Admin fetches Users and Roles ---')
    const adminUsersRes = await fetch(`${baseUrl}/api/admin/users`, {
      headers: { Cookie: adminCookie },
    })
    const adminUsersData = await adminUsersRes.json()
    console.log('Total users retrieved by admin:', adminUsersData.data.length)
    if (adminUsersRes.status === 200 && adminUsersData.data.length >= 2) {
      console.log('✅ PASS: Admin retrieved user list successfully.')
    } else {
      throw new Error('FAIL: Admin user list retrieval failed.')
    }

    // Test 6: CRUD News - Admin creates an article
    console.log('\n--- Test 6: CRUD News - Create Article ---')
    const uniqueTs = Date.now()
    const newArticleTitle = `Fasilitas Daur Ulang Baru ${uniqueTs} di Jawa Barat`
    const createNewsRes = await fetch(`${baseUrl}/api/admin/news`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: newArticleTitle,
        excerpt: 'GreenLoop memperluas jangkauan operasional pengolahan limbah industri.',
        content: 'Fasilitas baru ini sanggup memproses 200 ton material daur ulang setiap harinya.',
        thumbnail_path: '/images/hero-facility.png',
        status: 'published',
      }),
    })
    const createNewsData = await createNewsRes.json()
    console.log('Create News Status:', createNewsRes.status, 'Data:', createNewsData.data?.id)
    if (createNewsRes.status === 200 && createNewsData.success) {
      console.log('✅ PASS: Article created successfully.')
    } else {
      throw new Error('FAIL: Article creation failed.')
    }

    const createdArticleId = createNewsData.data.id

    // Test 7: Public API News check
    console.log('\n--- Test 7: Public News API Verification ---')
    const publicNewsRes = await fetch(`${baseUrl}/api/news`)
    const publicNewsData = await publicNewsRes.json()
    const foundArticle = publicNewsData.data.find((a) => a.id === createdArticleId)
    if (foundArticle) {
      console.log('✅ PASS: New article is immediately live on public API & landing page!')
    } else {
      throw new Error('FAIL: New article not found in public news.')
    }

    // Test 8: Clean up test article
    console.log('\n--- Test 8: Clean up test article ---')
    const delRes = await fetch(`${baseUrl}/api/admin/news?id=${createdArticleId}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    })
    console.log('Delete status:', delRes.status)
    if (delRes.status === 200) {
      console.log('✅ PASS: Test article deleted successfully.')
    }

    console.log('\n🎉 ALL STEP 2 INTEGRATION TESTS PASSED 100%!')
  } finally {
    proc.kill('SIGTERM')
    // Ensure on Windows process tree is stopped
    spawn('taskkill', ['/pid', proc.pid.toString(), '/f', '/t'], { stdio: 'ignore' })
  }
}

runTests().catch((err) => {
  console.error('\n❌ Test Error:', err)
  process.exit(1)
})
