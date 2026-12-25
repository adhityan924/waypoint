import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan,record,evaluate} from './web/runtime.mjs'
const data=JSON.parse(readFileSync('web/benchmark.json'))
const ready={...plan({stage:'new'},data),id:'r1',decision:'approved',stage:'approved',safe:true}
test('uses raw paired trials, rejects a mismatched seed',()=>{
  assert.deepEqual(evaluate(data),{gain:24.29,wins:200,pairs:200,pass:true})
  const bad=structuredClone(data)
  bad.random.games[0][0]=2
  assert.throws(()=>evaluate(bad))
  assert.equal(plan({stage:'new'},{...data,greedy:data.random}).stage,'blocked')
})
test('no write before approval',()=>{
  for(const decision of ['pending','denied'])assert.throws(()=>record([],{...ready,decision}))
  assert.throws(()=>plan({...ready,stage:'review'}))
})
test('ambiguous success reuses the receipt with protection',()=>{
  const first=record([],ready)
  const retry=record(first.ledger,ready)
  assert.equal(first.receipt,retry.receipt)
  assert.equal(retry.ledger.length,1)
  assert.equal(record(first.ledger,{...ready,safe:false}).ledger.length,2)
  assert.equal(record(first.ledger,{...ready,id:'r2'}).ledger.length,2)
})
test('completed writes do not reissue the tool',()=>{
  assert.equal(plan({...ready,stage:'committed',receipt:'REL-001'}).stage,'complete')
  assert.throws(()=>plan({...ready,stage:'complete'}))
})
