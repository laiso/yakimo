import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const src = readFileSync(new URL('../plugins/yakimo/workflows/cognitive-writing.js',import.meta.url),'utf8')
const run = new ((async()=>{}).constructor)('args','phase','agent',src.replace(/^export /,''))
const ok = {status:'ok',reason:''}
const prep = {...ok,ticket:'run-abcdefgh',draftHash:'a'.repeat(64),normHash:'b'.repeat(64),version:'c'.repeat(40),total:1,images:0,missing:0}
const reader = {...ok,end:'end',shown:1,flags:1}
const flag = {anchorBlock:1,section:'Example',quote:'Sample',effect:'Lost track.'}
const log = {block:1,mode:'迷う',open:['What?'],closed:[],flags:[flag]}
const item = {block:1,flag:1,concern:'Lost the thread.',action:'move',suggestion:'Move the question earlier?'}
const editor = {...prep,end:'end',shown:1,logs:[log],anchors:['Sample'],summary:'One question remains.',items:[item]}
async function simulate(reports,args='private.md en en') {
  const seen = []
  const result = await run(args,()=>{},async (prompt,{label})=>{
    seen.push({prompt,label})
    return reports.shift()
  })
  return {seen,result}
}
test('reader gets a ticket without path or source, quotes stay literal',async()=>{
  const {seen,result} = await simulate([prep,reader,editor])
  assert.deepEqual(seen.map(s=>s.label),['feed','reader','overall'])
  assert.doesNotMatch(seen[1].prompt,/private.md|Sample/)
  assert.match(seen[1].prompt,/English/)
  assert.equal(result.status,'complete')
  assert.ok(result.review.includes(flag.effect))
})
test('reasoned early stop is distinct',async()=>{
  const {result} = await simulate([{...prep,total:2},{...reader,end:'reader'},{...editor,total:2,end:'reader'}])
  assert.equal(result.status,'stopped')
  assert.match(result.review,/^Stopped at 1\/2/)
})
for (const arg of ['../file.md','a.md;id','a.md fr ja','https://example.org/x.md','/abs.md']) {
  test('reject '+arg,async()=>assert.equal((await simulate([],arg)).seen.length,0))
}
for (const [name,reports] of Object.entries({
  absent:[],malformed:[prep,reader,{...editor,logs:[null]}],anchors:[prep,reader,{...editor,anchors:[]}],badTicket:[{...prep,ticket:';echo'}],badHash:[{...prep,normHash:''}],
  short:[{...prep,total:2},reader],silentStop:[prep,{...reader,end:'reader',flags:0}],
  missing:[prep,reader,{...editor,logs:[]}],order:[prep,reader,{...editor,logs:[{...log,block:2}]}],
  count:[prep,{...reader,flags:2},editor],changed:[prep,reader,{...editor,version:'d'.repeat(40)}],
  unsupported:[prep,reader,{...editor,items:[{...item,flag:2}]}],
  excess:[prep,reader,{...editor,items:Array(4).fill(item)}],
  empty:[prep,reader,{...editor,logs:[{...log,flags:[{...flag,effect:''}]}]}]
})) test(name,async()=>{
  const n=reports.length
  const {result,seen}=await simulate(reports)
  assert.equal(result.status,'blocked')
  assert.equal(seen.length,n||1)
})

test('a later reaction points back to the quoted opening without moving the observation',async()=>{
  const later={...log,block:2}
  const {result}=await simulate([{...prep,total:2},{...reader,shown:2},
    {...editor,total:2,shown:2,logs:[{...log,flags:[]},later],anchors:['Original opening','Later'],items:[{...item,block:2}]}])
  assert.equal(result.status,'complete')
  assert.equal(result.evidence.logs[1].flags[0].anchorBlock,1)
  assert.equal(result.evidence.logs[0].flags.length,0)
  assert.ok(result.review.includes('Original opening'))
  assert.equal(result.review.split(flag.effect).length,3)
})
for (const anchorBlock of [undefined,0,-1,1.1,2,'1']) test('invalid anchor '+anchorBlock,async()=>{
  const {result}=await simulate([prep,reader,{...editor,logs:[{...log,flags:[{...flag,anchorBlock}]}]}])
  assert.equal(result.status,'blocked')
})
test('the editor cannot add an extra flag to an empty read',async()=>{
  const {result}=await simulate([prep,{...reader,flags:0},editor])
  assert.equal(result.status,'blocked')
})
