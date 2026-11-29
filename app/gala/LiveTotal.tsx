'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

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

const eur = (n: number) => `${Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ')} €`

export function LiveTotal() {
  const [total, setTotal] = useState<number | null>(null)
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
          // dons et promesses confondus
          fs.onSnapshot(fs.collection(db, 'dons'), (q: { docs: Array<{ data: () => { montant?: unknown } }> }) =>
            setTotal(q.docs.reduce((s, d) => s + (Number(d.data().montant) || 0), 0)),
          ),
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

  const pct = total === null ? 0 : Math.min(100, (100 * total) / goal)

  return (
    <div className="mx-auto w-full max-w-3xl text-center" aria-live="polite">
      <p className="flex items-center justify-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.3em] text-[#e9c6e6]">
        <span className="relative flex h-2 w-2" aria-hidden>
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff8fa3] opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff8fa3]" />
        </span>
        Déjà réunis · en direct
      </p>
      <p className="mt-2 font-serif text-5xl tabular-nums leading-none text-[#fffdd1] sm:text-7xl">
        {total === null ? '…' : eur(total)}
      </p>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#fffdd1]/15" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={total ?? 0} aria-label="Progression de la collecte">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#e5c77c] to-[#fffdd1]"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: reduce ? 0 : 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <p className="mt-2 font-sans text-sm text-[#fffdd1]/70">
        sur un objectif de {eur(goal)}
        {total !== null && <> · {Math.floor((100 * total) / goal)}&nbsp;%</>}
      </p>
    </div>
  )
}
