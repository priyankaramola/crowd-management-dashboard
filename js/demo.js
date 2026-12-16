/* Demo data used only by the "Explore with demo data" button */
function demo(k,b){
  const now=Date.now(),d0=b.fromUtc?new Date(b.fromUtc).setHours(0,0,0,0):dayStart(),end=b.toUtc||now,h=t=>new Date(t).getHours()+new Date(t).getMinutes()/60,curve=t=>Math.max(40,Math.round(60+150*Math.exp(-((h(t)-14)**2)/22)));
  const prev=b.fromUtc&&b.fromUtc<dayStart()&&end<dayStart()+1,f=prev?.9:1;
  if(k==='login')return{token:'demo'};
  if(k==='sites')return[{siteId:'SITE-DEMO-001',name:'Avenue Mall',zones:[]}];
  if(k==='simStart'||k==='simStop')return{message:'ok'};
  if(k==='footfall')return{count:Math.round(2436*f*Math.min(1,(end-d0)/54e6+.2))};
  if(k==='dwell')return{avgDwellMinutes:8.5*(prev?1.06:1)};
  if(k==='occupancy'||k==='demographics'){const o=[];for(let t=d0+288e5;t<=Math.min(end,d0+864e5);t+=9e5){const c=Math.round(curve(t)*f);o.push({time:t,count:c,male:Math.round(c*.58),female:Math.round(c*.42)})}return{data:o}}
  const P=[['Alice Johnson','Female'],['Brian Smith','Male'],['Catherine Lee','Female'],['David Brown','Male'],['Eva White','Female'],['Frank Green','Male'],['Grace Taylor','Female'],['Henry Wilson','Male'],['Isabella Martinez','Female'],['Jack Thompson','Male']],rows=[];
  for(let i=(b.pageNumber-1)*b.pageSize;i<Math.min(48,b.pageNumber*b.pageSize);i++){const en=d0+(11*60+5-i*7)*6e4,out=i<3?null:en+(10+(i%3)*10)*6e4;rows.push({personName:P[i%10][0],gender:P[i%10][1].toLowerCase(),entryUtc:en,exitUtc:out,dwellMinutes:out?(out-en)/6e4:null})}
  return{records:rows,totalRecords:48,totalPages:5,pageNumber:b.pageNumber,pageSize:b.pageSize};
}
