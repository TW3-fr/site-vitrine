/**
 * Simulateur de bourses — données
 * Source : « Institut TW3 - Bourses d'études » (document de l'équipe RH), conditions vérifiées
 * sur les sites officiels de chaque bourse en décembre 2026.
 *
 * POUR AJOUTER OU MODIFIER UNE BOURSE : copiez un bloc existant de la liste BOURSES
 * et adaptez-le. Champs disponibles :
 *
 *   id                  identifiant unique (lettres, chiffres, tirets)
 *   nom                 nom affiché
 *   categorie           une des clés de CATEGORIES ci-dessous
 *   genres              ["F", "H"] ou ["F"]
 *   age                 null (non précisé) ou { min: 18, max: 30 }
 *   annees              années d'études (après le bac) où un nouveau candidat peut l'obtenir :
 *                       "B1" (1re année, y compris en terminale pour l'an prochain), "B2", "B3", "B4", "B5", "DOC"
 *   formations          parmi "CPGE", "ECOLE" (grande école), "UNIV" (université), "AUTRE" (BTS, BUT, bachelor…)
 *   restrictions        (facultatif) formations admises pour une année précise,
 *                       ex. [{ annee: "B3", formations: ["ECOLE"] }] = en 3e année, seulement en grande école
 *   cursus              null (tous) ou parmi "sciences", "commerce", "sciencespo", "droit"
 *   nationalites        parmi "FR" (française), "UE" (européenne), "HORS_UE" (extra-européenne),
 *                       "MA" (marocaine — une personne marocaine compte aussi comme "HORS_UE")
 *   exclusNationalites  (facultatif) nationalités qui rendent inéligible (ex. binationaux)
 *   crous               (facultatif) "requis" = réservée aux boursiers CROUS ;
 *                       "exclu" = réservée aux non-boursiers CROUS ;
 *                       "demande" = la bourse CROUS elle-même (masquée si l'élève dit ne pas y avoir droit)
 *   ressourcesModestes  (facultatif) true = attribuée sous conditions de ressources
 *   mentionBac          (facultatif) "TB" = mention Très bien exigée ; "B" = mention Bien ou Très bien
 *   etranger            (facultatif) true = suppose un projet d'études / stage / recherche hors de France
 *   etablissements      (facultatif) liste de clés de ETABLISSEMENTS : réservée à ces établissements
 *   pret                (facultatif) true = il s'agit d'un prêt à rembourser, pas d'une bourse
 *   avertissement       (facultatif) message affiché sur la fiche (ex. campagne pas encore annoncée)
 *   conditions          points à vérifier, affichés sur la fiche
 *   montant, candidature, lien
 */

/* ─────────────────────────── Types ─────────────────────────── */

export type Genre = 'F' | 'H'
export type Annee = 'B1' | 'B2' | 'B3' | 'B4' | 'B5' | 'DOC'
export type Formation = 'CPGE' | 'ECOLE' | 'UNIV' | 'AUTRE'
export type Cursus = 'sciences' | 'commerce' | 'sciencespo' | 'droit'
export type Nationalite = 'FR' | 'UE' | 'HORS_UE' | 'MA'

export type Bourse = {
  id: string
  nom: string
  categorie: string
  genres: Genre[]
  age: { min: number; max: number } | null
  annees: Annee[]
  formations: Formation[]
  restrictions?: { annee: Annee; formations: Formation[] }[]
  cursus: Cursus[] | null
  nationalites: Nationalite[]
  exclusNationalites?: Nationalite[]
  crous?: 'requis' | 'exclu' | 'demande'
  ressourcesModestes?: boolean
  mentionBac?: 'TB' | 'B'
  etranger?: boolean
  etablissements?: string[]
  pret?: boolean
  avertissement?: string
  conditions: string[]
  montant: string
  candidature: string
  lien: string
}

export type Reponses = {
  genre?: Genre
  age?: number
  annee?: Annee
  formation?: Formation
  cursus?: Cursus
  mention?: 'TB' | 'B' | 'AB' | 'nsp'
  nationalites?: Nationalite[]
  crous?: 'oui' | 'non' | 'nsp'
  ressources?: 'oui' | 'non' | 'nsp'
  etranger?: 'oui' | 'peutetre' | 'non'
  etablissements?: string[]
}

export type BourseResultat = Bourse & { alertes: string[] }

export const CATEGORIES: Record<string, string> = {
  generales: 'Bourses générales',
  'venir-france': 'Venir étudier en France',
  maroc: 'Bourses marocaines',
  etranger: "Étudier à l'étranger",
  sciences: 'Bourses scientifiques',
  'droit-sciencespo': 'Droit / Sciences Po',
  commerce: 'Commerce',
  cpge: 'Classes préparatoires',
  femmes: 'Bourses pour les femmes',
}

export const ETABLISSEMENTS: Record<string, string> = {
  sciencespo: 'Sciences Po',
  hec: 'HEC Paris',
  essec: 'ESSEC',
  edhec: 'EDHEC Business School',
  dauphine: 'Université Paris Dauphine-PSL',
  centralesupelec: 'CentraleSupélec',
  ipparis: 'École polytechnique / Institut Polytechnique de Paris',
  ponts: 'École nationale des ponts et chaussées',
  saclay: 'Université Paris-Saclay',
  cytech: 'CY Tech (CY Cergy Paris Université)',
  'reseau-fsmp':
    'Une université du réseau FSMP à Paris (Sorbonne Université, Université Paris Cité, ENS-PSL, Paris 1, Paris Nanterre, Sorbonne Paris Nord, Dauphine-PSL)',
  supbiotech: "Sup'Biotech",
  enstbb: 'ENSTBB (Bordeaux INP)',
  iut: 'Un IUT (BUT)',
  inalco: 'INALCO',
  lyceeparc: 'Lycée du Parc (Lyon)',
  odonvallet: 'Lycée Louis-le-Grand, Henri-IV, Saint-Louis ou Jean-Baptiste-Say (Paris)',
  lm6e: "Lycée Mohammed VI d'Excellence (Benguerir, Maroc)",
  idf: "Un établissement d'Île-de-France (lycée, prépa, université ou école)",
  'paris-lyon': 'Une prépa dans un lycée public à Paris ou à Lyon',
  'prepa-talents': 'Une Prépa Talents ou un Parcours Talents (concours de la fonction publique)',
  'lycee-ascension': "Un lycée ou une prépa partenaire de la Fondation de l'Ascension sociale",
  'lycee-dtge': 'Un lycée conventionné « Des Territoires aux Grandes Écoles » (zone rurale ou petite ville)',
  'ecole-florence': 'Une grande école partenaire de la Fondation Florence',
}

const TOUS_GENRES: Genre[] = ['F', 'H']
const TOUTES_NATIONALITES: Nationalite[] = ['FR', 'UE', 'HORS_UE']
const TOUTES_FORMATIONS: Formation[] = ['CPGE', 'ECOLE', 'UNIV', 'AUTRE']

export const BOURSES: Bourse[] = [
  /* ───────────── Bourses générales ───────────── */
  {
    id: 'crous',
    nom: 'Bourse sur critères sociaux (CROUS)',
    categorie: 'generales',
    genres: TOUS_GENRES,
    age: { min: 0, max: 27 },
    annees: ['B1', 'B2', 'B3', 'B4', 'B5'],
    formations: TOUTES_FORMATIONS,
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    crous: 'demande',
    ressourcesModestes: true,
    conditions: [
      "Revenus familiaux sous un plafond ; le montant dépend de l'échelon",
      "Avoir moins de 28 ans au 1er septembre lors de la 1re demande (reports possibles) ; formation habilitée (prépa, BTS, BUT, licence, master, école d'ingénieurs…) ; pas de bourse en doctorat",
      'Écoles privées : seulement si elles sont habilitées à recevoir des boursiers',
      'Étudiants hors UE : titre de séjour, domicile et foyer fiscal en France depuis au moins 2 ans ; étudiants UE : avoir travaillé en France ou avoir un parent qui y a des revenus',
    ],
    montant: '1 454 € à 6 335 €/an en 2026-2027 (échelon 0 bis à 7)',
    candidature: 'Via le Dossier Social Étudiant (DSE), au printemps (en 2026 : du 2 mars au 31 mai)',
    lien: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F12214',
  },
  {
    id: 'aide-merite',
    nom: "Aide au mérite (ministère de l'Enseignement supérieur)",
    categorie: 'generales',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1'],
    formations: TOUTES_FORMATIONS,
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    crous: 'requis',
    ressourcesModestes: true,
    mentionBac: 'TB',
    conditions: [
      "Être boursier sur critères sociaux et avoir eu la mention Très bien au bac de l'année",
      "S'obtient uniquement à l'entrée dans le supérieur, puis maintenue au plus 3 ans (perdue en cas de redoublement)",
    ],
    montant: '900 €/an (10 mensualités de 90 €)',
    candidature: 'Automatique pour les boursiers, via le DSE',
    lien: 'https://www.service-public.fr/particuliers/vosdroits/F1010',
  },
  {
    id: 'collectivites',
    nom: 'Aide régionale au mérite (Île-de-France)',
    categorie: 'generales',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1'],
    formations: TOUTES_FORMATIONS,
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    crous: 'requis',
    ressourcesModestes: true,
    mentionBac: 'TB',
    etablissements: ['idf'],
    conditions: [
      'Bac obtenu en Île-de-France avec mention Très bien, être boursier sur critères sociaux',
      "Habiter en Île-de-France et étudier dans un établissement francilien, en 1re année d'études supérieures",
      "D'autres régions et communes ont leurs propres aides : se renseigner auprès de la sienne",
    ],
    montant: '1 000 € (versement unique)',
    candidature: 'Automatique après le DSE (versée par le CROUS de Paris)',
    lien: 'https://www.iledefrance.fr/aides-et-appels-a-projets/aide-aux-bacheliers-meritants',
  },
  {
    id: 'bouygues',
    nom: "Fondation d'Entreprise Francis Bouygues",
    categorie: 'generales',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1'],
    formations: TOUTES_FORMATIONS,
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    mentionBac: 'B',
    conditions: [
      "Être en terminale générale ou technologique dans un lycée français (en France ou à l'étranger), de nationalité française ou étranger de culture française",
      'Bac avec mention Bien ou Très bien ; revenus de la famille ne dépassant pas 25 000 €/an',
      'Poursuivre ses études en France ; parrainage et réexamen chaque année',
    ],
    montant: 'Montant personnalisé, versé en 10 mensualités',
    candidature: "Dossier papier envoyé par la poste du 1er au 31 mai de l'année de terminale",
    lien: 'https://www.fondationfrancisbouygues.com/devenir-boursier/',
  },
  {
    id: 'ascension-sociale',
    nom: "Fondation de l'Ascension sociale",
    categorie: 'generales',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2'],
    formations: ['CPGE', 'ECOLE', 'AUTRE'],
    restrictions: [{ annee: 'B2', formations: ['CPGE'] }],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['lycee-ascension'],
    conditions: [
      'Être présenté par un lycée ou une prépa partenaire (souvent en terminale, parfois en 1re ou 2e année de prépa)',
      "Projet d'études techniques ou scientifiques : prépa puis école d'ingénieurs, BUT ou BTS",
      'Sélection sur la motivation, la réussite et le besoin financier ; parrainage',
    ],
    montant: "Jusqu'à 13 800 € (parcours ingénieur), 6 800 € (BUT) ou 4 800 € (BTS)",
    candidature: "Uniquement via l'établissement partenaire (pas de candidature directe)",
    lien: 'https://www.fondationascensionsociale.org/ecoles-partenaires-1371',
  },
  {
    id: 'declics-jeunes',
    nom: 'Concours Déclics Jeunes (Fondation de France)',
    categorie: 'generales',
    genres: TOUS_GENRES,
    age: { min: 18, max: 29 },
    annees: ['B1', 'B2', 'B3', 'B4', 'B5', 'DOC'],
    formations: TOUTES_FORMATIONS,
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    avertissement:
      "Ce n'est pas une bourse d'études : il finance un projet personnel d'intérêt général. Aucune édition 2027 n'est annoncée pour l'instant.",
    conditions: [
      'Avoir 18 à 29 ans ; être français, ou étranger résidant en France et parlant couramment français',
      "Porter un projet personnel d'intérêt général ; les études, formations et stages ne sont pas financés",
    ],
    montant: '3 000 à 8 000 €',
    candidature: 'Édition 2026 : du 25 février au 15 avril',
    lien: 'https://www.fondationdefrance.org/fr/appels-a-projets/concours-declics-jeunes-pour-les-jeunes-qui-inventent-le-monde-de-demain',
  },
  {
    id: 'vocation',
    nom: 'Bourse de la Vocation (Fondation Marcel Bleustein-Blanchet)',
    categorie: 'generales',
    genres: TOUS_GENRES,
    age: { min: 18, max: 30 },
    annees: ['B1', 'B2', 'B3', 'B4', 'B5', 'DOC'],
    formations: TOUTES_FORMATIONS,
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    conditions: [
      "Avoir entre 18 et 30 ans (de l'année de ses 18 ans à celle de ses 30 ans)",
      'Avoir une vocation déjà engagée (parcours, réalisations) et rencontrer des difficultés, notamment financières',
      "Étrangers : résider en France ou y porter son projet ; création d'entreprise et projets politiques ou religieux exclus",
    ],
    montant: '15 000 € (Prix de la Vocation)',
    candidature: 'En ligne du 1er janvier au 31 mai',
    lien: 'https://fondationdelavocation.org/poser-sa-candidature',
  },
  {
    id: 'infinite',
    nom: "Infinite (prêt d'honneur)",
    categorie: 'generales',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2', 'B3', 'B4', 'B5'],
    formations: ['ECOLE', 'UNIV'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    pret: true,
    conditions: [
      "Être admis ou étudiant dans l'une des meilleures écoles ou universités, en France ou à l'étranger",
      "Avoir des difficultés à financer ses études (pas besoin d'être boursier CROUS)",
      'Être français, réfugié ou protégé, ou avoir un titre de séjour avec domicile et foyer fiscal en France depuis 5 ans',
    ],
    montant:
      "Prêt jusqu'à 50 000 € (17 000 €/an max.), à taux zéro et sans garant, remboursable en 9 ans après les études",
    candidature: "Sessions d'avril à novembre : formulaire en ligne puis oral en visioconférence",
    lien: 'https://infinite.study/postuler/',
  },
  {
    id: 'florence',
    nom: 'Fondation Florence',
    categorie: 'generales',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B3', 'B4'],
    formations: ['ECOLE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    crous: 'requis',
    ressourcesModestes: true,
    etablissements: ['ecole-florence'],
    conditions: [
      'Être boursier CROUS (échelons élevés) ou équivalent étranger',
      'Être en début de cursus dans une grande école partenaire de la fondation, avec un bon dossier',
      'Mentorat, stages réservés, programme culturel et bourses complémentaires (pas de prêt)',
    ],
    montant: 'Bourses complémentaires et accompagnement (montant variable)',
    candidature: 'Inscription sur la plateforme de la fondation',
    lien: 'https://www.fondationflorence.fr/',
  },
  {
    id: 'territoires-grandes-ecoles',
    nom: 'Des Territoires aux Grandes Écoles',
    categorie: 'generales',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1'],
    formations: ['CPGE', 'ECOLE', 'UNIV'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['lycee-dtge'],
    conditions: [
      "Être en terminale dans un lycée conventionné d'un territoire rural ou d'une petite ville, présenté par le proviseur",
      'Viser un cursus sélectif ; sélection sur les résultats, la situation sociale et le projet',
      "Couvre les deux premières années d'études (logement, transports, vie étudiante), avec un tutorat",
    ],
    montant: '6 000 € sur deux ans',
    candidature: 'En terminale, calendrier fixé par chaque association locale (souvent dossier en hiver)',
    lien: 'https://dtge.org/actions/bourses/',
  },
  /* ───────────── Venir étudier en France ───────────── */
  {
    id: 'eiffel',
    nom: 'Bourse Eiffel - master ou ingénieur (Campus France)',
    categorie: 'venir-france',
    genres: TOUS_GENRES,
    age: { min: 0, max: 29 },
    annees: ['B3', 'B4', 'B5'],
    formations: ['ECOLE', 'UNIV'],
    restrictions: [{ annee: 'B3', formations: ['ECOLE'] }],
    cursus: null,
    nationalites: ['UE', 'HORS_UE'],
    exclusNationalites: ['FR'],
    conditions: [
      'Étudiant étranger (Français et binationaux français exclus), 29 ans maximum',
      "Ne pas être déjà inscrit dans un établissement français l'année de la candidature",
      'Master (M1 ou M2) ou cycle ingénieur ; sciences, droit, science politique, économie-gestion…',
      "C'est l'établissement d'accueil qui présente la candidature ; ne paie pas les frais de scolarité",
    ],
    montant: '1 200 €/mois',
    candidature:
      "Via l'établissement d'accueil en France (dépôt à Campus France avant le 6 janvier 2027 ; date interne souvent en novembre)",
    lien: 'https://www.campusfrance.org/fr/le-programme-de-bourses-france-excellence-eiffel',
  },
  {
    id: 'eiffel-doctorat',
    nom: 'Bourse Eiffel - doctorat (Campus France)',
    categorie: 'venir-france',
    genres: TOUS_GENRES,
    age: { min: 0, max: 35 },
    annees: ['DOC'],
    formations: ['ECOLE', 'UNIV'],
    cursus: null,
    nationalites: ['UE', 'HORS_UE'],
    exclusNationalites: ['FR'],
    conditions: [
      'Étudiant étranger (Français et binationaux français exclus), 35 ans maximum',
      '1re année de thèse pour un primo-arrivant (36 mois), ou cotutelle / codirection (12 à 18 mois)',
      "C'est l'établissement d'accueil qui présente la candidature",
    ],
    montant: 'Environ 2 000 à 2 100 €/mois',
    candidature: "Via l'établissement d'accueil en France (dépôt à Campus France avant le 6 janvier 2027)",
    lien: 'https://www.campusfrance.org/fr/le-programme-de-bourses-france-excellence-eiffel',
  },
  {
    id: 'saclay-internationale',
    nom: 'Bourse internationale de master Paris-Saclay',
    categorie: 'venir-france',
    genres: TOUS_GENRES,
    age: { min: 0, max: 29 },
    annees: ['B4', 'B5'],
    formations: ['UNIV'],
    cursus: null,
    nationalites: ['UE', 'HORS_UE'],
    exclusNationalites: ['FR'],
    etablissements: ['saclay'],
    conditions: [
      'Être étranger, avoir moins de 30 ans et être admis en M1 ou M2 à Paris-Saclay (toutes disciplines, hors apprentissage)',
      "N'avoir jamais été inscrit dans l'enseignement supérieur français",
      "Pas d'autre financement de plus de 600 €/mois ; non cumulable avec Eiffel, France Excellence Europa, Erasmus Mundus",
    ],
    montant: "10 000 €/an + jusqu'à 900 € de voyage et visa",
    candidature: 'Proposée par le responsable du master (sélection avant fin mars), pas de candidature spontanée',
    lien: 'https://www.universite-paris-saclay.fr/admission/bourses-et-aides-financieres/bourses-internationales-de-master-0',
  },
  {
    id: 'emile-boutmy',
    nom: 'Bourse Émile Boutmy (Sciences Po)',
    categorie: 'venir-france',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B4'],
    formations: ['ECOLE'],
    cursus: ['sciencespo'],
    nationalites: ['HORS_UE'],
    exclusNationalites: ['FR', 'UE'],
    etablissements: ['sciencespo'],
    conditions: [
      'Être nouvellement admis en 1re année de bachelor ou de master (2 ans) à Sciences Po',
      'Nationalité hors Espace économique européen (double nationalité européenne exclue) et foyer fiscal hors EEE',
      'Non cumulable avec les autres bourses de Sciences Po ; perdue en cas de redoublement',
    ],
    montant: 'Bachelor : exonération totale ou 9 500 €/an ; master : 18 500 €/an',
    candidature:
      "Dans le dossier d'admission à Sciences Po (ex. 13 janvier 2027 pour le bachelor, voie internationale)",
    lien: 'https://www.sciencespo.fr/students/fr/financer/bourses-aides-financieres/bourse-emile-boutmy/',
  },
  {
    id: 'aefe-excellence-major',
    nom: 'Bourse France Excellence-Major (AEFE)',
    categorie: 'venir-france',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1'],
    formations: TOUTES_FORMATIONS,
    cursus: null,
    nationalites: ['UE', 'HORS_UE'],
    exclusNationalites: ['FR'],
    mentionBac: 'TB',
    conditions: [
      "Être élève étranger (non français) en terminale dans un lycée français à l'étranger",
      'Présélection par le proviseur ; attribution définitive avec la mention Très bien au bac',
      "Être admis dans une formation reconnue en France dès la rentrée suivante ; bourse jusqu'à 5 ans",
    ],
    montant: '860 €/mois, 280 €/mois ou couverture santé seule, selon la situation familiale',
    candidature: "Dossier vers février-mars de l'année de terminale, après présélection par le lycée",
    lien: 'https://aefe.gouv.fr/fr/ressources-documentaires/campagne-2026-des-bourses-france-excellence-major-circulaire-et-annexes',
  },
  /* ───────────── Bourses marocaines ───────────── */
  {
    id: 'lycee-mohammed-vi',
    nom: "Bourse du Lycée Mohammed VI d'Excellence",
    categorie: 'maroc',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1'],
    formations: ['CPGE'],
    cursus: ['sciences'],
    nationalites: ['MA'],
    etablissements: ['lm6e'],
    conditions: [
      "Entrer en 1re année de prépa scientifique au Lycée Mohammed VI d'Excellence de Benguerir (études au Maroc)",
      "Être marocain et bachelier de l'année",
    ],
    montant:
      'Bourse complète (admission sur dossier) ou prise en charge de 25 % à 100 % selon les revenus (admission sur entretien)',
    candidature: 'Via le portail national des CPGE, en juin après le bac',
    lien: 'https://lm6e.ma/cpge/presentation-cpge',
  },
  {
    id: 'firsi',
    nom: 'Bourse FIRSI - Grandes écoles françaises',
    categorie: 'maroc',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B3'],
    formations: ['ECOLE'],
    cursus: ['sciences'],
    nationalites: ['MA'],
    ressourcesModestes: true,
    conditions: [
      "Être marocain, issu de prépa et admis sur concours en 1re année d'une école d'ingénieurs française éligible",
      'Excellence académique et ressources limitées',
      'Pour 3 ans ; suspendue en cas de redoublement, césure ou apprentissage',
    ],
    montant: "Jusqu'à 100 000 dirhams par an (installation, vie, scolarité, billet aller-retour)",
    candidature: 'En ligne sur firsi.org, de mi-janvier à mi-mai',
    lien: 'https://www.firsi.org/soutien-a-l-enseignement-d-excellence/grandes-ecoles-fran%C3%A7aises',
  },
  {
    id: 'merite-maroc',
    nom: "Bourse de mérite du ministère marocain de l'Éducation nationale",
    categorie: 'maroc',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B3'],
    formations: ['ECOLE'],
    cursus: ['sciences', 'commerce'],
    nationalites: ['MA'],
    conditions: [
      "Être marocain, avoir fait deux ans de prépa et entrer en 1re année d'une grande école de la liste officielle (ingénieurs ou commerce)",
      "Attribution selon le rang au concours et le rang de l'école ; non cumulable avec une bourse étrangère",
      'Engagement à travailler au moins 4 ans au Maroc après le diplôme',
    ],
    montant: "50 000 dirhams/an + 6 000 dirhams de frais d'inscription, pendant 3 ans",
    candidature: 'En ligne sur cpge.ac.ma après les résultats des concours',
    lien: 'https://cpge.men.gov.ma/CPGEPages/Cont/DocumentsBM.aspx',
  },
  {
    id: 'maison-alumni-maroc',
    nom: 'Bourse de la Maison des Alumni au Maroc',
    categorie: 'maroc',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B4', 'B5'],
    formations: ['ECOLE', 'UNIV'],
    cursus: null,
    nationalites: ['MA'],
    exclusNationalites: ['FR'],
    avertissement: "L'édition 2026 a fermé le 5 avril 2026 ; aucune édition 2027 n'est annoncée pour l'instant.",
    conditions: [
      'Être marocain sans la nationalité française, avec un excellent dossier',
      'Être admis dans un master en alternance en France, ou en M1 menant à un M2 en alternance',
      'Non cumulable avec une autre bourse',
    ],
    montant: "Non précisé (bourse courte de 2-3 mois ou longue jusqu'à 10 mois)",
    candidature: 'Dossier par mail à francealumni@ifmaroc.com',
    lien: 'https://www.maroc.campusfrance.org/bourse-de-la-maison-des-alumni-2026',
  },
  /* ───────────── Étudier à l'étranger ───────────── */
  {
    id: 'ami-crous',
    nom: 'Aide à la mobilité internationale (AMI - CROUS)',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2', 'B3', 'B4', 'B5'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    crous: 'requis',
    ressourcesModestes: true,
    etranger: true,
    conditions: [
      'Être boursier sur critères sociaux et préparer un diplôme national',
      "Échange ou stage à l'étranger intégré au cursus, de 1 à 10 mois (10 mois max. sur toute la scolarité)",
    ],
    montant: '400 €/mois',
    candidature: 'Auprès du service des relations internationales de son établissement',
    lien: 'https://www.service-public.fr/particuliers/vosdroits/F380',
  },
  {
    id: 'erasmus',
    nom: 'Bourse Erasmus+',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2', 'B3', 'B4', 'B5', 'DOC'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    etranger: true,
    conditions: [
      'Être dans un établissement titulaire de la charte Erasmus+ (BTS, BUT, licence, master, doctorat)',
      "Études à l'étranger à partir de la 2e année ; stage dès la 1re année ; de 2 à 12 mois",
      "Pays européens du programme et certains pays partenaires selon les accords de l'établissement",
    ],
    montant: 'Environ 300 à 700 €/mois selon le pays (+ 250 €/mois pour certains publics)',
    candidature: 'Auprès du service des relations internationales de son établissement',
    lien: 'https://www.etudiant.gouv.fr/fr/bourses-erasmus-et-aide-la-mobilite-internationale-ami-67',
  },
  {
    id: 'fulbright',
    nom: 'Bourse Fulbright (États-Unis)',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B5', 'DOC'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: null,
    nationalites: ['FR'],
    etranger: true,
    conditions: [
      "Être français (binationaux franco-américains et titulaires d'une carte verte exclus)",
      "Avoir validé au moins 3 années d'études au dépôt : on candidate en M1, en M2 ou après le diplôme",
      "Financer la 1re année d'un master ou d'un PhD aux États-Unis ; TOEFL ou IELTS exigé",
    ],
    montant: '40 000 $ (+ 1 200 € de voyage, visa et assurance)',
    candidature: "Date limite le 1er décembre de l'année précédant le départ (cycle 2027-2028 clos)",
    lien: 'https://fulbright-france.org/fr/bourses/etudiantes-etudiants/programme-etudiant',
  },
  {
    id: 'ledoux',
    nom: 'Fondation Pierre Ledoux - Jeunesse internationale',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: { min: 16, max: 35 },
    annees: ['B1', 'B2', 'B3', 'B4', 'B5', 'DOC'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: null,
    nationalites: ['FR'],
    ressourcesModestes: true,
    etranger: true,
    etablissements: ['hec', 'sciencespo', 'dauphine', 'iut', 'inalco'],
    conditions: [
      'Être français, avoir 16 à 35 ans, de bons résultats et des ressources modestes',
      'Être dans un établissement partenaire (HEC, Sciences Po, Dauphine, IUT, INALCO, EFEO, Institut Pasteur) : la candidature passe par lui',
      "Séjour d'études, de stage ou de recherche hors de l'« Europe des quinze », de préférence dans un pays émergent",
    ],
    montant: "Cofinancement partiel, variable selon l'établissement (Sciences Po : environ 2 000 €)",
    candidature: "Auprès de son établissement, en début d'année",
    lien: 'https://www.fondationdefrance.org/fr/annuaire-des-fondations/fondation-pierre-ledoux-jeunesse-internationale',
  },
  {
    id: 'rotary',
    nom: 'Bourse internationale Rotary',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B4', 'B5', 'DOC'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    etranger: true,
    conditions: [
      "1 à 4 ans de master ou de doctorat à l'étranger, dans un pays dont on n'a pas la nationalité",
      "Projet lié à un axe du Rotary : paix, maladies, eau, santé de la mère et de l'enfant, éducation, développement économique, environnement",
      "Être déjà admis dans l'université et parrainé par un club Rotary",
    ],
    montant: "Pas de montant fixe (projet d'au moins 30 000 $)",
    candidature:
      "Contacter tôt le club Rotary le plus proche ; dossier à la Fondation Rotary au plus tard le 30 juin pour un départ à l'automne",
    lien: 'https://www.rotary.org/fr-fr/get-involved/rotary-scholarships',
  },
  {
    id: 'rosa-luxemburg',
    nom: 'Rosa Luxemburg Stiftung (Allemagne)',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B4', 'B5', 'DOC'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    etranger: true,
    conditions: [
      "Master (licence déjà obtenue) ou doctorat dans une université allemande ; la licence n'est pas financée",
      'Allemand niveau B2 justifié ; pas plus de 15 mois de présence en Allemagne à la candidature',
      'Très bons résultats et engagement social ou politique ; priorité aux femmes et aux personnes en difficulté sociale',
    ],
    montant: 'Environ 934 €/mois (master), 1 400 €/mois (doctorat)',
    candidature: "En ligne d'août au 1er octobre 2027",
    lien: 'https://www.rosalux.de/en/foundation/studienwerk/scholarships',
  },
  {
    id: 'msca',
    nom: 'MSCA Doctoral Networks (Marie Skłodowska-Curie)',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: null,
    annees: ['DOC'],
    formations: ['ECOLE', 'UNIV'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    etranger: true,
    conditions: [
      'Contrat de doctorant salarié dans un réseau doctoral européen ; toutes disciplines ; pas déjà docteur',
      "Règle de mobilité : ne pas avoir vécu plus de 12 mois sur les 36 derniers dans le pays qui recrute (il faut donc partir à l'étranger)",
    ],
    montant: "4 250 €/mois brut (× coefficient du pays) + 710 €/mois de mobilité (projets de l'appel 2026)",
    candidature: 'Candidature directe aux offres publiées sur EURAXESS, chacune avec sa date limite',
    lien: 'https://euraxess.ec.europa.eu/jobs',
  },
  {
    id: 'gates-cambridge',
    nom: 'Gates Cambridge',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B4', 'B5', 'DOC'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    etranger: true,
    conditions: [
      "Toute nationalité sauf britannique ; postuler à un PhD ou à un master d'un an (MPhil, MRes, LLM…) à Cambridge",
      'Excellence académique, engagement pour les autres et potentiel de leadership',
    ],
    montant: "Frais de scolarité + 23 152 £/an pour vivre, billets d'avion, visa et assurance santé",
    candidature: 'Dates limites selon le cursus : 8 décembre 2026 ou 6 janvier 2027 (entrée 2027-2028)',
    lien: 'https://www.gatescambridge.org/',
  },
  {
    id: 'schwarzman',
    nom: 'Schwarzman Scholars (Chine)',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: { min: 18, max: 28 },
    annees: ['B4', 'B5'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    etranger: true,
    conditions: [
      "Master d'un an à l'université Tsinghua (Pékin) ; avoir au moins 18 ans et moins de 29 ans au 1er août de l'entrée",
      "Licence obtenue au plus tard le 1er août de l'entrée (promotion 2028-2029 : 1er août 2028)",
      'Anglais : TOEFL 100, IELTS 7, Duolingo 130 ou Cambridge 185 ; excellence et leadership',
    ],
    montant: 'Tout est pris en charge : scolarité, logement, repas, voyage, assurance, allocation',
    candidature: "D'avril à septembre 2027",
    lien: 'https://www.schwarzmanscholars.org/admissions/application-instructions/',
  },
  {
    id: 'science-leuven',
    nom: 'Science@leuven scholarship (KU Leuven, Belgique)',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B4'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    etranger: true,
    conditions: [
      'Toute nationalité sauf belge ; licence obtenue hors de Belgique, sans master ni doctorat',
      'Excellents résultats et admission dans un master scientifique de la KU Leuven',
      'TOEFL 94 ou IELTS 7 ; deux lettres de recommandation',
    ],
    montant: '12 000 €/an (2 ans max.)',
    candidature: 'Du 1er octobre 2026 au 15 février 2027',
    lien: 'https://www.kuleuven.be/scholarships/year/2027-2028/science-leuven-scholarship',
  },
  {
    id: 'germaine-cox',
    nom: 'Germaine Cox Scholarship (KU Leuven, Belgique)',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B4', 'B5'],
    formations: ['UNIV'],
    cursus: ['droit'],
    nationalites: ['HORS_UE'],
    ressourcesModestes: true,
    etranger: true,
    conditions: [
      "Être ressortissant d'un pays en développement de la liste de l'OCDE (Maroc notamment) ; Français et Européens exclus",
      "Diplôme de droit permettant d'exercer comme avocat dans son pays ; Advanced LL.M. International and European Law",
      'Réelles difficultés financières ; anglais IELTS 7 ou TOEFL 100 ; 3 lettres de recommandation',
    ],
    montant: 'Réduction partielle des frais de scolarité (1 an)',
    candidature: 'Du 8 octobre 2026 au 31 mars 2027',
    lien: 'https://www.kuleuven.be/scholarships/year/2027-2028/germaine-cox-scholarship',
  },
  {
    id: 'fresh',
    nom: 'Financement doctoral FRESH (Belgique)',
    categorie: 'etranger',
    genres: TOUS_GENRES,
    age: null,
    annees: ['DOC'],
    formations: ['ECOLE', 'UNIV'],
    cursus: ['commerce', 'sciencespo', 'droit'],
    nationalites: TOUTES_NATIONALITES,
    etranger: true,
    conditions: [
      'Thèse en sciences humaines et sociales (droit, économie, gestion, science politique…) à fort impact sociétal',
      'Master donnant accès au doctorat et promoteur dans une université de la Fédération Wallonie-Bruxelles',
      "Thèse qui commence, ou commencée depuis moins d'un an",
    ],
    montant: 'Environ 34 600 € puis 36 240 € bruts/an, 4 ans max.',
    candidature: 'Appel annuel en juillet-août',
    lien: 'https://www.frs-fnrs.be/en/fundings/fresh-2026-human-sciences-research-fund-fonds-pour-la-recherche-en-sciences-humaines',
  },
  /* ───────────── Bourses scientifiques ───────────── */
  {
    id: 'georges-besse',
    nom: 'Bourse Georges Besse',
    categorie: 'sciences',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2', 'B3', 'B4'],
    formations: TOUTES_FORMATIONS,
    restrictions: [{ annee: 'B4', formations: ['ECOLE'] }],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    conditions: [
      "Être scolarisé en France (toute nationalité) avec le projet de devenir ingénieur : terminale scientifique, prépa, BTS, BUT, université ou début d'école d'ingénieurs",
      'Très bons résultats et difficultés financières',
      "Aide réévaluée chaque année jusqu'au diplôme d'ingénieur",
    ],
    montant: 'Variable selon la situation',
    candidature: 'Dossier en ligne de janvier à mars, entretien début juin',
    lien: 'https://www.fondationbesse.com/devenir-laureat/',
  },
  {
    id: 'maths-au-feminin',
    nom: 'Bourse junior « Mathématique au féminin »',
    categorie: 'sciences',
    genres: ['F'],
    age: null,
    annees: ['B3'],
    formations: ['UNIV', 'AUTRE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    etablissements: ['saclay', 'ipparis'],
    conditions: [
      "Entrer en L3 de mathématiques (ou double licence avec maths) à Paris-Saclay, ou en L3 du Bachelor de l'IP Paris, après une L2 ou une prépa",
      'Excellents résultats, surtout en maths, et lettres de recommandation ; toutes nationalités',
      "Reconduite en M1 et M2 ; non cumulable avec une autre bourse d'excellence",
    ],
    montant: "11 000 € net par an + frais d'inscription",
    candidature: 'Appel ouvert mi-février (clôture le 12 avril en 2026)',
    lien: 'https://fondation-hadamard.fr/fr/programmes/les-programmes-transverses/fmjh-care/bourses-junior-mathematique-au-feminin/',
  },
  {
    id: 'sebastienne-guyot',
    nom: 'Bourse Sébastienne Guyot (Fondation CentraleSupélec)',
    categorie: 'sciences',
    genres: ['F'],
    age: null,
    annees: ['B3', 'B4'],
    formations: ['ECOLE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['centralesupelec'],
    conditions: [
      'Être en 1re année du cycle ingénieur de CentraleSupélec (après prépa ou licence)',
      'Situation financière peu favorable, excellents résultats, motivation',
    ],
    montant: '24 000 € (8 000 €/an pendant 3 ans)',
    candidature: 'Dossier examiné en novembre de la 1re année, puis entretien ; attribution en décembre',
    lien: 'https://www.fondation-centralesupelec.fr/espaces-dedies/etudiants',
  },
  {
    id: 'sophie-germain',
    nom: 'Bourse Sophie Germain (Fondation Hadamard)',
    categorie: 'sciences',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B4', 'B5'],
    formations: ['UNIV', 'ECOLE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    etablissements: ['saclay', 'ipparis'],
    conditions: [
      "Entrer en M1 ou M2 « Mathématiques et applications » (parcours recherche) à Paris-Saclay ou à l'IP Paris",
      'Excellence académique, deux lettres de recommandation ; toutes nationalités',
      "Non cumulable avec une autre bourse d'excellence",
    ],
    montant: "11 000 € net par an + frais d'inscription",
    candidature:
      'Du 21 octobre 2026 au 24 janvier 2027 (hors Paris-Saclay) ; de mars à début juin (étudiants de Paris-Saclay)',
    lien: 'https://fondation-hadamard.fr/fr/programmes/les-programmes-transverses/le-programme-gradue/candidater-a-une-bourse-sophie-germain/',
  },
  {
    id: 'cy-excellence',
    nom: "Bourse d'excellence recherche CY Paris Université",
    categorie: 'sciences',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B5'],
    formations: ['UNIV', 'ECOLE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    etablissements: ['cytech'],
    conditions: [
      "S'inscrire en M2 d'un master de CY Tech adossé à un laboratoire (maths, informatique, physique)",
      'Excellent dossier et projet professionnel cohérent ; toutes nationalités',
    ],
    montant: '7 000 € sur 10 mois',
    candidature: 'Dossier par mail à christine.richter@cyu.fr, début mai',
    lien: 'https://cytech.cyu.fr/vie-etudiante-a-cy-tech/financer-ses-etudes',
  },
  {
    id: 'fondateurs-saclay',
    nom: 'Bourse des Fondateurs Paris-Saclay',
    categorie: 'sciences',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2', 'B3', 'B4', 'B5'],
    formations: ['UNIV'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['saclay'],
    avertissement: 'Aucune procédure de candidature publiée : se renseigner auprès du responsable de sa formation.',
    conditions: [
      'Être en difficulté financière dans certaines licences ou certains masters de Paris-Saclay',
      "Attribuée par une commission sur l'excellence et des critères sociaux ; cumulable avec la bourse CROUS",
    ],
    montant: '6 000 € (licence) ou 12 000 € (master) par an',
    candidature: 'Se renseigner auprès du responsable de sa formation',
    lien: 'https://www.fondation.universite-paris-saclay.fr/la-bourse-des-fondateurs',
  },
  {
    id: 'mixtia',
    nom: 'Bourse MixtAI² (Paris-Saclay)',
    categorie: 'sciences',
    genres: ['F'],
    age: null,
    annees: ['B2', 'B3', 'B4', 'B5'],
    formations: ['UNIV'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    etablissements: ['saclay'],
    conditions: [
      "Être une étudiante en L2, L3, M1 ou M2 dans l'une des 12 formations en IA et science des données de Paris-Saclay (hors alternance)",
      "Candidature via le responsable de formation ; sélection sur l'excellence",
      'Cumulable avec la bourse CROUS, pas avec une autre bourse de Paris-Saclay',
    ],
    montant: '5 000 €/an en licence, 11 000 €/an en master (pour une année)',
    candidature: 'Mai à juin, via le responsable de formation',
    lien: 'https://www.dataia.eu/index.php/node/1649',
  },
  {
    id: 'fondation-centralesupelec',
    nom: 'Bourses de vie de la Fondation CentraleSupélec',
    categorie: 'sciences',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B3', 'B4'],
    formations: ['ECOLE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['centralesupelec'],
    conditions: [
      'Être en 1re année du cycle ingénieur de CentraleSupélec et avoir du mal à financer sa scolarité ou sa vie sur le campus',
      'Boursiers CROUS : complément automatique de 2 000 € en 1re année et 1 000 € en 2e année',
    ],
    montant: 'Bourse de vie selon la situation ; 3 000 € sur 2 ans pour les boursiers CROUS',
    candidature: 'Dossier au bureau de la Fondation ; commissions en octobre, janvier et mai',
    lien: 'https://www.fondation-centralesupelec.fr/espaces-dedies/etudiants/',
  },
  {
    id: 'fondation-polytechnique',
    nom: "Bourse 4A de la Fondation de l'École polytechnique",
    categorie: 'sciences',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B5'],
    formations: ['ECOLE'],
    cursus: ['sciences'],
    nationalites: ['UE', 'HORS_UE'],
    exclusNationalites: ['FR'],
    etablissements: ['ipparis'],
    conditions: [
      'Être élève international du cycle ingénieur polytechnicien (binationaux français exclus) et faire sa 4e année en France',
      'Candidature pendant la 3e année, puis entretien',
    ],
    montant: '7 150 €',
    candidature: "En ligne auprès du pôle mobilité internationale de l'École",
    lien: 'https://www.polytechnique.edu/fondation/les-missions/accompagner-les-eleves/les-aides-financieres',
  },
  {
    id: 'ecole-des-ponts',
    nom: "Aide de l'École des Ponts aux non-boursiers",
    categorie: 'sciences',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B3', 'B4', 'B5'],
    formations: ['ECOLE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    crous: 'exclu',
    ressourcesModestes: true,
    etablissements: ['ponts'],
    avertissement: "Aide annoncée pour l'année 2026-2027 : vérifier auprès de l'École qu'elle est reconduite.",
    conditions: [
      "Être élève-ingénieur de l'École des Ponts sans droit à la bourse CROUS (notamment étudiant international)",
      'Résultats, projet, situation financière et engagements examinés ; complète les autres financements',
    ],
    montant: 'Selon la situation (non publié)',
    candidature: 'Modalités annoncées à la rentrée de septembre, commission en octobre',
    lien: 'https://ecoledesponts.fr/actualites-evenements/rentree-2026-2027-lecole-met-en-place-une-aide-pour-les-eleves-ingenieurs-non-eligibles-aux-bourses',
  },
  {
    id: 'jacques-coiffard',
    nom: 'Bourse Jacques Coiffard (Fondation des Ponts)',
    categorie: 'sciences',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B4', 'B5'],
    formations: ['ECOLE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    etranger: true,
    etablissements: ['ponts'],
    conditions: [
      "Être élève méritant de l'École des Ponts, en formation d'ingénieur",
      "Financer une période de formation à l'étranger en génie civil ou construction",
    ],
    montant: "Jusqu'à 12 000 €",
    candidature: "Dossier au département d'enseignement, avant début mai (7 mai en 2026)",
    lien: 'https://www.fondationdesponts.fr/bourses-jacques-coiffard/',
  },
  {
    id: 'fsmp',
    nom: 'Bourse PGSM (Fondation Sciences Mathématiques de Paris)',
    categorie: 'sciences',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B4', 'B5'],
    formations: ['UNIV', 'ECOLE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    etablissements: ['reseau-fsmp'],
    conditions: [
      "Master de mathématiques ou d'informatique fondamentale dans un établissement du réseau FSMP à Paris",
      'Appel international réservé aux étudiants qui étudient actuellement hors de France ; 2e appel réservé aux étudiants déjà dans le réseau',
      'Excellent dossier universitaire',
    ],
    montant: '1 150 €/mois',
    candidature: 'Appel international du 30 octobre 2026 au 22 janvier 2027 ; 2e appel du 26 février au 20 avril 2027',
    lien: 'https://sciencesmaths-paris.fr/en/pgsm-master',
  },
  {
    id: 'amelia-earhart',
    nom: 'Amelia Earhart Fellowship (Zonta International)',
    categorie: 'sciences',
    genres: ['F'],
    age: null,
    annees: ['DOC'],
    formations: ['UNIV', 'ECOLE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    conditions: [
      'Doctorat à temps plein en ingénierie aérospatiale ou sciences spatiales ; toute nationalité',
      "Avoir terminé au moins une année de doctorat, ou avoir un master appliqué à l'aérospatiale",
      'Dossier en anglais',
    ],
    montant: '12 000 $',
    candidature: 'Campagne 2027 close ; le prochain cycle sera publié en août 2027',
    lien: 'https://zonta.org/Web/Programs/Education/Amelia_Earhart_Fellowship',
  },
  {
    id: 'sanofi-nextgen',
    nom: 'Sanofi NextGen',
    categorie: 'sciences',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B3', 'B4', 'B5'],
    formations: ['ECOLE'],
    cursus: ['sciences', 'commerce'],
    nationalites: TOUTES_NATIONALITES,
    etablissements: ['essec', 'supbiotech', 'enstbb'],
    avertissement: 'Aucune campagne publiée depuis 2024 : se renseigner auprès du service des bourses de son école.',
    conditions: [
      'Profil sous-représenté (QPV, boursier, situation de handicap…) dans une école partenaire, pour les métiers de la santé',
      'Excellent dossier ; étudiants en pharmacie ou médecine exclus',
    ],
    montant: '8 000 €/an (Grande École) ou 12 000 € (mastère spécialisé), avec mentorat',
    candidature: 'Via son école partenaire',
    lien: 'https://www.sanofi.com/fr/notre-entreprise/durabilite/inclusion/un-million-de-conversations/bourse-sanofi-nextgen',
  },
  /* ───────────── Droit / Sciences Po ───────────── */
  {
    id: 'sciencespo-complement-crous',
    nom: 'Complément à la bourse CROUS (Sciences Po)',
    categorie: 'droit-sciencespo',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2', 'B3', 'B4', 'B5'],
    formations: ['ECOLE'],
    cursus: ['sciencespo'],
    nationalites: TOUTES_NATIONALITES,
    crous: 'requis',
    ressourcesModestes: true,
    etablissements: ['sciencespo'],
    conditions: [
      'Être boursier CROUS et inscrit en bachelor ou en master à Sciences Po',
      'Non versé en apprentissage, en master en un an ni en préparation aux concours ; suspendu en césure',
    ],
    montant: 'Exonération des droits de scolarité + 75 % de la bourse CROUS',
    candidature: 'Automatique',
    lien: 'https://www.sciencespo.fr/students/fr/financer/bourses-aides-financieres/etudiants-francais',
  },
  {
    id: 'talents-fonction-publique',
    nom: 'Bourse Talents (concours de la fonction publique)',
    categorie: 'droit-sciencespo',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2', 'B3', 'B4', 'B5'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: null,
    nationalites: ['FR', 'UE'],
    ressourcesModestes: true,
    etablissements: ['prepa-talents'],
    conditions: [
      "Être admis dans une Prépa Talents (université, IEP, IPAG…) ou un Parcours Talents (dernière année d'école d'ingénieurs)",
      'Ressources sous le plafond des bourses CROUS (sans devoir être boursier) ; sélection sur dossier et entretien',
      "Assiduité et présence aux épreuves d'un concours visé, sinon remboursement",
    ],
    montant: '5 000 €/an',
    candidature: "Sans démarche une fois admis : l'établissement transmet la liste au préfet de région",
    lien: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F17482',
  },
  {
    id: 'cnb',
    nom: 'Aide du Conseil national des barreaux',
    categorie: 'droit-sciencespo',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B5'],
    formations: ['ECOLE', 'UNIV', 'AUTRE'],
    cursus: ['droit'],
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    conditions: [
      "Être élève avocat (après le CRFPA) en école d'avocats, à temps plein ; toutes nationalités",
      'Revenu fiscal de référence divisé par le nombre de personnes à charge inférieur à 8 000 €',
    ],
    montant: '3 000 € à 5 000 €, ou 1 900 € limités aux frais de formation',
    candidature: "Dossier à renvoyer à son école d'avocats, qui fixe la date limite",
    lien: 'https://cnb.avocat.fr/l-aide-sur-criteres-sociaux',
  },
  {
    id: 'lealaw',
    nom: 'Fonds Lealaw',
    categorie: 'droit-sciencespo',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B4', 'B5'],
    formations: ['UNIV'],
    cursus: ['droit'],
    nationalites: TOUTES_NATIONALITES,
    crous: 'requis',
    ressourcesModestes: true,
    conditions: [
      "Être boursier CROUS (échelon 0 à 7), inscrit dans un IEJ et préparer l'examen du CRFPA de l'année",
      'Finance la prépa CRFPA lealaw uniquement',
    ],
    montant: 'Prépa annuelle 450 € ou estivale 390 €',
    candidature: 'Formulaire en ligne (attestation CROUS et motivation)',
    lien: 'https://lealaw.fr/etudiants-boursiers/',
  },
  /* ───────────── Commerce ───────────── */
  {
    id: 'jacques-lambert',
    nom: 'Bourse Jacques Lambert (Fondation de France)',
    categorie: 'commerce',
    genres: TOUS_GENRES,
    age: { min: 18, max: 22 },
    annees: ['B3'],
    formations: ['ECOLE'],
    cursus: ['commerce'],
    nationalites: ['FR'],
    ressourcesModestes: true,
    conditions: [
      "Être en 1re année d'une école de commerce recrutant après la prépa ou à bac+2",
      'Avoir 18 à 22 ans, être français, avec de très bons résultats et des ressources modestes',
      "L'école transmet au plus 3 dossiers ; aide unique, non renouvelable",
    ],
    montant: 'Environ 2 500 à 3 000 €, déduits des frais de scolarité',
    candidature: 'Dossier à déposer auprès de son école, début février',
    lien: 'https://www.fondationdefrance.org/fr/guide',
  },
  {
    id: 'fondation-edhec',
    nom: 'Fondation EDHEC',
    categorie: 'commerce',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B3', 'B4', 'B5'],
    formations: ['ECOLE'],
    cursus: ['commerce'],
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['edhec'],
    conditions: [
      "Être au Programme Grande École de l'EDHEC",
      'Boursiers CROUS : réduction des frais de 10 % (échelon 0 bis) à 100 % (échelon 7)',
      "Foyer fiscal à l'étranger : bourse si le quotient familial est inférieur à 19 000 €",
    ],
    montant: 'Réduction de 10 % à 100 % des frais (boursiers CROUS) ; 3 400 € à 4 600 € (étudiants étrangers)',
    candidature: "À l'inscription chaque année ; déposer la notification CROUS sur MyEDHEC",
    lien: 'https://www.edhec.edu/fr/programmes/grande-ecole/admissions-et-financement/financement',
  },
  {
    id: 'fondation-hec',
    nom: 'Fondation HEC',
    categorie: 'commerce',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B3', 'B4', 'B5'],
    formations: ['ECOLE'],
    cursus: ['commerce'],
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['hec'],
    conditions: [
      'Être admis ou inscrit à HEC Paris (Grande École ou master)',
      'Boursiers CROUS (Grande École) : 20 % à 100 % des frais de scolarité ; autres étudiants : exonération partielle possible sur critères sociaux',
    ],
    montant: 'De 20 % (échelon 0 bis) à 100 % (échelons 4 à 7) des frais de scolarité',
    candidature: "Après les notifications CROUS et l'admission à HEC (faire son DSE entre janvier et mai)",
    lien: 'https://www.hec.edu/fr/l-ecole/egalite-des-chances/bourses-sociales-grande-ecole-masters',
  },
  /* ───────────── Classes préparatoires ───────────── */
  {
    id: 'frais-concours-cpge',
    nom: 'Aide aux frais de concours CPGE (Île-de-France)',
    categorie: 'cpge',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B2', 'B3'],
    formations: ['CPGE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['idf'],
    conditions: [
      "Être en 2e année de prépa dans un lycée public ou privé sous contrat d'Île-de-France",
      'Quotient familial annuel inférieur ou égal à 10 140 €',
      'Remboursement sur justificatifs (inscription, transport, hébergement)',
    ],
    montant: '325 € par concours, 3 concours max.',
    candidature: "Dossier à l'intendance de son lycée",
    lien: 'https://lycees.iledefrance.fr/dotation-budgetaire',
  },
  {
    id: 'maison-jeunes-talents',
    nom: 'Maison des Jeunes Talents',
    categorie: 'cpge',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2'],
    formations: ['CPGE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    crous: 'requis',
    ressourcesModestes: true,
    etablissements: ['paris-lyon'],
    conditions: [
      'Être boursier CROUS, admis en 1re ou 2e année dans une prépa publique à Paris ou à Lyon (toutes filières)',
      "Priorité aux élèves qui entrent en 1re année ; séjour linguistique l'été obligatoire",
    ],
    montant: 'Hébergement et repas gratuits, avec accompagnement',
    candidature: 'De début avril à mi-juillet 2027 pour la rentrée 2027, puis entretien',
    lien: 'https://fondation.groupelbpam.com/fondation-groupe-lbp-am/maisons-des-jeunes-talents-candidater/',
  },
  {
    id: 'fondation-potter',
    nom: 'Fondation Anne et Frédéric Potter',
    categorie: 'cpge',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1'],
    formations: ['CPGE'],
    cursus: ['sciences'],
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    conditions: [
      'Candidater en terminale : bac général avec spécialités scientifiques et prépa scientifique demandée sur Parcoursup',
      'Excellents résultats en 1re et terminale ; être boursier au lycée ou avoir des difficultés financières',
      "L'aide suit ensuite l'élève en prépa puis en école d'ingénieurs",
    ],
    montant: 'Personnalisé selon les besoins',
    candidature: 'À partir de janvier 2027',
    lien: 'https://www.fonds-potter.org/',
  },
  {
    id: 'fondation-odon-vallet',
    nom: 'Bourse Fondation Odon Vallet',
    categorie: 'cpge',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2', 'B3'],
    formations: ['CPGE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['odonvallet'],
    conditions: [
      'Être élève des lycées Louis-le-Grand, Henri-IV, Saint-Louis ou Jean-Baptiste-Say (Paris)',
      'Bons résultats et ressources modestes',
    ],
    montant: "Non publié par la fondation (document TW3 : frais d'internat + 50 %)",
    candidature: 'Via le lycée : le proviseur transmet les dossiers',
    lien: 'https://www.fondationdefrance.org/fr/annuaire-des-fondations/fondation-vallet',
  },
  {
    id: 'lycee-du-parc-etudes',
    nom: "Fondation Lycée du Parc - Bourse d'études",
    categorie: 'cpge',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B1', 'B2', 'B3'],
    formations: ['CPGE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['lyceeparc'],
    conditions: [
      'Être en prépa au lycée du Parc (Lyon), toutes filières',
      'Selon les besoins et la situation familiale',
    ],
    montant: 'Entre 250 € et 1 000 €',
    candidature: 'Octobre à novembre',
    lien: 'https://fondationlyceeduparc.fr/bourses/propositions/',
  },
  {
    id: 'lycee-du-parc-concours',
    nom: 'Fondation Lycée du Parc - Bourse concours et oraux',
    categorie: 'cpge',
    genres: TOUS_GENRES,
    age: null,
    annees: ['B2', 'B3'],
    formations: ['CPGE'],
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    ressourcesModestes: true,
    etablissements: ['lyceeparc'],
    conditions: [
      'Être en 2e année de prépa au lycée du Parc et admissible aux oraux',
      "Critères sociaux ; remboursement des frais de transport, d'hébergement et de repas sur justificatifs",
    ],
    montant: 'Variable, dans un plafond fixé par la fondation',
    candidature: 'Mars à mai, au secrétariat des CPGE',
    lien: 'https://fondationlyceeduparc.fr/bourses/propositions/',
  },
  /* ───────────── Bourses pour les femmes ───────────── */
  {
    id: 'soroptimist',
    nom: 'Soroptimist International',
    categorie: 'femmes',
    genres: ['F'],
    age: null,
    annees: ['B1', 'B2', 'B3', 'B4', 'B5', 'DOC'],
    formations: TOUTES_FORMATIONS,
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    avertissement: 'Pas de programme national : conditions et calendrier propres à chaque club.',
    conditions: [
      "Bourses de clubs locaux pour des projets d'études précis, surtout scientifiques et techniques",
      'Certaines sont réservées aux jeunes filles en situation défavorisée',
    ],
    montant: 'Variable selon les clubs',
    candidature: 'Contacter le club Soroptimist le plus proche',
    lien: 'https://www.soroptimist.fr/education-des-femmes-et-des-filles/?d=true',
  },
  {
    id: 'zonta-business',
    nom: 'Zonta Women in Business Leadership Award',
    categorie: 'femmes',
    genres: ['F'],
    age: { min: 18, max: 35 },
    annees: ['B1', 'B2', 'B3', 'B4', 'B5', 'DOC'],
    formations: TOUTES_FORMATIONS,
    cursus: ['commerce'],
    nationalites: TOUTES_NATIONALITES,
    conditions: [
      'Être une femme de 18 à 35 ans, étudiante ou active dans un domaine lié aux affaires',
      "Leadership, esprit d'entreprise et engagement pour les femmes et les filles ou la justice climatique",
      "Dossier en anglais auprès d'un club Zonta",
    ],
    montant: '5 000 $',
    candidature: 'Date limite fixée par chaque club (fin novembre 2026 en général pour le cycle 2027)',
    lien: 'https://www.zonta.org/Web/Programs/Education/Zonta_Women_in_Business_Leadership_Award.aspx',
  },
  {
    id: 'zonta-young-women',
    nom: 'Zonta Young Women in Leadership Award',
    categorie: 'femmes',
    genres: ['F'],
    age: { min: 16, max: 19 },
    annees: ['B1', 'B2', 'B3'],
    formations: TOUTES_FORMATIONS,
    cursus: null,
    nationalites: TOUTES_NATIONALITES,
    conditions: [
      "Avoir entre 16 et 19 ans au 1er avril de l'année de candidature",
      'Engagement bénévole et expérience de leadership (vie lycéenne ou étudiante, associative, politique)',
      "Dossier (en anglais aux niveaux district et international) auprès d'un club Zonta",
    ],
    montant: '5 000 $',
    candidature: 'Sélection par les clubs avant le 1er avril 2027',
    lien: 'https://www.zonta.org/Web/Programs/Education/Zonta_Young_Women_in_Leadership_Award.aspx',
  },
]

/* ─────────────────────────── Logique de correspondance ─────────────────────────── */

/** Nationalités « effectives » : une personne marocaine est aussi extra-européenne. */
export function nationalitesEffectives(nationalites: Nationalite[] = []): Set<Nationalite> {
  const set = new Set<Nationalite>(nationalites)
  if (set.has('MA')) set.add('HORS_UE')
  return set
}

/**
 * Évalue une bourse pour un profil.
 * Renvoie null si la bourse ne correspond pas, sinon
 * { statut: "ok" | "etablissement", alertes: string[] }.
 * Options : ignorerEtablissement (utilisé pour proposer la liste des établissements).
 */
export function evaluerBourse(
  bourse: Bourse,
  r: Reponses,
  { ignorerEtablissement = false }: { ignorerEtablissement?: boolean } = {},
): { statut: 'ok' | 'etablissement'; alertes: string[] } | null {
  if (r.genre && !bourse.genres.includes(r.genre)) return null

  if (bourse.age && typeof r.age === 'number' && Number.isFinite(r.age)) {
    if (r.age < bourse.age.min || r.age > bourse.age.max) return null
  }

  if (r.annee && !bourse.annees.includes(r.annee)) return null

  if (r.formation && r.annee !== 'DOC' && !bourse.formations.includes(r.formation)) return null

  const restriction = bourse.restrictions?.find((x) => x.annee === r.annee)
  if (restriction && r.formation && !restriction.formations.includes(r.formation)) return null

  if (r.cursus && bourse.cursus && !bourse.cursus.includes(r.cursus)) return null

  if (r.nationalites && r.nationalites.length > 0) {
    const nats = nationalitesEffectives(r.nationalites)
    if (!bourse.nationalites.some((n) => nats.has(n))) return null
    if (bourse.exclusNationalites && bourse.exclusNationalites.some((n) => nats.has(n))) return null
  }

  const alertes: string[] = []

  if (bourse.mentionBac && r.annee === 'B1') {
    if (r.mention === 'AB') return null
    if (r.mention === 'B' && bourse.mentionBac === 'TB') return null
    if (r.mention !== 'TB' && r.mention !== 'B') {
      alertes.push(
        bourse.mentionBac === 'TB'
          ? 'Exige la mention Très bien au bac.'
          : 'Exige une mention Bien ou Très bien au bac.',
      )
    }
  }

  if (bourse.crous === 'requis') {
    if (r.crous === 'non') return null
    if (r.crous === 'nsp') alertes.push('Réservée aux boursiers CROUS : pensez à faire votre demande sur le DSE.')
  }
  if (bourse.crous === 'exclu' && r.crous === 'oui') return null
  if (bourse.crous === 'demande' && r.crous === 'non') return null

  if (bourse.ressourcesModestes) {
    const ressources = r.crous === 'oui' ? 'oui' : r.ressources
    if (ressources === 'non') return null
  }

  if (bourse.etranger && r.etranger === 'non') return null

  if (bourse.avertissement) alertes.push(bourse.avertissement)

  if (!ignorerEtablissement && bourse.etablissements) {
    const choisis = r.etablissements || []
    if (!bourse.etablissements.some((e) => choisis.includes(e))) {
      return { statut: 'etablissement', alertes }
    }
  }

  return { statut: 'ok', alertes }
}

/** Établissements à proposer : ceux d'au moins une bourse compatible avec le reste du profil. */
export function etablissementsProposes(r: Reponses): string[] {
  const ids = new Set<string>()
  for (const b of BOURSES) {
    if (!b.etablissements) continue
    if (evaluerBourse(b, r, { ignorerEtablissement: true })) b.etablissements.forEach((e) => ids.add(e))
  }
  return Object.keys(ETABLISSEMENTS).filter((id) => ids.has(id))
}

/** Calcule les résultats pour un profil complet. */
export function calculerResultats(r: Reponses): {
  eligibles: BourseResultat[]
  selonEtablissement: BourseResultat[]
} {
  const eligibles: BourseResultat[] = []
  const selonEtablissement: BourseResultat[] = []
  for (const b of BOURSES) {
    const res = evaluerBourse(b, r)
    if (!res) continue
    const entree = { ...b, alertes: res.alertes }
    if (res.statut === 'ok') eligibles.push(entree)
    else selonEtablissement.push(entree)
  }
  return { eligibles, selonEtablissement }
}
