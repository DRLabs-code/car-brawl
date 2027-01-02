// 全量新画风美术引擎 v3：8 款原画车型（8 方向 + 精准车身蒙版 + 车灯/车轮动效）+ 9 张无缝手绘地图 + 27 套描边道具/地面贴花 + 统一 footY 前后遮挡
(()=>{
const V='?v=42';
const BASE_PATH='sprites/slice/';
const CAR_KEYS=['fang','sedan','beast','tyrant','pickup','truck','bus','van'];
const MAP_KEYS=['site','junk','desert','ice','factory','highway','mudflat','alley','snow'];

const CAR_META={"fang":{"3":{"brake":[[-67.4,-1.5]],"rev":[[-64,0.5]]},"4":{"brake":[[-48.8,13.6]],"rev":[[-48.8,13.6]]},"5":{"brake":[[-35.5,21.2],[35.6,21.3]],"rev":[[-23.1,21.2],[23.2,21.3]]},"6":{"brake":[[48.8,13.6]],"rev":[[48.8,13.6]]},"7":{"brake":[[66.4,-1.5]],"rev":[[63.1,0.5]]}},"sedan":{"3":{"brake":[[-91.6,0.1]],"rev":[[-87,2.1]]},"4":{"brake":[[-49.9,13.4],[88.2,-33]],"rev":[[-25.7,5.3],[64,-24.9]]},"5":{"brake":[[-36.6,21.4],[37.5,21.2]],"rev":[[-23.6,21.4],[24.5,21.2]]},"6":{"brake":[[-88.2,-33],[49.9,13.4]],"rev":[[-64,-24.9],[25.7,5.3]]},"7":{"brake":[[90.6,0.1]],"rev":[[86.1,2.1]]}},"beast":{"3":{"brake":[[-69.6,3.3]],"rev":[[-66.1,5.3]]},"4":{"brake":[[-90.1,-5.1],[-35.1,10.7]],"rev":[[-80.5,-2.3],[-44.7,7.9]]},"5":{"brake":[[-44.1,22.8],[43.6,22.9]],"rev":[[-28.8,22.8],[28.3,22.9]]},"6":{"brake":[[35.1,10.7],[90.1,-5.1]],"rev":[[44.7,7.9],[80.5,-2.3]]},"7":{"brake":[[68.6,3.3]],"rev":[[65.2,5.3]]}},"tyrant":{"3":{"brake":[[-26.6,10.7]],"rev":[[-25.3,12.7]]},"4":{"brake":[[-53.5,26.1],[100.2,-60.2]],"rev":[[-26.6,11],[73.3,-45.1]]},"5":{"brake":[[-41.6,28.1],[40.9,28]],"rev":[[-27.2,28.1],[26.5,28]]},"6":{"brake":[[-100.2,-60.2],[53.5,26.1]],"rev":[[-73.3,-45.1],[26.6,11]]},"7":{"brake":[[25.6,10.7]],"rev":[[24.3,12.7]]}},"pickup":{"3":{"brake":[[-94.8,3.4]],"rev":[[-90.1,5.4]]},"4":{"brake":[[-38,17],[89.6,-45.8]],"rev":[[-15.7,6],[67.3,-34.8]]},"5":{"brake":[[-37.5,29.3],[38.1,30.1]],"rev":[[-24.3,29.4],[24.9,30]]},"6":{"brake":[[-90.6,-45.8],[37,17]],"rev":[[-68.3,-34.8],[14.7,6]]},"7":{"brake":[[93.8,3.4]],"rev":[[89.1,5.4]]}},"truck":{"3":{"brake":[],"rev":[]},"4":{"brake":[[-97,3.4],[-30.2,43.2]],"rev":[[-85.3,10.4],[-41.9,36.2]]},"5":{"brake":[[-48.2,33.4],[47.7,32.7]],"rev":[[-31.4,33.3],[30.9,32.8]]},"6":{"brake":[[30.2,43.2],[97,3.4]],"rev":[[41.9,36.2],[85.3,10.4]]},"7":{"brake":[],"rev":[]}},"bus":{"3":{"brake":[[-70.7,18.6]],"rev":[[-67.2,20.6]]},"4":{"brake":[[-96.6,11.3],[-39.1,39.8]],"rev":[[-86.5,16.3],[-49.2,34.8]]},"5":{"brake":[[-38,46.8],[39,46.8]],"rev":[[-24.5,46.8],[25.5,46.8]]},"6":{"brake":[[39.1,39.8],[96.6,11.3]],"rev":[[49.2,34.8],[86.5,16.3]]},"7":{"brake":[[69.7,18.6]],"rev":[[66.2,20.6]]}},"van":{"3":{"brake":[[-79,0.1]],"rev":[[-75,2.1]]},"4":{"brake":[[-84.7,-3.6],[-25,11.2]],"rev":[[-74.3,-1],[-35.4,8.6]]},"5":{"brake":[[-40.3,11.4],[40.4,11.7]],"rev":[[-26.2,11.5],[26.3,11.6]]},"6":{"brake":[[25,11.2],[84.7,-3.6]],"rev":[[35.4,8.6],[74.3,-1]]},"7":{"brake":[[78,0.1]],"rev":[[74.1,2.1]]}}};

const PROP_FILES={
  crates_stack:'prop_crates_stack.png',
  crate:'prop_crate.png',
  dumpster:'prop_dumpster.png',
  cinderblocks:'prop_cinderblocks.png',
  barrel_red:'prop_barrel_red.png',
  barrel_blue:'prop_barrel_blue.png',
  barricade:'prop_barricade.png',
  mixer:'prop_mixer.png',
  excavator:'prop_excavator.png',
  wreck:'prop_wreck.png',
  tires:'prop_tires.png',
  scrap:'prop_scrap.png',
  rock:'prop_rock.png',
  cactus:'prop_cactus.png',
  bush:'prop_bush.png',
  pine:'prop_pine.png',
  snowbank:'prop_snowbank.png',
  igloo:'prop_igloo.png',
  machine:'prop_machine.png',
  steel_crate:'prop_steel_crate.png',
  cones:'prop_cones.png',
  decal_mud:'decal_mud.png',
  decal_oil:'decal_oil.png',
  decal_sand:'decal_sand.png',
  decal_ice:'decal_ice.png',
};

const CAR_IMG={},CAR_MASK={},GND_IMG={},PROP_IMG={};
const CACHE=new Map();
let READY=false;

// 车辆落地锚点（0.64 使车轮接地点严格对齐 sy = iso(x,z)[1]，与道具 footY 100% 物理一致）
const CAR_AY=0.64;

// 各车型基础视觉缩放（与车型真实体量一致）
const CAR_VIS_SCALE={fang:1.10,sedan:1.08,beast:1.14,tyrant:1.22,pickup:1.18,truck:1.30,bus:1.34,van:1.14};
const BATTLE_CAR_MUL=0.74, PROP_MUL=0.8;

// 8 方向通用轮毂微光位（严格限制在轮毂内部）
const WHEEL_8={
  0:[{x:-15,y:34,r:9,f:1},{x:50,y:2,r:8,f:0}],
  1:[],
  2:[{x:15,y:34,r:9,f:1},{x:-50,y:2,r:8,f:0}],
  3:[{x:60,y:22,r:11,f:1},{x:-54,y:22,r:11,f:0}],
  4:[{x:82,y:-6,r:8,f:1},{x:30,y:30,r:10,f:0}],
  5:[],
  6:[{x:-82,y:-6,r:8,f:1},{x:-30,y:30,r:10,f:0}],
  7:[{x:-60,y:22,r:11,f:1},{x:54,y:22,r:11,f:0}],
};

function dir8FromHeading(h){let d=Math.round(h/(Math.PI*2)*8)%8;return d<0?d+8:d}
function dir8FromIdx16(i16){return ((Math.round(i16/2)%8)+8)%8}

// 赛璐璐保真换色：仅对纯车身蒙版着色，轮胎/银色轮毂/深色车窗/黑边/车灯 100% 不串色
function getCarSheet(k,colorKey,livKey){
  const base=CAR_IMG[k];
  if(!base||!base.complete)return null;
  const ck=colorKey||'gray',lk=livKey||'';
  if(ck==='gray'&&!lk)return base;
  const key=k+'|'+ck+'|'+lk;
  if(CACHE.has(key))return CACHE.get(key);
  const colObj=COLORS[ck];
  const hex=(colObj&&colObj.c)||'#9aa0a8';
  const w=base.width,h=base.height;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d');
  x.drawImage(base,0,0);
  const mask=CAR_MASK[k];
  if(mask&&mask.complete&&ck!=='gray'){
    const m=document.createElement('canvas');m.width=w;m.height=h;
    const mx=m.getContext('2d');
    mx.drawImage(mask,0,0);
    mx.globalCompositeOperation='source-in';
    mx.fillStyle=hex;
    mx.fillRect(0,0,w,h);
    x.save();
    x.globalCompositeOperation='color';
    x.globalAlpha=0.95;
    x.drawImage(m,0,0);
    x.globalCompositeOperation='multiply';
    x.globalAlpha=0.42;
    x.drawImage(m,0,0);
    if(ck==='white'||ck==='yellow'||ck==='sakura'||ck==='green'||ck==='orange'){
      x.globalCompositeOperation='screen';
      x.globalAlpha=ck==='white'?0.44:ck==='yellow'?0.22:0.14;
      x.drawImage(m,0,0);
    }
    x.restore();
  }
  // 拉花叠加（简洁赛璐璐条纹，严格裁切在车身蒙版内）
  if(lk&&mask&&mask.complete){
    const lv=document.createElement('canvas');lv.width=w;lv.height=h;
    const lx=lv.getContext('2d');
    const lc=(LIVS[lk]&&LIVS[lk].c)||'#ffd23f';
    lx.fillStyle=lc;
    for(let i=0;i<8;i++){
      const fx=(i%4)*288,fy=(i>>2)*288;
      if(lk.toLowerCase().includes('stripe')){
        lx.fillRect(fx+136,fy+40,6,200);lx.fillRect(fx+146,fy+40,6,200);
      }else if(lk.toLowerCase().includes('band')){
        lx.fillRect(fx+30,fy+152,228,12);
      }else if(lk.toLowerCase().includes('roof')){
        lx.fillRect(fx+80,fy+70,128,68);
      }else{
        lx.beginPath();lx.arc(fx+144,fy+128,16,0,Math.PI*2);lx.fill();
      }
    }
    lx.globalCompositeOperation='destination-in';
    lx.drawImage(mask,0,0);
    x.save();x.globalAlpha=0.82;x.drawImage(lv,0,0);x.restore();
  }
  if(CACHE.size>120)CACHE.clear();
  CACHE.set(key,c);
  return c;
}

function drawSliceCarFrame(c2d,k,colorKey,livKey,d8,x,y,sc,rot){
  const sheet=getCarSheet(k,colorKey,livKey);
  if(!sheet)return false;
  const fx=(d8%4)*288,fy=(d8>>2)*288;
  const dw=288*sc,dh=288*sc;
  c2d.save();
  c2d.translate(x,y);
  if(rot)c2d.rotate(rot);
  c2d.drawImage(sheet,fx,fy,288,288,-dw/2,-dh*CAR_AY,dw,dh);
  c2d.restore();
  return true;
}

function drawCarAO(c2d,k,x,y,h){
  const fx=Math.sin(h),fz=Math.cos(h);
  const dx=fx-fz,dy=(fx+fz)*0.5;
  const ang=Math.atan2(dy,dx);
  const mul=(CAR_VIS_SCALE[k]||1.1)*BATTLE_CAR_MUL;
  const rx=54*mul,ry=25*mul;
  c2d.save();
  c2d.translate(x,y+2);
  c2d.rotate(ang);
  const g=c2d.createRadialGradient(0,0,rx*0.2,0,0,rx);
  g.addColorStop(0,'rgba(18,15,12,.38)');
  g.addColorStop(0.72,'rgba(18,15,12,.22)');
  g.addColorStop(1,'rgba(18,15,12,0)');
  c2d.fillStyle=g;
  c2d.beginPath();c2d.ellipse(0,0,rx,ry,0,0,Math.PI*2);c2d.fill();
  c2d.restore();
}

function drawWheelCues(c2d,d8,x,y,sc,roll,steer,spd){
  const ws=WHEEL_8[d8];
  if(!ws||!ws.length)return;
  c2d.save();
  for(const w of ws){
    const stOff=w.f?steer*2.0*sc:0;
    const wx=x+w.x*sc+stOff,wy=y+(w.y-17)*sc;
    const r=w.r*sc*0.56;
    const ang=roll*1.8;
    c2d.save();
    c2d.translate(wx,wy);
    c2d.scale(d8===3||d8===7?0.95:0.65,1);
    c2d.strokeStyle='rgba(235,242,250,'+(spd>1?0.48:0.20)+')';
    c2d.lineWidth=Math.max(1.1,1.4*sc);
    for(let s=0;s<3;s++){
      const a=ang+s*(Math.PI/3);
      c2d.beginPath();c2d.moveTo(Math.cos(a)*-r,Math.sin(a)*-r);c2d.lineTo(Math.cos(a)*r,Math.sin(a)*r);c2d.stroke();
    }
    c2d.restore();
  }
  c2d.restore();
}

function drawSliceTailLights(c2d,c,ox,oy){
  const [sx,sy]=iso(c.x,c.z);
  const bx=sx+ox,by=sy+oy;
  const d8=dir8FromHeading(c.h);
  const meta=CAR_META[c.k];
  const spec=meta&&meta[String(d8)];
  if(!spec)return;
  const sc=FS*(CAR_VIS_SCALE[c.k]||1.1)*BATTLE_CAR_MUL;
  // 锚点从 0.58 移到 0.64 的垂直补偿 (-0.06 * 288 = -17.3)
  const dyCorr=-17.3*sc;
  c2d.save();
  for(const [tx,ty] of spec.brake||[]){
    const x=bx+tx*sc,y=by+ty*sc+dyCorr;
    const R=19*BATTLE_CAR_MUL;
    const g=c2d.createRadialGradient(x,y,1,x,y,R);
    g.addColorStop(0,'rgba(255,38,32,.95)');
    g.addColorStop(0.45,'rgba(255,22,18,.45)');
    g.addColorStop(1,'rgba(255,0,0,0)');
    c2d.fillStyle=g;c2d.beginPath();c2d.arc(x,y,R,0,Math.PI*2);c2d.fill();
    c2d.fillStyle='#ff2626';c2d.beginPath();c2d.ellipse(x,y,5.5*BATTLE_CAR_MUL,3.5*BATTLE_CAR_MUL,0,0,Math.PI*2);c2d.fill();
    c2d.fillStyle='#ffe2d8';c2d.beginPath();c2d.ellipse(x,y,2.8*BATTLE_CAR_MUL,1.7*BATTLE_CAR_MUL,0,0,Math.PI*2);c2d.fill();
  }
  if(c.rev){
    for(const [rx,ry] of spec.rev||[]){
      const x=bx+rx*sc,y=by+ry*sc+dyCorr;
      const R=17*BATTLE_CAR_MUL;
      const g=c2d.createRadialGradient(x,y,1,x,y,R);
      g.addColorStop(0,'rgba(255,255,255,.98)');
      g.addColorStop(0.45,'rgba(215,245,255,.55)');
      g.addColorStop(1,'rgba(255,255,255,0)');
      c2d.fillStyle=g;c2d.beginPath();c2d.arc(x,y,R,0,Math.PI*2);c2d.fill();
      c2d.fillStyle='#ffffff';c2d.beginPath();c2d.ellipse(x,y,4.2*BATTLE_CAR_MUL,2.8*BATTLE_CAR_MUL,0,0,Math.PI*2);c2d.fill();
    }
  }
  c2d.restore();
}

// 1. 覆盖 drawFull（主菜单展台、车库预览、头像、匹配卡 — 全 8 车型生效）
const _origDrawFull=drawFull;
drawFull=function(c2d,k,cs,i,x,y,sc,rl){
  if(CAR_IMG[k]&&CAR_IMG[k].complete){
    let col=(cs&&cs.paint&&cs.paint.color)||'gray',liv=(typeof wrapShown==='function'?wrapShown(cs):((cs&&cs.paint&&cs.paint.livery)||''));
    const pv=window.__pv&&window.__pv();if(pv&&pv.k===k&&cs===save.cars[k]){if(pv.t==='color')col=pv.id}
    const d8=dir8FromIdx16(i);
    const vis=CAR_VIS_SCALE[k]||1.12;
    const boost=sc>1.2?vis*1.12:vis;
    const eq=cs&&cs.equip?Object.values(cs.equip).filter(Boolean):null;
    const fsc=FS*sc*boost,fy=y+12*sc;
    if(eq&&eq.length&&window.__drawSliceParts)window.__drawSliceParts(c2d,k,eq,d8,x,fy,fsc,0,'back',{roll:rl||0});
    drawSliceCarFrame(c2d,k,col,liv,d8,x,fy,fsc,0);
    if(eq&&eq.length&&window.__drawSliceParts)window.__drawSliceParts(c2d,k,eq,d8,x,fy,fsc,0,'front',{roll:rl||0});
    return;
  }
  return _origDrawFull(c2d,k,cs,i,x,y,sc,rl);
};

// 2. 覆盖 drawCar + tailLights（全 8 车型局内渲染 + 落地阴影 + 车灯/滚轮/转向动效）
const AI_COLORS=['red','blue','yellow','orange','green','teal','grape','pink'];
const _origDrawCar=drawCar;
drawCar=function(c){
  if(CAR_IMG[c.k]&&CAR_IMG[c.k].complete){
    if(!c.isP&&!c._sliceCol){
      const idx=Math.max(0,cars.indexOf(c));
      c._sliceCol=AI_COLORS[idx%AI_COLORS.length];
    }
    const [sx,sy]=iso(c.x,c.z);
    const d8=dir8FromHeading(c.h);
    const col=c.isP?((save.cars[c.k]&&save.cars[c.k].paint&&save.cars[c.k].paint.color)||'gray'):c._sliceCol;
    const liv=c.isP?((typeof wrapKey==='function'?wrapKey(save.cars[c.k]&&save.cars[c.k].paint):'')||''):'';
    const sc=FS*(CAR_VIS_SCALE[c.k]||1.1)*BATTLE_CAR_MUL;
    const spd=Math.hypot(c.vx||0,c.vz||0);
    drawCarAO(ctx,c.k,sx,sy,c.h);
    if(!c.alive){
      const y=sy+Math.min(6,c.deadT*20);
      ctx.save();ctx.filter='brightness(0.55) saturate(0.4)';
      if(c.eq&&c.eq.length&&window.__drawSliceParts)window.__drawSliceParts(ctx,c.k,c.eq,d8,sx,y,sc,0,'back',{roll:c.roll||0});
      drawSliceCarFrame(ctx,c.k,col,liv,d8,sx,y,sc,0);
      if(c.eq&&c.eq.length&&window.__drawSliceParts)window.__drawSliceParts(ctx,c.k,c.eq,d8,sx,y,sc,0,'front',{roll:c.roll||0});
      ctx.restore();
      return;
    }
    const bx=sx+c.sus.px,by=sy+c.sus.py+c.bump;
    const lean=Math.abs(c.steer)>0.2&&spd>2?c.steer*0.032:0;
    const pOpts={roll:c.roll||0,boosting:c.dash>0||(c.boostT||0)>0};
    if(c.eq&&c.eq.length&&window.__drawSliceParts)window.__drawSliceParts(ctx,c.k,c.eq,d8,bx,by,sc,lean,'back',pOpts);
    drawSliceCarFrame(ctx,c.k,col,liv,d8,bx,by,sc,lean);
    if(!c.eq||!c.eq.some(id=>PARTS[id]&&PARTS[id].slot==='tire'))drawWheelCues(ctx,d8,bx,by,sc,c.roll||0,c.steer||0,spd);
    if(c.eq&&c.eq.length&&window.__drawSliceParts)window.__drawSliceParts(ctx,c.k,c.eq,d8,bx,by,sc,lean,'front',pOpts);
    if(c.rev||c.brake)drawSliceTailLights(ctx,c,bx-sx,by-sy);
    if(c.flash>0){
      ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(0.65,c.flash*5);
      drawSliceCarFrame(ctx,c.k,'white','',d8,bx,by,sc,lean);
      ctx.restore();c.flash-=1/60;
    }
    return;
  }
  return _origDrawCar(c);
};

const _origTailLights=tailLights;
tailLights=function(c,ox,oy){
  if(CAR_IMG[c.k]&&CAR_IMG[c.k].complete)return; // 已在 drawCar 内精确绘制
  return _origTailLights(c,ox,oy);
};

// 3. 覆盖 buildFloor：全部 9 张地图使用无缝手绘地面 + 手绘地面贴花 + 专属主题布景
const _origBuildFloor=buildFloor;
buildFloor=function(){
  const gImg=GND_IMG[mapKey];
  if(!gImg||!gImg.complete)return _origBuildFloor();
  const M=MAP,mk=mapKey;
  const ext=AR_EXT+14,w=Math.ceil(ext*2*Math.SQRT2*K*FSC)+8,h=Math.ceil(ext*2*Math.SQRT2*K*FSC)+8;
  floor=mkC(w,h);skid=mkC(w,h);skx=skid.getContext('2d');
  const x=floor.getContext('2d');
  x.translate(w/2,h/2);x.scale(FSC,FSC);
  const W2=w/FSC,H2=h/FSC;

  // ① 全画幅无缝平铺手绘主题地面（0 接缝、0 纯色块）
  const pat=x.createPattern(gImg,'repeat');
  if(pat){x.fillStyle=pat;x.fillRect(-W2/2,-H2/2,W2,H2)}
  else{x.fillStyle=M.tiles[0];x.fillRect(-W2/2,-H2/2,W2,H2)}

  const P=POLY.map(([a,b])=>iso(a,b));
  const pathPoly=(pts)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath()};

  // ② 场外柔和压暗（突出战场范围，自然融合）
  x.save();
  x.beginPath();x.rect(-W2/2,-H2/2,W2,H2);
  P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));
  x.closePath();
  x.fillStyle=(mk==='ice'||mk==='snow')?'rgba(35,75,115,0.18)':'rgba(25,18,12,0.22)';
  x.fill('evenodd');
  x.restore();

  // ③ 场内专属道路/地形标线 + 手绘地面贴花（彻底替代矢量纯色椭圆！）
  x.save();
  pathPoly(P);x.clip();

  if(mk==='site'){
    const pad=[[-11,-11],[11,-11],[11,11],[-11,11]].map(([a,b])=>iso(a,b));
    pathPoly(pad);x.fillStyle='rgba(195,188,175,0.30)';x.fill();x.strokeStyle='rgba(40,34,26,0.32)';x.lineWidth=3;x.stroke();
    x.strokeStyle='rgba(255,210,60,0.48)';x.lineWidth=5;x.setLineDash([22,18]);
    for(const [a,b] of [[[-26,0],[26,0]],[[0,-26],[0,26]]]){const p1=iso(a[0],a[1]),p2=iso(b[0],b[1]);x.beginPath();x.moveTo(p1[0],p1[1]);x.lineTo(p2[0],p2[1]);x.stroke()}
    x.setLineDash([]);
  }else if(mk==='highway'){
    x.strokeStyle='#f5c42e';x.lineWidth=5;
    for(const dz of [-1.2,1.2]){const a=iso(-62*SC,dz*SC),b=iso(62*SC,dz*SC);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
    x.strokeStyle='#ffffffdd';x.lineWidth=4;x.setLineDash([28,22]);
    for(const dz of [-9.5,9.5]){const a=iso(-60*SC,dz*SC),b=iso(60*SC,dz*SC);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
    x.setLineDash([]);
  }else if(mk==='alley'){
    x.strokeStyle='#ffffffcc';x.lineWidth=4;x.setLineDash([20,18]);
    for(const [x0,z0,x1,z1] of [[0,-36,0,36],[-36,0,36,0]]){const a=iso(x0*SC,z0*SC),b=iso(x1*SC,z1*SC);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
    x.setLineDash([]);
    x.strokeStyle='#f4f6fa';x.lineWidth=7;
    for(const s of [-1,1]){for(let k=-3;k<=3;k++){
      const a=iso(k*2.6*SC,s*12.5*SC),b=iso(k*2.6*SC,s*16*SC);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();
      const c=iso(s*12.5*SC,k*2.6*SC),d=iso(s*16*SC,k*2.6*SC);x.beginPath();x.moveTo(c[0],c[1]);x.lineTo(d[0],d[1]);x.stroke();
    }}
  }else if(mk==='factory'){
    x.strokeStyle='rgba(255,200,36,0.45)';x.lineWidth=5;x.setLineDash([20,14]);
    const box=[[-16,-16],[16,-16],[16,16],[-16,16]].map(([a,b])=>iso(a,b));
    pathPoly(box);x.stroke();x.setLineDash([]);
  }

  // 施工地坑
  for(const pit of M.pits||[]){
    const Q=pit.map(([a,b])=>iso(a*SC,b*SC));
    pathPoly(Q);x.fillStyle='#5d3e1e';x.fill();
    x.save();x.clip();x.fillStyle='#452c14';
    x.beginPath();Q.forEach((p,i)=>i?x.lineTo(p[0],p[1]+10):x.moveTo(p[0],p[1]+10));x.closePath();x.fill();x.restore();
    pathPoly(Q);x.strokeStyle='#14121a';x.lineWidth=4.5;x.stroke();
  }

  // 沙漠台地
  for(const [mx2,mz2,mr] of M.mesas||[]){
    const c=iso(mx2*SC,mz2*SC),rx=mr*SC*K*Math.SQRT2,ry=rx/2;
    x.fillStyle='#9e6530';x.strokeStyle='#14121a';x.lineWidth=4;
    x.beginPath();x.ellipse(c[0],c[1]+14,rx,ry,0,0,Math.PI*2);x.fill();x.stroke();
    x.fillStyle='#f0cd88';x.beginPath();x.ellipse(c[0],c[1],rx,ry,0,0,Math.PI*2);x.fill();x.stroke();
  }

  // 手绘地形贴花（泥浆/油污/软沙/冰裂）—— 0 粗劣矢量椭圆！
  for(const g of gzones){
    const p=iso(g.x,g.z),rx=g.r*K*Math.SQRT2,ry=rx*0.54;
    let dec=PROP_IMG.decal_mud;
    if(mk==='ice'||mk==='snow'||MAP.zone.k==='ice')dec=PROP_IMG.decal_ice;
    else if(MAP.zone.k==='oil')dec=PROP_IMG.decal_oil;
    else if(MAP.zone.k==='sand')dec=PROP_IMG.decal_sand;
    if(dec&&dec.complete){
      x.save();
      x.globalAlpha=(MAP.zone.k==='sand')?0.85:0.94;
      x.drawImage(dec,p[0]-rx*1.12,p[1]-ry*1.12,rx*2.24,ry*2.24);
      x.restore();
    }
  }
  x.restore();

  // ④ 护栏压边底座
  pathPoly(P);x.strokeStyle='rgba(20,18,26,0.55)';x.lineWidth=9;x.lineJoin='round';x.stroke();

  // ⑤ 各主题外围标志性手绘原画布景
  const stamp=(im,wx,wz,wPx)=>{
    const k=SC||1;wx*=k;wz*=k;
    const [px,py]=iso(wx,wz);
    if(window.__PROPS3D__){
      let pk=null;
      for(const [kk,vv] of Object.entries(PROP_IMG)) if(vv===im){pk=kk;break;}
      if(pk && window.__PROPS3D__.TYPES.includes(pk)){
        const sp=window.__PROPS3D__.getSprite(pk, mk, Math.abs((wx*3+wz*5)|0)&3);
        const sMul=Math.max(0.85, Math.min(1.6, (wPx||120)/(sp.pxSize*0.72)));
        window.__PROPS3D__.drawByKey(x, pk, px, py, sMul, mk, Math.abs((wx*3+wz*5)|0)&3, false);
        return;
      }
    }
    if(!im||!im.complete)return;
    const sc=wPx/im.width,dw=im.width*sc,dh=im.height*sc;
    const g=x.createRadialGradient(px,py+2,dw*0.1,px,py+2,dw*0.5);
    g.addColorStop(0,'rgba(18,15,12,.36)');g.addColorStop(1,'rgba(18,15,12,0)');
    x.fillStyle=g;x.beginPath();x.ellipse(px,py+2,dw*0.46,dw*0.21,0,0,Math.PI*2);x.fill();
    x.drawImage(im,px-dw/2,py-dh*0.86,dw,dh);
  };
  if(mk==='site'){
    stamp(PROP_IMG.excavator,-22,-46,230);stamp(PROP_IMG.mixer,44,-22,250);
    stamp(PROP_IMG.crates_stack,-45,-14,115);stamp(PROP_IMG.cinderblocks,-45,16,115);
    stamp(PROP_IMG.dumpster,45,18,130);stamp(PROP_IMG.barricade,16,-45,105);
  }else if(mk==='junk'){
    stamp(PROP_IMG.wreck,-36,-32,190);stamp(PROP_IMG.wreck,38,-24,180);
    stamp(PROP_IMG.tires,-42,12,110);stamp(PROP_IMG.scrap,40,22,140);
  }else if(mk==='desert'){
    stamp(PROP_IMG.rock,-42,-26,155);stamp(PROP_IMG.rock,42,-22,145);
    stamp(PROP_IMG.cactus,-40,18,95);stamp(PROP_IMG.cactus,40,16,95);stamp(PROP_IMG.bush,0,-44,105);
  }else if(mk==='ice'||mk==='snow'){
    stamp(PROP_IMG.igloo,-38,-32,165);stamp(PROP_IMG.pine,38,-32,135);
    stamp(PROP_IMG.pine,-42,14,130);stamp(PROP_IMG.snowbank,42,16,145);
  }else if(mk==='factory'){
    stamp(PROP_IMG.machine,-40,-30,185);stamp(PROP_IMG.machine,40,-28,185);
    stamp(PROP_IMG.steel_crate,-42,16,120);stamp(PROP_IMG.steel_crate,42,16,120);
  }else if(mk==='highway'){
    stamp(PROP_IMG.mixer,-36,-32,220);stamp(PROP_IMG.dumpster,36,-32,135);
    stamp(PROP_IMG.cones,-16,-30,90);stamp(PROP_IMG.barricade,16,-30,105);
  }else if(mk==='mudflat'){
    stamp(PROP_IMG.excavator,-38,-34,220);stamp(PROP_IMG.rock,40,-26,145);
    stamp(PROP_IMG.crates_stack,-42,16,115);stamp(PROP_IMG.barricade,40,20,105);
  }else if(mk==='alley'){
    stamp(PROP_IMG.dumpster,-30,-30,135);stamp(PROP_IMG.crates_stack,30,-30,115);
    stamp(PROP_IMG.barricade,-30,30,105);stamp(PROP_IMG.dumpster,30,30,135);
  }

  floor.ox=w/2;floor.oy=h/2;
};

// 4. 覆盖 drawProp：全 9 张地图全部障碍物与道具使用透明底手绘原画（接地锚点 ay=0.88~0.92，与车辆 footY 严格一致）
const _origDrawProp=drawProp;
drawProp=function(p){
  if(!READY||p.type==='rail')return _origDrawProp(p);
  const [sx,sy]=iso(p.x,p.z),s=p.s||1,sd=p.seed||0;
  const drawImgProp=(im,targetW,ay,shRx,shRy,glow)=>{
    if(!im||!im.complete)return false;
    const sc=targetW/im.width,dw=im.width*sc,dh=im.height*sc;
    const g=ctx.createRadialGradient(sx+2,sy+2,shRx*0.15,sx+2,sy+2,shRx);
    g.addColorStop(0,'rgba(18,15,12,.36)');g.addColorStop(0.7,'rgba(18,15,12,.20)');g.addColorStop(1,'rgba(18,15,12,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(sx+2,sy+2,shRx,shRy,0,0,Math.PI*2);ctx.fill();
    if(glow){
      const pulse=0.22+0.12*Math.sin(time*7);
      ctx.fillStyle='rgba(255,60,30,'+pulse+')';
      ctx.beginPath();ctx.ellipse(sx,sy,shRx*1.15,shRy*1.15,0,0,Math.PI*2);ctx.fill();
    }
    ctx.drawImage(im,sx-dw/2,sy-dh*ay,dw,dh);
    return true;
  };
  const t=p.type,mk=mapKey;
  if(t==='barrel'||t==='xbarrel'){
    const im=(t==='xbarrel'||sd<0.55)?PROP_IMG.barrel_red:PROP_IMG.barrel_blue;
    const w=44*s*PROP_MUL;
    if(drawImgProp(im,w,0.92,w*0.56,w*0.26,t==='xbarrel'))return;
  }
  if(t==='block'){
    let im,w=90*s*PROP_MUL;
    if(mk==='factory'){im=sd<0.5?PROP_IMG.steel_crate:PROP_IMG.machine;w=(sd<0.5?92*s:110*s)*PROP_MUL}
    else if(mk==='ice'||mk==='snow'){im=sd<0.5?PROP_IMG.snowbank:PROP_IMG.igloo;w=98*s*PROP_MUL}
    else if(mk==='alley'){im=sd<0.45?PROP_IMG.dumpster:sd<0.78?PROP_IMG.crates_stack:PROP_IMG.barricade;w=96*s*PROP_MUL}
    else{
      if(sd<0.24){im=PROP_IMG.crates_stack;w=90*s*PROP_MUL}
      else if(sd<0.46){im=PROP_IMG.crate;w=84*s*PROP_MUL}
      else if(sd<0.68){im=PROP_IMG.dumpster;w=100*s*PROP_MUL}
      else if(sd<0.86){im=PROP_IMG.cinderblocks;w=92*s*PROP_MUL}
      else{im=PROP_IMG.barricade;w=90*s*PROP_MUL}
    }
    if(drawImgProp(im,w,0.88,w*0.48,w*0.23,false))return;
  }
  if(t==='cone'){
    const im=(mk==='highway'||sd<0.5)?PROP_IMG.cones:PROP_IMG.barricade;
    const w=62*s*PROP_MUL;
    if(drawImgProp(im,w,0.90,w*0.48,w*0.22,false))return;
  }
  if(t==='tires'){const w=82*s*PROP_MUL;if(drawImgProp(PROP_IMG.tires,w,0.88,w*0.50,w*0.24,false))return}
  if(t==='scrap'){const im=sd<0.55?PROP_IMG.wreck:PROP_IMG.scrap;const w=(sd<0.55?112*s:96*s)*PROP_MUL;if(drawImgProp(im,w,0.86,w*0.50,w*0.24,false))return}
  if(t==='rock'){const im=(mk==='ice'||mk==='snow')?PROP_IMG.snowbank:PROP_IMG.rock;const w=92*s*PROP_MUL;if(drawImgProp(im,w,0.88,w*0.50,w*0.24,false))return}
  if(t==='cactus'){const w=62*s*PROP_MUL;if(drawImgProp(PROP_IMG.cactus,w,0.92,w*0.42,w*0.20,false))return}
  if(t==='bush'){const w=78*s*PROP_MUL;if(drawImgProp(PROP_IMG.bush,w,0.88,w*0.48,w*0.22,false))return}
  if(t==='pine'){const w=96*s*PROP_MUL;if(drawImgProp(PROP_IMG.pine,w,0.92,w*0.42,w*0.20,false))return}
  return _origDrawProp(p);
};

// 异步并行预加载全套 8 车 + 9 地图 + 25 道具贴花
const load=(url)=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>{console.warn('asset fail:',url);res(null)};im.src=url});
const jobs=[];
for(const k of CAR_KEYS){
  jobs.push(load(BASE_PATH+'car_'+k+'_8dir.png'+V).then(im=>{if(im)CAR_IMG[k]=im}));
  jobs.push(load(BASE_PATH+'car_'+k+'_8dir_mask.png'+V).then(im=>{if(im)CAR_MASK[k]=im}));
}
for(const mk of MAP_KEYS){
  jobs.push(load(BASE_PATH+mk+'_ground_tile.png'+V).then(im=>{if(im)GND_IMG[mk]=im}));
}
for(const [pk,pf] of Object.entries(PROP_FILES)){
  jobs.push(load(BASE_PATH+pf+V).then(im=>{if(im)PROP_IMG[pk]=im}));
}
Promise.all(jobs).then(()=>{
  READY=!!(CAR_IMG.fang&&GND_IMG.site);
  window.__sliceArtReady=READY;
  if(READY){
    if(typeof buildFloor==='function')buildFloor();
    if(typeof menuCar==='function')menuCar();
  }
});
// v5: ?unlock=all 全解锁试玩（独立存档键，不影响普通进度）
if(window.__unlockAll){
  save.coins=99999;save.uni=999;
  for(const c in COLORS)save.colors[c]=true;
  for(const l in LIVS)save.livs[l]=true;
  for(const id in PARTS){save.owned[id]=true;save.shards[id]=99}
  for(const k of KEYS){const cs=save.cars[k]||(save.cars[k]=defCar());if(cs.lv<10)cs.lv=10}
  persist();
}
})();
