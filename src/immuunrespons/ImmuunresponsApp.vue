<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  PhArrowLeft,
  PhArrowRight,
  PhBookOpenText,
  PhCornersIn,
  PhCornersOut,
  PhEye,
  PhEyeSlash,
  PhQuestion,
  PhTag,
  PhX,
} from '@phosphor-icons/vue'
import { enterBrowserFullscreen, exitBrowserFullscreen } from '../composables/useBrowserFullscreen.js'
import ImmuneFocusSvg from './ImmuneFocusSvg.vue'
import { CHAPTERS, DIAGRAM_NODES, STEPS } from './model.js'

const currentIndex = ref(0)
const showMetaphors = ref(true)
const hideLabels = ref(false)
const revealedLabels = ref([])
const selectedNodeId = ref(null)
const showAnswer = ref(false)
const fullscreen = ref(false)
const fullscreenUnavailable = ref(false)

const currentStep = computed(() => STEPS[currentIndex.value])
const activeChapter = computed(() => currentStep.value.chapter)
const selectedNode = computed(() => (selectedNodeId.value ? DIAGRAM_NODES[selectedNodeId.value] || null : null))

const revealedCount = computed(() => {
  const shown = new Set(currentStep.value.revealed)
  return revealedLabels.value.filter(id => shown.has(id)).length
})
const totalHideableCount = computed(() => currentStep.value.revealed.length)

watch(currentIndex, () => {
  showAnswer.value = false
  selectedNodeId.value = null
})

function syncFullscreen() {
  fullscreen.value = Boolean(document.fullscreenElement)
}

async function toggleFullscreen() {
  fullscreenUnavailable.value = false
  if (fullscreen.value) {
    await exitBrowserFullscreen()
  } else {
    await enterBrowserFullscreen()
    fullscreenUnavailable.value = !document.fullscreenElement
  }
}

function toggleSelfCheck() {
  hideLabels.value = !hideLabels.value
  revealedLabels.value = []
}

function revealAllLabels() {
  revealedLabels.value = [...currentStep.value.revealed]
}

function handleSelectNode(nodeId) {
  if (hideLabels.value && !revealedLabels.value.includes(nodeId)) {
    revealedLabels.value = [...revealedLabels.value, nodeId]
  }
  selectedNodeId.value = selectedNodeId.value === nodeId ? null : nodeId
}

function goPrev() {
  if (currentIndex.value > 0) currentIndex.value -= 1
}

function goNext() {
  if (currentIndex.value < STEPS.length - 1) currentIndex.value += 1
}

function goToChapter(chapter) {
  currentIndex.value = chapter.firstStepIndex
}

function handleKeydown(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target?.tagName)) return
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    goNext()
    return
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    goPrev()
    return
  }
  if (event.key === 'Escape' && selectedNodeId.value) {
    selectedNodeId.value = null
    return
  }
  const idx = Number(event.key) - 1
  if (idx >= 0 && idx < CHAPTERS.length) {
    goToChapter(CHAPTERS[idx])
  }
}

onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  window.addEventListener('keydown', handleKeydown)
  syncFullscreen()
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="immuun-shell modal-fullscreen">
    <!-- BOVENBALK: vakcontext, snelle hoofdstuknavigatie en beamerknoppen -->
    <header class="fullscreen-bar fullscreen-bar-digital immuun-header">
      <div class="immuun-brand">
        <h1 class="fullscreen-title">Specifieke afweer</h1>
        <span class="immuun-meta">6SPOWE · 3e linie</span>
      </div>

      <nav class="chapter-nav" aria-label="Onderdelen van het Focus-schema">
        <button
          v-for="ch in CHAPTERS"
          :key="ch.id"
          type="button"
          :aria-pressed="ch.id === activeChapter"
          @click="goToChapter(ch)"
        >
          {{ ch.short }}
        </button>
      </nav>

      <div class="header-tools">
        <button
          type="button"
          class="tool-toggle"
          :aria-pressed="showMetaphors"
          @click="showMetaphors = !showMetaphors"
        >
          <PhTag :size="17" weight="bold" />
          <span>Metaforen</span>
        </button>

        <button
          type="button"
          class="tool-toggle"
          :aria-pressed="hideLabels"
          :disabled="currentStep.revealed.length === 0"
          @click="toggleSelfCheck"
        >
          <component :is="hideLabels ? PhEye : PhEyeSlash" :size="17" weight="bold" />
          <span>{{ hideLabels ? 'Toon termen' : 'Zelfcheck' }}</span>
        </button>

        <button class="btn btn-primary immuun-fs" type="button" @click="toggleFullscreen">
          <component :is="fullscreen ? PhCornersIn : PhCornersOut" :size="17" weight="bold" />
          <span>{{ fullscreen ? 'Verlaat scherm' : 'Volledig' }}</span>
        </button>
      </div>

      <p v-if="fullscreenUnavailable" class="fs-fallback" role="status">
        Gebruik F11 of het browsermenu voor volledig scherm.
      </p>
    </header>

    <!-- HOOFDSCHERM: links het groeiende Focus-schema, rechts het uitleg- en vraagpaneel -->
    <main class="immuun-stage">
      <div class="stage-grid">
        <!-- LINKERPANEEL: SVG FOCUS-SCHEMA -->
        <section class="diagram-card" aria-label="Stapsgewijs Focus-schema van de specifieke afweer">
          <div v-if="hideLabels && totalHideableCount > 0" class="selfcheck-strip" role="status">
            <span>Zelfcheck: klik op verborgen delen ({{ revealedCount }}/{{ totalHideableCount }} getoond)</span>
            <button type="button" class="strip-link" @click="revealAllLabels">Alles tonen</button>
          </div>

          <div class="svg-wrap">
            <ImmuneFocusSvg
              :revealed="currentStep.revealed"
              :focused="currentStep.focused"
              :active-column="currentStep.activeColumn"
              :show-metaphors="showMetaphors"
              :hide-labels="hideLabels"
              :revealed-labels="revealedLabels"
              :selected-node-id="selectedNodeId"
              :show-orientation="currentStep.id === 'orientatie'"
              @select-node="handleSelectNode"
            />
          </div>
        </section>

        <!-- RECHTERPANEEL: STAPUITLEG OF CELINSPECTIE -->
        <section class="info-card" aria-live="polite">
          <!-- Inspectie-weergave zodra leerkracht/leerling op een onderdeel in het schema klikt -->
          <div v-if="selectedNode" class="inspect-panel">
            <div class="inspect-top">
              <span class="badge badge-digital">Geselecteerd onderdeel</span>
              <button type="button" class="close-inspect" @click="selectedNodeId = null">
                <PhX :size="16" weight="bold" />
                <span>Terug naar stapuitleg</span>
              </button>
            </div>

            <h2 class="step-title">{{ selectedNode.label }}</h2>
            <p class="inspect-sub">{{ selectedNode.sublabel }}</p>

            <div v-if="showMetaphors" class="bridge-bar">
              <span class="bridge-tag">METAFOOR</span>
              <strong>{{ selectedNode.metaphor }}</strong>
            </div>

            <dl class="inspect-dl">
              <div>
                <dt>Ontstaan &amp; rijping</dt>
                <dd>{{ selectedNode.origin }}</dd>
              </div>
              <div>
                <dt>Herkenning / kenmerken</dt>
                <dd>{{ selectedNode.markers }}</dd>
              </div>
              <div>
                <dt>Rol in de 3e linie</dt>
                <dd>{{ selectedNode.summary }}</dd>
              </div>
            </dl>
          </div>

          <!-- Standaard stapuitleg -->
          <div v-else class="step-panel">
            <div class="step-head">
              <span class="badge badge-paper">{{ currentStep.badge }}</span>
              <h2 class="step-title">{{ currentStep.title }}</h2>
            </div>

            <div v-if="showMetaphors" class="bridge-bar">
              <span class="bridge-tag">KAPSTOK</span>
              <span class="bridge-pair">
                <strong>{{ currentStep.metaphorRole }}</strong>
                <span class="bridge-arrow" aria-hidden="true">→</span>
                <span class="bridge-bio">{{ currentStep.bioTerm }}</span>
              </span>
            </div>

            <ul class="step-points">
              <li v-for="(pt, idx) in currentStep.points" :key="idx">
                {{ pt }}
              </li>
            </ul>

            <div class="deep-box">
              <div class="deep-head">
                <PhBookOpenText :size="17" weight="bold" />
                <span>6SPOWE · Vaktaal &amp; verdieping</span>
              </div>
              <dl class="deep-list">
                <div v-for="item in currentStep.deepTerms" :key="item.term" class="deep-item">
                  <dt>{{ item.term }}</dt>
                  <dd>{{ item.detail }}</dd>
                </div>
              </dl>
            </div>

            <div class="question-box">
              <div class="question-head">
                <span class="question-label">
                  <PhQuestion :size="18" weight="bold" />
                  <span>Denkvraag (klas / zelfstudie)</span>
                </span>
                <button
                  type="button"
                  class="answer-toggle"
                  :aria-expanded="showAnswer"
                  @click="showAnswer = !showAnswer"
                >
                  {{ showAnswer ? 'Verberg antwoord' : 'Toon antwoord' }}
                </button>
              </div>
              <p class="question-text">{{ currentStep.question }}</p>
              <p v-if="showAnswer" class="answer-text">{{ currentStep.answer }}</p>
            </div>
          </div>
        </section>
      </div>
    </main>

    <!-- ONDERBALK: stap-voor-stap bediening -->
    <footer class="immuun-footer">
      <button type="button" class="btn btn-secondary nav-btn" :disabled="currentIndex === 0" @click="goPrev">
        <PhArrowLeft :size="18" weight="bold" />
        <span>Vorige</span>
      </button>

      <div class="progress-info">
        <span class="step-counter">
          Stap {{ currentIndex + 1 }} van {{ STEPS.length }}<span class="step-title-inline"> · {{ currentStep.title }}</span>
        </span>
        <div class="dot-strip" role="group" aria-label="Snel naar stap">
          <button
            v-for="(s, idx) in STEPS"
            :key="s.id"
            type="button"
            class="step-dot"
            :class="{ current: idx === currentIndex, done: idx < currentIndex }"
            :aria-label="`Stap ${idx + 1}: ${s.title}`"
            :aria-current="idx === currentIndex ? 'step' : undefined"
            @click="currentIndex = idx"
          />
        </div>
      </div>

      <button
        type="button"
        class="btn btn-primary nav-btn"
        :disabled="currentIndex === STEPS.length - 1"
        @click="goNext"
      >
        <span>Volgende</span>
        <PhArrowRight :size="18" weight="bold" />
      </button>
    </footer>
  </div>
</template>

<style scoped>
.immuun-shell {
  height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--color-paper);
}

.immuun-header {
  min-height: 0;
  padding: 0.4rem clamp(0.75rem, 1.5vw, 1.25rem);
  gap: 0.4rem 0.7rem;
  flex-wrap: wrap;
  flex-shrink: 0;
}

.immuun-brand,
.chapter-nav,
.header-tools {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.immuun-brand h1 {
  font-size: 1.08rem;
  margin: 0;
  white-space: nowrap;
}

.immuun-meta {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-ink-soft);
  white-space: nowrap;
}

.chapter-nav {
  margin-inline: auto;
  gap: 0.2rem;
  flex-wrap: wrap;
}

.chapter-nav button {
  min-height: 2.15rem;
  padding: 0.22rem 0.62rem;
  border: 2px solid transparent;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-ink);
  font-weight: 700;
  font-size: 0.88rem;
  cursor: pointer;
  white-space: nowrap;
}

.chapter-nav button[aria-pressed='true'] {
  background: var(--color-digital-soft);
  color: var(--color-digital);
  border-color: var(--color-digital);
}

.tool-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.2rem;
  padding: 0.25rem 0.7rem;
  border: 2px solid var(--color-line);
  border-radius: var(--radius-control);
  background: var(--color-panel);
  color: var(--color-ink);
  font-weight: 700;
  font-size: 0.86rem;
  cursor: pointer;
}

.tool-toggle[aria-pressed='true'] {
  background: var(--color-workbook-soft);
  color: var(--color-workbook);
  border-color: var(--color-workbook);
}

.tool-toggle:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.immuun-fs {
  min-height: 2.2rem;
  padding: 0.25rem 0.75rem;
  font-size: 0.88rem;
}

.fs-fallback {
  flex-basis: 100%;
  margin: 0;
  font-size: 0.88rem;
  color: var(--color-ink-soft);
}

/* HOOFDSCHERM */
.immuun-stage {
  flex: 1;
  min-height: 0;
  display: flex;
  justify-content: center;
  padding: clamp(10px, 1.4vw, 18px) clamp(12px, 2vw, 28px);
  overflow: hidden;
}

.stage-grid {
  width: 100%;
  max-width: 1320px;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.02fr) minmax(0, 1fr);
  gap: clamp(14px, 1.8vw, 24px);
  align-items: stretch;
}

.diagram-card,
.info-card {
  background: var(--color-panel);
  border: 2px solid var(--color-line);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-rest);
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.diagram-card {
  padding: 10px;
  overflow: hidden;
}

.selfcheck-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  margin-bottom: 8px;
  background: var(--color-digital-soft);
  border: 2px solid var(--color-digital);
  border-radius: var(--radius-control);
  color: var(--color-ink);
  font-size: 0.88rem;
  font-weight: 600;
  flex-shrink: 0;
}

.strip-link {
  border: 2px solid var(--color-digital);
  border-radius: 6px;
  background: var(--color-panel);
  color: var(--color-digital);
  font-weight: 700;
  font-size: 0.82rem;
  padding: 2px 10px;
  cursor: pointer;
}

.svg-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.info-card {
  padding: clamp(12px, 1.4vw, 18px);
  overflow-y: auto;
}

.step-panel,
.inspect-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.step-head {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.step-title {
  margin: 0;
  font-size: clamp(1.18rem, 1.7vw, 1.46rem);
  font-weight: 700;
  color: var(--color-ink);
  line-height: 1.2;
}

.bridge-bar {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  padding: 7px 11px;
  background: var(--color-action-soft);
  border: 2px solid var(--color-action);
  border-left-width: 5px;
  border-radius: var(--radius-control);
  color: var(--color-ink);
  font-size: 0.93rem;
}

.bridge-tag {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--color-action);
}

.bridge-pair {
  display: inline-flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
}

.bridge-arrow {
  font-weight: 700;
  color: var(--color-action);
}

.bridge-bio {
  color: var(--color-ink-soft);
  font-weight: 600;
}

.step-points {
  margin: 0;
  padding-left: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 5px;
  color: var(--color-ink);
  font-size: clamp(0.92rem, 1.04vw, 1rem);
  line-height: 1.4;
}

.step-points li::marker {
  color: var(--color-workbook);
  font-weight: 700;
}

.deep-box {
  padding: 9px 12px;
  background: var(--color-panel-muted);
  border: 2px solid var(--color-line);
  border-left: 5px solid var(--color-workbook);
  border-radius: var(--radius-control);
}

.deep-head {
  display: flex;
  align-items: center;
  gap: 7px;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-workbook);
  margin-bottom: 6px;
}

.deep-list {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.deep-item dt {
  font-weight: 700;
  font-size: 0.91rem;
  color: var(--color-ink);
}

.deep-item dd {
  margin: 1px 0 0;
  font-size: 0.89rem;
  line-height: 1.36;
  color: var(--color-ink-soft);
}

.question-box {
  padding: 9px 12px;
  background: var(--color-digital-soft);
  border: 2px solid var(--color-digital);
  border-radius: var(--radius-control);
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.question-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.question-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-digital);
}

.answer-toggle {
  padding: 4px 11px;
  border: 2px solid var(--color-digital);
  border-radius: 6px;
  background: var(--color-panel);
  color: var(--color-digital);
  font-weight: 700;
  font-size: 0.84rem;
  cursor: pointer;
}

.question-text {
  margin: 0;
  font-weight: 600;
  font-size: 0.96rem;
  line-height: 1.4;
  color: var(--color-ink);
}

.answer-text {
  margin: 2px 0 0;
  padding-top: 8px;
  border-top: 2px solid var(--color-digital);
  font-size: 0.94rem;
  line-height: 1.42;
  color: var(--color-ink);
}

/* INSPECTIEPANEEL BIJ KLIK OP CEL */
.inspect-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.close-inspect {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border: 2px solid var(--color-line);
  border-radius: 6px;
  background: var(--color-panel);
  color: var(--color-ink);
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
}

.inspect-sub {
  margin: -6px 0 0;
  font-size: 0.96rem;
  font-weight: 600;
  color: var(--color-ink-soft);
}

.inspect-dl {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.inspect-dl > div {
  padding: 10px 12px;
  background: var(--color-panel-muted);
  border: 2px solid var(--color-line);
  border-radius: var(--radius-control);
}

.inspect-dl dt {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-digital);
  margin-bottom: 3px;
}

.inspect-dl dd {
  margin: 0;
  font-size: 0.96rem;
  line-height: 1.44;
  color: var(--color-ink);
}

/* ONDERBALK */
.immuun-footer {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 9px clamp(14px, 2.5vw, 32px);
  background: var(--color-panel);
  border-top: 2px solid var(--color-line);
}

.nav-btn {
  min-width: 126px;
  min-height: 42px;
}

.progress-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.step-counter {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-ink-soft);
  text-align: center;
}

.dot-strip {
  display: flex;
  align-items: center;
  gap: 6px;
}

.step-dot {
  width: 11px;
  height: 11px;
  padding: 0;
  border-radius: 50%;
  border: 2px solid var(--color-line);
  background: var(--color-panel);
  cursor: pointer;
}

.step-dot.done {
  background: var(--color-digital-soft);
  border-color: var(--color-digital);
}

.step-dot.current {
  width: 24px;
  border-radius: 6px;
  background: var(--color-digital);
  border-color: var(--color-digital);
}

@media (max-width: 980px) {
  .immuun-shell {
    position: static;
    inset: auto;
    height: auto;
    min-height: 100dvh;
    overflow: visible;
  }
  .immuun-stage {
    overflow: visible;
  }
  .stage-grid {
    grid-template-columns: 1fr;
  }
  .diagram-card {
    overflow: visible;
  }
  .svg-wrap {
    display: block;
    width: 100%;
  }
  .info-card {
    overflow: visible;
  }
  .dot-strip {
    display: none;
  }
}

@media (max-width: 720px) {
  .step-title-inline {
    display: none;
  }
  .nav-btn {
    min-width: 104px;
    padding-inline: 12px;
  }
}
</style>
