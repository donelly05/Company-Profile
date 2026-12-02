'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { ArrowRight, Calendar, User, X } from 'lucide-react'
import { siteConfig } from '@/config/site'

interface DisplayArticle {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  thumbnail: string
  date: string
  category: string
  author: string
}

export default function NewsSection() {
  const [articles, setArticles] = useState<DisplayArticle[]>(siteConfig.initialNews)
  const [selectedArticle, setSelectedArticle] = useState<DisplayArticle | null>(null)

  useEffect(() => {
    fetch('/api/news')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          const mapped: DisplayArticle[] = data.data.map((item: any, idx: number) => ({
            id: item.id || `news-${idx}`,
            title: item.title,
            slug: item.slug,
            excerpt: item.excerpt,
            content: item.content,
            thumbnail: item.thumbnail_path || '/images/hero-facility.png',
            date: item.created_at
              ? new Date(item.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Terbaru',
            category: item.category || 'Wawasan',
            author: item.author_name || 'Tim GreenLoop',
          }))
          setArticles(mapped)
        }
      })
      .catch(() => {
        // Fallback to static articles
      })
  }, [])

  return (
    <section id="news" className="py-20 lg:py-28 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-forest-700 uppercase tracking-widest mb-2">
              Kabar & Artikel Terkini
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-forest-950 tracking-tight">
              Wawasan Keberlanjutan & Aksi Nyata
            </h2>
            <p className="mt-2 text-base text-gray-600">
              Ikuti perkembangan regulasi hijau, inovasi teknologi daur ulang, dan agenda lingkungan hidup terbaru di Indonesia.
            </p>
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.map((article) => (
            <article
              key={article.id}
              className="bg-surfaceAlt rounded-2xl overflow-hidden border border-gray-200/80 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group cursor-pointer"
              onClick={() => setSelectedArticle(article)}
            >
              <div className="relative h-52 overflow-hidden bg-gray-100">
                <Image
                  src={article.thumbnail}
                  alt={article.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 left-4 bg-forest-900/80 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full z-10">
                  {article.category}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 mb-2">
                    <Calendar className="w-3.5 h-3.5 text-forest-700" />
                    <time>{article.date}</time>
                  </div>
                  <h3 className="text-lg font-bold text-forest-950 group-hover:text-forest-700 transition-colors line-clamp-2 leading-snug">
                    {article.title}
                  </h3>
                  <p className="mt-3 text-sm text-gray-600 line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200/60 flex items-center justify-between">
                  <span className="inline-flex items-center text-sm font-bold text-forest-800 group-hover:text-emeraldAccent transition-colors">
                    Baca Selengkapnya
                    <ArrowRight className="w-4 h-4 ml-1.5 transform group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Article Detail Modal */}
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 relative p-6 sm:p-8">
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="absolute top-5 right-5 p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 focus:outline-none"
                aria-label="Tutup detail berita"
              >
                <X className="w-5 h-5" />
              </button>

              <span className="inline-block bg-forest-100 text-forest-800 text-xs font-bold px-3 py-1 rounded-full mb-3">
                {selectedArticle.category}
              </span>

              <h3 className="text-xl sm:text-2xl font-extrabold text-forest-950 mb-3 leading-snug">
                {selectedArticle.title}
              </h3>

              <div className="flex items-center gap-4 text-xs text-gray-500 pb-4 mb-4 border-b border-gray-100">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-forest-700" />
                  {selectedArticle.date}
                </span>
                <span className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-forest-700" />
                  {selectedArticle.author}
                </span>
              </div>

              <div className="relative w-full h-64 rounded-2xl overflow-hidden mb-6 bg-gray-100">
                <Image
                  src={selectedArticle.thumbnail}
                  alt={selectedArticle.title}
                  fill
                  className="object-cover"
                />
              </div>

              <p className="text-gray-700 leading-relaxed text-sm sm:text-base whitespace-pre-line">
                {selectedArticle.content}
              </p>

              <div className="mt-8 pt-4 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="px-6 py-2.5 text-sm font-bold text-white bg-forest-800 hover:bg-forest-700 rounded-xl"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
