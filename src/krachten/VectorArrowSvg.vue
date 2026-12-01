<script setup>
/**
 * Tekent een krachtvector in SVG met exacte lengte (midden aangrijpingspunt
 * tot uiterste puntje van de pijlpunt) én een altijd rechtopstaand vectorsymbool
 * met apart getekend SVG-vectorpijltje recht boven de cursieve letter.
 */
import { computed } from 'vue'
import { computeVectorGeometry } from './krachten-model.js'

const props = defineProps({
  x: { type: Number, required: true },
  y: { type: Number, required: true },
  angleDeg: { type: Number, default: 0 },
  lengthPx: { type: Number, required: true },
  symbol: { type: String, default: 'F' },
  subscript: { type: String, default: '' },
  color: { type: String, default: 'var(--color-presentation)' },
  strokeWidth: { type: Number, default: 4.5 },
  showOriginDot: { type: Boolean, default: true },
  originLabel: { type: String, default: '' },
  showLabel: { type: Boolean, default: true },
  /** 'auto' plaatst het label altijd boven/naast de pijl zonder overlap. */
  labelSide: { type: Number, default: -1 },
  labelOffset: { type: Number, default: 28 },
  dashed: { type: Boolean, default: false },
  highlightOrigin: { type: Boolean, default: false },
  highlightTip: { type: Boolean, default: false },
  valueCaption: { type: String, default: '' },
})

const geom = computed(() => computeVectorGeometry({
  x: props.x,
  y: props.y,
  angleDeg: props.angleDeg,
  lengthPx: props.lengthPx,
}))

const labelPos = computed(() => {
  const g = geom.value
  // Kies kant zodat het label op horizontale vectoren erboven ligt en niet op de as.
  let side = props.labelSide
  // Als vector naar links wijst (ux < -0.5), keert normaal (-uy, ux) naar beneden; draai side om zodat label erboven blijft.
  if (g.ux < -0.5 && side === -1) side = 1
  return {
    x: g.midX + g.px * props.labelOffset * side,
    y: g.midY + g.py * props.labelOffset * side,
  }
})

const originLabelPos = computed(() => {
  const g = geom.value
  // Plaats puntletter net tegenover de pijlrichting zodat ze vrij blijft.
  return {
    x: props.x - g.ux * 18,
    y: props.y - g.uy * 18 + 6,
  }
})
</script>

<template>
  <g class="vector-arrow-group">
    <!-- Schacht (stopt net binnen pijlpunt zodat niets oversteekt) -->
    <line
      :x1="geom.originX"
      :y1="geom.originY"
      :x2="geom.shaftEndX"
      :y2="geom.shaftEndY"
      :stroke="color"
      :stroke-width="strokeWidth"
      :stroke-dasharray="dashed ? '8 5' : undefined"
      stroke-linecap="butt"
    />

    <!-- Exacte pijlpunt (apex = exact (tipX, tipY)) -->
    <polygon :points="geom.headPoints" :fill="color" />

    <!-- Optionele markering rond de pijlpunt (zin-focus) -->
    <circle
      v-if="highlightTip"
      :cx="geom.tipX - geom.ux * 6"
      :cy="geom.tipY - geom.uy * 6"
      r="16"
      fill="none"
      :stroke="color"
      stroke-width="2.5"
      stroke-dasharray="4 3"
    />

    <!-- Aangrijpingspunt -->
    <g v-if="showOriginDot">
      <circle
        v-if="highlightOrigin"
        :cx="geom.originX"
        :cy="geom.originY"
        r="14"
        fill="none"
        :stroke="color"
        stroke-width="2.5"
        stroke-dasharray="4 3"
      />
      <circle
        :cx="geom.originX"
        :cy="geom.originY"
        :r="highlightOrigin ? 7 : 5.5"
        fill="var(--color-ink)"
        stroke="var(--color-panel)"
        stroke-width="2"
      />
      <text
        v-if="originLabel"
        :x="originLabelPos.x"
        :y="originLabelPos.y"
        text-anchor="middle"
        class="origin-label"
      >{{ originLabel }}</text>
    </g>

    <!-- Rechtopstaand vectorsymbool met eigen SVG-pijltje recht boven de cursieve F -->
    <g v-if="showLabel" :transform="`translate(${labelPos.x.toFixed(1)}, ${labelPos.y.toFixed(1)})`">
      <rect
        :x="subscript ? -17 : -14"
        y="-24"
        :width="valueCaption ? 104 : (subscript ? 36 + subscript.length * 6 : 28)"
        height="32"
        rx="6"
        fill="var(--color-panel)"
        fill-opacity="0.92"
      />
      <!-- Letter + optionele subscript -->
      <text x="-8" y="2" :fill="color" class="vec-letter">{{ symbol }}</text>
      <text v-if="subscript" x="5" y="6" :fill="color" class="vec-sub">{{ subscript }}</text>
      <!-- Vectorpijltje exact boven de cursieve F -->
      <line x1="-8" y1="-16" x2="6" y2="-16" :stroke="color" stroke-width="1.8" stroke-linecap="round" />
      <polygon points="9,-16 4,-19 4,-13" :fill="color" />
      <text v-if="valueCaption" :x="subscript ? 24 : 16" y="2" :fill="color" class="vec-caption">{{ valueCaption }}</text>
    </g>
  </g>
</template>

<style scoped>
.origin-label {
  fill: var(--color-ink);
  font-size: 16px;
  font-weight: 700;
}
.vec-letter {
  font-size: 20px;
  font-weight: 700;
  font-style: italic;
}
.vec-sub {
  font-size: 13px;
  font-weight: 700;
  font-style: normal;
}
.vec-caption {
  font-size: 15px;
  font-weight: 700;
  font-style: normal;
}
</style>
