'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement,header=$('header'),menu=$('.menu'),navLinks=all('nav a');
function toggleMenu(open){
  header.classList.toggle('expanded',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>toggleMenu(!header.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('expanded')){toggleMenu(false);menu.focus()}
});
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))toggleMenu(false)});
function updateNav(){
  header.classList.toggle('scrolled',scrollY>22);
  let active=navLinks.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.38).pop()||navLinks[0];
  if(scrollY+innerHeight>=root.scrollHeight-4)active=navLinks.at(-1);
  navLinks.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',updateNav,{passive:true});
updateNav();
const resume=$('dialog');
$('[data-resume]').onclick=e=>{if(resume.showModal){e.preventDefault();resume.showModal()}};
$('.dialogbar button').onclick=()=>resume.close();
resume.addEventListener('click',e=>{
  const b=resume.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)resume.close();
});
let clearCopy;
$('#copy').onclick=async()=>{
  const link=$('.address a'),message=$('.address span');
  try{await navigator.clipboard.writeText(link.textContent);message.textContent='Email copied'}
  catch{
    const selection=getSelection();selection.selectAllChildren(link);
    message.textContent=document.execCommand?.('copy')?'Email copied':'Select and copy the address';
  }
  clearTimeout(clearCopy);clearCopy=setTimeout(()=>message.textContent='',2500);
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
if('IntersectionObserver' in window){
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.remove('pending');reveal.unobserve(e.target)}
  }),{rootMargin:'0px 0px -4% 0px'});
  all('.reveal').forEach(el=>{if(!paused)el.classList.add('pending');reveal.observe(el)});
}

// Animation work is limited to the visible scene.
const hero=$('.hero'),space=$('.space'),sky=$('#sky'),ctx=sky.getContext('2d'),orbits=all('.orbit');
let stars=[],width,height,heroVisible=true,raf=0,previous=0,elapsed=0;
function resize(){
  const d=Math.min(2,devicePixelRatio||1);
  width=hero.clientWidth;height=hero.clientHeight;sky.width=width*d;sky.height=height*d;
  ctx.setTransform(d,0,0,d,0,0);
  stars=Array.from({length:Math.floor(width*height/3800)},()=>[Math.random()*width,Math.random()*height*.88,Math.random()**3*1.35+.28,Math.random()*6.28,Math.random()<.21]);
  drawSky();updateNav();
}
function drawSky(){
  ctx.clearRect(0,0,width,height);
  for(const [a,b,r,p,warm] of stars){
    ctx.fillStyle=warm?'#ff9145':'#f2f6ff';
    ctx.globalAlpha=(.53+.31*Math.cos(elapsed*.0012+p))*(a<width*.5?.65:1);
    ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  const sweep=elapsed%8500/1200;
  if(sweep<1&&elapsed>100){
    const sx=width*(.86-.28*sweep),sy=height*(.06+.22*sweep);
    const g=ctx.createLinearGradient(sx,sy,sx+100,sy-55);
    g.addColorStop(0,'#ffcc9a');g.addColorStop(1,'#ff853000');ctx.globalAlpha=Math.sin(sweep*Math.PI)*.68;
    ctx.strokeStyle=g;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+100,sy-55);ctx.stroke();ctx.globalAlpha=1;
  }
  orbits.forEach((o,i)=>{
    const a=elapsed*(i?-.00023:.0002)+(i?3.61:5.86);
    o.firstElementChild.style.left=50+50*Math.cos(a)+'%';
    o.firstElementChild.style.top=50+50*Math.sin(a)+'%';
  });
}
const role=$('#type'),words=['AI/ML Student','Python Learner','Web Explorer'];
function typeRole(){
  const step=elapsed%5200,index=Math.floor(elapsed/5200)%words.length,word=words[index];
  const val=step<4000?word:step<4530?word.slice(0,Math.ceil(word.length*(4530-step)/530)):words[(index+1)%words.length].slice(0,Math.ceil((step-4530)/670*words[(index+1)%words.length].length));
  if(val!==role.textContent)role.textContent=val;
}
function schedule(){
  if(!raf&&!paused&&!document.hidden&&heroVisible)raf=requestAnimationFrame(frame);
}
function frame(now){
  raf=0;if(paused)return;
  const dt=Math.min(65,now-previous);
  if(dt>=1000/45){
    previous=now;
    if(heroVisible){elapsed+=dt;drawSky();typeRole()}
  }
  schedule();
}
function setPaused(value){
  paused=value;root.classList.toggle('paused',paused);root.classList.toggle('playing',!paused);
  const label=paused?'Play animations':'Pause animations',motion=$('#motion');
  motion.title=label;motion.setAttribute('aria-label',label);
  $('#motion path').setAttribute('d',paused?'M7 4 19 12 7 20Z':'M8 6v12m8-12v12');
  if(paused){role.textContent=words[0];space.removeAttribute('style');all('.pending').forEach(el=>el.classList.remove('pending'))}
  schedule();
}
$('#motion').onclick=()=>setPaused(!paused);
reduced.onchange=e=>setPaused(e.matches);
hero.onpointermove=e=>{
  if(paused||e.pointerType!=='mouse')return;
  space.style.setProperty('--x',(e.clientX/innerWidth-.5)*24+'px');
  space.style.setProperty('--y',(e.clientY/innerHeight-.5)*20+'px');
};
hero.onpointerleave=()=>space.removeAttribute('style');
if('IntersectionObserver'in window){
  const obs=new IntersectionObserver(entries=>{for(const e of entries){
    if(e.target===hero)heroVisible=e.isIntersecting;
  }schedule()});
  obs.observe(hero);
}
addEventListener('resize',resize);document.addEventListener('visibilitychange',schedule);
resize();setPaused(paused);
