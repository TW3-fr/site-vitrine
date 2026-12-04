import type { Metadata } from 'next'
import Image from 'next/image'
import SimulateurBourses from './SimulateurBourses'

import { PublicNavbar } from '@/components/PublicNavbar'
import { Footer } from '@/components/Footer'

export const metadata: Metadata = {
  title: 'Simulateur de bourses',
  description:
    "Répondez à quelques questions et découvrez la liste des bourses d'études auxquelles vous pouvez candidater.",
}

export default function BoursesPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <PublicNavbar currentPage="bourses" theme="dark" />

      {/* En-tête : même style que la page FAQ */}
      <section className="relative z-10 pt-24 md:pt-28 pb-16 md:pb-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image src="/photos/STG4706.jpg" alt="" fill priority className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-[#391457]/80 to-background" />
        </div>
        <div className="container mx-auto px-4 md:px-6 text-center max-w-4xl relative z-10">
          <h1 className="flex flex-col mb-4 md:mb-6 items-center">
            <span className="text-white">Simulateur de bourses</span>
            <span className="font-serif italic font-bold text-tw3-accent mt-2">Financez vos études.</span>
          </h1>
          <p className="mt-4 md:mt-6 text-base md:text-xl text-white/80 leading-relaxed max-w-2xl mx-auto">
            Répondez à quelques questions et découvrez la liste des bourses auxquelles vous pouvez candidater.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent z-10" />
      </section>

      {/* Simulateur */}
      <section className="py-10 md:py-16 px-4 md:px-12 bg-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/20 rounded-full blur-3xl -z-10 -translate-x-1/2 translate-y-1/2" />
        <div className="container mx-auto">
          <SimulateurBourses />
        </div>
      </section>

      <Footer />
    </div>
  )
}
