'use client'

import React, { useState } from 'react'
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react'
import { siteConfig } from '@/config/site'

export default function ContactSection() {
  const { contact } = siteConfig

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'Manajemen Sampah Korporasi & Komersial',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Simulate sending form
    setTimeout(() => {
      setLoading(false)
      setSubmitted(true)
    }, 600)
  }

  return (
    <section id="contact" className="py-20 lg:py-28 bg-surfaceAlt border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-bold text-forest-700 uppercase tracking-widest mb-2">
            Hubungi Kami
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-forest-950 tracking-tight">
            Mari Bersinergi Mewujudkan Operasional Bebas Sampah
          </h2>
          <p className="mt-3 text-base text-gray-600">
            Tim konsultan lingkungan dan logistik GreenLoop siap membantu audit limbah perusahaan Anda dalam waktu 24 jam kerja.
          </p>
        </div>

        {/* 2 Column Layout: Form & Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Column: Contact Details + Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border border-gray-200/80 shadow-md flex flex-col justify-between">
            <div>
              {/* Quick Contact Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-8 mb-8 border-b border-gray-100">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      Kantor Pusat
                    </h4>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5 leading-snug">
                      {contact.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      Telepon & WhatsApp
                    </h4>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5">
                      {contact.phone}
                    </p>
                    <a
                      href={contact.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-emeraldAccent hover:underline inline-block mt-0.5"
                    >
                      WA: {contact.whatsapp}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      Email Resmi
                    </h4>
                    <p className="text-sm font-semibold text-gray-800 mt-0.5">
                      {contact.emailPartnership}
                    </p>
                    <p className="text-xs text-gray-500">{contact.emailSupport}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      Jam Operasional
                    </h4>
                    <p className="text-xs sm:text-sm font-semibold text-gray-800 mt-0.5 leading-snug">
                      {contact.operationalHours}
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Heading */}
              <h3 className="text-lg font-bold text-forest-950 mb-4">
                Kirim Pesan / Permintaan Kerjasama
              </h3>

              {submitted ? (
                <div className="p-6 bg-forest-50 border border-forest-200 rounded-2xl flex items-start gap-3 text-forest-900 animate-in fade-in">
                  <CheckCircle2 className="w-6 h-6 text-emeraldAccent flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-base">Terima Kasih! Pesan Anda Telah Terkirim</h4>
                    <p className="text-sm text-forest-800 mt-1">
                      Tim konsultan GreenLoop akan menghubungi Anda dalam waktu 1x24 jam kerja melalui email atau WhatsApp.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-3 text-xs font-bold text-forest-800 underline hover:text-forest-950"
                    >
                      Kirim pesan lain
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="block text-xs font-semibold text-gray-700 mb-1">
                        Nama Lengkap *
                      </label>
                      <input
                        id="name"
                        type="text"
                        required
                        placeholder="Budi Santoso"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 focus:border-forest-800 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-xs font-semibold text-gray-700 mb-1">
                        Email Perusahaan / Pribadi *
                      </label>
                      <input
                        id="email"
                        type="email"
                        required
                        placeholder="budi@perusahaan.co.id"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 focus:border-forest-800 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="phone" className="block text-xs font-semibold text-gray-700 mb-1">
                        Nomor Telepon / WhatsApp *
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        required
                        placeholder="08123456789"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 focus:border-forest-800 transition-all"
                      />
                    </div>
                    <div>
                      <label htmlFor="service" className="block text-xs font-semibold text-gray-700 mb-1">
                        Jenis Layanan yang Dibutuhkan
                      </label>
                      <select
                        id="service"
                        value={formData.service}
                        onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 focus:border-forest-800 transition-all bg-white"
                      >
                        <option>Manajemen Sampah Korporasi & Komersial</option>
                        <option>Daur Ulang Sampah Elektronik (E-Waste)</option>
                        <option>Pengomposan Limbah Organik Skala Industri</option>
                        <option>Upcycling & Pengolahan Plastik Sirkular</option>
                        <option>Konsultasi Keberlanjutan & Audit ESG</option>
                        <option>Edukasi & Waste-Station Komunitas</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-xs font-semibold text-gray-700 mb-1">
                      Pesan / Estimasi Volume Limbah
                    </label>
                    <textarea
                      id="message"
                      rows={3}
                      placeholder="Tuliskan kebutuhan operasional Anda atau estimasi tonase per bulan..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-forest-800 focus:border-forest-800 transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-sm font-bold text-white bg-forest-800 hover:bg-forest-700 active:bg-forest-900 rounded-xl shadow transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-forest-800 disabled:opacity-50"
                  >
                    {loading ? (
                      'Mengirim...'
                    ) : (
                      <>
                        Kirim Pesan Sekarang
                        <Send className="ml-2 w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Google Maps Embed */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-4 sm:p-5 border border-gray-200/80 shadow-md flex flex-col justify-between">
            <div className="relative w-full h-[360px] sm:h-[420px] lg:h-[460px] rounded-2xl overflow-hidden border border-gray-200 bg-gray-50">
              <iframe
                title="Peta Lokasi Kantor Pusat GreenLoop"
                src={contact.mapsEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full"
              />
            </div>

            {/* Direct Map Link Pill */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-1">
              <div>
                <p className="text-xs font-bold text-gray-900">GreenLoop Operational HQ</p>
                <p className="text-[11px] text-gray-500">Jakarta Selatan, DKI Jakarta</p>
              </div>
              <a
                href={contact.mapsDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-forest-800 bg-forest-50 hover:bg-forest-100 border border-forest-200 rounded-xl transition-colors"
              >
                Buka di Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

