const canvas=document.querySelector('#overlay');
const ctx=canvas.getContext('2d',{alpha:true});
const flower=document.querySelector('#flower');
const action=document.querySelector('#action');
const glyphs='@%#&*+=:;░▒▓█◆◇◈✦╱╲│─';
const ice=['#f4fcff','#d4f7ff','#a8e9fb','#77cde8','#a9b9d4'];
const green=['#b8e0c5','#91cba5','#6da987'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
let w=0,h=0,dpr=1,phase='ready',started=0,last=0,frame=0,raf=0;
let particles=[];
function resize(){dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:Math.min(90,Math.round(w*h/9500))},(_,i)=>({x:hash(i+2)*w,y:hash(i+300)*h,v:.25+hash(i+500)*.8,s:3+hash(i+700)*2,ch:i%11===0?'✦':'·',c:ice[i%ice.length]}))}
addEventListener('resize',resize,{passive:true});resize();
function glyphText(text,cx,cy,fontSize,alpha=1,spacing=1){
 const off=document.createElement('canvas'),o=off.getContext('2d');
 off.width=Math.ceil(text.length*fontSize*.72+12);off.height=Math.ceil(fontSize*1.55+12);
 o.font=`800 ${fontSize}px monospace`;o.textBaseline='middle';o.fillStyle='#fff';o.fillText(text,6,off.height/2);
 const data=o.getImageData(0,0,off.width,off.height).data;let n=0;
 const step=Math.max(2,Math.round(spacing));
 for(let y=0;y<off.height;y+=step)for(let x=0;x<off.width;x+=step){if(data[(y*off.width+x)*4+3]<100)continue;
  const k=n++;ctx.globalAlpha=alpha*(.78+.22*hash(k+text.length));ctx.fillStyle=ice[Math.floor(hash(k+23)*ice.length)];ctx.font='bold 4px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(glyphs[Math.floor(hash(k+text.charCodeAt(0))*glyphs.length)],cx+x-off.width/2,cy+y-off.height/2);
 }
 ctx.globalAlpha=1;
}
function project(x,y,z=0,angle=-.32){const ca=Math.cos(angle),sa=Math.sin(angle),xx=x*ca+z*sa,zz=z*ca-x*sa;const k=4.6/(4.6+zz*.18);return{x:w*.5+xx*Math.min(w,h)*.22*k,y:h*.49-y*Math.min(w,h)*.22*k+zz*5}}
function point(x,y,z,ch,col,size=4,a=1){const p=project(x,y,z);ctx.globalAlpha=a;ctx.fillStyle=col;ctx.font=`bold ${size}px monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ch,p.x,p.y)}
function line(a,b,col,steps=20){for(let i=0;i<=steps;i++){const t=i/steps;point(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,i%4?'·':'◇',col,4,.9)}}
function gift(open=0,scale=1){
 ctx.save();ctx.translate(w*.5,h*.49);ctx.scale(scale,scale);ctx.translate(-w*.5,-h*.49);
 const s=.78,b=-.67,t=.56,cols=[ice[0],ice[1],ice[2],ice[3]];
 for(let face=0;face<4;face++)for(let i=0;i<150;i++){
  const u=hash(i+face*301)*2-1,v=hash(i+face*701),x=face===0?u*s:face===1?s:face===2?u*s:-s,z=face===0?-s:face===1?u*s:face===2?s:u*s,y=b+v*(t-b);
  point(x,y,z,glyphs[Math.floor(hash(i+face*19)*glyphs.length)],cols[(i+face)%cols.length],4,.9);
 }
 for(let j=0;j<20;j++){const q=j/19;line([-.8,b+q*(t-b),-.8],[.8,b+q*(t-b),-.8],ice[j%4],8);line([.8,b+q*(t-b),-.8],[.8,b+q*(t-b),.8],ice[(j+1)%4],8)}
 const lidAngle=ease(open)*1.45;
 for(let i=0;i<110;i++){const x=(hash(i+2000)-.5)*1.55,z=(hash(i+2400)-.5)*1.55,y=t+.05+Math.sin(lidAngle)*(.15+(z+.8)*.25);point(x,y,z*Math.cos(lidAngle)-.7*Math.sin(lidAngle),glyphs[(i*7)%glyphs.length],cols[i%4],4,.92)}
 for(let i=0;i<60;i++){const a=i/60*Math.PI*2,r=.22+hash(i+88)*.16;point(Math.cos(a)*r,t+.12+Math.sin(a)*r*.6,.05,'✦',ice[i%4],4,.9)}
 ctx.restore();
}
function snow(dt){for(const p of particles){p.y+=p.v*dt*.045;p.x+=Math.sin(frame*.012+p.v)*.18;if(p.y>h+8){p.y=-8;p.x=hash(frame+p.v*1000)*w}ctx.globalAlpha=.22+hash(Math.floor(p.x+p.y))*0.38;ctx.fillStyle=p.c;ctx.font=`${p.s}px monospace`;ctx.fillText(p.ch,p.x,p.y)}ctx.globalAlpha=1}
function draw(now){raf=requestAnimationFrame(draw);if(now-last<33)return;const dt=Math.min(50,now-last||16);last=now;frame++;
 ctx.clearRect(0,0,w,h);
 if(phase==='ready'){
  snow(dt);glyphText('READY',w/2,h*.78,20,1,2.2);
 }else if(phase==='gift'){
  snow(dt);const t=ease((now-started)/900);gift(0,.72+.28*t);glyphText('OPEN',w/2,h*.82,17,1,2.4);
 }else if(phase==='opening'){
  snow(dt);const t=ease((now-started)/1700);gift(t,1-t);if(t>.15)flower.classList.add('visible');
 }else if(phase==='flower'){
  snow(dt);flower.classList.add('visible');const t=ease((now-started)/1400);glyphText('Merry Christmas',w/2,h*.88,Math.min(27,w*.055),t,2.5);
  if(t>=1)phase='final';
 }else if(phase==='final'){
  snow(dt);flower.classList.add('visible');glyphText('Merry Christmas',w/2,h*.88,Math.min(27,w*.055),1,2.5);glyphText('ACCEPT',w/2,h*.95,13,1,2.5);
 }
}
function begin(next){phase=next;started=performance.now()}
action.addEventListener('click',()=>{
 if(phase==='ready'){begin('gift');return}
 if(phase==='gift'){begin('opening');setTimeout(()=>{if(phase==='opening'){phase='flower';started=performance.now()}},1800);return}
 if(phase==='final'){action.disabled=true;glyphText('✦',w/2,h*.5,20,1);return}
});
if(matchMedia('(prefers-reduced-motion: reduce)').matches){particles=particles.slice(0,24)}
raf=requestAnimationFrame(draw);
