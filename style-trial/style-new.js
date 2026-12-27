// 新画风试玩版 v2：卡通粗描边赛璐璐美术、素灰基本盘、4 基础 + 4 特殊车型、9 张无缝主题场地
(()=>{
// ---- 1. 车型：素灰默认、普通命名、各自侧重 ----
Object.assign(CARS.fang,{name:'跑车',en:'SPORTS',tag:'跑车 · 速度',desc:'速度和加速最高，直道占优，车轻血薄',col:'#9aa0a8',col2:'#5d6470'});
Object.assign(CARS.beast,{name:'越野车',en:'OFFROAD',tag:'越野 · 地形',desc:'泥地软沙几乎不减速，抓地稳',col:'#9aa0a8',col2:'#5d6470',terr:.35});
Object.assign(CARS.tyrant,{name:'装甲车',en:'ARMOR',tag:'装甲 · 重型',desc:'血厚车重撞击狠；基础款不带炮',col:'#9aa0a8',col2:'#5d6470'});
CARS.sedan={name:'轿车',en:'SEDAN',tag:'轿车 · 均衡',desc:'操控最灵巧，窄巷多弯占优',col:'#9aa0a8',col2:'#5d6470',hp:115,mass:1.1,spd:16.5,acc:18,turn:4.0,dmg:1.0,wb:2.8};
const SPECIAL={
 pickup:{name:'皮卡',tag:'特殊 · 皮卡',desc:'车尾结实，被追尾减伤，推力强',hp:140,mass:1.6,spd:15,acc:15,turn:2.9,dmg:1.15,wb:2.9,rearRes:.6,push:1.2,coin:1500,ads:4},
 truck:{name:'卡车',tag:'特殊 · 卡车',desc:'最重，正面撞击和推力最强',hp:190,mass:2.6,spd:12,acc:10,turn:2.1,dmg:1.4,wb:3.2,push:1.4,coin:2500,ads:6},
 bus:{name:'巴士',tag:'特殊 · 巴士',desc:'血量最高，体积大耐撞',hp:220,mass:2.3,spd:12.5,acc:11,turn:2.0,dmg:1.1,wb:3.4,coin:3000,ads:8},
 van:{name:'面包车',tag:'特殊 · 面包车',desc:'灵活皮实，防滑和转向均衡',hp:130,mass:1.4,spd:15.5,acc:17,turn:3.7,dmg:1.0,wb:2.8,iceGrip:.5,coin:1200,ads:3}};
for(const [k,v] of Object.entries(SPECIAL))CARS[k]={en:k.toUpperCase(),col:'#9aa0a8',col2:'#5d6470',...v};
// 精准尾灯坐标（贴合 3D 新模型车尾）
Object.assign(TAIL,{
 fang:[2.08,.64,.66],sedan:[2.10,.64,.70],beast:[1.98,.76,.94],tyrant:[2.18,.78,1.00],
 pickup:[2.22,.80,.96],truck:[2.36,.82,.72],bus:[2.54,.76,.88],van:[2.14,.76,.86]
});
for(const k of Object.keys(CARS))if(!KEYS.includes(k))KEYS.push(k);
// 车型特性生效
const _cs=carStats;carStats=function(k,cs){const o=_cs(k,cs);const b=CARS[k];if(b.terr!=null)o.terr=Math.min(o.terr,b.terr);if(b.iceGrip!=null)o.iceGrip=Math.max(o.iceGrip,b.iceGrip);if(b.rearRes!=null)o.rearRes*=b.rearRes;if(b.push!=null)o.push*=b.push;return o};
for(const k of KEYS)if(!save.cars[k])save.cars[k]=defCar();

// ---- 2. 特殊车型解锁（独立存档键，支持金币或激励广告）----
const UK=window.__unlockAll?'car_brawl_trial_v4_unlock_all_cars':'car_brawl_trial_v2_unlock';let U={own:{},ads:{}};
try{U=Object.assign(U,JSON.parse(localStorage.getItem(UK)||'{}'))}catch(e){}
const usave=()=>{try{localStorage.setItem(UK,JSON.stringify(U))}catch(e){}};
const owned=k=>!SPECIAL[k]||!!U.own[k];
window.__carOwned=owned;const oppKeys=()=>KEYS.filter(k=>!SPECIAL[k]||U.own[k]);window.__oppKeys=oppKeys;
function unlockBox(){let el=$('carUnlock');if(!el){el=document.createElement('div');el.id='carUnlock';$('mStage').appendChild(el)}return el}
function refreshUnlock(){const k=gKey,el=unlockBox();
 if(owned(k)){el.innerHTML='';el.classList.add('hide');$('mStart').disabled=false;return}
 const s=SPECIAL[k],n=U.ads[k]||0;el.classList.remove('hide');
 el.innerHTML=`<button class="btn sm cuCoin" data-cu="coin">🔒 🪙 ${s.coin}</button><button class="btn sm adbtn" data-cu="ad">📺 广告解锁 ${n}/${s.ads}</button>`;
 $('mStart').disabled=true}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cu]');if(!b)return;const k=gKey,s=SPECIAL[k];if(!s)return;
 if(b.dataset.cu==='coin'){if(save.coins<s.coin){toast('金币不足');return}save.coins-=s.coin;U.own[k]=true;usave();persist();track('car_unlock',{car:k,by:'coin'});sfx('good');toast(`${s.name} 已解锁！`);menuRefresh();refreshUnlock()}
 else showRewardedAd(ok=>{if(!ok){toast(adNoTxt('未看完，没有计入'));return}U.ads[k]=(U.ads[k]||0)+1;if(U.ads[k]>=s.ads){U.own[k]=true;toast(`${s.name} 已解锁！`);sfx('good')}usave();refreshUnlock()},'car_unlock')},true);
const _mr=window.menuRefresh;window.menuRefresh=function(){_mr&&_mr();refreshUnlock()};
const _mc=menuCar;menuCar=function(){_mc();refreshUnlock()};
$('mStart').addEventListener('click',e=>{if(!owned(gKey)){e.stopImmediatePropagation();toast('请先解锁这辆特殊车型')}},true);

// ---- 3. 火炮：可选装备（基础装甲车默认不带）----
PARTS.cannon={n:'火炮',slot:'front',r:'b',mod:{dmg:1.3,mass:1.12,spd:.94},need:TUNE.eco.need.b||20,desc:'撞击伤害 +30%，车重 +12%'};

// ---- 4. 9 张主题场地（差异化地形，让各类车型发挥优势）----
const clone=(src,o)=>Object.assign({},JSON.parse(JSON.stringify(MAPS[src])),o);
MAPS.site.out=['#c9a673','#be9963','#a57f4b'];MAPS.site.tiles=['#dfd8c8','#d8d0be'];MAPS.site.rail=['#ffc300','#1d1a24'];
MAPS.junk.out=['#7c6c56','#6f604b','#5a4d3c'];MAPS.junk.tiles=['#9c9488','#928a7e'];MAPS.junk.rail=['#c46233','#6c727c'];
MAPS.desert.out=['#d79c52','#cb8d42','#b37530'];MAPS.desert.tiles=['#f1cf88','#e9c57a'];MAPS.desert.rail=['#9b6333','#d6a566'];
if(MAPS.ice){MAPS.ice.out=['#d4e9f7','#c4dff2','#a6cce8'];MAPS.ice.tiles=['#9fd7f5','#92cef0'];MAPS.ice.rail=['#f4fbff','#4a9ad4']}
if(MAPS.factory){MAPS.factory.out=['#2b435c','#24384e','#1b2b3d'];MAPS.factory.tiles=['#607184','#566678'];MAPS.factory.rail=['#ffc300','#1d1a24']}

MAPS.highway=clone('site',{name:'高速路',en:'HIGHWAY',desc:'开阔直道 · 障碍少 · 跑车占优',out:['#659956','#5a8d4c','#4b7a3f'],tiles:['#505868','#4b5362'],line:'#434a58',speck:['#5c6576','#454c5a'],rail:['#dce2ea','#6b7482'],paint:'#ffffffdd',zone:{k:'sand',name:'路肩',n:0,r:[2,3]},obst:['cone','barrel'],deco:'site',shape:'超长直道 · 极速对决',walls:[],pits:[],logo:'HIGHWAY'});
MAPS.highway.poly=[[-64,-18],[-58,-24],[58,-24],[64,-18],[64,18],[58,24],[-58,24],[-64,18]];

MAPS.mudflat=clone('site',{name:'泥沼',en:'MUDFLAT',desc:'大片泥浆 · 越野车占优',out:['#6e7d46','#62703d','#525f32'],tiles:['#a88656','#9f7e50'],line:'#8c6d42',speck:['#b89664','#8c6d42'],rail:['#8b5e34','#3c2b1a'],paint:'#e8d5a8aa',zone:{k:'mud',name:'深泥',n:14,r:[4,7]},obst:['rock','barrel'],deco:'site',shape:'开阔泥地 · 越野主场',walls:[],pits:[],logo:'MUD'});

MAPS.alley=clone('junk',{name:'窄巷',en:'OLD TOWN',desc:'十字窄巷 · 多转角 · 轿车/面包车占优',out:['#b9b5aa','#aca89d','#949085'],tiles:['#565c6b','#505664'],line:'#464c5a',speck:['#636a7a','#484e5c'],rail:['#e06d3b','#343844'],paint:'#ffd23fcc',zone:{k:'oil',name:'油污',n:4,r:[2,3.2]},obst:['barrel','block'],deco:'junk',shape:'十字窄巷 · 灵巧走位',walls:[],logo:'ALLEY'});
MAPS.alley.poly=[[-15,-40],[15,-40],[15,-15],[40,-15],[40,15],[15,15],[15,40],[-15,40],[-15,15],[-40,15],[-40,-15],[-15,-15]];

MAPS.snow=clone('ice',{name:'雪原',en:'SNOWFIELD',desc:'雪地冰斑 · 易打滑 · 防滑占优',out:['#c9dfee','#bad4e6','#a2c2d9'],tiles:['#eef5fb','#e6f0f8'],line:'#d4e4f2',speck:['#ffffff','#d8e8f5'],rail:['#ff6b4a','#ffffff'],paint:'#5da7dbcc',zone:{k:'oil',name:'冰面',n:8,r:[3,5]},obst:['snow','pine'],deco:'ice',shape:'开阔雪原 · 冰面飘移',walls:[],logo:'SNOW'});

for(const m of ['highway','mudflat','alley','snow'])if(!MAPK.includes(m))MAPK.push(m);

// ---- 5. 无缝卡通赛璐璐地面烘焙（彻底去除丑陋菱形格与接缝）----
function clipPoly(x,P){x.beginPath();P.forEach((q,i)=>{const p=iso(q[0],q[1]);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});x.closePath()}
function strokePoly(x,P,st,lw,dash){x.save();clipPoly(x,P);x.strokeStyle=st;x.lineWidth=lw;x.setLineDash(dash||[]);x.lineJoin='round';x.stroke();x.restore()}

buildFloor=function(){
 const ext=AR_EXT+14,w=Math.ceil(ext*2*Math.SQRT2*K*FSC)+8,h=Math.ceil(ext*2*Math.SQRT2*K*FSC)+8;
 floor=mkC(w,h);skid=mkC(w,h);skx=skid.getContext('2d');
 const x=floor.getContext('2d');x.translate(w/2,h/2);x.scale(FSC,FSC);
 const M=MAP,W2=w/FSC,H2=h/FSC,mk=mapKey;

 // A. 场外背景（柔和渐变 + 有机色块，绝无生硬拼接）
 const og=x.createLinearGradient(-W2/2,-H2/2,W2/2,H2/2);
 og.addColorStop(0,M.out[1]||M.out[0]);og.addColorStop(.55,M.out[0]);og.addColorStop(1,M.out[2]||M.out[0]);
 x.fillStyle=og;x.fillRect(-W2/2,-H2/2,W2,H2);
 for(let i=0;i<70;i++){
  const rx=rnd(40,150),ry=rx*.5,px=rnd(-W2/2,W2/2),py=rnd(-H2/2,H2/2);
  x.fillStyle=i%2?M.out[1]:M.out[2];x.globalAlpha=.28;
  x.beginPath();x.ellipse(px,py,rx,ry,0,0,7);x.fill();
 }
 x.globalAlpha=1;

 // B. 场地外缘描边厚底座（卡通立面感）
 const off=d=>POLY.map(([px,pz])=>{const cx=px-ZC[0],cz=pz-ZC[1],L=Math.hypot(cx,cz)||1;return[px+cx/L*d,pz+cz/L*d]});
 const P_OUT=off(2.4);
 x.save();x.translate(0,10);clipPoly(x,P_OUT);x.fillStyle='rgba(20,18,26,.28)';x.fill();x.restore();
 clipPoly(x,P_OUT);x.fillStyle=M.out[2]||'#3b3844';x.fill();x.strokeStyle='#14121a';x.lineWidth=7;x.lineJoin='round';x.stroke();

 // C. 场地内部无缝主题地面（裁剪在多边形内）
 x.save();clipPoly(x,off(1.6));x.clip();
 const bg=x.createLinearGradient(-W2*.35,-H2*.35,W2*.35,H2*.35);
 bg.addColorStop(0,M.tiles[0]);bg.addColorStop(1,M.tiles[1]||M.tiles[0]);
 x.fillStyle=bg;x.fillRect(-W2/2,-H2/2,W2,H2);

 // 按地图主题绘制专属卡通地面细节（无通用棋盘格！）
 if(mk==='highway'){
  // 城市高速路：深灰沥青 + 双向双黄实线 + 白色虚线车道 + 路肩实线
  x.strokeStyle='#f5c42e';x.lineWidth=5;
  for(const dz of [-1.2,1.2]){const a=iso(-62*SC,dz*SC),b=iso(62*SC,dz*SC);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
  x.strokeStyle='#ffffffdd';x.lineWidth=4;x.setLineDash([28,22]);
  for(const dz of [-9.5,9.5]){const a=iso(-60*SC,dz*SC),b=iso(60*SC,dz*SC);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
  x.setLineDash([]);
 }else if(mk==='alley'){
  // 城市窄巷：沥青十字街 + 斑马线 + 人行道边石
  x.strokeStyle='#ffffffcc';x.lineWidth=4;x.setLineDash([20,18]);
  for(const [x0,z0,x1,z1] of [[0,-36,0,36],[-36,0,36,0]]){const a=iso(x0*SC,z0*SC),b=iso(x1*SC,z1*SC);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
  x.setLineDash([]);
  // 十字路口四条斑马线
  x.strokeStyle='#f4f6fa';x.lineWidth=7;
  for(const s of [-1,1]){
   for(let k=-3;k<=3;k++){
    let a=iso(k*3.2*SC,s*13*SC),b=iso(k*3.2*SC,s*16.5*SC);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
    a=iso(s*13*SC,k*3.2*SC);b=iso(s*16.5*SC,k*3.2*SC);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
   }
  }
 }else if(mk==='site'||mk==='factory'){
  // 工地/工厂：大块混凝土/钢板伸缩缝（每 10 单位一条柔和缝线，绝不杂乱）
  x.strokeStyle=mk==='factory'?'rgba(20,28,38,.32)':'rgba(130,120,104,.28)';x.lineWidth=2.5;
  const stp=10,cnt=Math.ceil(ext/stp);
  for(let i=-cnt;i<=cnt;i++){
   let a=iso(i*stp,-ext),b=iso(i*stp,ext);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
   a=iso(-ext,i*stp);b=iso(ext,i*stp);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
  }
  if(mk==='factory'){
   // 工厂铆钉点 + 警示区
   x.fillStyle='rgba(20,28,38,.25)';
   for(let i=-cnt;i<=cnt;i++)for(let j=-cnt;j<=cnt;j++){const p=iso(i*stp+1.2,j*stp+1.2);x.beginPath();x.arc(p[0],p[1],2.5,0,7);x.fill()}
  }
 }else if(mk==='ice'||mk==='snow'){
  // 冰湖/雪原：斜向卡通高光条纹 + 浅蓝冰纹
  x.save();x.fillStyle=mk==='ice'?'rgba(255,255,255,.26)':'rgba(175,212,240,.25)';
  for(let i=-6;i<=6;i++){
   const p=iso(i*14,-ext);x.beginPath();x.moveTo(p[0]-22,p[1]-200);x.lineTo(p[0]+22,p[1]-200);x.lineTo(p[0]-360,p[1]+900);x.lineTo(p[0]-404,p[1]+900);x.closePath();x.fill();
  }
  x.restore();
 }else if(mk==='desert'){
  // 沙漠：柔和风蚀沙纹 + 暖色沙斑
  for(let i=0;i<24;i++){const q=randIn(3),p=iso(q[0],q[1]);x.fillStyle='rgba(210,152,72,.22)';x.beginPath();x.ellipse(p[0],p[1],rnd(45,110),rnd(18,45),0,0,7);x.fill()}
  for(let i=0;i<36;i++){const q=randIn(3),p=iso(q[0],q[1]);x.strokeStyle='rgba(196,136,56,.45)';x.lineWidth=2.5;x.beginPath();x.ellipse(p[0],p[1],rnd(22,48),rnd(7,14),0,Math.PI*1.12,Math.PI*1.88);x.stroke()}
 }else if(mk==='mudflat'||mk==='junk'){
  // 泥沼/废车场：有机土斑 + 轮胎压痕
  for(let i=0;i<30;i++){const q=randIn(3),p=iso(q[0],q[1]);x.fillStyle=mk==='mudflat'?'rgba(96,68,36,.22)':'rgba(64,58,50,.22)';x.beginPath();x.ellipse(p[0],p[1],rnd(36,90),rnd(16,40),0,0,7);x.fill()}
 }

 // 中央工棚地基坑（工地专属）
 for(const pit of M.pits||[]){
  const P=pit.map(([a,b])=>iso(a*SC,b*SC));
  x.fillStyle='#a89f8e';x.beginPath();P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();
  x.strokeStyle='#14121a';x.lineWidth=6;x.stroke();
  x.strokeStyle='#ffc300';x.lineWidth=4;x.setLineDash([16,12]);x.stroke();x.setLineDash([]);
 }

 // 沙漠高台（粗黑描边卡通台地）
 for(const [mx2,mz2,mr] of M.mesas||[]){
  const c=iso(mx2*SC,mz2*SC),rx=mr*SC*K*Math.SQRT2,ry=rx/2;
  x.fillStyle='#9e6530';x.strokeStyle='#14121a';x.lineWidth=4;
  x.beginPath();x.ellipse(c[0],c[1]+16,rx,ry,0,0,7);x.fill();x.stroke();
  x.fillStyle='#f6d998';x.beginPath();x.ellipse(c[0],c[1],rx,ry,0,0,7);x.fill();x.stroke();
  x.strokeStyle='#d4a65a';x.lineWidth=2.5;x.beginPath();x.ellipse(c[0],c[1],rx*.72,ry*.72,0,0,7);x.stroke();
 }

 // 地形区域（泥浆/油污/软沙/冰面）——统一加粗黑描边与卡通高光
 for(const g of gzones){
  const p=iso(g.x,g.z),rx=g.r*K*Math.SQRT2,ry=rx/2;x.save();
  if(MAP.zone.k==='mud'){
   x.fillStyle='#6b4928';x.strokeStyle='#14121a';x.lineWidth=3.5;
   x.beginPath();x.ellipse(p[0],p[1],rx,ry,0,0,7);x.fill();x.stroke();
   x.fillStyle='#8c6239';x.beginPath();x.ellipse(p[0]-rx*.08,p[1]-ry*.08,rx*.76,ry*.72,0,0,7);x.fill();
   x.fillStyle='rgba(255,245,220,.30)';x.beginPath();x.ellipse(p[0]-rx*.32,p[1]-ry*.32,rx*.26,ry*.14,0,0,7);x.fill();
  }else if(MAP.zone.k==='oil'){
   if(mk==='snow'||mk==='ice'){
    // 雪原/冰湖的结冰滑面
    x.fillStyle='#8ad0f8';x.strokeStyle='#357ab8';x.lineWidth=3;
    x.beginPath();x.ellipse(p[0],p[1],rx,ry,0,0,7);x.fill();x.stroke();
    x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(p[0]-rx*.24,p[1]-ry*.26,rx*.34,ry*.16,-.15,0,7);x.fill();
   }else{
    x.fillStyle='#231e2c';x.strokeStyle='#14121a';x.lineWidth=3;
    x.beginPath();x.ellipse(p[0],p[1],rx,ry,0,0,7);x.fill();x.stroke();
    x.strokeStyle='#52d6ff';x.lineWidth=3;x.beginPath();x.ellipse(p[0]-rx*.12,p[1]-ry*.12,rx*.52,ry*.42,0,Math.PI*1.05,Math.PI*1.85);x.stroke();
    x.strokeStyle='#ff66cc';x.lineWidth=2.5;x.beginPath();x.ellipse(p[0]+rx*.08,p[1]+ry*.08,rx*.34,ry*.28,0,0.2,1.3);x.stroke();
   }
  }else if(MAP.zone.k==='sand'){
   x.fillStyle='#f8e3ab';x.strokeStyle='#c99d50';x.lineWidth=2.5;
   x.beginPath();x.ellipse(p[0],p[1],rx,ry,0,0,7);x.fill();x.stroke();
   x.strokeStyle='#d4a654';x.lineWidth=2;for(let k=-1;k<=1;k++){x.beginPath();x.ellipse(p[0],p[1]+k*8,rx*.65,ry*.28,0,Math.PI*1.15,Math.PI*1.85);x.stroke()}
  }
  x.restore();
 }

 // 内边界标线与中心圈
 strokePoly(x,off(-1.2),M.paint,4,[18,12]);
 strokePoly(x,scaleP(POLY,ZC,10/AR),M.paint,3.5,[8,8]);
 x.restore();

 // 场地边缘粗黑轮廓线
 strokePoly(x,off(1.6),'#14121a',5);
 floor.ox=w/2;floor.oy=h/2;
};

// ---- 6. 卡通粗描边道具（护栏沿等距斜线高光 + 木箱/油桶/巨石增强）----
const _dp=drawProp;
drawProp=function(p){
 const [sx,sy]=iso(p.x,p.z),s=p.s||1;
 if(p.type==='rail'){
  const a=iso(p.x0,p.z0),b=iso(p.x1,p.z1),h=24,t=13;
  ctx.save();ctx.lineJoin='round';ctx.strokeStyle='#14121a';ctx.lineWidth=3.5;
  const col=MAP.rail[p.i%2];
  // 护栏主体（精确跟随等距斜线）
  ctx.fillStyle=col;
  ctx.beginPath();ctx.moveTo(a[0],a[1]-h);ctx.lineTo(b[0],b[1]-h);ctx.lineTo(b[0],b[1]-h+t);ctx.lineTo(a[0],a[1]-h+t);ctx.closePath();ctx.fill();ctx.stroke();
  // 顶部亮边（沿等距斜线，绝不是水平矩形）
  if(p.i%2===0){
   ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2.5;
   ctx.beginPath();ctx.moveTo(a[0],a[1]-h+3);ctx.lineTo(b[0],b[1]-h+3);ctx.stroke();
  }
  // 护栏立柱
  ctx.fillStyle='#5c6473';ctx.strokeStyle='#14121a';ctx.lineWidth=3;
  ctx.fillRect(a[0]-4,a[1]-h-4,8,h+5);ctx.strokeRect(a[0]-4,a[1]-h-4,8,h+5);
  ctx.restore();return;
 }
 if(p.type==='block'){
  shadow(sx+4,sy+4,40*s,18*s,.35);
  if(mapKey==='alley'||mapKey==='site'){
   // 参考图同款卡通木箱 / 水泥块（粗黑描边 + 叉纹）
   const isCrate=(p.seed>.45);
   if(isCrate){
    isoBox(p.x,p.z,1.4*s,1.4*s,1.5*s,'#c98a4b','#8f5928','#ad6f35');
   }else{
    isoBox(p.x,p.z,1.5*s,1.1*s,1.3*s,'#e0dcd2','#a8a398','#c4bfb4');
    const t=iso(p.x,p.z);ctx.fillStyle='#ffc300';ctx.strokeStyle='#14121a';ctx.lineWidth=2;
    ctx.fillRect(t[0]-14*s,t[1]-1.3*s*HK+4,28*s,6*s);ctx.strokeRect(t[0]-14*s,t[1]-1.3*s*HK+4,28*s,6*s);
   }
   return;
  }
 }
 if(p.type==='barrel'){
  shadow(sx+3,sy+3,19*s,9*s,.38);
  const h=34*s,r=13.5*s;
  ctx.save();ctx.lineJoin='round';
  // 粗黑底框
  ctx.fillStyle='#14121a';
  ctx.beginPath();ctx.roundRect(sx-r-3,sy-h-3,2*r+6,h+6,6);ctx.fill();
  ctx.beginPath();ctx.ellipse(sx,sy,r+3,r/2+3,0,0,7);ctx.fill();
  // 双色赛璐璐桶身（无渐变糊感，清爽分块）
  const bodyCol=p.seed<.33?'#e8453c':p.seed<.66?'#2e86de':'#ff8a1f';
  const darkCol=p.seed<.33?'#b52a22':p.seed<.66?'#1d5fa3':'#cc640c';
  ctx.fillStyle=bodyCol;ctx.fillRect(sx-r,sy-h,2*r,h);
  ctx.beginPath();ctx.ellipse(sx,sy,r,r/2,0,0,Math.PI);ctx.fill();
  ctx.fillStyle=darkCol;ctx.fillRect(sx+r*.15,sy-h,r*.85,h);
  // 白色安全反光条
  ctx.fillStyle='#ffffff';ctx.fillRect(sx-r,sy-h*.60,2*r,5.5*s);ctx.fillRect(sx-r,sy-h*.30,2*r,5.5*s);
  // 桶盖
  ctx.fillStyle=bodyCol;ctx.strokeStyle='#14121a';ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(sx,sy-h,r,r/2,0,0,7);ctx.fill();ctx.stroke();
  ctx.restore();return;
 }
 return _dp(p);
};

// ---- 7. v12: 车库配件一键直接安装（免二次确认）+ 简洁提示 ----
if(!window.__v12OneTapBound){
 window.__v12OneTapBound=true;
 const gar=$('garage');
 if(gar){
  gar.addEventListener('click',e=>{
   const btn=e.target.closest('button[data-sel]');
   if(!btn||btn.disabled)return;
   const sl=btn.dataset.sel,id=btn.dataset.id||null;
   if(id&&!save.owned[id])return; // 未拥有仍走默认展示合成提示
   e.stopImmediatePropagation();
   const cs=save.cars[gKey],old=cs.equip[sl]||null;
   if(old===id){gSel=null;renderGarage();return}
   cs.equip[sl]=id;
   persist();
   sfx('good');
   toast(id?(old?'已换上 '+PARTS[id].n:'已装上 '+PARTS[id].n):'已卸下 '+PARTS[old].n);
   gSel=null;
   renderGarage();
  },true);
 }
 if(typeof renderGarage==='function'&&!window.__v12WrapRG){
  window.__v12WrapRG=true;
  const _rg=renderGarage;
  renderGarage=function(){
   _rg.apply(this,arguments);
   const garEl=$('garage');
   if(!garEl)return;
   garEl.querySelectorAll('.gdesc').forEach(el=>{
    if(el.textContent.includes('查看属性对比'))el.textContent='点一下直接装上，点空槽卸下';
   });
   const gd=garEl.querySelector('.gguide');
   if(gd&&gd.textContent.includes('看属性对比后点【装备】')){
    gd.textContent=gd.textContent.replace('看属性对比后点【装备】','点一下直接装上');
   }
  };
 }
}
})();
