// v15.1 车库：点选部件/涂装后在该格子旁显示说明
(()=>{
let pop=null,timer=0,anchor=null,sig='';
const SEL='#garage button[data-sel],#garage button[data-col],#garage button[data-liv]';
function hide(){clearTimeout(timer);if(pop)pop.remove();pop=null;anchor=null;}
const gar=()=>document.getElementById('garage');
function localRect(el){
 const g=gar().getBoundingClientRect(),r=el.getBoundingClientRect();
 if(ROT)return{left:r.top-g.top,right:r.bottom-g.top,top:g.right-r.right,bottom:g.right-r.left};
 return{left:r.left-g.left,right:r.right-g.left,top:r.top-g.top,bottom:r.bottom-g.top};
}
function findAnchor(a){
 return [...document.querySelectorAll(SEL)].find(e=>a.k==='part'?e.dataset.sel===a.sl&&e.dataset.id===a.id:a.k==='col'?e.dataset.col===a.id:e.dataset.liv===a.id);
}
function place(){
 if(!pop||!anchor)return;
 const el=findAnchor(anchor),g=gar();
 if(!el||g.classList.contains('hide')){hide();return;}
 const a=localRect(el),W=g.offsetWidth,H=g.offsetHeight,w=pop.offsetWidth,h=pop.offsetHeight,gap=8;
 const safe=document.createElement('div');safe.id='gInfoSafe';g.appendChild(safe);
 const sr=localRect(safe);safe.remove();
 const L=Math.max(8,sr.left),R=W-Math.max(8,W-sr.right);
 const T=Math.max(8,sr.top),B=H-Math.max(8,H-sr.bottom);
 const cl=(v,lo,hi)=>Math.max(lo,Math.min(v,Math.max(lo,hi)));
 const cx=cl((a.left+a.right-w)/2,L,R-w),cy=cl((a.top+a.bottom-h)/2,T,B-h);
 const cand=[
  [cx,a.top-gap-h,'above'],
  [a.left-gap-w,cy,'left'],
  [a.right+gap,cy,'right'],
  [cx,a.bottom+gap,'below']
 ];
 let c=cand.find(([x,y])=>x>=L&&y>=T&&x+w<=R&&y+h<=B);
 if(!c)c=cand[0][1]>=T?cand[0]:cand[1];
 const x=cl(c[0],L,R-w),y=cl(c[1],T,B-h);
 pop.style.left=x+'px';pop.style.top=y+'px';
 pop.dataset.side=c[2];
 const ax=cl((a.left+a.right)/2-x,12,w-12),ay=cl((a.top+a.bottom)/2-y,12,h-12);
 pop.style.setProperty('--ax',ax+'px');pop.style.setProperty('--ay',ay+'px');
}
const tag=(r,n)=>'<span class="gi-rar gi-'+r+'">'+n+'</span>';
function partHtml(id){
 const p=PARTS[id],cs=save.cars[gKey],own=!!save.owned[id];
 const low={mass:1,rearRes:1,critRes:1,dashCd:1,terr:1};
 const mods=Object.entries(p.mod).map(([k,v])=>{
  let s,good;
  if(k==='thorns'){s='反伤 +'+Math.round(v*100)+'%';good=true;}
  else if(k==='iceGrip'){s='油污抓地 ×'+v;good=true;}
  else if(k==='terr'&&v===0){s='无视地形减速';good=true;}
  else{const n=Math.round((v-1)*100);s=MODN[k]+' '+(n>=0?'+':'−')+Math.abs(n)+'%';good=k in low?n<0:n>=0;}
  return '<span class="gi-mod '+(good?'good':'bad')+'">'+s+'</span>';
 }).join('');
 const base={front:'提升正面冲撞效果',armor:'增强车身防护',engine:'改变车辆机动性能',tire:'改变轮胎抓地与操控'};
 let status;
 if(!own){
  const have=save.shards[id]||0,gap=Math.max(0,p.need-have);
  status='未拥有 · 碎片 '+have+'/'+p.need+(gap?' 或补 '+gap*UNI[p.r]+' 通用碎片':'（可合成）');
  status+='<br>来源：对局结算、碎片宝箱、幸运抽奖';
 }else status=cs.equip[p.slot]===id?'已装备':'已拥有';
 return '<div class="gi-head"><b>'+p.n+'</b>'+tag(p.r,RARN[p.r])+'<span class="gi-slot">'+SLOTS[p.slot]+'</span></div>'+
 (mods?'<div class="gi-mods">'+mods+'</div>':'')+
 '<div class="gi-fx">'+(p.fx||base[p.slot]||'')+'</div><div class="gi-state">'+status+'</div>';
}
function skinHtml(k,id){
 const S=k==='col'?COLORS[id]:LIVS[id],cs=save.cars[gKey];
 const r=S.rar||'n',rr={n:'w',r:'b',l:'g'}[r]||'w';
 const rn=k==='liv'&&r!=='n'?(r==='r'?'稀有':'限定'):{n:'普通',r:'稀有',l:'传说'}[r];
 const own=!!(k==='col'?save.colors[id]:save.livs[id]);
 const wl=wrapList(cs.paint),ix=wl.indexOf(id);
 const using=k==='col'?cs.paint.color===id:ix>=0;
 let status=own?(using?(k==='liv'?'已使用 · 第 '+(ix+1)+' 层':'使用中'):'已拥有')
  :S.lim?'未拥有 · 每日抽奖 / 宝箱获得':'未拥有 · '+S.p+' 金币购买';
 return '<div class="gi-head"><b>'+S.n+'</b>'+tag(rr,rn)+'<span class="gi-slot">'+(k==='col'?'车漆':'拉花')+'</span></div><div class="gi-state">'+status+'</div>';
}
function show(a){
 hide();
 const g=gar();if(!g||g.classList.contains('hide'))return;
 anchor=a;
 pop=document.createElement('div');pop.id='gInfoPop';pop.setAttribute('role','status');
 pop.innerHTML=a.k==='part'?partHtml(a.id):skinHtml(a.k,a.id);
 g.appendChild(pop);
 if(!findAnchor(a)){hide();return;}
 place();
 sig=gTab+'|'+gKey;
 timer=setTimeout(hide,3000);
}
window.addEventListener('click',e=>{
 const target=e.target;
 if(!(target instanceof Element))return;
 const b=target.closest(SEL);
 let a=null;
 if(b){
  if(b.dataset.sel!==undefined){if(b.dataset.id)a={k:'part',sl:b.dataset.sel,id:b.dataset.id};}
  else if(b.dataset.col!==undefined)a={k:'col',id:b.dataset.col};
  else if(b.dataset.liv)a={k:'liv',id:b.dataset.liv};
 }
 // One-tap equip stops propagation and re-renders the clicked cell.
 setTimeout(()=>{
  if(!a){hide();return;}
  if(a.k==='part'&&save.owned[a.id]){const t=document.getElementById('toast');if(t&&/^(已换上|已装上|已卸下)/.test(t.textContent))t.classList.add('hide');}
  show(a);
 },0);
},true);
// Switch detection also covers programmatic re-renders.
if(typeof renderGarage==='function'){
 const prev=renderGarage;
 renderGarage=function(){const r=prev.apply(this,arguments);if(pop&&sig!==gTab+'|'+gKey)hide();return r;};
}
document.addEventListener('scroll',()=>{if(pop)place();},true);
addEventListener('resize',hide);
if(typeof hideAll==='function'){const prev=hideAll;hideAll=function(){hide();return prev.apply(this,arguments);};}
})();
