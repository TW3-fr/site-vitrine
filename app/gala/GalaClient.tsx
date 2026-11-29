'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion, type Variants } from 'motion/react'
import { ArrowRight, Presentation } from 'lucide-react'
import { WaysToGive } from './WaysToGive'
import { LiveTotal } from './LiveTotal'

// présentation détaillée pour le public (les slides simplifiées sont projetées en salle)
const PROJECT_URL = 'https://tw3.fr/escale-complet/'

// Anciennes (01-14) et nouvelles (15-29) photos alternées pour varier les ambiances.
const PHOTO_ORDER = [1, 15, 5, 16, 2, 17, 6, 18, 4, 19, 12, 20, 3, 21, 9, 22, 13, 23, 10, 24, 7, 25, 11, 26, 8, 27, 14, 28, 29]
const PHOTOS = PHOTO_ORDER.map((n) => `/gala/bg-${String(n).padStart(2, '0')}.jpg`)
const SLIDE_MS = 7000

const EASE = [0.22, 1, 0.36, 1] as const

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.25 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
}

export function GalaClient() {
  const [slide, setSlide] = useState(0)
  const reduce = useReducedMotion()

  useEffect(() => {
    const rotate = setInterval(() => setSlide((s) => (s + 1) % PHOTOS.length), SLIDE_MS)
    return () => clearInterval(rotate)
  }, [])

  return (
    <main className={`gala relative min-h-[100svh] overflow-hidden text-[#fffdd1]`}>
      {/* Fond : fondu enchaîné lent des photos */}
      <div className="absolute inset-0" aria-hidden>
        {PHOTOS.map((src, i) => {
          const active = i === slide
          const near =
            active || i === (slide + 1) % PHOTOS.length || i === (slide - 1 + PHOTOS.length) % PHOTOS.length
          return (
            <div
              key={src}
              className={`gala-photo ${active ? 'is-active' : ''}`}
              style={near ? { backgroundImage: `url("${src}")` } : undefined}
            />
          )
        })}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(122,52,119,0.62),rgba(57,20,87,0.88)_55%,rgba(20,6,32,0.96))]" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#140620]/80 to-transparent" />
      </div>

      <motion.div
        variants={container}
        initial={reduce ? 'show' : 'hidden'}
        animate="show"
        className="relative z-10 mx-auto flex min-h-[100svh] max-w-5xl flex-col px-6 py-8 sm:px-10"
      >
        <motion.header variants={item} className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 opacity-90 transition-opacity duration-300 hover:opacity-100">
            <img src="/logos/logo-2027.png" alt="Institut TW3" className="h-14 w-auto drop-shadow-[0_2px_12px_rgba(20,6,32,0.5)]" />
          </Link>
          <span className="rounded-full border border-[#fffdd1]/30 px-4 py-1 font-sans text-xs uppercase tracking-[0.25em] text-[#fffdd1]/80">
            Gala 2026
          </span>
        </motion.header>

        <h1 className="sr-only">Soutenir l&apos;Escale</h1>

        {/* Total collecté en direct (dons et promesses confondus) */}
        <motion.div variants={item} className="mt-4">
          <LiveTotal />
        </motion.div>

        {/* Les trois façons de donner, visibles dès l'ouverture */}
        <motion.div variants={item} className="mt-6">
          <WaysToGive />
        </motion.div>

        {/* Découvrir le projet */}
        <motion.a
          variants={item}
          href={PROJECT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-4 flex flex-col overflow-hidden rounded-3xl border border-[#e5c77c]/60 bg-[#391457]/60 text-left shadow-[0_20px_60px_-25px_rgba(229,199,124,0.45)] backdrop-blur-md transition-[transform,border-color] duration-500 ease-out hover:-translate-y-0.5 hover:border-[#e5c77c] sm:flex-row"
        >
          <div className="relative aspect-[5/2] overflow-hidden sm:aspect-auto sm:w-2/5">
            <img src="/escale/assets/s1-bg.jpg" alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
            <div className="absolute inset-0 bg-[#2a0f40]/60" />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-serif text-5xl italic text-[#fffdd1]">L&apos;Escale</span>
              <span className="mt-1 font-sans text-[11px] uppercase tracking-[0.25em] text-[#e9c6e6]">Maison étudiante · Paris</span>
            </div>
          </div>
          <div className="flex flex-1 flex-col p-5 sm:p-6">
            <p className="flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-[#e5c77c]">
              <Presentation className="h-4 w-4" aria-hidden /> La présentation
            </p>
            <h2 className="mt-2 font-sans text-xl font-semibold text-[#fffdd1]">Le projet en détail</h2>
            <p className="mt-1 font-sans text-sm text-[#fffdd1]/70">Le besoin, le local, le budget et la feuille de route.</p>
            <span className="mt-4 inline-flex items-center gap-2 self-start rounded-full bg-[#e5c77c] px-5 py-2.5 font-sans text-sm font-semibold text-[#2a0f40]">
              Feuilleter la présentation
              <ArrowRight className="h-4 w-4 transition-transform duration-500 ease-out group-hover:translate-x-1" aria-hidden />
            </span>
          </div>
        </motion.a>

        <div className="flex-1" />

        <motion.footer variants={item} className="mt-12 text-center font-sans text-xs text-[#fffdd1]/55">
          Institut TW3 · association loi 1901 · <Link href="/" className="underline underline-offset-2">tw3.fr</Link>
        </motion.footer>
      </motion.div>

      <style jsx global>{`
        .gala {
          background: #140620;
        }
        .gala-photo {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center 35%;
          opacity: 0;
          transform: scale(1.02);
          transition: opacity 2.6s cubic-bezier(0.4, 0, 0.2, 1), transform 9s linear;
          filter: saturate(0.85);
          will-change: opacity, transform;
        }
        .gala-photo.is-active {
          opacity: 1;
          transform: scale(1.08);
        }
        @media (prefers-reduced-motion: reduce) {
          .gala-photo,
          .gala-photo.is-active {
            transition: opacity 0.6s;
            transform: none;
          }
        }
      `}</style>
    </main>
  )
}
