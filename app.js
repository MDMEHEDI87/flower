(() => {
'use strict';
const canvas = document.getElementById('art');
const ctx = canvas.getContext('2d', { alpha: false });
const intro = document.getElementById('intro');
const phaseLabel = document.getElementById('phase');
const pauseBtn = document.getElementById('pause');
const soundBtn = document.getElementById('sound');
const fullBtn = document.getElementById('full');
let W=0,H=0,DPR=1, paused=false, last=0, elapsed=0, audioCtx=null, master=null, soundOn=false;
const TAU=Math.PI*2;
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const ease=(x)=>{x=clamp(x);return x*x*(3-2*x)};
let stars=Array.from({length:190},()=>({x:Math.random(),y:Math.random(),r:rand(.25,1.3),p:rand(0,TAU),s:rand(.3,1.3)}));
let dust=Array.from({length:115},()=>({x:Math.random(),y:Math.random(),z:rand(.2,1),p:rand(0,TAU),s:rand(3,13)}));
let branchSeeds=[];
function seedBranches(){
 branchSeeds=[];
 for(let i=0;i<72;i++){
  const a=rand(0,TAU), r=rand(.1,1);
  branchSeeds.push({a,r,depth:Math.floor(rand(2,5)),seed:rand(0,TAU),len:rand(.35,1.15)});
 }
}
seedBranches();
function resize(){
 DPR=Math.min(devicePixelRatio||1,2);
 W=innerWidth; H=innerHeight;
 canvas.width=Math.round(W*DPR); canvas.height=Math.round(H*DPR);
 ctx.setTransform(DPR,0,0,DPR,0,0);
}
addEventListener('resize',resize,{passive:true}); resize();

function glow(x,y,r,color,alpha=1){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color.replace('ALPHA',String(alpha)));
 g.addColorStop(1,color.replace('ALPHA','0'));
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
}
function background(t){
 ctx.fillStyle='#03040b';ctx.fillRect(0,0,W,H);
 const x=W*.5,y=H*.49;
 glow(x,y,Math.max(W,H)*.72,'rgba(25,25,62,ALPHA)',.48);
 glow(x,y,Math.min(W,H)*.44,'rgba(76,14,42,ALPHA)',.14+.04*Math.sin(t*TAU*3));
 stars.forEach(s=>{
  const a=.12+.48*(.5+.5*Math.sin(t*2+s.p));
  ctx.fillStyle=`rgba(190,202,255,${a})`;
  ctx.beginPath();ctx.arc(s.x*W,s.y*H,s.r,0,TAU);ctx.fill();
 });
 dust.forEach(d=>{
  const x=(d.x*W+Math.sin(t*TAU+d.p)*d.s*2+W)%W;
  const y=(d.y*H-t*d.s*7+H*2)%H;
  ctx.fillStyle=`rgba(183,194,255,${.12*d.z})`;
  ctx.beginPath();ctx.arc(x,y,d.z*1.1,0,TAU);ctx.fill();
 });
}
function spiderLily(x,y,size,rotation,open,alpha=1,blue=false){
 ctx.save();ctx.translate(x,y);ctx.rotate(rotation);
 const petals=6, c=blue?['#a7d8ff','#438dff','#d7f2ff']:['#ffb3c5','#ee557c','#fff0f1'];
 ctx.globalAlpha=alpha;
 // central luminous core
 glow(0,0,size*.72,blue?'rgba(82,155,255,ALPHA)':'rgba(245,69,115,ALPHA)',.5);
 for(let i=0;i<petals;i++){
  const a=i*TAU/petals;
  ctx.save();ctx.rotate(a);
  const bend=Math.sin(i*2.3+rotation)*.12;
  ctx.beginPath();ctx.moveTo(0,0);
  ctx.bezierCurveTo(size*.12,-size*.42,size*(.38+bend),-size*.98,size*.82,-size*1.15);
  ctx.bezierCurveTo(size*.74,-size*.66,size*.47,-size*.22,size*.10,size*.10);
  ctx.closePath();
  const g=ctx.createLinearGradient(0,0,size*.8,-size);
  g.addColorStop(0,c[1]);g.addColorStop(.56,c[0]);g.addColorStop(1,c[2]);
  ctx.fillStyle=g;ctx.shadowColor=c[1];ctx.shadowBlur=size*.15;ctx.fill();
  ctx.strokeStyle=blue?'rgba(208,235,255,.58)':'rgba(255,218,228,.48)';ctx.lineWidth=Math.max(.55,size*.012);
  ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(size*.35,-size*.48,size*.82,-size*1.15);ctx.stroke();
  ctx.restore();
 }
 // long curling stamens
 for(let i=0;i<6;i++){
  const a=i*TAU/6+.25;
  const ex=Math.cos(a)*size*(.55+.13*Math.sin(i*3)), ey=Math.sin(a)*size*(.55+.13*Math.sin(i*3))-size*.18;
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(Math.cos(a)*size*.45,-size*.5,ex+Math.sin(a)*size*.2,ey-size*.4,ex,ey);
  ctx.strokeStyle=blue?'rgba(190,225,255,.9)':'rgba(255,183,205,.88)';ctx.lineWidth=Math.max(.65,size*.018);ctx.shadowColor=c[0];ctx.shadowBlur=size*.2;ctx.stroke();
  ctx.beginPath();ctx.arc(ex,ey,Math.max(.8,size*.025),0,TAU);ctx.fillStyle=blue?'#d5f0ff':'#ffe1b0';ctx.fill();
 }
 ctx.restore();
}
function heartPath(x,y,s,beat=0){
 const k=1+beat*.065;
 ctx.save();ctx.translate(x,y);ctx.scale(s*k,s*k);
 ctx.beginPath();ctx.moveTo(0,.58);
 ctx.bezierCurveTo(-.22,.40,-.68,.12,-.62,-.20);
 ctx.bezierCurveTo(-.57,-.56,-.12,-.61,0,-.30);
 ctx.bezierCurveTo(.18,-.64,.62,-.52,.64,-.18);
 ctx.bezierCurveTo(.69,.12,.25,.43,0,.58);ctx.closePath();
 const g=ctx.createLinearGradient(-.5,-.5,.5,.6);
 g.addColorStop(0,'#b5e8ff');g.addColorStop(.28,'#398cff');g.addColorStop(.7,'#1451bd');g.addColorStop(1,'#071a55');
 ctx.fillStyle=g;ctx.shadowColor='#328cff';ctx.shadowBlur=32;ctx.fill();
 ctx.strokeStyle='rgba(184,230,255,.72)';ctx.lineWidth=.012;ctx.stroke();
 // bright branching veins inside the heart
 for(let i=0;i<9;i++){
  const a=i*2.4+.3;
  ctx.beginPath();ctx.moveTo(0,.05);
  ctx.quadraticCurveTo(Math.cos(a)*.18,Math.sin(a)*.18,Math.cos(a)*.43,Math.sin(a)*.35);
  ctx.strokeStyle=`rgba(172,226,255,${.22+.15*Math.sin(i)})`;ctx.lineWidth=.008;ctx.stroke();
 }
 ctx.restore();
}
function lung(x,y,s,side,t,opacity=1){
 ctx.save();ctx.globalAlpha=opacity;
 const breathe=.96+.045*Math.sin(t*TAU*3+side*.08);
 ctx.translate(x,y);ctx.scale(s*breathe,s*(1+.025*Math.sin(t*TAU*3)));
 // silhouette composed of lobes
 const sign=side;
 ctx.beginPath();
 ctx.moveTo(-sign*.06,-.92);ctx.bezierCurveTo(sign*.5,-1.12,sign*1.03,-.72,sign*.91,-.10);
 ctx.bezierCurveTo(sign*.84,.48,sign*.62,.88,sign*.12,.83);
 ctx.bezierCurveTo(-sign*.02,.55,-sign*.02,.1,-sign*.06,-.92);
 const g=ctx.createRadialGradient(sign*.3,-.1,.05,sign*.25,.05,1.1);
 g.addColorStop(0,'rgba(104,17,52,.24)');g.addColorStop(.6,'rgba(74,10,38,.13)');g.addColorStop(1,'rgba(18,9,27,.02)');
 ctx.fillStyle=g;ctx.fill();
 ctx.strokeStyle='rgba(171,40,82,.22)';ctx.lineWidth=1;ctx.stroke();
 // branching capillary / flower stems within each lobe
 for(let i=0;i<22;i++){
  const u=i/22, yy=-.73+u*1.42, xx=sign*(.12+Math.sin(i*4.7)*.22+u*.38);
  const endX=xx+sign*rand(-.16,.16), endY=yy-rand(.10,.32);
  ctx.beginPath();ctx.moveTo(0,-.72);ctx.quadraticCurveTo(xx*.65,yy+.18,endX,endY);
  ctx.strokeStyle='rgba(180,43,88,.25)';ctx.lineWidth=.7;ctx.stroke();
  if(i%2===0) spiderLily(endX,endY,.055+u*.025,rand(-.3,.3),1,.62,false);
 }
 ctx.restore();
}
function branchingRoads(t,progress){
 const cx=W*.5,cy=H*.51, scale=Math.min(W,H)*.27;
 ctx.save();ctx.translate(cx,cy);
 // veins grow out from the heart, splitting into fine roads
 branchSeeds.forEach((b,idx)=>{
  const a=b.a+Math.sin(t*TAU*.15+b.seed)*.025;
  const reach=scale*(.45+progress*b.len);
  let x=0,y=0,dx=Math.cos(a),dy=Math.sin(a);
  for(let d=0;d<b.depth;d++){
   const k=(d+1)/b.depth, nx=dx*reach*k,ny=dy*reach*k;
   ctx.beginPath();ctx.moveTo(x,y);
   const bend=Math.sin(b.seed+d*2+t*2)*reach*.045;
   ctx.quadraticCurveTo((x+nx)*.5-bend*dy,(y+ny)*.5+bend*dx,nx,ny);
   const width=(1-d/b.depth)*2.1;
   ctx.strokeStyle=`rgba(${d%2?95:175},${d%2?133:61},${d%2?255:105},${.22*(1-d/b.depth)})`;
   ctx.lineWidth=width;ctx.shadowColor='#578cff';ctx.shadowBlur=7;ctx.stroke();
   if(d===b.depth-1){
    spiderLily(nx,ny,Math.max(4,scale*.036),a+Math.PI/2,1,.52,false);
   }
   x=nx;y=ny;
   const turn=(Math.sin(b.seed+d*3)*.18);
   dx=Math.cos(a+turn);dy=Math.sin(a+turn);
  }
 });
 ctx.restore();
}
function scene(t){
 background(t);
 const breath=.5+.5*Math.cos(TAU*3*t);
 const beat=Math.pow(Math.max(0,Math.sin(TAU*10*t)),10);
 const open=smooth(.02,.22,t)*(1-smooth(.27,.42,t));
 const dive=smooth(.29,.47,t)*(1-smooth(.53,.64,t));
 const grow=smooth(.55,.86,t);
 const returnL=smooth(.88,.995,t);
 const cx=W*.5,cy=H*.51,unit=Math.min(W,H);
 // soft light shafts
 glow(cx,cy,unit*.62,'rgba(34,66,145,ALPHA)',.10+.08*beat);
 glow(cx,cy,unit*.42,'rgba(153,22,66,ALPHA)',.08+.07*breath);
 // opening lungs and red spider lilies
 if(open>0 || returnL>0){
  const a=Math.max(open,returnL);
  lung(cx-unit*.20,cy,unit*.24,-1,t,a);
  lung(cx+unit*.20,cy,unit*.24,1,t,a);
  for(let i=0;i<28;i++){
   const ang=i*2.399, r=unit*(.10+.18*((i%9)/9));
   const x=cx+Math.cos(ang)*r*(i%2?1.3:.8), y=cy+Math.sin(ang)*r*.95;
   spiderLily(x,y,unit*(.018+.009*(i%4)/4)*(1+.08*Math.sin(t*TAU*3+i)),ang*.3,breath,.7*a,false);
  }
  // windpipe
  ctx.save();ctx.lineCap='round';ctx.shadowColor='#e33d70';ctx.shadowBlur=18;
  ctx.beginPath();ctx.moveTo(cx,cy-unit*.31);ctx.bezierCurveTo(cx-unit*.02,cy-unit*.12,cx+unit*.02,cy+unit*.02,cx,cy+unit*.17);
  ctx.strokeStyle='rgba(170,44,91,.46)';ctx.lineWidth=unit*.045;ctx.stroke();ctx.restore();
 }
 // blue heart remains central and beats in the dark
 const heartAlpha=clamp(dive*1.25 + (open*.42) + grow*.38);
 if(heartAlpha>.01){
  ctx.save();ctx.globalAlpha=heartAlpha;
  heartPath(cx,cy,unit*(.115+.012*Math.sin(t*TAU*10)),beat);
  glow(cx,cy,unit*.23,'rgba(39,129,255,ALPHA)',.25+.20*beat);
  ctx.restore();
 }
 // descent: frame tightens around the heart before branching out
 if(dive>.01){
  ctx.save();ctx.globalAlpha=dive;
  const zoom=1+smooth(.30,.48,t)*1.8;
  ctx.translate(cx,cy);ctx.scale(zoom,zoom);ctx.translate(-cx,-cy);
  // narrow tunnel ring
  for(let i=0;i<5;i++){
   ctx.beginPath();ctx.ellipse(cx,cy,unit*(.26+i*.055),unit*(.35+i*.07),0,0,TAU);
   ctx.strokeStyle=`rgba(51,91,171,${.12-i*.016})`;ctx.lineWidth=1;ctx.stroke();
  }
  ctx.restore();
 }
 // roads emerge from the heart and grow outward
 if(grow>.01) branchingRoads(t,grow);
 // a few foreground flowers drifting as if suspended in the air
 if(grow>.2){
  for(let i=0;i<14;i++){
   const a=i*2.4, r=unit*(.22+grow*.22);
   const x=cx+Math.cos(a+t*.08)*r,y=cy+Math.sin(a+t*.08)*r;
   spiderLily(x,y,unit*.023, a+t*.2,1,.36*grow,false);
  }
 }
 // phase progression
 let phase=t<.24?'THE FIRST BREATH':t<.42?'THE HEART IN THE DARK':t<.56?'LUB · DUB':t<.88?'ROADS BECOME FLOWERS':'BREATHING AGAIN';
 phaseLabel.textContent=phase;
 intro.classList.toggle('hide',t>.10&&t<.88);
}
function loop(ts){
 if(!last)last=ts;
 const dt=Math.min((ts-last)/1000,.05);last=ts;
 if(!paused)elapsed+=dt;
 const t=(elapsed%10)/10;
 scene(t);
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

pauseBtn.addEventListener('click',()=>{paused=!paused;pauseBtn.textContent=paused?'PLAY':'PAUSE';});
fullBtn.addEventListener('click',async()=>{try{if(!document.fullscreenElement)await document.getElementById('stage').requestFullscreen();else await document.exitFullscreen();}catch(e){}});
async function toggleSound(){
 if(!audioCtx){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audioCtx=new AC();master=audioCtx.createGain();master.gain.value=.12;master.connect(audioCtx.destination);
  // Quiet original ambient drone, not a recording.
  [55,82.41,110,164.81].forEach((f,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=i===1?'sine':'triangle';o.frequency.value=f;g.gain.value=[.20,.10,.07,.035][i];o.connect(g);g.connect(master);o.start();});
  const lfo=audioCtx.createOscillator(),lg=audioCtx.createGain();lfo.frequency.value=.12;lg.gain.value=.045;lfo.connect(lg);lg.connect(master.gain);lfo.start();
 }
 if(audioCtx.state==='suspended')await audioCtx.resume();
 soundOn=!soundOn;master.gain.setTargetAtTime(soundOn?.12:0,audioCtx.currentTime,.25);
 soundBtn.textContent=soundOn?'SOUND ON':'SOUND OFF';
}
soundBtn.addEventListener('click',toggleSound);
})();
