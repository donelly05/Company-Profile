export interface ServiceItem {
  id: string
  title: string
  description: string
  tag: string
  icon: string
  depositAmount: number
}

export interface NewsItem {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  date: string
  category: string
  thumbnail: string
  author: string
}

export const siteConfig = {
  name: 'GreenLoop',
  tagline: 'Inovasi Sirkular Indonesia',
  field: 'Pengelolaan Limbah & Daur Ulang Berkelanjutan',
  description:
    'Membantu mengurangi pencemaran lingkungan dengan mengubah sampah menjadi sesuatu yang lebih bernilai dan bermanfaat.',
  logo: '/images/logo.png',
  
  contact: {
    address: 'GreenLoop Tower Lt. 12, Jl. TB Simatupang No. 88, Cilandak, Jakarta Selatan 12430',
    phone: '+62 21 7890 1234',
    whatsapp: '+62 811 9876 5432',
    whatsappLink: 'https://wa.me/6281198765432',
    emailPartnership: 'kemitraan@greenloop.co.id',
    emailSupport: 'support@greenloop.co.id',
    operationalHours: 'Senin - Jumat: 08.00 - 17.00 WIB | Sabtu: 08.00 - 13.00 WIB',
    mapsDirectUrl: 'https://maps.app.goo.gl/v9JkJnaneWpkTmRf9',
    mapsEmbedUrl:
      'https://maps.google.com/maps?q=Jl.%20TB%20Simatupang%20No.%2088,%20Cilandak,%20Jakarta%20Selatan&t=&z=15&ie=UTF8&iwloc=&output=embed',
  },

  qris: {
    image: '/images/qris-placeholder.svg',
    merchantName: 'GREENLOOP INDONESIA',
    nmid: 'ID10202611987654',
    instructions: [
      'Buka aplikasi m-Banking (BCA, Mandiri, BRI, BNI) atau e-Wallet (GoPay, OVO, ShopeePay, DANA).',
      'Pilih menu Bayar / Scan menggunakan QRIS.',
      'Arahkan kamera ponsel Anda ke kode QRIS di atas.',
      'Pastikan nama merchant tertera: GREENLOOP INDONESIA.',
      'Periksa nominal pembayaran sesuai total tiket deposit.',
      'Selesaikan transaksi dan simpan bukti transfer digital Anda.',
    ],
  },

  hero: {
    badge: 'Inovasi Sirkular Indonesia',
    title: 'Ubah Limbah Jadi Nilai Nyata untuk Masa Depan Bumi',
    subtitle:
      'GreenLoop menghadirkan ekosistem manajemen sampah cerdas, terintegrasi, dan 100% bertanggung jawab bagi korporasi, kawasan industri, serta komunitas perkotaan.',
    primaryCta: 'Mulai Konsultasi Gratis',
    secondaryCta: 'Lihat Layanan Kami',
    metrics: [
      { value: '120K+', label: 'Ton Sampah Terdiversi' },
      { value: '94.8%', label: 'Tingkat Daur Ulang' },
      { value: '250+', label: 'Mitra Korporasi & Kota' },
    ],
    certificationBadge: {
      title: 'Sertifikasi Zero-Waste to Landfill',
      subtitle: 'Standar ISO 14001 & Audit Jejak Karbon Real-Time',
      status: 'Terverifikasi',
    },
  },

  about: {
    badge: 'Tentang GreenLoop',
    headline: 'Pelopor Pengelolaan Sampah Cerdas Berbasis Transparansi & Sirkularitas',
    story:
      'Didirikan sejak tahun 2018 di Jakarta, GreenLoop bertransformasi dari inisiatif daur ulang lokal menjadi mitra strategis nasional dalam pengelolaan limbah end-to-end. Kami menggabungkan infrastruktur fasilitas pemilahan mutakhir, kepatuhan regulasi lingkungan hidup yang ketat, serta pemberdayaan tenaga kerja lokal untuk menutup siklus konsumsi dan memulihkan ekosistem alam.',
    mission:
      'Mewujudkan 100% ekonomi sirkular yang inklusif bagi seluruh lapisan masyarakat Indonesia.',
    strengths: [
      {
        title: 'Pelacakan Digital Transparan (End-to-End)',
        desc: 'Setiap kilogram sampah dipindai secara digital melalui dashboard pelaporan ESG, memastikan data keterlacakan yang akurat untuk audit kepatuhan perusahaan.',
        icon: 'BarChart3',
      },
      {
        title: 'Teknologi Pemilahan Otomatis Berkapasitas Tinggi',
        desc: 'Fasilitas ramah lingkungan terintegrasi dengan pemisah optik dan densitas tinggi yang sanggup memproses hingga 150 ton material daur ulang per hari tanpa residu ke TPA.',
        icon: 'Cpu',
      },
      {
        title: 'Pemberdayaan Bank Sampah & Tenaga Kerja Lokal',
        desc: 'Kami membina lebih dari 80 jaringan bank sampah dan komunitas pekerja pemilah lokal dengan jaminan kerja layak, asuransi kesehatan, serta pembagian keuntungan yang adil.',
        icon: 'Users',
      },
    ],
  },

  services: [
    {
      id: 'korporasi',
      title: 'Manajemen Sampah Korporasi & Komersial',
      description:
        'Penjemputan terjadwal, pemilahan di lokasi (on-site sorting), dan pengolahan limbah perkantoran, mal, serta perhotelan dengan audit keberlanjutan berkala.',
      tag: 'Program Zero-Waste Office',
      icon: 'Building2',
      depositAmount: 250000,
    },
    {
      id: 'ewaste',
      title: 'Daur Ulang Sampah Elektronik (E-Waste)',
      description:
        'Penanganan profesional perangkat elektronik usang, kabel, baterai, dan server dengan pemusnahan data bersertifikasi (data destruction) dan pemulihan logam berharga.',
      tag: 'Sertifikasi Pemusnahan Aman',
      icon: 'MonitorSmartphone',
      depositAmount: 200000,
    },
    {
      id: 'organik',
      title: 'Pengomposan Limbah Organik Skala Industri',
      description:
        'Konversi limbah makanan restoran dan perkebunan menjadi pupuk kompos bio-organik berkualitas tinggi melalui metode biokonversi Black Soldier Fly (BSF).',
      tag: 'Pupuk Organik Bersertifikat',
      icon: 'Sprout',
      depositAmount: 150000,
    },
    {
      id: 'plastik',
      title: 'Upcycling & Pengolahan Plastik Sirkular',
      description:
        'Pencacahan dan pembuatan pellet resin daur ulang (rPET, HDPE, PP) berkualitas industri murni yang siap diserap kembali oleh pabrik manufaktur kemasan.',
      tag: 'Standard Mutu Food-Grade',
      icon: 'Recycle',
      depositAmount: 200000,
    },
    {
      id: 'esg',
      title: 'Konsultasi Keberlanjutan & Audit ESG',
      description:
        'Pendampingan pemenuhan target Net Zero Emission, pembuatan dokumen Sustainability Report (GRI Standards), dan sertifikasi efisiensi material.',
      tag: 'Audit Kepatuhan PROPER',
      icon: 'FileCheck2',
      depositAmount: 500000,
    },
    {
      id: 'komunitas',
      title: 'Edukasi & Waste-Station Komunitas',
      description:
        'Penyediaan drop-point cerdas untuk perumahan dan kampus, diiringi lokakarya interaktif dan aktivasi insentif poin bagi warga yang aktif mendaur ulang.',
      tag: 'Program CSR & Komunitas',
      icon: 'HeartHandshake',
      depositAmount: 100000,
    },
  ],

  initialNews: [
    {
      id: '1',
      slug: 'greenloop-kumpulkan-25-ton-sampah-elektronik-pekan-peduli-bumi-jakarta',
      title: 'GreenLoop Kumpulkan 25 Ton Sampah Elektronik dalam Pekan Peduli Bumi Jakarta',
      excerpt:
        'Kolaborasi bersama dinas lingkungan hidup provinsi berhasil mengamankan puluhan ton perangkat elektronik beracun agar tidak mencemari saluran air kota.',
      content:
        'Program inisiatif pengumpulan limbah elektronik (e-waste) yang diinisiasi oleh GreenLoop bersama Dinas Lingkungan Hidup DKI Jakarta sukses mengumpulkan lebih dari 25 ton barang elektronik bekas selama sepekan pelaksanaan Pekan Peduli Bumi. Seluruh material diproses menggunakan standar pemilahan ramah lingkungan untuk mengekstraksi logam berharga dan mengisolasi komponen berbahaya seperti timbal dan merkuri secara aman.',
      category: 'Komunitas',
      thumbnail: '/images/news-ewaste.png',
      date: '14 Mei 2024',
      author: 'Tim Komunikasi GreenLoop',
    },
    {
      id: '2',
      slug: 'implementasi-sensor-optik-ai-di-pusat-daur-ulang-greenloop',
      title: 'Implementasi Sensor Optik AI di Pusat Daur Ulang Dongkrak Efisiensi Pemilahan hingga 98%',
      excerpt:
        'Teknologi visi komputer generasi terbaru mempermudah identifikasi polimer plastik secara instan, meningkatkan kemurnian bahan baku siap olah.',
      content:
        'Pusat fasilitas daur ulang utama GreenLoop resmi mengoperasikan lini penyortiran berteknologi Near-Infrared (NIR) yang didukung kecerdasan buatan. Sistem ini sanggup memilah polimer PET, HDPE, dan PP dalam hitungan milidetik dengan akurasi kemurnian mencapai 98.4%, meningkatkan kapasitas sirkularitas bahan daur ulang nasional.',
      category: 'Teknologi',
      thumbnail: '/images/hero-facility.png',
      date: '28 April 2024',
      author: 'Divisi Rekayasa & Inovasi',
    },
    {
      id: '3',
      slug: 'menavigasi-aturan-extended-producer-responsibility-epr-manufaktur',
      title: 'Menavigasi Aturan Extended Producer Responsibility (EPR): Panduan Komprehensif Bagi Manufaktur',
      excerpt:
        'Bagaimana produsen consumer goods di Indonesia dapat memenuhi kewajiban daur ulang kemasan pasca-konsumsi tanpa membebani biaya logistik berlebih.',
      content:
        'Pemerintah Indonesia semakin memperketat regulasi Extended Producer Responsibility (EPR) melalui Peraturan Menteri LHK No. P.75/2019. Panduan ini menguraikan langkah konkret bagi korporasi manufaktur dalam merancang peta jalan pengurangan sampah kemasan, bekerja sama dengan agregator terpercaya, dan melaporkan kemajuan audit secara transparan.',
      category: 'Regulasi',
      thumbnail: '/images/about-team.png',
      date: '10 April 2024',
      author: 'Konsultan Senior ESG GreenLoop',
    },
  ],
}

