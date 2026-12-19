// 手绘赛璐璐透明 PNG 配件渲染引擎 v7（36 套手绘 8 方向精灵 × 8 车型精准锚点，零几何色块）
(()=>{
const V='?v=41';
const BASE='sprites/slice/';
const PART_IDS=[
  'dozer','cannon','spike','saw','plow','ram','drill','shockRam','pierce','quakeRam',
  'lightArmor','heavyArmor','cage','reactive','spikeArmor','shieldGen','magShell','carbon','blastArmor',
  'stdEngine','turbo','rageEngine','nitro','electric','twinDash','regenEngine','v8','lastStand',
  'offTire','wide','chains','tracks','boostTire','driftTire','slick','anchorTire'
];
const PART_IMG={};
let LOADED=0;
for(const id of PART_IDS){
  const im=new Image();
  im.onload=()=>{LOADED++;if(LOADED===PART_IDS.length){window.__partsArtReady=true;if(typeof menuCar==='function')menuCar()}};
  im.onerror=()=>{LOADED++;if(LOADED===PART_IDS.length)window.__partsArtReady=true};
  im.src=BASE+'part_'+id+'_8dir.png'+V;
  PART_IMG[id]=im;
}


// 8 车型 3D 锚点参数（像素标定自 sprites/slice/car_*_8dir.png，相对 288×288 帧锚点 (144, 184.3)）
const CAR_DIM={
  fang:  {L:112,W:54,H:98, cy:5.5, pitch:0.42,wf:59,wr:-55,roofFwd:-10,roofH:60,hoodFwd:56,hoodH:34,bumpH:20,whlH:22,whlR:22},
  sedan: {L:110,W:55,H:108,cy:11,  pitch:0.42,wf:57,wr:-56,roofFwd:-8, roofH:70,hoodFwd:55,hoodH:38,bumpH:22,whlH:23,whlR:22},
  beast: {L:112,W:56,H:136,cy:23.5,pitch:0.42,wf:62,wr:-60,roofFwd:-4, roofH:100,hoodFwd:58,hoodH:48,bumpH:25,whlH:27,whlR:26},
  tyrant:{L:116,W:61,H:145,cy:25.5,pitch:0.42,wf:62,wr:-63,roofFwd:-4, roofH:108,hoodFwd:60,hoodH:52,bumpH:28,whlH:28,whlR:27},
  pickup:{L:116,W:54,H:116,cy:15.5,pitch:0.42,wf:60,wr:-59,roofFwd:8,  roofH:82,hoodFwd:60,hoodH:42,bumpH:23,whlH:25,whlR:24},
  truck: {L:122,W:66,H:176,cy:38,  pitch:0.42,wf:62,wr:-59,roofFwd:-14,roofH:136,hoodFwd:74,hoodH:56,bumpH:30,whlH:28,whlR:26},
  bus:   {L:125,W:59,H:135,cy:21.5,pitch:0.42,wf:63,wr:-65,roofFwd:0,  roofH:100,hoodFwd:76,hoodH:46,bumpH:25,whlH:25,whlR:24},
  van:   {L:113,W:60,H:120,cy:14,  pitch:0.42,wf:59,wr:-58,roofFwd:-4, roofH:86,hoodFwd:60,hoodH:40,bumpH:23,whlH:24,whlR:23},
};

// 每个配件的挂载位置、缩放比例（相对 128px 精灵框）与轻微微调
const SPEC={
  // 车头武器（贴紧前杠）
  dozer:     {mount:'front',sz:118,fwd:0.96,up:0},
  plow:      {mount:'front',sz:112,fwd:0.96,up:0},
  spike:     {mount:'front',sz:102,fwd:0.95,up:0},
  ram:       {mount:'front',sz:96, fwd:0.95,up:4},
  saw:       {mount:'front',sz:98, fwd:0.96,up:2,vibe:1},
  drill:     {mount:'front',sz:94, fwd:0.98,up:2,vibe:1},
  shockRam:  {mount:'front',sz:100,fwd:0.95,up:2,spark:1},
  pierce:    {mount:'front',sz:96, fwd:0.98,up:2},
  quakeRam:  {mount:'front',sz:94, fwd:0.96,up:4},
  cannon:    {mount:'roof', sz:104,fwd:0,   up:10},
  // 装甲（车顶/侧身/尾翼）
  lightArmor:{mount:'side', sz:92, fwd:0,   up:4},
  heavyArmor:{mount:'side', sz:90, fwd:0,   up:8},
  reactive:  {mount:'side', sz:92, fwd:0,   up:6},
  spikeArmor:{mount:'side', sz:98, fwd:0,   up:4},
  blastArmor:{mount:'side', sz:88, fwd:0,   up:8},
  cage:      {mount:'roof', sz:112,fwd:0,   up:4},
  shieldGen: {mount:'roof', sz:78, fwd:0,   up:10,aura:1},
  magShell:  {mount:'roof', sz:76, fwd:0,   up:12},
  carbon:    {mount:'wing', sz:98, fwd:-0.84,up:2},
  // 引擎（机盖/车尾）
  turbo:     {mount:'hood', sz:66, fwd:0,   up:8},
  rageEngine:{mount:'hood', sz:74, fwd:0,   up:12},
  v8:        {mount:'hood', sz:78, fwd:0,   up:10},
  stdEngine: {mount:'rear', sz:70, fwd:-0.94,up:4},
  nitro:     {mount:'rear', sz:78, fwd:-0.92,up:10,flame:'#38bdf8'},
  electric:  {mount:'rear', sz:76, fwd:-0.92,up:10},
  twinDash:  {mount:'rear', sz:78, fwd:-0.92,up:8, flame:'#f97316'},
  regenEngine:{mount:'rear',sz:78, fwd:-0.92,up:10},
  lastStand: {mount:'rear', sz:78, fwd:-0.92,up:8, flame:'#ef4444'},
  // 轮胎（road 保留原画车轮）
  offTire:   {mount:'wheel',mul:2.25},
  wide:      {mount:'wheel',mul:2.15},
  chains:    {mount:'wheel',mul:2.2},
  boostTire: {mount:'wheel',mul:2.15},
  driftTire: {mount:'wheel',mul:2.15},
  slick:     {mount:'wheel',mul:2.15},
  anchorTire:{mount:'wheel',mul:2.25},
  tracks:    {mount:'tracks',sz:148},
};

function makeProj(k,d8,sc){
  const D=CAR_DIM[k]||CAR_DIM.sedan;
  const h=d8*Math.PI/4;
  const isoV=ang=>{const wx=Math.sin(ang),wz=Math.cos(ang);return [(wx-wz)*0.70710678,(wx+wz)*0.70710678*D.pitch]};
  const F=isoV(h),R=isoV(h-Math.PI/2);
  const p=(fwd,side,up)=>[(fwd*F[0]+side*R[0])*sc,(D.cy+fwd*F[1]+side*R[1]-up)*sc];
  return {D,F,R,p,sc,d8,visSide:R[1]>=0?1:-1};
}

function stamp(c,id,d8,x,y,sizePx,scaleX=1,scaleY=1){
  const im=PART_IMG[id];
  if(!im||!im.complete||!im.naturalWidth)return false;
  const fx=(d8%4)*128,fy=(d8>>2)*128;
  const w=sizePx*scaleX,h=sizePx*scaleY;
  c.drawImage(im,fx,fy,128,128,x-w/2,y-h/2,w,h);
  return true;
}

function drawPartItem(c,P,id,t,boosting){
  const sp=SPEC[id];
  if(!sp)return;
  const {D,p,sc,d8,visSide}=P;
  if(sp.mount==='front'){
    const jx=sp.vibe?Math.sin(t*45)*1.2*sc:0;
    const pt=p(D.L*sp.fwd,0,D.bumpH+sp.up);
    stamp(c,id,d8,pt[0]+jx,pt[1],sp.sz*sc);
    if(sp.spark){
      const r=(6+Math.sin(t*24)*3)*sc;
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.55;
      const g=c.createRadialGradient(pt[0],pt[1],1,pt[0],pt[1],r*3);
      g.addColorStop(0,'#e0f2fe');g.addColorStop(0.5,'#38bdf8');g.addColorStop(1,'rgba(56,189,248,0)');
      c.fillStyle=g;c.beginPath();c.arc(pt[0],pt[1],r*3,0,Math.PI*2);c.fill();c.restore();
    }
  }else if(sp.mount==='roof'){
    const pt=p(D.roofFwd+sp.fwd,0,D.roofH+sp.up);
    stamp(c,id,d8,pt[0],pt[1],sp.sz*sc);
    if(sp.aura){
      const ct=p(0,0,D.H*0.32),pu=0.97+0.03*Math.sin(t*6);
      c.save();c.translate(ct[0],ct[1]);
      c.strokeStyle='rgba(56,189,248,0.65)';c.lineWidth=Math.max(1.5,3*sc);
      c.fillStyle='rgba(56,189,248,0.09)';
      c.beginPath();c.ellipse(0,0,D.L*0.92*sc*pu,D.H*0.60*sc*pu,0,0,Math.PI*2);c.fill();c.stroke();
      c.restore();
    }
  }else if(sp.mount==='side'){
    if(d8===1||d8===5)return;
    const pt=p(0,visSide*D.W*0.96,D.bumpH+sp.up);
    const isSlab=(id==='heavyArmor'||id==='blastArmor');
    const tilt=(d8===0||d8===4)?-0.42:(d8===2||d8===6)?0.42:0;
    c.save();c.translate(pt[0],pt[1]);if(tilt)c.rotate(tilt);
    if(isSlab){
      // 重甲/防爆甲用宽面帧横向压扁贴合车门下沿
      stamp(c,id,1,0,0,sp.sz*sc,d8===3||d8===7?1.18:0.98,0.52);
    }else{
      const sd=d8===3||d8===7?3:2;
      stamp(c,id,sd,0,0,sp.sz*sc,d8===3||d8===7?1.1:0.95,0.82);
    }
    c.restore();
  }else if(sp.mount==='wing'){
    const pt=p(D.L*sp.fwd,0,D.roofH*0.82+sp.up);
    stamp(c,id,d8,pt[0],pt[1],sp.sz*sc);
  }else if(sp.mount==='hood'){
    const pt=p(D.hoodFwd,0,D.hoodH+sp.up);
    stamp(c,id,d8,pt[0],pt[1],sp.sz*sc);
  }else if(sp.mount==='rear'){
    const pt=p(D.L*sp.fwd,0,D.bumpH+sp.up);
    stamp(c,id,d8,pt[0],pt[1],sp.sz*sc);
    if(sp.flame&&boosting){
      const fl=p(D.L*sp.fwd-26,0,D.bumpH+sp.up);
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.75;
      const g=c.createRadialGradient(fl[0],fl[1],2,fl[0],fl[1],22*sc);
      g.addColorStop(0,'#ffffff');g.addColorStop(0.4,sp.flame);g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;c.beginPath();c.arc(fl[0],fl[1],22*sc,0,Math.PI*2);c.fill();c.restore();
    }
  }else if(sp.mount==='wheel'){
    if(d8===1||d8===5)return;
    const side=visSide*D.W*0.95;
    const wF=p(D.wf,side,D.whlH),wR=p(D.wr,side,D.whlH);
    const sz=D.whlR*sp.mul*sc;
    const wd=d8===3||d8===7?3:(d8===0||d8===4?2:0);
    const sx=d8===3||d8===7?1.0:0.90;
    stamp(c,id,wd,wR[0],wR[1],sz,sx,1.0);
    stamp(c,id,wd,wF[0],wF[1],sz,sx,1.0);
  }else if(sp.mount==='tracks'){
    if(d8===1||d8===5)return;
    const side=visSide*D.W*0.96;
    const pt=p((D.wf+D.wr)*0.5,side,D.whlH-2);
    const tilt=(d8===0||d8===4)?-0.42:(d8===2||d8===6)?0.42:0;
    c.save();c.translate(pt[0],pt[1]);if(tilt)c.rotate(tilt);
    stamp(c,id,3,0,0,sp.sz*sc,d8===3||d8===7?1.24:1.10,0.84);
    c.restore();
  }
}

function splitEq(eq){
  if(!eq||!eq.length)return null;
  const out={front:null,armor:null,engine:null,tire:null};
  for(const id of eq){
    const p=typeof PARTS!=='undefined'&&PARTS[id];
    if(p&&p.slot)out[p.slot]=id;
  }
  return (out.front||out.armor||out.engine||out.tire)?out:null;
}

window.__drawSliceParts=function(c2d,k,eq,d8,x,y,sc,rot,layer,opts){
  const S=splitEq(eq);
  if(!S)return;
  const t=(opts&&opts.t!=null)?opts.t:(performance.now()*0.001);
  const boosting=!!(opts&&opts.boosting);
  const P=makeProj(k,d8,sc);
  const frontInFront=(d8===0||d8===1||d8===2||d8===3||d8===7);
  const rearInFront=(d8===3||d8===4||d8===5||d8===6||d8===7);
  const engMount=S.engine&&SPEC[S.engine]&&SPEC[S.engine].mount;
  const armMount=S.armor&&SPEC[S.armor]&&SPEC[S.armor].mount;
  c2d.save();
  c2d.translate(x,y);
  if(rot)c2d.rotate(rot);
  if(layer==='back'){
    if(S.front&&S.front!=='cannon'&&!frontInFront)drawPartItem(c2d,P,S.front,t,boosting);
    if(S.engine&&engMount==='rear'&&!rearInFront)drawPartItem(c2d,P,S.engine,t,boosting);
  }else{
    if(S.tire&&S.tire!=='road')drawPartItem(c2d,P,S.tire,t,boosting);
    if(S.armor&&armMount!=='roof')drawPartItem(c2d,P,S.armor,t,boosting);
    if(S.engine&&engMount==='hood')drawPartItem(c2d,P,S.engine,t,boosting);
    if(S.front&&S.front!=='cannon'&&frontInFront)drawPartItem(c2d,P,S.front,t,boosting);
    if(S.engine&&engMount==='rear'&&rearInFront)drawPartItem(c2d,P,S.engine,t,boosting);
    if(S.armor&&armMount==='roof')drawPartItem(c2d,P,S.armor,t,boosting);
    if(S.front==='cannon')drawPartItem(c2d,P,'cannon',t,boosting);
  }
  c2d.restore();
};
})();
