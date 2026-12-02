import React from 'react'
import Image from 'next/image'
import { BarChart3, Cpu, Users } from 'lucide-react'
import { siteConfig } from '@/config/site'

export default function AboutSection() {
  const { about } = siteConfig

  const iconMap: Record<string, React.ReactNode> = {
    BarChart3: <BarChart3 className="w-6 h-6" />,
    Cpu: <Cpu className="w-6 h-6" />,
    Users: <Users className="w-6 h-6" />,
  }

  return (
    <section id="about" className="py-20 lg:py-28 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Team Photo & Mission Box */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <div className="relative">
              <div className="absolute -top-3 -left-3 sm:-top-4 sm:-left-4 w-full h-full rounded-3xl bg-forest-100 -z-10 transform -rotate-1" />
              <div className="rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-gray-100">
                <div className="relative w-full h-[360px] sm:h-[460px]">
                  <Image
                    src="/images/about-team.png"
                    alt="Tim Ahli Keberlanjutan GreenLoop Indonesia"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

              {/* Floating Mission Card */}
              <div className="absolute -bottom-6 -right-2 sm:-right-4 bg-forest-800 text-white p-5 rounded-2xl shadow-xl max-w-xs border border-forest-700">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emeraldAccent animate-ping" />
                  <span className="text-xs font-bold uppercase tracking-wider text-forest-200">
                    Misi Utama
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-medium leading-snug text-gray-100">
                  {about.mission}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: About Story & 3 Key Strengths */}
          <div className="lg:col-span-7 order-1 lg:order-2 space-y-8">
            <div>
              <p className="text-xs font-bold text-forest-700 uppercase tracking-widest mb-2">
                {about.badge}
              </p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-forest-950 tracking-tight leading-tight">
                {about.headline}
              </h2>
              <p className="mt-4 text-base sm:text-lg text-gray-600 leading-relaxed">
                {about.story}
              </p>
            </div>

            {/* 3 Strengths */}
            <div className="space-y-4 pt-2">
              {about.strengths.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-surfaceAlt border border-gray-100 hover:border-forest-200 hover:shadow-sm transition-all"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center">
                    {iconMap[item.icon] || <Cpu className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-forest-950">{item.title}</h3>
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

