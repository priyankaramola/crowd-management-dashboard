/* Crowd Entries table */
let page=1;
const AV=['#5B8F8B','#8C7AA9','#B0825F','#6C8FB5','#A56A7A','#7A9A5E'];
function entriesView(){
  page=1;
  $('#view').innerHTML=`<div class="head"><h1>Overview</h1>${dateBox()}</div><div id="bn"></div><div class="tw"><table><caption class="hide">Visitor entries and exits</caption>
  <thead><tr><th>Name</th><th>Sex</th><th>Entry</th><th>Exit</th><th>Dwell Time</th></tr></thead><tbody id="tb"></tbody></table></div><nav class="pager" id="pg" aria-label="Pagination"></nav>`;
  wireDate(entriesView);loadEntries(1);
}
const pages=(p,n)=>{const s=[...new Set([1,n,p-1,p,p+1].filter(x=>x>=1&&x<=n))].sort((a,b)=>a-b),o=[];s.forEach((x,i)=>{if(i&&x-s[i-1]>1)o.push('…');o.push(x)});return o};
function pager(p,n){$('#pg').innerHTML=`<button data-p="${p-1}" ${p<=1?'disabled':''} aria-label="Previous page">${I(ICON.prev,'style="width:16px;height:16px"')}</button>`+
  pages(p,n).map(x=>x==='…'?'<button class="gap" tabindex="-1" aria-hidden="true">…</button>':`<button data-p="${x}" class="${x===p?'on':''}" ${x===p?'aria-current="page"':''}>${x}</button>`).join('')+
  `<button data-p="${p+1}" ${p>=n?'disabled':''} aria-label="Next page">${I(ICON.next,'style="width:16px;height:16px"')}</button>`;
  $('#pg').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>loadEntries(+b.dataset.p))}
async function loadEntries(p){
  const tb=$('#tb');tb.innerHTML=Array(CFG.pageSize).fill('<tr><td colspan="5"><div class="skel"></div></td></tr>').join('');
  try{const j=await api('entries',CFG.entriesBody(p,rng())),d=unwrap(j);
    const rows=Array.isArray(d)?d:pick(d,'records','entries','items','rows','data')||[];
    const total=num(pick(d,'total','totalCount','count')||pick(j,'total','totalCount','count'));
    const n=total?Math.ceil(total/CFG.pageSize):num(pick(d,'totalPages','pages'))||(rows.length<CFG.pageSize?p:p+1);page=p;
    tb.innerHTML=rows.length?rows.map(r=>{const nm=String(pick(r,'name','visitorName','visitor')||'Unknown visitor'),en=ts(pick(r,'entryTime','entry','entryUtc','entryAt','inTime')),ex=ts(pick(r,'exitTime','exit','exitUtc','exitAt','outTime')),
      dw=pick(r,'dwellTime','dwell','dwellMinutes'),m=dw!=null?toMin(num(dw)):en&&ex?(ex-en)/6e4:null;
      return `<tr><td><span class="who"><span class="pa" style="background:${AV[[...nm].reduce((a,c)=>a+c.charCodeAt(0),0)%AV.length]}">${esc(nm.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase())}</span>${esc(nm)}</span></td>
      <td>${esc(pick(r,'gender','sex')||'--')}</td><td>${tm(en)}</td><td>${ex?tm(ex):'--'}</td><td>${ex&&m!=null||dw!=null?pad(m/60)+':'+pad(m%60):'--'}</td></tr>`}).join(''):'<tr><td colspan="5" class="empty">No entries recorded for this day.</td></tr>';
    pager(p,n);$('#bn').innerHTML=''
  }catch(e){tb.innerHTML='';$('#bn').innerHTML=`<div class="banner" role="alert">Could not load entries: ${esc(e.message)}.</div>`}
}
