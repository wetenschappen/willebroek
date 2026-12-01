/**
 * Zuiver 2D-fysica- en vectormodel voor het freestyle krachtenlab
 * (Jaar 3 — Thema 2, Hoofdstuk 2: aangrijpingspunt, richting, zin en grootte).
 *
 * Bovenaanzicht van een rechthoekig blok op een glad tafelblad met lichte demping:
 * - Grootte (N) bepaalt lengte van de pijl én hoe ver/snel het blok beweegt.
 * - Richting (0°..180°) bepaalt de werklijn (stippellijn) waarlangs de kracht werkt.
 * - Zin (+1 of -1) keert de pijlpunt om langs EXACT dezelfde werklijn.
 * - Aangrijpingspunt (rx, ry op het blok) bepaalt of de werklijn door het midden gaat
 *   (zuiver rechtlijnig schuiven) of ernaast (schuiven én draaien).
 */

export const STAGE = {
  width: 660,
  height: 460,
  startX: 330,
  startY: 230,
}

export const BLOCK = {
  width: 120,
  height: 76,
  mass: 1.0,
}

// Schaal voor weergave op het rooster: 1 cm = 40 N, 1 cm = 36 px
export const SCALE_N_PER_CM = 40
export const PX_PER_CM = 36

export const FORCE_LIMITS = {
  min: 20,
  max: 200,
  step: 10,
  initial: 120,
}

export const POINT_PRESETS = [
  { id: 'center', label: 'Midden', rx: 0, ry: 0 },
  { id: 'edge', label: 'Zijkant', rx: -BLOCK.width / 2, ry: 0 },
  { id: 'corner', label: 'Hoek', rx: -BLOCK.width / 2, ry: -BLOCK.height / 2 },
]

export const DIRECTION_SNAPS = [
  { id: 'horiz', label: 'Horizontaal (0°)', angleDeg: 0 },
  { id: 'diag', label: 'Schuin (45°)', angleDeg: 45 },
  { id: 'vert', label: 'Verticaal (90°)', angleDeg: 90 },
]

/**
 * Klem een lokaal aangrijpingspunt (rx, ry) netjes binnen het blokoppervlak.
 */
export function clampPointOnBlock(rx, ry) {
  const hx = BLOCK.width / 2
  const hy = BLOCK.height / 2
  const cx = Math.max(-hx, Math.min(hx, Number(rx) || 0))
  const cy = Math.max(-hy, Math.min(hy, Number(ry) || 0))
  // Zachte snap naar exact midden (0, 0) zodat de leerkracht makkelijk zuiver recht kan tonen.
  if (Math.hypot(cx, cy) < 8) return { rx: 0, ry: 0 }
  return { rx: Math.round(cx), ry: Math.round(cy) }
}

/**
 * Converteert richting (werklijn 0..180°, waarbij 0° = horizontaal, 90° = verticaal,
 * 45° = schuin oplopend naar rechtsboven) + zin (+1 of -1) naar een SVG-hoek in graden
 * (0° = rechts, -90° = boven, 90° = beneden, 180° = links).
 */
export function vectorAngleDeg(directionDeg, sense = 1) {
  // Wiskundig: 0° = rechts, 45° = rechtsboven (-45° in SVG), 90° = boven (-90° in SVG), 135° = linksboven (-135° in SVG)
  const dir = ((Number(directionDeg) % 180) + 180) % 180
  const svgBase = -dir
  return normalizeAngleDeg(sense >= 0 ? svgBase : svgBase + 180)
}

export function normalizeAngleDeg(deg) {
  let a = ((Number(deg) % 360) + 360) % 360
  if (a > 180) a -= 360
  return a
}

/**
 * Geeft de handboekomschrijving van richting (horizontaal/verticaal/schuin) en zin (naar ...).
 */
export function describeVector(directionDeg, sense = 1) {
  const dir = ((Number(directionDeg) % 180) + 180) % 180
  const svgAngle = vectorAngleDeg(dir, sense)
  const tol = 2

  if (dir <= tol || Math.abs(dir - 180) <= tol) {
    return {
      direction: 'horizontaal',
      sense: Math.abs(svgAngle) < 90 ? 'naar rechts' : 'naar links',
    }
  }
  if (Math.abs(dir - 90) <= tol) {
    return {
      direction: 'verticaal',
      sense: svgAngle < 0 ? 'naar boven' : 'naar beneden',
    }
  }
  if (svgAngle < 0 && svgAngle > -90) return { direction: 'schuin', sense: 'naar rechtsboven' }
  if (svgAngle < -90) return { direction: 'schuin', sense: 'naar linksboven' }
  if (svgAngle > 0 && svgAngle < 90) return { direction: 'schuin', sense: 'naar rechtsonder' }
  return { direction: 'schuin', sense: 'naar linksonder' }
}

export function lengthCmFromForce(forceN, scaleNPerCm = SCALE_N_PER_CM) {
  if (!(forceN > 0) || !(scaleNPerCm > 0)) {
    throw new RangeError('Kracht en schaal moeten strikt positief zijn')
  }
  return forceN / scaleNPerCm
}

export function computeVectorGeometry({ x, y, angleDeg, lengthPx, headLength = 15, headHalfWidth = 6.5 }) {
  const len = Math.max(headLength + 2, Number(lengthPx) || 0)
  const rad = (angleDeg * Math.PI) / 180
  const ux = Math.cos(rad)
  const uy = Math.sin(rad)
  const px = -uy
  const py = ux

  const tipX = x + len * ux
  const tipY = y + len * uy
  const baseX = tipX - headLength * ux
  const baseY = tipY - headLength * uy
  const shaftEndX = baseX + 1.5 * ux
  const shaftEndY = baseY + 1.5 * uy

  const wing1X = baseX + headHalfWidth * px
  const wing1Y = baseY + headHalfWidth * py
  const wing2X = baseX - headHalfWidth * px
  const wing2Y = baseY - headHalfWidth * py

  const midX = x + len * 0.52 * ux
  const midY = y + len * 0.52 * uy

  return {
    originX: x,
    originY: y,
    tipX,
    tipY,
    shaftEndX,
    shaftEndY,
    headPoints: `${tipX.toFixed(2)},${tipY.toFixed(2)} ${wing1X.toFixed(2)},${wing1Y.toFixed(2)} ${wing2X.toFixed(2)},${wing2Y.toFixed(2)}`,
    midX,
    midY,
    ux,
    uy,
    px,
    py,
    lengthPx: len,
  }
}

/**
 * Berekent een realistische 2D-duwbeweging (translatie + rotatie door aangrijpingspunt)
 * voor een blok op een glad tafelblad met zachte demping.
 * Geeft een tijdsreeks van toestanden terug voor vloeiende weergave én een stroboscoopspoor.
 */
export function simulatePush({ forceN, directionDeg, sense = 1, rx = 0, ry = 0 }) {
  const angleRad = (vectorAngleDeg(directionDeg, sense) * Math.PI) / 180
  const ux = Math.cos(angleRad)
  const uy = Math.sin(angleRad)

  // Geschaalde duwkracht zodat 20–40 N een klein tikje geeft en 200 N duidelijk ver wegschuift binnen het canvas
  const fx = forceN * 3.8 * ux
  const fy = forceN * 3.8 * uy

  // Traagheidsmoment van een homogeen rechthoekig blok: I = m (w^2 + h^2) / 12
  const inertia = (BLOCK.mass * (BLOCK.width ** 2 + BLOCK.height ** 2)) / 12
  // 2D-kruisproduct r × F bepaalt het draai-effect (0 als werklijn door het zwaartepunt gaat!)
  const leverTorque = rx * fy - ry * fx

  const pushDuration = 0.44 // s: kracht werkt zichtbaar in
  const totalDuration = 1.65 // s: daarna glijdt het blok rustig uit tot stilstand
  const dt = 1 / 120
  const linearDrag = 2.65
  const angularDrag = 2.5

  let x = STAGE.startX
  let y = STAGE.startY
  let phi = 0 // rad
  let vx = 0
  let vy = 0
  let omega = 0

  const samples = []
  const marginX = 76
  const marginY = 60

  for (let t = 0; t <= totalDuration + 1e-9; t += dt) {
    const pushing = t <= pushDuration
    samples.push({ t, x, y, phiDeg: (phi * 180) / Math.PI, pushing })

    const ax = (pushing ? fx / BLOCK.mass : 0) - linearDrag * vx
    const ay = (pushing ? fy / BLOCK.mass : 0) - linearDrag * vy
    const alpha = (pushing ? (leverTorque * 0.42) / inertia : 0) - angularDrag * omega

    vx += ax * dt
    vy += ay * dt
    omega += alpha * dt

    x += vx * dt
    y += vy * dt
    phi += omega * dt

    // Zachte randbegrenzing zodat het blok altijd leesbaar op de projector blijft
    if (x < marginX) { x = marginX; vx = Math.max(0, vx) * 0.2 }
    if (x > STAGE.width - marginX) { x = STAGE.width - marginX; vx = Math.min(0, vx) * 0.2 }
    if (y < marginY) { y = marginY; vy = Math.max(0, vy) * 0.2 }
    if (y > STAGE.height - marginY) { y = STAGE.height - marginY; vy = Math.min(0, vy) * 0.2 }
  }

  const end = samples[samples.length - 1]
  const displacementPx = Math.hypot(end.x - STAGE.startX, end.y - STAGE.startY)
  const rotates = Math.abs(end.phiDeg) > 1.5

  return {
    samples,
    pushDuration,
    totalDuration,
    displacementPx,
    endPhiDeg: end.phiDeg,
    rotates,
    torqueSign: Math.abs(leverTorque) < 1e-6 ? 0 : Math.sign(leverTorque),
  }
}

export function sampleSimulationAt(sim, timeSec) {
  if (!sim || !sim.samples.length) {
    return { t: 0, x: STAGE.startX, y: STAGE.startY, phiDeg: 0, pushing: false }
  }
  const clamped = Math.max(0, Math.min(sim.totalDuration, timeSec))
  const idx = Math.min(sim.samples.length - 1, Math.round((clamped / sim.totalDuration) * (sim.samples.length - 1)))
  return sim.samples[idx]
}
