(()=>{
'use strict';
const P=window.tripPaths, root=document.getElementById('planner');
const home='锦绣海湾城十期',gt='珠海官塘',sd='深大站',ba='宝安中心站',fut='财富大厦',ly='鲤鱼门站',cg='车公庙 B 口客运停靠点',a1='会展中心 A1 口',hub='海湾城公交枢纽站',sd3='深大 A3 口上车点';
const points={[home]:'113.551565,22.419977',[gt]:'113.552991,22.377741',[hub]:'113.549737,22.418778',[sd]:'113.944173,22.538667',[sd3]:'113.944173,22.538667',[ba]:'113.887233,22.554575',[cg]:'114.02509,22.536349',[fut]:'114.063874,22.533317',[ly]:'113.903079,22.532005',[a1]:'114.062698,22.535180'};
const entries={sat:[405,430,460,495,515,540,610,630,650,665,680,710,730,750,780,800,820,835,850,865,880],sun:[405,425,460,495,515,540,565,580,590,605,620,650,680,710,730,750,780,800,820,835,850,865,880]};
const backs={sat:[1185,1190,1200,1210,1220,1230,1240,1250,1260,1270,1280,1285,1300,1310],sun:[1185,1190,1200,1210,1220,1230,1240,1250,1260,1270,1280,1290,1300,1310]};
const state={dest:'f',day:'sat',dir:'out',out:{local:'bike',cross:'coach',city:'metro'},ret:{local:'bike',cross:'coach',city:'metro'},quote:{},expanded:{out:new Set(),ret:new Set()}};
const $=id=>document.getElementById(id),fmt=x=>String(Math.round(x*10)/10);
const money=([a,b])=>a===b?'¥'+fmt(a):'¥'+fmt(a)+'–'+fmt(b);
const km=([a,b])=>fmt(a/1000)+'–'+fmt(b/1000)+' 公里';
const clock=m=>(m>=1440?'次日 ':'')+String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const fromInput=id=>{const v=$(id).value;if(!v)return null;const [h,m]=v.split(':').map(Number);return h*60+m};
const opts={local:{bike:'电动车',taxi:'打车',bus:'66 路公交'},cross:{coach:'卓越巴士',taxi:'跨城打车'},city:{metro:'地铁 1 号线',taxi:'打车'}};
function stage(id,from,to,mode,path,duration,cost,walk,note,group){return {id,from,to,mode,path,duration,cost,walk,note,group}}
function taxi(id,from,to,path,dur,range,note,group,direction){
 const qid=[direction,group,group==='local'?'home':state.dest].join('-'),value=state.quote[qid];
 const leg=stage(id,from,to,'打车',path,dur,value!=null?[value,value]:range,[40,120],note,group);
 leg.qid=qid;leg.budget=range;return leg;
}
function homeLegs(dir){
 const out=dir==='out',mode=state[dir].local,from=out?home:gt,to=out?gt:home;
 if(mode==='taxi')return [taxi('local',from,to,out?'tcar':'rtcar',[18,25],[15,25],'约 7 公里，预留叫车和找上车点的时间。','local',dir)];
 if(mode==='bus')return [stage('startwalk',home,hub,'步行','hwalk',[7,10],[0,0],[500,500],'先走到公交枢纽。'),stage('local',hub,gt,'66 路公交','bus66',[65,80],[1,1],[200,400],'往清华科技园方向，在官塘下车。含等车和步行到巴士签到点的预留，首班或临时调整请点高德核对。','local')];
 return [stage('local',from,to,'电动车',out?'bike':'rbike',out?[31,40]:[30,35],[0,0],[100,300],out?'骑行约 6.4 公里、26 分钟。停车后保存定位，确认夜间可取车。':'走到停车处取车，骑约 6.5 公里回十期。','local')];
}
function cityLegs(dir){
 const out=dir==='out',f=state.dest==='f',start=out?(f?sd:ba):(f?fut:ly),end=out?(f?fut:ly):(f?cg:sd3);
 if(state[dir].city==='taxi'){
 const fare=f?(out?46:18):(out?18:25),mins=f?(out?21:8):(out?10:14);
 return [taxi('city',start,end,(f?'f':'l')+(out?'':'r')+'car',[mins+4,mins+13],[fare,fare],'高德参考打车费，含候车预留。可填实际报价覆盖预算。','city',dir)];
 }
 const foot=stage('foot',out?a1:fut,out?fut:a1,'步行',out?'flast':'fwalk',[5,6],[0,0],[370,370],'会展中心 A1 口与福华三路 88 号之间约 370 米。');
 const rail=stage('city',f&&!out?a1:start,f&&out?a1:end,'地铁 1 号线',f?(out?'fw':'fr'):(out?'lrail':'lrrail'),f?(out?[28,34]:[16,19]):(out?[13,20]:[13,25]),f?(out?[4,4]:[2,2]):(out?[2,2]:[3,3]),f?(out?[100,150]:[150,230]):(out?[250,400]:[80,180]),f?(out?'从深大乘 1 号线往罗湖，到会展中心 A1 口。':'从会展中心乘 1 号线往机场东，车公庙 B 口出站，前往招商银行大厦②。'):(out?'往罗湖方向，经新安、前海湾，第三站鲤鱼门下。':'往罗湖方向，经大新、桃园，到深大 A3 口出站右转，按车票定位。'),'city',dir);
 return f?(out?[rail,foot]:[foot,rail]):[rail];
}
function crossing(dir){
 const f=state.dest==='f',out=dir==='out',from=out?gt:(f?cg:sd3),to=out?(f?sd:ba):gt;
 if(state[dir].cross==='taxi'){
 const mins=out?(f?60:62):(f?58:65);
 return taxi('cross',from,to,out?(f?'crossf':'ol'):(f?'backf':'rl'),[mins+5,mins+25],null,'跨城车辆按道路参考线路行驶；请填入高德整段含通行费报价。','cross',dir);
 }
 return stage('cross',from,to,'卓越巴士',out?(f?'of':'ol'):(f?'rf':'rl'),out?(f?[80,105]:[62,82]):(f?[85,105]:[65,85]),[16.8,16.8],[50,100],out?'官塘公交站往金鼎方向、轻轨桥底签到。购票选「珠海市区－深圳市区」。':'选择到珠海官塘的班次，车票定位为准。', 'cross');
}
function plan(dir){
 const start=fromInput(dir==='out'?'outtime':'rettime'),out=dir==='out',middle=crossing(dir);
 const before=out?homeLegs(dir):cityLegs(dir),after=out?cityLegs(dir):homeLegs(dir);
 const legs=[...before,middle,...after];let lo=start,hi=start,error=start==null?'请选择出发时间。':'',unknown=false;
 for(const leg of legs){
  if(!leg.cost)unknown=true;
  if(error)continue;
  if(leg.mode==='卓越巴士'){
   const slots=out?entries[state.day]:backs[state.day].map(t=>t+(state.dest==='l'?20:0));
   const bus=slots.find(t=>t>=hi+10);
   if(bus==null){error='这个出发时间赶不上已核实的'+(out?'去程':'返程')+'班次。请提前出发，或在跨城段改选打车。';continue}
   leg.bus=bus;leg.wait=[bus-hi,bus-lo];hi=lo=bus;
  }
  lo+=leg.duration[0];hi+=leg.duration[1];
 }
 const sum=prop=>legs.reduce((a,l)=>[a[0]+(l[prop]?.[0]||0),a[1]+(l[prop]?.[1]||0)],[0,0]);
 return {legs,start,lo,hi,error,unknown,cost:sum('cost'),walk:sum('walk')};
}
function nav(leg){
 const mode={'步行':'walk','电动车':'ride','地铁 1 号线':'bus','66 路公交':'bus','打车':'car','卓越巴士':'car'}[leg.mode];
 return 'https://uri.amap.com/navigation?'+new URLSearchParams({from:points[leg.from]+','+leg.from,to:points[leg.to]+','+leg.to,mode,city:leg.mode==='66 路公交'?'中山':'深圳',coordinate:'gaode',callnative:1});
}
function map(leg){
 const path=P[leg.path],toY=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI;
 const pts=path.map(([x,y])=>[294+(x-113.552991)*1358.8,516.5-(toY(y)-toY(22.377741))*1358.8]);
 const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 const width=Math.max(w*1.23,h*2.45,0.75),height=width/2.1;
 const vx=x+w/2-width/2,vy=y+h/2-height/2,stroke=width/165;
 const color=leg.group==='cross'?'#ab572a':'#22624a',dots=[pts[0],pts.at(-1)].map(([px,py],i)=>'<circle cx="'+px+'" cy="'+py+'" r="'+stroke*2.4+'" fill="'+(i?color:'white')+'" stroke="'+color+'" stroke-width="'+stroke+'"/>').join('');
 const bg=window.tripBase||'planner-base.jpg';return '<svg class="mini" role="img" aria-label="'+leg.from+'至'+leg.to+'路径示意" viewBox="'+[vx,vy,width,height].join(' ')+'"><image x="0" y="0" width="1300" height="700" opacity=".63" href="'+bg+'"/><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" stroke="white" stroke-width="'+stroke*2.8+'" fill="none"/><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" stroke="'+color+'" stroke-width="'+stroke*1.5+'" fill="none"/>'+dots+'</svg>';
}
function legHTML(leg,dir){
 const cost=leg.cost?money(leg.cost):'待填报价',ma=leg.mode==='卓越巴士'?'看跨城道路参考':leg.mode==='电动车'?'打开高德骑行路线':'打开高德本段路线';
 let controls='';
 if(leg.group){
 const items=Object.entries(opts[leg.group]).filter(([k])=>!(leg.group==='local'&&dir==='ret'&&(k==='bus'||(k==='bike'&&state.out.local!=='bike'))));
 controls='<div class="modebar"><label>本段方式 <select data-group="'+leg.group+'">'+items.map(([k,v])=>'<option value="'+k+'" '+(state[dir][leg.group]===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 if(leg.qid)controls+=' <label>报价 ¥<input type="number" min="0" step="0.1" inputmode="decimal" data-quote="'+leg.qid+'" aria-label="本段打车报价" placeholder="'+(leg.budget?'可选':'含通行费')+'" value="'+(state.quote[leg.qid]??'')+'"></label>';
 controls+='</div>';
 }
 const walk=leg.walk[0]===leg.walk[1]?leg.walk[0]:leg.walk.join('–');
 const title=leg.from+' → '+leg.to;
 return '<article class="stage" style="--accent:'+(leg.group==='cross'?'#ae6139':'#29654f')+'"><details data-id="'+leg.id+'" '+(state.expanded[dir].has(leg.id)?'open':'')+'><summary><i></i><span><b>'+title+'</b><small>'+(leg.bus?clock(leg.bus)+' 上车 · ':'')+leg.mode+' · '+leg.duration.join('–')+' 分钟 · '+cost+'</small></span><em>线路⌄</em></summary><div class="bodyLeg"><p>'+leg.note+'</p>'+(leg.bus?'<p><b>'+clock(leg.bus-10)+' 前签到</b> · 按上段预计抵达时间，留有 '+leg.wait.join('–')+' 分钟候车（含签到）。</p>':'')+'<p>本段步行约 '+walk+' 米</p><div class="mapSlot"></div><small>路线示意 · © 高德地图 GS(2025)5996号</small><p><a target="_blank" rel="noreferrer" href="'+nav(leg)+'">'+ma+' ↗</a></p></div></details>'+controls+'</article>';
}
function update(keepRows=false){
 const out=plan('out'),ret=plan('ret'),sel=state.dir==='out'?out:ret,name=state.dest==='f'?fut:ly;
 const clash=!out.error&&ret.start!=null&&out.hi>ret.start,valid=!out.error&&!ret.error&&!clash;
 const sum=(a,b)=>[a[0]+b[0],a[1]+b[1]];
 const budget=p=>p.unknown?money(p.cost)+'＋待填车费':money(p.cost);
 const eta=p=>p.error?'—':clock(p.lo)+'–'+clock(p.hi);
 $('total').textContent=valid?budget({unknown:out.unknown||ret.unknown,cost:sum(out.cost,ret.cost)}):'暂未接通';
 $('chip').textContent=state.day==='sat'?'12 月 5 日 · 周六':'12 月 6 日 · 周日';
 $('combinedWalk').textContent=valid?'往返步行约 '+km(sum(out.walk,ret.walk)):'请调整下方路线或出发时间';
 $('arrive').textContent=eta(out);$('athome').textContent=clash?'—':eta(ret);
 $('warning').textContent=out.error||ret.error||(clash?'返程出发早于预计抵达目的地，请把返程调晚。':ret.hi>=1440?'这条返程可能次日到家。':state.out.local==='bike'&&state.ret.local!=='bike'?'返程改为打车，电动车会留在官塘。':'');
 $('legHeading').textContent=state.dir==='out'?home+' → '+name:name+' → '+home;
 $('legStats').textContent=sel.error||('单程 '+budget(sel)+' · 步行约 '+km(sel.walk)+' · 含候车约 '+(sel.lo-sel.start)+'–'+(sel.hi-sel.start)+' 分钟');
 $('staticCard').href=(window.tripSite||'')+'card-'+state.dest+'-'+state.day+'.png';
 if(keepRows===true){
  for(const [i,row] of [...$('rows').children].entries()){
   const leg=sel.legs[i],small=row.querySelector('summary small');
   small.textContent=(leg.bus?clock(leg.bus)+' 上车 · ':'')+leg.mode+' · '+leg.duration.join('–')+' 分钟 · '+(leg.cost?money(leg.cost):'待填报价');
  }
  return;
 }
 $('rows').innerHTML=sel.legs.map(l=>legHTML(l,state.dir)).join('');
 for(const [i,detail] of [...$('rows').querySelectorAll('details')].entries()){
 const dir=state.dir,slot=detail.querySelector('.mapSlot'),draw=()=>{if(detail.open&&!slot.firstChild)slot.innerHTML=map(sel.legs[i])};
 draw();detail.ontoggle=()=>{if(!detail.isConnected)return;if(detail.open)state.expanded[dir].add(detail.dataset.id);else state.expanded[dir].delete(detail.dataset.id);draw()};
 }
 for(const [id,value] of [['dest',state.dest],['days',state.day],['direction',state.dir]])for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.v===value);
}
for(const [id,prop] of [['dest','dest'],['days','day'],['direction','dir']]){
 $(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;const defaultRet=state.dest==='f'?'20:50':'21:10';if(prop==='dest'&&$('rettime').value===defaultRet)$('rettime').value=b.dataset.v==='f'?'20:50':'21:10';state[prop]=b.dataset.v;update()};
}
$('outtime').oninput=()=>{state.dir='out';update()};$('rettime').oninput=()=>{state.dir='ret';update()};
$('rows').onchange=e=>{const v=e.target;if(v.dataset.group){const g=v.dataset.group;state[state.dir][g]=v.value;
 if(g==='local'&&state.dir==='out'){state.ret.local=v.value==='bike'?'bike':'taxi'}
 update();$('rows').querySelector('select[data-group="'+g+'"]')?.focus({preventScroll:true})}
};
$('rows').oninput=e=>{const el=e.target;if(!el.dataset.quote)return;
 const num=el.valueAsNumber;state.quote[el.dataset.quote]=Number.isFinite(num)&&num>=0?num:null;
 update(true);
};
if(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date())==='06/12/2026')state.day='sun';
update();document.getElementById('oldstyle').disabled=true;document.getElementById('newstyle').media='all';root.hidden=false;document.getElementById('fallback').hidden=true;
})();
