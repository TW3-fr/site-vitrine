'use client'

import { useState } from 'react'
import { ArrowRight, Check, Copy, Globe, HandHeart, Landmark, MessageSquareText } from 'lucide-react'

const DONATION_URL = 'https://www.helloasso.com/associations/ta3alamawa3alama/collectes/maison-etudiante'
const PROMISE_TEL = '+33781828266'
const PROMISE_TEL_DISPLAY = '07 81 82 82 66'
// SMS pré-rempli ; « ?&body= » fonctionne à la fois sur iPhone et Android
const PROMISE_SMS = `sms:${PROMISE_TEL}?&body=${encodeURIComponent(
  'Bonjour, je souhaite faire une promesse de don pour l\'Escale.\nNom :\nPrénom :\nMontant :',
)}`

// Coordonnées bancaires de l'association (virement SEPA)
const RIB = [
  { key: 'nom', label: 'Bénéficiaire', value: 'TA3ALAMAWA3ALAMA' },
  { key: 'iban', label: 'IBAN', value: 'IE52SUMU99036511731064', display: 'IE52 SUMU 9903 6511 7310 64' },
  { key: 'bic', label: 'BIC', value: 'SUMUIE22XXX' },
  { key: 'motif', label: 'Motif', value: 'Don Escale Gala TW3' },
  { key: 'adresse', label: 'Adresse du bénéficiaire', value: '1 rue des Onchères, 69120 Vaulx-en-Velin, France' },
] as const

const ALL = RIB.map((r) => `${r.label} : ${r.value}`).join('\n')

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // repli pour les navigateurs sans API presse-papiers
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

function CopyButton({ text, label, children }: { text: string; label: string; children?: React.ReactNode }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copy(text)) {
          setDone(true)
          setTimeout(() => setDone(false), 1800)
        }
      }}
      aria-label={done ? `${label} copié` : `Copier ${label}`}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full border px-3.5 py-2 font-sans text-sm font-semibold transition-colors duration-300 ${
        done
          ? 'border-[#9fe0b4]/60 bg-[#9fe0b4]/15 text-[#c9f2d5]'
          : 'border-[#fffdd1]/25 bg-[#fffdd1]/5 text-[#fffdd1] hover:bg-[#fffdd1]/15'
      }`}
    >
      {done ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
      <span aria-live="polite">{done ? 'Copié' : children ?? 'Copier'}</span>
    </button>
  )
}

const card = 'rounded-3xl border border-[#fffdd1]/20 bg-[#391457]/55 p-5 text-left backdrop-blur-md sm:p-6'
const eyebrow = 'flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-[#e9c6e6]'

export function WaysToGive() {
  return (
    <section id="donner" aria-label="Les façons de donner" className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-4">
        {/* 1. En ligne */}
        <div className="rounded-3xl border border-[#fffdd1]/30 bg-gradient-to-br from-[#fffdd1]/[0.14] to-[#391457]/40 p-5 text-left shadow-[0_20px_60px_-25px_rgba(255,253,209,0.35)] backdrop-blur-md sm:p-6">
          <p className={eyebrow}>
            <Globe className="h-4 w-4" aria-hidden /> En ligne · HelloAsso
          </p>
          <h2 className="mt-2 font-sans text-xl font-semibold text-[#fffdd1]">Par carte, en quelques clics</h2>
          <p className="mt-1 font-sans text-sm font-medium text-[#fffdd1]/90">Pour tous les montants.</p>
          <a
            href={DONATION_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-4 inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#fffdd1] px-7 py-4 font-sans text-base font-semibold text-[#391457] shadow-[0_0_30px_rgba(255,253,209,0.25)] transition-[box-shadow,transform] duration-500 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_40px_rgba(255,253,209,0.4)] sm:text-lg"
          >
            Donner sur HelloAsso
            <ArrowRight className="h-5 w-5 transition-transform duration-500 ease-out group-hover:translate-x-1" aria-hidden />
          </a>
          <p className="mt-3 font-sans text-sm font-medium text-[#fffdd1]/90">
            Reçu fiscal automatique. Un don de 100&nbsp;€ vous revient à 34&nbsp;€ après réduction d&apos;impôt.
          </p>
        </div>

        {/* 2. Promesse de don */}
        <div className={card}>
          <p className={eyebrow}>
            <HandHeart className="h-4 w-4" aria-hidden /> Promesse de don
          </p>
          <h2 className="mt-2 font-sans text-xl font-semibold text-[#fffdd1]">Vous souhaitez donner plus tard ?</h2>
          <span className="mt-2 inline-flex items-center rounded-full border border-[#e5c77c]/60 bg-[#e5c77c]/15 px-3 py-1 font-sans text-xs font-semibold text-[#fffdd1]">
            Réservé aux dons de plus de 10&nbsp;000&nbsp;€
          </span>
          <p className="mt-2 font-sans text-sm font-medium text-[#fffdd1]/90">
            Envoyez-nous un SMS en précisant vos <strong className="font-semibold text-[#fffdd1]">nom, prénom et le montant</strong> que vous souhaitez donner.
          </p>
          <a
            href={PROMISE_SMS}
            className="mt-4 inline-flex w-full items-center justify-center gap-3 rounded-full border border-[#e5c77c]/70 bg-[#e5c77c]/15 px-6 py-3.5 font-sans text-xl font-semibold tabular-nums text-[#fffdd1] transition-colors duration-300 hover:bg-[#e5c77c]/25"
          >
            <MessageSquareText className="h-5 w-5 text-[#e5c77c]" aria-hidden />
            SMS au {PROMISE_TEL_DISPLAY}
          </a>
        </div>
      </div>

      {/* 3. Virement : une ligne par champ demandé par les applications bancaires */}
      <div id="rib" className={`${card} scroll-mt-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={eyebrow}>
            <Landmark className="h-4 w-4" aria-hidden /> Virement · RIB
          </p>
          <CopyButton text={ALL} label="toutes les coordonnées">Tout copier</CopyButton>
        </div>
        <span className="mt-3 inline-flex items-center rounded-full border border-[#e5c77c]/60 bg-[#e5c77c]/15 px-3 py-1 font-sans text-xs font-semibold text-[#fffdd1]">
          Réservé aux dons de plus de 10&nbsp;000&nbsp;€
        </span>
        <dl className="mt-3 divide-y divide-[#fffdd1]/10">
          {RIB.map((r) => (
            <div key={r.key} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <dt className="font-sans text-xs uppercase tracking-[0.16em] text-[#fffdd1]/55">{r.label}</dt>
                <dd className="mt-0.5 break-words font-sans text-base font-semibold tabular-nums text-[#fffdd1] sm:text-lg">
                  {'display' in r ? r.display : r.value}
                </dd>
              </div>
              <CopyButton text={r.value} label={r.label} />
            </div>
          ))}
        </dl>
        <p className="mt-2 font-sans text-xs font-medium text-[#fffdd1]/75">
          Pour recevoir votre reçu fiscal, ajoutez vos nom et prénom à la suite du motif.
        </p>
      </div>
    </section>
  )
}
