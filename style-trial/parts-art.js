// 粗描边赛璐璐改装配件渲染引擎（8 车型 × 8 方向 × 37 配件，车库/菜单/局内 100% 同步）
(()=>{
const INK='#18181b';

// 8 车型 3D 比例参数（像素标定自 sprites/slice/car_*_8dir.png，相对 288×288 帧锚点 (144, 184.3)）
const CAR_DIM={
  fang:  {L:115,W:55,H:98, cy:5.5, pitch:0.42,wf:59,wr:-55,roofFwd:-10,roofH:62,hoodFwd:64,hoodH:33,bumpH:24,whlH:22,whlR:20},
  sedan: {L:113,W:56,H:108,cy:11,  pitch:0.42,wf:57,wr:-56,roofFwd:-8, roofH:72,hoodFwd:63,hoodH:36,bumpH:26,whlH:23,whlR:20},
  beast: {L:115,W:57,H:136,cy:23.5,pitch:0.42,wf:62,wr:-60,roofFwd:-4, roofH:102,hoodFwd:66,hoodH:46,bumpH:29,whlH:27,whlR:24},
  tyrant:{L:118,W:62,H:145,cy:25.5,pitch:0.42,wf:62,wr:-63,roofFwd:-4, roofH:110,hoodFwd:68,hoodH:50,bumpH:31,whlH:28,whlR:25},
  pickup:{L:119,W:55,H:116,cy:15.5,pitch:0.42,wf:60,wr:-59,roofFwd:6,  roofH:84,hoodFwd:68,hoodH:40,bumpH:26,whlH:25,whlR:22},
  truck: {L:125,W:67,H:176,cy:38,  pitch:0.42,wf:62,wr:-59,roofFwd:-16,roofH:138,hoodFwd:80,hoodH:56,bumpH:35,whlH:28,whlR:24},
  bus:   {L:128,W:60,H:135,cy:21.5,pitch:0.42,wf:63,wr:-65,roofFwd:0,  roofH:102,hoodFwd:82,hoodH:46,bumpH:29,whlH:25,whlR:22},
  van:   {L:116,W:61,H:120,cy:14,  pitch:0.42,wf:59,wr:-58,roofFwd:-4, roofH:88,hoodFwd:68,hoodH:40,bumpH:26,whlH:24,whlR:21},
};

function makeProj(k,d8,sc){
  const D=CAR_DIM[k]||CAR_DIM.sedan;
  const h=d8*Math.PI/4;
  const isoV=ang=>{
    const wx=Math.sin(ang),wz=Math.cos(ang);
    return [(wx-wz)*0.70710678,(wx+wz)*0.70710678*D.pitch];
  };
  const F=isoV(h),R=isoV(h-Math.PI/2);
  const p=(fwd,side,up)=>[(fwd*F[0]+side*R[0])*sc,(D.cy+fwd*F[1]+side*R[1]-up)*sc];
  const visSide=R[1]>=0?1:-1;
  return {D,F,R,p,sc,d8,visSide,lw:Math.max(1.4,4.2*sc)};
}

function poly(c,pts,fill,lw,stroke=INK){
  c.beginPath();
  for(let i=0;i<pts.length;i++)i?c.lineTo(pts[i][0],pts[i][1]):c.moveTo(pts[i][0],pts[i][1]);
  c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(lw>0){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke()}
}

function line(c,a,b,lw,stroke=INK){
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
  c.strokeStyle=stroke;c.lineWidth=lw;c.lineCap='round';c.stroke();
}

function drawBox(c,P,f0,f1,s0,s1,u0,u1,cTop,cFront,cSide){
  const {p,lw,d8,visSide}=P;
  const top=[p(f0,s0,u1),p(f1,s0,u1),p(f1,s1,u1),p(f0,s1,u1)];
  const faceF=(d8===0||d8===1||d8===2||d8===3||d8===7)?f1:f0;
  const front=[p(faceF,s0,u0),p(faceF,s1,u0),p(faceF,s1,u1),p(faceF,s0,u1)];
  const faceS=visSide>0?s1:s0;
  const side=[p(f0,faceS,u0),p(f1,faceS,u0),p(f1,faceS,u1),p(f0,faceS,u1)];
  if(d8!==1&&d8!==5)poly(c,side,cSide,lw);
  if(d8!==3&&d8!==7)poly(c,front,cFront,lw);
  poly(c,top,cTop,lw);
}

function drawTube(c,a,b,r,fill,hi,lw){
  const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const nx=-Math.sin(ang)*r,ny=Math.cos(ang)*r;
  poly(c,[[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]],fill,lw);
  if(hi){
    c.beginPath();c.moveTo(a[0]+nx*0.45,a[1]+ny*0.45);c.lineTo(b[0]+nx*0.45,b[1]+ny*0.45);
    c.strokeStyle=hi;c.lineWidth=Math.max(1,r*0.42);c.lineCap='round';c.stroke();
  }
}

// ==================== 1. 车头武器（front）====================
function drawFrontWeapon(c,P,id,t){
  const {D,p,sc,lw}=P;
  const f=D.L*0.92,w=D.W*0.86,u=D.bumpH;
  if(id==='spike'){
    drawBox(c,P,f-6,f+8,-w,w,u-10,u+8,'#64748b','#475569','#334155');
    for(const s of [-0.78,-0.39,0,0.39,0.78]){
      const sw=w*s,tip=p(f+34,sw,u+1);
      const b1=p(f+5,sw-7,u-7),b2=p(f+5,sw+7,u-7),b3=p(f+5,sw,u+9);
      poly(c,[b1,b2,tip],'#94a3b8',lw);
      poly(c,[b1,b3,tip],'#f1f5f9',lw*0.85);
    }
  }else if(id==='plow'){
    const tipF=f+32;
    const ptsBot=[p(f+6,-w*1.12,u-16),p(tipF,0,u-16),p(f+6,w*1.12,u-16)];
    const ptsTop=[p(f-2,-w*1.05,u+14),p(f+18,0,u+12),p(f-2,w*1.05,u+14)];
    poly(c,[ptsBot[0],ptsBot[1],ptsTop[1],ptsTop[0]],'#facc15',lw);
    poly(c,[ptsBot[1],ptsBot[2],ptsTop[2],ptsTop[1]],'#eab308',lw);
    line(c,ptsBot[0],ptsBot[1],lw*1.2,'#e2e8f0');
    line(c,ptsBot[1],ptsBot[2],lw*1.2,'#cbd5e1');
    for(const k of [-0.6,-0.25,0.25,0.6])line(c,p(f+10,w*k,u-10),p(f+4,w*(k+0.12),u+9),lw*1.1,INK);
  }else if(id==='ram'){
    drawBox(c,P,f-4,f+14,-w*0.55,w*0.55,u-8,u+8,'#475569','#334155','#1e293b');
    drawBox(c,P,f+12,f+32,-w*0.76,w*0.76,u-13,u+15,'#94a3b8','#64748b','#475569');
    drawBox(c,P,f+26,f+36,-w*0.62,w*0.62,u-9,u+11,'#fbbf24','#f59e0b','#d97706');
  }else if(id==='dozer'){
    drawBox(c,P,f-6,f+10,-w*0.75,w*0.75,u-6,u+6,'#475569','#334155','#1e293b');
    drawBox(c,P,f+8,f+26,-w*1.24,w*1.24,u-18,u+22,'#fbbf24','#f59e0b','#d97706');
    drawBox(c,P,f+6,f+20,-w*1.1,w*1.1,u+22,u+31,'#334155','#1e293b','#0f172a');
    for(const k of [-0.85,-0.35,0.15,0.65])line(c,p(f+26,w*k,u-13),p(f+26,w*(k+0.2),u+17),lw*1.2,INK);
  }else if(id==='saw'){
    drawBox(c,P,f-4,f+14,-w*0.88,w*0.88,u-6,u+8,'#475569','#334155','#1e293b');
    const spin=t*14;
    for(const s of [-0.52,0.52]){
      const ctr=p(f+24,w*s,u+2),R=22*sc;
      c.save();c.translate(ctr[0],ctr[1]);c.scale(1,0.56);
      c.beginPath();
      const teeth=10;
      for(let i=0;i<teeth*2;i++){
        const a=spin+i*Math.PI/teeth,rr=i%2?R*0.76:R*1.08;
        i?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);
      }
      c.closePath();c.fillStyle='#e2e8f0';c.fill();c.strokeStyle=INK;c.lineWidth=lw*1.2;c.stroke();
      c.beginPath();c.arc(0,0,R*0.36,0,Math.PI*2);c.fillStyle='#ef4444';c.fill();c.stroke();
      c.restore();
    }
  }else if(id==='drill'){
    drawBox(c,P,f-4,f+12,-w*0.58,w*0.58,u-10,u+12,'#334155','#1e293b','#0f172a');
    const tip=p(f+50,0,u+2);
    const bL=p(f+10,-w*0.46,u-6),bR=p(f+10,w*0.46,u-6),bT=p(f+10,0,u+18);
    poly(c,[bL,bR,tip],'#dc2626',lw);
    poly(c,[bL,bT,tip],'#f87171',lw);
    poly(c,[bT,bR,tip],'#ef4444',lw);
    const ph=(t*6)%1;
    for(let i=0;i<3;i++){
      const k=0.18+((i+ph)/3)*0.72,fCur=f+10+40*k,rW=w*0.44*(1-k),rH=16*(1-k);
      line(c,p(fCur,-rW,u-4+rH*0.2),p(fCur+5,rW,u+4+rH*0.8),lw*1.1,'#f1f5f9');
    }
  }else if(id==='shockRam'){
    drawBox(c,P,f-4,f+10,-w*0.9,w*0.9,u-8,u+10,'#334155','#1e293b','#0f172a');
    const pL=p(f+34,-w*0.66,u+4),pR=p(f+34,w*0.66,u+4);
    drawTube(c,p(f+6,-w*0.66,u+2),pL,6.5*sc,'#f97316','#fdba74',lw);
    drawTube(c,p(f+6,w*0.66,u+2),pR,6.5*sc,'#f97316','#fdba74',lw);
    for(const pt of [pL,pR]){
      c.beginPath();c.arc(pt[0],pt[1],6.5*sc,0,Math.PI*2);
      c.fillStyle='#38bdf8';c.fill();c.strokeStyle=INK;c.lineWidth=lw*0.85;c.stroke();
    }
    const m1=p(f+34+Math.sin(t*22)*5,-w*0.22,u+4+Math.cos(t*19)*5);
    const m2=p(f+34+Math.cos(t*25)*5,w*0.22,u+4+Math.sin(t*21)*5);
    c.beginPath();c.moveTo(pL[0],pL[1]);c.lineTo(m1[0],m1[1]);c.lineTo(m2[0],m2[1]);c.lineTo(pR[0],pR[1]);
    c.strokeStyle='#38bdf8';c.lineWidth=Math.max(2,4.5*sc);c.stroke();
    c.strokeStyle='#e0f2fe';c.lineWidth=Math.max(1,2*sc);c.stroke();
  }else if(id==='pierce'){
    drawBox(c,P,f-4,f+10,-w*0.86,w*0.86,u-8,u+9,'#475569','#334155','#1e293b');
    const tip=p(f+56,0,u+2);
    poly(c,[p(f+8,-w*0.32,u-6),p(f+8,w*0.32,u-6),tip],'#64748b',lw);
    poly(c,[p(f+8,-w*0.32,u-6),p(f+8,0,u+14),tip],'#f1f5f9',lw);
    poly(c,[p(f+8,0,u+14),p(f+8,w*0.32,u-6),tip],'#cbd5e1',lw);
    for(const s of [-1,1])poly(c,[p(f+6,s*w*0.52,u-4),p(f+6,s*w*0.86,u+4),p(f+30,s*w*0.72,u+2)],'#ef4444',lw);
  }else if(id==='quakeRam'){
    drawBox(c,P,f-4,f+14,-w*0.95,w*0.95,u-10,u+12,'#475569','#334155','#1e293b');
    drawBox(c,P,f+12,f+30,-w*1.06,w*1.06,u-12,u+16,'#a855f7','#7c3aed','#5b21b6');
    const pulse=0.7+0.3*Math.sin(t*10);
    for(const s of [-0.55,0.55]){
      const pt=p(f+31,w*s,u+3);
      c.beginPath();c.arc(pt[0],pt[1],8*sc*pulse,0,Math.PI*2);
      c.fillStyle='#e9d5ff';c.fill();c.strokeStyle='#7c3aed';c.lineWidth=lw*0.9;c.stroke();
    }
  }
}

// ==================== 1B. 车顶火炮（cannon）====================
function drawRoofCannon(c,P){
  const {D,p,sc,lw}=P;
  const rf=D.roofFwd,rh=D.roofH;
  const base=p(rf,0,rh);
  c.save();c.translate(base[0],base[1]);c.scale(1,0.54);
  c.beginPath();c.arc(0,0,28*sc,0,Math.PI*2);
  c.fillStyle='#334155';c.fill();c.strokeStyle=INK;c.lineWidth=lw*1.3;c.stroke();
  c.restore();
  drawBox(c,P,rf-22,rf+20,-20,20,rh+2,rh+24,'#64748b','#475569','#334155');
  const hatch=p(rf-5,0,rh+25);
  c.save();c.translate(hatch[0],hatch[1]);c.scale(1,0.54);
  c.beginPath();c.arc(0,0,10*sc,0,Math.PI*2);
  c.fillStyle='#94a3b8';c.fill();c.strokeStyle=INK;c.lineWidth=lw;c.stroke();
  c.restore();
  const b0=p(rf+14,0,rh+14),b1=p(rf+76,0,rh+16),bMid=p(rf+54,0,rh+15.3);
  drawTube(c,b0,b1,7.5*sc,'#475569','#94a3b8',lw);
  drawTube(c,p(rf+46,0,rh+15),bMid,8.2*sc,'#f59e0b','#fde047',lw*0.85);
  drawTube(c,p(rf+70,0,rh+15.8),p(rf+84,0,rh+16.3),10.5*sc,'#1e293b','#64748b',lw);
}

// ==================== 2. 装甲（armor）====================
function drawArmor(c,P,id,t){
  const {D,p,sc,lw,visSide,d8}=P;
  const s=visSide*(D.W*0.97),fA=-D.L*0.64,fB=D.L*0.62,u0=D.bumpH-8,u1=D.bumpH+20;
  if(id==='lightArmor'){
    if(d8!==1&&d8!==5){
      poly(c,[p(fA,s,u0),p(fB,s,u0),p(fB-8,s,u1-2),p(fA+8,s,u1-2)],'#94a3b8',lw);
      line(c,p(fA+10,s,u1-6),p(fB-10,s,u1-6),lw*0.7,'#e2e8f0');
    }
    drawBox(c,P,D.L*0.82,D.L*0.95,-D.W*0.85,D.W*0.85,u0+2,u0+14,'#cbd5e1','#94a3b8','#64748b');
  }else if(id==='cage'){
    const rh=D.roofH+6,rf0=D.roofFwd-D.L*0.36,rf1=D.roofFwd+D.L*0.34,rw=D.W*0.72;
    const col='#f59e0b',hi='#fde047';
    drawTube(c,p(rf0,-rw,rh),p(rf1,-rw,rh),4.5*sc,col,hi,lw*0.85);
    drawTube(c,p(rf0,rw,rh),p(rf1,rw,rh),4.5*sc,col,hi,lw*0.85);
    drawTube(c,p(rf0,-rw,rh),p(rf0,rw,rh),4.5*sc,col,hi,lw*0.85);
    drawTube(c,p(rf1,-rw,rh),p(rf1,rw,rh),4.5*sc,col,hi,lw*0.85);
    const cs=visSide*rw;
    drawTube(c,p(rf0,cs,rh),p(rf0-10,visSide*D.W*0.92,u1),4.2*sc,col,hi,lw*0.85);
    drawTube(c,p(rf1,cs,rh),p(rf1+10,visSide*D.W*0.92,u1),4.2*sc,col,hi,lw*0.85);
  }else if(id==='heavyArmor'){
    if(d8!==1&&d8!==5){
      const sOut=visSide*(D.W*1.05);
      poly(c,[p(fA,sOut,u0),p(fB,sOut,u0),p(fB-6,sOut,u1),p(fA+6,sOut,u1)],'#475569',lw*1.05);
      line(c,p(fA+8,sOut,u1-4),p(fB-8,sOut,u1-4),lw*0.7,'#94a3b8');
      for(let i=-2;i<=2;i++){
        const rv=p(i*D.L*0.24,sOut,u0+10);
        c.beginPath();c.arc(rv[0],rv[1],3.2*sc,0,Math.PI*2);c.fillStyle='#e2e8f0';c.fill();c.strokeStyle=INK;c.lineWidth=lw*0.6;c.stroke();
      }
    }
    drawBox(c,P,D.roofFwd-24,D.roofFwd+24,-D.W*0.54,D.W*0.54,D.roofH-2,D.roofH+4,'#64748b','#475569','#334155');
  }else if(id==='reactive'){
    if(d8!==1&&d8!==5){
      for(let i=0;i<4;i++){
        const a=fA+i*(fB-fA)/4+3,b=a+(fB-fA)/4-6;
        drawBox(c,P,a,b,visSide*(D.W*0.9),visSide*(D.W*1.08),u0+2,u1+4,'#84cc16','#65a30d','#4d7c0f');
      }
    }else{
      drawBox(c,P,D.roofFwd-24,D.roofFwd+24,-D.W*0.66,D.W*0.66,D.roofH-1,D.roofH+6,'#84cc16','#65a30d','#4d7c0f');
    }
  }else if(id==='spikeArmor'){
    if(d8!==1&&d8!==5){
      poly(c,[p(fA,s,u0+4),p(fB,s,u0+4),p(fB,s,u1-2),p(fA,s,u1-2)],'#334155',lw);
      for(let i=-2;i<=2;i++){
        const fx=i*D.L*0.26,tip=p(fx,visSide*(D.W*1.38),u0+11);
        poly(c,[p(fx-8,s,u0+6),p(fx+8,s,u0+6),tip],'#cbd5e1',lw*0.9);
        poly(c,[p(fx-8,s,u0+6),p(fx,s,u1-2),tip],'#f8fafc',lw*0.75);
      }
    }else{
      for(const sd of [-1,1])for(const fx of [-D.L*0.3,D.L*0.3]){
        poly(c,[p(fx-8,sd*D.W*0.92,u0+6),p(fx+8,sd*D.W*0.92,u0+6),p(fx,sd*D.W*1.36,u0+11)],'#e2e8f0',lw*0.9);
      }
    }
  }else if(id==='shieldGen'){
    const ctr=p(D.roofFwd,0,D.roofH+4);
    c.save();c.translate(ctr[0],ctr[1]);
    c.beginPath();c.ellipse(0,2*sc,18*sc,10*sc,0,0,Math.PI*2);c.fillStyle='#334155';c.fill();c.strokeStyle=INK;c.lineWidth=lw;c.stroke();
    c.beginPath();c.arc(0,-2*sc,12*sc,Math.PI,0);c.closePath();c.fillStyle='#22d3ee';c.fill();c.stroke();
    c.restore();
    const aura=p(0,0,D.H*0.32),pulse=0.96+0.04*Math.sin(t*6);
    c.save();c.translate(aura[0],aura[1]);
    c.strokeStyle='rgba(34,211,238,0.85)';c.lineWidth=Math.max(2,4*sc);
    c.fillStyle='rgba(34,211,238,0.12)';
    c.beginPath();c.ellipse(0,0,D.L*0.95*sc*pulse,D.H*0.64*sc*pulse,0,0,Math.PI*2);c.fill();c.stroke();
    c.restore();
  }else if(id==='magShell'){
    const rf=D.roofFwd,rh=D.roofH+2;
    drawBox(c,P,rf-18,rf+18,-22,-4,rh,rh+16,'#ef4444','#dc2626','#991b1b');
    drawBox(c,P,rf-18,rf+18,4,22,rh,rh+16,'#3b82f6','#2563eb','#1d4ed8');
    drawBox(c,P,rf-14,rf+14,-8,8,rh+2,rh+14,'#cbd5e1','#94a3b8','#64748b');
    const cPt=p(rf,0,rh+10),r=(28+Math.sin(t*7)*4)*sc;
    c.save();c.translate(cPt[0],cPt[1]);c.scale(1,0.52);
    c.strokeStyle='rgba(96,165,250,0.75)';c.lineWidth=Math.max(1.5,3*sc);
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();c.restore();
  }else if(id==='carbon'){
    if(d8!==1&&d8!==5){
      poly(c,[p(fA,s,u0-2),p(fB,s,u0-2),p(fB-6,s,u0+13),p(fA+6,s,u0+13)],'#1e293b',lw);
      line(c,p(fA+8,s,u0+5),p(fB-8,s,u0+5),lw*0.7,'#ef4444');
    }
    const wf=-D.L*0.86,wh=D.roofH*0.86;
    drawTube(c,p(wf+8,-D.W*0.5,wh-20),p(wf,-D.W*0.5,wh),3.5*sc,'#1e293b',null,lw*0.8);
    drawTube(c,p(wf+8,D.W*0.5,wh-20),p(wf,D.W*0.5,wh),3.5*sc,'#1e293b',null,lw*0.8);
    drawBox(c,P,wf-10,wf+10,-D.W*0.92,D.W*0.92,wh,wh+7,'#334155','#1e293b','#ef4444');
  }else if(id==='blastArmor'){
    if(d8!==1&&d8!==5){
      const sOut=visSide*(D.W*1.05);
      poly(c,[p(fA,sOut,u0),p(fB,sOut,u0),p(fB-4,sOut,u1+4),p(fA+4,sOut,u1+4)],'#eab308',lw*1.05);
      for(let i=-2;i<=2;i++)line(c,p(i*D.L*0.24-8,sOut,u0+2),p(i*D.L*0.24+6,sOut,u1+2),lw*1.15,INK);
    }
    drawBox(c,P,D.roofFwd-24,D.roofFwd+24,-D.W*0.56,D.W*0.56,D.roofH-1,D.roofH+6,'#facc15','#eab308','#334155');
  }
}

// ==================== 3. 引擎（engine）====================
function drawEngineRear(c,P,id,t,boosting){
  const {D,p,sc,lw}=P;
  const r=-D.L*0.94,u=D.bumpH;
  const flame=(pt,len,c1,c2)=>{
    const fTip=p(r-len*(0.85+0.25*Math.sin(t*36)),0,u+4);
    const dx=fTip[0]-pt[0],dy=fTip[1]-pt[1],nx=-dy*0.28,ny=dx*0.28;
    poly(c,[[pt[0]+nx,pt[1]+ny],[pt[0]-nx,pt[1]-ny],[pt[0]+dx,pt[1]+dy]],c1,lw*0.65);
    poly(c,[[pt[0]+nx*0.5,pt[1]+ny*0.5],[pt[0]-nx*0.5,pt[1]-ny*0.5],[pt[0]+dx*0.6,pt[1]+dy*0.6]],c2,0);
  };
  if(id==='stdEngine'){
    for(const s of [-D.W*0.42,D.W*0.42])drawTube(c,p(r+14,s,u),p(r-16,s,u+3),6*sc,'#cbd5e1','#f8fafc',lw);
  }else if(id==='turbo'){
    for(const s of [-D.W*0.5,D.W*0.5]){
      drawTube(c,p(r+14,s,u+1),p(r-22,s,u+6),8*sc,'#94a3b8','#e2e8f0',lw);
      drawTube(c,p(r-14,s,u+5),p(r-24,s,u+6.5),8.4*sc,'#38bdf8','#bae6fd',lw*0.85);
    }
  }else if(id==='rageEngine'){
    for(const s of [-D.W*0.62,D.W*0.62]){
      drawTube(c,p(r+18,s,u+6),p(r-16,s,u+24),7*sc,'#cbd5e1','#f8fafc',lw);
      if(boosting)flame(p(r-16,s,u+24),28,'#f97316','#fef08a');
    }
  }else if(id==='nitro'){
    for(const s of [-D.W*0.38,D.W*0.38]){
      drawTube(c,p(r+10,s,u+16),p(r-12,s,u+4),9.5*sc,'#0284c7','#7dd3fc',lw);
      drawTube(c,p(r-8,s,u+6),p(r-15,s,u+2),9.8*sc,'#facc15','#fef08a',lw*0.8);
      flame(p(r-15,s,u+2),boosting?42:20,'#0ea5e9','#e0f2fe');
    }
  }else if(id==='electric'){
    drawBox(c,P,r-10,r+10,-D.W*0.66,D.W*0.66,u-2,u+18,'#38bdf8','#0284c7','#0369a1');
    for(const s of [-D.W*0.38,0,D.W*0.38]){
      const pt=p(r-11,s,u+8);
      c.beginPath();c.arc(pt[0],pt[1],5.2*sc,0,Math.PI*2);c.fillStyle='#e0f2fe';c.fill();c.strokeStyle='#0284c7';c.lineWidth=lw*0.7;c.stroke();
    }
  }else if(id==='twinDash'){
    for(const s of [-D.W*0.46,D.W*0.46]){
      drawTube(c,p(r+12,s,u+4),p(r-22,s,u+6),10.5*sc,'#475569','#94a3b8',lw);
      drawTube(c,p(r-16,s,u+5.5),p(r-24,s,u+6.5),11*sc,'#f97316','#fde047',lw*0.85);
      flame(p(r-24,s,u+6.5),boosting?46:18,'#f97316','#fef08a');
    }
  }else if(id==='regenEngine'){
    drawBox(c,P,r-10,r+8,-D.W*0.58,D.W*0.58,u,u+18,'#4ade80','#22c55e','#15803d');
    const pt=p(r-11,0,u+9);
    c.beginPath();c.arc(pt[0],pt[1],6.5*sc*(0.9+0.15*Math.sin(t*6)),0,Math.PI*2);
    c.fillStyle='#dcfce7';c.fill();c.strokeStyle='#15803d';c.lineWidth=lw*0.8;c.stroke();
  }else if(id==='v8'){
    for(const s of [-D.W*0.64,D.W*0.64]){
      drawTube(c,p(r+24,s,u+10),p(r+12,s,D.roofH+4),7*sc,'#cbd5e1','#f8fafc',lw);
      drawTube(c,p(r+14,s,D.roofH-1),p(r+11,s,D.roofH+8),8*sc,'#f59e0b','#fde047',lw*0.85);
    }
  }else if(id==='lastStand'){
    for(const s of [-D.W*0.44,D.W*0.44]){
      drawTube(c,p(r+12,s,u+3),p(r-22,s,u+8),8.5*sc,'#1e293b','#64748b',lw);
      drawTube(c,p(r-15,s,u+6.5),p(r-24,s,u+8.5),9*sc,'#dc2626','#fca5a5',lw*0.85);
      flame(p(r-24,s,u+8.5),boosting?44:22,'#dc2626','#fde047');
    }
  }
}

function drawEngineHood(c,P,id){
  const {D}=P;
  if(id==='rageEngine'){
    drawBox(c,P,D.hoodFwd-20,D.hoodFwd+6,-14,14,D.hoodH,D.hoodH+15,'#e2e8f0','#94a3b8','#64748b');
    drawBox(c,P,D.hoodFwd+3,D.hoodFwd+10,-12,12,D.hoodH+5,D.hoodH+14,'#ef4444','#dc2626','#991b1b');
  }else if(id==='turbo'){
    drawBox(c,P,D.hoodFwd-16,D.hoodFwd+10,-15,15,D.hoodH-2,D.hoodH+10,'#64748b','#38bdf8','#334155');
  }else if(id==='v8'){
    drawBox(c,P,D.hoodFwd-20,D.hoodFwd+10,-18,-4,D.hoodH,D.hoodH+14,'#f59e0b','#cbd5e1','#64748b');
    drawBox(c,P,D.hoodFwd-20,D.hoodFwd+10,4,18,D.hoodH,D.hoodH+14,'#f59e0b','#cbd5e1','#64748b');
  }
}

// ==================== 4. 轮胎（tire）====================
function drawTires(c,P,id,roll){
  const {D,p,sc,lw,visSide,d8}=P;
  if(d8===1||d8===5)return;
  const side=visSide*(D.W*0.96);
  const wF=p(D.wf,side,D.whlH),wR=p(D.wr,side,D.whlH);
  const R=D.whlR*sc,rx=d8===3||d8===7?0.96:0.62;
  if(id==='tracks'){
    const topF=p(D.wf+14,side,D.whlH+14),topR=p(D.wr-14,side,D.whlH+14);
    const botF=p(D.wf+10,side,D.whlH-15),botR=p(D.wr-10,side,D.whlH-15);
    poly(c,[topR,topF,botF,botR],'#1e293b',lw*1.25);
    for(let i=0;i<=3;i++){
      const k=i/3,wx=wR[0]+(wF[0]-wR[0])*k,wy=wR[1]+(wF[1]-wR[1])*k;
      c.save();c.translate(wx,wy);c.scale(rx,1);
      c.beginPath();c.arc(0,0,R*0.62,0,Math.PI*2);
      c.fillStyle='#64748b';c.fill();c.strokeStyle=INK;c.lineWidth=lw*0.9;c.stroke();
      c.restore();
    }
    return;
  }
  const style={
    road:      {tire:'#1e293b',ring:'#ef4444',hub:'#e2e8f0',spokes:5,knobby:0},
    offTire:   {tire:'#18181b',ring:'#d97706',hub:'#94a3b8',spokes:6,knobby:1},
    wide:      {tire:'#18181b',ring:'#facc15',hub:'#fef08a',spokes:5,knobby:0,big:1.12},
    chains:    {tire:'#1e293b',ring:'#cbd5e1',hub:'#94a3b8',spokes:4,chains:1},
    boostTire: {tire:'#1e293b',ring:'#38bdf8',hub:'#e0f2fe',spokes:6,knobby:0},
    driftTire: {tire:'#18181b',ring:'#f97316',hub:'#facc15',spokes:5,knobby:0},
    slick:     {tire:'#0f172a',ring:'#facc15',hub:'#ef4444',spokes:3,knobby:0,big:1.08},
    anchorTire:{tire:'#1e293b',ring:'#64748b',hub:'#cbd5e1',spokes:4,knobby:1,big:1.1},
  }[id];
  if(!style)return;
  for(const w of [wR,wF]){
    const rad=R*(style.big||1);
    c.save();c.translate(w[0],w[1]);c.scale(rx,1);
    c.beginPath();
    if(style.knobby){
      const n=12;
      for(let i=0;i<n*2;i++){
        const a=roll+i*Math.PI/n,rr=i%2?rad*0.94:rad*1.12;
        i?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);
      }
      c.closePath();
    }else c.arc(0,0,rad,0,Math.PI*2);
    c.fillStyle=style.tire;c.fill();c.strokeStyle=INK;c.lineWidth=lw*1.05;c.stroke();
    c.beginPath();c.arc(0,0,rad*0.72,0,Math.PI*2);
    c.strokeStyle=style.ring;c.lineWidth=Math.max(2,4.2*sc);c.stroke();
    c.strokeStyle=style.hub;c.lineWidth=Math.max(1.4,3*sc);
    for(let i=0;i<style.spokes;i++){
      const a=roll+i*Math.PI*2/style.spokes;
      c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*rad*0.66,Math.sin(a)*rad*0.66);c.stroke();
    }
    c.beginPath();c.arc(0,0,rad*0.24,0,Math.PI*2);c.fillStyle=style.hub;c.fill();c.strokeStyle=INK;c.lineWidth=lw*0.65;c.stroke();
    if(style.chains){
      c.strokeStyle='#f1f5f9';c.lineWidth=Math.max(1.6,3.4*sc);
      for(let i=0;i<4;i++){
        const a=roll+i*Math.PI/2;
        c.beginPath();c.moveTo(Math.cos(a)*rad*0.72,Math.sin(a)*rad*0.72);
        c.lineTo(Math.cos(a+0.35)*rad*1.04,Math.sin(a+0.35)*rad*1.04);c.stroke();
      }
    }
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
  const roll=(opts&&opts.roll)||0;
  const boosting=!!(opts&&opts.boosting);
  const P=makeProj(k,d8,sc);
  const frontInFront=(d8===0||d8===1||d8===2||d8===3||d8===7);
  const rearInFront=(d8===3||d8===4||d8===5||d8===6||d8===7);
  c2d.save();
  c2d.translate(x,y);
  if(rot)c2d.rotate(rot);
  if(layer==='back'){
    if(S.front&&S.front!=='cannon'&&!frontInFront)drawFrontWeapon(c2d,P,S.front,t);
    if(S.engine&&!rearInFront)drawEngineRear(c2d,P,S.engine,t,boosting);
  }else{
    if(S.tire)drawTires(c2d,P,S.tire,roll);
    if(S.armor)drawArmor(c2d,P,S.armor,t);
    if(S.engine)drawEngineHood(c2d,P,S.engine);
    if(S.front&&S.front!=='cannon'&&frontInFront)drawFrontWeapon(c2d,P,S.front,t);
    if(S.engine&&rearInFront)drawEngineRear(c2d,P,S.engine,t,boosting);
    if(S.front==='cannon')drawRoofCannon(c2d,P);
  }
  c2d.restore();
};
})();
