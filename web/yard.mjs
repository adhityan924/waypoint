const stops=['Benchmark','Approval','Tool write','Checkpoint']
const sites=[[140,297],[360,180],[580,297],[800,180]]
const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const gradient=(id,a,b)=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
const defs=`<defs>
  ${gradient('roof','#6681b3','#263c65')}
  ${gradient('west','#354d80','#122147')}
  ${gradient('east','#1d2a51','#090e23')}
  ${gradient('beam','#ffbc55a1','#ff862400')}
  <pattern id="grid" width="88" height="46.8" patternUnits="userSpaceOnUse">
  <path d="M0 0L88 46.8M0 46.8L88 0" stroke="#5f87c1" opacity=".3" stroke-width=".7"/><circle cx="44" cy="23.4" r="1.1" fill="#7baaff" opacity=".5"/></pattern>
  <radialGradient id="haze"><stop stop-color="#376ef7" stop-opacity=".34"/><stop offset="1" stop-color="#436df7" stop-opacity="0"/></radialGradient>
  <filter id="blur" x="-80%" y="-100%" width="260%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
</defs>`

function block(x,y,r,h,roof='url(#roof)',edge='#88aaff55'){
  const a=r*.53
  return `<g transform="translate(${x} ${y})" stroke-linejoin="round" stroke="${edge}" stroke-width=".85">
    <path d="M-${r} 0L0 ${a}v-${h}l-${r} -${a}Z" fill="url(#west)"/>
    <path d="M${r} 0L0 ${a}v-${h}l${r} -${a}Z" fill="url(#east)"/>
    <path d="M0 ${-a-h}l${r} ${a}-${r} ${a}-${r}-${a}Z" fill="${roof}"/></g>`
}

function district(){
  let seed=53
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  let view=''
  for(let j=0;j<24;j++)for(let i=-1;i<12;i++){
    const x=i*88+(j%2)*44+8,y=j*23.4-7
    const offset=Math.abs(y-238.5-58.5*Math.cos((x-140)*Math.PI/220))
    if(rand()<.26||offset<98)continue
    const h=7+Math.floor(rand()**2*90),r=11+Math.floor(rand()*26)
    view+=`<g opacity="${y<100?.36:.72}">${block(x,y,r,h,'#21345c','#425986')}
      ${series(Math.floor(h/7),k=>`<path transform="translate(${x} ${y-k*7-4})" d="M-${r-3} 1.6L0 ${r*.53}l${r-3} -${r*.53-1.6}" stroke="${rand()>.85?'#6aa7ff':'#0d162d'}" stroke-dasharray="${Math.floor(rand()*7)+1} 5" stroke-width="2" fill="none"/>`)}
      ${h>45?`<path d="M${x} ${y-h}v-17" stroke="#729ad4"/><circle cx="${x}" cy="${y-h-17}" r="1.6" fill="#ff9369"/>`:''}</g>`
  }
  return view
}

function tower(i){
  const rack=series(4,k=>`<g transform="translate(0 ${-30-14*k})">${block(0,0,39,10)}
    <path d="M-34 -2l28 15M6 13l28-15" stroke="currentColor" stroke-width="3" stroke-dasharray="3 3"/></g>`)
  const gate=`<ellipse rx="46" ry="23" cy="-32" fill="#140f20" stroke="currentColor" stroke-width="3"/>
    <path d="M-37 -30V-100H37V-30Q0 -4 -37 -30" class="cone" fill="url(#beam)" opacity=".55"/>
    <g class="beacon"><path d="M0 -123L38 -100V-57L0 -34L-38 -57V-100Z" fill="#4d270f" stroke="currentColor" stroke-width="5"/>
    <path d="M0 -116L32 -97V-60L0 -41L-32 -60V-97Z" stroke="#ffdc99" fill="#ff9927" stroke-width="2"/>
    <circle r="9" cy="-88" fill="#fff"/><path d="M-17 -65a17 11 0 0 1 34 0Z" fill="#fff"/></g>`
  const tool=series(3,k=>block(0,-32-k*20,44,12,'url(#roof)','currentColor'))+
    '<path d="M-16 -84l16 -9 16 9-16 9Z" fill="currentColor"/>'
  const disk=series(3,k=>`<g transform="translate(0 ${-30-21*k})">
    <path d="M-38 0v-17h76V0a38 18 0 0 1-76 0" fill="url(#west)" stroke="currentColor"/>
    <ellipse rx="38" ry="18" cy="-17" fill="url(#roof)" stroke="currentColor"/>
    <circle cx="-15" cy="7" r="2" fill="currentColor"/></g>`)
  return `<g class="tower" transform="translate(${sites[i].join(' ')})">
    <ellipse rx="110" ry="57" fill="url(#haze)"/>
    <ellipse rx="76" ry="39" filter="url(#blur)" fill="currentColor" opacity=".35"/>
    ${block(0,7,80,13)}${block(0,-8,78,6,'currentColor','currentColor')}
    ${block(0,-15,73,11,'url(#east)','currentColor')}
    <path d="M0 -60l63 34-63 34-63-34Z" fill="none" stroke="currentColor" stroke-dasharray="3 4"/>
    ${[rack,gate,tool,disk][i]}</g>`
}

function rail(i){
  const d='M'+sites[i].join(' ')+'L'+sites[i+1].join(' ')
  return `<g class="rail" fill="none"><path d="${d}" stroke="#091024" stroke-width="25"/>
    <path d="${d}" stroke="currentColor" stroke-width="14" filter="url(#blur)" opacity=".55"/>
    <path d="${d}" stroke="currentColor" stroke-width="16"/><path d="${d}" stroke="#0c1635" stroke-width="12"/>
    <path d="${d}" stroke="currentColor" stroke-width="5"/>
    <path class="pulse" d="${d}" stroke="white" stroke-width="3" stroke-dasharray="24 100"/></g>`
}

export function yard(svg,labels,dialog){
  svg.innerHTML=defs+'<rect width="100%" height="100%" fill="url(#grid)"/>'+district()+
    '<ellipse cx="475" cy="231" rx="470" ry="195" fill="url(#haze)"/>'+
    series(3,rail)+series(4,tower)
  labels.innerHTML=stops.map((s,i)=>`<button style="left:${sites[i][0]/9.4}%;top:${(sites[i][1]+56)/4.5}%"><span>${s}</span><b></b></button>`).join('')
  const buttons=[...labels.children]
  const rails=svg.querySelectorAll('.rail'),towers=svg.querySelectorAll('.tower')
  return (run,count,phase)=>{
    const e=run.evidence
    const info=[e?e.wins+' wins':'Evaluating',run.decision||'Pending',count+' stored',run.receipt||'Unsaved']
    const details=[e?`Coil beat random play on ${e.wins} of ${e.pairs} paired starts. Passing requires 180 wins and a positive mean gain.`:'Waiting for the worker to evaluate Coil.',
      run.decision?'Decision recorded as '+run.decision+'.':'Approve to allow the local tool to write a release. Declining ends this run without a write.',
      `${run.attempts} attempts produced ${count} releases. ${run.safe?'Reusing the same key returns the original receipt.':'A blind retry can record the same release twice.'}`,
      run.receipt?'Saved '+run.receipt+'. Recovery will skip the write.':count?'The register has a receipt, but recovery still starts at the write.':'No receipt has been saved to the workflow yet.']
    buttons.forEach((btn,i)=>{
      const failed=run.stopped||['blocked','declined'].includes(run.stage)
      const alert=(i===phase&&failed)||(i===2&&count>1)
      const active=i===phase&&run.stage!=='complete'
      const state=i>phase?'idle':alert?'warning':active?'active':'done'
      btn.dataset.state=towers[i].dataset.state=state
      if(i)rails[i-1].dataset.state=i<=phase?'done':'idle'
      btn.lastChild.textContent=info[i]
      towers[i].onclick=()=>btn.click()
      btn.onclick=()=>{
        dialog.querySelector('small').textContent='STATION 0'+(i+1)
        dialog.querySelector('h2').textContent=stops[i]
        dialog.querySelector('p').textContent=details[i]
        dialog.showModal()
      }
    })
  }
}
