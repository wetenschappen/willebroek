import assert from 'node:assert/strict'
import test from 'node:test'
import { CHAPTERS, DIAGRAM_NODES, STEPS } from '../src/immuunrespons/model.js'

test('alle 7 stappen en 5 hoofdstukknoppen zijn volledig, uniek en wijzen naar geldige nodes', () => {
  assert.equal(STEPS.length, 7)
  assert.equal(CHAPTERS.length, 5)

  const stepIds = STEPS.map(s => s.id)
  assert.equal(new Set(stepIds).size, stepIds.length)

  const nodeIds = new Set(Object.keys(DIAGRAM_NODES))
  assert.equal(nodeIds.size, 11)

  for (const chapter of CHAPTERS) {
    assert.ok(chapter.firstStepIndex >= 0 && chapter.firstStepIndex < STEPS.length)
  }

  for (const step of STEPS) {
    assert.ok(step.title && step.badge && step.question && step.answer)
    assert.ok(step.points.length >= 2)
    assert.ok(step.deepTerms.length >= 2)
    for (const id of step.revealed) {
      assert.ok(nodeIds.has(id), `onbekende node in revealed: ${id}`)
    }
    for (const id of step.focused) {
      if (id !== 'orientationGuide') {
        assert.ok(nodeIds.has(id), `onbekende node in focused: ${id}`)
        assert.ok(step.revealed.includes(id), `focused node ${id} ontbreekt in revealed van ${step.id}`)
      }
    }
  }
})

test('de stapsgewijze opbouw groeit monotoon tot het volledige Focus-schema', () => {
  for (let i = 1; i < STEPS.length; i += 1) {
    const prev = new Set(STEPS[i - 1].revealed)
    const curr = new Set(STEPS[i].revealed)
    for (const id of prev) {
      assert.ok(curr.has(id), `node ${id} verdween bij overgang naar ${STEPS[i].id}`)
    }
    assert.ok(curr.size >= prev.size)
  }

  const finalNodes = new Set(STEPS.at(-1).revealed)
  for (const id of Object.keys(DIAGRAM_NODES)) {
    assert.ok(finalNodes.has(id), `eindoverzicht mist onderdeel ${id}`)
  }
})
