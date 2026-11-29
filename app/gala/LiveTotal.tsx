'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Check } from 'lucide-react'

// Même base Firestore que l'écran /gala-direct : collection publique « dons » (montants seulement,
// les coordonnées sont dans « prive ») et objectif dans « gala/config ».
const FIREBASE = {
  apiKey: 'AIzaSyDTLlvFOVV36lMTtCIroiDAxHoD5XaHlNI',
  authDomain: 'tw3-gala-escale-2026.firebaseapp.com',
  projectId: 'tw3-gala-escale-2026',
  storageBucket: 'tw3-gala-escale-2026.firebasestorage.app',
  messagingSenderId: '698661094188',
  appId: '1:698661094188:web:c9469b51a5d19bbc522289',
}
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/'
const DEFAULT_GOAL = 100_000

// Paliers bonus : identiques à ceux de l'écran /gala-direct (fixes, non stockés dans Firestore)
const BONUS = [
  { montant: 105_000, nom: '10 étudiants parrainés' },
  { montant: 120_000, nom: 'L’espace événements équipé' },
  { montant: 200_000, nom: 'Un nouveau local (horizon 2028)' },
]

const NNBSP = ' '
const eur = (n: number) => `${Math.round(n).toLocaleString('fr-FR').replace(/\s/g, NNBSP)} €`
const keur = (n: number) => `${Math.round(n / 1000)}${NNBSP}k€`

type Sums = { dons: number; promesses: number }

export function LiveTotal() {
  const [sums, setSums] = useState<Sums | null>(null)
  const [goal, setGoal] = useState(DEFAULT_GOAL)
  const reduce = useReducedMotion()

  useEffect(() => {
    let unsubs: Array<() => void> = []
    let cancelled = false
    ;(async () => {
      try {
        const [app, fs] = await Promise.all([
          import(/* webpackIgnore: true */ `${SDK}firebase-app.js`),
          import(/* webpackIgnore: true */ `${SDK}firebase-firestore.js`),
        ])
        if (cancelled) return
        const a = app.getApps().length ? app.getApp() : app.initializeApp(FIREBASE)
        const db = fs.getFirestore(a)
        unsubs = [
          fs.onSnapshot(fs.collection(db, 'dons'), (q: { docs: Array<{ data: () => { montant?: unknown; type?: unknown } }> }) => {
            const s = { dons: 0, promesses: 0 }
            for (const d of q.docs) {
              const x = d.data()
              const m = Number(x.montant) || 0
              if (x.type === 'promesse') s.promesses += m
              else s.dons += m
            }
            setSums(s)
          }),
          fs.onSnapshot(fs.doc(db, 'gala/config'), (d: { exists: () => boolean; data: () => { objectif?: unknown } }) => {
            const o = d.exists() ? Number(d.data().objectif) : 0
            if (o > 0) setGoal(o)
          }),
        ]
      } catch {
        // hors ligne ou SDK injoignable : le bloc reste en attente, le reste de la page fonctionne
      }
    })()
    return () => {
      cancelled = true
      unsubs.forEach((u) => u())
    }
  }, [])

  const total = sums ? sums.dons + sums.promesses : 0
  const bonus = BONUS.filter((b) => b.montant > goal)
  const bonusMode = sums !== null && total >= goal && bonus.length > 0

  // Jauge : sur l'objectif, puis (objectif atteint) objectif à 40 % et paliers bonus à intervalles réguliers
  const stops = bonusMode ? [0, goal, ...bonus.map((b) => b.montant)] : [0, goal]
  const fracs = bonusMode ? [0, 0.4, ...bonus.map((_, i) => 0.4 + (0.6 * (i + 1)) / bonus.length)] : [0, 1]
  const pos = (v: number) => {
    if (v >= stops[stops.length - 1]) return 100
    for (let i = 1; i < stops.length; i++)
      if (v <= stops[i]) return 100 * (fracs[i - 1] + ((fracs[i] - fracs[i - 1]) * (v - stops[i - 1])) / (stops[i] - stops[i - 1]))
    return 100
  }
  const marks = bonusMode
    ? [{ montant: goal, label: keur(goal) }, ...bonus.map((b) => ({ montant: b.montant, label: keur(b.montant) }))]
    : []
  const next = bonus.find((b) => b.montant > total)
  const reached = bonus.filter((b) => b.montant <= total)
  const t = { duration: reduce ? 0 : 1.2, ease: [0.22, 1, 0.36, 1] as const }

  return (
    <div className="mx-auto w-full max-w-3xl text-center" aria-live="polite">
      <p className="flex items-center justify-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.3em] text-[#e9c6e6]">
        <span className="relative flex h-2 w-2" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff8fa3] opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff8fa3]" />
        </span>
        Déjà réunis · en direct
      </p>
      <p className="mt-2 font-sans text-5xl font-bold tabular-nums tracking-tight leading-none text-[#fffdd1] sm:text-7xl">
        {sums === null ? '…' : eur(total)}
      </p>

      {bonusMode && (
        <p className="mt-3 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-[#e5c77c]/60 bg-[#e5c77c]/15 px-4 py-1.5 font-sans text-sm font-semibold text-[#fffdd1]">
          <Check className="h-4 w-4 text-[#e5c77c]" aria-hidden />
          Premier palier de {eur(goal)} atteint
          <span className="font-medium text-[#fffdd1]/85">· cap sur les paliers bonus</span>
        </p>
      )}

      {/* Jauge : dons (plein) + promesses (hachuré) */}
      <div className={`relative ${bonusMode ? 'mb-6 mt-5' : 'mt-4'}`}>
        <div
          className="relative h-3 overflow-hidden rounded-full bg-[#fffdd1]/15"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={stops[stops.length - 1]}
          aria-valuenow={total}
          aria-label="Progression de la collecte"
        >
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-[repeating-linear-gradient(135deg,#e5c77c_0_6px,rgba(229,199,124,0.35)_6px_11px)]"
            initial={false}
            animate={{ width: `${sums ? pos(total) : 0}%` }}
            transition={t}
          />
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#e5c77c] to-[#fffdd1]"
            initial={false}
            animate={{ width: `${sums ? pos(sums.dons) : 0}%` }}
            transition={t}
          />
        </div>
        {marks.map((m) => {
          const ok = total >= m.montant
          const p = pos(m.montant)
          return (
            <div key={m.montant} className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: `${p}%` }}>
              <span
                className={`grid h-3 w-3 place-items-center rounded-full border-2 ${
                  ok ? 'border-[#e5c77c] bg-[#e5c77c]' : 'border-[#fffdd1]/60 bg-[#2a0f40]'
                }`}
              />
              <span
                className={`mt-1 whitespace-nowrap font-sans text-[11px] font-semibold tabular-nums ${ok ? 'text-[#e5c77c]' : 'text-[#fffdd1]/60'} ${
                  p >= 99 ? '-translate-x-1/3' : ''
                }`}
              >
                {ok && '✓ '}
                {m.label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Dons / promesses */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-sans text-sm font-medium text-[#fffdd1]/90">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-[#e5c77c] to-[#fffdd1]" aria-hidden />
          Dons reçus <b className="tabular-nums text-[#fffdd1]">{sums ? eur(sums.dons) : '…'}</b>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[repeating-linear-gradient(135deg,#e5c77c_0_2px,rgba(229,199,124,0.35)_2px_4px)]" aria-hidden />
          Promesses <b className="tabular-nums text-[#fffdd1]">{sums ? eur(sums.promesses) : '…'}</b>
        </span>
        {!bonusMode && sums && (
          <span className="text-[#fffdd1]/60">
            sur un objectif de {eur(goal)} · {Math.floor((100 * total) / goal)}&nbsp;%
          </span>
        )}
      </div>

      {bonusMode && (
        <div className="mt-2 font-sans text-sm font-medium text-[#fffdd1]/90">
          {reached.length > 0 && (
            <p>
              <span className="text-[#e5c77c]">✓ Palier bonus atteint :</span> {reached.map((b) => b.nom).join(' · ')}
            </p>
          )}
          {next && (
            <p className="mt-0.5">
              Prochain palier : <b className="text-[#fffdd1]">{eur(next.montant)}</b> · {next.nom}
              <span className="text-[#fffdd1]/60"> (encore {eur(next.montant - total)})</span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
