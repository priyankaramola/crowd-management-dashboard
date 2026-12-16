/* Configuration: API base URL, endpoint paths and request builders. Adjust here if the backend contract changes. */
const CFG={
  API:'https://hiring-dev.internal.kloudspot.com',
  paths:{login:'/api/auth/login',dwell:'/api/analytics/dwell',footfall:'/api/analytics/footfall',
    occupancy:'/api/analytics/occupancy',demographics:'/api/analytics/demographics',entries:'/api/analytics/entry-exit',sites:'/api/sites',simStart:'/api/sim/start',simStop:'/api/sim/stop'},
  socketPath:'/socket.io',
  events:{alert:['alert'],live:['live_occupancy','live-occupancy','liveOccupancy']},
  pageSize:10,
  loginBody:(email,password)=>({email,password}),
  rangeBody:r=>({fromUtc:r.from,toUtc:r.to,siteId:S.siteId}),
  entriesBody:(page,r)=>({siteId:S.siteId,fromUtc:r.from,toUtc:r.to,pageNumber:page,pageSize:CFG.pageSize})
};
