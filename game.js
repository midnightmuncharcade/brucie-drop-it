(()=>{
'use strict';
const $=id=>document.getElementById(id);
const canvas=$('room'),ctx=canvas.getContext('2d'),hold=$('sneak'),start=$('start'),cue=$('cue'),card=$('card'),heading=$('cardTitle');
const START=42,TABLE=187,GOAL=5,LIMIT=40;
const colors=[['#b64058','#7e283d','#ffda89'],['#559672','#2c5e55','#f6cf76'],['#4f779d','#31516a','#ffbc85'],['#8b6099','#624170','#f3bd77'],['#d2954f','#956030','#f3e1b9']];
let s=fresh('ready'),down=false,last=0,lastHud='';
function fresh(mode){return {mode,x:START,gifts:0,lives:3,carry:false,elapsed:0,left:LIMIT,flop:false,reset:false,lock:0,bark:0,hide:0,moving:false,paint:0}}
function begin(){s=fresh('play');setDown(false);hold.focus({preventScroll:true});hud()}
function setDown(v){down=v&&s.mode==='play';hold.classList.toggle('active',down)}
function look(){
 const wrap=Math.max(1.18,2.35-s.gifts*.29-(3-s.lives)*.06),warn=.42-s.gifts*.045,watch=.88+s.gifts*.04;
 const t=s.elapsed%(wrap+warn+watch);
 return t<wrap?'wrap':t<wrap+warn?'warn':'look';
}
function tick(dt,real=dt){
 s.paint+=dt;
 if(s.mode!=='play')return;
 s.moving=false;
 s.left=Math.max(0,s.left-real);
 if(s.left===0){s.mode='time';s.flop=false;setDown(false);return}
 s.bark=Math.max(0,s.bark-dt);s.hide=Math.max(0,s.hide-dt);
 if(s.lock>0){s.lock=Math.max(0,s.lock-dt);if(s.lock===0&&s.reset){s.x=START;s.carry=false;s.reset=false;s.flop=false}return}
 s.elapsed+=dt;
 const watching=look()==='look';
 s.flop=watching&&!s.carry&&s.x>START+5&&s.x<TABLE;
 if(!down)return;
 if(watching){
  s.lives--;s.bark=1.08;s.lock=1.08;s.elapsed=0;s.reset=true;setDown(false);
  if(s.lives<=0)s.mode='lose';
  return;
 }
 s.moving=true;s.x+=(s.carry?-1:1)*(s.carry?84:92)*dt;
 if(s.x>=TABLE){s.x=TABLE;s.carry=true}
 if(s.x<=START&&s.carry){
  s.x=START;s.carry=false;s.gifts++;s.hide=.78;
  if(s.gifts===GOAL){s.mode='win';s.moving=false;setDown(false)}
  else {s.elapsed=0;s.lock=.32}
 }
}
function hud(){
 const phase=s.mode==='ready'?'ready':s.mode==='win'?'win':s.mode==='lose'?'lose':s.mode==='time'?'time':s.bark>0?'caught':look();
 const labels={ready:'WAITING TO START',wrap:'WRAPPING: GO!',warn:'HE’S TURNING…',look:'LOOKING: LET GO!',caught:'BUSTED!',win:'HEIST COMPLETE!',lose:'NOEL HAIM CAUGHT YOU!',time:'TIME’S UP!'};
 const seconds=Math.ceil(s.left);
 const state=[phase,s.gifts,s.lives,seconds].join(':');
 if(state===lastHud)return;
 lastHud=state;if(cue.textContent!==labels[phase])cue.textContent=labels[phase];cue.dataset.phase=phase==='caught'?'look':phase;
 $('timer').textContent=seconds+'s';$('timer').dataset.urgent=seconds<=10?'yes':'no';
 $('gifts').textContent='Gifts: '+s.gifts+' / '+GOAL;$('lives').textContent='Chances: '+s.lives;
 hold.disabled=s.mode!=='play';card.hidden=s.mode==='play';
 if(!card.hidden){heading.textContent=s.mode==='ready'?'Five gifts. Forty seconds.':s.mode==='win'?'Five gifts! Brucie saw nothing.':s.mode==='time'?'Time’s up. Brucie pleads innocent.':'“I found it like this.”';start.textContent=s.mode==='ready'?'Start heist':'Play again'}
}
const f=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
function p(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function t(msg,x,y,c='#f9efdc',size=9){ctx.fillStyle=c;ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.fillText(msg,x,y)}
function gift(x,y,k,w=11,h=9){
 const [a,b,c]=colors[k%colors.length];
 f(x-1,y-1,w+2,h+2,'#342536');f(x,y,w,h,a);f(x,y+h-2,w,2,b);f(x+Math.floor(w/2)-1,y,2,h,c);f(x,y+2,w,1,c);f(x+w/2-4,y-3,3,2,c);f(x+w/2+1,y-3,3,2,c)
}
function background(){
 f(0,0,256,152,'#4d3541');
 for(let x=0;x<256;x+=16){f(x,0,5,103,'#503946');f(x+1,3,1,95,'#543b48')}
 f(0,103,256,7,'#342634');f(0,110,256,42,'#634842');f(0,110,256,2,'#a27458');
 for(let y=121;y<152;y+=10){f(0,y,256,1,'#523b3b');for(let x=(y%4)*7;x<256;x+=32)f(x,y,1,8,'#725348')}
 f(80,16,66,67,'#2c2334');f(84,20,58,59,'#273649');f(86,24,54,51,'#374c63');
 p([[86,67],[112,61],[137,66],[139,76],[86,76]],'#778697');
 for(let i=0;i<19;i++){let x=87+(i*17)%49,y=25+((i*11+Math.floor(s.paint*(2+i%3)))%49);f(x,y,i%4===0?2:1,1,i%4===0?'#e2dbd0':'#a3afba')}
 f(110,21,3,58,'#775344');f(84,48,57,3,'#775344');f(79,78,69,5,'#92684f');
 p([[145,29],[160,38],[176,41],[191,39],[207,32],[222,23],[234,27],[218,36],[204,43],[187,47],[166,46],[150,38]],'#284a3c');
 for(const [x,y,c] of [[150,35,'#dc6380'],[163,42,'#f8d487'],[176,44,'#e3a867'],[190,43,'#d66672'],[204,38,'#f0ca7b'],[218,31,'#c86881'],[232,26,'#f8d58d']])f(x,y,3,3,c);
 f(30,97,8,17,'#7d4e37');
 for(let i=0;i<3;i++){let y=42+i*17,w=16+i*7;p([[34,y],[34-w,y+29],[34+w,y+29]],i%2?'#2c6553':'#347460');p([[34,y+4],[34,y+26],[34+w-4,y+26]],'#265749')}
 f(32,35,4,9,'#f7ce7d');f(29,38,10,3,'#f7ce7d');
 for(const [x,y,c] of [[26,62,'#dc7191'],[43,69,'#e7bd65'],[23,82,'#e7bd65'],[40,85,'#d45970'],[48,97,'#f8cb76'],[18,97,'#c77d9a'],[30,92,'#f8cb76']])f(x,y,3,3,c);
 p([[9,126],[70,126],[77,146],[4,146]],'#3d2d35');p([[12,127],[69,127],[73,143],[8,143]],'#aa5161');f(13,130,57,1,'#e1a48a');f(12,141,59,1,'#e1a48a');
 for(let x=13;x<71;x+=6){f(x,144,3,2,'#dfaa89');f(x,136,2,2,'#e1a48a')}
 // Parcel corner lifts briefly as a gift slides beneath the rug.
 if(s.hide>0){f(17,127,42,3,'#763642');gift(20+Math.floor(s.hide*20),119,Math.max(0,s.gifts-1),9,7);f(16,130,45,3,'#bf6c72')}
 f(190,89,29,10,'#ad7452');f(188,90,32,4,'#c38d60');f(194,98,4,27,'#4d3736');f(212,97,4,28,'#4d3736');f(195,98,1,24,'#986447');f(213,98,1,25,'#986447');
 f(198,88,17,2,'#dab6a0');f(199,90,14,2,'#b77a86');
 for(let i=s.gifts+(s.carry?1:0);i<GOAL;i++)gift(164+(i%3)*12,120-Math.floor(i/3)*11,i,10,8)
}
function haim(){
 const phase=look(),watch=s.bark>0||(s.mode==='play'&&phase==='look'),warn=s.mode==='play'&&phase==='warn'&&s.bark<=0;
 const x=232,y=47,turn=watch?-1:warn?0:1;
 const edge='#30232e',hair='#352b2c',curl='#584033',dark='#48332c',
       skin='#ce9a76',light='#edb58e',shade='#ab775d';
 // Long silhouette: tall boots, narrow hips and an upright torso.
 f(x-12,133,25,2,'#4c3637');
 p([[x-10,93],[x+10,93],[x+11,131],[x+5,132],[x+1,109],[x-1,109],[x-4,132],[x-11,132]],edge);
 p([[x-9,95],[x+9,95],[x+9,126],[x+5,126],[x+2,108],[x-3,108],[x-7,126],[x-10,126]],'#454a58');
 f(x-7,102,3,19,'#555967');f(x+6,103,2,19,'#363643');
 f(x-11,126,7,6,'#624137');f(x+5,126,6,6,'#624137');
 f(x-14,131,11,3,'#493032');f(x+4,131,10,3,'#493032');
 f(x-12,131,8,1,'#945d4b');f(x+6,131,7,1,'#945d4b');
 p([[x-6,67],[x+6,67],[x+15,72],[x+17,92],[x+11,93],[x+11,101],[x-11,101],[x-11,94],[x-16,92],[x-15,72]],edge);
 p([[x-7,69],[x+7,69],[x+14,73],[x+12,88],[x+10,89],[x+10,99],[x-10,99],[x-10,89],[x-13,88],[x-14,73]],'#9c394a');
 f(x-11,74,3,17,'#ba4f5f');f(x+7,75,3,22,'#792f40');
 f(x-5,67,10,4,shade);f(x-3,68,6,3,skin);f(x-5,71,10,1,'#652e3e');
 f(x-10,94,20,2,'#e8b8a0');f(x-10,96,20,1,'#682b3c');
 for(let i=-8;i<=8;i+=4){f(x+i,82,3,1,'#e8b790');f(x+i+1,81,1,3,'#e8b790')}
 if(watch||warn){
  f(x-16,77,5,18,'#a74154');f(x-16,94,4,5,skin);f(x+12,77,5,18,'#7f3343');f(x+13,94,4,5,shade);
 }else{
  p([[x-14,73],[x-18,79],[x-20,85],[x-25,86],[x-25,90],[x-15,90],[x-10,82]],'#bb5663');
  f(x-29+Math.round(Math.sin(s.paint*5)*2),86,6,4,light);f(x+12,78,4,15,'#792f40');f(x+12,92,4,5,skin);
 }
 ctx.save();ctx.translate(x,y);
 // Patches along the brim leave an asymmetric wavy hairline visible.
 p([[-12,-11],[-9,-13],[-7,-16],[1,-16],[5,-14],[10,-13],[12,-10],[13,-7],[15,-5],[14,1],[15,5],[12,9],[13,13],[9,16],[-9,16],[-13,11],[-12,8],[-15,5],[-14,0],[-15,-4]],hair);
 p([[-13,-6],[-10,-10],[-6,-12],[0,-13],[5,-10],[-2,-9],[-6,-6],[-8,1],[-12,3]],curl);
 f(-12,-1,2,3,dark);f(-13,4,3,2,curl);f(-11,8,2,2,curl);
 f(10,-7,2,5,curl);f(12,-2,2,3,dark);f(12,4,2,2,curl);f(10,10,2,4,curl);
 // A high forehead, heavier brows and a salt-and-pepper chin, not a profile gag.
 p([[-9,-6],[-6,-10],[0,-11],[5,-10],[9,-7],[10,-2],[10,8],[9,14],[5,19],[1,21],[-4,20],[-9,16],[-11,10],[-10,2]],skin);
 p([[-8,-5],[-4,-9],[3,-9],[7,-6],[6,-2],[0,-1],[-2,3],[-5,5],[-9,4]],light);
 f(-12,5,3,6,shade);f(9,5,3,6,shade);f(-11,6,1,3,light);f(10,6,1,3,light);
 p([[7,-7],[10,-4],[10,10],[7,12],[6,8],[8,5],[7,2]],shade);
 // Loose brown curls peek out just below the Santa hat.
 p([[-10,-10],[-3,-10],[-3,-8],[-4,-7],[-5,-5],[-7,-5],[-8,-7],[-10,-7]],hair);
 p([[-5,-10],[3,-10],[4,-8],[2,-7],[1,-5],[-1,-5],[-1,-7],[-3,-7],[-4,-8]],hair);
 p([[3,-10],[10,-10],[10,-6],[8,-4],[7,-4],[7,-7],[5,-7],[4,-8]],hair);
 f(-8,-9,3,1,curl);f(-7,-8,1,2,curl);f(-2,-9,3,1,curl);f(0,-8,2,1,curl);f(6,-9,2,1,curl);f(8,-8,1,2,curl);
 f(-2,-2,1,4,'#aa785e');f(0,-3,1,4,'#b37e61');f(2,-1,1,2,shade);
 p([[-9,2],[-7,0],[-3,0],[-1,1],[-1,3],[-5,2],[-9,3]],hair);
 p([[1,1],[4,0],[8,0],[9,2],[9,3],[6,2],[1,3]],hair);
 f(-8,4,5,2,'#e7c6aa');f(3,4,5,2,'#e7c6aa');
 f(-6+turn,4,2,2,'#3c302c');f(5+turn,4,2,2,'#3c302c');
 f(-8,6,4,1,'#b77f63');f(4,6,4,1,'#b77f63');
 f(turn,4,2,6,light);f(turn-2,9,5,2,shade);f(turn-1,9,3,1,'#e4ac86');f(turn-2,10,1,1,'#784d43');f(turn+2,10,1,1,'#784d43');
 p([[-10,9],[-8,10],[-6,13],[-3,13],[0,15],[4,13],[6,13],[9,9],[10,12],[8,18],[4,21],[-1,22],[-5,21],[-9,17]],'#514846');
 p([[-8,14],[-6,15],[-3,17],[0,17],[4,16],[7,14],[8,16],[5,19],[2,21],[-3,21],[-7,18]],'#79726d');
 for(const [i,h] of [[-7,16],[-5,17],[-3,18],[-1,18],[1,18],[3,17],[5,16],[7,15]])f(i,h,1,2,i%4===1?'#a9a39a':'#8d8782');
 p([[-7,13],[-5,11],[-2,11],[0,12],[2,11],[5,11],[7,13],[6,14],[3,13],[1,13],[0,14],[-2,13],[-6,14]],'#3b2d2b');
 f(-3,14,6,1,'#8e5d55');f(-2,15,4,1,'#ca8e7a');
 // Soft Santa hat: no cowboy crown or side brim.
 p([[-12,-12],[-11,-21],[-8,-29],[-4,-33],[2,-35],[8,-34],[14,-31],[18,-26],[19,-21],[15,-18],[12,-22],[10,-24],[10,-14],[12,-12],[11,-10],[-12,-10]],'#35242e');
 p([[-11,-14],[-10,-21],[-7,-28],[-3,-32],[2,-34],[8,-33],[13,-30],[17,-25],[18,-22],[15,-21],[12,-25],[9,-26],[9,-15]],'#bc3146');
 p([[-9,-15],[-7,-25],[-4,-30],[0,-32],[5,-33],[3,-30],[-2,-27],[-3,-23],[-3,-16]],'#e35257');
 p([[9,-15],[3,-15],[4,-25],[7,-29],[12,-29],[16,-25],[18,-21],[15,-21],[11,-26],[9,-25]],'#881d36');
 f(-12,-16,24,4,'#fcebd4');f(-11,-12,22,2,'#d9c7bd');f(-10,-16,14,1,'#fff8ea');f(8,-15,3,2,'#e4d1c4');
 f(15,-22,5,6,'#382934');f(14,-21,7,4,'#382934');f(16,-22,4,5,'#f4dfcf');f(15,-21,6,3,'#f4dfcf');f(17,-22,2,3,'#fff8eb');
 ctx.restore();
 if(s.bark>0)t('BRUCIE, DROP IT!',182,70,'#ffe0a8',8);
 else if(warn)t('…?',210,42,'#ffe5a5',10);
}
function brucie(){
 const x=Math.round(s.x),y=119,m=s.moving,sz=s.carry?-1:1;
 const shadow='#b6aaa9',cream='#e6ded8',white='#fff9ee',light='#fffefa';
 if(s.flop){
  // Empty-mouthed Brucie flops belly-up and sticks all four paws in the air.
  f(x-17,y+10,36,3,'#49383c');
  f(x-12,y+4,24,8,cream);f(x-10,y+3,19,6,white);f(x-4,y+5,12,4,'#f2d4c4');
  const wiggle=Math.floor(s.paint*9)%2;
  for(const [i,off] of [-10,-5,2,7].entries()){const h=6+(i%2===wiggle?2:0);f(x+off,y+5-h,3,h,white);f(x+off-1,y+4-h,4,2,light);f(x+off,y+4-h,2,1,'#cfa7a6')}
  f(x-17,y+1,5,6,cream);f(x-19,y,5,4,light);
  f(x+8,y+6,3,5,'#d04c63');f(x+11,y+4,8,7,white);f(x+12,y+3,5,3,light);
  f(x+11,y+8,4,4,shadow);f(x+16,y+6,2,1,'#292732');f(x+19,y+8,2,2,'#322833');f(x+17,y+10,2,1,'#d78c99');
  t('I live here.',Math.min(222,Math.max(33,x)),y-13,'#ffe6b5',8);
  return;
 }
 ctx.save();ctx.translate(x,y);ctx.scale(sz,1);
 if(m){const wag=Math.floor(Math.sin(s.paint*19)*2);
  p([[-8,4],[-14,1+wag],[-17,-4+wag],[-13,-5+wag],[-9,1+wag],[-6,1]],cream);f(-18,-6+wag,5,4,light);
  const leg=Math.floor(s.paint*13)%2;f(-10-leg,6,4,5+leg,shadow);f(3+leg,5,4,7-leg,white);
 }else{p([[-7,5],[-13,3],[-17,5],[-16,8],[-6,7]],cream);f(-14,4,6,3,light);f(-9,3,9,9,shadow);f(-7,2,8,8,white);f(2,5,4,7,white);f(0,11,8,2,cream)}
 f(-10,m?0:-1,17,7,cream);f(-9,m?-1:-2,13,5,white);f(2,-4,6,10,white);f(2,3,8,2,'#d04c63');f(6,4,2,2,'#f5c477');
 const hy=m?-7:-10;
 f(2,hy,12,8,cream);f(4,hy-2,10,7,white);f(4,hy-4,4,3,light);f(8,hy-5,4,4,light);f(12,hy-3,3,3,white);
 f(2,hy+2,4,7,shadow);f(2,hy+2,3,5,cream);f(3,hy+2,2,2,light);
 f(10,hy+1,2,2,'#292732');f(11,hy+5,7,3,white);f(17,hy+5,2,2,'#322833');
 if(s.carry)gift(14,hy+9,s.gifts,9,7);
 ctx.restore();
 if(s.bark>0)t('I found it like this.',65,103,'#ffe6b5',8);
}
function draw(){
 background();haim();brucie();
 if(s.mode==='play'&&s.gifts===0&&s.bark<=0){t('RUG',38,150,'#fce3ae',8);t('GIFTS',183,147,'#fce3ae',8)}
}
hold.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();hold.setPointerCapture(e.pointerId);setDown(true)});
for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])hold.addEventListener(event,()=>setDown(false));
hold.addEventListener('contextmenu',e=>e.preventDefault());start.addEventListener('click',begin);
document.addEventListener('keydown',e=>{if(e.code!=='Space'||s.mode!=='play')return;e.preventDefault();if(!e.repeat)setDown(true)});
document.addEventListener('keyup',e=>{if(e.code==='Space')setDown(false)});
window.addEventListener('blur',()=>setDown(false));
document.addEventListener('visibilitychange',()=>{last=0;setDown(false)});
function loop(now){const real=last?Math.max(0,(now-last)/1000):0,d=Math.min(.045,real);last=now;tick(d,real);hud();draw();requestAnimationFrame(loop)}
hud();draw();requestAnimationFrame(loop);
})();
