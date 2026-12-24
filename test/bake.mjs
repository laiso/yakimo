import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { check } from '../tools/check-draft.mjs'

const path = 'baked-demo.js'
const draft = "export const meta = {name:'baked-demo', description:'Inspect'}\nreturn await agent(args)"
test('draft checker parses without executing', () => {
  check(path, draft.replace('return', 'throw Error("executed"); return'))
})
for (const [reason, code] of Object.entries({
  mismatch: draft.replace('demo', 'other'),
  syntax: draft + ')',
  nondeterminism: draft + '\nDate.now()',
  dynamic: draft + '\neval(args)',
  empty: draft.split('\n')[0]
})) test(reason, () => assert.throws(() => check(path, code)))

test('bake requires user invocation and grants no tools', () => {
  const skill = readFileSync(new URL('../plugins/yakimo/skills/bake/SKILL.md', import.meta.url), 'utf8')
  const header = skill.split('---')[1]
  assert.match(header, /^disable-model-invocation: true$/m)
  assert.doesNotMatch(header, /allowed-tools|hooks/)
  assert.doesNotMatch(skill, /!`/)
})

test('literal phase entries can follow metadata', () => {
  check(path, draft.replace('}', ", phases: [{title:'Inspect'}]}"))
})
test('unexpected extension', () => assert.throws(() => check('baked-demo', draft)))
test('path traversal cannot become a slug', () => {
  assert.throws(() => check('baked-..js', draft.replace('baked-demo','baked-.')))
})
