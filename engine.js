/* V13 evolution of V12.1 mechanics. Pure simulation, renderer and persistence separate. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./levels.js'):root.RicoLevels);if(typeof module==='object'&&module.exports)module.exports=api;else root.RicoEngine=api})(typeof globalThis==='object'?globalThis:this,function(data){
'use strict';const {LEVELS}=data;
const W=360,H=520,Y=493,D=454,P=44,R=4.4,TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function overlap(p,b,r=R){return p.x+r>b.x&&p.x-r<b.x+b.w&&p.y+r>b.y&&p.y-r<b.y+b.h}
function bounce(p,b,ox,oy,r=R){let a=[p.x+r-b.x,b.x+b.w-p.x+r,p.y+r-b.y,b.y+b.h-p.y+r],i=a.indexOf(Math.min(...a));if(oy+r<=b.y)i=2;else if(oy-r>=b.y+b.h)i=3;else if(ox+r<=b.x)i=0;else if(ox-r>=b.x+b.w)i=1;if(i===0){p.x=b.x-r-.1;p.vx=-Math.abs(p.vx)}if(i===1){p.x=b.x+b.w+r+.1;p.vx=Math.abs(p.vx)}if(i===2){p.y=b.y-r-.1;p.vy=-Math.abs(p.vy)}if(i===3){p.y=b.y+b.h+r+.1;p.vy=Math.abs(p.vy)}}
function mirrorHit(p,m,ox,oy){const dx=m.x2-m.x1,dy=m.y2-m.y1,mag=dx*dx+dy*dy,t=clamp(((p.x-m.x1)*dx+(p.y-m.y1)*dy)/mag,0,1),x=m.x1+t*dx,y=m.y1+t*dy;let nx=p.x-x,ny=p.y-y,d=Math.hypot(nx,ny);if(d>=R+3)return false;if(d<.001){nx=-dy;ny=dx;d=Math.hypot(nx,ny)}nx/=d;ny/=d;let dot=p.vx*nx+p.vy*ny;if(dot>=0)return false;p.vx-=2*dot*nx;p.vy-=2*dot*ny;p.x=x+nx*(R+3.2);p.y=y+ny*(R+3.2);return true}
class Game{
 constructor({level=0,score=0,random=Math.random,onEvent=()=>{},onProgress=()=>{}}={}){this.rng=random;this.onEvent=onEvent;this.onProgress=onProgress;this.lv=clamp(Math.floor(level)||0,0,999);this.checkpoint=Math.max(0,Number(score)||0);this.init()}
 emit(type,detail={}){this.onEvent(type,detail)}
 say(s){this.message=s}
 init(){this.cfg=LEVELS[this.lv];this.score=this.checkpoint;this.normalStock=this.cfg.stock;this.bonusStock=0;this.encounter=null;this.encounterUsed=false;this.lostReason=null;this.count=this.turn=0;this.waves=this.cfg.waves;this.blocks=[];this.balls=[];this.queue=[];this.effects=[];this.texts=[];this.orbs=[];this.rings=[];this.fly=[];this.enemies=[];this.boss=null;this.siege=null;this.fusion=null;this.storm=null;this.portal=null;this.bomb=null;this.mirrors=[];this.appeared=false;this.fusionUsed=false;this.stormUsed=false;this.fusionAt=.24+this.rng()*.24;this.stormAt=1.3+this.rng()*2.2;this.secretUsed=0;this.state='ready';this.clock=0;this.shotTime=0;this.aim=-Math.PI/2;this.freeze=this.push=this.boost=this.energy=0;this.rain=0;this.nextOrb=Infinity;this.rebuilds=3;this.rebuilding=0;this.invuln=0;this.shield=0;this.defenseCooldown=0;this.delay=0;this.shift=0;this.delta=1;this.id=1;this.bonusPower=null;
 this.cfg.rows.forEach((r,y)=>[...r].forEach((n,x)=>{if(n==='1')this.add(x,y,this.cfg.dense&&((x+y+this.lv)%7===0)&&this.lv>=45?(this.lv>=100?35:30):this.cfg.hpBase+(x+y)%3)}));
 const pick=(pred,fn)=>{let b=this.blocks.find(pred);if(b)fn(b)};
 const set=(type,x,y)=>{let a=[...this.blocks].filter(b=>b.type==='normal').sort((a,b)=>Math.abs(a.col-x)+Math.abs(a.row-y)-Math.abs(b.col-x)-Math.abs(b.row-y));if(a[0])a[0].type=type};
 set('fire',1,1);set('multi',2,0);set('freeze',5,1);set('gold',4,2);set('push',1,2);
 if(this.cfg.mystery)set('mystery',3,1);
 // Mark distinct one-hit supply crystals; they are visible before contact.
 set('reward5',3,2); if(this.lv>=7&&this.lv%4===3)set('reward8',5,0);
 for(let b of this.blocks){if(b.type==='reward5'||b.type==='reward8'){b.hp=b.initialHp=1;b.c=b.type==='reward5'?['#fffad0','#eeb73d','#9c6420']:['#f2fff6','#18dda3','#0a7467']}}
 if(this.cfg.armor){let selected=this.blocks.filter(b=>b.type==='normal'&&(b.col+b.row+this.lv)%5===0);if(!selected.length)selected=[this.blocks.find(b=>b.type==='normal')||this.blocks[0]];selected.forEach(b=>{b.armor=1+Math.min(2,Math.floor(this.lv/350));b.maxArmor=b.armor})}
 if(this.cfg.moving){let selected=this.blocks.filter(b=>b.type==='normal'&&(b.col+2*b.row+this.lv)%7===0).slice(0,3);if(!selected.length)selected=[this.blocks.find(b=>b.type==='normal')||this.blocks[0]];selected.forEach((b,i)=>b.moving='horizontal')}
 // Specials occupy the open lower arena, rather than covering destructible crystals.
 if(this.cfg.portal)this.portal={x:this.cfg.bomb?112:180,y:330,r:25,inner:14,state:0,flash:0};
 if(this.cfg.bomb){
 let holes=[];for(let row=0;row<this.cfg.rows.length;row++)for(let col=0;col<7;col++)if(!this.blocks.some(b=>b.row===row&&b.col===col)){
  let neighbors=this.blocks.filter(b=>Math.abs(b.col-col)+Math.abs(b.row-row)===1).length;
  if(neighbors)holes.push({row,col,neighbors,rank:row*3+neighbors+(col===3?1:0)});
 }
 holes.sort((a,b)=>b.rank-a.rank);let slot=holes[0]||{row:0,col:3};
 this.bomb={x:34.5+47*slot.col,y:38+P*slot.row,row:slot.row,col:slot.col,r:13,state:'idle',age:0};
 }
 if(this.cfg.mirror)this.mirrors=[{x:100,y:285,len:52+this.lv%14,phase:.7,shape:this.lv%2?'chevron':'line'},{x:260,y:285,len:56+this.lv%12,phase:2.5,shape:this.lv%3?'line':'chevron'}];
 this.say(this.cfg.name+' • Aim and release');this.emit('init')
 }
 get stock(){return this.normalStock+this.bonusStock}
 reward(n,ordinary=false){const before=this.stock;if(ordinary){this.normalStock=Math.min(50-(this.encounter?.stolenNormal||0),this.normalStock+n)}else{this.bonusStock=Math.min(20-(this.encounter?.stolenBonus||0),this.bonusStock+n)}return this.stock-before}
 lose(reason){if(['lost','clear','done'].includes(this.state))return;this.lostReason=reason;this.state='lost';this.delay=1.8;this.queue=[];this.balls=[];this.enemies=[];this.storm=null;this.say(reason+' • Retrying level');this.emit('lost',{reason})}
 add(col,row,hp,type='normal'){let x=16+47*col,y=20+P*row,b={id:this.id++,col,row,x,baseX:x,y,w:37,h:36,hp,initialHp:hp,type,show:false,flash:0,armor:0,maxArmor:0,locked:false,moving:null,c:this.cfg.theme.colors[(col+2*row+this.lv)%6]};this.blocks.push(b);return b}
 ball(x,y,a,options={}){return {x,y,vx:Math.cos(a)*570,vy:Math.sin(a)*570,trail:[],contact:null,portalInside:false,slow:0,pierce:0,dead:false,stall:null,escapeCount:0,idle:0,age:0,returning:null,...options}}
 addBall(x,y,a,options={}){if(this.balls.length>=100)return null;let p=this.ball(x,y,a,options);this.balls.push(p);return p}
 extra(x,y,n){for(let i=0;i<n;i++)this.addBall(x,y,TAU*i/n)}
 burst(x,y,color,n=17){for(let i=0;i<n&&this.effects.length<600;i++){let a=this.rng()*TAU,s=40+this.rng()*180;this.effects.push({kind:'dot',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,c:color,life:.4+this.rng()*.4})}}
 ring(x,y,c,r=10,life=.6){this.rings.push({x,y,c,r,life,max:life})}
 label(x,y,t){this.texts.push({x,y,t,life:1.2})}
 orb(){if(this.orbs.length>=7)return;let q=this.rng(),v=q<.42?50:q<.77?100:q<.95?250:500,ci={50:0,100:1,250:4,500:2}[v],x=23+this.rng()*314;this.orbs.push({x,ox:x,y:-18,r:v===500?15:13,v,c:this.cfg.theme.colors[ci],speed:65+this.rng()*45,phase:this.rng()*TAU})}
 collect(o){let i=this.orbs.indexOf(o);if(i<0)return;this.orbs.splice(i,1);let v=o.v*(this.boost>0?2:1);this.score+=v;this.ring(o.x,o.y,o.c[0],o.r,.65);this.fly.push({x:o.x,y:o.y,v,c:o.c[0],life:.8});this.emit('orb',{v})}
 damage(b,n=1){if(!this.blocks.includes(b)||b.locked)return false;if(b.armor>0){b.armor=Math.max(0,b.armor-1);b.flash=.12;this.emit('armor');this.burst(b.x+18,b.y+18,'#b7f2ff',8);return false}
 b.hp-=Math.min(n,b.hp);b.flash=.1;b.show=true;this.energy=Math.min(100,this.energy+3);this.emit('hit',{energy:this.energy});if(b.hp>0)return false;this.blocks.splice(this.blocks.indexOf(b),1);this.count++;if(this.cfg.rain&&this.count%5===0)this.rain=1.5;let x=b.x+18,y=b.y+18;this.burst(x,y,b.c[0]);if(b.type==='normal'){let gain=this.reward(1,true);if(gain){this.label(x,y,'+1 BALL');this.emit('bonus')}}
 let type=b.type;if(type==='reward5'||type==='reward8'){let gain=this.reward(type==='reward5'?5:8);this.ring(x,y,b.c[0],10,.8);this.label(x,y,gain?'+'+gain+' BALLS':'BONUS FULL');this.emit('bonus');}
 if(type==='mystery'){type=['multi','fire','gold','freeze','push','bomb'][Math.floor(this.rng()*6)];this.label(x,y,'MYSTERY!');this.emit('mystery')}
 if(type==='multi'){this.reward(1);this.extra(x,y,5);this.label(x,y,'+5 IN PLAY')}
 if(type==='freeze'){this.freeze=2;this.label(x,y,'FREEZE')}
 if(type==='push'){this.push++;this.label(x,y,'HOLD ROWS')}
 if(type==='gold'){this.boost=15;this.label(x,y,'ORB SCORE ×2')}
 if(type==='bomb'){this.burst(x,y,'#ff677e',35);this.ring(x,y,'#ff9b69');this.extra(x,y,8);this.emit('bomb')}
 if(type==='fire'){this.effects.push({kind:'beam',x:0,y,c:'#ffab45',life:.65});for(let q of [...this.blocks])if(q.row===b.row&&!q.locked){if(q.armor>0)this.damage(q);else this.damage(q,q.hp)}this.emit('beam')}
 return true}
 power(kind){if(!['fan','pierce','rapid','shield','pulse'].includes(kind)||this.storm)return false;this.bonusPower={kind,life:1.25};this.emit('power',{kind});this.ring(180,Y,kind==='shield'?'#9bfcff':'#f9d77e',12,.7);
 if(kind==='shield')this.shield=5;
 else if(kind==='pulse'){for(let e of this.enemies.filter(e=>e.y>Y-155)){this.burst(e.x,e.y,'#c6bbff',12)}this.enemies=this.enemies.filter(e=>e.y<=Y-155)}
 return true}
 maybePower(){if(!this.cfg.secret||this.secretUsed>=(this.lv>=500?2:1)||this.rebuilding||this.storm||this.fusion)return null;if(this.rng()>((this.siege||this.boss)? .24:.13))return null;let opts=['fan','pierce','rapid'];if(this.siege||this.boss)opts.push('shield');if(this.enemies.some(e=>e.y>Y-155))opts.push('pulse');let kind=opts[Math.floor(this.rng()*opts.length)];this.secretUsed++;this.power(kind);return kind}
 fire(a=this.aim){if(this.rebuilding||this.storm||this.state==='lost'||this.state==='clear'||this.state==='done')return false;this.aim=clamp(a,-Math.PI+.14,-.14);
 if(this.state==='flight'&&(this.siege||this.boss)&&this.enemies.length&&this.defenseCooldown<=0){this.addBall(180,Y,this.aim);this.defenseCooldown=.29;this.emit('launch',{defense:true});return true}
 if(this.state!=='ready')return false;this.state='flight';this.turn++;this.shotTime=0;if(this.cfg.encounter&&!this.encounterUsed)this.spawnEncounter();this.nextOrb=this.cfg.rain?this.clock+.8+this.rng()*.9:Infinity;let power=this.maybePower(),n=this.stock,spread=power==='fan';if(spread){for(let i=-2;i<=2;i++)this.queue.push({at:this.clock,a:clamp(this.aim+i*.18,-Math.PI+.14,-.14),pierce:0})}
 for(let i=0;i<n;i++)this.queue.push({at:this.clock+i*(power==='rapid'?.025:.065),a:this.aim,pierce:power==='pierce'&&i===0?4:0});this.queue.sort((a,b)=>a.at-b.at);this.emit('launch',{power});this.say(this.encounter?this.encounterHint():'Crystal rush!');return true}
 portalHit(p,ox,oy){let q=this.portal;if(!q||q.state===2)return false;let d=Math.hypot(p.x-q.x,p.y-q.y),prev=Math.hypot(ox-q.x,oy-q.y);
 if(d>q.r+R){p.portalInside=false;return false}
 // The chromatic ring is a gate: a trajectory aimed through the aperture can pass, whereas a peripheral trajectory hits the rim.
 if(q.state===0){const speed=Math.hypot(p.vx,p.vy)||1,miss=Math.abs((q.x-p.x)*p.vy-(q.y-p.y)*p.vx)/speed,toward=(q.x-p.x)*p.vx+(q.y-p.y)*p.vy;
 if(miss<=q.inner-R&&(toward>=0||d<=q.inner)){if(d<=q.inner-R&&!p.portalInside){q.state=1;q.flash=.55;const a=Math.atan2(p.vy,p.vx);p.portalInside=true;this.addBall(q.x,q.y,a-.31,{portalInside:true});this.addBall(q.x,q.y,a+.31,{portalInside:true});this.burst(q.x,q.y,'#c2a4ff',25);this.ring(q.x,q.y,'#bcafff');this.label(q.x,q.y,'TRIPLE PORTAL');this.emit('portal');}return true}
 if(prev>q.r+R-.2&&!p.portalInside){let nx=(p.x-q.x)/(d||1),ny=(p.y-q.y)/(d||1),dot=p.vx*nx+p.vy*ny;if(dot<0){p.vx-=2*dot*nx;p.vy-=2*dot*ny;p.x=q.x+nx*(q.r+R+.1);p.y=q.y+ny*(q.r+R+.1);this.emit('mirror')}}return true}
 if(!p.portalInside){q.state=2;this.burst(q.x,q.y,'#bda8ff',36);this.ring(q.x,q.y,'#d9c9ff');this.emit('shatter');return true}return true}
 igniteBomb(){if(!this.bomb||this.bomb.state!=='idle')return false;this.bomb.state='inflate';this.bomb.age=0;this.emit('inflate');return true}
 updateBomb(dt){let b=this.bomb;if(!b||b.state!=='inflate')return;b.age+=dt;if(b.age>=.43){b.state='spent';this.burst(b.x,b.y,'#ff7b9a',48);this.ring(b.x,b.y,'#ffbf80',15,.7);this.extra(b.x,b.y,8);this.label(b.x,b.y,'+8 IN PLAY');this.emit('bomb')}}
 startStorm(){if(this.balls.some(p=>p.returning))return false;if(this.storm||this.fusion||this.siege||this.boss||this.encounter||this.bomb?.state==='inflate'||!this.balls.length)return false;this.stormUsed=true;let side=this.rng()<.5?-1:1;this.storm={phase:'pull',age:0,side};this.queue=[];this.balls.forEach((p,i)=>{p.sx=p.x;p.sy=p.y;p.ty=28+this.rng()*395;p.dead=true;p.trail=[]});this.emit('wind');this.say('');return true}
 updateStorm(dt){let s=this.storm;s.age+=dt;let x=s.side===1?W-9:9;if(s.phase==='pull'){let k=clamp(s.age/.46,0,1),ease=1-(1-k)**3;for(let p of this.balls){p.x=p.sx+(x-p.sx)*ease;p.y=p.sy+(p.ty-p.sy)*ease}if(k>=1){s.phase='lock';s.age=0;this.emit('lock')}}else if(s.phase==='lock'){for(let p of this.balls){p.x=x;p.y=p.ty}if(s.age>=3){s.phase='fade';s.age=0;this.emit('fade')}}else{for(let p of this.balls){p.y+=dt*(85+120*s.age);p.alpha=clamp(1-s.age/1.2,0,1)}if(s.age>=1.2){this.balls=[];this.storm=null;this.end()}}}
 beginFusion(){if(this.fusionUsed||this.fusion||this.siege||this.encounter||this.boss&&this.lv<800)return false;let eligible=this.blocks.filter(b=>!b.locked&&b.type==='normal');if(eligible.length<3)eligible=this.blocks.filter(b=>!b.locked);if(eligible.length<3)return false;let center=eligible[Math.floor(this.rng()*eligible.length)];let selected=eligible.sort((a,b)=>dist(a,center)-dist(b,center)).slice(0,3);let bottom=Math.max(0,...this.blocks.map(b=>b.y+b.h));let target={x:180,y:clamp(bottom+52,172,367)};if(bottom>335)return false;
 this.fusionUsed=true;this.fusion={age:0,duration:.7,selected,target,hp:selected.reduce((s,b)=>s+b.hp+b.armor,0)+Math.min(32,12+this.cfg.tier*2)};for(let b of selected){b.locked=true;b.fx=b.x;b.fy=b.y}this.emit('fusion',{phase:'flash'});this.say('');return true}
 updateFusion(dt){let f=this.fusion;if(!f)return;let old=f.age;f.age+=dt;if(old<.13&&f.age>=.13)this.emit('fusion',{phase:'mechanical'});let k=clamp((f.age-.12)/.58,0,1),e=k*k*(3-2*k);f.selected.forEach((b,i)=>{b.x=b.fx+(f.target.x-b.w/2-b.fx)*e;b.y=b.fy+(f.target.y-b.h/2-b.fy)*e});if(f.age>=f.duration){this.blocks=this.blocks.filter(b=>!f.selected.includes(b));this.siege={x:f.target.x,y:f.target.y,w:67,h:51,hp:f.hp,max:f.hp,flash:0,attackTimer:.9,recoil:0,age:0};this.burst(f.target.x,f.target.y,'#ffbcd0',75);this.ring(f.target.x,f.target.y,'#ffb8fd',18,.8);this.fusion=null;this.emit('fusion',{phase:'complete'});this.say('DEFEND THE CANNON')}}
 spawnBoss(){this.appeared=true;let k=this.cfg.bossKind,hp=Math.min(95,18+Math.floor(this.lv/15));this.boss={x:180,y:-60,hp,max:hp,k,age:0,flash:0,split:false,attackTimer:1.35,recoil:0,active:false};this.state='arrival';this.delay=1.05;this.emit('boss');this.say('GUARDIAN ARRIVAL')}
 parts(){if(!this.boss)return[];let {x,y,age,k}=this.boss,a=Math.sin(age*3.3)*8;return [{x:x-20,y:y-20,w:40,h:38,kind:'body'},{x:x-16,y:y-38,w:32,h:22,kind:'head'},{x:x-39,y:y-10+a,w:18,h:24,kind:'arm'},{x:x+21,y:y-10-a,w:18,h:24,kind:'arm'}]}
 hitBoss(p,part){let b=this.boss;if(!b)return;let n=part.kind==='arm'?.5:Math.abs(p.x-b.x)<9?2:1;b.hp=Math.max(0,b.hp-n);b.flash=.12;let pts=[[p.x,p.y]];for(let i=1;i<6;i++)pts.push([p.x+(this.rng()-.5)*37,p.y+i*7]);this.effects.push({kind:'arc',pts,c:this.cfg.theme.colors[b.k][0],life:.24});this.emit('bossHit');if(b.k===4)p.slow=.6;if(b.k===3)p.vx+=(b.x-p.x)*2;if(b.k===5)this.burst(p.x,p.y,'#ffae42',8);if(b.hp<=0){if(this.lv>=180&&this.lv%10===8&&!b.split){b.split=true;b.hp=b.max=14+this.cfg.tier*2;b.k=(b.k+1)%6;this.label(b.x,b.y,'SECOND FORM');return}this.boss=null;this.enemies=this.enemies.filter(e=>e.source!=='boss');let gain=this.reward(3);if(this.cfg.rain){this.rain=2;for(let i=0;i<3;i++)this.orb()}this.burst(b.x,b.y,this.cfg.theme.colors[b.k][0],65);this.extra(b.x,b.y,8);this.label(b.x,b.y,gain?'GUARDIAN • +'+gain+' BALLS':'GUARDIAN DOWN');this.emit('bossDown')}}
 siegeRect(){let b=this.siege;return b?{x:b.x-b.w/2,y:b.y-b.h/2,w:b.w,h:b.h}:null}
 hitSiege(){let b=this.siege;if(!b)return;b.hp--;b.flash=.12;this.emit('siegeHit');if(b.hp<=0){this.siege=null;this.enemies=this.enemies.filter(e=>e.source!=='siege');this.reward(2);this.burst(b.x,b.y,'#ffb6ce',80);this.ring(b.x,b.y,'#ffce91',20,.8);this.extra(b.x,b.y,5);this.emit('bossDown');this.say('SIEGE DESTROYED')}}
 // Each attack interval uses exactly half its travel time, even if the prior projectile is intercepted.
 attack(source,b){let x=b.x,y=b.y+(source==='siege'?b.h/2:18),end={x:180,y:Y},speed=157+Math.min(32,this.cfg.tier*4),kind=source==='siege'?'linear':(b.k%2===0?'curve':'bank'),side=(this.rng()<.5?-1:1),way=kind==='bank'?{x:side<0?9:351,y:y+(Y-y)*.46}:null,ctrl=kind==='curve'?{x:clamp(x+side*150,12,348),y:y+(Y-y)*.5}:way;
 let length=kind==='linear'?Math.hypot(end.x-x,end.y-y):Math.hypot(ctrl.x-x,ctrl.y-y)+Math.hypot(end.x-ctrl.x,end.y-ctrl.y);if(kind==='curve')length*=.84;let duration=Math.max(.72,length/speed);this.enemies.push({source,kind,x,y,sx:x,sy:y,end,ctrl,way,age:0,duration,r:source==='siege'?7:6,dead:false});b.attackTimer=duration/2;b.recoil=.15;b.charging=false;this.emit('enemyLaunch',{source,kind});this.ring(x,y,source==='siege'?'#ff668e':'#bd9cff',5,.35)}
 enemyPoint(e,k){k=clamp(k,0,1);if(e.kind==='linear')return {x:e.sx+(180-e.sx)*k,y:e.sy+(Y-e.sy)*k};if(e.kind==='curve'){let a=1-k;return{x:a*a*e.sx+2*a*k*e.ctrl.x+k*k*180,y:a*a*e.sy+2*a*k*e.ctrl.y+k*k*Y}}let len1=Math.hypot(e.way.x-e.sx,e.way.y-e.sy),len2=Math.hypot(180-e.way.x,Y-e.way.y),split=len1/(len1+len2);if(k<split){let t=k/split;return{x:e.sx+(e.way.x-e.sx)*t,y:e.sy+(e.way.y-e.sy)*t}}let t=(k-split)/(1-split);return{x:e.way.x+(180-e.way.x)*t,y:e.way.y+(Y-e.way.y)*t*t}}
 intercept(p){for(let e of this.enemies){if(!e.dead&&Math.hypot(p.x-e.x,p.y-e.y)<R+e.r){e.dead=true;this.burst(e.x,e.y,'#ffb28a',16);this.ring(e.x,e.y,'#ffceae',4,.3);this.emit('intercept');if(!p.pierce)p.dead=true;return true}}return false}
 hitCannon(){if(this.shield>0||this.invuln>0||this.rebuilding>0){this.ring(180,Y,'#90fff5',22,.35);this.emit('shield');return}this.enemies=[];this.queue=[];this.burst(180,Y,'#ff9f72',42);this.ring(180,Y,'#ff626e',10,.5);this.emit('cannonHit');if(this.rebuilds<=0){this.lose('CANNON LOST');return}this.rebuilds--;this.rebuilding=1.05;this.invuln=2.65;this.say('');}
 encounterHint(){return {crusher:'CRUSHER • Hit the highlighted palm',vortex:'VORTEX • Aim for its core',invader:'INVADER • Stop the reinforcements',thief:'THIEF • Recover stolen balls'}[this.encounter?.kind]||'Aim again'}
 spawnEncounter(){
  if(this.encounterUsed||!this.cfg.encounter||this.boss||this.siege||this.fusion)return false;
  const kind=this.cfg.encounter,hp=Math.min(29,(kind==='crusher'?8:kind==='vortex'?7:kind==='invader'?9:7)+Math.floor(this.lv/50));
  let bottom=Math.max(0,...this.blocks.map(b=>b.y+b.h));let y=clamp(bottom+65,235,342);
  this.encounterUsed=true;this.encounter={kind,x:180,y,baseY:y,hp,max:hp,age:0,flash:0,clock:0,planted:0,stolenNormal:0,stolenBonus:0};
  this.ring(180,y,'#ffdd91',22,1);this.say(this.encounterHint());this.emit('encounter',{kind});return true
 }
 encounterRect(){let e=this.encounter;if(!e)return null;let w=e.kind==='crusher'?66:e.kind==='vortex'?26:e.kind==='invader'?66:45,h=e.kind==='crusher'?61:e.kind==='vortex'?26:e.kind==='invader'?29:42;return {x:e.x-w/2,y:e.y-h/2,w,h}}
 vortexForce(p,dt){let e=this.encounter;if(e?.kind!=='vortex'||p.returning)return;let dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);if(d<115&&d>15){let k=(1-d/115)*540*dt; p.vx+=(dx/d-.33*dy/d)*k;p.vy+=(dy/d+.33*dx/d)*k}}
 updateEncounter(dt){
  let e=this.encounter;if(!e)return;e.age+=dt;e.clock+=dt;e.flash=Math.max(0,e.flash-dt);
  if(e.kind==='crusher'){
   e.x=180+Math.sin(e.age*1.25)*23;e.y=Math.min(Y-18,e.baseY+(Y-18-e.baseY)*e.clock/8.5);
   if(e.clock>=8.5){this.burst(180,Y,'#ff815b',75);this.emit('cannonHit');this.lose('CANNON CRUSHED');}
  }else if(e.kind==='vortex'){e.x=180+Math.sin(e.age*.9)*43;e.y=e.baseY;}
  else if(e.kind==='invader'){
   e.x=180+Math.sin(e.age*1.6)*112;e.y=e.baseY+Math.sin(e.age*2)*12;
   if(e.clock>=2.6&&e.planted<4){
    e.clock=0;let col=clamp(Math.round((e.x-34.5)/47),0,6),slot=null;
    for(let row=0;row<=4&&!slot;row++)for(let j=0;j<7;j++){let c=(col+j)%7;if(!this.blocks.some(b=>b.col===c&&b.row===row)&&!(this.bomb?.state==='idle'&&this.bomb.row===row&&this.bomb.col===c)){slot={col:c,row};break}}
    if(slot){let b=this.add(slot.col,slot.row,Math.max(2,Math.floor(this.cfg.hpBase*.7)));b.flash=.5;e.planted++;this.ring(b.x+18,b.y+18,'#aaf6ff',12,.6);this.label(b.x+18,b.y+18,'INCOMING');this.emit('plant')}
   }
  }else if(e.kind==='thief'){
   e.x=180+Math.sin(e.age*2)*125;e.y=e.baseY+Math.sin(e.age*2.6)*15;
   if(e.clock>=1.55&&e.stolenNormal+e.stolenBonus<8&&this.stock>3){
    e.clock=0;let n=Math.min(2,this.stock-3,8-e.stolenNormal-e.stolenBonus),bonus=Math.min(n,this.bonusStock);this.bonusStock-=bonus;this.normalStock-=n-bonus;e.stolenBonus+=bonus;e.stolenNormal+=n-bonus;this.label(e.x,e.y,'−'+n+' BALLS');this.emit('steal');
   }
  }
 }
 hitEncounter(p){
  let e=this.encounter;if(!e)return;let dmg=e.kind==='crusher'&&Math.abs(p.x-e.x)<16?2:1;e.hp=Math.max(0,e.hp-dmg);e.flash=.12;this.ring(p.x,p.y,'#fff2c7',3,.25);this.emit('encounterHit',{kind:e.kind});
  if(e.kind==='crusher')e.clock=Math.max(0,e.clock-.45);
  if(e.hp>0)return;
  this.normalStock+=e.stolenNormal;this.bonusStock+=e.stolenBonus;let gain=this.reward(2);let recovered=e.stolenNormal+e.stolenBonus;
  this.encounter=null;this.burst(e.x,e.y,'#fff1bb',58);this.ring(e.x,e.y,'#f9ce83',18,.85);this.label(e.x,e.y,recovered?'RECOVERED +'+recovered:gain?'+'+gain+' BALLS':'VICTORY');this.emit('encounterDown',{kind:e.kind});this.say('THREAT ELIMINATED');
 }
 incoming(){let m=this.cfg.mode;if(!this.waves||m==='none'||m==='alternate'&&this.turn%2||m==='wave'&&this.turn%3===0)return;let cols=m==='cluster'?(this.turn%2?[0,1,2]:[4,5,6]):m==='broken'?(this.turn%2?[0,2,5]:[1,4,6]):this.turn%2?[0,2,4,6]:[1,3,5];for(let x of cols)if(!this.blocks.some(b=>b.row===0&&b.col===x)&&!(this.bomb?.state==='idle'&&this.bomb.row===0&&this.bomb.col===x))this.add(x,0,this.cfg.hpBase);this.waves--}
 complete(){if(this.state==='clear'||this.state==='done')return;this.state='clear';this.delay=1.2;this.balls=[];this.queue=[];this.enemies=[];this.orbs=[];this.say('LEVEL COMPLETE');this.burst(180,220,'#ffe6a0',70);this.emit('complete')}
 checkClear(){if(this.blocks.length||this.boss||this.siege||this.fusion||this.encounter)return false;if(!this.appeared&&this.cfg.boss){this.balls=[];this.queue=[];this.spawnBoss()}else this.complete();return true}
 end(){if(this.state!=='flight'||this.storm||this.fusion)return false;this.balls=[];this.queue=[];if(this.checkClear())return true;if(!this.blocks.length||this.siege||this.boss){this.state='ready';this.say(this.encounter?this.encounterHint():this.siege||this.boss?'Defend and aim again':'Aim again');return true}this.delta=this.push>0||this.freeze>0?0:1;if(this.push>0)this.push--;else if(this.freeze>0)this.freeze--;for(let b of this.blocks){b.from=b.y;b.to=20+Math.max(0,b.row+this.delta)*P}if(this.bomb?.state==='idle'){this.bomb.from=this.bomb.y;this.bomb.to=38+(this.bomb.row+this.delta)*P}this.shift=0;this.state='shift';return true}
 updateMirrors(){for(let m of this.mirrors){let t=this.clock+m.phase;m.visible=(t%6.2)<3.25;let cy=m.y+Math.sin(t*.8)*12,cx=m.x+Math.sin(t*1.8)*24,angle=Math.sin(t*1.3)*.8;m.x1=cx-Math.cos(angle)*m.len/2;m.x2=cx+Math.cos(angle)*m.len/2;m.y1=cy-Math.sin(angle)*m.len/2;m.y2=cy+Math.sin(angle)*m.len/2;let mid={x:cx-Math.sin(angle)*13,y:cy+Math.cos(angle)*13};m.segments=m.shape==='chevron'?[{x1:m.x1,y1:m.y1,x2:mid.x,y2:mid.y},{x1:mid.x,y1:mid.y,x2:m.x2,y2:m.y2}]:[m]}}
 // Every ball measures time since useful contact, not just wall ricochets.
 trackBall(p,dt,useful,tail){
  p.age+=dt;
  if(useful){p.stall=null;p.escapeCount=0;p.idle=0;return}
  if(this.fusion||this.storm)return;
  p.idle+=dt;
  const steer=tail?.85:1.65,limit=tail?1.9:3.5;
  if(p.idle>=limit||p.age>=10){p.returning={age:0,x:p.x,y:p.y};p.trail=[];p.contact=null;return}
  if(p.idle>=steer&&!p.escapeCount){
   // Correct the shallow/periodic path toward the return lane, without ending useful volleys.
   const speed=Math.hypot(p.vx,p.vy)||570,sign=p.vx>=0?1:-1;
   p.vx=sign*speed*.60;p.vy=speed*.80;p.contact=null;p.phaseThrough=null;p.escapeCount=1;
  }
 }
 returnBall(p,dt){
  let q=p.returning;q.age+=dt;const t=clamp(q.age/.42,0,1),k=t*t*(3-2*t);
  p.x=q.x+(180-q.x)*k;p.y=q.y+(Y-q.y)*k;p.alpha=1-t*.85;
  if(t>=1)p.dead=true;
 }
 moveBalls(dt){const tail=this.balls.filter(p=>!p.dead&&!p.returning).length<=3&&this.queue.length===0;for(let p of [...this.balls]){if(p.dead)continue;if(p.returning){this.returnBall(p,dt);continue}let useful=false;p.slow=Math.max(0,p.slow-dt);let speed=(570+this.energy*3.2)*(p.slow>0?.6:1),m=Math.hypot(p.vx,p.vy)||1;p.vx*=speed/m;p.vy*=speed/m;this.vortexForce(p,dt);let steps=Math.max(1,Math.ceil(speed*dt/2));for(let i=0;i<steps;i++){let ox=p.x,oy=p.y;p.x+=p.vx*dt/steps;p.y+=p.vy*dt/steps;if(p.x<10){p.x=10;p.vx=Math.abs(p.vx)}if(p.x>350){p.x=350;p.vx=-Math.abs(p.vx)}if(p.y<10){p.y=10;p.vy=Math.abs(p.vy)}
 if(this.intercept(p)){useful=true;if(p.dead)break;}
 for(let o of [...this.orbs])if(dist(p,o)<R+o.r){this.collect(o);useful=true;}
 if(this.bomb&&this.bomb.state==='idle'&&dist(p,this.bomb)<R+this.bomb.r){if(this.igniteBomb())useful=true;}
 let portalState=this.portal?.state;this.portalHit(p,ox,oy);if(this.portal?.state!==portalState)useful=true;
 for(let m of this.mirrors)if(m.visible&&(m.segments||[m]).some(segment=>mirrorHit(p,segment,ox,oy))){this.emit('mirror');break}
 let part=this.parts().find(b=>overlap(p,b)),sr=this.siegeRect(),er=this.encounterRect(),b=this.blocks.find(b=>overlap(p,b));
 if(part){bounce(p,part,ox,oy);if(p.contact!=='boss'){this.hitBoss(p,part);useful=true;}p.contact='boss'}
 else if(er&&overlap(p,er)){bounce(p,er,ox,oy);if(p.contact!=='encounter'){this.hitEncounter(p);useful=true;}p.contact='encounter'}
 else if(sr&&overlap(p,sr)){bounce(p,sr,ox,oy);if(p.contact!=='siege'){this.hitSiege();useful=true;}p.contact='siege'}
 else if(b){if((p.pierce>0||p.phaseThrough===b.id)&&!b.locked&&!b.armor){if(p.contact!==b.id){let hp=b.hp,armor=b.armor;this.damage(b,Math.min(3,b.hp));useful||=b.hp!==hp||b.armor!==armor;p.pierce--;p.contact=b.id;p.phaseThrough=b.id}}else{bounce(p,b,ox,oy);if(p.contact!==b.id){let hp=b.hp,armor=b.armor;this.damage(b);useful||=b.hp!==hp||b.armor!==armor;}p.contact=b.id}}
 else {p.contact=null;p.phaseThrough=null}if(p.y>H+R){p.dead=true;break}}p.trail.push([p.x,p.y]);if(p.trail.length>8)p.trail.shift();if(!p.dead)this.trackBall(p,dt,useful,tail)}this.balls=this.balls.filter(p=>!p.dead)}
 step(dt){dt=clamp(dt,0,.04);this.clock+=dt;this.boost=Math.max(0,this.boost-dt);this.energy=Math.max(0,this.energy-dt*2);this.shield=Math.max(0,this.shield-dt);this.invuln=Math.max(0,this.invuln-dt);this.defenseCooldown=Math.max(0,this.defenseCooldown-dt);
 if(this.rebuilding>0){this.rebuilding=Math.max(0,this.rebuilding-dt);if(!this.rebuilding){this.emit('rebuild');this.say('CANNON RESTORED')}}
 if(this.bonusPower){this.bonusPower.life-=dt;if(this.bonusPower.life<=0)this.bonusPower=null}
 for(let b of this.blocks){b.flash=Math.max(0,b.flash-dt);if(b.moving&&!b.locked&&this.state!=='shift'){b.x=b.baseX+(b.moving==='horizontal'?Math.sin(this.clock*2+b.id)*4:0);b.y=20+b.row*P}}
 if(this.boss){let b=this.boss;b.age+=dt;b.flash=Math.max(0,b.flash-dt);b.recoil=Math.max(0,b.recoil-dt);if(this.state!=='arrival'){b.x=180+Math.sin(b.age*(b.hp<b.max/3?2:1))*55;b.y=265+Math.sin(b.age*2)*12}}
 if(this.siege){this.siege.age+=dt;this.siege.flash=Math.max(0,this.siege.flash-dt);this.siege.recoil=Math.max(0,this.siege.recoil-dt)}
 if(this.encounter&&this.state==='flight'&&!this.storm)this.updateEncounter(dt);
 if(this.portal)this.portal.flash=Math.max(0,this.portal.flash-dt);this.updateMirrors();
 const combat=(this.state==='flight'||this.state==='ready')&&this.turn>0&&!this.storm&&!this.rebuilding;
 if(combat){for(let [source,b] of [['siege',this.siege],['boss',this.boss]])if(b&&(source==='siege'||b.active)){b.attackTimer-=dt;if(b.attackTimer<=.29&&!b.charging&&this.invuln<.5){b.charging=true;this.emit('enemyCharge',{source})}if(b.attackTimer<=0&&this.invuln<.5&&this.enemies.filter(e=>!e.dead&&e.source===source).length<5)this.attack(source,b)}
 for(let e of this.enemies){if(e.dead)continue;e.age+=dt;Object.assign(e,this.enemyPoint(e,e.age/e.duration));}}
 if(this.state==='flight'){this.shotTime+=dt;if(this.storm)this.updateStorm(dt);else{
 if(this.cfg.rain&&this.clock>=this.nextOrb&&this.orbs.length<5){this.orb();this.nextOrb=this.clock+(this.rain>0?.85:1.65)+this.rng()*.6}
 this.rain=Math.max(0,this.rain-dt);
 while(this.queue.length&&this.queue[0].at<=this.clock){let q=this.queue.shift();this.addBall(180,Y,q.a,{pierce:q.pierce})}
 if(this.cfg.siege&&!this.fusionUsed&&this.shotTime>=this.fusionAt&&this.turn>=1)this.beginFusion();
 if(this.cfg.storm&&!this.stormUsed&&this.turn>=2&&this.shotTime>=this.stormAt&&this.balls.length>=3)this.startStorm();
 if(!this.storm&&this.state==='flight'){this.updateFusion(dt);this.updateBomb(dt);this.moveBalls(dt);if(!this.fusion&&(!this.balls.length&&!this.queue.length&&this.bomb?.state!=='inflate'||this.shotTime>15)&&!this.rebuilding)this.end()}
 }}
 else if(this.state==='shift'){this.shift+=dt;let k=Math.min(1,this.shift/.38);for(let b of this.blocks)b.y=b.from+(b.to-b.from)*k;if(this.bomb?.state==='idle'&&this.bomb.to!=null)this.bomb.y=this.bomb.from+(this.bomb.to-this.bomb.from)*k;if(k===1){for(let b of this.blocks)b.row=Math.round((b.y-20)/P);if(this.bomb?.state==='idle'){this.bomb.row+=this.delta;if(this.bomb.y+this.bomb.r>=D)this.bomb.state='spent'}if(this.blocks.some(b=>b.y+b.h>=D)){this.lose('DANGER LINE REACHED')}else{if(this.delta===1)this.incoming();if(!this.appeared&&this.cfg.boss&&this.turn>=2+this.lv%3&&!this.siege&&!this.fusion&&Math.max(0,...this.blocks.map(b=>b.y+b.h))<210)this.spawnBoss();else{this.state='ready';this.say(this.encounter?this.encounterHint():'Aim again • Watch the danger line')}}}}
 else if(this.state==='arrival'){this.delay-=dt;if(this.boss)this.boss.y=-60+325*(1-Math.max(0,this.delay)/1.05);if(this.delay<=0){this.state='ready';if(this.boss)this.boss.active=true;this.say('Aim for the crystal core')}}
 else if(this.state==='lost'){this.delay-=dt;if(this.delay<=0)this.init()}
 else if(this.state==='clear'){this.delay-=dt;if(this.delay<=0){this.checkpoint=this.score;if(this.lv===999){this.state='done';this.onProgress(this.lv,this.checkpoint,true);this.say('VICTORY!')}else{this.lv++;this.onProgress(this.lv,this.checkpoint,false);this.init()}}}
 if(combat&&(this.state==='flight'||this.state==='ready'||this.state==='shift')){for(let e of [...this.enemies])if(!e.dead&&e.age>=e.duration){e.dead=true;this.hitCannon();if(this.state==='lost')break}}
 this.enemies=this.enemies.filter(e=>!e.dead);for(let o of this.orbs){o.y+=o.speed*dt;o.x=o.ox+Math.sin(this.clock*2+o.phase)*8}this.orbs=this.orbs.filter(o=>o.y<H+o.r);
 for(let w of this.rings){w.life-=dt;w.r+=dt*85}this.rings=this.rings.filter(w=>w.life>0);for(let f of this.fly)f.life-=dt;this.fly=this.fly.filter(f=>f.life>0);
 for(let e of this.effects){e.life-=dt;if(e.kind==='dot'){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=60*dt}}this.effects=this.effects.filter(e=>e.life>0);for(let e of this.texts){e.life-=dt;e.y-=dt*25}this.texts=this.texts.filter(e=>e.life>0);
 }
}
return {Game,W,H,Y,D,P,R,TAU,overlap,bounce,mirrorHit};
});
