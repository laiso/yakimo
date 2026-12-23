import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const path = new URL('../plugins/yakimo/workflows/yak-bug-fix.js', import.meta.url)
const source = readFileSync(path, 'utf8').replace(/^export /, '')
const AsyncFunction = (async () => {}).constructor
const run = new AsyncFunction('args', 'phase', 'log', 'agent', source)

const probe = { command: 'pytest -k "billing and rounding"', test: 'test_billing.py', sha: 'a'.repeat(64) }
const steps = ['Investigate', 'Reproduce', 'Diagnose', 'Repair', 'Verify']
const responses = [
  { clean: true, trigger: '61 seconds' },
  { ...probe, exit: 1, failed: 1, passed: 0 },
  { mechanism: 'floor division', alternative: 'input error', plan: 'round up' },
  { changed: true, paths: 'billing.py' },
  { ...probe, exit: 0, failed: 0, passed: 1, scopeOK: true }
]

function scenario(name, index = -1, replacement = null) {
  test(name, async () => {
    const phases = []
    let calls = 0
    const result = run('Round started minutes up', p => phases.push(p), () => {}, async () => {
      const i = calls++
      if (i === index && !replacement) return null
      return { ok: true, evidence: 'test evidence', ...responses[i], ...(i === index ? replacement : {}) }
    })
    if (index < 0) assert.equal((await result).status, 'local_pass_reported_only')
    else await assert.rejects(result)
    assert.equal(calls, index < 0 ? 5 : index + 1)
    assert.deepEqual(phases, steps.slice(0, calls))
  })
}

scenario('quoted filter and matching verification')
steps.forEach((step, i) => scenario('missing result for ' + step, i))
scenario('dirty checkout', 0, { clean: false })
scenario('already green', 1, { exit: 0 })
scenario('no failing tests', 1, { failed: 0 })
scenario('shell operator', 1, { command: 'test; true' })
scenario('command substitution', 1, { command: 'test "$(cmd)"' })
scenario('no plan', 2, { plan: '' })
scenario('no repair', 3, { changed: false })
scenario('changed test', 4, { sha: 'b'.repeat(64) })
scenario('changed test path', 4, { test: 'test_billing.py::case' })
scenario('different command', 4, { command: 'true' })
scenario('no passing tests', 4, { passed: 0 })
scenario('still failing', 4, { failed: 1 })
scenario('unapproved scope', 4, { scopeOK: false })
