<script setup>
import { computed } from 'vue'

const props = defineProps({
  revealed: { type: Array, required: true },
  focused: { type: Array, required: true },
  activeColumn: { type: String, default: 'start' },
  showMetaphors: { type: Boolean, default: true },
  hideLabels: { type: Boolean, default: false },
  revealedLabels: { type: Array, default: () => [] },
  selectedNodeId: { type: String, default: null },
  showOrientation: { type: Boolean, default: false },
})

const emit = defineEmits(['select-node'])

/**
 * Genereert een vloeiend organisch celmembraan (golven zonder scherpe hoeken)
 * via Catmull-Rom → kubische Bezier-segmenten.
 */
function buildRuffledCellPath(radius, lobes = 9, amp = 3.6, phase = 0, aspectX = 1, aspectY = 1) {
  const samples = lobes * 4
  const pts = []
  for (let i = 0; i < samples; i += 1) {
    const theta = (i / samples) * Math.PI * 2
    const wave =
      Math.cos(lobes * theta + phase) * amp +
      Math.sin((lobes - 3) * theta + phase * 1.7) * (amp * 0.28)
    const r = radius + wave
    pts.push([Math.cos(theta) * r * aspectX, Math.sin(theta) * r * aspectY])
  }
  const n = pts.length
  const p = idx => pts[(idx + n) % n]
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < n; i += 1) {
    const p0 = p(i - 1)
    const p1 = p(i)
    const p2 = p(i + 1)
    const p3 = p(i + 2)
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return `${d} Z`
}

// Organische celvormen (1-op-1 herkenbaar t.o.v. het Focus-handboekschema)
const PATH_THELPER = buildRuffledCellPath(37, 9, 3.3, 0.4, 1.02, 0.98)
const PATH_TC_CELL = buildRuffledCellPath(39, 9, 3.5, 1.1, 1.0, 0.97)
const PATH_INFECTED = buildRuffledCellPath(43, 10, 4.0, 0.2, 1.04, 0.96)
const PATH_B_CELL = buildRuffledCellPath(39, 9, 3.3, 2.0, 1.0, 0.98)

// Cluster perforines (13 glanzende magenta-bolletjes tussen besmette cel en Tc)
const PERFORINES = [
  { x: 138, y: 277, r: 6.4 },
  { x: 152, y: 274, r: 7.4 },
  { x: 168, y: 278, r: 6.0 },
  { x: 130, y: 290, r: 7.0 },
  { x: 145, y: 289, r: 6.2 },
  { x: 160, y: 289, r: 7.5 },
  { x: 175, y: 291, r: 6.4 },
  { x: 137, y: 303, r: 6.6 },
  { x: 152, y: 302, r: 5.8 },
  { x: 166, y: 304, r: 7.1 },
  { x: 126, y: 305, r: 5.4 },
  { x: 144, y: 314, r: 6.0 },
  { x: 159, y: 315, r: 6.3 },
]

// Cluster Y-vormige antilichamen bovenaan de rechterkolom
const ANTIBODIES = [
  { x: 654, y: 184, rot: -26, scale: 1.04 },
  { x: 696, y: 174, rot: 18, scale: 1.05 },
  { x: 734, y: 196, rot: 48, scale: 1.0 },
  { x: 668, y: 222, rot: -62, scale: 1.02 },
  { x: 706, y: 214, rot: 12, scale: 1.04 },
  { x: 736, y: 238, rot: -15, scale: 0.98 },
  { x: 642, y: 232, rot: 36, scale: 0.96 },
]

const revealedSet = computed(() => new Set(props.revealed))
const focusedSet = computed(() => new Set(props.focused))
const revealedLabelSet = computed(() => new Set(props.revealedLabels))

function isShown(id) {
  return revealedSet.value.has(id)
}

function isFocused(id) {
  return focusedSet.value.has(id)
}

function isLabelVisible(id) {
  if (!props.hideLabels) return true
  return revealedLabelSet.value.has(id)
}

function nodeClass(id) {
  return {
    'diagram-node': true,
    'is-focused': isFocused(id),
    'is-calm': isShown(id) && !isFocused(id),
    'is-selected': props.selectedNodeId === id,
  }
}

function colBgClass(col) {
  if (props.activeColumn === 'all') return 'col-body-active'
  if (props.activeColumn === 'both' && (col === 'cellular' || col === 'humoral')) return 'col-body-active'
  if (props.activeColumn === col) return 'col-body-active'
  return 'col-body-idle'
}

function colHeadClass(col) {
  if (props.activeColumn === 'all') return 'col-head-active'
  if (props.activeColumn === 'both' && (col === 'cellular' || col === 'humoral')) return 'col-head-active'
  if (props.activeColumn === col) return 'col-head-active'
  return 'col-head-idle'
}

function handleNodeClick(id) {
  emit('select-node', id)
}

function handleNodeKey(event, id) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    emit('select-node', id)
  }
}
</script>

<template>
  <svg
    class="immune-focus-svg"
    viewBox="0 0 840 936"
    role="img"
    aria-label="Focus-schema van de derde afweerlinie of specifieke afweer met cellulaire afweer, start van de immuunrespons en humorale afweer"
  >
    <defs>
      <!-- Zachte 3D-celgradienten (boekstijl maar haarscherp) -->
      <radialGradient id="grad-apc-body" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#fff89e" />
        <stop offset="58%" stop-color="#f4ea3d" />
        <stop offset="100%" stop-color="#d7bc1d" />
      </radialGradient>
      <radialGradient id="grad-apc-nucleus" cx="36%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ffe0ad" />
        <stop offset="52%" stop-color="#f29b42" />
        <stop offset="100%" stop-color="#cf6315" />
      </radialGradient>
      <radialGradient id="grad-antigen" cx="32%" cy="28%" r="70%">
        <stop offset="0%" stop-color="#d9f99d" />
        <stop offset="50%" stop-color="#76c425" />
        <stop offset="100%" stop-color="#377810" />
      </radialGradient>

      <radialGradient id="grad-thelper-body" cx="38%" cy="32%" r="70%">
        <stop offset="0%" stop-color="#a8d5fa" />
        <stop offset="60%" stop-color="#5d94d4" />
        <stop offset="100%" stop-color="#3b6bae" />
      </radialGradient>
      <radialGradient id="grad-thelper-nucleus" cx="38%" cy="34%" r="68%">
        <stop offset="0%" stop-color="#a6e3ff" />
        <stop offset="55%" stop-color="#4ba2de" />
        <stop offset="100%" stop-color="#2860a0" />
      </radialGradient>

      <radialGradient id="grad-tc-body" cx="38%" cy="32%" r="72%">
        <stop offset="0%" stop-color="#f4faff" />
        <stop offset="62%" stop-color="#cbe3f9" />
        <stop offset="100%" stop-color="#96c1ea" />
      </radialGradient>
      <radialGradient id="grad-tc-nucleus" cx="36%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#ffdbf0" />
        <stop offset="55%" stop-color="#f082c0" />
        <stop offset="100%" stop-color="#c93888" />
      </radialGradient>

      <radialGradient id="grad-infected-body" cx="36%" cy="30%" r="72%">
        <stop offset="0%" stop-color="#f0fbff" />
        <stop offset="60%" stop-color="#bce3f6" />
        <stop offset="100%" stop-color="#84c0e2" />
      </radialGradient>
      <radialGradient id="grad-virus-hex" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ffd594" />
        <stop offset="55%" stop-color="#f59638" />
        <stop offset="100%" stop-color="#d16011" />
      </radialGradient>
      <radialGradient id="grad-perforine" cx="32%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#ffb3e0" />
        <stop offset="48%" stop-color="#d8207b" />
        <stop offset="100%" stop-color="#870c49" />
      </radialGradient>

      <radialGradient id="grad-bcell-body" cx="36%" cy="30%" r="72%">
        <stop offset="0%" stop-color="#f2f4f5" />
        <stop offset="62%" stop-color="#c3c9cc" />
        <stop offset="100%" stop-color="#8e969a" />
      </radialGradient>
      <radialGradient id="grad-bcell-nucleus" cx="36%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#d2d7da" />
        <stop offset="58%" stop-color="#8b9397" />
        <stop offset="100%" stop-color="#5c6468" />
      </radialGradient>

      <radialGradient id="grad-plasma-body" cx="42%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#e1aef0" />
        <stop offset="58%" stop-color="#a85cc2" />
        <stop offset="100%" stop-color="#762f91" />
      </radialGradient>
      <radialGradient id="grad-plasma-nucleus" cx="36%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#af69c4" />
        <stop offset="55%" stop-color="#7a2594" />
        <stop offset="100%" stop-color="#4c1261" />
      </radialGradient>

      <linearGradient id="grad-antibody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff47d" />
        <stop offset="55%" stop-color="#f3c81c" />
        <stop offset="100%" stop-color="#cc9704" />
      </linearGradient>

      <!-- Herbruikbare Y-vormige antilichaam-vorm -->
      <g id="antibody-y">
        <path
          d="M -11,-12 L -3,-2 L -3,12 C -3,14.2 3,14.2 3,12 L 3,-2 L 11,-12 C 12.6,-14 9,-17 7.2,-14.8 L 0,-6 L -7.2,-14.8 C -9,-17 -12.6,-14 -11,-12 Z"
          fill="url(#grad-antibody)"
          stroke="#8a6306"
          stroke-width="1.8"
          stroke-linejoin="round"
        />
      </g>

      <!-- Herbruikbare kleine antilichaam-vorm voor in de plasmacel -->
      <g id="mini-antibody-y">
        <path
          d="M -8,-8.5 L -2.2,-1.2 L -2.2,8.5 C -2.2,10 2.2,10 2.2,8.5 L 2.2,-1.2 L 8,-8.5 C 9.2,-10 6.6,-12.2 5.2,-10.6 L 0,-4.4 L -5.2,-10.6 C -6.6,-12.2 -9.2,-10 -8,-8.5 Z"
          fill="url(#grad-antibody)"
          stroke="#755204"
          stroke-width="1.35"
          stroke-linejoin="round"
        />
      </g>

      <!-- Herbruikbare blauwe receptor-arm met U-vormige bindingskom -->
      <g id="receptor-cup">
        <path
          d="M 0,-4 L -18,-4 C -24,-4 -29,-12 -36,-11 C -39,-10.4 -39,-5.6 -35,-5 C -30,-4.4 -28,-2 -28,0 C -28,2 -30,4.4 -35,5 C -39,5.6 -39,10.4 -36,11 C -29,12 -24,4 -18,4 L 0,4 Z"
          fill="#5c96d8"
          stroke="#2c5e96"
          stroke-width="1.7"
          stroke-linejoin="round"
        />
      </g>
    </defs>

    <!-- BUITENKADER FOCUS-SCHEMA -->
    <rect x="8" y="8" width="824" height="920" rx="12" fill="#e6f3dd" stroke="#4a8540" stroke-width="2.5" />

    <!-- BOVENBALK: FOCUS-TITEL -->
    <rect x="18" y="18" width="804" height="44" rx="7" fill="#2d7a38" />
    <text x="386" y="47" text-anchor="middle" class="focus-main-title">
      Overzicht derde afweerlinie of specifieke afweer
    </text>
    <rect x="738" y="26" width="72" height="28" rx="5" fill="#ffffff" />
    <text x="774" y="45" text-anchor="middle" class="focus-tag">FOCUS</text>

    <!-- DRIE KOLOMMEN: KOPPEN + ACHTERGRONDEN -->
    <!-- Linkerkolom: cellulaire afweer -->
    <rect x="18" y="66" width="268" height="38" :class="colHeadClass('cellular')" />
    <text x="152" y="91" text-anchor="middle" class="col-title">cellulaire afweer</text>
    <rect x="18" y="104" width="268" height="814" :class="colBgClass('cellular')" />

    <!-- Middenkolom: start van de immuunrespons -->
    <rect x="286" y="66" width="268" height="38" :class="colHeadClass('start')" />
    <text x="420" y="91" text-anchor="middle" class="col-title">start van de immuunrespons</text>
    <rect x="286" y="104" width="268" height="814" :class="colBgClass('start')" />

    <!-- Rechterkolom: humorale afweer -->
    <rect x="554" y="66" width="268" height="38" :class="colHeadClass('humoral')" />
    <text x="688" y="91" text-anchor="middle" class="col-title">humorale afweer</text>
    <rect x="554" y="104" width="268" height="814" :class="colBgClass('humoral')" />

    <!-- Kolomscheidingen (minimaal 2px voor projectorleesbaarheid) -->
    <line x1="286" y1="66" x2="286" y2="918" stroke="#5c8f54" stroke-width="2" />
    <line x1="554" y1="66" x2="554" y2="918" stroke="#5c8f54" stroke-width="2" />
    <line x1="18" y1="104" x2="822" y2="104" stroke="#4a8540" stroke-width="2" />
    <rect x="18" y="66" width="804" height="852" fill="none" stroke="#4a8540" stroke-width="2" rx="4" />

    <!-- =====================================================================
         ORIËNTATIE-OVERZICHT (STAP 0: WAAR BEGIN JE TE LEZEN?)
         ===================================================================== -->
    <g v-if="showOrientation" class="orientation-layer">
      <!-- 1. Start in het midden -->
      <rect x="306" y="168" width="228" height="190" rx="12" fill="#ffffff" stroke="#075985" stroke-width="3" />
      <rect x="322" y="184" width="196" height="32" rx="6" fill="#075985" />
      <text x="420" y="206" text-anchor="middle" class="guide-badge-text">1. BEGIN HIER (MIDDEN)</text>
      <text x="420" y="246" text-anchor="middle" class="guide-title">APC &amp; T-helpercel</text>
      <text x="420" y="274" text-anchor="middle" class="guide-sub">Verkenner toont antigeen</text>
      <text x="420" y="296" text-anchor="middle" class="guide-sub">Commandant geeft startsein</text>
      <text x="420" y="330" text-anchor="middle" class="guide-mono">Lees van boven naar beneden</text>

      <!-- Pijl midden omlaag -->
      <path d="M 412,374 L 428,374 L 428,430 L 442,430 L 420,462 L 398,430 L 412,430 Z" fill="#4f69bd" />

      <!-- Splitsingskader -->
      <rect x="312" y="478" width="216" height="84" rx="10" fill="#e3f1f5" stroke="#075985" stroke-width="2.5" />
      <text x="420" y="512" text-anchor="middle" class="guide-title">2. SPLITSING</text>
      <text x="420" y="538" text-anchor="middle" class="guide-sub">Cytokines naar links én rechts</text>

      <!-- Horizontale pijlen naar links & rechts -->
      <path d="M 304,512 L 266,512 L 266,498 L 236,520 L 266,542 L 266,528 L 304,528 Z" fill="#4f69bd" />
      <path d="M 536,512 L 574,512 L 574,498 L 604,520 L 574,542 L 574,528 L 536,528 Z" fill="#4f69bd" />

      <!-- Linkerkolom uitleg -->
      <rect x="34" y="432" width="194" height="176" rx="12" fill="#ffffff" stroke="#2d7a38" stroke-width="2.5" />
      <text x="131" y="466" text-anchor="middle" class="guide-col-tag">TAK B · LINKS</text>
      <text x="131" y="496" text-anchor="middle" class="guide-title">Cellulaire afweer</text>
      <text x="131" y="524" text-anchor="middle" class="guide-sub">Tegen al besmette</text>
      <text x="131" y="546" text-anchor="middle" class="guide-sub">eigen lichaamscellen</text>
      <text x="131" y="582" text-anchor="middle" class="guide-mono">cytotoxische T-cel</text>

      <!-- Rechterkolom uitleg -->
      <rect x="612" y="432" width="194" height="176" rx="12" fill="#ffffff" stroke="#2d7a38" stroke-width="2.5" />
      <text x="709" y="466" text-anchor="middle" class="guide-col-tag">TAK A · RECHTS</text>
      <text x="709" y="496" text-anchor="middle" class="guide-title">Humorale afweer</text>
      <text x="709" y="524" text-anchor="middle" class="guide-sub">Tegen vrije indringers</text>
      <text x="709" y="546" text-anchor="middle" class="guide-sub">in bloed en lymfe</text>
      <text x="709" y="582" text-anchor="middle" class="guide-mono">B-cel → antilichamen</text>

      <!-- Pijl omhoog = aanval (links & rechts) -->
      <path d="M 123,418 L 139,418 L 139,344 L 152,344 L 131,314 L 110,344 L 123,344 Z" fill="#6b83cc" />
      <rect x="44" y="246" width="174" height="54" rx="8" fill="#fde8e9" stroke="#b4232f" stroke-width="2" />
      <text x="131" y="270" text-anchor="middle" class="guide-dir-red">OMHOOG = AANVAL</text>
      <text x="131" y="290" text-anchor="middle" class="guide-sub-sm">Besmette cel doden</text>

      <path d="M 701,418 L 717,418 L 717,344 L 730,344 L 709,314 L 688,344 L 701,344 Z" fill="#6b83cc" />
      <rect x="622" y="246" width="174" height="54" rx="8" fill="#fde8e9" stroke="#b4232f" stroke-width="2" />
      <text x="709" y="270" text-anchor="middle" class="guide-dir-red">OMHOOG = AANVAL</text>
      <text x="709" y="290" text-anchor="middle" class="guide-sub-sm">Antilichamen maken</text>

      <!-- Pijl omlaag = geheugen (links & rechts) -->
      <path d="M 123,622 L 139,622 L 139,698 L 152,698 L 131,728 L 110,698 L 123,698 Z" fill="#6b83cc" />
      <rect x="44" y="742" width="174" height="56" rx="8" fill="#e7f2ea" stroke="#237a4b" stroke-width="2" />
      <text x="131" y="766" text-anchor="middle" class="guide-dir-green">OMLAAG = GEHEUGEN</text>
      <text x="131" y="786" text-anchor="middle" class="guide-sub-sm">T-geheugencellen</text>

      <path d="M 701,622 L 717,622 L 717,698 L 730,698 L 709,728 L 688,698 L 701,698 Z" fill="#6b83cc" />
      <rect x="622" y="742" width="174" height="56" rx="8" fill="#e7f2ea" stroke="#237a4b" stroke-width="2" />
      <text x="709" y="766" text-anchor="middle" class="guide-dir-green">OMLAAG = GEHEUGEN</text>
      <text x="709" y="786" text-anchor="middle" class="guide-sub-sm">B-geheugencellen</text>
    </g>

    <!-- =====================================================================
         MIDDENKOLOM · DEEL 1: APC + ANTIGEENPRESENTATIE
         ===================================================================== -->
    <g
      v-if="isShown('apc')"
      :class="nodeClass('apc')"
      tabindex="0"
      role="button"
      aria-label="APC met antigeen voor antigeenpresentatie"
      @click="handleNodeClick('apc')"
      @keydown="handleNodeKey($event, 'apc')"
    >
      <rect
        v-if="isFocused('apc') && !isFocused('bMemory')"
        x="298"
        y="114"
        width="244"
        height="196"
        rx="12"
        class="focus-ring-box"
      />

      <!-- Label APC -->
      <template v-if="isLabelVisible('apc')">
        <text x="420" y="138" text-anchor="middle" class="cell-label-bold">APC</text>
      </template>
      <g v-else transform="translate(362, 118)">
        <rect width="116" height="28" rx="6" class="quiz-mask-box" />
        <text x="58" y="19" text-anchor="middle" class="quiz-mask-text">? Klik cel</text>
      </g>

      <!-- Metafoor-badge -->
      <g v-if="showMetaphors && isLabelVisible('apc')" transform="translate(304, 146)">
        <rect width="84" height="22" rx="5" class="metaphor-pill" />
        <text x="42" y="15" text-anchor="middle" class="metaphor-text">Verkenner</text>
      </g>

      <!-- APC-cel (geel ovaal + oranje kern + groene antigenen) -->
      <g transform="translate(414, 210)">
        <ellipse cx="0" cy="0" rx="66" ry="43" fill="url(#grad-apc-body)" stroke="#a3820e" stroke-width="2.2" />
        <ellipse cx="-6" cy="-5" rx="30" ry="18" fill="url(#grad-apc-nucleus)" stroke="#b85410" stroke-width="1.6" />
        <!-- Glansaccent op kern -->
        <ellipse cx="-14" cy="-11" rx="11" ry="5" fill="#fff3d6" opacity="0.55" />
        <!-- MHC-II presenteerblaadje rechts -->
        <rect x="58" y="-7" width="9" height="14" rx="2" fill="#3a7d32" stroke="#23541d" stroke-width="1.3" />
        <!-- Groene antigenen -->
        <circle cx="14" cy="24" r="8.5" fill="url(#grad-antigen)" stroke="#29610b" stroke-width="1.6" />
        <circle cx="40" cy="-29" r="8.5" fill="url(#grad-antigen)" stroke="#29610b" stroke-width="1.6" />
        <circle cx="66" cy="0" r="9" fill="url(#grad-antigen)" stroke="#29610b" stroke-width="1.6" />
      </g>

      <!-- Aanwijslijn & label antigeenpresentatie (3 korte regels zoals in het boek, vrij van pijl en kolomlijn) -->
      <line x1="482" y1="220" x2="492" y2="262" stroke="#34474e" stroke-width="1.7" />
      <template v-if="isLabelVisible('apc')">
        <text x="494" y="278" text-anchor="middle" class="cell-label-sm">antigeen voor</text>
        <text x="494" y="294" text-anchor="middle" class="cell-label-sm">antigeen-</text>
        <text x="494" y="310" text-anchor="middle" class="cell-label-sm">presentatie</text>
      </template>
    </g>

    <!-- =====================================================================
         MIDDENKOLOM · CYTOKINE-SIGNAAL OMLAAG
         ===================================================================== -->
    <g
      v-if="isShown('cytokineStart')"
      :class="nodeClass('cytokineStart')"
      tabindex="0"
      role="button"
      aria-label="Cytokine signaalstof van APC"
      @click="handleNodeClick('cytokineStart')"
      @keydown="handleNodeKey($event, 'cytokineStart')"
    >
      <!-- Pijl omlaag boven cytokine -->
      <path d="M 412,268 L 428,268 L 428,334 L 442,334 L 420,364 L 398,334 L 412,334 Z" class="flow-arrow" />

      <!-- Cytokine-pil -->
      <rect x="356" y="376" width="128" height="44" rx="14" class="cytokine-pill" />
      <text x="420" y="405" text-anchor="middle" class="cytokine-text">
        {{ isLabelVisible('cytokineStart') ? 'cytokine' : '?' }}
      </text>

      <!-- Pijl omlaag onder cytokine -->
      <path d="M 412,432 L 428,432 L 428,484 L 442,484 L 420,514 L 398,484 L 412,484 Z" class="flow-arrow" />
    </g>

    <!-- =====================================================================
         MIDDENKOLOM · DEEL 2: APC + T-HELPERLYMFOCYT
         ===================================================================== -->
    <g
      v-if="isShown('apcThelper')"
      :class="nodeClass('apcThelper')"
      tabindex="0"
      role="button"
      aria-label="APC bindt T-helperlymfocyt via antigeenpresentatie"
      @click="handleNodeClick('apcThelper')"
      @keydown="handleNodeKey($event, 'apcThelper')"
    >
      <rect
        v-if="isFocused('apcThelper') && !isFocused('bMemory')"
        x="292"
        y="518"
        width="256"
        height="196"
        rx="12"
        class="focus-ring-box"
      />

      <!-- Labels boven complex -->
      <template v-if="isLabelVisible('apcThelper')">
        <text x="352" y="542" text-anchor="middle" class="cell-label-bold">APC</text>
        <text x="476" y="542" text-anchor="middle" class="cell-label-bold-sm">T-helperlymfocyt</text>
      </template>
      <g v-else transform="translate(352, 522)">
        <rect width="136" height="28" rx="6" class="quiz-mask-box" />
        <text x="68" y="19" text-anchor="middle" class="quiz-mask-text">? Klik complex</text>
      </g>

      <!-- Metafoor-badge -->
      <g v-if="showMetaphors && isLabelVisible('apcThelper')" transform="translate(442, 650)">
        <rect width="98" height="22" rx="5" class="metaphor-pill" />
        <text x="49" y="15" text-anchor="middle" class="metaphor-text">Commandant</text>
      </g>

      <!-- APC links in het complex -->
      <g transform="translate(356, 602)">
        <ellipse cx="0" cy="0" rx="54" ry="37" fill="url(#grad-apc-body)" stroke="#a3820e" stroke-width="2.1" />
        <ellipse cx="-5" cy="-4" rx="25" ry="16" fill="url(#grad-apc-nucleus)" stroke="#b85410" stroke-width="1.5" />
        <ellipse cx="-11" cy="-9" rx="9" ry="4" fill="#fff3d6" opacity="0.55" />
        <!-- Groene antigenen -->
        <circle cx="10" cy="21" r="7.5" fill="url(#grad-antigen)" stroke="#29610b" stroke-width="1.5" />
        <circle cx="34" cy="-26" r="7.5" fill="url(#grad-antigen)" stroke="#29610b" stroke-width="1.5" />
        <!-- MHC-II + gepresenteerd antigeen exact in de receptor van T-helper -->
        <rect x="48" y="-6" width="9" height="12" rx="2" fill="#3a7d32" stroke="#23541d" stroke-width="1.2" />
        <circle cx="60" cy="0" r="8.8" fill="url(#grad-antigen)" stroke="#29610b" stroke-width="1.6" />
      </g>

      <!-- T-helperlymfocyt rechts, met receptor-kom om het antigeen op x=416 -->
      <g transform="translate(496, 602)">
        <use href="#receptor-cup" transform="translate(-35, 0)" />
        <path :d="PATH_THELPER" fill="url(#grad-thelper-body)" stroke="#295794" stroke-width="2.1" />
        <circle cx="1" cy="1" r="20" fill="url(#grad-thelper-nucleus)" stroke="#224e87" stroke-width="1.4" />
        <ellipse cx="-6" cy="-6" rx="7" ry="4.5" fill="#d9f3ff" opacity="0.45" />
      </g>

      <!-- Aanwijslijn naar antigeen -->
      <line x1="418" y1="612" x2="404" y2="668" stroke="#34474e" stroke-width="1.7" />
      <template v-if="isLabelVisible('apcThelper')">
        <text x="380" y="684" text-anchor="middle" class="cell-label-sm">antigeen voor</text>
        <text x="380" y="701" text-anchor="middle" class="cell-label-sm">antigeenpresentatie</text>
      </template>
    </g>

    <!-- =====================================================================
         HORIZONTALE CYTOKINE-PIJLEN NAAR LINKS EN RECHTS
         ===================================================================== -->
    <g
      v-if="isShown('cytokineBranches')"
      :class="nodeClass('cytokineBranches')"
      tabindex="0"
      role="button"
      aria-label="Cytokines naar cellulaire en humorale afweer"
      @click="handleNodeClick('cytokineBranches')"
      @keydown="handleNodeKey($event, 'cytokineBranches')"
    >
      <!-- Pijl links + cytokine-pil -->
      <path d="M 294,594 L 246,594 L 246,580 L 214,602 L 246,624 L 246,610 L 294,610 Z" class="flow-arrow" />
      <rect x="210" y="638" width="90" height="36" rx="11" class="cytokine-pill" />
      <text x="255" y="662" text-anchor="middle" class="cytokine-text-sm">
        {{ isLabelVisible('cytokineBranches') ? 'cytokine' : '?' }}
      </text>

      <!-- Pijl rechts + cytokine-pil -->
      <path d="M 546,594 L 594,594 L 594,580 L 626,602 L 594,624 L 594,610 L 546,610 Z" class="flow-arrow" />
      <rect x="540" y="638" width="90" height="36" rx="11" class="cytokine-pill" />
      <text x="585" y="662" text-anchor="middle" class="cytokine-text-sm">
        {{ isLabelVisible('cytokineBranches') ? 'cytokine' : '?' }}
      </text>
    </g>

    <!-- =====================================================================
         RECHTERKOLOM · HUMORALE AFWEER (B-CEL → PLASMACEL → ANTILICHAMEN)
         ===================================================================== -->
    <!-- B-lymfocyt activatie -->
    <g
      v-if="isShown('bCell')"
      :class="nodeClass('bCell')"
      tabindex="0"
      role="button"
      aria-label="Activatie van B-lymfocyten"
      @click="handleNodeClick('bCell')"
      @keydown="handleNodeKey($event, 'bCell')"
    >
      <rect
        v-if="isFocused('bCell') && !isFocused('bMemory')"
        x="568"
        y="114"
        width="242"
        height="588"
        rx="12"
        class="focus-ring-box"
      />

      <g transform="translate(688, 602)">
        <path :d="PATH_B_CELL" fill="url(#grad-bcell-body)" stroke="#555e62" stroke-width="2.1" />
        <circle cx="0" cy="0" r="20" fill="url(#grad-bcell-nucleus)" stroke="#485054" stroke-width="1.4" />
        <ellipse cx="-6" cy="-6" rx="7" ry="4.5" fill="#ffffff" opacity="0.45" />
      </g>

      <template v-if="isLabelVisible('bCell')">
        <text x="688" y="664" text-anchor="middle" class="cell-label">activatie van</text>
        <text x="688" y="683" text-anchor="middle" class="cell-label-bold">B-lymfocyten</text>
      </template>
      <g v-else transform="translate(630, 654)">
        <rect width="116" height="28" rx="6" class="quiz-mask-box" />
        <text x="58" y="19" text-anchor="middle" class="quiz-mask-text">? Klik cel</text>
      </g>
    </g>

    <!-- Plasmacel -->
    <g
      v-if="isShown('plasmaCell')"
      :class="nodeClass('plasmaCell')"
      tabindex="0"
      role="button"
      aria-label="Plasmacellen"
      @click="handleNodeClick('plasmaCell')"
      @keydown="handleNodeKey($event, 'plasmaCell')"
    >
      <!-- Pijl omhoog van B-cel naar plasmacel -->
      <path d="M 680,552 L 696,552 L 696,512 L 710,512 L 688,482 L 666,512 L 680,512 Z" class="flow-arrow" />

      <g transform="translate(688, 404)">
        <ellipse cx="0" cy="0" rx="54" ry="40" fill="url(#grad-plasma-body)" stroke="#541d6b" stroke-width="2.2" />
        <!-- Excentrische donkere kern -->
        <ellipse cx="-18" cy="5" rx="23" ry="20" fill="url(#grad-plasma-nucleus)" stroke="#3d0f4f" stroke-width="1.5" />
        <ellipse cx="-24" cy="-2" rx="8" ry="5" fill="#d9a5eb" opacity="0.42" />
        <!-- Geproduceerde Y-antilichamen binnenin de plasmacel -->
        <use href="#mini-antibody-y" transform="translate(17, -14) rotate(22)" />
        <use href="#mini-antibody-y" transform="translate(30, 6) rotate(-18)" />
      </g>

      <template v-if="isLabelVisible('plasmaCell')">
        <text x="688" y="468" text-anchor="middle" class="cell-label-bold">plasmacellen</text>
      </template>
      <g v-else transform="translate(630, 448)">
        <rect width="116" height="28" rx="6" class="quiz-mask-box" />
        <text x="58" y="19" text-anchor="middle" class="quiz-mask-text">? Klik cel</text>
      </g>

      <g v-if="showMetaphors && isLabelVisible('plasmaCell')" transform="translate(627, 336)">
        <rect width="122" height="22" rx="5" class="metaphor-pill" />
        <text x="61" y="15" text-anchor="middle" class="metaphor-text">Munitiefabriek</text>
      </g>
    </g>

    <!-- Antilichamen -->
    <g
      v-if="isShown('antibodies')"
      :class="nodeClass('antibodies')"
      tabindex="0"
      role="button"
      aria-label="Antilichamen"
      @click="handleNodeClick('antibodies')"
      @keydown="handleNodeKey($event, 'antibodies')"
    >
      <!-- Pijl omhoog van plasmacel naar antilichamen -->
      <path d="M 680,334 L 696,334 L 696,306 L 710,306 L 688,280 L 666,306 L 680,306 Z" class="flow-arrow" />

      <g>
        <use
          v-for="(ab, i) in ANTIBODIES"
          :key="i"
          href="#antibody-y"
          :transform="`translate(${ab.x}, ${ab.y}) rotate(${ab.rot}) scale(${ab.scale})`"
        />
      </g>

      <template v-if="isLabelVisible('antibodies')">
        <text x="688" y="271" text-anchor="middle" class="cell-label-bold">antilichamen</text>
      </template>
      <g v-else transform="translate(630, 250)">
        <rect width="116" height="28" rx="6" class="quiz-mask-box" />
        <text x="58" y="19" text-anchor="middle" class="quiz-mask-text">? Klik stof</text>
      </g>

      <g v-if="showMetaphors && isLabelVisible('antibodies')" transform="translate(646, 128)">
        <rect width="84" height="22" rx="5" class="metaphor-pill" />
        <text x="42" y="15" text-anchor="middle" class="metaphor-text">Munitie</text>
      </g>
    </g>

    <!-- =====================================================================
         LINKERKOLOM · CELLULAIRE AFWEER (TC-CEL → DODEN GEÏNFECTEERDE CEL)
         ===================================================================== -->
    <!-- Activatie van cytotoxische T-lymfocyten -->
    <g
      v-if="isShown('tcCell')"
      :class="nodeClass('tcCell')"
      tabindex="0"
      role="button"
      aria-label="Activatie van cytotoxische T-lymfocyten"
      @click="handleNodeClick('tcCell')"
      @keydown="handleNodeKey($event, 'tcCell')"
    >
      <rect
        v-if="isFocused('tcCell') && !isFocused('tMemory')"
        x="26"
        y="114"
        width="250"
        height="596"
        rx="12"
        class="focus-ring-box"
      />

      <g transform="translate(148, 600)">
        <use href="#receptor-cup" transform="translate(-26, -24) rotate(38)" />
        <path :d="PATH_TC_CELL" fill="url(#grad-tc-body)" stroke="#4c7ea6" stroke-width="2.1" />
        <circle cx="0" cy="1" r="20" fill="url(#grad-tc-nucleus)" stroke="#a3276a" stroke-width="1.4" />
        <ellipse cx="-6" cy="-6" rx="7" ry="4.5" fill="#fff0f8" opacity="0.55" />
      </g>

      <template v-if="isLabelVisible('tcCell')">
        <text x="128" y="660" text-anchor="middle" class="cell-label">activatie van</text>
        <text x="128" y="678" text-anchor="middle" class="cell-label-bold-sm">cytotoxische</text>
        <text x="128" y="696" text-anchor="middle" class="cell-label-bold-sm">T-lymfocyten</text>
      </template>
      <g v-else transform="translate(72, 654)">
        <rect width="116" height="28" rx="6" class="quiz-mask-box" />
        <text x="58" y="19" text-anchor="middle" class="quiz-mask-text">? Klik cel</text>
      </g>

      <g v-if="showMetaphors && isLabelVisible('tcCell')" transform="translate(94, 524)">
        <rect width="112" height="22" rx="5" class="metaphor-pill" />
        <text x="56" y="15" text-anchor="middle" class="metaphor-text">Sluipschutter</text>
      </g>
    </g>

    <!-- Doden van geïnfecteerde cel + perforines -->
    <g
      v-if="isShown('infectedKill')"
      :class="nodeClass('infectedKill')"
      tabindex="0"
      role="button"
      aria-label="Doden van geïnfecteerde cel met perforines"
      @click="handleNodeClick('infectedKill')"
      @keydown="handleNodeKey($event, 'infectedKill')"
    >
      <!-- Pijl omhoog van cytotoxische T-cel naar aanval -->
      <path d="M 140,516 L 156,516 L 156,436 L 170,436 L 148,404 L 126,436 L 140,436 Z" class="flow-arrow" />

      <template v-if="isLabelVisible('infectedKill')">
        <text x="152" y="140" text-anchor="middle" class="cell-label-bold">doden van geïnfecteerde cel</text>
      </template>
      <g v-else transform="translate(76, 120)">
        <rect width="152" height="28" rx="6" class="quiz-mask-box" />
        <text x="76" y="19" text-anchor="middle" class="quiz-mask-text">? Klik proces</text>
      </g>

      <!-- Geïnfecteerde lichaamscel links -->
      <g transform="translate(86, 214)">
        <path :d="PATH_INFECTED" fill="url(#grad-infected-body)" stroke="#3e7c9e" stroke-width="2.1" />
        <!-- Oranje zeshoek (viruskern / pathogeen in de cel) -->
        <polygon
          points="0,-21 18,-10.5 18,10.5 0,21 -18,10.5 -18,-10.5"
          fill="url(#grad-virus-hex)"
          stroke="#9e450a"
          stroke-width="1.8"
          stroke-linejoin="round"
        />
        <!-- Groene virusantigenen in en op de besmette cel -->
        <circle cx="-21" cy="-18" r="7" fill="url(#grad-antigen)" stroke="#29610b" stroke-width="1.4" />
        <circle cx="4" cy="-26" r="7" fill="url(#grad-antigen)" stroke="#29610b" stroke-width="1.4" />
        <circle cx="-22" cy="18" r="7" fill="url(#grad-antigen)" stroke="#29610b" stroke-width="1.4" />
        <!-- MHC-I noodsignaal rechts met gepresenteerd groen antigeen -->
        <rect x="33" y="-6" width="9" height="12" rx="2" fill="#3a7d32" stroke="#23541d" stroke-width="1.2" />
        <circle cx="43" cy="0" r="8.8" fill="url(#grad-antigen)" stroke="#29610b" stroke-width="1.6" />
      </g>

      <!-- Cytotoxische T-lymfocyt rechts, koppelt aan het antigeen op x=129 -->
      <g transform="translate(216, 214)">
        <use href="#receptor-cup" transform="translate(-44, 0)" />
        <path :d="PATH_TC_CELL" fill="url(#grad-tc-body)" stroke="#4c7ea6" stroke-width="2.1" />
        <circle cx="0" cy="1" r="20" fill="url(#grad-tc-nucleus)" stroke="#a3276a" stroke-width="1.4" />
        <ellipse cx="-6" cy="-6" rx="7" ry="4.5" fill="#fff0f8" opacity="0.55" />
      </g>

      <!-- Perforines-cluster -->
      <g>
        <circle
          v-for="(p, idx) in PERFORINES"
          :key="idx"
          :cx="p.x"
          :cy="p.y"
          :r="p.r"
          fill="url(#grad-perforine)"
          stroke="#6b0a3a"
          stroke-width="1.1"
        />
      </g>

      <!-- Aanwijslijnen & labels -->
      <line x1="80" y1="260" x2="72" y2="346" stroke="#34474e" stroke-width="1.7" />
      <line x1="220" y1="258" x2="228" y2="346" stroke="#34474e" stroke-width="1.7" />
      <template v-if="isLabelVisible('infectedKill')">
        <text x="152" y="340" text-anchor="middle" class="cell-label-bold">perforines</text>
        <text x="76" y="366" text-anchor="middle" class="cell-label-sm">geïnfecteerde</text>
        <text x="76" y="383" text-anchor="middle" class="cell-label-sm">cel</text>
        <text x="224" y="366" text-anchor="middle" class="cell-label-sm">cytotoxische</text>
        <text x="224" y="383" text-anchor="middle" class="cell-label-sm">T-lymfocyt</text>
      </template>
    </g>

    <!-- =====================================================================
         ONDERAAN LINKS & RECHTS: GEHEUGENCELLEN
         ===================================================================== -->
    <!-- T-geheugenlymfocyten -->
    <g
      v-if="isShown('tMemory')"
      :class="nodeClass('tMemory')"
      tabindex="0"
      role="button"
      aria-label="T-geheugenlymfocyten"
      @click="handleNodeClick('tMemory')"
      @keydown="handleNodeKey($event, 'tMemory')"
    >
      <rect
        v-if="isFocused('tMemory') && !isFocused('apc')"
        x="28"
        y="712"
        width="246"
        height="196"
        rx="12"
        class="focus-ring-box"
      />

      <!-- Pijl omlaag -->
      <path d="M 140,714 L 156,714 L 156,748 L 170,748 L 148,776 L 126,748 L 140,748 Z" class="flow-arrow" />

      <g transform="translate(152, 828)">
        <use href="#receptor-cup" transform="translate(-26, -24) rotate(38)" />
        <path :d="PATH_TC_CELL" fill="url(#grad-tc-body)" stroke="#4c7ea6" stroke-width="2.1" />
        <circle cx="0" cy="1" r="20" fill="url(#grad-tc-nucleus)" stroke="#a3276a" stroke-width="1.4" />
        <ellipse cx="-6" cy="-6" rx="7" ry="4.5" fill="#fff0f8" opacity="0.55" />
      </g>

      <template v-if="isLabelVisible('tMemory')">
        <text x="152" y="894" text-anchor="middle" class="cell-label-bold">T-geheugenlymfocyten</text>
      </template>
      <g v-else transform="translate(94, 874)">
        <rect width="116" height="28" rx="6" class="quiz-mask-box" />
        <text x="58" y="19" text-anchor="middle" class="quiz-mask-text">? Klik cel</text>
      </g>

      <g v-if="showMetaphors && isLabelVisible('tMemory')" transform="translate(186, 774)">
        <rect width="80" height="22" rx="5" class="metaphor-pill" />
        <text x="40" y="15" text-anchor="middle" class="metaphor-text">Veteranen</text>
      </g>
    </g>

    <!-- B-geheugenlymfocyten -->
    <g
      v-if="isShown('bMemory')"
      :class="nodeClass('bMemory')"
      tabindex="0"
      role="button"
      aria-label="B-geheugenlymfocyten"
      @click="handleNodeClick('bMemory')"
      @keydown="handleNodeKey($event, 'bMemory')"
    >
      <rect
        v-if="isFocused('bMemory') && !isFocused('apc')"
        x="568"
        y="712"
        width="242"
        height="196"
        rx="12"
        class="focus-ring-box"
      />

      <!-- Pijl omlaag -->
      <path d="M 680,702 L 696,702 L 696,748 L 710,748 L 688,776 L 666,748 L 680,748 Z" class="flow-arrow" />

      <g transform="translate(688, 828)">
        <path :d="PATH_B_CELL" fill="url(#grad-bcell-body)" stroke="#555e62" stroke-width="2.1" />
        <circle cx="0" cy="0" r="20" fill="url(#grad-bcell-nucleus)" stroke="#485054" stroke-width="1.4" />
        <ellipse cx="-6" cy="-6" rx="7" ry="4.5" fill="#ffffff" opacity="0.45" />
      </g>

      <template v-if="isLabelVisible('bMemory')">
        <text x="688" y="894" text-anchor="middle" class="cell-label-bold">B-geheugenlymfocyten</text>
      </template>
      <g v-else transform="translate(630, 874)">
        <rect width="116" height="28" rx="6" class="quiz-mask-box" />
        <text x="58" y="19" text-anchor="middle" class="quiz-mask-text">? Klik cel</text>
      </g>

      <g v-if="showMetaphors && isLabelVisible('bMemory')" transform="translate(722, 774)">
        <rect width="80" height="22" rx="5" class="metaphor-pill" />
        <text x="40" y="15" text-anchor="middle" class="metaphor-text">Het archief</text>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.immune-focus-svg {
  display: block;
  width: 100%;
  height: auto;
  max-height: 100%;
  user-select: none;
  font-family: 'IBM Plex Sans', sans-serif;
}

.focus-main-title {
  fill: #ffffff;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.01em;
}
.focus-tag {
  fill: #237a4b;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.col-head-active {
  fill: #bfe3ae;
}
.col-head-idle {
  fill: #d8edd0;
}
.col-title {
  fill: #17252b;
  font-size: 17px;
  font-weight: 700;
}

.col-body-active {
  fill: #f6fbf1;
}
.col-body-idle {
  fill: #eaf4e2;
}

.cell-label {
  fill: #17252b;
  font-size: 15.5px;
  font-weight: 500;
}
.cell-label-bold {
  fill: #17252b;
  font-size: 16.5px;
  font-weight: 700;
}
.cell-label-bold-sm {
  fill: #17252b;
  font-size: 15px;
  font-weight: 700;
}
.cell-label-sm {
  fill: #17252b;
  font-size: 13.8px;
  font-weight: 600;
}

.flow-arrow {
  fill: #6d85cc;
  stroke: #465da6;
  stroke-width: 1.5;
  stroke-linejoin: round;
}
.cytokine-pill {
  fill: #4c66ba;
  stroke: #324a94;
  stroke-width: 2;
}
.cytokine-text {
  fill: #ffffff;
  font-size: 18px;
  font-weight: 700;
}
.cytokine-text-sm {
  fill: #ffffff;
  font-size: 15.5px;
  font-weight: 700;
}

.metaphor-pill {
  fill: #fbede5;
  stroke: #b65b2d;
  stroke-width: 1.6;
}
.metaphor-text {
  fill: #7d3614;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11.5px;
  font-weight: 700;
}

.quiz-mask-box {
  fill: #e3f1f5;
  stroke: #075985;
  stroke-width: 2;
}
.quiz-mask-text {
  fill: #075985;
  font-size: 13.5px;
  font-weight: 700;
}

.focus-ring-box {
  fill: rgba(7, 89, 133, 0.05);
  stroke: #075985;
  stroke-width: 2.6;
  stroke-dasharray: 8 5;
  pointer-events: none;
}

.diagram-node {
  cursor: pointer;
  transition: opacity 180ms ease;
}
.diagram-node.is-calm {
  opacity: 0.72;
}
.diagram-node.is-calm:hover,
.diagram-node.is-selected,
.diagram-node:focus-visible {
  opacity: 1;
  outline: none;
}

/* Oriëntatie-overzicht */
.guide-badge-text {
  fill: #ffffff;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.guide-title {
  fill: #17252b;
  font-size: 18px;
  font-weight: 700;
}
.guide-sub {
  fill: #34474e;
  font-size: 15px;
  font-weight: 500;
}
.guide-sub-sm {
  fill: #34474e;
  font-size: 13.5px;
  font-weight: 600;
}
.guide-mono {
  fill: #075985;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12.5px;
  font-weight: 600;
}
.guide-col-tag {
  fill: #237a4b;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.05em;
}
.guide-dir-red {
  fill: #b4232f;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12.5px;
  font-weight: 700;
}
.guide-dir-green {
  fill: #237a4b;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12.5px;
  font-weight: 700;
}
</style>
