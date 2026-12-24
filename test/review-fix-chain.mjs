import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'

const path = new URL('../plugins/yakimo/workflows/review-fix-chain.js', import.meta.url)
const source = readFileSync(path,'utf8').replace(/^export /,'')
const run = new ((async()=>{}).constructor)('args','phase','agent',source)
const scope = {files:['billing.js','billing.test.js'], tests:['billing.test.js']}
const clean = {
  reviewed:true, inspected:scope.files, evidence:'Read the partial minute branch', blocker:'',
  findings:[], changed:[], command:'node --test billing.test.js',
  passed:2, failed:0, skipped:0, exitCode:0, output:'# pass 2\n# fail 0\n# skipped 0'
}
const bug = {
  priority:1,file:'billing.js',symbol:'minutes',defect:'rounds-down',
  observation:'Unique marker: 61 cost 1',fix:'Round up'
}
const fixed = {...clean,findings:[bug],changed:['billing.js']}
async function simulate(reports, config = scope) {
  const prompts = [], labels = []
  const result = await run(JSON.stringify(config),()=>{},async (prompt,options)=>{
    prompts.push(prompt)
    labels.push(options.label)
    const report = reports.shift()
    if (report instanceof Error) throw report
    return report
  })
  assert.equal(result.rounds ?? 0,prompts.length)
  return {result,prompts,labels}
}
test('fresh reviewer sees the same request without previous findings',async()=>{
  const {result,prompts,labels}=await simulate([fixed,clean])
  assert.equal(result.status,'converged')
  assert.deepEqual(labels,['Review 1','Review 2'])
  assert.equal(prompts[0],prompts[1])
  assert.ok(!prompts[1].includes('Unique marker'))
  assert.equal(result.history[0].report.findings[0].fix,bug.fix)
})
test('minor findings deferred at P1, repaired at P2',async()=>{
  const findings=[{...bug,priority:2,fix:''}]
  assert.equal((await simulate([{...clean,findings}])).result.status,'converged')
  const {result}=await simulate([{...fixed,findings:[{...bug,priority:2}]},clean],{...scope,threshold:2})
  assert.equal(result.status,'converged')
  assert.equal(result.rounds,2)
})
test('repetition stops even alongside new work',async()=>{
  const second={...fixed,findings:[{...bug,symbol:'Minutes()',observation:'Reworded'},{...bug,defect:'other'}]}
  const {result}=await simulate([fixed,second,clean])
  assert.equal(result.status,'repeated')
  assert.equal(result.rounds,2)
})
for(const n of [1,5]) test('unreviewed final edit stops at '+n,async()=>{
  const reports=Array.from({length:n},(_,i)=>({...fixed,findings:[{...bug,defect:'issue-'+i}]}))
  const {result}=await simulate(reports,n===5?scope:{...scope,maxRounds:n})
  assert.equal(result.status,'limit')
  assert.equal(result.rounds,n)
})
for(const [key,report] of Object.entries({
  skipped:null, thrown:new Error('cancelled'), empty:{}, unreviewed:{...clean,reviewed:false},
  partial:{...clean,inspected:['billing.js']}, unexplained:{...clean,evidence:' '},
  denied:{...clean,blocker:'No permission'}, missing:{...clean,findings:null},
  changed:{...clean,changed:['billing.js']}, outside:{...fixed,changed:['secret']},
  unclassified:{...fixed,findings:[{...bug,priority:4}]}, unfixed:{...fixed,changed:[]},
  deferredEdit:{...fixed,findings:[{...bug,priority:3}]}, mismatch:{...clean,command:'true'},
  failed:{...clean,exitCode:1}, zero:{...clean,passed:0}, incomplete:{...clean,skipped:1},
  contradiction:{...clean,output:clean.output+'\n# fail 1'}, blank:{...clean,output:''}
})) test('stop on '+key,async()=>{
  const {result}=await simulate([report,clean])
  assert.equal(result.status,'blocked')
  assert.equal(result.rounds,1)
})
for(const patch of [{maxRounds:6},{threshold:0},{tests:[]},{extra:1},{files:['../file.js']},
  {tests:['bad.js']},{files:['a;whoami.js'],tests:['a;whoami.js']},
  {files:['.git/config','billing.test.js']},{files:['--eval.js'],tests:['--eval.js']}
]) test('reject '+JSON.stringify(patch),async()=>{
  assert.equal((await simulate([clean],{...scope,...patch})).result.status,'invalid')
})
