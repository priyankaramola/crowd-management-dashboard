/* Authentication, routing, login view and app shell */
function signOut(){stopRT();charts.forEach(c=>c.destroy());charts=[];S.token=null;S.demo=false;S.alerts=[];S.unread=0;sessionStorage.clear();$('#app').innerHTML='';location.hash='#/login';route()}
function route(){
  const r=(location.hash||'').replace('#/','')||'dashboard';
  if(!S.token&&!S.demo){if(r!=='login')return void(location.hash='#/login');return loginView()}
  if(r==='login')return void(location.hash='#/dashboard');
  if(!$('#view')){shell();return void loadSites().then(route)}
  charts.forEach(c=>c.destroy());charts=[];
  document.querySelectorAll('.ni[href]').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#/'+r));
  $('#app').classList.remove('open');
  startRT();r==='entries'?entriesView():dashView();
}
addEventListener('hashchange',route);
function loginView(){
  $('#app').innerHTML=`<div class="login"><h1>Welcome to the<br>Crowd Management System</h1>
  <form class="lcard" id="lf" novalidate><div class="lhead" role="img" aria-label="Kloudspot"></div><div class="lbody">
  <label class="fl"><span>Log In *</span><input id="em" autocomplete="username"></label>
  <label class="fl"><span>Password *</span><input id="pw" type="password" autocomplete="current-password"><button type="button" id="tg" aria-label="Show password" aria-pressed="false">${I(ICON.eye)}</button></label>
  <p class="err" id="err" role="alert"></p><button class="btn" id="go">Login</button><button class="lnk" type="button" id="dm">Explore with demo data</button></div></form></div>`;
  $('#tg').onclick=e=>{const p=$('#pw'),h=p.type==='password';p.type=h?'text':'password';e.currentTarget.setAttribute('aria-pressed',h)};
  $('#dm').onclick=()=>{S.demo=true;S.token='demo';sessionStorage.setItem('cms_demo','1');location.hash='#/dashboard';route()};
  $('#lf').onsubmit=async e=>{e.preventDefault();const em=$('#em').value.trim(),pw=$('#pw').value,err=$('#err');err.textContent='';
    if(!em||!pw){err.textContent='Enter your login and password.';return}
    $('#go').disabled=true;$('#go').textContent='Signing in…';
    try{const j=await api('login',CFG.loginBody(em,pw));const t=pick(unwrap(j),'token','accessToken','access_token','jwt')||pick(j,'token','accessToken','access_token','jwt')||(typeof j==='string'&&j.length>20?j.replace(/^"|"$/g,''):null);
      if(!t)throw new Error('Sign-in worked but no token was returned.');
      S.token=t;sessionStorage.setItem('cms_token',t);location.hash='#/dashboard';route()}
    catch(x){err.textContent=x.status>=400&&x.status<500?'Login or password is incorrect.':x instanceof TypeError?'Cannot reach the server. Check your connection, or explore with demo data.':x.message;
      $('#go').disabled=false;$('#go').textContent='Login'}};
}
function shell(){
  $('#app').innerHTML=`<div class="app"><aside class="side" aria-label="Main"><div class="top">${LOGO}<button id="mn" aria-label="Toggle menu">${I(ICON.menu)}</button></div>
  <a class="ni" href="#/dashboard">${I(ICON.home)}<span class="lt">Overview</span></a><a class="ni" href="#/entries">${I(ICON.ent)}<span class="lt">Crowd Entries</span></a>
  <div class="sp"></div><button class="ni" id="so">${I(ICON.out)}<span class="lt">Logout</span></button></aside>
  <div class="main"><header class="bar"><button class="mm" id="mm" aria-label="Open menu">${I(ICON.menu)}</button><h2 class="ttl" style="margin:0">Crowd Solutions</h2>
  <label class="sel">${I(ICON.pin,'style="width:16px;height:16px"')}<select id="site" aria-label="Site"><option>Loading…</option></select></label><span class="sp2"></span>
  <button class="btn sm" id="sim" data-on="0" style="width:auto">Start simulation</button><span class="pill" id="st"><i></i><span>Connecting</span></span>
  <div class="lang" role="group" aria-label="Language"><button class="on" data-l="ltr">En</button><button data-l="rtl" lang="ar">ع</button></div>
  <button class="bell" id="bl" aria-label="Open alerts">${I(ICON.bell)}<b class="hide" id="bd"></b></button><div class="av" aria-hidden="true">U</div></header>
  <main class="page" id="view"></main></div></div>`;
  $('#so').onclick=signOut;
  $('#mn').onclick=()=>innerWidth<900?$('#app').classList.toggle('open'):$('.app').parentElement.classList.toggle('col');
  $('#mm').onclick=e=>{e.stopPropagation();$('#app').classList.toggle('open')};
  $('#bl').onclick=openDrawer;
  $('#sim').onclick=async e=>{const b=e.currentTarget,on=b.dataset.on==='1';b.disabled=true;
    try{await api(on?'simStop':'simStart')}catch(x){if(x.status!==409){const n=$('#bn');if(n)n.innerHTML=`<div class="banner" role="alert">Could not ${on?'stop':'start'} the simulation: ${esc(x.message)}.</div>`;b.disabled=false;return}}
    b.dataset.on=on?'0':'1';b.textContent=on?'Start simulation':'Stop simulation';b.disabled=false};
  document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{document.documentElement.dir=b.dataset.l;document.querySelectorAll('.lang button').forEach(x=>x.classList.toggle('on',x===b))});
  $('.main').addEventListener('click',()=>$('#app').classList.remove('open'));
}
/* Load the site list and pick a default site. Accepts a plain array or a wrapped list, and ids named siteId / id / _id. */
async function loadSites(){
  try{
    const a=unwrap(await api('sites')),list=Array.isArray(a)?a:pick(a,'sites','items','records','data')||[];
    const l=list.map(x=>({id:pick(x,'siteId','id','_id'),name:pick(x,'name','siteName','title'),tz:okTz(pick(x,'timezone','tz'))})).filter(x=>x.id!=null);
    if(!l.length)throw new Error('the site list came back empty');
    const sel=$('#site');sel.innerHTML=l.map(x=>`<option value="${esc(x.id)}">${esc(x.name||x.id)}</option>`).join('');
    S.siteId=l.some(x=>x.id===S.siteId)?S.siteId:l[0].id;sel.value=S.siteId;S.siteError=null;S.tz=(l.find(x=>x.id===S.siteId)||{}).tz||null;
    sel.onchange=()=>{S.siteId=sel.value;S.tz=(l.find(x=>x.id===S.siteId)||{}).tz||null;route()};
  }catch(e){S.siteError=e.message;const sel=$('#site');if(sel)sel.innerHTML='<option>No site</option>'}
}
/* Analytics calls need a valid siteId; show a clear message instead of sending a bad request. */
function siteMissing(){
  if(S.siteId)return false;const b=$('#bn');
  if(b)b.innerHTML=`<div class="banner" role="alert">Could not load the site list${S.siteError?' ('+esc(S.siteError)+')':''}, so no data can be shown. Reload to try again.</div>`;
  return true;
}
const status=(on,t)=>{const p=$('#st');if(!p)return;p.classList.toggle('on',on);p.lastElementChild.textContent=t};
