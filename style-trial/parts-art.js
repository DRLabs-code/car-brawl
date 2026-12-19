// 手绘赛璐璐透明 PNG 配件渲染引擎 v8（36 套手绘 8 方向精灵 × 像素实测车轮/锚点表，零重影/零悬空/零重叠）
(()=>{
const V='?v=42';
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

// 像素实测 8 车型 × 8 方向车轮中心 [x, y, radius]（相对 288×288 帧锚点 (144, 184.32)）
const WHEELS={"fang":{"0":[[2,26.7,18],[72,-26.3,16]],"1":[[-43,37.7,16],[42,37.7,16]],"2":[[-72,-26.3,16],[-2,26.7,18]],"3":[[-66,6.7,21],[70,8.7,20]],"4":[[8,15.7,18],[76,-30.3,17]],"5":[[-43,26.7,16],[43,26.7,16]],"6":[[-76,-30.3,17],[-8,15.7,18]],"7":[[-70,8.7,20],[66,6.7,21]]},"sedan":{"0":[[-3,28.7,17],[72,-15.3,15]],"1":[[-44,37.7,16],[43,37.7,16]],"2":[[-72,-15.3,15],[3,28.7,17]],"3":[[-69,16.7,17],[69,16.7,17]],"4":[[-3,24.7,17],[77,-19.3,16]],"5":[[-42,33.7,16],[42,33.7,16]],"6":[[-77,-19.3,16],[3,24.7,17]],"7":[[-69,16.7,17],[69,16.7,17]]},"beast":{"0":[[-8,44.7,20],[81,-3.3,18]],"1":[[-45,49.7,16],[44,49.7,16]],"2":[[-81,-3.3,18],[8,44.7,20]],"3":[[-66,26.7,20],[75,27.7,19]],"4":[[-1,35.7,19],[81,-15.3,21]],"5":[[-50,44.7,16],[49,44.7,16]],"6":[[-81,-15.3,21],[1,35.7,19]],"7":[[-75,27.7,19],[66,26.7,20]]},"tyrant":{"0":[[-14,54.7,21],[83,-11.3,19]],"1":[[-51,63.7,16],[50,63.7,16]],"2":[[-83,-11.3,19],[14,54.7,21]],"3":[[-79,30.7,21],[80,31.7,20]],"4":[[-5,43.7,20],[87,-31.3,19]],"5":[[-49,52.7,16],[49,52.7,16]],"6":[[-87,-31.3,19],[5,43.7,20]],"7":[[-80,31.7,20],[79,30.7,21]]},"pickup":{"0":[[-5,35.7,19],[70,-20.3,18]],"1":[[-42,48.7,16],[42,48.7,16]],"2":[[-70,-20.3,18],[5,35.7,19]],"3":[[-73,19.7,18],[77,19.7,18]],"4":[[0,29,17],[65,-31.3,19]],"5":[[-42,48.7,16],[42,48.7,16]],"6":[[-65,-31.3,19],[0,29,17]],"7":[[-77,19.7,18],[73,19.7,18]]},"truck":{"0":[[-21,63.7,20],[91,5.7,18]],"1":[[-56,75.7,16],[56,75.7,16]],"2":[[-91,5.7,18],[21,63.7,20]],"3":[[-74,50.7,15],[70,51.7,14]],"4":[[12,48.7,17],[81,-4.3,20]],"5":[[-55,70.7,16],[55,70.7,16]],"6":[[-81,-4.3,20],[-12,48.7,17]],"7":[[-70,51.7,14],[74,50.7,15]]},"bus":{"0":[[-14,52.7,17],[80,-5.3,16]],"1":[[-49,59.7,16],[47,59.7,16]],"2":[[-80,-5.3,16],[14,52.7,17]],"3":[[-74,29.7,17],[53,29.7,17]],"4":[[-1,42.7,18],[69,-1.3,17]],"5":[[-43,63.7,16],[43,63.7,16]],"6":[[-69,-1.3,17],[1,42.7,18]],"7":[[-53,29.7,17],[74,29.7,17]]},"van":{"0":[[2,33.7,18],[78,-6.3,17]],"1":[[-49,38.7,16],[48,38.7,16]],"2":[[-78,-6.3,17],[-2,33.7,18]],"3":[[-71,20.7,18],[70,20.7,18]],"4":[[-13,19.7,16],[80,-16.3,18]],"5":[[-48,34.7,16],[48,34.7,16]],"6":[[-80,-16.3,18],[13,19.7,16]],"7":[[-70,20.7,18],[71,20.7,18]]}};

// 8 车型 3D 锚点参数（逐车标定自 car_*_8dir.png 轮廓）
const CAR_DIM={
  fang:  {L:106,W:52,H:98, cy:4,   pitch:0.42,roofFwd:-10,roofH:58,hoodFwd:46,hoodH:33,bumpH:18,sideUp:4},
  sedan: {L:104,W:52,H:108,cy:10,  pitch:0.42,roofFwd:-6, roofH:68,hoodFwd:46,hoodH:37,bumpH:20,sideUp:4},
  beast: {L:104,W:54,H:136,cy:22,  pitch:0.42,roofFwd:-4, roofH:98,hoodFwd:50,hoodH:47,bumpH:23,sideUp:5},
  tyrant:{L:110,W:58,H:145,cy:24,  pitch:0.42,roofFwd:-4, roofH:106,hoodFwd:52,hoodH:50,bumpH:26,sideUp:7},
  pickup:{L:106,W:52,H:116,cy:14,  pitch:0.42,roofFwd:6,  roofH:80,hoodFwd:50,hoodH:40,bumpH:21,sideUp:4},
  truck: {L:112,W:62,H:176,cy:36,  pitch:0.42,roofFwd:-14,roofH:134,hoodFwd:64,hoodH:54,bumpH:28,sideUp:13},
  bus:   {L:116,W:56,H:135,cy:20,  pitch:0.42,roofFwd:0,  roofH:98,hoodFwd:66,hoodH:44,bumpH:23,sideUp:8},
  van:   {L:84, W:54,H:118,cy:11,  pitch:0.42,roofFwd:-4, roofH:82,hoodFwd:46,hoodH:38,bumpH:18,sideUp:5},
};

// 每个配件的挂载位置、缩放比例（相对 128px 精灵框）
const SPEC={
  // 车头武器（紧贴前杠中心，比例紧凑不遮挡车轮）
  dozer:     {mount:'front',sz:96, sideSz:82,fwd:0.94,sideFwd:1.02,up:0},
  plow:      {mount:'front',sz:94, sideSz:84,fwd:0.94,sideFwd:1.00,up:0},
  spike:     {mount:'front',sz:88, sideSz:80,fwd:0.93,sideFwd:0.98,up:0},
  ram:       {mount:'front',sz:74, sideSz:70,fwd:0.92,sideFwd:0.96,up:3},
  saw:       {mount:'front',sz:82, sideSz:78,fwd:0.95,sideFwd:1.00,up:1,vibe:1},
  drill:     {mount:'front',sz:82, sideSz:78,fwd:0.96,sideFwd:1.02,up:2,vibe:1},
  shockRam:  {mount:'front',sz:84, sideSz:78,fwd:0.94,sideFwd:0.98,up:2,spark:1},
  pierce:    {mount:'front',sz:84, sideSz:78,fwd:0.96,sideFwd:1.00,up:2},
  quakeRam:  {mount:'front',sz:78, sideSz:74,fwd:0.92,sideFwd:0.96,up:3},
  cannon:    {mount:'roof', sz:96, fwd:0,   up:8},
  // 装甲（紧贴车门腰线或车顶，绝不悬空/绝不压履带）
  lightArmor:{mount:'side', wMul:0.62,hRatio:0.52},
  heavyArmor:{mount:'side', wMul:0.66,hRatio:0.44,slab:1},
  reactive:  {mount:'side', wMul:0.64,hRatio:0.50},
  spikeArmor:{mount:'side', wMul:0.66,hRatio:0.50},
  blastArmor:{mount:'side', wMul:0.64,hRatio:0.44,slab:1},
  cage:      {mount:'roof', sz:86, fwd:0,   up:-4},
  shieldGen: {mount:'roof', sz:72, fwd:0,   up:8,aura:1},
  magShell:  {mount:'roof', sz:68, fwd:0,   up:10},
  carbon:    {mount:'wing', sz:88, fwd:-0.84,up:2},
  // 引擎（低矮贴合机盖或车尾，与车头武器留足间距）
  turbo:     {mount:'hood', sz:50, fwd:-4,  up:5},
  rageEngine:{mount:'hood', sz:54, fwd:-6,  up:6},
  v8:        {mount:'hood', sz:58, fwd:-6,  up:6},
  stdEngine: {mount:'rear', sz:62, fwd:-0.92,up:4},
  nitro:     {mount:'rear', sz:70, fwd:-0.92,up:8, flame:'#38bdf8'},
  electric:  {mount:'rear', sz:68, fwd:-0.92,up:8},
  twinDash:  {mount:'rear', sz:70, fwd:-0.92,up:7, flame:'#f97316'},
  regenEngine:{mount:'rear',sz:68, fwd:-0.92,up:8},
  lastStand: {mount:'rear', sz:70, fwd:-0.92,up:7, flame:'#ef4444'},
  // 轮胎（按像素实测车轮中心 100% 精准覆盖，零双轮重影）
  offTire:   {mount:'wheel',rMul:2.62},
  wide:      {mount:'wheel',rMul:2.56},
  chains:    {mount:'wheel',rMul:2.60},
  boostTire: {mount:'wheel',rMul:2.56},
  driftTire: {mount:'wheel',rMul:2.56},
  slick:     {mount:'wheel',rMul:2.56},
  anchorTire:{mount:'wheel',rMul:2.62},
  tracks:    {mount:'tracks'},
};

function makeProj(k,d8,sc){
  const D=CAR_DIM[k]||CAR_DIM.sedan;
  const h=d8*Math.PI/4;
  const isoV=ang=>{const wx=Math.sin(ang),wz=Math.cos(ang);return [(wx-wz)*0.70710678,(wx+wz)*0.70710678*D.pitch]};
  const F=isoV(h),R=isoV(h-Math.PI/2);
  const p=(fwd,side,up)=>[(fwd*F[0]+side*R[0])*sc,(D.cy+fwd*F[1]+side*R[1]-up)*sc];
  return {k,D,F,R,p,sc,d8,visSide:R[1]>=0?1:-1};
}

function stamp(c,id,d8,x,y,w,h){
  const im=PART_IMG[id];
  if(!im||!im.complete||!im.naturalWidth)return false;
  const fx=(d8%4)*128,fy=(d8>>2)*128;
  c.drawImage(im,fx,fy,128,128,x-w/2,y-h/2,w,h);
  return true;
}

function getWheels(k,d8){
  const cw=WHEELS[k]||WHEELS.sedan;
  return cw[String(d8)]||[];
}

function drawPartItem(c,P,id,t,boosting){
  const sp=SPEC[id];
  if(!sp)return;
  const {k,D,p,sc,d8}=P;
  const isSide=(d8===3||d8===7);

  if(sp.mount==='front'){
    const jx=sp.vibe?Math.sin(t*45)*1.0*sc:0;
    const fwd=isSide?(sp.sideFwd||sp.fwd):sp.fwd;
    const sz=(isSide?(sp.sideSz||sp.sz):sp.sz)*sc;
    const pt=p(D.L*fwd,0,D.bumpH+sp.up);
    stamp(c,id,d8,pt[0]+jx,pt[1],sz,sz);
    if(sp.spark){
      const r=(5+Math.sin(t*24)*2.5)*sc;
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.5;
      const g=c.createRadialGradient(pt[0],pt[1],1,pt[0],pt[1],r*2.8);
      g.addColorStop(0,'#e0f2fe');g.addColorStop(0.5,'#38bdf8');g.addColorStop(1,'rgba(56,189,248,0)');
      c.fillStyle=g;c.beginPath();c.arc(pt[0],pt[1],r*2.8,0,Math.PI*2);c.fill();c.restore();
    }
  }else if(sp.mount==='roof'){
    const pt=p(D.roofFwd+sp.fwd,0,D.roofH+sp.up);
    const sz=sp.sz*sc;
    stamp(c,id,d8,pt[0],pt[1],sz,sz);
    if(sp.aura){
      const ct=p(0,0,D.H*0.32),pu=0.97+0.03*Math.sin(t*6);
      c.save();c.translate(ct[0],ct[1]);
      c.strokeStyle='rgba(56,189,248,0.65)';c.lineWidth=Math.max(1.5,3*sc);
      c.fillStyle='rgba(56,189,248,0.09)';
      c.beginPath();c.ellipse(0,0,D.L*0.92*sc*pu,D.H*0.58*sc*pu,0,0,Math.PI*2);c.fill();c.stroke();
      c.restore();
    }
  }else if(sp.mount==='side'){
    if(d8===1||d8===5)return;
    const ws=getWheels(k,d8);
    if(ws.length<2)return;
    const w0=ws[0],w1=ws[1];
    // 严格锚定在前后轮拱之间的车门腰线上方，绝不悬空、绝不与车轮/履带重叠
    const mx=(w0[0]+w1[0])*0.5,my=(w0[1]+w1[1])*0.5;
    const dist=Math.hypot(w1[0]-w0[0],w1[1]-w0[1]);
    const r=(w0[2]+w1[2])*0.5;
    const tilt=Math.atan2(w1[1]-w0[1],w1[0]-w0[0]);
    const lift=r*1.18+D.sideUp;
    const aw=Math.min(dist*sp.wMul,86)*sc;
    const ah=aw*sp.hRatio;
    c.save();
    c.translate(mx*sc,(my-lift)*sc);
    c.rotate(tilt);
    stamp(c,id,sp.slab?1:3,0,0,aw,ah);
    c.restore();
  }else if(sp.mount==='wing'){
    const pt=p(D.L*sp.fwd,0,D.roofH*0.80+sp.up);
    const sz=sp.sz*sc;
    stamp(c,id,d8,pt[0],pt[1],sz,sz);
  }else if(sp.mount==='hood'){
    const pt=p(D.hoodFwd+sp.fwd,0,D.hoodH+sp.up);
    const sz=sp.sz*sc;
    stamp(c,id,d8,pt[0],pt[1],sz,sz);
  }else if(sp.mount==='rear'){
    const pt=p(D.L*sp.fwd,0,D.bumpH+sp.up);
    const sz=sp.sz*sc;
    stamp(c,id,d8,pt[0],pt[1],sz,sz);
    if(sp.flame&&boosting){
      const fl=p(D.L*sp.fwd-24,0,D.bumpH+sp.up);
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=0.75;
      const g=c.createRadialGradient(fl[0],fl[1],2,fl[0],fl[1],20*sc);
      g.addColorStop(0,'#ffffff');g.addColorStop(0.4,sp.flame);g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;c.beginPath();c.arc(fl[0],fl[1],20*sc,0,Math.PI*2);c.fill();c.restore();
    }
  }else if(sp.mount==='wheel'){
    if(d8===1||d8===5)return;
    const ws=getWheels(k,d8);
    const wd=isSide?3:(d8===0||d8===4?2:0);
    const sx=isSide?1.0:0.92;
    for(const w of ws){
      const sz=w[2]*sp.rMul*sc;
      stamp(c,id,wd,w[0]*sc,w[1]*sc,sz*sx,sz);
    }
  }else if(sp.mount==='tracks'){
    const ws=getWheels(k,d8);
    if(ws.length<2)return;
    if(d8===1||d8===5){
      // 正前/正后视角：左右底角各显示履带端面，不消失
      for(const w of ws){
        stamp(c,id,1,w[0]*sc,(w[1]+2)*sc,w[2]*1.9*sc,w[2]*2.0*sc);
      }
      return;
    }
    const w0=ws[0],w1=ws[1];
    const mx=(w0[0]+w1[0])*0.5,my=(w0[1]+w1[1])*0.5;
    const dist=Math.hypot(w1[0]-w0[0],w1[1]-w0[1]);
    const r=(w0[2]+w1[2])*0.5;
    const tilt=Math.atan2(w1[1]-w0[1],w1[0]-w0[0]);
    const tw=(dist+r*2.75)*sc;
    const th=(r*3.20)*sc;
    c.save();
    c.translate(mx*sc,(my-1)*sc);
    c.rotate(tilt);
    stamp(c,id,3,0,0,tw,th);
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
