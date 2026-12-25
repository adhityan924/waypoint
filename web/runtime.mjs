export function evaluate(data){
  const rows=data.greedy.games,base=data.random.games
  if(!rows.length||base.length!==rows.length||new Set(rows.map(r=>r[0])).size!==rows.length)throw Error('Missing or duplicate trial')
  let delta=0,wins=0
  rows.forEach(([seed,score],i)=>{
    const [key,other]=base[i]
    if(key!==seed||![seed,score,other].every(Number.isSafeInteger)||score<0||other<0)throw Error('Invalid paired evidence')
    delta+=score-other
    if(score>other)wins++
  })
  return {pairs:rows.length,wins,gain:delta/rows.length,pass:rows.length===200&&wins>=180&&delta>0}
}

export function plan(run,data){
  if(run.stage==='new'){
    const evidence=evaluate(data)
    return {stage:evidence.pass?'review':'blocked',evidence}
  }
  if(run.stage==='approved'&&run.evidence?.pass&&run.decision==='approved')return {stage:'write',key:run.id}
  if(run.stage==='committed'&&run.receipt)return {stage:'complete'}
  throw Error('Checkpoint cannot advance')
}

export function record(ledger,run){
  if(run.decision!=='approved'||!run.evidence?.pass||run.stage!=='approved')throw Error('Approval required')
  const match=ledger.find(r=>r.key===run.id)
  if(run.safe&&match)return {ledger,receipt:match.id,reused:true}
  const entry={id:'REL-'+String(ledger.length+1).padStart(3,'0'),key:run.id,model:'Coil / Q5750'}
  return {ledger:[...ledger,entry],receipt:entry.id,reused:false}
}
