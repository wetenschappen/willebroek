/**
 * Inhoud en opbouw voor het interactieve Focus-schema:
 * Overzicht derde afweerlinie / specifieke afweer (6SPOWE).
 *
 * Koppelt het 3-kolommen Focus-schema uit het handboek aan de 6SPOWE-termen
 * en de metaforen uit de studiegids (IM.docx).
 */

export const CHAPTERS = [
  { id: 'orientatie', short: 'Start', firstStepIndex: 0 },
  { id: 'midden', short: '1. Midden', firstStepIndex: 1 },
  { id: 'humoraal', short: '2. Humoraal', firstStepIndex: 3 },
  { id: 'cellulair', short: '3. Cellulair', firstStepIndex: 4 },
  { id: 'geheugen', short: '4. Geheugen', firstStepIndex: 5 },
]

/**
 * Alle 11 aanklikbare / onthulbare onderdelen in het Focus-schema.
 * Worden gebruikt voor:
 * - Zelfcheck-modus (labels verbergen en per onderdeel onthullen)
 * - Inspectiekaart in het volledige overzicht
 */
export const DIAGRAM_NODES = {
  apc: {
    id: 'apc',
    label: 'APC',
    sublabel: 'antigeen voor antigeenpresentatie',
    metaphor: 'Vuilnisman & verkenner',
    column: 'start',
    origin: 'Beenmerg → weefsels (bv. macrofaag of dendritische cel)',
    markers: 'MHC-II-eiwit + gepresenteerd antigeen',
    summary:
      'Antigeenpresenterende cel (zoals een macrofaag of dendritische cel) die een pathogeen via fagocytose afbreekt, antigenen toont op MHC-II en cytokines afgeeft.',
  },
  cytokineStart: {
    id: 'cytokineStart',
    label: 'cytokine',
    sublabel: 'alarmsignaal & stimulatie',
    metaphor: 'Alarmbericht',
    column: 'start',
    origin: 'Uitgescheiden door APC / macrofaag',
    markers: 'Chemische signaalstoffen',
    summary:
      'Wekken lokale ontsteking en koorts op en ondersteunen de activatie van de passende T-helperlymfocyt in de lymfeklier.',
  },
  apcThelper: {
    id: 'apcThelper',
    label: 'APC + T-helperlymfocyt',
    sublabel: 'antigeenpresentatie aan CD4⁺',
    metaphor: 'Verkenner meldt bij commandant',
    column: 'start',
    origin: 'T-helpercel: beenmerg → rijping in thymus (CD4⁺)',
    markers: 'MHC-II + antigeen (APC) koppelt aan T-celreceptor & CD4⁺',
    summary:
      'Na specifieke sleutel-op-slot-herkenning volgt klonale expansie: actieve T-helpercellen sturen met cytokines beide takken aan.',
  },
  cytokineBranches: {
    id: 'cytokineBranches',
    label: 'cytokine',
    sublabel: 'aansturing links & rechts',
    metaphor: 'Bevelen van de commandant',
    column: 'start',
    origin: 'Uitgescheiden door actieve T-helperlymfocyt',
    markers: 'Signaalstoffen naar B-cellen en cytotoxische T-cellen',
    summary:
      'Geven tegelijk het startsein aan zowel de humorale tak (B-lymfocyten) als de cellulaire tak (cytotoxische T-lymfocyten).',
  },
  bCell: {
    id: 'bCell',
    label: 'activatie van B-lymfocyten',
    sublabel: 'rijping in beenmerg',
    metaphor: 'Rekruut voor munitiebouw',
    column: 'humoral',
    origin: 'Ontstaan én rijping in het rode beenmerg',
    markers: 'Unieke B-celreceptor voor het vrije antigeen',
    summary:
      'Vangt het specifieke antigeen en krijgt via cytokines van de T-helpercel het startsein tot klonale expansie.',
  },
  plasmaCell: {
    id: 'plasmaCell',
    label: 'plasmacellen',
    sublabel: 'effectorcellen (humoraal)',
    metaphor: 'Munitiefabriek',
    column: 'humoral',
    origin: 'Ontstaan door klonale expansie en differentiatie uit B-lymfocyten',
    markers: 'Sterk ontwikkeld ruw ER (RER) voor massale eiwitproductie',
    summary:
      'Produceren duizenden identieke, Y-vormige antilichamen per seconde tegen exact dit ene antigeen.',
  },
  antibodies: {
    id: 'antibodies',
    label: 'antilichamen',
    sublabel: 'antistoffen / immunoglobulinen',
    metaphor: 'Specifieke munitie',
    column: 'humoral',
    origin: 'Afgegeven door plasmacellen in bloed en lymfe',
    markers: 'Y-vormige eiwitten met specifieke antigeenbindingsplaatsen',
    summary:
      'Kleven vast op vrije virussen, bacteriën of toxines buiten cellen (neutralisatie) zodat macrofagen ze makkelijk opruimen.',
  },
  tcCell: {
    id: 'tcCell',
    label: 'activatie van cytotoxische T-lymfocyten',
    sublabel: 'rijping in thymus (CD8⁺)',
    metaphor: 'Vechter / sluipschutter',
    column: 'cellular',
    origin: 'Beenmerg → rijping in thymus (CD8⁺)',
    markers: 'T-celreceptor & CD8⁺ herkennen antigeen op MHC-I',
    summary:
      'Herkent het specifieke antigeen op MHC-I en krijgt via cytokines van de T-helpercel het startsein voor klonale expansie tot actieve doders en geheugencellen.',
  },
  infectedKill: {
    id: 'infectedKill',
    label: 'doden van geïnfecteerde cel',
    sublabel: 'perforines → apoptose',
    metaphor: 'Gekaapte virusfabriek uitschakelen',
    column: 'cellular',
    origin: 'Cytotoxische T-lymfocyt + besmette lichaamscel',
    markers: 'MHC-I-noodsignaal + perforines (poriën) en enzymen',
    summary:
      'De besmette cel toont virusantigeen op MHC-I. De cytotoxische T-cel boort met perforines poriën in het membraan en zet de cel met enzymen aan tot nette zelfdoding (apoptose).',
  },
  tMemory: {
    id: 'tMemory',
    label: 'T-geheugenlymfocyten',
    sublabel: 'cellulair geheugen',
    metaphor: 'Veteranen (cellulaire tak)',
    column: 'cellular',
    origin: 'Afsplitsing tijdens klonale expansie',
    markers: 'Langlevende specifieke T-cellen',
    summary:
      'Blijven jarenlang op wacht en schakelen bij een tweede besmetting besmette cellen in 1–2 dagen uit.',
  },
  bMemory: {
    id: 'bMemory',
    label: 'B-geheugenlymfocyten',
    sublabel: 'humoraal geheugen',
    metaphor: 'Het archief (antilichaamrecept)',
    column: 'humoral',
    origin: 'Afsplitsing tijdens klonale expansie',
    markers: 'Langlevende specifieke B-cellen',
    summary:
      'Bewaren het recept voor deze antilichamen en zorgen bij een tweede besmetting voor een razendsnelle, hoge antistofpiek.',
  },
}

/**
 * De 7 opbouwende lesstappen.
 * `revealed` bepaalt welke delen van het Focus-schema zichtbaar zijn.
 * `focused` bepaalt welke delen in deze stap de visuele nadruk krijgen.
 */
export const STEPS = [
  {
    id: 'orientatie',
    chapter: 'orientatie',
    badge: 'Oriëntatie · Leesrichting',
    title: 'Hoe lees je dit Focus-schema?',
    metaphorRole: 'Kasteel met 3 muren',
    bioTerm: 'Derde afweerlinie (specifieke / verworven afweer)',
    revealed: [],
    focused: ['orientationGuide'],
    activeColumn: 'start',
    points: [
      'Pas wanneer een pathogeen door de 1e linie (huid, slijmvliezen) en 2e linie (aangeboren afweer) breekt, start de specifieke 3e linie.',
      'Lees dit schema nooit van links naar rechts: je begint altijd in de middelste kolom (start van de immuunrespons).',
      'Vanuit het midden vertakt het systeem tegelijk naar rechts (humoraal: in lichaamsvochten) en naar links (cellulair: besmette eigen cellen).',
    ],
    deepTerms: [
      { term: 'Specifiek & traag (1e keer)', detail: 'Primaire respons duurt 5–7 dagen, maar bouwt blijvend geheugen op.' },
      { term: 'Opleiding vóór besmetting', detail: 'B-lymfocyten rijpen in het beenmerg; T-lymfocyten verhuizen naar de thymus.' },
    ],
    question: 'Waarom begin je dit Focus-schema in het midden te lezen in plaats van linksboven?',
    answer:
      'De middelste kolom toont de activatie door APC en T-helperlymfocyt. Zonder dat middelpunt wordt geen van beide zijtakken (cellulair of humoraal) geactiveerd.',
  },
  {
    id: 'apc',
    chapter: 'midden',
    badge: 'Middenkolom · Deel 1',
    title: 'De macrofaag wordt een APC',
    metaphorRole: 'Vuilnisman & verkenner',
    bioTerm: 'Macrofaag → Antigeen Presenterende Cel (APC)',
    revealed: ['apc', 'cytokineStart'],
    focused: ['apc', 'cytokineStart'],
    activeColumn: 'start',
    points: [
      'Een macrofaag herkent een binnengedrongen ziekteverwekker (bv. een virus) als lichaamsvreemd, omsluit hem en knipt hem in stukjes (fagocytose).',
      'Hij plakt herkenbare eiwitfragmenten (antigenen) op zijn eigen buitenkant via MHC-II: vanaf nu functioneert hij als APC.',
      'Tegelijk scheidt hij cytokines uit: chemische signaalstoffen die ontsteking en koorts opwekken en de activatie van T-helpercellen ondersteunen.',
    ],
    deepTerms: [
      { term: 'MHC-II-eiwitten', detail: 'Speciale presenteerblaadjes die enkel op professionele APC’s (zoals macrofagen en dendritische cellen) zitten.' },
      { term: 'Naar de lymfeklier', detail: 'De APC reist via lymfevocht naar een lymfeklier (vandaar opgezette halsklieren).' },
    ],
    question: 'Waarom krijg je koorts en spierpijn nog voordat je lichaam antilichamen heeft gemaakt?',
    answer:
      'Macrofagen geven al in fase 1 cytokines af. Die zetten de thermostaat in de hersenen hoger (koorts remt virusdeling en versnelt afweercellen), maar veroorzaken ook het griepgevoel.',
  },
  {
    id: 'thelper',
    chapter: 'midden',
    badge: 'Middenkolom · Deel 2',
    title: 'Specifieke herkenning: de T-helperlymfocyt',
    metaphorRole: 'Commandant / generaal',
    bioTerm: 'T-helperlymfocyt (CD4⁺)',
    revealed: ['apc', 'cytokineStart', 'apcThelper', 'cytokineBranches'],
    focused: ['apcThelper', 'cytokineBranches'],
    activeColumn: 'start',
    points: [
      'In de lymfeklier komt de APC langs duizenden wachtende T-cellen tot de receptor van een passende T-helperlymfocyt precies als een sleutel in een slot op het antigeen past.',
      'Door die binding (plus cytokines van de APC) schiet de T-helpercel wakker en deelt ze razendsnel tot veel identieke klonen (klonale expansie).',
      'De actieve T-helpercellen sturen met cytokines tegelijk beide takken aan: naar rechts (humoraal) én naar links (cellulair).',
    ],
    deepTerms: [
      { term: 'CD4⁺ (thymus)', detail: 'Tijdens rijping in de thymus krijgt de T-helpercel het CD4-eiwit. Ze kan nooit veranderen in een cytotoxische T-cel.' },
      { term: 'Dubbele taak', detail: 'Na klonale expansie ontstaan actieve T-helpercellen én T-helper-geheugencellen.' },
    ],
    question: 'Hiv vernietigt specifiek T-helperlymfocyten. Waarom vallen daardoor zowel de humorale als de cellulaire afweer stil?',
    answer:
      'T-helperlymfocyten vormen het schakelpunt in het midden: zonder hun cytokines krijgen noch de B-lymfocyten (rechts), noch de cytotoxische T-lymfocyten (links) het startsein.',
  },
  {
    id: 'humoraal',
    chapter: 'humoraal',
    badge: 'Rechterkolom · Humorale afweer',
    title: 'Plasmacellen bouwen antilichamen',
    metaphorRole: 'Munitiefabriek',
    bioTerm: 'B-lymfocyt → Plasmacel → Antilichamen',
    revealed: ['apc', 'cytokineStart', 'apcThelper', 'cytokineBranches', 'bCell', 'plasmaCell', 'antibodies'],
    focused: ['bCell', 'plasmaCell', 'antibodies'],
    activeColumn: 'humoral',
    points: [
      'Een naïeve B-lymfocyt met passende receptor vangt het virusantigeen en wordt door cytokines van de T-helpercel geactiveerd.',
      'Na klonale expansie vormt het grootste deel plasmacellen: echte munitiefabrieken die duizenden Y-vormige antilichamen per seconde maken.',
      'Antilichamen binden specifiek aan vrije virussen in bloed en weefselvocht (humor = vocht): neutralisatie en opruiming door macrofagen.',
    ],
    deepTerms: [
      { term: 'Rijping in beenmerg', detail: 'B-lymfocyten ontstaan én rijpen in het rode beenmerg.' },
      { term: 'Neutralisatie', detail: 'Antilichamen omringen vrije pathogenen zodat die geen gezonde lichaamscellen meer kunnen binnendringen.' },
    ],
    question: 'Waarom zijn antilichamen alléén niet voldoende om een virusinfectie volledig te stoppen?',
    answer:
      'Antilichamen werken enkel buiten cellen (in lichaamsvochten). Virussen die zich al binnenin gekaapte lichaamscellen vermenigvuldigen, kunnen alleen worden gestopt door die besmette cellen zelf op te ruimen.',
  },
  {
    id: 'cellulair',
    chapter: 'cellulair',
    badge: 'Linkerkolom · Cellulaire afweer',
    title: 'Cytotoxische T-cellen ruimen besmette cellen op',
    metaphorRole: 'Vechter / sluipschutter',
    bioTerm: 'Cytotoxische T-lymfocyt (CD8⁺) & perforines',
    revealed: [
      'apc',
      'cytokineStart',
      'apcThelper',
      'cytokineBranches',
      'bCell',
      'plasmaCell',
      'antibodies',
      'tcCell',
      'infectedKill',
    ],
    focused: ['tcCell', 'infectedKill'],
    activeColumn: 'cellular',
    points: [
      'Eigen lichaamscellen die door een virus gekaapt zijn, steken als noodsignaal stukjes virusantigeen naar buiten op hun eigen MHC-I-eiwitten.',
      'De geactiveerde cytotoxische T-lymfocyt (na specifieke herkenning + cytokines van de T-helpercel) koppelt vast en scheidt perforines (boren poriën) en enzymen af.',
      'De besmette cel voert geprogrammeerde, nette celdood (apoptose) uit: de virusfabriek valt stil voordat nieuwe virussen ontsnappen.',
    ],
    deepTerms: [
      { term: 'CD8⁺ + MHC-I', detail: 'Cytotoxische T-cellen (CD8⁺, thymus) herkennen antigenen op MHC-I — aanwezig op vrijwel elke (alle kernhoudende) eigen lichaamscel.' },
      { term: 'Apoptose', detail: 'Gecontroleerde zelfvernietiging zonder dat omliggend gezond weefsel overspoeld wordt door virussen.' },
    ],
    question: 'Een longcel is besmet met het griepvirus. Via welk MHC-eiwit slaat deze cel alarm, en welke lymfocyt grijpt in?',
    answer:
      'Via MHC-I (op vrijwel alle eigen lichaamscellen, niet MHC-II). De cytotoxische T-lymfocyt (CD8⁺) herkent dit signaal en zet de cel met perforines aan tot apoptose.',
  },
  {
    id: 'geheugen',
    chapter: 'geheugen',
    badge: 'Onderaan links & rechts · Geheugen',
    title: 'Geheugencellen en afbouw van de respons',
    metaphorRole: 'Het archief / veteranen',
    bioTerm: 'T-geheugenlymfocyten & B-geheugenlymfocyten',
    revealed: [
      'apc',
      'cytokineStart',
      'apcThelper',
      'cytokineBranches',
      'bCell',
      'plasmaCell',
      'antibodies',
      'tcCell',
      'infectedKill',
      'tMemory',
      'bMemory',
    ],
    focused: ['tMemory', 'bMemory'],
    activeColumn: 'both',
    points: [
      'Bij klonale expansie splitst in beide takken een deel zich af tot langlevende T- en B-geheugenlymfocyten (pijlen naar beneden).',
      'Zodra de infectie voorbij is, zetten regulerende T-cellen (de scheidsrechter) de rem op de afweerreactie en sterven de meeste effectorcellen af.',
      'Bij een tweede besmetting met hetzelfde antigeen starten geheugencellen een secundaire respons: razendsnel (1–2 dagen) en met veel hogere antistofproductie.',
    ],
    deepTerms: [
      { term: 'Primair vs. secundair', detail: '1e keer: naïeve cellen, 5–7 dagen, meestal ziek. 2e keer: geheugencellen, 1–2 dagen, meestal zonder symptomen.' },
      { term: 'Regulerende T-cel', detail: 'Staat niet apart op het Focus-schema, maar remt de reactie af zodat eigen gezond weefsel gespaard blijft.' },
    ],
    question: 'Waarom duurt een eerste griepinfectie vaak een week, terwijl je bij een tweede besmetting met dezelfde variant meestal niets merkt?',
    answer:
      'De eerste keer moeten de zeldzame passende naïeve lymfocyten eerst gevonden en gekloond worden (5–7 dagen). Bij een tweede besmetting liggen geheugencellen al in groten getale klaar (1–2 dagen).',
  },
  {
    id: 'overzicht',
    chapter: 'geheugen',
    badge: 'Volledig Focus-schema · Zelfcheck',
    title: 'Het volledige schema in één blik',
    metaphorRole: 'Alle rollen samen',
    bioTerm: 'Specifieke afweer — cellulair & humoraal',
    revealed: [
      'apc',
      'cytokineStart',
      'apcThelper',
      'cytokineBranches',
      'bCell',
      'plasmaCell',
      'antibodies',
      'tcCell',
      'infectedKill',
      'tMemory',
      'bMemory',
    ],
    focused: [
      'apc',
      'cytokineStart',
      'apcThelper',
      'cytokineBranches',
      'bCell',
      'plasmaCell',
      'antibodies',
      'tcCell',
      'infectedKill',
      'tMemory',
      'bMemory',
    ],
    activeColumn: 'all',
    points: [
      'Klik op een willekeurig onderdeel in het schema om functie, rijping, MHC/CD-kenmerk en metafoor meteen te bekijken.',
      'Zet bovenaan "Zelfcheck" aan om op de beamer of thuis alle onderdelen zelf te benoemen en aan te klikken ter controle.',
      'Zet "Metaforen" uit om het schema op zuiver examenniveau te oefenen.',
    ],
    deepTerms: [
      { term: 'Examenvalkuil', detail: 'Een geactiveerde T-helpercel (CD4⁺) verandert nooit in een cytotoxische T-cel (CD8⁺): die keuze valt al in de thymus.' },
      { term: 'MHC-I vs. MHC-II', detail: 'MHC-I = noodsignaal op bijna elke lichaamscel (voor cytotoxische T-cel, CD8⁺). MHC-II = enkel op APC (voor T-helpercel, CD4⁺).' },
    ],
    question: 'Waar of niet waar: “Een geactiveerde T-helpercel kan veranderen in een cytotoxische T-cel wanneer er veel besmette cellen zijn.”',
    answer:
      'Niet waar. Al tijdens de rijping in de thymus ligt definitief vast of een T-lymfocyt een CD4⁺-T-helpercel of een CD8⁺-cytotoxische T-cel wordt.',
  },
]
