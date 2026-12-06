(()=>{
'use strict';
const P=window.tripPaths, root=document.getElementById('planner');
const home='锦绣海湾城十期',gt='珠海官塘',sd='深大站',ba='宝安中心站',fut='财富大厦',ly='鲤鱼门站',cg='车公庙 B 口客运停靠点',a1='会展中心 A1 口',hub='海湾城公交枢纽站',sd3='深大 A3 口上车点';
const points={[home]:'113.551565,22.419977',[gt]:'113.552991,22.377741',[hub]:'113.549737,22.418778',[sd]:'113.944173,22.538667',[sd3]:'113.944173,22.538667',[ba]:'113.887233,22.554575',[cg]:'114.02509,22.536349',[fut]:'114.063874,22.533317',[ly]:'113.903079,22.532005',[a1]:'114.062698,22.535180'};
const entries={sat:[405,430,460,495,515,540,610,630,650,665,680,710,730,750,780,800,820,835,850,865,880],sun:[405,425,460,495,515,540,565,580,590,605,620,650,680,710,730,750,780,800,820,835,850,865,880]};
const backs={sat:[1185,1190,1200,1210,1220,1230,1240,1250,1260,1270,1280,1285,1300,1310],sun:[1185,1190,1200,1210,1220,1230,1240,1250,1260,1270,1280,1290,1300,1310]};
const blank=(dir)=>({from:dir==='out'?home:ly,to:dir==='out'?ly:home,day:'sat',time:dir==='out'?735:1140,base:'l',style:'coach',local:'bike',cross:'coach',city:'metro',custom:{},ticketTime:'',ticketFare:'16.8'});
const storeKey='shenzhong-plans-20261205-v3';
const state={dir:'out',out:blank('out'),ret:blank('ret'),quote:{},confirmed:{},expanded:{out:new Set(),ret:new Set()}};
const title=dir=>dir==='out'?'去程':'返程';
function citySide(dir){return dir==='out'?state.out.to:state.ret.from}
function destFor(dir){const n=citySide(dir).trim();return n===ly||n==='鲤鱼门'?'l':n===fut||n==='深圳财富大厦'?'f':state[dir].base}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id),fmt=x=>String(Math.round(x*10)/10);
const money=([a,b])=>a===b?'¥'+fmt(a):'¥'+fmt(a)+'–'+fmt(b);
const km=([a,b])=>fmt(a/1000)+'–'+fmt(b/1000)+' 公里';
const band=(a,b)=>a===b?String(a):a+'–'+b;
const clock=m=>(m>=1440?'次日 ':'')+String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const fromInput=id=>{const v=$(id).value;if(!v)return null;const [h,m]=v.split(':').map(Number);return h*60+m};
const opts={local:{bike:'电动车',taxi:'打车',bus:'66 路公交'},cross:{coach:'卓越巴士',yy:'样样巴士',ticket:'按车票录入',taxi:'跨城打车'},city:{metro:'地铁 1 号线',taxi:'打车'}};
function stage(id,from,to,mode,path,duration,cost,walk,note,group){return {id,from,to,mode,path,duration,cost,walk,note,group}}
function taxi(id,from,to,path,dur,range,note,group,direction){
 const qid=[direction,group,group==='local'?'home':destFor(direction)].join('-'),value=state.quote[qid];
 const leg=stage(id,from,to,'打车',path,dur,value!=null?[value,value]:range,[40,120],note,group);
 leg.qid=qid;leg.budget=range;return leg;
}
const gt66='官塘公交站（往海湾城）',hub66='海湾城公交枢纽站（下客点）';
points[gt66]='113.554538,22.376771';points[hub66]='113.550455,22.420220';
function homeLegs(dir){
 const out=dir==='out',mode=state[dir].local,from=out?home:gt,to=out?gt:home;
 if(mode==='taxi')return [taxi('local',from,to,out?'tcar':'rtcar',[18,25],[15,25],'约 7 公里，预留叫车和找上车点的时间。','local',dir)];
 if(mode==='bus'&&!out)return [
  stage('approach',gt,gt66,'步行','gt66walk',[7,10],[0,0],[520,520],'从官塘巴士落客参考点步行到往海湾城方向的官塘公交站，具体起点按车票。'),
  stage('local',gt66,hub66,'66 路公交','gt66return',[55,65],[1,1],[0,0],'往海湾城公交枢纽站方向坐到终点。车上用时为估算，另计候车。清华科技园始发 06:30–21:30，官塘过站时间随路况变化。','local'),
  stage('finishwalk',hub66,home,'步行','hub66walk',[7,10],[0,0],[459,459],'在枢纽下车步行回十期，距离按小区参考点计算。')];
 if(mode==='bus')return [stage('startwalk',home,hub,'步行','hwalk',[7,10],[0,0],[500,500],'先走到公交枢纽。'),stage('local',hub,gt,'66 路公交','bus66',[65,80],[1,1],[200,400],'往清华科技园方向，在官塘下车。含等车和步行到巴士签到点的预留，首班或临时调整请点高德核对。','local')];
 return [stage('local',from,to,'电动车',out?'bike':'rbike',out?[31,40]:[30,35],[0,0],[100,300],out?'骑行约 6.4 公里、26 分钟。停车后保存定位，确认夜间可取车。':'走到停车处取车，骑约 6.5 公里回十期。','local')];
}
function cityLegs(dir){
 const out=dir==='out',f=destFor(dir)==='f',start=out?(f?sd:ba):(f?fut:ly),end=out?(f?fut:ly):(f?cg:sd3);
 if(state[dir].city==='taxi'){
 const fare=f?(out?46:18):(out?18:25),mins=f?(out?21:8):(out?10:14);
 return [taxi('city',start,end,(f?'f':'l')+(out?'':'r')+'car',[mins+4,mins+13],[fare,fare],'高德参考打车费，含候车预留。可填实际报价覆盖预算。','city',dir)];
 }
 const foot=stage('foot',out?a1:fut,out?fut:a1,'步行',out?'flast':'fwalk',[5,6],[0,0],[370,370],'会展中心 A1 口与福华三路 88 号之间约 370 米。');
 const rail=stage('city',f&&!out?a1:start,f&&out?a1:end,'地铁 1 号线',f?(out?'fw':'fr'):(out?'lrail':'lrrail'),f?(out?[28,34]:[16,19]):(out?[13,20]:[13,25]),f?(out?[4,4]:[2,2]):(out?[2,2]:[3,3]),f?(out?[100,150]:[150,230]):(out?[250,400]:[80,180]),f?(out?'从深大乘 1 号线往罗湖，到会展中心 A1 口。':'从会展中心乘 1 号线往机场东，车公庙 B 口出站，前往招商银行大厦②。'):(out?'往罗湖方向，经新安、前海湾，第三站鲤鱼门下。':'往罗湖方向，经大新、桃园，到深大 A3 口出站右转，按车票定位。'),'city',dir);
 return f?(out?[rail,foot]:[foot,rail]):[rail];
}
const xili='西丽地铁站 B 口';
points[xili]='113.953999,22.580174';
const isXili=name=>['西丽','西丽站','西丽地铁站','西丽地铁站B口','西丽B口'].includes(name.trim().replaceAll(' ',''));
function crossing(dir){
 if(dir==='ret'&&isXili(state.ret.from)){
  if(state.ret.cross==='taxi')return taxi('cross',xili,gt,'xiliGt',[69,90],null,'从西丽直接打车到官塘，按实际含通行费报价。','cross',dir);
  const leg=stage('cross',xili,gt,'卓越巴士','xiliGt',[72,90],[16.8,16.8],[50,50],'从 B 口右转约 50 米签到。选择深圳（龙岗龙华南山）到珠海、经停官塘的车。高德道路参考约 81 公里、65 分钟，预计车程已留路况余量。','cross');
  leg.xili=true;return leg;
 }
 const f=destFor(dir)==='f',out=dir==='out',from=out?gt:(f?cg:sd3),to=out?(f?sd:ba):gt;
 if(state[dir].cross==='taxi'){
 const mins=out?(f?60:62):(f?58:65);
 return taxi('cross',from,to,out?(f?'crossf':'ol'):(f?'backf':'rl'),[mins+5,mins+25],null,'跨城车辆按道路参考线路行驶；请填入高德整段含通行费报价。','cross',dir);
 }
 return stage('cross',from,to,'卓越巴士',out?(f?'of':'ol'):(f?'rf':'rl'),out?(f?[80,105]:[62,82]):(f?[85,105]:[65,85]),[16.8,16.8],[50,100],out?'官塘公交站往金鼎方向、轻轨桥底签到。购票选「珠海市区－深圳市区」。':'选择到珠海官塘的班次，车票定位为准。', 'cross');
}
const baoB='宝安中心地铁站 B 口';
points[baoB]='113.887902,22.554732';
const yyNames={one:'南朗锦绣海湾城一期',four:'南朗锦绣海湾城四期',bei:'岗厦北地铁站',gang:'岗厦 C 口',bao:'宝安地铁站',baoC:'11号线宝安地铁站C出口旁公交站',bei16:'岗厦北地铁站16号出口'};
for(const [id,n] of Object.entries(yyNames))points[n]=P.yy.places[{baoC:'bao',bei16:'bei'}[id]||id].join(',');
function yyRide(dir){
 const d=state[dir],out=dir==='out',phase=d.yyStop==='four'?'four':'one',stop=yyNames[phase],b=yyNames;
 const f=destFor(dir)==='f',sz=out?(f?b.bei:b.bao):(f?b.bei16:b.baoC);
 const from=d.from.trim(),to=d.to.trim();
 function segment(id,a,z,mode,path,cost,walk,note,extra=[0,4]){
  const ref=P.yy.paths[path],s=stage(id,a,z,mode,null,[ref.time+extra[0],ref.time+extra[1]],cost,walk,note);
  s.coords=ref.pts;return s;
 }
 const end=out?from:to,urban=out?to:from,homeStart=out?end:stop,homeEnd=out?stop:end;
 const foot=d.yyLocal==='walk',localId=phase+(out?'':'r')+(foot?'walk':'bike'),rec=P.yy.paths[localId];
 const local= end===stop?[]:end!==home||d.yyLocal==='custom'?[customLeg(dir,'yy-local',homeStart,homeEnd)]:[segment('local',homeStart,homeEnd,foot?'步行':'电动车',localId,[0,0],foot?[rec.distance,rec.distance]:[50,150],(foot?'步行':'骑行')+'参考约 '+fmt(rec.distance/1000)+' 公里。地图按小区位置估算，实际集合点以车票导航为准。'+(foot?'':'含停车或取车预留。'),foot?[0,3]:[3,7])];
 const code=phase+(out?'O':'R')+(f?'F':'L');
 const road=segment('cross',out?stop:sz,out?sz:stop,'样样巴士',code,[28,28],[0,0],out?'微信样样巴士：中山 → 深圳 → 中山-深圳 → 上车点筛选一期或四期 → 南朗-深圳。':'微信样样巴士：深圳 → 中山 → 深圳-中山 → 下车点筛选一期或四期 → 深圳-南朗。按票面定位找车。',[5,25]);
 road.note+=' 图中跨城线按主要站点之间的驾车路线估算；车程含停车预留，运营方未公布此班到达时刻。';
 road.group='cross';road.yy=true;road.slots=out?[760,1085].map(t=>t+(phase==='four'?2:0)):d.day==='sun'?(f?[555,770,920,1130]:[600,815,965,1185]):(f?[770,1130]:[815,1185]);
 const cityStart=out?sz:urban,cityEnd=out?urban:sz;
 let city;
 if(urban===sz)city=[];
 else if(!out&&!f&&isXili(urban)&&d.yyCity!=='custom')city=[segment('city',xili,b.baoC,'地铁 5 号线','xiliBao',[4,4],[987,987],'西丽 B 口进站，5 号线往赤湾，在宝华站下。步行至 11 号线宝安站 C 口旁公交站。',[0,5])];
 else if(!out&&!f&&urban===baoB&&d.yyCity!=='custom')city=[segment('city',baoB,b.baoC,'步行','baoBwalk',[0,0],[890,890],'走到 11 号线宝安站 C 出口旁公交站，按票面定位候车。',[0,3])];
 else if(![fut,'深圳财富大厦',ly,'鲤鱼门'].includes(urban)||d.yyCity==='custom')city=[customLeg(dir,'yy-city',cityStart,cityEnd)];
 else if(out&&f){
 const rail=P.yy.paths.railOut,walk=P.yy.paths.walkFu;
 city=[segment('city',sz,b.gang,'地铁 10 号线','railOut',[2,2],[rail.walk,rail.walk],'往福田口岸方向，1 站到岗厦，从 C 口出站。'),segment('foot',b.gang,fut,'步行','walkFu',[0,0],[walk.distance,walk.distance],'步行到福华三路 88 号财富大厦。')];
 }else{
 const path=out?'railOL':f?'railRetFu':'railRet',r=P.yy.paths[path];
 city=[segment('city',cityStart,cityEnd,out||!f?'地铁 1 / 11 号线':'步行／地铁',path,[r.fare,r.fare],[r.walk,r.walk],out?'宝安乘 11 号线往市区，前海湾换 1 号线往罗湖，1 站到鲤鱼门。':f?'按高德到岗厦北 16 号出口，按票面位置候车。':'鲤鱼门乘 1 号线往机场东，1 站到前海湾。换 11 号线往碧头，1 站到宝安，从 C 口出站到旁边公交站。',[0,8])];
 }
 return out?[...local,road,...city]:[...city,road,...local];
}

function plan(dir){
 const draft=state[dir],start=draft.time,out=dir==='out',middle=crossing(dir);
 const from=draft.from.trim(),to=draft.to.trim(),edge=out?from:to,city=out?to:from;
 const customHome=edge===gt?[]:edge===home?homeLegs(dir):[customLeg(dir,'edge',out?edge:gt,out?gt:edge)];
 const stop=out?middle.to:middle.from;
 const customCity=(city===stop||(!out&&isXili(city)&&stop===xili))?[]:([fut,'深圳财富大厦',ly,'鲤鱼门'].includes(city)?cityLegs(dir):[customLeg(dir,'end',out?stop:city,out?city:stop)]);
 
 const before=out?customHome:customCity,after=out?customCity:customHome;
 const legs=draft.style==='direct'?[customLeg(dir,'direct',from,to)]:draft.cross==='yy'?yyRide(dir):[...before,middle,...after];let lo=start,hi=start,error=!from||!to?'请填写这程的起点和终点。':from===to?'起点和终点相同，请检查地点。':'',unknown=false;
 for(const leg of legs){
  if(!leg.cost)unknown=true;
  if(error)continue;
  if(leg.pending){error='请补齐自定义路段的费用、分钟数和步行米数。';continue}
  if(!out&&leg.mode==='66 路公交'){
   leg.ready=[lo,hi];
   const text=draft.gt66Time||'',parts=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(text);
   if(parts){
    const arrival=Number(parts[1])*60+Number(parts[2]);
    if(arrival<hi){error='实时班次早于预计走到官塘站台的时间，请选下一班或改选接驳。';continue}
    lo=hi=arrival;
   }else if(hi>=1290||lo<390){
    error='预计 '+clock(lo)+'–'+clock(hi)+' 到官塘站台。66 路末班 21:30 从清华科技园发出，官塘过站时间待核。可按实时到站填写，或改选打车。';continue
   }else{hi+=25}
  }
  if(leg.yy){
   if(out&&draft.day!=='sat'){error='样样巴士班次仅核实到 12 月 5 日，请换回周六或选择其他路线。';continue}
   const bus=leg.slots.find(t=>t>=hi+10);
   if(bus==null){error='按所选出发时间赶不上这天已核实的样样巴士。请提前出发或更换路线。';continue}
   leg.bus=bus;leg.wait=[bus-hi,bus-lo];lo=hi=bus;
  }
  if(leg.mode==='卓越巴士'){
   let slots=out?entries[draft.day]:backs[draft.day].map(t=>t+(destFor(dir)==='l'?20:0));
   if(leg.xili&&draft.cross!=='ticket'){
    if(draft.day!=='sun'){error='西丽晚班仅核对了 12 月 6 日；请换日期或按实际车票录入。';continue}
    slots=[1205,1225,1245,1280,1300,1315,1330,1360];
   }
   if(draft.cross==='ticket'){
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.ticketTime)||!validNum(draft.ticketFare)){error='请填写票面上车时间（如 21:40）和票价。';continue}
    const [h,m]=draft.ticketTime.split(':').map(Number);slots=[60*h+m];leg.cost=[+draft.ticketFare,+draft.ticketFare];
   }
   const bus=slots.find(t=>t>=hi+(leg.xili?15:10));
   if(bus==null){if(draft.cross==='ticket'){error='按这程出发时间和接驳用时，赶不上所填车票的签到时间。';continue}error='这个出发时间赶不上已核实的'+(out?'去程':'返程')+'班次。可以提前出发，或按已查到的票面班次录入，也可改选打车。';continue}
   leg.bus=bus;leg.wait=[bus-hi,bus-lo];hi=lo=bus;
  }
  lo+=leg.duration[0];hi+=leg.duration[1];
 }
 const sum=prop=>legs.reduce((a,l)=>[a[0]+(l[prop]?.[0]||0),a[1]+(l[prop]?.[1]||0)],[0,0]);
 return {legs,start,lo,hi,error,unknown,cost:sum('cost'),walk:sum('walk')};
}
function nav(leg){
 const mode=leg.yy?'car':leg.mode.includes('地铁')?'bus':{'步行':'walk','电动车':'ride','地铁 1 号线':'bus','66 路公交':'bus','打车':'car','卓越巴士':'car'}[leg.mode];
 return 'https://uri.amap.com/navigation?'+new URLSearchParams({from:points[leg.from]+','+leg.from,to:points[leg.to]+','+leg.to,mode,city:leg.from===gt66||leg.to===gt66?'珠海':leg.from===hub66||leg.mode==='66 路公交'||[home,yyNames.one,yyNames.four].includes(leg.from)&&!leg.yy?'中山':'深圳',coordinate:'gaode',callnative:1});
}
function map(leg){
 const path=leg.coords||P[leg.path],toY=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))*180/Math.PI;
 const pts=path.map(([x,y])=>[294+(x-113.552991)*1358.8,516.5-(toY(y)-toY(22.377741))*1358.8]);
 const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 const width=Math.max(w*1.23,h*2.45,0.75),height=width/2.1;
 const vx=x+w/2-width/2,vy=y+h/2-height/2,stroke=width/165;
 const color=leg.yy||leg.group==='cross'?'#ab572a':'#22624a',dots=[pts[0],pts.at(-1)].map(([px,py],i)=>'<circle cx="'+px+'" cy="'+py+'" r="'+stroke*2.4+'" fill="'+(i?color:'white')+'" stroke="'+color+'" stroke-width="'+stroke+'"/>').join('');
 const bg=window.tripBase||'planner-base.jpg';return '<svg class="mini" role="img" aria-label="'+leg.from+'至'+leg.to+'路径示意" viewBox="'+[vx,vy,width,height].join(' ')+'"><image x="0" y="0" width="1300" height="700" opacity=".63" href="'+bg+'"/><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" stroke="white" stroke-width="'+stroke*2.8+'" fill="none"/><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" stroke="'+color+'" stroke-width="'+stroke*1.5+'" fill="none"/>'+dots+'</svg>';
}
function legHTML(leg,dir){
 const cost=leg.cost?money(leg.cost):'待填报价',ma=leg.yy||leg.mode==='卓越巴士'?'看跨城道路参考':leg.mode==='电动车'?'打开高德骑行路线':'打开高德本段路线';
 let controls='';
 if(leg.custom)return manualRow(leg,dir);
 if(leg.group){
 const items=Object.entries(opts[leg.group]);
 controls='<div class="modebar"><label>本段方式 <select data-group="'+leg.group+'">'+items.map(([k,v])=>'<option value="'+k+'" '+(state[dir][leg.group]===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 if(dir==='ret'&&leg.mode==='66 路公交'){
  controls+='<label>实时到官塘时间（选填） <input type="time" data-gt66 value="'+esc(state.ret.gt66Time||'')+'"></label><a href="https://uri.amap.com/line?name=66路&amp;city=珠海&amp;callnative=1" target="_blank" rel="noreferrer">高德查看珠海 66 路 ↗</a>';
 }
 if(leg.qid)controls+=' <label>报价 ¥<input type="number" min="0" step="0.1" inputmode="decimal" data-quote="'+leg.qid+'" aria-label="本段打车报价" placeholder="'+(leg.budget?'可选':'含通行费')+'" value="'+(state.quote[leg.qid]??'')+'"></label>';
 if(leg.group==='cross'&&state[dir].cross==='ticket')controls+='<div class="ticketFields"><label>票面上车时间 <input data-ticket="ticketTime" maxlength="5" placeholder="21:40" value="'+esc(state[dir].ticketTime)+'"></label><label>票价 ¥ <input type="number" step=".1" min="0" data-ticket="ticketFare" value="'+esc(state[dir].ticketFare)+'"></label></div>';
 controls+='</div>';
 }
 const walk=leg.walk[0]===leg.walk[1]?leg.walk[0]:leg.walk.join('–');
 const title=leg.from+' → '+leg.to;
 return '<article class="stage" style="--accent:'+(leg.group==='cross'?'#ae6139':'#29654f')+'"><details data-id="'+leg.id+'" '+(state.expanded[dir].has(leg.id)?'open':'')+'><summary><i></i><span><b>'+title+'</b><small>'+(leg.bus?clock(leg.bus)+' 上车 · ':'')+leg.mode+' · '+leg.duration.join('–')+' 分钟 · '+cost+'</small></span><em>线路⌄</em></summary><div class="bodyLeg"><p>'+leg.note+'</p>'+(leg.bus?'<p><b>'+clock(leg.bus-10)+(leg.yy?' 建议到站':' 前签到')+'</b> · 按上段预计抵达时间，留有 '+leg.wait.join('–')+' 分钟候车。</p>':'')+'<p>本段步行约 '+walk+' 米</p><div class="mapSlot"></div><small>'+(leg.yy?'驾车道路估算 · 停靠以车票为准':'路线示意')+' · © 高德地图 GS(2025)5996号</small><p><a target="_blank" rel="noreferrer" href="'+nav(leg)+'">'+ma+' ↗</a></p></div></details>'+controls+'</article>';
}
function validNum(v){return v!=null&&String(v).trim()!==''&&Number.isFinite(Number(v))&&Number(v)>=0}
const customModes=['打车','公交／地铁','步行','骑行'];
function placeInfo(text){
 const baseName=text.trim().replace(/^深圳市?/,'');
 const alias=({'财富大厦':fut,'鲤鱼门':ly,'鲤鱼门地铁站':ly,'鲤鱼门站':ly,'深大地铁站':sd,'宝安中心地铁站':ba})[baseName];
 if(typeof alias==='string')return {name:alias,pos:points[alias]};
 const match=text.trim().match(/^(.*?)\s*@\s*(-?\d+(?:\.\d+)?)[,，]\s*(-?\d+(?:\.\d+)?)$/);
 if(match&&Math.abs(+match[2])<=180&&Math.abs(+match[3])<=90)return {name:match[1].trim()||'地图点位',pos:match[2]+','+match[3]};
 return {name:text.trim(),pos:Object.hasOwn(points,text.trim())?points[text.trim()]:null};
}
function customLeg(dir,id,from,to){
 const key=JSON.stringify([id,from,to]);
 const data=state[dir].custom[key]||{mode:'打车',price:'',minutes:'',walk:''};
 const leg=stage(id,from,to,data.mode,null,[+data.minutes,+data.minutes],validNum(data.price)?[+data.price,+data.price]:null,[+data.walk,+data.walk],'');
 leg.custom=true;leg.key=key;leg.data=data;
 leg.pending=!validNum(data.price)||!validNum(data.minutes)||+data.minutes<=0||!validNum(data.walk);
 return leg;
}
const mapStorageKey='routebook.amap.pair.v1';
function showMapStatus(text, paired){
 const message=$('mapProvisionStatus');
 message.textContent=text;
 message.hidden=!text;
 $('forgetMap').hidden=!paired;
}
async function hydrateMapCredentials(){
 const scanned=window.tripNewMapToken;
 delete window.tripNewMapToken;
 let saved,localAllowed=true;
 try{
  saved=localStorage.getItem(mapStorageKey);
  localAllowed=localStorage.getItem(mapStorageKey+'.localOff')!=='1';
 }catch{}
 const local=location.protocol==='file:'&&localAllowed&&window.tripLocalMapToken;
 const token=scanned||saved||local;
 if(!token)return;
 try{
  const raw=Uint8Array.from(atob(token.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0));
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  let sealed;
  if(location.protocol==='file:'&&window.tripLocalMapConfig){
   sealed=Uint8Array.from(atob(window.tripLocalMapConfig),c=>c.charCodeAt(0));
  }else{
   const response=await fetch('./planner-map-config.bin',{cache:'no-cache'});
   if(!response.ok)throw Error();
   sealed=new Uint8Array(await response.arrayBuffer());
  }
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:sealed.slice(0,12)},key,sealed.slice(12));
  const auth=JSON.parse(new TextDecoder().decode(plain));
  if(![auth.key,auth.secret].every(v=>typeof v==='string'&&/^[a-f0-9]{32}$/i.test(v)))throw Error();
  if(scanned||(!$('mapKey').value&&!$('mapSecret').value)){
   $('mapKey').value=auth.key;
   $('mapSecret').value=auth.secret;
  }
  let persistent=Boolean(saved===token||local);
  if(scanned){try{localStorage.setItem(mapStorageKey,scanned);persistent=true}catch{}}
  showMapStatus(persistent?'高德已配置 · 本浏览器会自动填入。':'高德已配置 · 本次可用，下次请再扫私人配置码。',true);
 }catch{
  showMapStatus('高德配置未载入。请检查网络后重扫私人配置码，或展开设置手动输入。',Boolean(saved||local));
 }
}
$('forgetMap').onclick=()=>{
 try{
  localStorage.removeItem(mapStorageKey);
  if(location.protocol==='file:')localStorage.setItem(mapStorageKey+'.localOff','1');
 }catch{}
 $('mapKey').value='';
 $('mapSecret').value='';
 delete window._AMapSecurityConfig;
 showMapStatus('已清除本浏览器的高德配置。',false);
 if(sdk||window.AMap)location.reload();
};
let mapReady;
window.addEventListener('trip-map-pair',()=>{mapReady=hydrateMapCredentials()});
let sdk=null;
async function amapSDK(){
 await mapReady;
 if(window.AMap?.Geocoder)return Promise.resolve(window.AMap);
 if(sdk)return sdk;
 const key=$('mapKey').value.trim(),secret=$('mapSecret').value.trim();
 if(!key||!secret)throw Error('请先在「本机高德设置」填入自己的 Web 端 Key 和安全密钥，或直接填写本段数据。');
 window._AMapSecurityConfig={securityJsCode:secret};
 sdk=new Promise((resolve,reject)=>{
  const script=document.createElement('script'),timer=setTimeout(()=>fail(),15000);
  function fail(){clearTimeout(timer);sdk=null;script.remove();reject(Error('高德服务未响应，请核对 Key、域名设置或手填本段数据。'))}
  script.onerror=fail;script.onload=()=>{clearTimeout(timer);if(window.AMap?.Geocoder)resolve(window.AMap);else fail()};
  script.src='https://webapi.amap.com/maps?'+new URLSearchParams({v:'2.0',key,plugin:'AMap.Geocoder,AMap.Transfer,AMap.Walking,AMap.Riding,AMap.Driving'});document.head.append(script);
 });return sdk;
}
function requestMap(work){
 return new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('高德查询超时，可重试或手填。')),13000);
 work((status,r)=>{clearTimeout(t);status==='complete'?resolve(r):reject(Error('高德未找到可用路线，请补充城市、区和门牌，或手填。'))})});
}
async function resolvePoint(api,name){
 const place=placeInfo(name),city=(place.name.match(/(深圳|中山|珠海|广州)/)||[])[1]||'全国';
 if(place.pos)return {pos:place.pos,city:place.name===gt?'珠海':(place.name===home||place.name===hub)?'中山':+place.pos.split(',')[0]>113.8?'深圳':city,name:place.name};
 const r=await requestMap(cb=>new api.Geocoder({city}).getLocation(place.name,cb));
 const hit=r.geocodes?.[0];if(!hit?.location)throw Error('地点未匹配，请在地址中补充城市和区。');
 return {pos:hit.location.toString(),city:hit.addressComponent?.city||city,name:hit.formattedAddress||place.name};
}
async function lookupLeg(button){
 const dir=state.dir,k=button.closest('[data-custom]').dataset.custom,leg=plan(dir).legs.find(l=>l.key===k);if(!leg)return;
 const note=button.nextElementSibling,mode=leg.data.mode;
 const active=()=>state.dir===dir&&plan(dir).legs.some(l=>l.key===k&&l.data.mode===mode);
 button.disabled=true;note.textContent=' 正在查询…';
 try{
  const api=await amapSDK(),[a,b]=await Promise.all([resolvePoint(api,leg.from),resolvePoint(api,leg.to)]);
  const transfer=new api.Transfer({policy:api.TransferPolicy.LEAST_TRANSFER,city:a.city==='全国'?'深圳':a.city,cityd:b.city==='全国'?'深圳':b.city});
  const service=mode==='公交／地铁'?transfer:mode==='打车'?new api.Driving():mode==='步行'?new api.Walking():new api.Riding();
  const run=svc=>requestMap(cb=>svc.search(a.pos.split(',').map(Number),b.pos.split(',').map(Number),cb));
  const r=await run(service),route=(r.plans||r.routes)?.[0];if(!route||!Number.isFinite(+route.time)||route.time<=0)throw Error('该段暂无用时估算。');
  let price=mode==='公交／地铁'?route.cost:mode==='打车'?null:0;
  if(mode==='打车'){try{const t=await run(transfer);if(+t.taxi_cost>0)price=+t.taxi_cost;}catch(e){}}
  const lines=(route.segments||[]).flatMap(s=>(s.transit?.lines||[]).slice(0,1).map(l=>l.name)).filter(Boolean).join(' → ');
  const steps=route.steps||route.rides||[],path=route.path||steps.flatMap(step=>step.path||[]);
  const pts=path.filter((v,i)=>i===0||i===path.length-1||i%Math.max(1,Math.ceil(path.length/180))===0).map(v=>[+v.lng,+v.lat]).filter(p=>p.every(Number.isFinite));
  if(!active())return;
  state[dir].custom[k]={mode,price:validNum(price)?String(price):'',minutes:String(Math.ceil(route.time/60)),walk:mode==='步行'?String(route.distance):mode==='公交／地铁'&&validNum(route.walking_distance)?String(route.walking_distance):'',ap:a.pos,bp:b.pos,info:a.name+' → '+b.name+(lines?'（'+lines+'）':''),pts};
  changed();update();
 }catch(e){if(button.isConnected){note.textContent=' '+e.message;if(!$('mapKey').value)$('sdkSettings').open=true}}
 finally{button.disabled=false}
}

function manualRow(leg){
 const a=placeInfo(leg.from),b=placeInfo(leg.to),data=leg.data;
 a.pos=data.ap||a.pos;b.pos=data.bp||b.pos;const both=a.pos&&b.pos, mode=({'公交／地铁':'bus','步行':'walk','骑行':'ride','打车':'car'})[data.mode];
 const href=both?'https://uri.amap.com/navigation?'+new URLSearchParams({from:a.pos+','+a.name,to:b.pos+','+b.name,mode,coordinate:'gaode',callnative:1}):'https://uri.amap.com/search?'+new URLSearchParams({keyword:b.name,callnative:1});
 return '<article class="manual" data-custom="'+esc(leg.key)+'"><h3>'+esc(a.name||'起点')+' → '+esc(b.name||'终点')+'</h3><p><button type="button" class="fetchRoute">用高德估算此段</button><small role="status"></small></p>'+(data.info?'<p class="fine">高德匹配：'+esc(data.info)+'。按查询时高德结果估算，请核对地点、线路及所选时段的运营情况。打车或骑行的上下车步行请自行补入。</p>':'<p class="fine">可自动查询或按地图结果填写。请把候车和找站时间计入。</p>')+(data.pts?.length>1?map({coords:data.pts,from:'起点',to:'终点'}):'')+'<label>交通方式<select data-measure="mode">'+customModes.map(m=>'<option '+(m===data.mode?'selected':'')+'>'+m+'</option>').join('')+'</select></label><div class="measures">'+[['price','价格（元）'],['minutes','用时（分钟）'],['walk','步行（米）']].map(([field,label])=>'<label>'+label+'<input data-measure="'+field+'" type="number" min="'+(field==='minutes'?1:0)+'" step="'+(field==='price'?'.1':'1')+'" value="'+esc(data[field])+'"></label>').join('')+'</div><a target="_blank" rel="noreferrer" href="'+esc(href)+'">'+(both?'打开高德本段路线':'高德查找终点，在路线中输入起点')+' ↗</a></article>';
}
const draft=()=>state[state.dir];
function save(){try{localStorage.setItem(storeKey,JSON.stringify({out:state.out,ret:state.ret,confirmed:state.confirmed,quote:state.quote,retEdited:state.retEdited,dir:state.dir}))}catch(e){}}
function restore(){try{const s=JSON.parse(localStorage.getItem(storeKey));if(!s)return;
 for(const dir of ['out','ret'])if(s[dir]&&typeof s[dir].from==='string'&&typeof s[dir].to==='string'&&Number.isInteger(s[dir].time)&&s[dir].time>=0&&s[dir].time<1440&&['sun','sat'].includes(s[dir].day)){Object.assign(state[dir],s[dir]);
  if(s[dir].style==='yy'){
   state[dir].style='coach';state[dir].cross='yy';
   const prior=s[dir];
   if(dir==='out'&&!s.confirmed?.out&&prior.to===fut&&prior.from===home&&prior.day==='sat'&&prior.time===735&&prior.base==='f'&&!prior.yyStop&&!prior.yyCity&&!prior.yyLocal&&!Object.keys(prior.custom||{}).length){state.out.to=ly;state.out.base='l'}
  }}
 state.confirmed=s.confirmed||{};state.quote=s.quote||{};state.retEdited=!!s.retEdited;state.dir=['out','ret','bill'].includes(s.dir)?s.dir:'out';
}catch(e){}}
function changed(){delete state.confirmed[state.dir];if(state.dir==='ret')state.retEdited=true;save()}
function sync(){
 if(state.dir==='bill')return;const d=draft();
 $('editorTitle').textContent=title(state.dir)+'怎么走';$('placeFrom').value=d.from;$('placeTo').value=d.to;
 $('dayPick').value=d.day;$('hour').value=Math.floor(d.time/60);$('minute').value=d.time%60;$('routeStyle').value=d.style;
 $('base').innerHTML=state.dir==='out'?'<option value="f">深大下车</option><option value="l">宝安中心下车</option>':'<option value="f">车公庙 B 口上车</option><option value="l">深大 A3 口上车</option>';
 $('base').value=d.base;
 for(const id of ['yyStop','yyLocal','yyCity'])$(id).value=d[id]||({yyStop:'one',yyLocal:'bike',yyCity:'metro'})[id];
}
function receipt(dir){
 const v=state.confirmed[dir];
 return '<article class="receipt"><h3>'+title(dir)+' · '+(v?'已确认':'待确认')+'</h3>'+(v?'<p>'+esc(v.from)+' → '+esc(v.to)+'</p><p>'+(v.day==='sat'?'周六':'周日')+' '+clock(v.start)+' 出发 · '+clock(v.lo)+'–'+clock(v.hi)+' 抵达</p><b>'+money(v.cost)+'</b> · '+band(v.lo-v.start,v.hi-v.start)+' 分钟 · 步行 '+km(v.walk)+'<p class="fine">'+esc(v.chain)+'</p>':'<p>选定这程的地点、时间和路线后即可计入。</p>')+' <button data-edit="'+dir+'">'+(v?'查看这程':'规划'+title(dir))+'</button></article>';
}
function bill(){
 const a=state.confirmed.out,b=state.confirmed.ret;$('receipts').innerHTML=receipt('out')+receipt('ret');
 const offset=d=>d.day==='sun'?1440:0;
 const invalid=a&&b&&offset(b)+b.start<offset(a)+a.hi;
 $('grand').textContent=invalid?'时间冲突':a&&b?money([a.cost[0]+b.cost[0],a.cost[1]+b.cost[1]]):'待两程确认';
 $('billNote').textContent=invalid?'返程出发早于去程预计抵达，请调整相应日期或时间。':a&&b?'两程交通用时合计 '+(a.lo-a.start+b.lo-b.start)+'–'+(a.hi-a.start+b.hi-b.start)+' 分钟 · 步行 '+km([a.walk[0]+b.walk[0],a.walk[1]+b.walk[1]])+(a.to.trim()!==b.from.trim()?'。去程终点与返程起点之间的移动另计。':''):'每程可单独保存，确认后在这里相加。';
}
function show(dir){state.dir=dir;sync();update();save()}
function update(keep=false){
 const dir=state.dir;for(const b of $('direction').children)b.setAttribute('aria-pressed',b.dataset.v===dir);
 $('editor').hidden=dir==='bill';$('bill').hidden=dir!=='bill';
 $('quickPlan').hidden=dir==='bill';if(dir==='bill'){bill();return}
 const d=draft(),p=plan(dir),city=citySide(dir).trim(),customCity=!['财富大厦','深圳财富大厦','鲤鱼门站','鲤鱼门'].includes(city);
 $('quickRoute').textContent=(d.from||'起点')+' → '+(d.to||'终点');
 const carrier=d.style==='direct'?'自定行程':opts.cross[d.cross];
 $('quickStats').textContent=clock(d.time)+' 出发 · '+carrier+' · '+(p.error?p.error:p.unknown?'车费待填':money(p.cost)+' · '+band(p.lo-p.start,p.hi-p.start)+' 分钟 · 步行约 '+km(p.walk));
 const first=state.confirmed.out;
 $('returnContext').hidden=dir!=='ret'||!first;
 if(first)$('returnContext').textContent='去程已确认 · '+first.from+' → '+first.to+' ｜ '+money(first.cost)+' · '+(first.lo-first.start)+'–'+(first.hi-first.start)+' 分钟';
 const yy=d.style!=='direct'&&d.cross==='yy';
 $('channelField').hidden=d.style==='direct';$('channel').value=d.cross;
 $('outTargets').hidden=dir!=='out';
 for(const btn of $('outTargets').querySelectorAll('button'))btn.setAttribute('aria-pressed',String(placeInfo(d.to).name===btn.dataset.to));
 const homeReturn=dir==='ret'&&d.style!=='direct'&&d.to.trim()===home;
 $('retAccessField').hidden=!homeReturn||yy;
 $('retAccess').value=d.local;
 $('retCoachInfo').hidden=dir!=='ret'||!yy;
 $('retLast').hidden=dir!=='ret'||!yy||customCity||d.yyCity==='custom';
 if(dir==='ret'&&yy){
  const bao=destFor(dir)==='l';
  const slots=p.legs.find(l=>l.yy).slots.map(clock).join('、');
  $('retCoachInfo').textContent=(d.day==='sat'?'12 月 5 日':'12 月 6 日')+'已核实上车时刻：'+(bao?'宝安 C 出口旁公交站 ':'岗厦北 16 号出口 ')+slots+'。每人 28 元，依次停海湾城四期、一期。末班 18:35 从红岭南始发。';
 }
 $('yyFields').hidden=!yy;$('baseField').hidden=!customCity||d.style==='direct'||(dir==='ret'&&isXili(city)&&!yy);
 if(customCity){const labels=yy?['岗厦北','宝安']:dir==='out'?['深大下车','宝安中心下车']:['车公庙 B 口上车','深大 A3 口上车'];for(let i=0;i<2;i++)$('base').options[i].textContent=labels[i];}
 $('fareLabel').textContent=title(dir)+' · '+(state.confirmed[dir]?'已确认预算':'预计预算');
 $('chip').textContent=(d.day==='sat'?'周六':'周日')+' '+clock(d.time)+' 出发';
 $('total').textContent=p.error?(p.legs.some(l=>l.ready)&&!p.unknown?'接上约 '+money(p.cost):'待完善'):p.unknown?money(p.cost)+'＋待填车费':money(p.cost);
 $('combinedWalk').textContent=p.error?'':('步行约 '+km(p.walk));
 $('arrive').textContent=p.error?'—':clock(p.lo)+'–'+clock(p.hi);$('duration').textContent=p.error?'—':band(p.lo-p.start,p.hi-p.start)+' 分钟';
 $('warning').textContent=p.error||(p.unknown?'填入整段打车报价后可确认。':p.hi>=1440?'预计跨零点抵达。':'');
 $('legHeading').textContent=d.from+' → '+d.to;
 $('confirm').disabled=!!p.error||p.unknown;
 $('confirm').textContent=dir==='out'?'确认去程，安排返程':'确认返程，查看合计';
 $('confirmedHint').textContent=state.confirmed[dir]?'这程已保存。修改后可重新确认。':'确认后保存这程的价格、用时和路线。';
 $('staticCard').hidden=d.style==='direct'||customCity||(dir==='ret'&&d.local==='bus'&&!yy)||(yy&&(d.day!=='sat'||destFor(dir)!=='l'));
 $('staticCard').href=yy?(window.tripSite||'')+'yy-sat.png?v=channel1205':(window.tripSite||'')+'card-'+destFor(dir)+'-'+d.day+'.png';
 $('staticCard').textContent=yy?'查看鲤鱼门样样巴士往返示例图 ↗':'看官塘预设路线参考长图 ↗';
 if(keep){
  for(const [i,row] of [...$('rows').children].entries()){
   const leg=p.legs[i],small=row.querySelector('summary small');if(leg.group==='cross'&&d.cross==='ticket'){const info=row.querySelector('.bodyLeg');if(info){const fresh=document.createElement('div');fresh.innerHTML=legHTML(leg,dir);info.innerHTML=fresh.querySelector('.bodyLeg').innerHTML;if(row.querySelector('details').open)info.querySelector('.mapSlot').innerHTML=map(leg)}}if(small)small.textContent=(leg.bus?clock(leg.bus)+' 上车 · ':'')+leg.mode+' · '+leg.duration.join('–')+' 分钟 · '+(leg.cost?money(leg.cost):'待填报价');
  }
  return;
 }
 $('rows').innerHTML=p.legs.map(l=>legHTML(l,dir)).join('');
 for(const [i,row] of [...$('rows').children].entries()){
  const detail=row.querySelector('details');if(!detail)continue;
  const slot=detail.querySelector('.mapSlot'),draw=()=>{if(detail.open&&!slot.firstChild)slot.innerHTML=map(p.legs[i])};
  draw();detail.ontoggle=()=>{if(!detail.isConnected)return;if(detail.open)state.expanded[dir].add(detail.dataset.id);else state.expanded[dir].delete(detail.dataset.id);draw()};
 }
}
for(const [value,label] of Object.entries(opts.cross))$('channel').add(new Option(label,value));
function options(count){return Array.from({length:count},(_,n)=>'<option value="'+n+'">'+String(n).padStart(2,'0')+'</option>').join('')}
$('hour').innerHTML=options(24);$('minute').innerHTML=options(60);
$('direction').onclick=e=>{if(e.target.dataset.v)show(e.target.dataset.v)};
$('receipts').onclick=e=>{if(e.target.dataset.edit)show(e.target.dataset.edit)};
for(const [id,prop] of [['placeFrom','from'],['placeTo','to']])$(id).oninput=e=>{draft()[prop]=e.target.value;changed();update()};
for(const [id,prop] of [['dayPick','day'],['routeStyle','style'],['base','base'],['channel','cross'],['retAccess','local'],['yyStop','yyStop'],['yyLocal','yyLocal'],['yyCity','yyCity']])$(id).onchange=e=>{draft()[prop]=e.target.value;if(prop==='day'){draft().ticketTime='';draft().gt66Time=''}changed();update()};
$('hour').onchange=$('minute').onchange=()=>{draft().time=60*Number($('hour').value)+Number($('minute').value);changed();update()};
function updateManual(el){
 const k=el.closest('[data-custom]').dataset.custom,field=el.dataset.measure;
 const rec=draft().custom[k]||{mode:'打车',price:'',minutes:'',walk:''};
 if(field==='mode'&&rec.mode!==el.value){Object.assign(rec,{mode:el.value,price:'',minutes:'',walk:'',pts:[],info:''})}else rec[field]=el.value;
 draft().custom[k]=rec;changed();update(field!=='mode');
}
$('rows').onclick=e=>{const button=e.target.closest('.fetchRoute');if(button)lookupLeg(button)};
$('rows').onchange=e=>{const el=e.target;
 if(el.hasAttribute('data-gt66')){draft().gt66Time=el.value;changed();update();return}
 if(el.dataset.group){draft()[el.dataset.group]=el.value;changed();update()}
 else if(el.dataset.measure==='mode')updateManual(el);

};
$('rows').oninput=e=>{const el=e.target;
 if(el.dataset.measure&&el.dataset.measure!=='mode')updateManual(el);
 if(el.dataset.ticket){draft()[el.dataset.ticket]=el.value;changed();update(true)}
 if(el.dataset.quote){state.quote[el.dataset.quote]=validNum(el.value)?+el.value:null;changed();update(true)}
};
$('confirm').onclick=()=>{
 const dir=state.dir,d=draft(),p=plan(dir);if(p.error||p.unknown)return;
 state.confirmed[dir]={from:d.from,to:d.to,day:d.day,start:p.start,lo:p.lo,hi:p.hi,cost:p.cost,walk:p.walk,chain:p.legs.map(l=>(l.bus?clock(l.bus)+' ':'')+l.mode+'到'+l.to).join(' → ')};
 if(dir==='out'&&!state.retEdited&&!state.confirmed.ret){
  Object.assign(state.ret,{style:d.style,cross:d.cross==='ticket'?'coach':d.cross,from:d.to,to:d.from,day:d.day,base:destFor(dir),time:d.cross==='yy'?1140:destFor(dir)==='l'?1270:1250,local:d.local,yyStop:d.yyStop,yyLocal:d.yyLocal});

 }
 show(dir==='out'?'ret':'bill');window.scrollTo(0,0)
};
$('retLast').onclick=()=>{draft().time=destFor('ret')==='l'?1140:1085;changed();sync();update()};
window.addEventListener('hashchange',()=>{if(location.hash==='#return')show('ret')});
$('outTargets').onclick=e=>{
 const name=e.target.dataset.to;if(!name||state.dir!=='out')return;
 if(state.out.to!==name){state.out.to=name;state.out.base=name===ly?'l':'f';changed();sync();update()}
};
for(const yyButton of root.querySelectorAll('[data-bao-yy],[data-xili-yy]')){
yyButton.hidden=false;
yyButton.onclick=()=>{
 const startAtXili=yyButton.hasAttribute('data-xili-yy');
 const preset={from:startAtXili?xili:baoB,to:home,day:'sun',time:startAtXili?1135:1160,style:'coach',cross:'yy',base:'l',yyCity:'metro',yyStop:'one',yyLocal:'walk'};
 if(Object.entries(preset).some(([key,val])=>state.ret[key]!==val))delete state.confirmed.ret;
 Object.assign(state.ret,preset);state.retEdited=true;show('ret');$('direction').scrollIntoView();
};
}
for(const box of root.querySelectorAll('.xili-picks')){
 box.hidden=false;box.onclick=e=>{if(!e.target.dataset.xili)return;
  const time=Number(e.target.dataset.xili),local=e.target.dataset.local||'taxi';
  if(state.ret.from!==xili||state.ret.to!==home||state.ret.day!=='sun'||state.ret.time!==time||state.ret.cross!=='coach'||state.ret.style!=='coach'||state.ret.local!==local){
   Object.assign(state.ret,{from:xili,to:home,day:'sun',time,style:'coach',cross:'coach',local});delete state.confirmed.ret;
  }
  state.retEdited=true;show('ret');$('direction').scrollIntoView();
 };
}
if(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date())==='06/12/2026'){state.out.day=state.ret.day='sun';state.out.time=720;state.out.local='bus';Object.assign(state.ret,{from:xili,time:1190,local:'bus'});state.retEdited=true}
mapReady=hydrateMapCredentials();restore();if(location.hash==='#return')state.dir='ret';sync();update();document.getElementById('oldstyle').disabled=true;document.getElementById('newstyle').media='all';root.hidden=false;document.getElementById('fallback').hidden=true;
})();
