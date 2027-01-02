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

// v13 debug hitbox overlay, only with ?hitbox=1
if(typeof location!=='undefined' && /(?:\?|&)hitbox=1(?:&|$)/.test(location.search) && typeof render==='function'){
 const _rh=render;
 render=function(){
  _rh.apply(this,arguments);
  if(!running || typeof carOBB!=='function') return;
  ctx.save();
  ctx.setTransform(DPR*Z*camZ*BATTLE_ZOOM,0,0,DPR*Z*camZ*BATTLE_ZOOM,DPR*(W/2),DPR*(H/2+H*.04));
  ctx.translate(-camX,-camY);
  ctx.lineWidth=2;
  ctx.strokeStyle='#00ff88';
  for(const c of cars){
   if(!c.alive) continue;
   const b=carOBB(c), raw=obbCorners(b), cs=[raw[0],raw[1],raw[3],raw[2]];
   ctx.beginPath();
   cs.forEach((q,i)=>{const p=iso(q[0],q[1]); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);});
   ctx.closePath(); ctx.stroke();
  }
  ctx.strokeStyle='#ff3355';
  for(const o of props){
   if(!o.solid) continue;
   const ph = typeof propHit==='function' ? propHit(o) : {x:o.x,z:o.z,r:o.r,box:0};
   ctx.beginPath();
   if(ph.box){
    const cs=[[ph.x-ph.r,ph.z-ph.r],[ph.x+ph.r,ph.z-ph.r],[ph.x+ph.r,ph.z+ph.r],[ph.x-ph.r,ph.z+ph.r]];
    cs.forEach((q,i)=>{const p=iso(q[0],q[1]); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);});
   }else{
    for(let i=0;i<=28;i++){const a=i/28*Math.PI*2; const p=iso(ph.x+Math.cos(a)*ph.r, ph.z+Math.sin(a)*ph.r); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);}
   }
   ctx.closePath();
   ctx.stroke();
  }
  ctx.strokeStyle='#ffe14a';
  ctx.beginPath();
  POLY.forEach((q,i)=>{const p=iso(q[0],q[1]); i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);});
  ctx.closePath(); ctx.stroke();
  ctx.restore();
 };
}


// v13 cel-shaded battle VFX
function vfxInk(){ ctx.strokeStyle='#18181b'; ctx.lineJoin='round'; ctx.lineCap='round'; }
if(typeof drawParts==='function'){
 drawParts=function(){
  const order={ring:0,dust:1,mud:1,smoke:2,deb:3,fire:4,spark:5,flash:6};
  const seq=parts.slice().sort((a,b)=>(order[a.k]??3)-(order[b.k]??3));
  for(const p of seq){
   const [sx,sy0]=iso(p.x,p.z), sy=sy0-(p.y||0)*HK, k=Math.min(1,p.t/p.life);
   ctx.save();
   if(p.k==='spark'){
    const a=Math.atan2((p.vz||0)-(p.vx||0), (p.vx||0)+(p.vz||0));
    const len=7+(p.life-p.t)*10;
    ctx.translate(sx,sy); ctx.rotate(a);
    ctx.globalAlpha=1-k;
    ctx.beginPath(); ctx.moveTo(len,0); ctx.lineTo(0,-3.2); ctx.lineTo(-len*0.45,0); ctx.lineTo(0,3.2); ctx.closePath();
    ctx.fillStyle=p.col||'#ffd23f'; ctx.fill(); vfxInk(); ctx.lineWidth=2.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(len*0.45,0); ctx.lineTo(0,-1.3); ctx.lineTo(-len*0.1,0); ctx.closePath();
    ctx.fillStyle='#fff7c2'; ctx.fill();
   }else if(p.k==='deb'){
    ctx.translate(sx,sy); ctx.rotate(p.rot||0);
    ctx.globalAlpha=1-Math.max(0,k-.7)/.3;
    const s=(p.s||5)*1.6;
    ctx.beginPath(); ctx.moveTo(-s*.6,-s*.35); ctx.lineTo(s*.55,-s*.5); ctx.lineTo(s*.7,s*.25); ctx.lineTo(-s*.2,s*.55); ctx.closePath();
    ctx.fillStyle=p.col||'#8a8175'; ctx.fill(); vfxInk(); ctx.lineWidth=2.4; ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillRect(-s*.35,-s*.28,s*.45,s*.18);
   }else if(p.k==='dust'||p.k==='smoke'||p.k==='mud'){
    const r=(p.s||8)*(p.k==='smoke'?1.7:1.15)*(1+k*(p.k==='dust'?1.5:1.2));
    ctx.globalAlpha=(1-k)*(p.k==='dust'?.85:.9);
    const base=p.k==='mud'?'#6b4423':(p.col||(p.dark?'#5c5666':'#efeae2'));
    const shade=p.k==='mud'?'#3e2714':(p.dark?'#3a3544':'#cfc6b8');
    const blobs=[[0,0,1],[-.45,-.15,.62],[.42,-.08,.58],[.05,-.42,.5]];
    for(const [ox,oy,sc] of blobs){
     ctx.beginPath(); ctx.ellipse(sx+ox*r, sy+oy*r*.7, r*sc, r*sc*.72, 0, 0, 7);
     ctx.fillStyle=base; ctx.fill(); vfxInk(); ctx.lineWidth=2; ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(sx-r*.2, sy-r*.22, r*.38, r*.26, 0, 0, 7);
    ctx.fillStyle=shade; ctx.fill();
   }else if(p.k==='fire'){
    const r=(p.s||12)*1.35*(1-k*.35);
    ctx.globalAlpha=1-k*.85;
    ctx.beginPath();
    ctx.moveTo(sx, sy-r*1.15);
    ctx.quadraticCurveTo(sx+r*.85, sy-r*.2, sx+r*.45, sy+r*.55);
    ctx.quadraticCurveTo(sx, sy+r*.85, sx-r*.5, sy+r*.45);
    ctx.quadraticCurveTo(sx-r*.9, sy-r*.15, sx, sy-r*1.15);
    ctx.fillStyle='#ff7a1a'; ctx.fill(); vfxInk(); ctx.lineWidth=2.4; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx, sy-r*.45);
    ctx.quadraticCurveTo(sx+r*.38, sy+r*.05, sx, sy+r*.42);
    ctx.quadraticCurveTo(sx-r*.38, sy+r*.05, sx, sy-r*.45);
    ctx.fillStyle='#ffe566'; ctx.fill();
   }else if(p.k==='flash'){
    const r=36+k*70;
    ctx.globalAlpha=1-k;
    ctx.translate(sx,sy);
    ctx.beginPath();
    for(let i=0;i<10;i++){
     const a=-Math.PI/2+i*Math.PI/5;
     const rr=i%2?r*.48:r;
     const x=Math.cos(a)*rr, y=Math.sin(a)*rr*.72;
     i?ctx.lineTo(x,y):ctx.moveTo(x,y);
    }
    ctx.closePath();
    ctx.fillStyle='#ffb703'; ctx.fill(); vfxInk(); ctx.lineWidth=3; ctx.stroke();
    ctx.beginPath();
    for(let i=0;i<10;i++){
     const a=-Math.PI/2+i*Math.PI/5;
     const rr=i%2?r*.22:r*.5;
     const x=Math.cos(a)*rr, y=Math.sin(a)*rr*.72;
     i?ctx.lineTo(x,y):ctx.moveTo(x,y);
    }
    ctx.closePath(); ctx.fillStyle='#fff4b0'; ctx.fill();
   }else if(p.k==='ring'){
    const rx=34+k*110, ry=rx/2;
    ctx.globalAlpha=1-k;
    ctx.beginPath(); ctx.ellipse(sx,sy0,rx,ry,0,0,7);
    vfxInk(); ctx.lineWidth=7; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx,sy0,rx,ry,0,0,7);
    ctx.strokeStyle='#ffe08a'; ctx.lineWidth=3.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx,sy0,rx*.72,ry*.72,0,0,7);
    ctx.strokeStyle='#fff6d0'; ctx.lineWidth=2; ctx.stroke();
   }
   ctx.restore();
  }
 };
}
if(typeof speedLines==='function'){
 speedLines=function(){
  const k=Math.min(1,player.dash/.15), n=QL==='low'?8:14, cx=W/2, cy=H/2;
  ctx.save(); ctx.lineCap='round';
  for(let i=0;i<n;i++){
   const a=(i/n)*Math.PI*2+0.2, r0=Math.min(W,H)*.34+((time*700+i*97)%160), l=46+(i%4)*10;
   const x0=cx+Math.cos(a)*r0, y0=cy+Math.sin(a)*r0;
   const x1=cx+Math.cos(a)*(r0+l), y1=cy+Math.sin(a)*(r0+l);
   ctx.globalAlpha=.75*k;
   ctx.strokeStyle='#18181b'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke();
   ctx.strokeStyle=i%2?'#fff4b0':'#7df9ff'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke();
  }
  ctx.restore();
 };
}
if(typeof drawFence==='function'){
 drawFence=function(posts){
  ctx.save();
  ctx.lineJoin='round'; ctx.lineCap='round';
  const pulse=.65+.35*Math.sin(time*6);
  ctx.beginPath();
  posts.forEach((p,i)=>{const y=p[1]-18; i?ctx.lineTo(p[0],y):ctx.moveTo(p[0],y);});
  ctx.strokeStyle='#18181b'; ctx.lineWidth=10; ctx.stroke();
  ctx.strokeStyle='#7c3aed'; ctx.lineWidth=6; ctx.stroke();
  ctx.strokeStyle='rgba(125,249,255,'+pulse+')'; ctx.lineWidth=3; ctx.stroke();
  for(let i=0;i<posts.length;i+=3){
   const p=posts[i];
   ctx.fillStyle='#18181b'; ctx.fillRect(p[0]-4,p[1]-32,8,32);
   ctx.fillStyle='#5b4b8a'; ctx.fillRect(p[0]-2.5,p[1]-30,5,28);
   ctx.beginPath(); ctx.arc(p[0],p[1]-33,4.2,0,7);
   ctx.fillStyle='#7df9ff'; ctx.fill(); ctx.strokeStyle='#18181b'; ctx.lineWidth=2; ctx.stroke();
  }
  ctx.restore();
 };
}
if(typeof boom==='function'){
 const _boom=boom;
 boom=function(x,z,col){
  _boom(x,z,col);
  try{
   const p=iso(x,z);
   skx.save();
   skx.globalAlpha=.45;
   skx.fillStyle='#2a2118';
   skx.beginPath(); skx.ellipse(p[0]*FSC+floor.ox, p[1]*FSC+floor.oy, 22*FSC, 11*FSC, 0, 0, 7); skx.fill();
   skx.restore();
  }catch(e){}
 };
}


// v13 panoramic map thumbnails from the real arena floor + props
const PANOTHUMB={}; window.__clearPanoThumb=()=>{for(const k in PANOTHUMB)delete PANOTHUMB[k]};
mapThumb=function(mk){
 if(PANOTHUMB[mk]) return PANOTHUMB[mk];
 const prev={mk:mapKey, props, floor, skid, skx, AR, SC, POLY, ZC, zoneR, AR_EXT, FSC, MAP, gzones};
 try{
  buildArena(mk, 38);
  const c=mkC(480,280), x=c.getContext('2d');
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  const consider=(px,pz,pad)=>{const p=iso(px,pz); x0=Math.min(x0,p[0]-pad); x1=Math.max(x1,p[0]+pad); y0=Math.min(y0,p[1]-pad*1.6); y1=Math.max(y1,p[1]+pad);};
  for(const q of POLY) consider(q[0],q[1],8);
  for(const p of props){
   if(p.type==='rail'){consider(p.x0,p.z0,3); consider(p.x1,p.z1,3);}
   else consider(p.x,p.z,p.deco?4:3);
  }
  const pad=10;
  const k=Math.min((480-pad*2)/(x1-x0),(280-pad*2)/(y1-y0));
  const tx=240-(x0+x1)/2*k, ty=140-(y0+y1)/2*k;
  x.fillStyle=(MAP.out&&MAP.out[0])||'#cbb892';
  x.fillRect(0,0,480,280);
  // floor pixels: iso * FSC + origin
  const sx=floor.ox + x0*FSC, sy=floor.oy + y0*FSC;
  const sw=(x1-x0)*FSC, sh=(y1-y0)*FSC;
  x.imageSmoothingEnabled=true;
  x.drawImage(floor, sx, sy, sw, sh, tx+x0*k, ty+y0*k, (x1-x0)*k, (y1-y0)*k);
  const old=ctx;
  ctx=x;
  x.save();
  x.setTransform(k,0,0,k,tx,ty);
  const list=props.filter(p=>!p.baked).slice().sort((a,b)=>{
   const ay=a.type==='rail'?iso(a.x,a.z)[1]:iso(a.x,a.z)[1];
   const by=iso(b.x,b.z)[1];
   return ay-by;
  });
  for(const p of list) drawProp(p);
  x.restore();
  ctx=old;
  PANOTHUMB[mk]=c;
  return c;
 }catch(e){
  console.warn('pano', mk, e);
  return PANOTHUMB[mk]=mkC(480,280);
 }finally{
  mapKey=prev.mk; props=prev.props; floor=prev.floor; skid=prev.skid; skx=prev.skx;
  AR=prev.AR; SC=prev.SC; POLY=prev.POLY; ZC=prev.ZC; zoneR=prev.zoneR; AR_EXT=prev.AR_EXT; FSC=prev.FSC; MAP=prev.MAP; gzones=prev.gzones;
 }
};


// v13 cel ambient / weather
if(typeof ambDraw==='function'){
 ambDraw=function(){
  const key=MODE==='ring'?'ring':MODE==='race'?'track':MAP.deco,[ty]=AK[key]||AK.site,w=W+80,h=H+80,par=T.amb.par;
  ctx.save(); ctx.lineJoin='round';
  for(const p of AMB){
   let x,y;
   if(ty==='sand'){
    x=((p.x*w-time*(220+p.v*160)-camX*par)%w+w)%w-40; y=((p.y*h+Math.sin(time*.7+p.ph)*8-camY*par*.5)%h+h)%h-40;
    ctx.globalAlpha=.55; ctx.strokeStyle='#18181b'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+16+p.s*18,y+3); ctx.stroke();
    ctx.strokeStyle='#f6e2b0'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+16+p.s*18,y+3); ctx.stroke();
   }else if(ty==='snow'){
    x=((p.x*w+Math.sin(time*.9+p.ph)*24-time*30-camX*par)%w+w)%w-40; y=((p.y*h+time*(30+p.v*30)-camY*par)%h+h)%h-40;
    const r=2.2+p.s*2.2; ctx.globalAlpha=.9;
    ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fillStyle='#ffffff'; ctx.fill(); ctx.strokeStyle='#18181b'; ctx.lineWidth=1.6; ctx.stroke();
    ctx.beginPath(); ctx.arc(x-r*.25,y-r*.25,r*.35,0,7); ctx.fillStyle='#d7ecfb'; ctx.fill();
   }else if(ty==='ember'){
    x=((p.x*w+Math.sin(time*1.3+p.ph)*14-camX*par)%w+w)%w-40; y=((p.y*h-time*(26+p.v*40)-camY*par)%h+h)%h-40;
    const r=2+p.s*1.6; ctx.globalAlpha=.85;
    ctx.beginPath(); ctx.moveTo(x,y-r*1.4); ctx.lineTo(x+r,y); ctx.lineTo(x,y+r*1.2); ctx.lineTo(x-r,y); ctx.closePath();
    ctx.fillStyle=key==='ring'?'#7df9ff':'#ff9a3c'; ctx.fill(); ctx.strokeStyle='#18181b'; ctx.lineWidth=1.6; ctx.stroke();
   }else if(ty==='smoke'){
    x=((p.x*w+time*(8+p.v*6)-camX*par*.7)%w+w)%w-40; y=((p.y*h-time*(6+p.v*5)-camY*par*.7)%h+h)%h-40;
    const r=8+p.s*10; ctx.globalAlpha=.28;
    ctx.beginPath(); ctx.ellipse(x,y,r,r*.62,0,0,7); ctx.fillStyle='#d9d3cb'; ctx.fill(); ctx.strokeStyle='#18181b'; ctx.lineWidth=2; ctx.stroke();
   }else{
    x=((p.x*w+time*(10+p.v*14)-camX*par)%w+w)%w-40; y=((p.y*h+Math.sin(time*.8+p.ph)*10-time*4-camY*par)%h+h)%h-40;
    const r=1.8+p.s*1.8; ctx.globalAlpha=.7;
    ctx.beginPath(); ctx.ellipse(x,y,r*1.3,r*.8,0,0,7); ctx.fillStyle='#f3e6c8'; ctx.fill(); ctx.strokeStyle='#18181b'; ctx.lineWidth=1.4; ctx.stroke();
   }
  }
  ctx.restore();
 };
}
if(typeof evScreen==='function'){
 const _ev=evScreen;
 evScreen=function(){
  const e=S.ev;
  if(e&&e.k==='rain'){
   ctx.save();
   ctx.fillStyle='rgba(30,50,90,'+(.12*Math.min(1,e.t/.8,(e.dur-e.t)/.8+.2))+')';
   ctx.fillRect(0,0,W,H);
   ctx.lineCap='round';
   for(let i=0;i<T.ev.track.drops;i++){
    const x=((i*89.7+time*140)%(W+60))-30, y=((i*61.3+time*620*(1+i%3*.15))%(H+40))-20;
    ctx.strokeStyle='#18181b'; ctx.lineWidth=3.2; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-5,y+16); ctx.stroke();
    ctx.strokeStyle='#d7efff'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-5,y+16); ctx.stroke();
   }
   ctx.restore();
   return;
  }
  _ev();
 };
}

})();
