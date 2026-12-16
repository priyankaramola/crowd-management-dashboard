/* Chart.js helpers and plugins (LIVE marker, donut centre text) */
const livePlug={id:'live',afterDatasetsDraw(c){if(!c.$live)return;const p=c.getDatasetMeta(0).data.at(-1);if(!p)return;const{top,bottom}=c.chartArea,g=c.ctx;
  g.save();g.strokeStyle='#C62828';g.setLineDash([4,4]);g.beginPath();g.moveTo(p.x,top+20);g.lineTo(p.x,bottom);g.stroke();g.setLineDash([]);
  g.fillStyle='#C62828';g.beginPath();g.roundRect(p.x-16,top,32,18,3);g.fill();g.fillStyle='#fff';g.font='600 9px IBM Plex Sans,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('LIVE',p.x,top+9);g.restore()}};
const centerPlug={id:'ctr',afterDraw(c){const m=c.getDatasetMeta(0).data[0];if(!m)return;const g=c.ctx;g.save();g.textAlign='center';g.fillStyle='#4C575D';g.font='12px IBM Plex Sans,sans-serif';g.fillText('Total Crowd',m.x,m.y-4);
  g.fillStyle='#1F2A2E';g.font='600 16px IBM Plex Sans,sans-serif';g.fillText('100%',m.x,m.y+18);g.restore()}};
const fillOf=c=>ctx=>{const a=ctx.chart.chartArea;if(!a)return c+'22';const g=ctx.chart.ctx.createLinearGradient(0,a.top,0,a.bottom);g.addColorStop(0,c+'55');g.addColorStop(1,c+'08');return g};
function area(el,labels,sets,live){
  const c=new Chart(el,{type:'line',plugins:[livePlug],data:{labels,datasets:sets.map(s=>({label:s.l,data:s.d,borderColor:s.c,backgroundColor:fillOf(s.c),fill:true,tension:.35,pointRadius:0,borderWidth:1.5}))},
    options:{responsive:true,maintainAspectRatio:false,layout:{padding:{top:live?6:0,right:live?22:0}},interaction:{mode:'index',intersect:false},
      plugins:{legend:{display:true,position:'top',align:'end',labels:{usePointStyle:true,pointStyle:'circle',boxWidth:7,boxHeight:7,color:'#6B7780',generateLabels:ch=>ch.data.datasets.map((d,i)=>({text:d.label,fillStyle:d.borderColor,strokeStyle:d.borderColor,lineWidth:0,pointStyle:'circle',hidden:!ch.isDatasetVisible(i),datasetIndex:i}))}}},
      scales:{x:{grid:{color:'#E9ECEE',borderDash:[3,3]},ticks:{maxTicksLimit:10},title:{display:true,text:'Time'}},y:{beginAtZero:true,grid:{color:'#E9ECEE',borderDash:[3,3]},ticks:{precision:0},title:{display:true,text:'Count'}}}}});
  c.$live=!!live;charts.push(c);return c;
}
