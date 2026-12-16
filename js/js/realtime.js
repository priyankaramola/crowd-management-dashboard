/* Alerts drawer and Socket.IO realtime updates */
function onAlert(p){
  const a=String(pick(p,'action','type','event')||'entry').toLowerCase();
  S.alerts.unshift({n:pick(p,'name','visitorName','personName','user')||'Visitor',a,z:label(pick(p,'zone','zoneName','zoneId'))||'Unknown zone',v:sevOf(String(pick(p,'severity','level')||'low')),t:Date.now()});
  S.alerts.length=Math.min(S.alerts.length,40);S.unread++;const d=$('#bd');if(d)d.classList.remove('hide');if($('#dr'))renderAlerts();
}
function renderAlerts(){const l=$('#al');if(!l)return;
  l.innerHTML=S.alerts.length?S.alerts.map((a,i)=>`<div class="al ${i===0?'new':''}"><div class="d">${new Date(a.t).toLocaleDateString('en-US',{month:'long',day:'2-digit',year:'numeric'})}<b>${hm(a.t)}</b></div>
  <div class="n">${esc(a.n)} ${a.a==='exit'?'Exited':'Entered'}</div><div class="z">${I(ICON.pin)}${esc(a.z)}</div><span class="sv ${a.v}">${a.v}</span><div style="height:18px"></div></div>`).join(''):'<p class="empty">No alerts yet. Entries and exits appear here as they happen.</p>'}
function openDrawer(){
  S.unread=0;$('#bd').classList.add('hide');
  document.body.insertAdjacentHTML('beforeend',`<div class="shade" id="sh"></div><aside class="drawer" id="dr" role="dialog" aria-modal="true" aria-label="Alerts"><div class="dh"><h2>Alerts</h2><button id="dx" aria-label="Close alerts">${I(ICON.x)}</button></div><div id="al" aria-live="polite"></div></aside>`);
  renderAlerts();const close=()=>{$('#sh')?.remove();$('#dr')?.remove();removeEventListener('keydown',esc2);$('#bl')?.focus()};
  const esc2=e=>e.key==='Escape'&&close();addEventListener('keydown',esc2);$('#sh').onclick=close;$('#dx').onclick=close;$('#dx').focus();
}
function onLive(p){const n=pick(p,'occupancy','count','total','liveOccupancy','currentOccupancy');if(n==null)return;S.live=num(n);
  if(!$('#occ')||!isToday())return;setOcc();const c=S.occ;
  if(c){c.data.labels.push(hm(Date.now()));c.data.datasets[0].data.push(S.live);if(c.data.labels.length>500){c.data.labels.shift();c.data.datasets[0].data.shift()}c.update('none')}}
function startRT(){
  if(S.rt)return;S.rt=true;
  if(S.demo){status(true,'Demo (simulated live)');let n=series(demo('occupancy',{})).pop()?.v||150;
    S.t1=setInterval(()=>{n=Math.max(0,n+Math.round(Math.random()*8-4));onLive({occupancy:n})},3000);
    S.t2=setInterval(()=>onAlert({name:['Ahmad','Mathew','Rony'][Math.floor(Math.random()*3)],action:Math.random()>.3?'entry':'exit',zone:Math.random()>.5?'Zone A':'Zone b',severity:['high','medium','low'][Math.floor(Math.random()*3)]}),5000);return}
  const s=S.sock=io(CFG.API,{path:CFG.socketPath,auth:{token:S.token},query:{token:S.token},transports:['websocket','polling']});
  s.on('connect',()=>status(true,'Live'));s.on('disconnect',()=>status(false,'Reconnecting'));s.on('connect_error',()=>status(false,'Offline'));
  CFG.events.alert.forEach(e=>s.on(e,onAlert));CFG.events.live.forEach(e=>s.on(e,onLive));
}
function stopRT(){clearInterval(S.t1);clearInterval(S.t2);S.sock&&S.sock.close();S.sock=null;S.rt=false;S.live=null}
