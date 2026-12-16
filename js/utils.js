/* Shared helpers, icons and app state */
const $=(s,el=document)=>el.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=(o,...k)=>{if(o&&typeof o==='object')for(const x of k)if(o[x]!=null)return o[x]};
const unwrap=j=>pick(j,'data','result','results')??j;
const num=v=>Number(v)||0;
const ts=v=>{if(v==null)return null;const n=Number(v);return isNaN(n)?new Date(v).getTime():(n<1e12?n*1000:n)};
const dayStart=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
const pad=n=>String(Math.floor(n)).padStart(2,'0');
const tm=t=>t?new Date(t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:S.tz||undefined}):'--';
const okTz=z=>{try{new Intl.DateTimeFormat('en',{timeZone:z});return z}catch(e){return null}};
const hm=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:S.tz||undefined});
const toMin=v=>v>1e5?v/6e4:v; // large values are treated as milliseconds, otherwise minutes
const label=v=>typeof v==='object'&&v?pick(v,'name','label','id'):v;
const sevOf=v=>/high|crit|3/i.test(v)?'High':/med|warn|2/i.test(v)?'Medium':'Low';
const I=(d,x='')=>`<svg class="ic" viewBox="0 0 24 24" ${x}>${d}</svg>`;
const ICON={home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',ent:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8l8 8M16 10v6h-6"/>',out:'<path d="M12 3v8M7 6.5a7 7 0 1010 0"/>',
  pin:'<path d="M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',bell:'<path d="M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4"/>',
  cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',prev:'<path d="M15 6l-6 6 6 6"/>',next:'<path d="M9 6l6 6-6 6"/>'};
const PERSON={m:'<svg width="18" height="30" viewBox="0 0 18 30" fill="currentColor"><circle cx="9" cy="4" r="3.5"/><path d="M3 10h12a2 2 0 012 2v8h-3v9h-4v-8h-2v8H4v-9H1v-8a2 2 0 012-2z"/></svg>',f:'<svg width="18" height="30" viewBox="0 0 18 30" fill="currentColor"><circle cx="9" cy="4" r="3.5"/><path d="M6 10h6a2 2 0 012 2l3 10h-4v7H5v-7H1l3-10a2 2 0 012-2z"/></svg>'};
const LOGO=`<span class="logo"><img src="assets/logo-white.png" alt="Kloudspot" width="127" height="40"></span>`;
const S={token:sessionStorage.getItem('cms_token'),demo:sessionStorage.getItem('cms_demo')==='1',alerts:[],unread:0,day:dayStart(),siteId:null};
let charts=[],view=null;
const isToday=()=>S.day===dayStart();
const rng=(off=0)=>{const f=S.day-off*864e5;return{from:f,to:isToday()?Date.now()-off*864e5:f+864e5-1}};
