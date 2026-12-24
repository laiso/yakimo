import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=readFileSync(new URL('./baked/baked-yak-shaving.js',import.meta.url),'utf8')
const run=new ((async()=>{}).constructor)('args','agent','phase',source.replace(/^export /,''))
const contract={goal:'Run the demo',operation:'sh check.sh',blocker:'missing runtime',scope:'Create /src/tool from verified offline assets',resume:'Run demo'}
const before={outcome:'ran',command:contract.operation,cwd:'/root-dir',runs:1,exitCode:127,output:contract.blocker,signatureSeen:true,inspection:'read',checkFiles:[{path:'/src/check.sh',sha256:'a'.repeat(64)}]}
const plan={outcome:'remedy',cause:'missing',ruledOut:'other',evidence:'observed',remedy:'local',rollback:'manual',withinScope:true,paths:['/src/tool']}
const repair={outcome:'changed',ranOperation:false,changed:[{path:'/src/tool',action:'created',evidence:'added'}]}
const after={...before,exitCode:0,output:'ok',signatureSeen:false,changeConfirmed:true,scopeClean:true,scopeEvidence:'verified',unplannedPaths:[]}
async function sim(i=-1,patch=null,args=JSON.stringify(contract)){
 const seen=[]
 const result=await run(args,async(_,{label})=>{
 const n=seen.push(label)-1
 const normal=[before,plan,repair,after][n]
 return n===i?(patch?{...normal,...patch}:null):normal
 },()=>{})
 return {result,seen}
}
test('returns to goal without invoking it',async()=>{
 const {result,seen}=await sim(-1,null,JSON.stringify(JSON.stringify(contract)))
 assert.deepEqual(seen,['Reproduce','Diagnose','Repair','Recheck'])
 assert.equal(result.status,'recovered')
 assert.equal(result.resume,contract.resume)
 assert.equal(result.goal,contract.goal)
})
test('no detour if clear',async()=>{
 const {result,seen}=await sim(0,after)
 assert.equal(result.status,'already_clear');assert.equal(seen.length,1)
})
for(const args of ['{}','not json',JSON.stringify({...contract,goal:''}),JSON.stringify({...contract,extra:true})])test('invalid contract '+args.length,async()=>{
 const {result,seen}=await sim(-1,null,args);assert.equal(result.status,'blocked');assert.equal(seen.length,0)
})
for(const [i,patch] of [[0,null],[1,null],[2,null],[3,null],[0,{runs:2}],[0,{output:'unrelated'}],[1,{paths:['/src/check.sh']}],[1,{paths:['/src//check.sh']}],[0,{checkFiles:[{path:'check.sh',sha256:'a'.repeat(64)}]}],[0,{checkFiles:[{path:'/src/../src/check.sh',sha256:'a'.repeat(64)}]}],[1,{withinScope:false}],[1,{outcome:'another_prerequisite'}],[1,{rollback:''}],[2,{ranOperation:true}],[2,{changed:[]}],[2,{outcome:'partial'}],[2,{changed:[{path:'/elsewhere'}]}],[3,{command:'fake'}],[3,{cwd:'/other'}],[3,{exitCode:127}],[3,{checkFiles:[]}],[3,{output:contract.blocker}],[3,{scopeClean:false}],[3,{unplannedPaths:['unexpected']}]]){
 test('stop '+i+JSON.stringify(patch),async()=>{
  const {result,seen}=await sim(i,patch)
  assert.equal(result.status,'blocked');assert.equal(seen.length,i+1);assert.ok(result.reason)
 })
}
