/* API client (fetch wrapper) and response normalisers */
async function api(key,body){
  if(S.demo)return demo(key,body||{});
  const get=['sites','simStart','simStop'].includes(key);
  const r=await fetch(CFG.API+CFG.paths[key],{method:get?'GET':'POST',headers:{...(!get&&{'Content-Type':'application/json'}),...(S.token&&{Authorization:'Bearer '+S.token})},...(!get&&{body:JSON.stringify(body||{})})});
  const raw=await r.text();let j;try{j=JSON.parse(raw)}catch{j=raw}
  if(r.status===401&&key!=='login'){signOut();throw new Error('Session expired. Sign in again.')}
  if(!r.ok){const e=new Error(pick(j,'errorMessage','message','error')||'Request failed ('+r.status+')');e.status=r.status;throw e}
  return j;
}
const scalar=(j,...k)=>{const d=unwrap(j);return typeof d==='object'&&d?num(pick(d,...k,'value','count','total')):num(d)};
const series=j=>{const d=unwrap(j),a=Array.isArray(d)?d:pick(d,'series','buckets','points','items','timeline')||[];
  return a.map(p=>({t:ts(pick(p,'utc','time','timestamp','ts','bucket','hour','date','t')),v:num(pick(p,'avg','average','count','occupancy','value','total','v')),m:num(pick(p,'male','maleCount','Male')),f:num(pick(p,'female','femaleCount','Female'))}))};
