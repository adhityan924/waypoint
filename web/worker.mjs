import {plan} from './runtime.mjs'

self.onmessage=async ({data})=>{
  try{
    const trials=data.stage==='new'?await (await fetch('./benchmark.json')).json():null
    const result=plan(data,trials)
    if(trials)result.evidence.deltas=trials.greedy.games.map((g,i)=>g[1]-trials.random.games[i][1])
    self.postMessage(result)
  }catch(error){self.postMessage({error:error.message})}
}
