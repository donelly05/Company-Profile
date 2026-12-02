import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { siteConfig } from '@/config/site'

export default function HeroSection() {
  const { hero } = siteConfig

  return (
    <section
      id="hero"
      className="relative pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-28 overflow-hidden bg-gradient-to-b from-surfaceAlt via-white to-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Text & Metrics */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-50 border border-forest-200/60 text-forest-800 text-xs font-semibold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-emeraldAccent animate-pulse" />
              {hero.badge}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-forest-950 tracking-tight leading-[1.12]">
              {hero.title}
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-gray-600 leading-relaxed max-w-xl">
              {hero.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-1">
              <Link
                href="#contact"
                className="inline-flex items-center justify-center px-7 py-3.5 text-base font-semibold text-white bg-forest-800 hover:bg-forest-700 active:bg-forest-900 rounded-xl shadow-md hover:shadow-lg transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-forest-800"
              >
                {hero.primaryCta}
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link
                href="#services"
                className="inline-flex items-center justify-center px-7 py-3.5 text-base font-semibold text-forest-800 bg-forest-50 hover:bg-forest-100 border border-forest-200/80 rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-forest-700"
              >
                {hero.secondaryCta}
              </Link>
            </div>

            {/* Metrics */}
            <div className="pt-6 border-t border-gray-200/80 grid grid-cols-3 gap-4 sm:gap-6">
              {hero.metrics.map((metric, idx) => (
                <div key={idx}>
                  <p className="text-2xl sm:text-3xl font-black text-forest-800">{metric.value}</p>
                  <p className="text-xs text-gray-500 font-medium mt-1 leading-snug">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Hero Facility Image */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-gray-100">
              <div className="relative w-full h-[340px] sm:h-[440px] lg:h-[480px]">
                <Image
                  src="/images/hero-facility.png"
                  alt="Fasilitas Pengolahan & Daur Ulang Modern GreenLoop"
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-700 ease-out"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Floating Card Pill */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-white/60 shadow-lg flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-forest-100 flex items-center justify-center text-forest-800 flex-shrink-0">
                    <ShieldCheck className="w-6 h-6 text-forest-700" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900">
                      {hero.certificationBadge.title}
                    </h4>
                    <p className="text-[11px] sm:text-xs text-gray-500 line-clamp-1">
                      {hero.certificationBadge.subtitle}
                    </p>
                  </div>
                </div>
                <span className="flex-shrink-0 inline-flex text-[11px] sm:text-xs font-bold text-forest-700 bg-forest-50 px-2.5 py-1 rounded-full border border-forest-200">
                  {hero.certificationBadge.status}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

