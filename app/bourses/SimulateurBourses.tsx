'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, MouseEvent, Ref } from 'react'
import { BOURSES, CATEGORIES, ETABLISSEMENTS, calculerResultats, etablissementsProposes } from './bourses-data'
import type { BourseResultat, Reponses } from './bourses-data'
import styles from './simulateur.module.css'

/* ─────────────────────────── Questions ─────────────────────────── */

type Option = { v: string; l: string; d?: string }
type EtapeId = keyof Reponses
type ValeurReponse = Reponses[EtapeId]
type Etape = {
  id: EtapeId
  type: 'choix' | 'multi' | 'nombre'
  titre: string
  aide?: string
  options?: Option[] | ((r: Reponses) => Option[])
  visible?: (r: Reponses) => boolean
  aucun?: string
}

const ETAPES: Etape[] = [
  {
    id: 'genre',
    type: 'choix',
    titre: 'Vous êtes…',
    aide: 'Certaines bourses sont réservées aux femmes.',
    options: [
      { v: 'F', l: 'Une femme' },
      { v: 'H', l: 'Un homme' },
    ],
  },
  {
    id: 'age',
    type: 'nombre',
    titre: 'Quel âge avez-vous ?',
    aide: "Votre âge au moment de candidater. Certaines bourses ont une limite d'âge.",
  },
  {
    id: 'annee',
    type: 'choix',
    titre: "En quelle année d'études serez-vous à la rentrée pour laquelle vous cherchez un financement ?",
    aide: "On compte les années après le bac. Exemple : en terminale, vous cherchez une aide pour l'an prochain → « 1re année après le bac ».",
    options: [
      {
        v: 'B1',
        l: '1re année après le bac',
        d: 'L1, 1re année de prépa, BTS ou BUT (y compris si vous êtes en terminale)',
      },
      { v: 'B2', l: '2e année après le bac', d: 'L2, 2e année de prépa, de BTS ou de BUT' },
      { v: 'B3', l: '3e année après le bac', d: "L3, ou 1re année d'école d'ingénieurs ou de commerce après la prépa" },
      { v: 'B4', l: '4e année après le bac', d: "M1, ou 2e année d'école après la prépa" },
      { v: 'B5', l: '5e année après le bac', d: "M2, 3e année d'école, école d'avocats" },
      { v: 'DOC', l: 'Doctorat', d: 'Thèse, contrat doctoral' },
    ],
  },
  {
    id: 'formation',
    type: 'choix',
    titre: 'Dans quel type de formation ?',
    visible: (r) => r.annee !== 'DOC',
    options: (r) =>
      [
        { v: 'CPGE', l: 'Classe préparatoire (CPGE)', d: 'Ou une prépa visée, si vous êtes en terminale' },
        { v: 'ECOLE', l: 'Grande école', d: "École d'ingénieurs, de commerce, Sciences Po / IEP, ENS…" },
        { v: 'UNIV', l: 'Université', d: 'Licence, master' },
        { v: 'AUTRE', l: 'Autre formation', d: 'BTS, BUT, bachelor, école spécialisée…' },
      ].filter((o) => o.v !== 'CPGE' || ['B1', 'B2', 'B3'].includes(r.annee ?? '')),
  },
  {
    id: 'cursus',
    type: 'choix',
    titre: 'Dans quelle filière ?',
    options: [
      { v: 'sciences', l: 'Scientifique', d: 'Maths, physique, ingénierie, informatique, biologie…' },
      { v: 'commerce', l: 'Économie & commerce', d: 'Prépa ECG, école de commerce, économie' },
      { v: 'sciencespo', l: 'Sciences politiques', d: 'Sciences Po, IEP, relations internationales' },
      { v: 'droit', l: 'Droit', d: "Licence et master de droit, IEJ, école d'avocats" },
    ],
  },
  {
    id: 'mention',
    type: 'choix',
    titre: 'Quelle mention avez-vous obtenue, ou visez-vous, au bac ?',
    aide: "Certaines aides pour la 1re année d'études exigent une mention Bien ou Très bien.",
    visible: (r) => r.annee === 'B1',
    options: [
      { v: 'TB', l: 'Très bien' },
      { v: 'B', l: 'Bien' },
      { v: 'AB', l: 'Assez bien ou sans mention' },
      { v: 'nsp', l: 'Je ne sais pas encore' },
    ],
  },
  {
    id: 'nationalites',
    type: 'multi',
    titre: 'Quelle est votre nationalité ?',
    aide: 'Cochez toutes vos nationalités si vous en avez plusieurs.',
    options: [
      { v: 'FR', l: 'Française' },
      { v: 'UE', l: "D'un autre pays européen" },
      { v: 'MA', l: 'Marocaine' },
      { v: 'HORS_UE', l: "D'un autre pays hors d'Europe" },
    ],
  },
  {
    id: 'crous',
    type: 'choix',
    titre: 'Êtes-vous boursier du CROUS ?',
    aide: 'La bourse sur critères sociaux, demandée chaque année via le Dossier Social Étudiant (DSE).',
    options: [
      { v: 'oui', l: 'Oui', d: 'Ou je le serai à la rentrée' },
      { v: 'non', l: 'Non', d: "Je n'y ai pas droit" },
      { v: 'nsp', l: 'Je ne sais pas encore', d: 'Demande pas encore faite ou en cours' },
    ],
  },
  {
    id: 'ressources',
    type: 'choix',
    titre: 'Votre famille a-t-elle des revenus modestes, ou avez-vous du mal à financer vos études ?',
    aide: 'Beaucoup de bourses sont attribuées sous conditions de ressources.',
    visible: (r) => r.crous !== 'oui',
    options: [
      { v: 'oui', l: 'Oui' },
      { v: 'non', l: 'Non' },
      { v: 'nsp', l: 'Je ne sais pas' },
    ],
  },
  {
    id: 'etranger',
    type: 'choix',
    titre: "Avez-vous un projet d'études, de stage ou de recherche hors de France ?",
    aide: "Échange universitaire, stage, master ou doctorat à l'étranger…",
    options: [
      { v: 'oui', l: 'Oui' },
      { v: 'peutetre', l: 'Peut-être' },
      { v: 'non', l: 'Non' },
    ],
  },
  {
    id: 'etablissements',
    type: 'multi',
    titre: "Êtes-vous (ou serez-vous) inscrit dans l'un de ces établissements ou dispositifs ?",
    aide: 'Certaines bourses leur sont réservées. Cochez tout ce qui vous concerne, par exemple votre lycée et « Île-de-France ».',
    visible: (r) => etablissementsProposes(r).length > 0,
    aucun: 'Aucun de ces établissements',
  },
]

const LIBELLES: Record<string, Record<string, string>> = {
  genre: { F: 'Femme', H: 'Homme' },
  annee: {
    B1: '1re année après le bac',
    B2: '2e année après le bac',
    B3: '3e année après le bac',
    B4: '4e année après le bac',
    B5: '5e année après le bac',
    DOC: 'Doctorat',
  },
  formation: { CPGE: 'Prépa', ECOLE: 'Grande école', UNIV: 'Université', AUTRE: 'Autre formation' },
  mention: {
    TB: 'Mention Très bien',
    B: 'Mention Bien',
    AB: 'Mention Assez bien ou sans',
    nsp: 'Mention : pas encore connue',
  },
  cursus: {
    sciences: 'Scientifique',
    commerce: 'Économie & commerce',
    sciencespo: 'Sciences politiques',
    droit: 'Droit',
  },
  nationalites: { FR: 'Française', UE: 'Européenne', MA: 'Marocaine', HORS_UE: 'Hors Europe' },
  crous: { oui: 'Boursier CROUS', non: 'Non boursier CROUS', nsp: 'Bourse CROUS : à vérifier' },
  ressources: { oui: 'Revenus modestes', non: 'Revenus non modestes', nsp: 'Revenus : ne sait pas' },
  etranger: {
    oui: "Projet à l'étranger",
    peutetre: "Projet à l'étranger : peut-être",
    non: "Pas de projet à l'étranger",
  },
}

function estRepondue(etape: Etape, valeur: unknown): boolean {
  if (etape.type === 'multi') return Array.isArray(valeur) && valeur.length > 0
  if (etape.type === 'nombre')
    return typeof valeur === 'number' && Number.isFinite(valeur) && valeur >= 10 && valeur <= 99
  return valeur !== undefined && valeur !== null && valeur !== ''
}

/* ─────────────────────────── Icônes ─────────────────────────── */

const IconeCheck = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 6 9 17l-5-5" />
  </svg>
)
const IconeFleche = ({ gauche = false }: { gauche?: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={gauche ? { transform: 'rotate(180deg)' } : undefined}
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
const IconeLien = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
)

/* ─────────────────────────── Composant principal ─────────────────────────── */

export default function SimulateurBourses() {
  const [reponses, setReponses] = useState<Reponses>({})
  const [etapeId, setEtapeId] = useState<EtapeId>(ETAPES[0].id)
  const [vue, setVue] = useState<'questions' | 'resultats'>('questions')
  const [retourResultats, setRetourResultats] = useState(false)
  const haut = useRef<HTMLDivElement>(null)
  const titre = useRef<HTMLHeadingElement>(null)
  const premierRendu = useRef(true)

  const etapesVisibles = useMemo(() => ETAPES.filter((e) => !e.visible || e.visible(reponses)), [reponses])
  const index = Math.max(
    0,
    etapesVisibles.findIndex((e) => e.id === etapeId),
  )
  const etape = etapesVisibles[index]

  // Remonte en haut du simulateur et place le focus sur la question à chaque changement d'écran.
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false
      return
    }
    const el = haut.current
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (titre.current) titre.current.focus({ preventScroll: true })
  }, [etapeId, vue])

  function allerA(id: EtapeId) {
    setEtapeId(id)
    setVue('questions')
  }

  function suivant(nouvellesReponses: Reponses = reponses) {
    const visibles = ETAPES.filter((e) => !e.visible || e.visible(nouvellesReponses))
    if (retourResultats) {
      // Après une modification depuis les résultats : on ne repose que les questions
      // devenues nécessaires (ex. « revenus » si l'on n'est plus boursier CROUS).
      const manquante = visibles.find((e) => e.id !== etapeId && !estRepondue(e, nouvellesReponses[e.id]))
      if (manquante) {
        setEtapeId(manquante.id)
        return
      }
      setRetourResultats(false)
      setVue('resultats')
      return
    }
    const i = visibles.findIndex((e) => e.id === etapeId)
    if (i < visibles.length - 1) setEtapeId(visibles[i + 1].id)
    else setVue('resultats')
  }

  function precedent() {
    if (index > 0) setEtapeId(etapesVisibles[index - 1].id)
  }

  function repondre(id: EtapeId, valeur: ValeurReponse, avancer: boolean) {
    const nouvelles = { ...reponses, [id]: valeur } as Reponses
    // Une prépa n'existe qu'en 1re, 2e (ou 3e) année : on efface un choix devenu impossible.
    if (nouvelles.formation === 'CPGE' && !['B1', 'B2', 'B3'].includes(nouvelles.annee ?? '')) {
      delete nouvelles.formation
    }
    setReponses(nouvelles)
    if (avancer) suivant(nouvelles)
  }

  function modifier(id: EtapeId) {
    setRetourResultats(true)
    allerA(id)
  }

  function recommencer() {
    setReponses({})
    setRetourResultats(false)
    allerA(ETAPES[0].id)
  }

  return (
    <div className={styles.root} ref={haut}>
      {vue === 'questions' ? (
        <Question
          key={etape.id}
          etape={etape}
          reponses={reponses}
          numero={index + 1}
          total={etapesVisibles.length}
          titreRef={titre}
          onRepondre={repondre}
          onSuivant={() => suivant()}
          onPrecedent={precedent}
          retourResultats={retourResultats}
        />
      ) : (
        <Resultats reponses={reponses} titreRef={titre} onModifier={modifier} onRecommencer={recommencer} />
      )}
    </div>
  )
}

/* ─────────────────────────── Écran de question ─────────────────────────── */

type QuestionProps = {
  etape: Etape
  reponses: Reponses
  numero: number
  total: number
  titreRef: Ref<HTMLHeadingElement>
  onRepondre: (id: EtapeId, valeur: ValeurReponse, avancer: boolean) => void
  onSuivant: () => void
  onPrecedent: () => void
  retourResultats: boolean
}

function Question({
  etape,
  reponses,
  numero,
  total,
  titreRef,
  onRepondre,
  onSuivant,
  onPrecedent,
  retourResultats,
}: QuestionProps) {
  const valeur = reponses[etape.id]
  const liste: string[] = Array.isArray(valeur) ? valeur : []
  const aucunChoisi = liste.includes('aucun')
  const [age, setAge] = useState(typeof reponses.age === 'number' ? String(reponses.age) : '')

  const options: Option[] =
    etape.id === 'etablissements'
      ? etablissementsProposes(reponses).map((id) => ({ v: id, l: ETABLISSEMENTS[id] }))
      : typeof etape.options === 'function'
        ? etape.options(reponses)
        : (etape.options ?? [])

  const progression = Math.round(((numero - 1) / total) * 100)
  const peutContinuer = etape.type === 'nombre' ? estRepondue(etape, parseInt(age, 10)) : estRepondue(etape, valeur)

  function basculer(v: string) {
    const actuel = liste.filter((x) => x !== 'aucun')
    let suivantes: string[]
    if (v === 'aucun') suivantes = aucunChoisi ? [] : ['aucun']
    else suivantes = actuel.includes(v) ? actuel.filter((x) => x !== v) : [...actuel, v]
    onRepondre(etape.id, suivantes as ValeurReponse, false)
  }

  function validerAge(e?: FormEvent | MouseEvent) {
    if (e) e.preventDefault()
    const n = parseInt(age, 10)
    if (estRepondue(etape, n)) onRepondre('age', n, true)
  }

  return (
    <div className={styles.carte}>
      <div className={styles.entete}>
        <span className={styles.compteur}>
          Question {numero} sur {total}
        </span>
        <div
          className={styles.barre}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progression}
          aria-label="Progression"
        >
          <div className={styles.barreRemplie} style={{ width: `${progression}%` }} />
        </div>
      </div>

      <h2 className={styles.titreQuestion} ref={titreRef} tabIndex={-1}>
        {etape.titre}
      </h2>
      {etape.aide && <p className={styles.aide}>{etape.aide}</p>}

      {etape.type === 'nombre' ? (
        <form className={styles.formAge} onSubmit={validerAge}>
          <label className={styles.labelAge} htmlFor="simulateur-age">
            Âge
          </label>
          <div className={styles.champAge}>
            <input
              id="simulateur-age"
              type="number"
              inputMode="numeric"
              min={10}
              max={99}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className={styles.inputAge}
              placeholder="18"
              autoComplete="off"
            />
            <span className={styles.unite}>ans</span>
          </div>
        </form>
      ) : (
        <div className={styles.options} role="group" aria-label={etape.titre}>
          {options.map((o) => {
            const choisi = etape.type === 'multi' ? liste.includes(o.v) : valeur === o.v
            return (
              <button
                key={o.v}
                type="button"
                className={`${styles.option} ${choisi ? styles.optionChoisie : ''}`}
                aria-pressed={choisi}
                onClick={() =>
                  etape.type === 'multi' ? basculer(o.v) : onRepondre(etape.id, o.v as ValeurReponse, true)
                }
              >
                <span className={`${styles.coche} ${etape.type === 'multi' ? styles.cocheCarree : ''}`}>
                  {choisi && <IconeCheck />}
                </span>
                <span className={styles.optionTexte}>
                  <span className={styles.optionLibelle}>{o.l}</span>
                  {o.d && <span className={styles.optionDetail}>{o.d}</span>}
                </span>
              </button>
            )
          })}
          {etape.aucun && (
            <button
              type="button"
              className={`${styles.option} ${styles.optionAucun} ${aucunChoisi ? styles.optionChoisie : ''}`}
              aria-pressed={aucunChoisi}
              onClick={() => basculer('aucun')}
            >
              <span className={`${styles.coche} ${styles.cocheCarree}`}>{aucunChoisi && <IconeCheck />}</span>
              <span className={styles.optionTexte}>
                <span className={styles.optionLibelle}>{etape.aucun}</span>
                <span className={styles.optionDetail}>Ces bourses resteront affichées à part, pour information</span>
              </span>
            </button>
          )}
        </div>
      )}

      <div className={styles.navigation}>
        <button type="button" className={styles.boutonSecondaire} onClick={onPrecedent} disabled={numero === 1}>
          <IconeFleche gauche /> Retour
        </button>
        {(etape.type !== 'choix' || estRepondue(etape, valeur)) && (
          <button
            type="button"
            className={styles.boutonPrincipal}
            disabled={!peutContinuer}
            onClick={etape.type === 'nombre' ? () => validerAge() : onSuivant}
          >
            {retourResultats || numero === total ? 'Voir mes bourses' : 'Suivant'} <IconeFleche />
          </button>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────── Écran de résultats ─────────────────────────── */

type ResultatsProps = {
  reponses: Reponses
  titreRef: Ref<HTMLHeadingElement>
  onModifier: (id: EtapeId) => void
  onRecommencer: () => void
}

function Resultats({ reponses, titreRef, onModifier, onRecommencer }: ResultatsProps) {
  const { eligibles, selonEtablissement } = useMemo(() => calculerResultats(reponses), [reponses])

  const groupes = Object.keys(CATEGORIES)
    .map((cat) => ({ cat, bourses: eligibles.filter((b) => b.categorie === cat) }))
    .filter((g) => g.bourses.length > 0)

  // Rappel des réponses (cliquables pour les modifier)
  const resume: { id: EtapeId; texte: string }[] = []
  const ajouter = (id: EtapeId, texte?: string) => {
    if (texte) resume.push({ id, texte })
  }
  ajouter('genre', reponses.genre && LIBELLES.genre[reponses.genre])
  ajouter('age', typeof reponses.age === 'number' ? `${reponses.age} ans` : undefined)
  ajouter('annee', reponses.annee && LIBELLES.annee[reponses.annee])
  if (reponses.annee !== 'DOC') ajouter('formation', reponses.formation && LIBELLES.formation[reponses.formation])
  if (reponses.annee === 'B1') ajouter('mention', reponses.mention && LIBELLES.mention[reponses.mention])
  ajouter('cursus', reponses.cursus && LIBELLES.cursus[reponses.cursus])
  ajouter('nationalites', (reponses.nationalites || []).map((n) => LIBELLES.nationalites[n]).join(', '))
  ajouter('crous', reponses.crous && LIBELLES.crous[reponses.crous])
  if (reponses.crous !== 'oui') ajouter('ressources', reponses.ressources && LIBELLES.ressources[reponses.ressources])
  ajouter('etranger', reponses.etranger && LIBELLES.etranger[reponses.etranger])

  const etabsChoisis = (reponses.etablissements || []).filter((e) => e !== 'aucun')
  if (etabsChoisis.length > 0) {
    ajouter('etablissements', etabsChoisis.map((e) => ETABLISSEMENTS[e]).join(', '))
  } else if ((reponses.etablissements || []).includes('aucun') && etablissementsProposes(reponses).length > 0) {
    ajouter('etablissements', 'Aucun établissement de la liste')
  }

  return (
    <div className={styles.resultats}>
      <div className={styles.carte}>
        <p className={styles.surtitre}>Votre résultat</p>
        <h2 className={styles.titreResultat} ref={titreRef} tabIndex={-1}>
          {eligibles.length === 0 ? (
            'Aucune bourse de notre liste ne correspond exactement à votre profil'
          ) : (
            <>
              <span className={styles.nombre}>{eligibles.length}</span>{' '}
              {eligibles.length > 1 ? 'bourses correspondent' : 'bourse correspond'} à votre profil
            </>
          )}
        </h2>
        <p className={styles.aide}>
          Sur les {BOURSES.length} bourses recensées par l’équipe TW3. Cliquez sur une réponse pour la modifier.
        </p>
        <ul className={styles.resume}>
          {resume.map((r) => (
            <li key={r.id}>
              <button type="button" className={styles.puce} onClick={() => onModifier(r.id)}>
                {r.texte}
              </button>
            </li>
          ))}
        </ul>
        <div className={styles.actionsResultat}>
          <button type="button" className={styles.boutonSecondaire} onClick={onRecommencer}>
            Recommencer
          </button>
        </div>

        {groupes.length > 1 && (
          <nav className={styles.sommaire} aria-label="Catégories de bourses">
            {groupes.map((g) => (
              <a key={g.cat} href={`#bourses-${g.cat}`} className={styles.lienSommaire}>
                {CATEGORIES[g.cat]} <span className={styles.compte}>{g.bourses.length}</span>
              </a>
            ))}
          </nav>
        )}
      </div>

      {groupes.map((g) => (
        <section key={g.cat} id={`bourses-${g.cat}`} className={styles.groupe}>
          <h3 className={styles.titreGroupe}>
            {CATEGORIES[g.cat]} <span className={styles.compte}>{g.bourses.length}</span>
          </h3>
          <div className={styles.grille}>
            {g.bourses.map((b) => (
              <CarteBourse key={b.id} bourse={b} />
            ))}
          </div>
        </section>
      ))}

      {selonEtablissement.length > 0 && (
        <details className={styles.autres}>
          <summary className={styles.autresResume}>
            <span>
              <strong>
                {selonEtablissement.length} autre{selonEtablissement.length > 1 ? 's' : ''} bourse
                {selonEtablissement.length > 1 ? 's' : ''}
              </strong>{' '}
              réservée{selonEtablissement.length > 1 ? 's' : ''} aux élèves de certains établissements
            </span>
            <span className={styles.autresIndication}>Afficher</span>
          </summary>
          <div className={`${styles.grille} ${styles.grilleAutres}`}>
            {selonEtablissement.map((b) => (
              <CarteBourse key={b.id} bourse={b} afficherEtablissements />
            ))}
          </div>
        </details>
      )}

      <aside className={styles.conseils}>
        <h3 className={styles.titreConseils}>À savoir avant de candidater</h3>
        <ul className={styles.listeConseils}>
          <li>
            <strong>Candidatez à un maximum de bourses.</strong> Il est essentiel de postuler à toutes celles qui vous
            concernent avant de demander la bourse spécifique de TW3.
          </li>
          <li>
            Ces résultats sont indicatifs : vérifiez toujours les conditions et les dates exactes sur le site de chaque
            bourse.
          </li>
          <li>
            Cette liste n’est pas exhaustive. Consultez aussi{' '}
            <a href="https://www.fondationdefrance.org/fr/guide" target="_blank" rel="noopener noreferrer">
              l’annuaire des bourses de la Fondation de France
            </a>
            .
          </li>
          <li>
            Vérifiez que vous touchez toutes les aides auxquelles vous avez droit (APL, prime d’activité…) sur{' '}
            <a href="https://money.wizbii.com/" target="_blank" rel="noopener noreferrer">
              money.wizbii.com
            </a>
            .
          </li>
          <li>
            Besoin d’aide pour vos dossiers ? <Link href="/contact">Contactez l’équipe TW3</Link>.
          </li>
        </ul>
      </aside>
    </div>
  )
}

function CarteBourse({
  bourse,
  afficherEtablissements = false,
}: {
  bourse: BourseResultat
  afficherEtablissements?: boolean
}) {
  return (
    <article className={styles.bourse}>
      {(afficherEtablissements || bourse.pret) && (
        <div className={styles.badges}>
          {afficherEtablissements && <span className={styles.badge}>{CATEGORIES[bourse.categorie]}</span>}
          {bourse.pret && <span className={`${styles.badge} ${styles.badgePret}`}>Prêt à taux zéro</span>}
        </div>
      )}
      <h4 className={styles.nomBourse}>{bourse.nom}</h4>

      {afficherEtablissements && bourse.etablissements && (
        <p className={styles.reserve}>Réservée à : {bourse.etablissements.map((e) => ETABLISSEMENTS[e]).join(' · ')}</p>
      )}

      <dl className={styles.infos}>
        <div>
          <dt>Montant</dt>
          <dd className={styles.montant}>{bourse.montant}</dd>
        </div>
        <div>
          <dt>Candidature</dt>
          <dd>{bourse.candidature}</dd>
        </div>
      </dl>

      {bourse.conditions && bourse.conditions.length > 0 && (
        <div className={styles.conditions}>
          <p className={styles.conditionsTitre}>Conditions à vérifier</p>
          <ul>
            {bourse.conditions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {bourse.alertes && bourse.alertes.length > 0 && <p className={styles.alerte}>{bourse.alertes.join(' ')}</p>}

      <a className={styles.lienBourse} href={bourse.lien} target="_blank" rel="noopener noreferrer">
        Voir la bourse <IconeLien />
        <span className={styles.srOnly}> (nouvel onglet)</span>
      </a>
    </article>
  )
}
