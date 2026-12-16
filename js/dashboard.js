/* Overview dashboard */
const UP='<svg viewBox="0 0 22 14"><path d="M1 12l6-6 4 4 9-8M15 2h5v5"/></svg>',DN='<svg viewBox="0 0 22 14"><path d="M1 2l6 6 4-4 9 8M15 12h5V7"/></svg>';
const trend=(c,p)=>{if(!p)return'';const d=Math.round(Math.abs(c-p)/p*100),u=c>=p;return`<span class="tr ${u?'up':'dn'}">${u?UP:DN}${d}% ${u?'More':'Less'} than ${isToday()?'yesterday':'the day before'}</span>`};
const dwf=m=>pad(m)+'min '+pad(Math.round((m%1)*60))+'sec';
const setOcc=()=>{$('#occ').textContent=Math.round(S.live).toLocaleString();if(S.occPrev)$('#occd').innerHTML=trend(S.live,S.occPrev)};
function dateBox(){return`<label class="date">${I(ICON.cal)}<span id="dl">${isToday()?'Today':new Date(S.day).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}</span>
  <input type="date" id="dp" max="${new Date().toISOString().slice(0,10)}" value="${new Date(S.day-new Date(S.day).getTimezoneOffset()*6e4).toISOString().slice(0,10)}" aria-label="Choose date"></label>`}
function wireDate(fn){const d=$('#dp');d.onclick=()=>d.showPicker?.();d.onchange=()=>{if(!d.value)return;const[y,m,dd]=d.value.split('-').map(Number);S.day=new Date(y,m-1,dd).getTime();S.live=null;fn()}}
function dashView(){
  $('#view').innerHTML=`<div class="head"><h1>Overview</h1>${dateBox()}</div><div id="bn"></div><h2 style="margin-top:0">Occupancy</h2>
  <div class="row3"><div class="card two"><div class="m"><h3>Live Occupancy</h3><div class="big" id="occ" aria-live="polite">—</div><div id="occd"></div></div>
  <div class="m"><h3>${isToday()?"Today's Footfall":'Footfall'}</h3><div class="big" id="ff">—</div><div id="ffd"></div></div></div>
  <div class="card"><h3>Avg Dwell Time</h3><div class="big" id="dw">—</div><div id="dwd"></div></div></div>
  <div class="card" style="margin-top:16px"><h3>Overall Occupancy</h3><div class="chart"><canvas id="c1" role="img" aria-label="Overall occupancy over time"></canvas></div></div>
  <h2>Demographics</h2><div class="row2"><div class="card"><h3>Chart of Demographics</h3><div class="chart donut"><canvas id="c3" role="img" aria-label="Gender split"></canvas></div><ul class="dleg" id="dg"></ul></div>
  <div class="card"><h3>Demographics Analysis</h3><div class="chart"><canvas id="c2" role="img" aria-label="Male and female visitors over time"></canvas></div></div></div>`;
  wireDate(dashView);load();
}
async function load(){
  if(siteMissing())return;
  const t=CFG.rangeBody(rng()),y=CFG.rangeBody(rng(1));
  const [ff,ffy,dw,dwy,oc,ocy,dm]=await Promise.allSettled([api('footfall',t),api('footfall',y),api('dwell',t),api('dwell',y),api('occupancy',t),api('occupancy',y),api('demographics',t)]);
  if(!$('#ff'))return;
  const bad=[ff,dw,oc,dm].find(x=>x.status==='rejected');
  if(bad)$('#bn').innerHTML=`<div class="banner" role="alert">Some data could not be loaded: ${esc(bad.reason.message)}. Reload to try again.</div>`;
  const K=['footfall','count','total'],D=['avgDwellMinutes','averageDwell','avgDwell','dwell'],ok=x=>x.status==='fulfilled';
  if(ok(ff)){const c=scalar(ff.value,...K);$('#ff').textContent=c.toLocaleString();if(ok(ffy))$('#ffd').innerHTML=trend(c,scalar(ffy.value,...K))}
  if(ok(dw)){const c=toMin(scalar(dw.value,...D));$('#dw').textContent=dwf(c);if(ok(dwy))$('#dwd').innerHTML=trend(c,toMin(scalar(dwy.value,...D)))}
  if(ok(oc)){const s=series(oc.value);S.occPrev=ok(ocy)?series(ocy.value).at(-1)?.v:0;
    S.occ=area($('#c1'),s.map(p=>hm(p.t)),[{l:'Occupancy',d:s.map(p=>p.v),c:'#00978E'}],isToday());
    if(S.live==null&&s.length)S.live=s.at(-1).v;if(S.live!=null)setOcc()}
  else if(S.live!=null)setOcc();
  if(ok(dm)){const s=series(dm.value),d=unwrap(dm.value);
    area($('#c2'),s.map(p=>hm(p.t)),[{l:'Male',d:s.map(p=>p.m),c:'#7FB3B0'},{l:'Female',d:s.map(p=>p.f),c:'#B2DEDA'}]);
    const m=num(pick(d,'male','maleCount')??s.reduce((a,p)=>a+p.m,0)),f=num(pick(d,'female','femaleCount')??s.reduce((a,p)=>a+p.f,0)),tot=m+f||1;
    const pm=Math.round(m/tot*100),pf=m+f?100-pm:0;
    charts.push(new Chart($('#c3'),{type:'doughnut',plugins:[centerPlug],data:{labels:['Male','Female'],datasets:[{data:[m,f],backgroundColor:['#7FB3B0','#B7E0DC'],borderWidth:0,borderRadius:10,spacing:3}]},
      options:{responsive:true,maintainAspectRatio:false,cutout:'70%',plugins:{legend:{display:false}}}}));
    $('#dg').innerHTML=`<li><span class="pi" style="color:#7FB3B0">${PERSON.m}</span><b>${pm}%</b> Males</li><li><span class="pi" style="color:#B7E0DC">${PERSON.f}</span><b>${pf}%</b> Females</li>`;
  }
}
