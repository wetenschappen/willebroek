<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  PhPlay,
  PhArrowCounterClockwise,
  PhArrowsLeftRight,
  PhRuler,
  PhCornersOut,
  PhCornersIn,
} from '@phosphor-icons/vue'
import { enterBrowserFullscreen, exitBrowserFullscreen } from '../composables/useBrowserFullscreen.js'
import MathText from '../guided/MathText.vue'
import VectorArrowSvg from './VectorArrowSvg.vue'
import {
  BLOCK,
  DIRECTION_SNAPS,
  FORCE_LIMITS,
  POINT_PRESETS,
  PX_PER_CM,
  SCALE_N_PER_CM,
  STAGE,
  clampPointOnBlock,
  describeVector,
  lengthCmFromForce,
  sampleSimulationAt,
  simulatePush,
  vectorAngleDeg,
} from './krachten-model.js'

// ── De 4 vrij instelbare kenmerken van de krachtvector ───────────────────────
const rx = ref(0)
const ry = ref(0)
const directionDeg = ref(0) // 0..180° (werklijn)
const sense = ref(1) // +1 of -1 (zin langs exact dezelfde werklijn)
const forceN = ref(FORCE_LIMITS.initial)
const showRuler = ref(false)

// ── Live 2D-simulatiestatus ──────────────────────────────────────────────────
const phase = ref('ready') // 'ready' | 'running' | 'done'
const simResult = ref(null)
const currentPose = ref({ x: STAGE.startX, y: STAGE.startY, phiDeg: 0, pushing: false })
const trailPoints = ref([])
// Vorige eindpositie als heel subtiel vergelijkingsspoor (optioneel bij tweede duw)
const previousEnd = ref(null)

let rafId = null
let startTimestamp = null

function stopAnim() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  startTimestamp = null
}

function resetBlock(clearPrevious = false) {
  stopAnim()
  phase.value = 'ready'
  currentPose.value = { x: STAGE.startX, y: STAGE.startY, phiDeg: 0, pushing: false }
  trailPoints.value = []
  if (clearPrevious) previousEnd.value = null
}

function runPush() {
  // Bewaar een vorige eindpositie zodat leerlingen bv. 40 N en 160 N direct kunnen vergelijken
  if (phase.value === 'done') {
    previousEnd.value = { x: currentPose.value.x, y: currentPose.value.y, phiDeg: currentPose.value.phiDeg }
  }
  stopAnim()
  const sim = simulatePush({
    forceN: forceN.value,
    directionDeg: directionDeg.value,
    sense: sense.value,
    rx: rx.value,
    ry: ry.value,
  })
  simResult.value = sim
  phase.value = 'running'
  trailPoints.value = [{ x: STAGE.startX, y: STAGE.startY }]

  const tick = (now) => {
    if (startTimestamp === null) startTimestamp = now
    const elapsed = (now - startTimestamp) / 1000
    const pose = sampleSimulationAt(sim, elapsed)
    currentPose.value = pose

    const last = trailPoints.value[trailPoints.value.length - 1]
    if (!last || Math.hypot(pose.x - last.x, pose.y - last.y) >= 16) {
      trailPoints.value.push({ x: pose.x, y: pose.y })
    }

    if (elapsed < sim.totalDuration) {
      rafId = requestAnimationFrame(tick)
    } else {
      rafId = null
      phase.value = 'done'
    }
  }
  rafId = requestAnimationFrame(tick)
}

// Zodra je een kenmerk aanpast terwijl het blok al bewogen is, keert het blok terug naar start
watch([rx, ry, directionDeg, sense, forceN], () => {
  if (phase.value !== 'ready') {
    if (phase.value === 'done') {
      previousEnd.value = { x: currentPose.value.x, y: currentPose.value.y, phiDeg: currentPose.value.phiDeg }
    }
    resetBlock(false)
  }
})

// ── Geometrie voor SVG ───────────────────────────────────────────────────────
const angleDeg = computed(() => vectorAngleDeg(directionDeg.value, sense.value))
const described = computed(() => describeVector(directionDeg.value, sense.value))
const lengthCm = computed(() => lengthCmFromForce(forceN.value, SCALE_N_PER_CM))
const lengthPx = computed(() => lengthCm.value * PX_PER_CM)
const fmtCm = computed(() => lengthCm.value.toFixed(1).replace('.', ','))

// Huidige wereldpositie van het aangrijpingspunt (draait netjes mee tijdens duw!)
const worldPoint = computed(() => {
  const rad = (currentPose.value.phiDeg * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  return {
    x: currentPose.value.x + rx.value * cos - ry.value * sin,
    y: currentPose.value.y + rx.value * sin + ry.value * cos,
  }
})

// Oneindige werklijn (stippellijn) door het aangrijpingspunt
const workLine = computed(() => {
  const rad = (vectorAngleDeg(directionDeg.value, 1) * Math.PI) / 180
  const ux = Math.cos(rad)
  const uy = Math.sin(rad)
  return {
    x1: worldPoint.value.x - ux * 780,
    y1: worldPoint.value.y - uy * 780,
    x2: worldPoint.value.x + ux * 780,
    y2: worldPoint.value.y + uy * 780,
  }
})

const showVectorNow = computed(() => phase.value === 'ready' || currentPose.value.pushing)

const activePresetId = computed(() => {
  const match = POINT_PRESETS.find(p => Math.abs(p.rx - rx.value) <= 3 && Math.abs(p.ry - ry.value) <= 3)
  return match?.id ?? ''
})

function choosePointPreset(preset) {
  rx.value = preset.rx
  ry.value = preset.ry
}

// ── Aangrijpingspunt rechtstreeks slepen op het blok ─────────────────────────
const svgEl = ref(null)
const draggingPoint = ref(false)

function clientToSvg(event) {
  const ctm = svgEl.value?.getScreenCTM()
  if (!ctm) return null
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse())
}

function startDragPoint(event) {
  if (event.button !== 0) return
  if (phase.value !== 'ready') resetBlock(false)
  draggingPoint.value = true
  svgEl.value?.setPointerCapture(event.pointerId)
  moveDragPoint(event)
}

function moveDragPoint(event) {
  if (!draggingPoint.value) return
  const pt = clientToSvg(event)
  if (!pt) return
  const clamped = clampPointOnBlock(pt.x - STAGE.startX, pt.y - STAGE.startY)
  rx.value = clamped.rx
  ry.value = clamped.ry
}

function endDragPoint(event) {
  if (!draggingPoint.value) return
  draggingPoint.value = false
  if (svgEl.value?.hasPointerCapture(event.pointerId)) {
    svgEl.value.releasePointerCapture(event.pointerId)
  }
}

// ── Korte live waarneming onder het canvas ───────────────────────────────────
const observationText = computed(() => {
  if (phase.value === 'running') return 'De kracht werkt in op het blok…'
  if (phase.value === 'done' && simResult.value) {
    if (simResult.value.rotates) {
      return `Het blok schuift ${described.value.sense} én draait: de werklijn loopt naast het midden.`
    }
    return `Het blok schuift rechtlijnig ${described.value.sense} zonder te draaien.`
  }
  return 'Stel de 4 kenmerken in (of sleep het aangrijpingspunt) en klik op Pas kracht toe.'
})

// ── Volledig scherm & Spatiebalk ─────────────────────────────────────────────
const fullscreen = ref(false)
const fullscreenUnavailable = ref(false)

function syncFullscreen() {
  fullscreen.value = Boolean(document.fullscreenElement)
}

async function toggleFullscreen() {
  fullscreenUnavailable.value = false
  if (fullscreen.value) await exitBrowserFullscreen()
  else {
    await enterBrowserFullscreen()
    fullscreenUnavailable.value = !document.fullscreenElement
  }
}

function handleKeydown(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(event.target?.tagName)) return
  if (event.code === 'Space') {
    event.preventDefault()
    runPush()
  }
}

onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  window.addEventListener('keydown', handleKeydown)
  syncFullscreen()
})

onUnmounted(() => {
  stopAnim()
  document.removeEventListener('fullscreenchange', syncFullscreen)
  window.removeEventListener('keydown', handleKeydown)
})

const vecFormula = '\\(\\vec{F}\\)'
const magFormula = computed(() => `\\(F = ${forceN.value}\\text{ N}\\)`)
const rulerTicks = [0, 1, 2, 3, 4, 5]
const rulerHalfTicks = [0.5, 1.5, 2.5, 3.5, 4.5]
</script>

<template>
  <div class="lab-shell modal-fullscreen">
    <!-- BOVENBALK -->
    <header class="fullscreen-bar fullscreen-bar-digital lab-header">
      <div class="lab-brand">
        <h1 class="fullscreen-title">Krachtenlab</h1>
        <span class="lab-meta">3e jaar · T2H2 · Aangrijpingspunt, richting, zin en grootte</span>
      </div>

      <div class="header-actions">
        <button type="button" class="ruler-toggle" :aria-pressed="showRuler" @click="showRuler = !showRuler">
          <PhRuler :size="18" weight="bold" />
          <span>{{ showRuler ? 'Meetlat aan' : 'Toon meetlat' }}</span>
        </button>

        <button class="btn btn-primary fs-btn" type="button" @click="toggleFullscreen">
          <component :is="fullscreen ? PhCornersIn : PhCornersOut" :size="18" weight="bold" />
          <span>{{ fullscreen ? 'Verlaat volledig scherm' : 'Volledig scherm' }}</span>
        </button>
      </div>

      <p v-if="fullscreenUnavailable" class="fs-fallback" role="status">
        Gebruik F11 of het browsermenu voor volledig scherm.
      </p>
    </header>

    <!-- HOOFDRUIMTE: LINKS TAFELCANVAS, RECHTS 4 KENMERKEN (0 SCROLLEN) -->
    <main class="lab-workspace">
      <!-- LINKS: BOVENAANZICHT TAFEL -->
      <section class="lab-stage" aria-label="Bovenaanzicht van het blok op een tafelblad">
        <svg
          ref="svgEl"
          class="lab-svg"
          :viewBox="`0 0 ${STAGE.width} ${STAGE.height}`"
          role="img"
          aria-label="Interactief blok waarop een krachtvector werkt"
          @pointermove="moveDragPoint"
          @pointerup="endDragPoint"
          @pointercancel="endDragPoint"
          @lostpointercapture="endDragPoint"
        >
          <defs>
            <pattern id="lab-grid" :width="PX_PER_CM" :height="PX_PER_CM" patternUnits="userSpaceOnUse" x="6" y="14">
              <path :d="`M ${PX_PER_CM} 0 L 0 0 0 ${PX_PER_CM}`" fill="none" class="grid-line" />
            </pattern>
          </defs>

          <rect :width="STAGE.width" :height="STAGE.height" fill="url(#lab-grid)" />
          <text x="16" y="28" class="view-tag">Bovenaanzicht · glad tafelblad</text>

          <!-- Vorige eindpositie (heel subtiel, om twee duwen te vergelijken) -->
          <g
            v-if="previousEnd"
            :transform="`translate(${previousEnd.x.toFixed(1)}, ${previousEnd.y.toFixed(1)}) rotate(${previousEnd.phiDeg.toFixed(1)})`"
            class="prev-ghost"
          >
            <rect :x="-BLOCK.width / 2" :y="-BLOCK.height / 2" :width="BLOCK.width" :height="BLOCK.height" rx="8" />
          </g>

          <!-- Startomtrek wanneer het blok bewogen is -->
          <g v-if="phase !== 'ready'" :transform="`translate(${STAGE.startX}, ${STAGE.startY})`">
            <rect
              :x="-BLOCK.width / 2"
              :y="-BLOCK.height / 2"
              :width="BLOCK.width"
              :height="BLOCK.height"
              rx="8"
              class="start-ghost"
            />
          </g>

          <!-- Stroboscoopspoor van het zwaartepunt -->
          <circle
            v-for="(pt, idx) in trailPoints"
            :key="idx"
            :cx="pt.x"
            :cy="pt.y"
            r="4"
            class="trail-dot"
          />

          <!-- Werklijn (blijft zichtbaar tijdens instellen én duwen) -->
          <line
            v-if="showVectorNow"
            :x1="workLine.x1"
            :y1="workLine.y1"
            :x2="workLine.x2"
            :y2="workLine.y2"
            class="workline"
          />

          <!-- Het bewegende en draaiende blok -->
          <g :transform="`translate(${currentPose.x.toFixed(1)}, ${currentPose.y.toFixed(1)}) rotate(${currentPose.phiDeg.toFixed(1)})`">
            <rect
              :x="-BLOCK.width / 2"
              :y="-BLOCK.height / 2"
              :width="BLOCK.width"
              :height="BLOCK.height"
              rx="10"
              class="block-body"
              @pointerdown="startDragPoint"
            />
            <!-- Subtiele midden-kruisje (zwaartepunt) zodat je meteen ziet of de werklijn door het midden gaat -->
            <line x1="-8" y1="0" x2="8" y2="0" class="center-cross" />
            <line x1="0" y1="-8" x2="0" y2="8" class="center-cross" />
          </g>

          <!-- Optionele meedraaiende centimeterlat (alleen als leerkracht aanzet in ruststand) -->
          <g
            v-if="showRuler && phase === 'ready'"
            :transform="`translate(${worldPoint.x}, ${worldPoint.y}) rotate(${angleDeg})`"
          >
            <line x1="0" y1="0" x2="0" y2="20" class="align-guide" />
            <line :x1="lengthPx" y1="0" :x2="lengthPx" y2="20" class="align-guide" />
            <rect x="-12" y="16" :width="5 * PX_PER_CM + 42" height="32" rx="4" class="ruler-body" />
            <g v-for="cm in rulerTicks" :key="cm">
              <line :x1="cm * PX_PER_CM" y1="16" :x2="cm * PX_PER_CM" y2="28" class="ruler-major" />
              <text :x="cm * PX_PER_CM" y="42" text-anchor="middle" class="ruler-num">{{ cm }}</text>
            </g>
            <g v-for="half in rulerHalfTicks" :key="half">
              <line :x1="half * PX_PER_CM" y1="16" :x2="half * PX_PER_CM" y2="23" class="ruler-minor" />
            </g>
            <text :x="5 * PX_PER_CM + 10" y="42" class="ruler-unit">cm</text>
          </g>

          <!-- De krachtvector zelf -->
          <VectorArrowSvg
            v-if="showVectorNow"
            :x="worldPoint.x"
            :y="worldPoint.y"
            :angle-deg="angleDeg"
            :length-px="lengthPx"
            symbol="F"
            color="var(--color-presentation)"
            :show-origin-dot="false"
            :label-offset="30"
          />

          <!-- Sleepbare stip van het aangrijpingspunt -->
          <g
            class="drag-handle"
            :class="{ grabbing: draggingPoint }"
            :transform="`translate(${worldPoint.x.toFixed(1)}, ${worldPoint.y.toFixed(1)})`"
            @pointerdown="startDragPoint"
          >
            <circle cx="0" cy="0" r="18" fill="transparent" />
            <circle cx="0" cy="0" r="11" class="handle-ring" />
            <circle cx="0" cy="0" r="6" class="handle-core" />
          </g>

          <!-- Schaalbalkje rechtsonder (wanneer meetlat aan staat) -->
          <g v-if="showRuler" :transform="`translate(${STAGE.width - 166}, ${STAGE.height - 54})`">
            <rect x="0" y="0" width="152" height="42" rx="8" fill="var(--color-panel)" stroke="var(--color-line-strong)" stroke-width="2" />
            <text x="76" y="16" text-anchor="middle" class="scale-title">Schaal: 1 cm = {{ SCALE_N_PER_CM }} N</text>
            <line x1="58" y1="30" :x2="58 + PX_PER_CM" y2="30" class="scale-bar" />
            <line x1="58" y1="25" x2="58" y2="35" class="scale-bar" />
            <line :x1="58 + PX_PER_CM" y1="25" :x2="58 + PX_PER_CM" y2="35" class="scale-bar" />
          </g>
        </svg>

        <!-- ACTIEBALK ONDER HET CANVAS -->
        <div class="stage-bar">
          <div class="stage-buttons">
            <button type="button" class="btn btn-primary push-btn" @click="runPush">
              <PhPlay :size="18" weight="fill" />
              <span>Pas kracht toe</span>
            </button>
            <button type="button" class="btn btn-secondary" @click="resetBlock(true)">
              <PhArrowCounterClockwise :size="18" weight="bold" />
              <span>Herstel</span>
            </button>
          </div>
          <p class="observation-line">{{ observationText }}</p>
        </div>
      </section>

      <!-- RECHTS: RUSTIG PANEEL MET DE 4 KENMERKEN -->
      <aside class="lab-controls" aria-label="Vier kenmerken van een kracht instellen">
        <!-- 1. AANGRIJPINGSPUNT -->
        <section class="ctrl-card">
          <div class="ctrl-head">
            <h2>1. Aangrijpingspunt</h2>
            <span class="ctrl-value">sleep op het blok</span>
          </div>
          <div class="btn-3">
            <button
              v-for="preset in POINT_PRESETS"
              :key="preset.id"
              type="button"
              class="chip-btn"
              :aria-pressed="activePresetId === preset.id"
              @click="choosePointPreset(preset)"
            >
              {{ preset.label }}
            </button>
          </div>
        </section>

        <!-- 2. RICHTING (WERKLIJN) -->
        <section class="ctrl-card">
          <div class="ctrl-head">
            <label for="dir-slider">2. Richting (werklijn)</label>
            <span class="ctrl-value strong-digital">{{ described.direction }} ({{ directionDeg }}°)</span>
          </div>
          <input
            id="dir-slider"
            v-model.number="directionDeg"
            type="range"
            min="0"
            max="180"
            step="5"
            class="lab-slider"
          />
          <div class="btn-3">
            <button
              v-for="snap in DIRECTION_SNAPS"
              :key="snap.id"
              type="button"
              class="chip-btn"
              :aria-pressed="directionDeg === snap.angleDeg"
              @click="directionDeg = snap.angleDeg"
            >
              {{ snap.label }}
            </button>
          </div>
        </section>

        <!-- 3. ZIN (PIJLPUNT LANGS DEZELFDE WERKLIJN) -->
        <section class="ctrl-card sense-card">
          <div class="ctrl-head">
            <h2>3. Zin (pijlpunt)</h2>
            <span class="ctrl-value strong-red">{{ described.sense }}</span>
          </div>
          <button type="button" class="btn btn-primary w-full" @click="sense = -sense">
            <PhArrowsLeftRight :size="20" weight="bold" />
            <span>Keer zin om</span>
          </button>
        </section>

        <!-- 4. GROOTTE & NOTATIE -->
        <section class="ctrl-card">
          <div class="ctrl-head">
            <label for="force-slider">4. Grootte</label>
            <span class="ctrl-value">{{ forceN }} N ({{ fmtCm }} cm)</span>
          </div>
          <input
            id="force-slider"
            v-model.number="forceN"
            type="range"
            :min="FORCE_LIMITS.min"
            :max="FORCE_LIMITS.max"
            :step="FORCE_LIMITS.step"
            class="lab-slider"
          />
          <div class="notation-strip">
            <div class="not-box">
              <MathText :text="vecFormula" />
              <span>vector</span>
            </div>
            <div class="not-box">
              <MathText :text="magFormula" />
              <span>grootte</span>
            </div>
          </div>
        </section>
      </aside>
    </main>
  </div>
</template>

<style scoped>
.lab-shell {
  height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--color-paper);
}
.lab-header {
  min-height: 0;
  padding: 0.45rem clamp(0.85rem, 2vw, 1.5rem);
  gap: 0.5rem 1rem;
  flex-wrap: wrap;
  flex-shrink: 0;
}
.lab-brand,
.header-actions {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}
.lab-brand h1 {
  font-size: 1.25rem;
  margin: 0;
}
.lab-meta {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--color-ink-soft);
}
.header-actions {
  margin-inline-start: auto;
}
.ruler-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 2.35rem;
  padding: 0.3rem 0.85rem;
  border: 2px solid var(--color-line-strong);
  border-radius: var(--radius-control);
  background: var(--color-panel);
  color: var(--color-ink);
  font-weight: 700;
  font-size: 0.94rem;
  cursor: pointer;
}
.ruler-toggle[aria-pressed='true'] {
  background: var(--color-digital-soft);
  border-color: var(--color-digital);
  color: var(--color-digital);
}
.fs-btn {
  min-height: 2.35rem;
  padding: 0.3rem 0.85rem;
}
.fs-fallback {
  flex-basis: 100%;
  margin: 0;
  font-size: 0.9rem;
  color: var(--color-ink-soft);
}

.lab-workspace {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(330px, 0.85fr);
}

.lab-stage {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: clamp(12px, 1.8vw, 22px);
  background: var(--color-panel);
  border-right: 2px solid var(--color-line);
  min-width: 0;
  min-height: 0;
}
.lab-svg {
  width: 100%;
  flex: 1 1 0;
  min-height: 0;
  background: var(--color-paper);
  border: 2px solid var(--color-line);
  border-radius: var(--radius-card);
  user-select: none;
  touch-action: none;
}
.grid-line { stroke: var(--color-line); stroke-width: 1; opacity: 0.25; }
.view-tag { fill: var(--color-ink-soft); font-size: 13.5px; font-weight: 700; }
.prev-ghost rect { fill: none; stroke: var(--color-line); stroke-width: 2; stroke-dasharray: 4 6; opacity: 0.45; }
.start-ghost { fill: none; stroke: var(--color-line-strong); stroke-width: 2; stroke-dasharray: 7 5; opacity: 0.65; }
.trail-dot { fill: var(--color-digital); opacity: 0.45; }
.workline { stroke: var(--color-digital); stroke-width: 2.5; stroke-dasharray: 9 6; opacity: 0.82; }
.block-body {
  fill: var(--color-action-soft);
  stroke: var(--color-ink);
  stroke-width: 3;
  cursor: crosshair;
}
.center-cross { stroke: var(--color-ink-soft); stroke-width: 2; pointer-events: none; }
.drag-handle { cursor: grab; }
.drag-handle.grabbing { cursor: grabbing; }
.handle-ring { fill: rgb(7 89 133 / 0.16); stroke: var(--color-digital); stroke-width: 2.5; }
.handle-core { fill: var(--color-ink); stroke: var(--color-panel); stroke-width: 2; }
.align-guide { stroke: var(--color-workbook); stroke-width: 2; stroke-dasharray: 4 3; }
.ruler-body { fill: var(--color-panel); stroke: var(--color-ink); stroke-width: 2; }
.ruler-major { stroke: var(--color-ink); stroke-width: 2; }
.ruler-minor { stroke: var(--color-ink-soft); stroke-width: 1.4; }
.ruler-num { fill: var(--color-ink); font-size: 12px; font-weight: 700; }
.ruler-unit { fill: var(--color-ink-soft); font-size: 11px; font-weight: 700; }
.scale-title { fill: var(--color-ink); font-size: 12px; font-weight: 700; }
.scale-bar { stroke: var(--color-ink); stroke-width: 2.5; }

.stage-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.stage-buttons {
  display: flex;
  gap: 10px;
}
.push-btn {
  min-width: 170px;
  min-height: 46px;
}
.observation-line {
  flex: 1;
  margin: 0;
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--color-ink);
  min-width: 220px;
}

.lab-controls {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: clamp(12px, 1.8vw, 22px);
  background: var(--color-paper);
  min-height: 0;
}
.ctrl-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px;
  background: var(--color-panel);
  border: 2px solid var(--color-line);
  border-radius: var(--radius-card);
}
.sense-card {
  border-left-width: 6px;
  border-left-color: var(--color-presentation);
}
.ctrl-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.ctrl-head h2,
.ctrl-head label {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--color-ink);
}
.ctrl-value {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--color-ink-soft);
}
.strong-digital { color: var(--color-digital); }
.strong-red { color: var(--color-presentation); }

.lab-slider {
  width: 100%;
  height: 1.9rem;
  accent-color: var(--color-digital);
}
.btn-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.chip-btn {
  padding: 8px 6px;
  border: 2px solid var(--color-line);
  border-radius: var(--radius-control);
  background: var(--color-panel);
  color: var(--color-ink);
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
}
.chip-btn[aria-pressed='true'] {
  background: var(--color-digital-soft);
  border-color: var(--color-digital);
  color: var(--color-digital);
}
.notation-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.not-box {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--radius-control);
  background: var(--color-panel-muted);
  font-size: 0.96rem;
  font-weight: 600;
  color: var(--color-ink);
}

@media (max-width: 960px) {
  .lab-shell { overflow: auto; }
  .lab-workspace { grid-template-columns: 1fr; }
  .lab-stage { border-right: 0; border-bottom: 2px solid var(--color-line); min-height: 420px; }
}
</style>
