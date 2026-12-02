import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { siteConfig } from '@/config/site'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-forest-950 text-gray-300 pt-16 pb-12 border-t border-forest-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-forest-900/80">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white px-3 py-2 rounded-xl inline-block w-fit">
              <div className="relative h-10 w-44">
                <Image
                  src={siteConfig.logo}
                  alt={`${siteConfig.name} Logo`}
                  fill
                  className="object-contain"
                />
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed max-w-sm">
              {siteConfig.description}
            </p>
            <div className="pt-2 text-xs text-forest-300">
              <span className="font-semibold text-white">Sertifikasi:</span> ISO 14001:2015 Environmental Management & ISO 45001 K3.
            </div>
          </div>

          {/* Quick Links 1: Layanan */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Layanan
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link href="#services" className="hover:text-white transition-colors">
                  Sampah Komersial
                </Link>
              </li>
              <li>
                <Link href="#services" className="hover:text-white transition-colors">
                  Daur Ulang E-Waste
                </Link>
              </li>
              <li>
                <Link href="#services" className="hover:text-white transition-colors">
                  Biokonversi Organik
                </Link>
              </li>
              <li>
                <Link href="#services" className="hover:text-white transition-colors">
                  Upcycling Plastik
                </Link>
              </li>
              <li>
                <Link href="#services" className="hover:text-white transition-colors">
                  Audit Kepatuhan ESG
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links 2: Navigasi */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Perusahaan
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link href="#hero" className="hover:text-white transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="#about" className="hover:text-white transition-colors">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="#news" className="hover:text-white transition-colors">
                  Kabar & Artikel
                </Link>
              </li>
              <li>
                <Link href="#contact" className="hover:text-white transition-colors">
                  Hubungi Kami
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors font-semibold text-emeraldAccent-light">
                  Portal Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Hubungi Kami */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Kantor
            </h4>
            <p className="text-xs text-gray-400 leading-relaxed">
              {siteConfig.contact.address}
            </p>
            <p className="mt-3 text-xs text-emeraldAccent-light font-bold">
              {siteConfig.contact.phone}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              {siteConfig.contact.emailPartnership}
            </p>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {currentYear} {siteConfig.name}. Hak Cipta Dilindungi Undang-Undang.</p>
          <p className="text-gray-400">
            Didesain dengan presisi sirkular untuk masa depan bumi Indonesia.
          </p>
        </div>
      </div>
    </footer>
  )
}

