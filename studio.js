const byId = id => document.getElementById(id);
// name, summary, features, asset name, link, kind ('client' or 'demo')
const projects = [
 ['Sandalwood Junction','The website of a South Indian café in Dhanori, Pune.',['menu','catering','franchise enquiries'],'sandalwood','https://www.sandalwoodjunction.com/','client'],
 ['Savera','A fashion store where shoppers try outfits before buying.',['storefront','virtual try-on'],'savera','https://savera.ai.studio/','demo'],
 ['Lumière','A beauty studio site for exploring services and booking appointments.',['services','appointment booking'],'lumiere','https://salon-sandy-three.vercel.app/','demo'],
 ['Opulence Bistro','A restaurant site for browsing, ordering and booking.',['menu','ordering','reservations'],'opulence-bistro','https://opulence-bistro.ai.studio/','demo'],
 ['Wallhaus','A poster and sticker shop where you arrange prints on a wall before buying.',['storefront','wall builder'],'wallhaus','https://symphonious-sfogliatella-d8103e.netlify.app/','demo']
];
const isClient=i=>projects[i][5]==='client';
// Scene order: home, services, work gallery, one scene per project, process, team, contact.
const GALLERY=2, WORK=3, WORK_END=WORK+projects.length-1, PROCESS=WORK_END+1, TEAM=PROCESS+1, CONTACT=TEAM+1;
const isWork=n=>n>=WORK&&n<=WORK_END;
document.querySelectorAll('[data-go]').forEach(b=>{
 b.dataset.go={process:PROCESS,team:TEAM,contact:CONTACT}[b.dataset.go]??b.dataset.go;
});
// Every scene has its own address, such as #/work/savera.
const slugs=['','services','work',...projects.map(p=>'work/'+p[3]),'process','team','contact'];
const sceneFrom=hash=>{
 const slug=hash.replace(/^#\/?/,'').replace(/\/$/,'');
 return Math.max(0,slugs.indexOf(slug));
};
const homeTitle=document.title;

// Keep the original desk and television geometry on independent layers.
function drawSet(){
let art='<path d="M-500 690H1940V1200H-500Z" fill="#170709"/><path d="M-500 690H1940" stroke="#e3172d" stroke-width="4"/>';
const stack=(x,y,n,w)=>{for(let i=0;i<n;i++){const r=(i*37%11)-5;art+=`<g transform="translate(${x+r*2} ${y-i*17}) rotate(${r/2})"><path d="M0 0H${w}l20 18H-20Z" fill="${['#e3172d','#e9dcd4','#4b141b','#b9a49a'][(i+n)%4]}"/><path d="M-20 18H${w+20}v10H-20Z" fill="#2a0c10"/></g>`}};
stack(60,690,4,150);stack(235,720,4,130);stack(1090,700,6,140);stack(1270,745,11,150);stack(-240,730,7,160);stack(1480,715,8,150);
const deskArt=art;
art='<g id="tvg"><path d="M645 305L592 261M795 305L848 261" stroke="#e3172d" stroke-width="6"/><rect x="370" y="300" width="700" height="392" rx="44" fill="#2b1013" stroke="#e3172d" stroke-width="4"/><rect x="394" y="332" width="572" height="336" rx="34" fill="#050203"/><path d="M450 692l-20 26h70l-10-26M950 692l-10 26h70l-20-26" fill="#100506"/>';
[385,455].forEach(y=>art+=`<circle cx="1018" cy="${y}" r="27" fill="#e3172d" stroke="#999" stroke-width="4"/><path d="M1018 ${y}v-22" stroke="#fff" stroke-width="4"/>`);
for(let y=520;y<640;y+=18)art+=`<path d="M992 ${y}h52" stroke="#000" stroke-width="7"/>`;
art+='</g>';
byId('tv').innerHTML=art;
for(const id of ['desk','shelf']){
 byId(id).innerHTML='<svg viewBox="0 500 1440 310" preserveAspectRatio="none" aria-hidden="true">'+deskArt+'</svg>';
}
projects.slice(0,3).forEach(([name],i)=>{
 const sheet=document.createElement('button');
 sheet.className='sheet';
 sheet.innerHTML='<small>'+(isClient(i)?'CLIENT':'DEMO')+' / 0'+(i+1)+'</small>'+name;
 sheet.onclick=()=>go(WORK+i,true);
 byId('desk').append(sheet);
});
}
drawSet();
const preference=matchMedia('(prefers-reduced-motion: reduce)');
const reduced={matches:preference.matches};
function motionMode(off){
 reduced.matches=off;
 document.documentElement.classList.toggle('motion-off',off);
 byId('motion').querySelector('span').textContent=off?'Motion off':'Motion on';
 byId('motion').setAttribute('aria-pressed',String(!off));
}
try{
 const saved=localStorage.getItem('synergy.motion');
 if(saved!==null)reduced.matches=saved==='off';
}catch{}
motionMode(reduced.matches);
const main = document.querySelector('main');
const scenes = ['home','services','gallery',...projects.map(()=>'work'),'pHow','pTeam','pContact'].map(byId);
const movie = byId('movie');

const asset=name=>window.studioAssets?.[name] || 'assets/'+name;
function media(v,name){
 v.dataset.clip=name;
 v.defaultMuted=v.muted=v.playsInline=true;
 v.poster=asset(name+'.jpg');
 const small=matchMedia('(max-width:820px)').matches?'-s':'';
 for(const [ext,type] of [['mp4','video/mp4'],['webm','video/webm; codecs="vp8"']]){
  if(window.studioAssets && !window.studioAssets[name+'.'+ext])continue;
  const src=document.createElement('source');
  src.type=type;src.src=asset(name+(ext==='mp4'?small:'')+'.'+ext);v.append(src);
 }
 v.load();
}

const demos = projects.map(([name,,,path])=>{
 const v = document.createElement('video');
 v.dataset.clip=path;
 v.muted=v.loop=v.playsInline=v.hidden=true;
 v.preload='none';
 v.title=name;
 byId('screen').prepend(v);
 return v;
});
// Keep the home scene independent of the demo players.
const ready = Promise.allSettled([
 document.fonts.ready,...Array.from(document.images,img=>img.decode())
]);
// Work gallery: tall phone screens side by side. Each one scrolls its site while you point at it.
projects.forEach(([name,desc,,file],i)=>{
 const panel=document.createElement('a');
 panel.className='panel';panel.href='#/work/'+file;panel.dataset.go=WORK+i;
 panel.innerHTML='<img alt="" decoding="async"><span class="cap"><em class="tag"></em><b></b><span></span><i>View project &rarr;</i></span>';
 const img=panel.querySelector('img');
 img.src=asset(file+'-phone.jpg');img.alt=name+' on a phone';
 panel.querySelector('.tag').textContent=isClient(i)?'Client website':'Demo';
 panel.querySelector('b').textContent=name;
 panel.querySelector('.cap span').textContent=desc;
 let clip;
 panel.play=()=>{
  if(reduced.matches)return;
  if(!clip){
   clip=document.createElement('video');
   clip.muted=clip.loop=clip.playsInline=true;clip.src=asset(file+'-phone.mp4');
   clip.onplaying=()=>panel.classList.add('live');
   img.after(clip);
  }
  clip.play().catch(()=>{});
 };
 panel.rest=()=>{panel.classList.remove('live');if(clip){clip.pause();clip.currentTime=0}};
 panel.onpointerenter=e=>{if(e.pointerType==='mouse')panel.play()};
 panel.onpointerleave=e=>{if(e.pointerType==='mouse')panel.rest()};
 panel.onfocus=panel.play;panel.onblur=panel.rest;
 byId('panels').append(panel);
});
// Without a mouse, the screen in the middle of the row plays.
if(matchMedia('(hover:none)').matches){
 const watch=new IntersectionObserver(list=>list.forEach(x=>x.intersectionRatio>.85?x.target.play():x.target.rest()),{root:byId('panels'),threshold:[0,.85]});
 document.querySelectorAll('.panel').forEach(p=>watch.observe(p));
}
function loadDemo(v){
 if(v.childElementCount)return;
 v.preload='auto';
 media(v,v.dataset.clip);
}
// A frame animation keeps the site working even without native video decoding.
const backups=new Map();
function stopClip(v){
 v.run=(v.run||0)+1;
 v.pause();
 backups.get(v)?.remove();backups.delete(v);
 v.style.visibility='';
}
function backup(v){
 if(backups.has(v))return;
 const img=new Image();
 img.alt='';img.className='playback';
 img.src=asset(v.dataset.clip+'.webp');
 img.onerror=()=>{img.onerror=null;img.src=v.poster};
 v.after(img);backups.set(v,img);
 v.style.visibility='hidden';
}
function updatePlay(){
 const v=demos.find(el=>!el.hidden);
 if(v)byId('play').textContent=backups.has(v)||!v.paused?'Pause video':'Play video';
}
function startDemo(v){
 const run=++v.run;
 const recover=()=>{
  if(v.run!==run||v.hidden)return;
  v.pause();backup(v);updatePlay();
 };
 const start=v.currentTime;
 v.onerror=recover;if(v.error)recover();else v.play().catch(recover);
 setTimeout(()=>{if(v.error||v.paused||v.currentTime===start)recover()},900);
}
const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
const ease='cubic-bezier(.22,.75,.22,1)';
function tween(el,frames,duration,delay=0,easing=ease){
 if(reduced.matches) return Promise.resolve();
 const run=el.animate(frames,{duration,delay,easing,fill:'backwards'});
 return Promise.race([run.finished.catch(()=>{}),wait(duration+delay+250)]);
}
function enter(el,from,ms,delay=0){
 return tween(el,[{opacity:0,transform:from},{opacity:1,transform:'none'}],ms,delay);
}
function sizeCard(){
 const w=main.clientWidth,h=main.clientHeight;
 document.querySelectorAll('#paperEdge feMorphology').forEach(el=>el.setAttribute('radius',el.getAttribute('operator')==='erode'?0:w<=820?2:4));
 byId('badge').style.setProperty('--size',w<=820?Math.min(w/1330,h/2400):Math.min(w/1730,h/1130));
}
new ResizeObserver(sizeCard).observe(main);
sizeCard();
main.onpointermove=e=>{
 if(current || busy || reduced.matches || e.pointerType!=='mouse')return;
 main.style.setProperty('--px',(e.clientX/innerWidth-.5)*14+'px');
 main.style.setProperty('--py',(e.clientY/innerHeight-.5)*7+'px');
};
let audio,sound=false,ringTimer,auto;
byId('snd').onclick=async()=>{
 audio??=new AudioContext();
 sound=!sound;
 byId('snd').querySelector('span').textContent=sound?'Sound on':'Sound off';
 byId('snd').setAttribute('aria-pressed',sound);
 if(sound){await audio.resume();tone(640,.07)}
 else await audio.suspend();
};
function tone(f,d,delay=0,type='sine'){
 if(!sound)return;
 const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.frequency.value=f;o.type=type;
 g.gain.setValueAtTime(.07,t);
 g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d);
}
function silence(){
 clearInterval(ringTimer);clearTimeout(auto);
 byId('phone').classList.remove('ringing');
}
function answer(){
 silence();
 const focus=byId('phone')===document.activeElement;
 byId('phone').hidden=true;
 byId('details').hidden=false;
 byId('details').querySelectorAll('#brief>*,.mailbox,.socials a,.reply').forEach((el,i)=>enter(el,'translateY(16px)',400,i*35));
 if(focus)byId('brief').elements[0].focus({preventScroll:true});
}
// The phone rings until it is picked up, and picks itself up after five seconds.
function ring(){
 if(byId('phone').hidden)return;
 const pulse=()=>{tone(780,.33);tone(970,.36,.19)};
 byId('phone').classList.add('ringing');
 pulse();ringTimer=setInterval(pulse,1400);auto=setTimeout(answer,5000);
}
byId('phone').onclick=answer;
document.addEventListener('visibilitychange',()=>{
 if(audio&&sound)document.hidden?audio.suspend():audio.resume();
});
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>byId(b.dataset.jump).scrollIntoView({behavior:reduced.matches?'auto':'smooth'}));
const brief=byId('brief');
function briefText(){
 const f=new FormData(brief),v=k=>f.get(k).trim();
 return ['Name: '+v('name'),'Project: '+v('type'),v('budget')&&'Budget: '+v('budget'),
  v('deadline')&&'Deadline: '+v('deadline'),'',v('message')].filter((x,i)=>x||i===4).join('\n');
}
brief.onsubmit=e=>{
 e.preventDefault();
 const subject='Project inquiry: '+new FormData(brief).get('type');
 location.href='mailto:synergybycreation@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(briefText());
 byId('briefNote').textContent='If no email app opened, copy the brief and send it to synergybycreation@gmail.com or on WhatsApp.';
};
byId('copyBrief').onclick=async()=>{
 if(!brief.reportValidity())return;
 try{
  await navigator.clipboard.writeText(briefText());
  byId('briefNote').textContent='Brief copied. Paste it into an email or a WhatsApp message.';
 }catch{byId('briefNote').textContent='Your browser blocked copying. Use "Write the email" instead.'}
};
byId('copy').onclick=async e=>{
 const email=document.querySelector('.mailbox b');
 try{await navigator.clipboard.writeText(email.textContent)}
 catch{
  const range=document.createRange();range.selectNodeContents(email);
  getSelection().removeAllRanges();getSelection().addRange(range);
  if(!document.execCommand('copy'))return;
 }
 e.target.textContent='Copied';
 setTimeout(()=>e.target.textContent='Copy',1700);
};
byId('motion').onclick=()=>{
 motionMode(!reduced.matches);idleCast();
 try{localStorage.setItem('synergy.motion',reduced.matches?'off':'on')}catch{}
 if(!busy && scenes[current]===byId('work'))channel(current-WORK);
};
byId('play').onclick=()=>{
 const video=demos[current-WORK];
 if(!video)return;
 if(video.paused&&!backups.has(video))startDemo(video);
 else stopClip(video);
 updatePlay();
};
function channel(i){
 loadDemo(demos[i]);
 byId('play').hidden=false;
 demos[i].onplay=demos[i].onpause=updatePlay;
 const [name,desc,features,,url]=projects[i];
 byId('tTitle').textContent=name;
 byId('tR1').textContent=features[0].toUpperCase();
 byId('tR2').textContent=features.slice(1).join(' + ').toUpperCase();
 byId('summary').textContent=desc;
 byId('number').textContent='0'+(i+1)+' / 0'+projects.length;
 byId('demo').href=url;
 byId('demo').textContent=isClient(i)?'View website ↗':'View demo ↗';
 byId('tR3').textContent=isClient(i)?'CLIENT WEBSITE':'DEMO';
 byId('ticket').classList.toggle('long',name.length>16);
 demos.forEach((v,j)=>{
  stopClip(v);
  v.hidden=i!==j;
  if(i===j){v.currentTime=0;if(!reduced.matches)startDemo(v)}
 });
 updatePlay();
}
async function tune(){
 if(reduced.matches)return;
 const c=document.querySelector('#screen canvas'),ctx=c.getContext('2d'),im=ctx.createImageData(160,90);
 c.style.opacity=.27;
 for(let f=0;f<4;f++){
  for(let k=0;k<im.data.length;k+=4){
   im.data[k]=im.data[k+1]=im.data[k+2]=Math.random()*255;im.data[k+3]=255;
  }
  ctx.putImageData(im,0,0);await wait(28);
 }
 c.style.opacity=0;
}
// Close the outgoing picture before changing the source, then open the new channel.
async function changeChannel(index,dir){
 const old=demos[current-WORK], ticket=byId('ticket'), desc=byId('desc');
 const dial=document.querySelector('#tv circle + path');
 const beam=byId('beam');
 tone(520,.06);
 const line='scale(1,.008)';
 if(!reduced.matches){
  await Promise.all([
   tween(backups.get(old)||old,[{transform:'none'},{transform:'scale(1.06,.93)',offset:.42},{transform:line}],245),
   tween(beam,[{opacity:0,transform:line},{opacity:1,transform:line}],90,155),
   tween(ticket,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-25%) rotate('+dir*10+'deg)'}],240),
   tween(desc,[{opacity:1},{opacity:0,transform:'translateX('+(-dir*24)+'px)'}],210)
  ]);
 }
 channel(index);
 const angle=index*65;
 dial.style.transform='rotate('+angle+'deg)';
 await Promise.all([
  tween(dial,[{transform:'rotate('+(angle-dir*65)+'deg)'},{transform:'rotate('+angle+'deg)'}],350),
  tween(beam,[{opacity:1,transform:line},{opacity:0,transform:'scale(1,.065)'}],180),
  tween(backups.get(demos[index])||demos[index],[{transform:line},{transform:'scale(1,1.025)',offset:.72},{transform:'none'}],405,20),
  tune(),enter(ticket,'translateY(-45%) rotate('+(-dir*8)+'deg)',465,35),
  enter(desc,'translateX('+(dir*24)+'px)',385,75)
 ]);
}
// Character stage. Project the notebook as two hinged planes around the
// supporting wrist. Coordinates are in the original drawing's design space.
const actors=['left','middle','right'].map(name=>document.querySelector('.actor.'+name));
const smooth=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
const atlas=['gesture','turn'].map(name=>{
 const img=new Image();
 img.src=getComputedStyle(actors[name==='turn'?1:0]).backgroundImage.slice(5,-2);
 return img;
});
const layers=actors.map((el,i)=>{
 const c=document.createElement('canvas');
 c.width=i===1?1000:750;c.height=i===1?836:627;
 el.prepend(c);
 return c.getContext('2d');
});
let rigReady=false;
function drawPerson(which,t,breath=0){
 const c=layers[which],center=which===1,img=atlas[+center],k=c.canvas.width/500;
 c.setTransform(k,0,0,k,93*k,0);
 c.clearRect(-93,0,500,418);
 c.lineJoin=c.lineCap='round';
 const path=(p,fill,stroke='#120b10',line=1.6)=>{
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke(p)}
 };
 const ink=(d,...args)=>path(new Path2D(d),...args);
 function sprite(index,clip,alpha=1){
  const col=center?index%4:index%2+(which===2?2:0),row=Math.floor(index/(center?4:2));
  c.save();c.globalAlpha=alpha;
  if(clip)c.clip(new Path2D(clip));
  c.drawImage(img,col*313.5,row*418,313.5,418,0,0,313.5,418);
  c.restore();
 }
 function pivot(x,y,degrees,draw){
  c.save();c.translate(x,y);c.rotate(degrees*Math.PI/180);c.translate(-x,-y);draw();c.restore();
 }
 if(!center){
  const right=which===2,sign=right?1:-1;
  // Stagger the reactions and let elbow, wrist and shoulders settle independently.
  const phase=t-(right ? .058:0);
  const lead=smooth(.015,.255,phase),follow=smooth(.08,.46,phase);
  const settle=smooth(.38,.57,phase);
  const reach=smooth(.05,.42,phase)+.065*(smooth(.28,.41,phase)-settle);
  const nod=Math.sin(Math.PI*follow),wind=Math.sin(Math.PI*smooth(.0,.115,phase));
  const breathe=breath*(right ? -.8:1);
  c.save();
  c.translate(sign*(follow*5-2*wind),breathe*1.5+nod*3-1.8*lead);
  pivot(160,388,sign*(-2+5.8*lead-3*settle+breathe+.8*wind),()=>{
   if(right){
    // Right palm, forearm and sleeve pivot together around the tucked elbow.
    sprite(4,'M0 2H314V412H0V289L75 289L103 263L86 226L69 211L59 197H0Z');
    ink('M53 181Q72 166 88 194L110 276L86 314L42 296Q24 277 32 248Z','#151117','#100a0e',1.8);
    ink('M52 188L68 194L48 258L37 259Z','#564952',null);
    ink('M57 199L65 202L52 243L47 241Z','#8a7b82',null);
    ink('M51 191Q25 231 33 274',null,'#d91229',2.8);
    c.save();c.clip(new Path2D('M43 181L82 185L105 263L78 311L34 282L35 216Z'));
    c.drawImage(img,313.5,836,313.5,418,3,0,310,423);c.restore();
    pivot(72,288,-30*(1-reach)-wind*3+nod*5+breathe*1.2,()=>{
     ink('M45 294L37 246L88 239L97 286Q98 304 77 312Q53 313 45 294Z','#161118','#100a0e',1.8);
     ink('M46 256L62 287L84 297L63 302L49 294Z','#564952',null);
     sprite(4,'M1 201L35 201L55 217L86 235L93 270L83 302L57 294L43 268L2 268Z');
    });
   }else{
    // Left pointer follows a wider arc, with a slight settle at the top.
    // Jacket behind the pointer, registered at the collar.
    c.save();
    c.translate(-12,2);
    c.clip(new Path2D('M71 145L120 128L165 148L198 129L314 139V410H68L77 307L100 241Z'));
    c.drawImage(img,627,836,313.5,418,0,0,313.5,418);
    c.restore();
    pivot(151,146,3*nod-2*settle,()=>sprite(5,'M0 2H310V136L190 136L176 151L151 165L112 147L90 134L0 130Z'));
    c.save();
    c.clip(new Path2D('M0 160L56 157L91 152L96 238L112 247L95 316L43 328L0 332Z'));
    c.drawImage(img,313.5,836,313.5,418,-5,0,314,425);
    c.restore();
    pivot(82,273,39*(1-reach)+wind*3-nod*7-breathe*1.4,()=>{
     ink('M48 253L101 226L124 262L89 303Q65 315 45 287Z','#171219','#100a0e',1.8);
     ink('M55 256L95 234L103 245L61 271Z','#51444d',null);
     sprite(5,'M37 255L87 235L162 190L199 164L215 154L268 154L268 173L229 176L238 189L225 209L197 214L180 212L121 275L92 302L71 302L50 291Z');
    });
   }
  });
  c.restore();
  return;
 }

 // Continuous joint angles. The pelvic shift trails the shoulders, and
 // the eyes lead the head. All angles are sampled from one reversible clock.
 const arc=(a,b,d,e)=>smooth(a,b,t)-smooth(d,e,t);
 const turn=smooth(.062,.56,t), twist=Math.sin(Math.PI*turn);
 const offer=smooth(.34,.59,t);
 const hips=arc(.085,.32,.35,.60),rib=arc(.03,.28,.31,.57);
 const look=arc(.012,.235,.26,.495),lift=smooth(0,.155,t);
 const hipX=155-13*hips+5*offer, hipY=391+4*hips;
 const yaw=.88*rib-.07*offer, headYaw=.81*look-.045*offer;
 const chest=hipX+10*rib+6*offer;
 const neckX=chest+9*rib,neckY=158+7*rib-4*offer+breath;
 const headX=neckX-4+5*look,headY=92+7*rib-6*lift-3*offer+breath;
 const headTilt=.055*(1-lift)-.055*lift+.065*look+.007*breath;
 // Moderate head yaw & pitch keep the 3/4 turn crisp, heroic & anatomically grounded.
 const modelYaw=headYaw*.82;
 const pitch=.16*(1-lift)-.035*offer;
 const ca=Math.cos(modelYaw),sa=Math.sin(modelYaw);
 const cp=Math.cos(pitch),sp=Math.sin(pitch);
 const ct=Math.cos(headTilt),st=Math.sin(headTilt);
 // Rigid 3D head projection (yaw -> pitch -> roll) for skull, jaw, ears, features, glasses & hair.
 function facePoint(x,y,z=0){
  const x1=x*ca+z*sa,z1=z*ca-x*sa;
  const y2=y*cp-z1*sp,z2=z1*cp+y*sp;
  const s=740/(740-z2);
  return [x1*s,y2*s];
 }
 function faceDepth(x,y,z=0){
  const x1=x*ca+z*sa,z1=z*ca-x*sa;
  return z1*cp+y*sp;
 }
 function headToWorld(x,y,z=0){
  const [lx,ly]=facePoint(x,y,z);
  return [headX+lx*ct-ly*st,headY+lx*st+ly*ct];
 }
 const handX=165+61*twist+1.5*offer, handY=314-18*twist-8*offer+breath+3*hips;
 const nearX=chest-90*Math.cos(yaw),farX=chest+91*Math.cos(yaw);
 const elbowX=263+11*twist-5*rib+3*offer,elbowY=313-18*twist+breath;
 // Anchor the handset receiver tightly to the projected near (left) ear.
 const [nearEarX,nearEarY]=headToWorld(-36,5,-6);
 const phoneX=nearEarX-8*Math.max(.55,ca)-2*sa;
 const phoneY=nearEarY+17-2*look;
 const phoneElbowX=47+19*rib-4*offer,phoneElbowY=263+10*rib+breath;
 function sleeve(x,y,u,v,w,h){
  const len=Math.hypot(u-x,v-y);
  c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
  c.scale(len/115,w/30);
  const f=h*30/w;
  ink('M0 -30Q-30 -25 -28 1Q-24 31 2 30L115 '+f+'Q146 4 115 -'+f+'Z','#120e14','#09070a',1.8);
  ink('M-19 -17Q-4 -30 38 -24L21 -18L46 -12L14 -14L0 -8L4 -16Z','#5e5058',null);
  ink('M-12 -22L28 -21L10 -15L36 -10L2 -13Z','#a89a9e',null);
  ink('M31 23L52 13L47 20L83 9L68 19L102 11L93 21L75 20Z','#463a42',null);
  ink('M40 16L62 12L54 19L79 14L70 20Z','#7e6f76',null);
  ink('M22 -22L60 -12L51 -17L78 -12M77 18L90 14M-16 -15L-5 -20',null,'#d7cbcd',1.15);
  ink('M1 27Q-22 23 -24 3M51 23L93 20',null,'#e3172d',2.5);
  c.restore();
 }
 sleeve(farX,209+rib*7,elbowX,elbowY,27,24);
 // Project garment seams over a tapered elliptical ribcage.
 function seam(x,y,z=0){
  const q=Math.max(0,Math.min(1,(y-154)/236));
  const a=yaw*(1-q)+.41*hips*q;
  const d=z*Math.cos(a)-x*Math.sin(a);
  return [neckX*(1-q)+hipX*q+(x*Math.cos(a)+z*Math.sin(a))*(1+d/1150),
   y+q*(hipY-391)+(1-q)*(neckY-158)+d*.055];
 }
 function shape(project,pts,fill,edge='#140c11',w=1.5){
  const p=new Path2D();
  pts.forEach((v,i)=>{const xy=project(...v);if(i)p.lineTo(...xy);else p.moveTo(...xy)});
  if(fill)p.closePath();path(p,fill,edge,w);
 }
 function smoothPoly(project,pts,fill,edge='#140c11',w=1.6,closed=true){
  const xy=pts.map(v=>project(...v));
  const p=new Path2D();
  const n=xy.length;
  if(closed){
   const m0=[(xy[n-1][0]+xy[0][0])/2,(xy[n-1][1]+xy[0][1])/2];
   p.moveTo(m0[0],m0[1]);
   for(let i=0;i<n;i++){
    const a=xy[i],b=xy[(i+1)%n];
    p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);
   }
   p.closePath();
  }else{
   p.moveTo(xy[0][0],xy[0][1]);
   for(let i=1;i<n-1;i++){
    const a=xy[i],b=xy[i+1];
    p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);
   }
   p.lineTo(xy[n-1][0],xy[n-1][1]);
  }
  path(p,fill,edge,w);
  return p;
 }
 const coat=(pts,...style)=>shape(seam,pts,...style);
 // Crisp cel-shaded leather jacket with structured shoulders & glossy fold highlights matching the trio's artwork.
 coat([[-104,205],[-90,169],[-30,144],[24,143],[94,167],[108,205],[84,292],[90,400],[69,408],[-85,408],[-78,320],[-106,240]],'#130e14','#080609',2);
 coat([[-104,205],[-90,169],[-44,151],[-56,214],[-74,312],[-85,408],[-78,320],[-106,240]],'#231c26',null);
 coat([[58,154],[94,167],[108,205],[84,292],[90,400],[69,408],[66,285]],'#0b080d',null);
 // Shoulder yoke specular facets & leather seam creases.
 coat([[-92,175],[-56,156],[-62,178],[-86,207]],'#5c4d56',null);
 coat([[-84,179],[-63,165],[-69,179]],null,'#e2d5d6',1.4);
 coat([[-98,214],[-72,193],[-78,225],[-93,245]],'#3d3139',null);
 coat([[60,159],[91,171],[99,198],[78,185]],'#4c3d46',null);
 coat([[65,164],[88,175],[82,184]],null,'#c8b7ba',1.2);
 coat([[-27,145,24],[29,146,24],[41,198,43],[33,363,39],[-35,363,39],[-43,185,39]],'#f5eeeb');
 // Crisp shaded shirt folds.
 coat([[-32,193,42],[-8,215,52],[-21,213,47],[-14,242,47],[-32,221,42]],'#d5c4c4',null);
 coat([[29,221,44],[22,241,45],[29,235,43],[29,277,43],[12,293,48]],'#dcd0cd',null);
 coat([[9,189,49],[16,211,46],[12,207,47],[17,250,46],[5,221,50]],'#b9a8aa',null);
 // Sculpted anatomical neck joining seamlessly into collar & jaw cast shadow.
 coat([[-18,128,8],[-16,162,16],[0,174,24],[16,162,16],[18,128,8]],'#dc9564','#170d11',1.7);
 coat([[-18,128,8],[-16,158,15],[-1+look*4,152,22],[17,137,15],[18,128,8]],'#9b5438',null);
 coat([[-13,138,13],[-8,162,18],[-4,160,20],[-8,140,14]],'#b56a47',null);
 coat([[11,139,12],[6,162,18],[11,162,17],[15,139,11]],'#cb7f55',null);
 for(const side of [-1,1]){
  const piece=(pts,...style)=>coat(pts.map(([x,y,z])=>[side*x,y,z]),...style);
  piece([[0,171,49],[25,143,23],[38,162,35],[27,193,46]],'#faf5f3','#150d11',1.6);
  piece([[29,146,23],[78,186,21],[55,196,37],[79,211,22],[44,274,41],[29,365,42],[34,239,45],[37,182,40]],'#1b151d','#0a070b',1.6);
  piece([[39,161,36],[69,185,24],[49,197,39],[70,210,27],[42,263,40],[62,211,31],[42,198,41],[61,184,31]],'#6e5d66',null);
  piece([[44,167,37],[69,184,24],[52,192,34]],null,'#ede1e2',1.35);
  piece([[89,227,17],[71,291,29],[86,283,19],[55,341,38],[61,305,34],[55,315,40]],'#4b3c46',null);
  piece([[42,272,44],[35,315,43],[39,395,42]],null,'#b5a2a6',2.1);
  piece([[45,281,44],[39,317,42],[43,394,41]],null,'#2f222c',2.8);
  piece([[33,146,20],[74,162,14],[90,166,9]],null,'#e5132e',2.4);
  const [x,y]=seam(57*side,184,35);
  c.beginPath();c.arc(x,y,2.8,0,Math.PI*2);c.fillStyle='#f4ded0';c.fill();
 }
 coat([[-34,365,41],[34,365,41],[36,393,42],[-38,393,42]],'#19141a');
 coat([[-13,368,44],[12,368,44],[12,386,44],[-13,386,44]],'#100b11','#ad9894',2.8);
 const swing=6*Math.sin(2*Math.PI*turn);
 coat([[-6,186,51],[7,186,51],[14+swing,349,47],[swing,366,47],[-13+swing,350,47]],'#e21029','#19090d',1.5);
 coat([[-12,174,52],[-7,169,53],[7,169,53],[12,175,52],[6,189,53],[-6,189,53]],'#fa2032','#19090d',1.4);
 sleeve(nearX,210-7*rib,phoneElbowX,phoneElbowY,29,24);

 // === REDESIGNED HEAD: Angular editorial 3D skull, analytical silhouette, swept wavy hair ===
 c.save();c.translate(headX,headY);c.rotate(headTilt);
 const face=(pts,...style)=>shape(facePoint,pts,...style);
 const faceCurve=(pts,...style)=>smoothPoly(facePoint,pts,...style);

 // Medium warm Indian skin tone � luminous editorial cel tones matching the flanking founders.
 const skinBase='#e39e6d';
 const skinLit='#f7cba2';
 const skinMid='#cd8256';
 const skinShadow='#aa5f40';
 const skinDeep='#7a3d29';
 const inkCol='#140d11';
 const rimRed='#e3172d';

 function curlPath(pts,fill,edge=inkCol,w=1.8,closed=true){
  const xy=pts.map(v=>facePoint(...v));
  const p=new Path2D();
  p.moveTo(xy[0][0],xy[0][1]);
  for(let i=1;i<xy.length-1;i++){
   const a=xy[i],b=xy[i+1];
   p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);
  }
  const last=xy[xy.length-1];
  p.lineTo(last[0],last[1]);
  if(closed)p.closePath();
  path(p,fill,edge,w);
  return p;
 }
 function makePolyPath(pts){
  const xy=pts.map(v=>facePoint(...v));
  const p=new Path2D();
  p.moveTo(xy[0][0],xy[0][1]);
  for(let i=1;i<xy.length;i+=2){
   const ctrl=xy[i],end=xy[(i+1)%xy.length];
   p.quadraticCurveTo(ctrl[0],ctrl[1],end[0],end[1]);
  }
  p.closePath();
  return p;
 }

 // 1) Swept asymmetric wavy back hair � proportioned to the skull (no tall broccoli pillar or floating red lines).
 const backHairPath=makePolyPath([
  [-38,16,-14], [-49,10,-16], [-43,-2,-13],
  [-54,-14,-11], [-45,-25,-9],
  [-56,-39,-6], [-44,-49,-3],
  [-48,-64,2], [-33,-68,6],
  [-24,-78,9], [-6,-75,11],
  [8,-77,9], [22,-72,6],
  [38,-68,2], [41,-54,-2],
  [52,-43,-5], [44,-31,-7],
  [51,-18,-10], [43,-6,-12],
  [46,7,-14], [38,18,-16],
  [26,22,-20], [0,23,-23],
  [-26,22,-20], [-38,16,-14]
 ]);
 path(backHairPath,'#140e13',inkCol,1.9);
 // Clip subtle directional crimson rim glow strictly inside the outer back-hair curls (not an earpiece!).
 c.save();c.clip(backHairPath);
 curlPath([[-54,-18,-10],[-49,-6,-12],[-44,6,-14]],null,'#a8182d',3.4,false);
 curlPath([[-49,-50,-2],[-46,-36,-6],[-52,-26,-8]],null,'#781425',2.8,false);
 curlPath([[49,-40,-6],[48,-24,-9],[44,-12,-11]],null,'#5a1220',2.6,false);
 curlPath([[-42,-16,-12],[-34,-34,-8],[-26,-52,-2]],null,'#2f232b',2.6,false);
 curlPath([[38,-24,-10],[32,-42,-6],[22,-58,-2]],null,'#2a1f27',2.4,false);
 c.restore();

 // 2) Ears attached to skull sides (z = -6), naturally foreshortened & depth-occluded.
 function drawEar(s){
  const earD=faceDepth(s*38,5,-6);
  const skullD=faceDepth(0,5,0);
  const vis=s<0?1:Math.max(0,Math.min(1,(earD-skullD+16)/15));
  if(vis<=.05)return;
  c.save();c.globalAlpha=vis;
  const ear=[[s*35,-7,-2],[s*43,-10,-6],[s*45,0,-9],[s*43,12,-8],[s*39,20,-5],[s*34,16,-1]];
  faceCurve(ear,s<0?skinMid:skinShadow,inkCol,1.7);
  faceCurve([[s*37,-1,-3],[s*42,-2,-6],[s*41,10,-6],[s*36,13,-2]],skinDeep,null);
  faceCurve([[s*39,1,-4],[s*41,6,-5],[s*37,9,-3]],null,inkCol,1.1,false);
  c.restore();
 }
 drawEar(1);
 drawEar(-1);

 // 3) Mathematically rigid 3D skull & angular jawline via exact ellipse-tangent envelope.
 // Guarantees consistent facial width, zero balloon inflation & zero detached features at ANY yaw angle!
 const slices=[
  // [y, rx (half-width), rz (half-depth), zCenter]
  [-58, 32, 34, 0],
  [-44, 37, 37, 2],
  [-26, 39, 37, 4],
  [-10, 39, 36, 5],   // brow / temple
  [  4, 38, 35, 6],   // zygomatic cheekbone arch (narrower ~20% vs old 52!)
  [ 17, 34, 34, 8],   // subtle tapered mid-cheek
  [ 28, 30, 32, 10],  // defined gonial jaw corner
  [ 40, 21, 29, 15],  // angular mandible taper
  [ 50, 12, 23, 21],  // crisp chin plane
  [ 54,  5, 19, 25]   // chin tip
 ];
 const leftPts=[],rightPts=[];
 slices.forEach(([y,rx,rz,zc])=>{
  const ext=Math.hypot(rx*ca,rz*sa);
  const cx=zc*sa;
  const farJaw=(sa>0&&y>=17&&y<=32)?-2.2*sa:0;
  leftPts.push([cx-ext, y, zc]);
  rightPts.push([cx+ext+farJaw, y, zc]);
 });
 function projEdge(x1,y,z1){
  const y2=y*cp-z1*sp,z2=z1*cp+y*sp;
  const s=740/(740-z2);
  return [x1*s,y2*s];
 }
 const skullLoop=[
  ...leftPts.map(([x,y,z])=>projEdge(x,y,z)),
  ...rightPts.slice().reverse().map(([x,y,z])=>projEdge(x,y,z))
 ];
 const skullPath=new Path2D();
 {
  const n=skullLoop.length;
  skullPath.moveTo((skullLoop[n-1][0]+skullLoop[0][0])/2,(skullLoop[n-1][1]+skullLoop[0][1])/2);
  for(let i=0;i<n;i++){
   const a=skullLoop[i],b=skullLoop[(i+1)%n];
   skullPath.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);
  }
  skullPath.closePath();
 }
 path(skullPath,skinBase,inkCol,2);

 // Clip anatomical cel shading & facial features strictly inside the rigid skull contour.
 c.save();c.clip(skullPath);

 // 4) Warm editorial cel shading (soft key light from upper-right, subtle cheek warmth).
 faceCurve([
  [-44,-54,4],[-18,-44,30],[-24,-18,28],[-28,2,26],[-22,18,28],[-24,33,22],
  [-12,48,24],[-2,56,28],[-28,58,8],[-48,28,-2],[-48,-18,0]
 ],skinShadow,null);
 faceCurve([
  [-40,-58,4],[40,-58,4],[36,-32,26],[18,-33,36],[0,-30,38],[-18,-33,36],[-36,-30,24]
 ],skinShadow,null);
 faceCurve([[10,-32,36],[28,-29,26],[34,-18,20],[16,-19,34]],skinLit,null);
 faceCurve([[12,8,36],[27,6,27],[35,2,19],[31,14,23],[19,17,33]],skinLit,null);
 // Subtle warm editorial blush plane on upper cheeks.
 for(const s of [-1,1]){
  faceCurve([[s*13,12,35],[s*26,11,28],[s*30,17,22],[s*18,18,32]],'rgba(216,96,74,.17)',null);
 }
 faceCurve([[-8,40,34],[7,39,34],[11,48,29],[-4,50,30]],skinLit,null);
 // Subtle crimson rim light along the shadow-side jaw edge.
 faceCurve([[-37,-10,2],[-34,16,8],[-26,34,12],[-14,47,20]],null,'#d94138',1.6,false);
 for(const s of [-1,1]){
  faceCurve([[s*7,-12,37],[s*21,-13,33],[s*31,-8,25],[s*22,-2,31],[s*8,-3,35]],skinMid,null);
 }

 // 5) Calm, confident, mature editorial eyes & sculpted dark eyebrows.
 const gaze=arc(.025,.175,.225,.44)*1.2;
 const irisY=0.5+1.0*(1-lift)-.2*offer;
 const blink=1-.92*arc(.034,.053,.057,.08)-.86*arc(.397,.415,.418,.438);
 for(const s of [-1,1]){
  const eye=(pts,...style)=>shape(facePoint,pts.map(([x,y,z])=>[s*x,y,z]),...style);
  // Confident thick tapered dark eyebrows sitting clearly above the glasses brow bar.
  eye([
   [7,-13,38],[17,-17.2,36],[29,-16.2,29],[33,-12.5,23],[31,-11,24],[24,-13.2,31],[15,-13.2,36],[8,-10.6,38]
  ],'#160f12',null);
  // Calm warm almond eyes centered cleanly inside the lens aperture.
  const lidTop=-0.2-2.5*blink,lidBot=0.8+2.2*blink;
  eye([
   [9,1,36],[17,lidTop,35],[25,lidTop+.5,31],[29,0.8,26],[25,lidBot,31],[16,lidBot-.2,35]
  ],'#f6efe8','#261515',.9);
  const [ix,iy]=facePoint(s*19+gaze,irisY,33);
  const irisW=3.2*Math.max(.38,ca);
  c.beginPath();c.ellipse(ix,iy,irisW,3*blink,0,0,Math.PI*2);c.fillStyle='#3d1e14';c.fill();
  c.beginPath();c.ellipse(ix,iy,irisW*.54,1.7*blink,0,0,Math.PI*2);c.fillStyle='#0e090d';c.fill();
  const [cx,cy]=facePoint(s*19+gaze+.7,irisY-1*blink,34);
  c.beginPath();c.ellipse(cx,cy,.9*Math.max(.5,ca),.9*blink,0,0,Math.PI*2);c.fillStyle='#fff';c.fill();
  eye([[8,1,36],[17,lidTop-.35,35],[26,lidTop+.25,31],[30,0.8,25]],null,'#160c10',2.1);
  eye([[14,lidBot+2.1,34],[22,lidBot+1.9,32]],null,skinShadow,1.1);
 }

 // 6) Sculpted angular nose projected solidly in 3D from bridge to tip.
 face([[-1.5,-9,38],[-5.5,14,41],[-0.5,18,45],[5,16,41],[1.5,-9,39]],skinShadow,null);
 face([[-7,16,38],[-0.5,18,45],[6.5,16,39],[1,21,41],[-5.5,19.5,38]],skinDeep,null);
 face([[1,-7,39],[2.5,11,44],[0.5,16,46]],null,skinLit,1.9);
 face([[1,-7,39],[2,12,45],[-0.5,17,46],[-5.5,16,39]],null,'#1d1013',1.35);
 face([[3.5,16,40],[6.5,15,38]],null,'#1d1013',1.2);

 // 7) Subtle philtrum & calm confident lips (matches mature editorial style).
 face([[0,21,40],[-1.5,27,39],[1.5,27,39]],null,skinShadow,1.1);
 const smirk=2.4*offer;
 face([
  [-10.5,29,34],[-4,28,38],[0,29.1,39],[4,28,38],[11.5,27.6-smirk,34],[4.5,30.6-smirk*.4,38],[-4,30.8,38]
 ],'#964b39',null);
 face([[-11.5,29.1,34],[-4,30.4,38],[4,30.1-smirk*.3,38],[12.5,27.1-smirk,34]],null,'#2a1112',1.7);
 face([[-4.5,34.4,37],[4.5,34.1-smirk*.2,37]],null,skinShadow,2);
 face([[-3.5,32.3,38],[3.5,32.1-smirk*.2,38]],null,skinLit,1.3);

 face([[-25,32,16],[-12,44,24],[-2,51,29]],null,skinDeep,1);
 c.restore();

 // 8) Crisp rectangular-editorial glasses rigidly attached to ears & nose bridge.
 const templeFarVis=Math.max(0,Math.min(1,1-smooth(.14,.32,modelYaw)));
 for(const s of [-1,1]){
  const lens=(pts,...args)=>shape(facePoint,pts.map(([x,y,z])=>[x*s,y,z]),...args);
  const tAlpha=s<0?1:templeFarVis;
  if(tAlpha>.05){
   c.save();c.globalAlpha=tAlpha;
   lens([[32,-3,31],[40,-4,8],[41,-2,-6]],null,'#130e14',s<0?2.6:2);
   c.restore();
  }
  lens([
   [4.5,-6,39],[18,-7,38],[32,-6,32],[31,6,32],[28,12,34],[19,13,37],[8.5,12,39],[4.5,6.5,40]
  ],'rgba(36,26,42,.05)','#120d13',2);
  lens([[4,-6,39],[18,-7,38],[33,-6,31]],null,'#0f0b10',3.1);
  lens([[22,-5,35],[26,-5,34],[18,11,37],[15,11,38]],'rgba(255,255,255,.2)',null);
 }
 face([[-4.5,-2,40],[0,-3.5,42],[4.5,-2,40]],null,'#120d13',2.8);

 // 9) Swept asymmetric wavy editorial front hair & clean tapered sideburns (cohesive with flanking founders!).
 // Sideburns tucked snugly at temple edge, ending cleanly above the jaw/ear line.
 curlPath([[-41,-38,10],[-41,-15,6],[-38,2,4],[-35,0,7],[-35,-20,16],[-37,-35,20]],'#140e13',null);
 if(templeFarVis>.08){
  c.save();c.globalAlpha=templeFarVis;
  curlPath([[40,-38,10],[39,-16,6],[36,2,4],[34,0,7],[34,-20,16],[36,-35,20]],'#140e13',null);
  c.restore();
 }
 // Flowing parted crown & swept side wave (replaces tall dome & pasted forehead triangles).
 const frontHairPath=makePolyPath([
  [-42,-20,10], [-48,-36,4], [-43,-51,5],
  [-42,-65,8], [-27,-70,13],
  [-12,-76,15], [5,-72,14],
  [21,-70,10], [34,-63,7],
  [44,-49,4], [43,-31,6],
  [39,-18,12], [35,-27,20],
  [29,-35,28], [21,-32,33],
  [13,-24,35], [7,-34,34],
  [0,-35,34], [-10,-28,35],
  [-21,-22,36], [-29,-27,31],
  [-36,-25,22], [-42,-20,10]
 ]);
 path(frontHairPath,'#161015',inkCol,1.8);
 // Clip directional sculpted wave planes, warm sheen ribbons, and crimson rim strictly inside front hair!
 c.save();c.clip(frontHairPath);
 // Broad sweeping tonal wave bands following the hair part (right-to-left flow).
 curlPath([[-38,-48,14],[-18,-66,18],[8,-64,18],[32,-48,14],[18,-42,24],[-10,-46,24],[-32,-34,20]],'#261b23',null);
 curlPath([[-36,-56,12],[-14,-70,18],[12,-66,18],[28,-54,14],[12,-58,20],[-12,-62,21],[-30,-48,16]],'#423039',null);
 // Subtle crisp editorial sheen highlights (matching the glossy swept locks of the other two founders).
 curlPath([[-30,-56,16],[-14,-66,20],[6,-62,20],[18,-52,18]],null,'#7b6069',2.2,false);
 curlPath([[-24,-62,15],[-8,-68,19],[10,-65,18]],null,'#a4878f',1.1,false);
 curlPath([[-36,-38,14],[-26,-50,21],[-12,-52,25]],null,'#5a444d',2,false);
 curlPath([[2,-48,26],[14,-44,27],[26,-34,26]],null,'#523e47',1.8,false);
 // Subtle directional crimson rim glow tucked softly along the upper-left wave crest.
 curlPath([[-45,-34,6],[-44,-46,5],[-40,-58,7]],null,'#9c172b',2.4,false);
 curlPath([[-35,-63,9],[-22,-69,13]],null,'#6d1423',2,false);
 curlPath([[38,-56,5],[43,-42,4]],null,'#5a1220',1.8,false);
 // Soft internal ink separation lines separating locks without jagged spikes.
 curlPath([[-40,-31,14],[-26,-43,22],[-10,-42,26]],null,'#0f0a0e',1.3,false);
 curlPath([[34,-34,16],[22,-46,23],[6,-45,26]],null,'#0f0a0e',1.25,false);
 c.restore();

 // One graceful curved front lock kissing the left brow corner for organic silhouette break-up.
 const sideLock=makePolyPath([
  [-30,-37,27], [-25,-26,35], [-19,-21,38],
  [-15,-27,36], [-13,-37,32], [-22,-39,29]
 ]);
 path(sideLock,'#171016',inkCol,1.4);
 c.save();c.clip(sideLock);
 curlPath([[-26,-35,30],[-20,-26,36]],null,'#6c535d',1.5,false);
 c.restore();
 c.restore();

 // A continuous bent arm connects the shoulder to the receiver at the near ear.
 sleeve(phoneElbowX,phoneElbowY,phoneX-3,phoneY+29,26,20);
 c.save();c.translate(phoneX,phoneY);c.rotate(.045*look-.03*lift);
 ink('M31 41Q59 80 20 111T31 221L26 283',null,'#140f13',4);
 ink('M31 41Q59 80 20 111T31 221L26 283',null,'#89787e',1.2);
 // Clean handset base behind the hand.
 ink('M-22 24L2 24L8 44L-9 53L-26 42Z','#151016');
 ink('M-22 30L-7 40L5 34L3 40L-9 45L-22 37Z','#72626b',null);
 c.save();c.translate(-96,-123);
 sprite(0,'M75 135L84 116L91 112L88 102L101 95L112 97L118 115L115 128L133 146L143 145L152 160L143 175L128 178L118 170L119 156L106 153L102 166L92 170L79 162L77 148Z');
 c.restore();
 // Seamless white shirt cuff + leather jacket cuff aligned straight along the forearm axis.
 ink('M-20 40L6 34L11 49L-15 55Z','#f4ece9','#140d11',1.5);
 ink('M-24 48L9 41L16 66L-18 73Z','#141016','#09070a',1.8);
 ink('M-20 51L-3 47L1 65L-14 68Z','#5c4d56',null);
 ink('M-16 53L-6 51L-4 61',null,'#cbbcc0',1.1);
 c.restore();
 const wristX=handX+38-10*twist,wristY=handY+20;

 const length=Math.hypot(wristX-elbowX,wristY-elbowY);
 c.save();c.translate(elbowX,elbowY);c.rotate(Math.atan2(wristY-elbowY,wristX-elbowX));
 c.scale(Math.max(.4,length/65),1);
 ink('M-18 -18Q-12 -39 15 -32L67 -19L68 18L21 34Q-23 35 -18 -18Z','#141016','#09070a',1.8);
 ink('M-12 -22Q6 -35 32 -18L55 -16L22 -10L36 -3L9 -3Z','#5c4d55',null);
 ink('M-14 14L10 23L45 10L22 27Q0 33 -14 14Z','#463a42',null);
 ink('M-17 -12Q-22 16 -3 25',null,'#e9142b',2.8);
 ink('M58 -18L68 -16L68 16L58 18Q53 0 58 -18Z','#f6e7eb');
 ink('M-9 15L12 4L-1 -3L24 -1L48 6L22 7L14 16Z','#2d2531',null);
 ink('M0 -25L26 -18L42 -12M3 27L29 18L51 15',null,'#c6b9bc',1.2);
 c.restore();
 // Supporting hand in crisp cel-shaded tones matching the redesigned face.
 c.save();c.translate(handX,handY);
 ink('M39 6Q26 4 13 1L-32 0Q-47 -1 -42 7L-23 17Q-11 24 10 28L33 34L43 24Z',skinMid,'#180e11',1.6);
 ink('M-41 6Q-41 1 -34 3L-22 7L-35 0Q-36 -5 -28 -4L-8 1L15 3L37 8L29 19L12 21L-9 15Z',skinBase,null);
 ink('M-28 4L-10 11M-16 3L4 11M-8 14L15 20',null,skinDeep,1.2);
 ink('M-33 8Q-15 19 5 22L20 20L30 15L24 25L10 28L-10 22Z',skinShadow,null);
 ink('M-38 5L-21 10M-21 6L-13 8M2 11L9 12',null,skinLit,1.5);
 c.restore();
 // Pinhole projection. The base and open display share a rigid hinge.
 const a=turn*Math.PI,cos=Math.cos(a),sin=Math.sin(a);
 const size=1+.145*offer,eye=.13+.052*offer;
 const baseY=handY-4-(49+27*twist)*size*eye;
 function point(x,z,h=0){
  const depth=(z*cos-x*sin)*size;
  const perspective=830/(830-depth);
  return [handX+(x*cos+z*sin)*size*perspective,baseY+(depth*eye-h*size)*perspective];
 }
 function polygon(points,fill,edge,line){
  const p=new Path2D();p.moveTo(...points[0]);for(const q of points.slice(1))p.lineTo(...q);p.closePath();path(p,fill,edge,line);
 }
 function deck(x,z,w,d,fill,edge=null,h=0){
  polygon([point(x,z,h),point(x+w,z,h),point(x+w,z+d,h),point(x,z+d,h)],fill,edge,.7);
 }
 const silver=c.createLinearGradient(handX-100,0,handX+100,0);
 silver.addColorStop(0,'#858087');silver.addColorStop(.38,'#eee9e5');silver.addColorStop(1,'#918990');
 function base(){
  deck(-77,-48,154,96,'#4b464e','#120e13',-5);
  for(const z of [-48,48])polygon([point(-77,z),point(77,z),point(77,z,-5),point(-77,z,-5)],silver,'#161219',1);
  polygon([point(-77,-48),point(-77,48),point(-77,48,-5),point(-77,-48,-5)],silver,'#171115',1);
  deck(-77,-48,154,96,silver,'#18141a');
  for(let j=0;j<5;j++)for(let i=0;i<14;i++)deck(-69+i*10,-7+j*9,9,7.5,'#201c23');
  deck(-24,-43,48,28,'#b4acaf','#777077');
 }
 function display(){
  const lid=(x,h,d=0)=>point(x,46+h*.115+d,h);
  const panel=(x,y,fill,edge,width=1)=>polygon([lid(-x,y),lid(x,y),lid(x,95),lid(-x,95)],fill,edge,width);
  const finish=c.createLinearGradient(handX-65,handY-112,handX+60,handY);
  finish.addColorStop(0,'#a39b9e');finish.addColorStop(.45,'#756d73');finish.addColorStop(1,'#554d55');
  panel(77,0,cos>0?finish:'#211e25','#e3d9d6',1.7);
  polygon([lid(-77,0),lid(-77,95),lid(-77,95,3),lid(-77,0,3)],'#87828b','#1b1418',1);
  if(cos<0){
   const glow=c.createLinearGradient(handX-78,handY-128,handX+75,handY);
   glow.addColorStop(0,'#3c3540');glow.addColorStop(.38,'#0a080b');glow.addColorStop(1,'#030304');
   polygon([lid(-73,4),lid(73,4),lid(73,91),lid(-73,91)],glow,null);
  }
 }
 if(cos>0){base();display()}else{display();base()}
 c.save();c.translate(handX,handY);
 ink('M31 14Q21 13 15 6Q12 0 17 -1Q24 0 36 7L39 14',skinLit,'#261414',1.25);
 c.restore();
}

let drawFrame=0;
function renderCast(t,breath=0){
 if(!rigReady)return;
 actors.forEach((_,i)=>drawPerson(i,t,breath));
}
function idleCast(){
 cancelAnimationFrame(drawFrame);
 if(!rigReady||scenes[0].hidden||!movie.hidden)return;
 renderCast(0);
}
Promise.all(atlas.map(img=>img.decode())).then(()=>{
 rigReady=true;
 renderCast(0);
 actors.forEach(actor=>actor.classList.add('rigged'));
 idleCast();
}).catch(()=>{});
async function dive(back){
 const home=scenes[0],services=scenes[1],content=byId('pMake');
 home.hidden=services.hidden=false;
 home.inert=services.inert=true;
 services.scrollTop=0;
 movie.hidden=false;
 idleCast();
 home.classList.add('presenting');
 const cast=home.querySelector('.cast');
 const stage=cast.getBoundingClientRect(),lid=byId('lidAnchor').getBoundingClientRect();
 const film=services.querySelector('.film').getBoundingClientRect();
 const x=lid.left+lid.width/2,y=lid.top+lid.height/2;
 cast.style.transformOrigin=(x-stage.left)+'px '+(y-stage.top)+'px';
 const dx=film.left+film.width*.5-x,dy=film.top+film.height*.51-y;
 const zoom=film.width*.653/lid.width;
 const duration=2200,tracks=[];
 function track(el,frames){
  tracks.push(el.animate(frames,{duration,direction:back?'reverse':'normal',fill:'both'}));
 }
 const paint=()=>{
  const progress=Math.min(1,(tracks[0]?.currentTime||0)/duration);
  renderCast(back?1-progress:progress);
  drawFrame=requestAnimationFrame(paint);
 };
 paint();
 // Open up the composition for the turn, then follow the presenter's hand.
 for(const i of [0,2]){
  const sign=i===0?-1:1;
  track(actors[i],[{transform:'none',easing:'ease-in-out'},
   {offset:.34,transform:'translateX('+sign*12+'%) rotate('+sign*2+'deg)',easing:'ease-in-out'},
   {offset:.72,transform:'translateX('+sign*18+'%)'},{transform:'translateX('+sign*18+'%)'}]);
 }
 const view=(n,k)=>'translate('+dx*n+'px,'+dy*n+'px) scale('+k+')';
 track(cast,[{transform:view(0,1),easing:'ease-in-out'},
  {offset:.45,transform:view(.17,1.08),easing:'ease-out'},
  {offset:.57,transform:view(.28,1.16),easing:'cubic-bezier(.55,.05,.18,1)'},
  {offset:.88,transform:view(1,zoom)},{transform:view(1,zoom)}]);
 track(byId('desk'),[{opacity:1,transform:'none'},{opacity:1,transform:'none',offset:.60},{opacity:0,transform:'translateY(52%)',offset:.75},{opacity:0,transform:'translateY(52%)'}]);
 for(const [selector,to] of [['#badge','translateY(-65%)'],['#wm','translateY(-22%)'],['.hint','translateY(16px)'],['#pitch','translateX(-30px)']]){
  track(home.querySelector(selector),[{opacity:1,transform:'none'},{opacity:1,transform:'none',offset:.08,easing:'ease-in-out'},{opacity:0,transform:to,offset:.46},{opacity:0,transform:to}]);
 }
 track(home,[{opacity:1},{opacity:1,offset:.80},{opacity:0,offset:.91},{opacity:0}]);
 track(services,[{opacity:0},{opacity:0,offset:.79},{opacity:1,offset:.91},{opacity:1}]);
 track(content,[{opacity:0},{opacity:0,offset:.89,transform:'scale(.97)'},{opacity:1,transform:'none'}]);
 try{await Promise.race([Promise.all(tracks.map(a=>a.finished.catch(()=>{}))),wait(duration+500)])}
 finally{
  cancelAnimationFrame(drawFrame);renderCast(0);home.hidden=!back;services.hidden=back;movie.hidden=true;
  tracks.forEach(a=>a.cancel());home.classList.remove('presenting');
 }
}

const fade=el=>tween(el,[{opacity:1},{opacity:0}],300);
const enterOpacity=el=>tween(el,[{opacity:0},{opacity:1}],420);
function entrance(n,fromFilm=false,channelOnly=false){
 const jobs=[];
 if(n===0){
  jobs.push(enter(byId('wm'),'translateY(30%)',650),enter(byId('pitch'),'translateY(18px)',600,160),
   tween(byId('badge'),[{transform:'translateY(-100%) rotate(-8deg)',opacity:0},{transform:'translateY(3%) rotate(4deg)',opacity:1,offset:.72},{transform:'none'}],950,130));
  document.querySelectorAll('.actor').forEach((person,i)=>jobs.push(enter(person,'translateY(14%)',710,i*95)));
 }
 if(isWork(n)){
  jobs.push(enter(byId('ticket'),'translateY(-90%) rotate(-9deg)',480),
   enter(byId('desc'),'translateY(20px)',350,80));
  if(!channelOnly)jobs.push(tween(document.querySelector('.set'),[
   {opacity:0,transform:'translateY(25%) scale(.7)'},{opacity:1,transform:'scale(1.035)',offset:.7},{transform:'none'}],620));
 }
 if(n>=PROCESS)jobs.push(enter(scenes[n].querySelector('h2'),'translateY(22px)',470));
 if(n===GALLERY)document.querySelectorAll('.panel').forEach((el,i)=>jobs.push(enter(el,'translateY(40px)',560,i*70)));
 scenes[n].querySelectorAll('article').forEach((el,i)=>jobs.push(enter(el,n===1?'translateX(-22px)':'translateY(26px)',460,100+i*90)));
 return Promise.all(jobs);
}
let current=0,busy=false,pending=null;
function writeAddress(){
 const slug=slugs[current];
 document.title=current?(isWork(current)?projects[current-WORK][0]:document.querySelector('nav [aria-current]').textContent)+' | Synergy':homeTitle;
 if(sceneFrom(location.hash)!==current)history.pushState(null,'','#/'+slug);
}
window.addEventListener('popstate',()=>{
 go(sceneFrom(location.hash),true);
});
function mark(){
 document.querySelectorAll('nav a').forEach(b=>{
  if(+b.dataset.go===(isWork(current)?GALLERY:current))b.setAttribute('aria-current','page');
  else b.removeAttribute('aria-current');
 });
 byId('status').textContent=document.querySelector('nav [aria-current]').textContent+
 (scenes[current]===byId('work')?' '+projects[current-WORK][0]+(isClient(current-WORK)?'':' Demo'):'');
}
async function go(n,direct=false){
 if(n<0||n>CONTACT)return;
 if(isWork(n))loadDemo(demos[n-WORK]);
 if(busy){pending=n;return}
 if(current===n)return;
 busy=true;
 const old=scenes[current],next=scenes[n],same=old===next;
 const film=current+n===1&&!reduced.matches;
 silence();
 old.inert=true;
 main.style.setProperty('--px','0px');main.style.setProperty('--py','0px');
 try{
  await Promise.all(old.getAnimations({subtree:true}).filter(a=>a instanceof Animation && a.effect.getTiming().iterations===1 && a.constructor.name!=="CSSTransition").map(a=>{a.finish();return a.finished}));
  if(same){
   const dir=(n-current+projects.length)%projects.length===1?1:-1;
   await changeChannel(n-WORK,dir);
   return;
  }
  if(film){
   await Promise.race([ready,wait(300)]);
   await dive(n===0);return;
  }else if(!same)await fade(old);
  if(!same){old.hidden=true;demos.forEach(stopClip)}
  if(next===byId('work')){
   channel(n-WORK);
   document.querySelector('#tv circle + path').style.transform='rotate('+((n-WORK)*65)+'deg)';
  }
  if(n===CONTACT){byId('details').hidden=true;byId('phone').hidden=false}
  next.hidden=false;
  next.scrollTop=main.scrollTop=0;
  current=n;mark();
  entrance(n);
  await enterOpacity(next);
 }finally{
  movie.hidden=true;old.hidden=!same;next.hidden=false;next.inert=false;
  current=n;busy=false;mark();
  idleCast();if(n===CONTACT)ring();
  const target=pending;pending=null;
  if(target===null||target===current)writeAddress();
  else go(target,true);
 }
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();go(+b.dataset.go,true);
});
byId('prev').onclick=()=>go(current===WORK?WORK_END:current-1);
byId('next').onclick=byId('screen').onclick=()=>go(current===WORK_END?WORK:current+1);
function canScroll(dir){
 return [main,scenes[current]].some(el=>{
  if(!['auto','scroll'].includes(getComputedStyle(el).overflowY))return false;
  return dir>0?el.scrollHeight-el.clientHeight-el.scrollTop>2:el.scrollTop>2;
 });
}
// Scrolling walks through the scenes. Projects are opened from the gallery, so the walk passes them by.
function neighbour(d){
 if(current===GALLERY&&d>0)return PROCESS;
 if(current===PROCESS&&d<0)return GALLERY;
 if(isWork(current)&&current+d>WORK_END)return PROCESS;
 if(isWork(current)&&current+d<WORK)return GALLERY;
 return current+d;
}
let last=-Infinity,total=0,size=0,free=0,inside=false;
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
 const box=e.target.closest?.('textarea');
 if(box&&box.scrollHeight>box.clientHeight)return;
 const now=performance.now(),d=Math.sign(e.deltaY),amount=Math.abs(e.deltaY)*(e.deltaMode?30:1);
 const fresh=now-last>160||amount>size*1.6||d!==Math.sign(total||d);
 last=now;size=amount;
 if(busy){e.preventDefault();total=0;free=now+450;return}
 if(canScroll(d)){inside=true;total=0;return}
 e.preventDefault();
 // Reaching the end of a long page does not throw you into the next one.
 if(inside){inside=false;free=now+450}
 // Leftover glide after a change is ignored, but a new push or steady scrolling moves on.
 if(now<free&&!fresh)return;
 if(now<free-100||(!fresh&&amount<4))return;
 if(fresh)total=0;
 total+=d*amount;
 if(Math.abs(total)>=30){total=0;go(neighbour(d))}
},{passive:false});
let touch;
main.addEventListener('touchstart',e=>{
 const p=e.touches[0];
 touch=e.touches.length!==1||e.target.closest('input,select,textarea')?null:{x:p.clientX,y:p.clientY,row:!!e.target.closest('.panels'),up:canScroll(-1),down:canScroll(1)};
},{passive:true});
main.addEventListener('touchend',e=>{
 if(!touch)return;
 const p=e.changedTouches[0],x=touch.x-p.clientX,y=touch.y-p.clientY;
 const vertical=Math.abs(y)>Math.abs(x),delta=vertical?y:x;
 if(Math.abs(delta)>44&&(vertical?!(delta>0?touch.down:touch.up):!touch.row))go(neighbour(Math.sign(delta)));
 touch=null;
});
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,select,textarea'))return;
 const d={ArrowDown:1,ArrowRight:1,PageDown:1,ArrowUp:-1,ArrowLeft:-1,PageUp:-1}[e.key];
 if(!d)return;
 e.preventDefault();
 if(!/Left|Right/.test(e.key)&&canScroll(d))scenes[current].scrollBy({top:d*(e.key.startsWith('Page')?main.clientHeight*.85:90),behavior:e.repeat||reduced.matches?'auto':'smooth'});
 else if(!e.repeat)go(neighbour(d));
});
// Open on the scene named in the address, or on the home scene.
const first=sceneFrom(location.hash);
if(first){
 scenes[0].hidden=true;current=first;
 if(isWork(first))channel(first-WORK);
 scenes[first].hidden=false;
}
mark();writeAddress();
entrance(first);idleCast();
