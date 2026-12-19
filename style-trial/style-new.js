// 新画风试玩版：灰色基本盘、4 基础车型改名、特殊车型解锁、新场地、粗描边 UI
(()=>{
const BASE4=['fang','sedan','beast','tyrant'];
// ---- 车型：名字 + 侧重 ----
Object.assign(CARS.fang,{name:'跑车',en:'SPORTS',tag:'跑车 · 速度',desc:'速度和加速最高，但车轻血薄',col:'#aeb4bc',col2:'#6b7280'});
Object.assign(CARS.beast,{name:'越野车',en:'OFFROAD',tag:'越野 · 地形',desc:'泥地软沙几乎不减速，抓地稳',col:'#aeb4bc',col2:'#6b7280',terr:.35});
Object.assign(CARS.tyrant,{name:'装甲车',en:'ARMOR',tag:'装甲 · 重型',desc:'血厚车重，撞击狠；基础款不带炮',col:'#aeb4bc',col2:'#6b7280'});
CARS.sedan={name:'轿车',en:'SEDAN',tag:'轿车 · 均衡',desc:'操控最好，各项均衡',col:'#aeb4bc',col2:'#6b7280',hp:115,mass:1.1,spd:16.5,acc:18,turn:4.0,dmg:1.0,wb:2.8};
const SPECIAL={
 pickup:{name:'皮卡',tag:'特殊 · 皮卡',desc:'车尾结实，被追尾受伤少，推力强',hp:140,mass:1.6,spd:15,acc:15,turn:2.9,dmg:1.15,wb:2.9,rearRes:.6,push:1.2,coin:1500,ads:4},
 truck:{name:'卡车',tag:'特殊 · 卡车',desc:'最重，撞击和推力最强，但慢',hp:190,mass:2.6,spd:12,acc:10,turn:2.1,dmg:1.4,wb:3.2,push:1.4,coin:2500,ads:6},
 bus:{name:'巴士',tag:'特殊 · 巴士',desc:'血量最高，体积大，转向慢',hp:220,mass:2.3,spd:12.5,acc:11,turn:2.0,dmg:1.1,wb:3.4,coin:3000,ads:8},
 van:{name:'面包车',tag:'特殊 · 面包车',desc:'灵活皮实，操控好，血量中上',hp:130,mass:1.4,spd:15.5,acc:17,turn:3.7,dmg:1.0,wb:2.8,coin:1200,ads:3}};
for(const [k,v] of Object.entries(SPECIAL))CARS[k]={en:k.toUpperCase(),col:'#aeb4bc',col2:'#6b7280',...v};
TAIL.sedan=[2.2,.85,1.1];TAIL.pickup=[2.3,.9,1.3];TAIL.truck=[2.4,.95,1.4];TAIL.bus=[2.7,1.0,1.3];TAIL.van=[2.3,.95,1.2];
for(const k of Object.keys(CARS))if(!KEYS.includes(k))KEYS.push(k);
// 地形抗性来自车型
const _cs=carStats;carStats=function(k,cs){const o=_cs(k,cs);const b=CARS[k];if(b.terr!=null)o.terr=Math.min(o.terr,b.terr);if(b.iceGrip!=null)o.iceGrip=Math.max(o.iceGrip,b.iceGrip);if(b.rearRes!=null)o.rearRes*=b.rearRes;if(b.push!=null)o.push*=b.push;return o};
// 存档补全新车型
for(const k of KEYS)if(!save.cars[k])save.cars[k]=defCar();
// ---- 解锁（独立存储，持久）----
const UK='carbrawl_carunlock';let U={own:{},ads:{}};
try{U=Object.assign(U,JSON.parse(localStorage.getItem(UK)||'{}'))}catch(e){}
const usave=()=>{try{localStorage.setItem(UK,JSON.stringify(U))}catch(e){}};
const owned=k=>!SPECIAL[k]||!!U.own[k];
window.__carOwned=owned;const oppKeys=()=>KEYS.filter(k=>!SPECIAL[k]);window.__oppKeys=oppKeys;
function unlockBox(){let el=$('carUnlock');if(!el){el=document.createElement('div');el.id='carUnlock';$('mStage').appendChild(el)}return el}
function refreshUnlock(){const k=gKey,el=unlockBox();
 if(owned(k)){el.innerHTML=SPECIAL[k]?'<span class="cuOk">已解锁</span>':'';el.classList.toggle('hide',!SPECIAL[k]);$('mStart').disabled=false;return}
 const s=SPECIAL[k],n=U.ads[k]||0;el.classList.remove('hide');
 el.innerHTML=`<button class="btn sm" data-cu="coin">🔒 ${ico?ico(20,'cur mini'):''}${s.coin}</button><button class="btn sm adbtn" data-cu="ad">📺 看广告 ${n}/${s.ads}</button>`;
 $('mStart').disabled=true}
let ico=null;try{ico=window.ico||null}catch(e){}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cu]');if(!b)return;const k=gKey,s=SPECIAL[k];if(!s)return;
 if(b.dataset.cu==='coin'){if(save.coins<s.coin){toast('金币不足');return}save.coins-=s.coin;U.own[k]=true;usave();persist();sfx('good');toast(`${s.name} 已解锁`);menuRefresh();refreshUnlock()}
 else showRewardedAd(ok=>{if(!ok){toast(adNoTxt('未看完，没有计入'));return}U.ads[k]=(U.ads[k]||0)+1;if(U.ads[k]>=s.ads){U.own[k]=true;toast(`${s.name} 已解锁`);sfx('good')}usave();refreshUnlock()},'car_unlock')},true);
const _mr=window.menuRefresh;window.menuRefresh=function(){_mr&&_mr();refreshUnlock()};
const _mc=menuCar;menuCar=function(){_mc();refreshUnlock()};
$('mStart').addEventListener('click',e=>{if(!owned(gKey)){e.stopImmediatePropagation();toast('先解锁这辆车')}},true);
// 对手只用基础车型 + 已解锁特殊车型
// ---- 火炮：可选装备（前部）----
PARTS.cannon={n:'火炮',slot:'front',r:'b',mod:{dmg:1.3,mass:1.12,spd:.94},need:TUNE.eco.need.b||20,desc:''};
PARTS.cannon.desc='撞击伤害 +30%，车重 +12%';
// ---- 新场地 ----
const clone=(src,o)=>Object.assign({},JSON.parse(JSON.stringify(MAPS[src])),o);
MAPS.highway=clone('site',{name:'高速路',en:'HIGHWAY',desc:'开阔直道 · 障碍少 · 拼速度',zone:{k:'sand',name:'软沙',n:0,r:[2,3]},obst:['cone','barrel'],deco:'site',shape:'超长方形 · 开阔无遮挡',walls:[],pits:[],logo:'HIGHWAY'});
MAPS.highway.poly=[[-64,-18],[-58,-24],[58,-24],[64,-18],[64,18],[58,24],[-58,24],[-64,18]];
MAPS.mudflat=clone('site',{name:'泥沼',en:'MUDFLAT',desc:'大片泥浆 · 越野车占优',tiles:['#9a7a4e','#8e7046'],line:'#7a5e38',zone:{k:'mud',name:'泥浆',n:14,r:[4,7]},obst:['rock','barrel'],deco:'site',shape:'方形 · 泥浆遍地',walls:[],logo:'MUD'});
MAPS.alley=clone('junk',{name:'窄巷',en:'OLD TOWN',desc:'窄巷多弯 · 拼操控',zone:{k:'oil',name:'油污',n:3,r:[2,3]},shape:'十字窄巷 · 多转角',logo:'ALLEY'});
MAPS.alley.poly=[[-14,-40],[14,-40],[14,-14],[40,-14],[40,14],[14,14],[14,40],[-14,40],[-14,14],[-40,14],[-40,-14],[-14,-14]];
MAPS.snow=clone('ice',{name:'雪原',en:'SNOWFIELD',desc:'结冰路面打滑 · 拼防滑',zone:{k:'oil',name:'冰面',n:8,r:[3,5]},obst:['snow','pine'],deco:'ice',shape:'圆形 · 冰面打滑',walls:[],logo:'SNOW'});
for(const m of ['highway','mudflat','alley','snow'])if(!MAPK.includes(m))MAPK.push(m);
// ---- 新画风：场地边界改成粗描边的黄黑警示护栏 ----
const _dp=drawProp;drawProp=function(p){if(p.type!=='rail')return _dp(p);
 const a=iso(p.x0,p.z0),b=iso(p.x1,p.z1),h=26,t=14;ctx.save();ctx.lineJoin='round';ctx.strokeStyle='#14121a';ctx.lineWidth=4;
 ctx.fillStyle=p.i%2?'#1d1a24':'#ffc21a';ctx.beginPath();ctx.moveTo(a[0],a[1]-h);ctx.lineTo(b[0],b[1]-h);ctx.lineTo(b[0],b[1]-h+t);ctx.lineTo(a[0],a[1]-h+t);ctx.closePath();ctx.fill();ctx.stroke();
 if(p.i%2===0){ctx.fillStyle='#fff3b0';ctx.fillRect(Math.min(a[0],b[0]),Math.min(a[1],b[1])-h+2,Math.abs(b[0]-a[0]),3)}
 ctx.fillStyle='#5b6270';ctx.fillRect(a[0]-4,a[1]-h-5,8,h+5);ctx.strokeRect(a[0]-4,a[1]-h-5,8,h+5);ctx.restore()};
})();
