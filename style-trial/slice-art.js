// 垂直样板美术引擎：高精度等距卡通原画（灰色跑车 8 方向 + 工地无缝地面 + 全套描边道具）
(()=>{
const V='?v=35';
const BASE_PATH='sprites/slice/';
const ASSETS={
  car:'car_fang_8dir.png',
  carMask:'car_fang_8dir_mask.png',
  ground:'site_ground_tile.png',
  crates_stack:'prop_crates_stack.png',
  crate:'prop_crate.png',
  dumpster:'prop_dumpster.png',
  cinderblocks:'prop_cinderblocks.png',
  barrel_red:'prop_barrel_red.png',
  barrel_blue:'prop_barrel_blue.png',
  barricade:'prop_barricade.png',
  mixer:'prop_mixer.png',
  excavator:'prop_excavator.png',
};

const IMG={};
let READY=false;
const CACHE=new Map();

// 8 方向精确尾灯坐标（相对 288x288 帧锚点 (144, 167)，像素级实测对齐）
// 方向索引 0..7 对应 h = 0,45,90,135,180,225,270,315°:
// 0:SW左前, 1:S正前, 2:SE右前, 3:E右侧面, 4:NE右后, 5:N正后, 6:NW左后, 7:W左侧面
const TAIL_8={
  3:{brake:[[-109,-5]], rev:[[-104,-2]]},
  4:{brake:[[-68,7],[-30,22]], rev:[[-55,13],[-41,19]]},
  5:{brake:[[-36,21],[36,21]], rev:[[-20,21],[20,21]]},
  6:{brake:[[30,22],[68,7]], rev:[[41,19],[55,13]]},
  7:{brake:[[109,-5]], rev:[[104,-2]]},
};

// 8 方向可见轮毂中心（严格限定在轮毂内部，绝不遮挡车身）
const WHEEL_8={
  0:[{x:-15,y:40,r:10,f:1},{x:53,y:4,r:9,f:0}],
  1:[],
  2:[{x:15,y:40,r:10,f:1},{x:-53,y:4,r:9,f:0}],
  3:[{x:63,y:24,r:13,f:1},{x:-55,y:24,r:13,f:0}],
  4:[{x:91,y:-9,r:9,f:1},{x:33,y:34,r:11,f:0}],
  5:[],
  6:[{x:-91,y:-9,r:9,f:1},{x:-33,y:34,r:11,f:0}],
  7:[{x:-63,y:24,r:13,f:1},{x:55,y:24,r:13,f:0}],
};

// 将 16 方向帧索引或弧度航向映射为 0..7
function dir8FromHeading(h){
  let d=Math.round(h/(Math.PI*2)*8)%8;
  if(d<0)d+=8;
  return d;
}
function dir8FromIdx16(i16){
  return ((Math.round(i16/2)%8)+8)%8;
}

// 赛璐璐保真换色：仅对中性灰车身蒙版着色，完整保留粗黑描边、深色车窗、高光、银色轮毂和尾灯
function getCarSheet(colorKey){
  if(!IMG.car||!IMG.car.complete)return null;
  const ck=colorKey||'gray';
  if(ck==='gray')return IMG.car;
  if(CACHE.has(ck))return CACHE.get(ck);
  const colObj=COLORS[ck];
  const hex=(colObj&&colObj.c)||'#9aa0a8';
  const w=IMG.car.width,h=IMG.car.height;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d');
  x.drawImage(IMG.car,0,0);
  if(IMG.carMask&&IMG.carMask.complete){
    // 生成纯色车身层
    const m=document.createElement('canvas');m.width=w;m.height=h;
    const mx=m.getContext('2d');
    mx.drawImage(IMG.carMask,0,0);
    mx.globalCompositeOperation='source-in';
    mx.fillStyle=hex;
    mx.fillRect(0,0,w,h);
    // 用 multiply 叠加保留原始赛璐璐明暗，再用 color 强化色相饱和度
    x.save();
    x.globalCompositeOperation='color';
    x.globalAlpha=0.92;
    x.drawImage(m,0,0);
    x.globalCompositeOperation='multiply';
    x.globalAlpha=0.45;
    x.drawImage(m,0,0);
    // 浅色系（白/黄/浅粉）提亮一层避免偏暗
    if(ck==='white'||ck==='yellow'||ck==='sakura'||ck==='green'){
      x.globalCompositeOperation='screen';
      x.globalAlpha=ck==='white'?0.42:0.18;
      x.drawImage(m,0,0);
    }
    x.restore();
  }
  CACHE.set(ck,c);
  return c;
}

function drawSliceCarFrame(c2d,colorKey,d8,x,y,sc,rot){
  const sheet=getCarSheet(colorKey);
  if(!sheet)return false;
  const fx=(d8%4)*288,fy=(d8>>2)*288;
  const dw=288*sc,dh=288*sc;
  c2d.save();
  c2d.translate(x,y);
  if(rot)c2d.rotate(rot);
  c2d.drawImage(sheet,fx,fy,288,288,-dw/2,-dh*AY,dw,dh);
  c2d.restore();
  return true;
}

// 柔和等距落地投影（AO 椭圆阴影）
function drawCarAO(c2d,x,y,h,sc){
  const fx=Math.sin(h),fz=Math.cos(h);
  const dx=fx-fz,dy=(fx+fz)*0.5;
  const ang=Math.atan2(dy,dx);
  const rx=58*sc,ry=27*sc;
  c2d.save();
  c2d.translate(x,y+8*sc);
  c2d.rotate(ang);
  const g=c2d.createRadialGradient(0,0,rx*0.2,0,0,rx);
  g.addColorStop(0,'rgba(20,16,12,.40)');
  g.addColorStop(0.72,'rgba(20,16,12,.26)');
  g.addColorStop(1,'rgba(20,16,12,0)');
  c2d.fillStyle=g;
  c2d.beginPath();c2d.ellipse(0,0,rx,ry,0,0,Math.PI*2);c2d.fill();
  c2d.restore();
}

// 轮毂旋转微光 + 前轮转向视觉提示（严格在轮毂半径内绘制，绝不画到车身上）
function drawWheelCues(c2d,d8,x,y,sc,roll,steer,spd){
  const ws=WHEEL_8[d8];
  if(!ws||!ws.length)return;
  c2d.save();
  for(const w of ws){
    const stOff=w.f?steer*2.2*sc:0;
    const wx=x+w.x*sc+stOff,wy=y+w.y*sc;
    const r=w.r*sc*0.62;
    // 旋转轮辐微光（高速时更明显）
    const ang=roll*1.8;
    c2d.save();
    c2d.translate(wx,wy);
    c2d.scale(d8===3||d8===7?0.95:0.65,1);
    c2d.strokeStyle='rgba(235,242,250,'+(spd>1?0.55:0.25)+')';
    c2d.lineWidth=Math.max(1.2,1.6*sc);
    for(let s=0;s<3;s++){
      const a=ang+s*(Math.PI/3);
      c2d.beginPath();
      c2d.moveTo(Math.cos(a)*-r,Math.sin(a)*-r);
      c2d.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      c2d.stroke();
    }
    // 转向时前轮外缘轻微高亮转向角
    if(w.f&&Math.abs(steer)>0.28){
      c2d.strokeStyle='rgba(20,18,26,0.55)';
      c2d.lineWidth=Math.max(1.5,2*sc);
      c2d.beginPath();
      c2d.arc(steer*1.8*sc,0,r*1.25,-0.9,0.9);
      c2d.stroke();
    }
    c2d.restore();
  }
  c2d.restore();
}

// 精确像素对齐的刹车红灯 + 倒车白灯
function drawSliceTailLights(c2d,c,ox,oy){
  const [sx,sy]=iso(c.x,c.z);
  const bx=sx+ox,by=sy+oy;
  const d8=dir8FromHeading(c.h);
  const spec=TAIL_8[d8];
  if(!spec)return;
  const sc=FS*1.12;
  c2d.save();
  // 刹车红灯（刹车或倒车均亮起）
  for(const [tx,ty] of spec.brake){
    const x=bx+tx*sc,y=by+ty*sc;
    const R=19;
    const g=c2d.createRadialGradient(x,y,1,x,y,R);
    g.addColorStop(0,'rgba(255,40,35,.95)');
    g.addColorStop(0.45,'rgba(255,25,20,.45)');
    g.addColorStop(1,'rgba(255,0,0,0)');
    c2d.fillStyle=g;c2d.beginPath();c2d.arc(x,y,R,0,Math.PI*2);c2d.fill();
    c2d.fillStyle='#ff2626';
    c2d.beginPath();c2d.ellipse(x,y,5.5,3.5,0,0,Math.PI*2);c2d.fill();
    c2d.fillStyle='#ffe2d8';
    c2d.beginPath();c2d.ellipse(x,y,2.8,1.7,0,0,Math.PI*2);c2d.fill();
  }
  // 倒车白灯（仅倒车亮起，位于刹车灯内侧）
  if(c.rev){
    for(const [rx,ry] of spec.rev){
      const x=bx+rx*sc,y=by+ry*sc;
      const R=17;
      const g=c2d.createRadialGradient(x,y,1,x,y,R);
      g.addColorStop(0,'rgba(255,255,255,.98)');
      g.addColorStop(0.45,'rgba(215,245,255,.55)');
      g.addColorStop(1,'rgba(255,255,255,0)');
      c2d.fillStyle=g;c2d.beginPath();c2d.arc(x,y,R,0,Math.PI*2);c2d.fill();
      c2d.fillStyle='#ffffff';
      c2d.beginPath();c2d.ellipse(x,y,4.2,2.8,0,0,Math.PI*2);c2d.fill();
    }
  }
  c2d.restore();
}

// 1. 垂直样板：工地对手全部采用新原画跑车 + 赛璐璐多色涂装，确保对局画面 0 积木方块车
const SLICE_AI_COLORS=['red','blue','yellow','orange','green','teal','grape','pink'];
const _origOppKeys=window.__oppKeys;
window.__oppKeys=()=>mapKey==='site'?['fang']:(_origOppKeys?_origOppKeys():KEYS);

// 覆盖 start 让工地局内 AI 分配鲜明赛璐璐涂装，玩家默认素灰跑车
const _origStart=window.start;
if(typeof start==='function'){
  const _s=start;
  start=function(k,opt){
    const useK=(mapKey==='site'&&!opt?.keepCar)?(k==='fang'?k:k):k;
    _s(useK,opt);
    if(mapKey==='site'){
      let ci=0;
      for(const c of cars){
        if(!c.isP){
          c.k='fang';
          c._sliceCol=SLICE_AI_COLORS[ci++%SLICE_AI_COLORS.length];
        }else if(c.k==='fang'){
          c._sliceCol=(save.cars.fang&&save.cars.fang.paint&&save.cars.fang.paint.color)||'gray';
        }
      }
    }
  };
}

// 2. 覆盖 drawFull（主菜单展台、车库预览、头像、匹配卡均自动用新原画跑车）
const _origDrawFull=drawFull;
drawFull=function(c2d,k,cs,i,x,y,sc,rl){
  if(k==='fang'&&READY){
    const col=(cs&&cs.paint&&cs.paint.color)||'gray';
    const d8=dir8FromIdx16(i);
    const boost=sc>1.2?1.30:1.16;
    drawSliceCarFrame(c2d,col,d8,x,y,FS*sc*boost,0);
    return;
  }
  return _origDrawFull(c2d,k,cs,i,x,y,sc,rl);
};

// 3. 覆盖 drawCar + tailLights（局内丝滑原画车 + 落地投影 + 滚轮/转向/刹车/倒车灯）
const _origDrawCar=drawCar;
drawCar=function(c){
  if((c.k==='fang'||mapKey==='site')&&READY){
    if(!c.isP&&!c._sliceCol){
      const idx=Math.max(0,cars.indexOf(c));
      c._sliceCol=SLICE_AI_COLORS[idx%SLICE_AI_COLORS.length];
    }
    const [sx,sy]=iso(c.x,c.z);
    const d8=dir8FromHeading(c.h);
    const col=c._sliceCol||(c.isP&&save.cars.fang&&save.cars.fang.paint.color)||'gray';
    const sc=FS*1.12;
    const spd=Math.hypot(c.vx||0,c.vz||0);
    // 落地 AO 投影
    drawCarAO(ctx,sx,sy,c.h,1.0);
    if(!c.alive){
      const y=sy+Math.min(6,c.deadT*20);
      ctx.save();ctx.filter='brightness(0.55) saturate(0.4)';
      drawSliceCarFrame(ctx,col,d8,sx,y,sc,0);
      ctx.restore();
      return;
    }
    const bx=sx+c.sus.px,by=sy+c.sus.py+c.bump;
    // 急转弯轻微车身侧倾感（±2°）
    const lean=Math.abs(c.steer)>0.2&&spd>2?c.steer*0.035:0;
    drawSliceCarFrame(ctx,col,d8,bx,by,sc,lean);
    drawWheelCues(ctx,d8,bx,by,sc,c.roll||0,c.steer||0,spd);
    if(c.rev||c.brake)drawSliceTailLights(ctx,c,bx-sx,by-sy);
    if(c.flash>0){
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=Math.min(0.65,c.flash*5);
      drawSliceCarFrame(ctx,'white',d8,bx,by,sc,lean);
      ctx.restore();
      c.flash-=1/60;
    }
    return;
  }
  return _origDrawCar(c);
};

const _origTailLights=tailLights;
tailLights=function(c,ox,oy){
  if((c.k==='fang'||mapKey==='site')&&READY){
    drawSliceTailLights(ctx,c,ox,oy);
    return;
  }
  return _origTailLights(c,ox,oy);
};

// 4. 覆盖 buildFloor：工地无缝手绘沙土地面 + 黄黑警示边墙 + 外围标志性挖掘机/搅拌车
const _origBuildFloor=buildFloor;
buildFloor=function(){
  if(mapKey!=='site'||!READY||!IMG.ground){
    return _origBuildFloor();
  }
  const M=MAP;
  const ext=AR_EXT+14,w=Math.ceil(ext*2*Math.SQRT2*K*FSC)+8,h=Math.ceil(ext*2*Math.SQRT2*K*FSC)+8;
  floor=mkC(w,h);skid=mkC(w,h);skx=skid.getContext('2d');
  const x=floor.getContext('2d');
  x.translate(w/2,h/2);x.scale(FSC,FSC);
  const W2=w/FSC,H2=h/FSC;

  // ① 全画幅无缝平铺手绘沙土工地贴图（0 接缝、0 塑料格子）
  const pat=x.createPattern(IMG.ground,'repeat');
  if(pat){x.fillStyle=pat;x.fillRect(-W2/2,-H2/2,W2,H2)}
  else{x.fillStyle='#d4b37a';x.fillRect(-W2/2,-H2/2,W2,H2)}

  const P=POLY.map(([a,b])=>iso(a,b));
  const pathPoly=(pts)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath()};

  // ② 场地外围轻微压暗（突出主战场边界，同时保持无缝自然过渡）
  x.save();
  x.beginPath();
  x.rect(-W2/2,-H2/2,W2,H2);
  P.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));
  x.closePath();
  x.fillStyle='rgba(88,58,24,0.18)';
  x.fill('evenodd');
  x.restore();

  // ③ 场内柔和漫画风车辙与工地装卸区标线
  x.save();
  pathPoly(P);x.clip();
  // 中心混凝土工地装卸区（柔和半透明，不生硬）
  const pad=[[-11,-11],[11,-11],[11,11],[-11,11]].map(([a,b])=>iso(a,b));
  pathPoly(pad);
  x.fillStyle='rgba(195,188,175,0.34)';x.fill();
  x.strokeStyle='rgba(40,34,26,0.35)';x.lineWidth=3;x.stroke();
  // 警示虚线车道
  x.strokeStyle='rgba(255,210,60,0.52)';x.lineWidth=5;x.setLineDash([22,18]);
  for(const [a,b] of [[[-26,0],[26,0]],[[0,-26],[0,26]]]){
    const p1=iso(a[0],a[1]),p2=iso(b[0],b[1]);
    x.beginPath();x.moveTo(p1[0],p1[1]);x.lineTo(p2[0],p2[1]);x.stroke();
  }
  x.setLineDash([]);

  // 施工地坑（对齐 map_site.png 的深棕色漫画土坑 + 粗黑描边）
  for(const pit of M.pits||[]){
    const Q=pit.map(([a,b])=>iso(a*SC,b*SC));
    pathPoly(Q);
    x.fillStyle='#5d3e1e';x.fill();
    x.save();x.clip();
    x.fillStyle='#452c14';
    x.beginPath();Q.forEach((p,i)=>i?x.lineTo(p[0],p[1]+10):x.moveTo(p[0],p[1]+10));x.closePath();x.fill();
    x.restore();
    pathPoly(Q);
    x.strokeStyle='#14121a';x.lineWidth=4.5;x.stroke();
  }

  // 泥浆减速区（柔和层次泥斑 + 浅描边，自然融入沙土地面）
  for(const g of gzones){
    const p=iso(g.x,g.z),rx=g.r*K*Math.SQRT2,ry=rx/2;
    x.fillStyle='rgba(92,62,32,0.55)';
    x.beginPath();x.ellipse(p[0],p[1],rx*1.08,ry*1.08,0,0,Math.PI*2);x.fill();
    x.fillStyle='#754e28';x.strokeStyle='rgba(36,24,14,0.75)';x.lineWidth=2.5;
    x.beginPath();x.ellipse(p[0],p[1],rx*0.92,ry*0.92,0,0,Math.PI*2);x.fill();x.stroke();
    x.fillStyle='#8b5f34';
    x.beginPath();x.ellipse(p[0]-rx*0.08,p[1]-ry*0.08,rx*0.66,ry*0.62,0,0,Math.PI*2);x.fill();
    x.fillStyle='rgba(255,240,210,0.22)';
    x.beginPath();x.ellipse(p[0]-rx*0.25,p[1]-ry*0.22,rx*0.22,ry*0.10,0,0,Math.PI*2);x.fill();
  }
  x.restore();

  // ④ 护栏底座压边（与场内 3D 黄黑护栏无缝衔接，避免双层重影）
  pathPoly(P);
  x.strokeStyle='rgba(20,18,26,0.55)';x.lineWidth=9;x.lineJoin='round';x.stroke();

  // ⑤ 场地外围标志性原画布景（挖掘机、水泥搅拌车、外围木箱与水泥砖，带柔和落地阴影）
  const stamp=(im,wx,wz,wPx)=>{
    if(!im||!im.complete)return;
    const [px,py]=iso(wx,wz);
    const sc=wPx/im.width,dw=im.width*sc,dh=im.height*sc;
    // 落地 AO 阴影
    const g=x.createRadialGradient(px,py+dh*0.04,dw*0.1,px,py+dh*0.04,dw*0.52);
    g.addColorStop(0,'rgba(20,16,12,.38)');g.addColorStop(1,'rgba(20,16,12,0)');
    x.fillStyle=g;x.beginPath();x.ellipse(px,py+dh*0.04,dw*0.48,dw*0.22,0,0,Math.PI*2);x.fill();
    x.drawImage(im,px-dw/2,py-dh*0.78,dw,dh);
  };
  // 顶部外围停放黄色挖掘机（对齐 map_site.png）
  stamp(IMG.excavator,-22,-46,230);
  // 右上外围停放黄色水泥搅拌车（对齐 ref_style.png）
  stamp(IMG.mixer,44,-22,250);
  // 外围散落工地木箱、水泥砖与护栏增添场景层次
  stamp(IMG.crates_stack,-45,-14,115);
  stamp(IMG.cinderblocks,-45,16,115);
  stamp(IMG.dumpster,45,18,130);
  stamp(IMG.barricade,16,-45,105);

  floor.ox=w/2;floor.oy=h/2;
};

// 5. 覆盖 drawProp：工地场内全部障碍物替换为透明底手绘原画道具 + 柔和落地投影
const _origDrawProp=drawProp;
drawProp=function(p){
  if(mapKey==='site'&&READY){
    const [sx,sy]=iso(p.x,p.z),s=p.s||1;
    const drawImgProp=(im,targetW,ay,shRx,shRy)=>{
      if(!im||!im.complete)return false;
      const sc=targetW/im.width,dw=im.width*sc,dh=im.height*sc;
      // 柔和落地 AO 阴影
      const g=ctx.createRadialGradient(sx+3,sy+4,shRx*0.15,sx+3,sy+4,shRx);
      g.addColorStop(0,'rgba(20,16,12,.38)');
      g.addColorStop(0.7,'rgba(20,16,12,.22)');
      g.addColorStop(1,'rgba(20,16,12,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(sx+3,sy+4,shRx,shRy,0,0,Math.PI*2);ctx.fill();
      ctx.drawImage(im,sx-dw/2,sy-dh*ay,dw,dh);
      return true;
    };
    if(p.type==='block'){
      const sd=p.seed||0;
      let im,w;
      if(sd<0.24){im=IMG.crates_stack;w=92*s}
      else if(sd<0.46){im=IMG.crate;w=86*s}
      else if(sd<0.68){im=IMG.dumpster;w=104*s}
      else if(sd<0.86){im=IMG.cinderblocks;w=96*s}
      else{im=IMG.barricade;w=94*s}
      if(drawImgProp(im,w,0.74,w*0.50,w*0.24))return;
    }
    if(p.type==='barrel'){
      const im=(p.seed||0)<0.55?IMG.barrel_red:IMG.barrel_blue;
      const w=44*s;
      if(drawImgProp(im,w,0.82,w*0.58,w*0.28))return;
    }
    if(p.type==='cone'){
      const w=68*s;
      if(drawImgProp(IMG.barricade,w,0.78,w*0.48,w*0.22))return;
    }
  }
  return _origDrawProp(p);
};

// 异步预加载全部原画素材，完成后自动刷新工地地板与主菜单车台
Promise.all(Object.entries(ASSETS).map(([k,f])=>new Promise(res=>{
  const im=new Image();
  im.onload=()=>{IMG[k]=im;res()};
  im.onerror=()=>{console.warn('slice asset failed:',f);res()};
  im.src=BASE_PATH+f+V;
}))).then(()=>{
  READY=!!(IMG.car&&IMG.ground);
  window.__sliceArtReady=READY;
  if(READY){
    if(mapKey==='site'&&typeof buildFloor==='function')buildFloor();
    if(typeof menuCar==='function')menuCar();
  }
});
})();
