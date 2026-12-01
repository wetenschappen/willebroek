import assert from 'node:assert/strict'
import test from 'node:test'
import {
  BLOCK,
  STAGE,
  clampPointOnBlock,
  computeVectorGeometry,
  describeVector,
  lengthCmFromForce,
  sampleSimulationAt,
  simulatePush,
  vectorAngleDeg,
} from '../src/krachten/krachten-model.js'

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`)

test('richting (werklijn) blijft gelijk wanneer de zin omkeert', () => {
  const cases = [
    [0, 'horizontaal', 'naar rechts', 'naar links'],
    [90, 'verticaal', 'naar boven', 'naar beneden'],
    [35, 'schuin', 'naar rechtsboven', 'naar linksonder'],
    [135, 'schuin', 'naar linksboven', 'naar rechtsonder'],
  ]
  for (const [dirDeg, expectedDir, posSense, negSense] of cases) {
    const pos = describeVector(dirDeg, 1)
    const neg = describeVector(dirDeg, -1)
    assert.equal(pos.direction, expectedDir)
    assert.equal(neg.direction, expectedDir)
    assert.equal(pos.sense, posSense)
    assert.equal(neg.sense, negSense)
    // Tegengestelde zin ligt exact 180° anders
    const diff = Math.abs(vectorAngleDeg(dirDeg, 1) - vectorAngleDeg(dirDeg, -1))
    near(Math.min(diff, 360 - diff), 180)
  }
})

test('grotere kracht geeft grotere verplaatsing; omgekeerde zin geeft tegengestelde verplaatsing', () => {
  const small = simulatePush({ forceN: 40, directionDeg: 0, sense: 1, rx: 0, ry: 0 })
  const big = simulatePush({ forceN: 160, directionDeg: 0, sense: 1, rx: 0, ry: 0 })
  const opp = simulatePush({ forceN: 120, directionDeg: 0, sense: -1, rx: 0, ry: 0 })

  assert.ok(big.displacementPx > small.displacementPx * 2)
  assert.equal(small.rotates, false)
  assert.equal(big.rotates, false)

  const endRight = sampleSimulationAt(big, big.totalDuration)
  const endLeft = sampleSimulationAt(opp, opp.totalDuration)
  assert.ok(endRight.x > STAGE.startX + 40)
  assert.ok(endLeft.x < STAGE.startX - 40)
  near(endRight.y, STAGE.startY)
  near(endLeft.y, STAGE.startY)
})

test('aangrijpingspunt op de werklijn door het midden geeft géén draaiing; aan de hoek wél draaiing', () => {
  // Zijkant (-60, 0) + horizontale kracht -> werklijn loopt door zwaartepunt -> geen rotatie
  const onLine = simulatePush({ forceN: 120, directionDeg: 0, sense: 1, rx: -BLOCK.width / 2, ry: 0 })
  assert.equal(onLine.rotates, false)
  assert.equal(onLine.torqueSign, 0)

  // Linkerbovenhoek (-60, -38) + horizontale kracht naar rechts -> klokwijzerzin draaien (positieve phi)
  const topCorner = simulatePush({ forceN: 120, directionDeg: 0, sense: 1, rx: -BLOCK.width / 2, ry: -BLOCK.height / 2 })
  assert.equal(topCorner.rotates, true)
  assert.ok(topCorner.endPhiDeg > 10)

  // Linkeronderhoek (-60, +38) + horizontale kracht naar rechts -> tegenwijzerzin draaien (negatieve phi)
  const bottomCorner = simulatePush({ forceN: 120, directionDeg: 0, sense: 1, rx: -BLOCK.width / 2, ry: BLOCK.height / 2 })
  assert.equal(bottomCorner.rotates, true)
  assert.ok(bottomCorner.endPhiDeg < -10)
})

test('aangrijpingspunt klemt binnen blok en vectorlengte is exact tot uiterste pijlpunt', () => {
  assert.deepEqual(clampPointOnBlock(3, -4), { rx: 0, ry: 0 })
  assert.deepEqual(clampPointOnBlock(999, -999), { rx: BLOCK.width / 2, ry: -BLOCK.height / 2 })

  near(lengthCmFromForce(120, 40), 3.0)
  assert.throws(() => lengthCmFromForce(0, 40), RangeError)

  const g = computeVectorGeometry({ x: 330, y: 230, angleDeg: -30, lengthPx: 144 })
  near(Math.hypot(g.tipX - g.originX, g.tipY - g.originY), 144)
})
