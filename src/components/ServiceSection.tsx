import React from 'react'
import Link from 'next/link'
import {
  Building2,
  MonitorSmartphone,
  Sprout,
  Recycle,
  FileCheck2,
  HeartHandshake,
  ArrowRight,
  Calendar,
} from 'lucide-react'
import { siteConfig } from '@/config/site'

export default function ServiceSection() {
  const { services } = siteConfig

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val)
  }

  const iconMap: Record<string, React.ReactNode> = {
    Building2: <Building2 className="w-7 h-7" />,
    MonitorSmartphone: <MonitorSmartphone className="w-7 h-7" />,
    Sprout: <Sprout className="w-7 h-7" />,
    Recycle: <Recycle className="w-7 h-7" />,
    FileCheck2: <FileCheck2 className="w-7 h-7" />,
    HeartHandshake: <HeartHandshake className="w-7 h-7" />,
  }

  return (
    <section id="services" className="py-20 lg:py-28 bg-surfaceAlt border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs font-bold text-forest-700 uppercase tracking-widest mb-2">
            Layanan Komprehensif
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-forest-950 tracking-tight">
            Solusi Pengelolaan Limbah Terpadu untuk Masa Depan Bersih
          </h2>
          <p className="mt-4 text-base text-gray-600">
            Pilihan layanan tersertifikasi yang dirancang khusus untuk memenuhi standar keberlanjutan bisnis dan pelestarian lingkungan Anda.
          </p>
        </div>

        {/* 6 Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-2xl p-8 border border-gray-200/70 shadow-sm hover:shadow-xl hover:border-forest-300 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-forest-50 border border-forest-100 text-forest-800 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-forest-800 group-hover:text-white transition-all duration-300">
                  {iconMap[service.icon] || <Recycle className="w-7 h-7" />}
                </div>
                <h3 className="text-xl font-bold text-forest-950 group-hover:text-forest-800 transition-colors">
                  {service.title}
                </h3>
                <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs font-semibold text-gray-500">
                  <span>{service.tag}</span>
                  <span className="font-bold text-forest-800">{formatRupiah(service.depositAmount)}</span>
                </div>
                <Link
                  href={`/booking?service=${service.id}`}
                  className="w-full py-2.5 px-4 rounded-xl bg-forest-50 hover:bg-forest-800 text-forest-800 hover:text-white text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 group-hover:bg-leaf group-hover:text-white"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Jadwalkan Penjemputan</span>
                  <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

