import {yard} from './yard.mjs'
import {record} from './runtime.mjs'
const $=id=>document.getElementById(id)
const paint=yard($('city'),$('stations'),$('detail'))
const motion=$('motion')
function pause(paused){
  $('city').classList.toggle('paused',paused)
  motion.setAttribute('aria-label',paused?'Play motion':'Pause motion')
}
pause(matchMedia('(prefers-reduced-motion: reduce)').matches)
motion.onclick=()=>pause(!$('city').classList.contains('paused'))
const put=(key,value)=>sessionStorage.setItem('waypoint.'+key,JSON.stringify(value))
const get=key=>JSON.parse(sessionStorage.getItem('waypoint.'+key))
const save=()=>put('run',run)
const register=()=>get('releases')||[]
let run,worker,busy=false
function log(s){run.events.push(s);save()}
function reset(){
  worker?.terminate()
  busy=false
  run={id:Date.now().toString(36).toUpperCase(),stage:'new',fault:$('fault').value,safe:$('safe').checked,events:[],attempts:0}
  save()
  put('releases',[])
  launch()
}
function stop(reason){
  worker?.terminate()
  busy=false
  run.stopped=true
  log(reason)
  render()
}
function boundary(place){
  if(run.fault!==place||run.interrupted)return false
  run.interrupted=true
  stop('Worker terminated · '+$('fault').selectedOptions[0].text)
  return true
}
function launch(){
  if(busy)return
  busy=true
  run.stopped=false
  log('Worker started from '+run.stage)
  render()
  worker=new Worker('./worker.mjs',{type:'module'})
  worker.onerror=()=>stop('Worker failed to load')
  worker.onmessage=({data})=>{
    busy=false
    if(data.error)return stop('Worker stopped · '+data.error)
    if(data.stage==='write'){
      if(boundary('before'))return
      run.attempts++
      const result=record(register(),run)
      put('releases',result.ledger)
      log((result.reused?'Reused receipt ':'Register accepted ')+result.receipt)
      if(boundary('after'))return
      run.stage='committed'
      run.receipt=result.receipt
      log('Checkpoint saved · '+run.receipt)
      if(boundary('saved'))return
      worker.terminate()
      return launch()
    }
    worker.terminate()
    Object.assign(run,data)
    log(data.stage==='review'?'Gate passed · '+data.evidence.wins+' wins':data.stage==='blocked'?'Gate failed':'Workflow completed')
    render()
  }
  worker.postMessage(run)
}
function render(){
  const rows=register().filter(r=>r.key===run.id)
  const count=rows.length
  const status=run.stopped?'Interrupted':busy?'Running':{new:'Ready',review:'Awaiting approval',blocked:'Blocked',complete:'Complete',declined:'Declined'}[run.stage]||'Recoverable'
  $('badge').textContent=status
  $('badge').className=run.stopped||count>1||['blocked','declined'].includes(run.stage)?'warn':run.stage==='complete'?'ok':''
  $('pairs').textContent=run.evidence?.pairs??'—'
  $('gain').textContent=run.evidence?(run.evidence.gain>0?'+':'')+run.evidence.gain.toFixed(2):'—'
  const deltas=run.evidence?.deltas||[]
  $('results').hidden=!deltas.length
  const scale=48/Math.max(1,...deltas.map(Math.abs))
  $('results').innerHTML=deltas.map((v,i)=>`<path d="M${i*2} 52v-${scale*Math.abs(v)}" stroke="${v<0?'#ff8269':'#65d5ff'}" stroke-width="1.35"/>`).join('')
  $('attempts').textContent=run.attempts
  $('count').textContent=count
  $('count').className=count>1?'warn':''
  const phase=run.stage==='complete'||run.receipt?3:count?2:run.evidence?.pass?1:0
  paint(run,count,phase)
  const review=run.stage==='review'
  const finished=['blocked','complete','declined'].includes(run.stage)
  $('go').disabled=busy
  $('go').textContent=busy?'Running…':finished?'Compare other mode':review?'Approve release':'Resume worker'
  $('deny').hidden=!review
  $('fault').disabled=$('safe').disabled=!review
  $('desc').textContent=busy?'Worker evaluating the next step.':review?'Coil passed the benchmark. Approve one local release to test recovery.':finished?
    (run.stage!=='complete'?'No release authorized.':count>1?'Duplicate release. The first write survived, but the retry created another receipt.':run.attempts>1?'Recovered. Both attempts returned the same receipt.':'One release recorded. The worker reached completion.'):
    run.receipt?'Checkpoint recorded. Resuming skips the tool.':count?'The tool wrote a receipt. Its acknowledgment is missing. What happens on retry?':'No receipt yet. Resume from the last saved step.'
  $('runid').textContent=run.id
  $('events').replaceChildren(...run.events.map((line,i)=>{
    const li=document.createElement('li')
    li.textContent=String(i+1).padStart(2,'0')+'     '+line
    return li
  }).reverse())
  $('receipts').replaceChildren(...rows.map(r=>{
    const line=document.createElement('div')
    line.textContent=r.id+'   /   '+r.model
    return line
  }))
  if(!count)$('receipts').textContent='No releases recorded'
}
$('fault').onchange=$('safe').onchange=()=>{
  if(run.stage!=='review')return
  run.fault=$('fault').value
  run.safe=$('safe').checked
  save()
}
$('go').onclick=()=>{
  if(['complete','declined','blocked'].includes(run.stage)){
    $('safe').checked=!run.safe
    reset()
    return
  }
  if(run.stage==='review'){
    run.decision='approved'
    run.stage='approved'
    log('Approved · '+(run.safe?'stable key':'blind retry'))
  }else{
    run.resumed=true
    log('Recovery requested')
  }
  launch()
}
$('deny').onclick=()=>{run.stage=run.decision='declined';log('Operator declined');render()}
$('reset').onclick=reset
$('guide').onclick=()=>$('help').showModal()
$('close').onclick=()=>$('help').close()
try{
  run=get('run')
  if(!run)reset()
  else{
    $('fault').value=run.fault
    $('safe').checked=run.safe
    render()
  }
}catch{
  $('desc').textContent='This tab needs session storage. Enable it and reload.'
  $('go').disabled=$('reset').disabled=true
}
