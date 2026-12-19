(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):root.RicoEngine);if(typeof module==='object'&&module.exports)module.exports=api;else root.RicoRender=api})(typeof globalThis==='object'?globalThis:this,function(E){
'use strict';const {W,H,Y,D,R,TAU,overlap}=E;
function render(g,s,{aim=s.aim,scale=1}={}){
g.setTransform(scale,0,0,scale,0,0);let c=s.cfg.theme.colors;const text=(t,x,y,size=12,col='#fff',weight='bold')=>{g.font=weight+' '+size+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(String(t),x,y)};const rect=(x,y,w,h,r=6)=>{if(w<=0||h<=0)return;g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2))};const fill=(x,y,w,h,col,r=6)=>{if(w<=0||h<=0)return;g.fillStyle=col;rect(x,y,w,h,r);g.fill()};function circle(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,Math.max(.1,r),0,TAU);g.fill()}function line(pts,col,w=1){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function crystal(x,y,w,h,p,flash=false){let gr=g.createLinearGradient(x,y,x+w,y+h);p.forEach((v,i)=>gr.addColorStop(i/2,v));fill(x,y,w,h,flash?'#fffce9':gr);g.strokeStyle=p[0];g.lineWidth=1;g.stroke();fill(x+5,y+3,w-10,3,'#ffffff8c',2);g.fillStyle='#ffffff1a';g.beginPath();g.moveTo(x+3,y+h-6);g.lineTo(x+w*.64,y+3);g.lineTo(x+w-3,y+3);g.lineTo(x+w-3,y+10);g.lineTo(x+11,y+h-3);g.closePath();g.fill();g.strokeStyle='#00000023';g.lineWidth=1;g.stroke()}
function poly(pts,p,flash=false){let gr=g.createLinearGradient(pts[0][0],pts[0][1],pts[2][0],pts[2][1]);p.forEach((v,i)=>gr.addColorStop(i/2,v));g.fillStyle=flash?'#fffce9':gr;g.beginPath();pts.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.closePath();g.fill();g.strokeStyle=p[0];g.lineWidth=1.3;g.stroke()}
function glow(x,y,r,p,blur=12){let q=g.createRadialGradient(x-r*.3,y-r*.35,0,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.32,p[0]);q.addColorStop(.8,p[1]);q.addColorStop(1,p[2]);g.save();g.shadowColor=p[1];g.shadowBlur=blur;circle(x,y,r,q);g.restore()}
function hpBar(x,y,hp,max,w=82){fill(x-w/2,y,w,5,'#222b40',3);fill(x-w/2,y,w*clamp(hp/max,0,1),5,hp>max/2?'#89f1b1':'#ff6c89',3);g.strokeStyle='#ffebc333';g.lineWidth=1;rect(x-w/2,y,w,5,3);g.stroke()}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
let bg=g.createRadialGradient(180,105,5,180,260,360);bg.addColorStop(0,s.cfg.theme.bg[0]);bg.addColorStop(1,s.cfg.theme.bg[1]);g.fillStyle=bg;g.fillRect(0,0,W,H);
for(let i=0;i<62;i++){let x=i*97%W,y=i*131%H;circle(x,y,i%9===0?1.3:.65,'#ffffff24')}
g.strokeStyle='#ffffff08';g.lineWidth=1;for(let x=0;x<W;x+=30)line([[x,0],[x,H]],'#ffffff08');
let danger=g.createLinearGradient(0,D,0,H);danger.addColorStop(0,'#fc4c751a');danger.addColorStop(1,'#090f225e');g.fillStyle=danger;g.fillRect(0,D,W,H-D);g.setLineDash([5,4]);line([[7,D],[353,D]],'#ff637c',1);g.setLineDash([]);text('DANGER LINE',180,D+9,8,'#ff91a4');
for(let b of s.blocks){g.save();if(b.locked){g.shadowColor='#fdd0f5';g.shadowBlur=22;g.translate(b.x+b.w/2,b.y+b.h/2);g.rotate(Math.sin(s.clock*24+b.id)*.13);g.translate(-(b.x+b.w/2),-(b.y+b.h/2))}crystal(b.x,b.y,b.w,b.h,b.c,b.flash>0||b.locked&&Math.sin(s.clock*24)>.5);g.shadowBlur=0;
 if(b.locked){rect(b.x-3,b.y-3,b.w+6,b.h+6,8);g.strokeStyle='#fff5c0';g.lineWidth=2;g.stroke()}
 if(b.armor>0){fill(b.x-1,b.y-1,b.w+2,b.h+2,'#d7faff26',7);g.strokeStyle='#bff2ff';g.lineWidth=2.3;rect(b.x-1,b.y-1,b.w+2,b.h+2,7);g.stroke();if(b.armor<b.maxArmor||b.flash>0)line([[b.x+6,b.y+2],[b.x+12,b.y+11],[b.x+8,b.y+16],[b.x+23,b.y+22],[b.x+19,b.y+35]],'#e0ffff',1.5)}
 if(b.type==='reward5'||b.type==='reward8'){text(b.type==='reward5'?'+5':'+8',b.x+b.w/2,b.y+18,18,'#173b37');text('BALLS',b.x+b.w/2,b.y+29,7,'#224329')}else text(b.hp,b.x+b.w/2,b.y+20,19);if(b.type==='mystery')text('?',b.x+b.w-7,b.y+7,10,'#fff6ad');else if(b.show&&b.type!=='normal'&&!b.type.startsWith('reward'))text({fire:'↔',multi:'✦',gold:'×2',push:'Ⅱ',freeze:'❄'}[b.type],b.x+b.w/2,b.y+6,9,'#fffdd0');g.restore()}
if(s.fusion){let f=s.fusion;for(let b of f.selected)line([[b.x+b.w/2,b.y+b.h/2],[f.target.x,f.target.y]],'#fff4cd85',3);g.save();g.globalAlpha=.7;g.strokeStyle='#e9c0ff';g.lineWidth=2;g.beginPath();g.arc(f.target.x,f.target.y,45*(1-f.age/.7)+15,0,TAU);g.stroke();g.restore()}
if(s.portal&&s.portal.state<2){let b=s.portal;g.save();g.shadowColor=b.state?'#ffa962':'#bd9aff';g.shadowBlur=16;circle(b.x,b.y,b.r+2,'#1a1235');g.lineWidth=7;g.strokeStyle=b.state?'#db8d44':'#9c80ff';g.beginPath();g.arc(b.x,b.y,b.r-2,0,TAU);g.stroke();g.lineWidth=1.8;g.strokeStyle=b.state?'#ffedb1':'#a9efff';g.beginPath();g.arc(b.x,b.y,b.r-5,0,TAU);g.stroke();g.shadowBlur=0;circle(b.x,b.y,b.inner,'#08142a');for(let j=0;j<4;j++){let a=j*Math.PI/2+s.clock;circle(b.x+Math.cos(a)*21,b.y+Math.sin(a)*21,2.1,'#fff')}if(b.state)line([[b.x-22,b.y-13],[b.x-16,b.y-7],[b.x-24,b.y+3]],'#fff7d6',2);g.restore()}
if(s.bomb&&s.bomb.state!=='spent'){let b=s.bomb,r=b.state==='inflate'?b.r+27*Math.min(1,b.age/.43):b.r;glow(b.x,b.y,r,['#ffd2e6','#ff538b','#8f184b'],20);g.strokeStyle='#fff0c9';g.lineWidth=1.3;g.beginPath();g.arc(b.x,b.y,r-2,0,TAU);g.stroke();text('8',b.x,b.y,Math.min(20,r*.9));}
for(let m of s.mirrors)if(m.visible){g.save();g.shadowColor='#94efff';g.shadowBlur=16;g.lineCap='round';for(let q of m.segments||[m]){line([[q.x1,q.y1],[q.x2,q.y2]],'#6bc4e999',10);line([[q.x1,q.y1],[q.x2,q.y2]],'#e5ffff',4);line([[q.x1+1,q.y1-2],[q.x2+1,q.y2-2]],'#ffffffaa',1)}g.restore()}
if(s.boss){let b=s.boss,{x,y,k}=b,p=c[k],recoil=b.recoil*24;y-=recoil;for(let a of s.parts().filter(a=>a.kind==='arm')){let u=a.x,v=a.y-recoil;poly([[u+4,v],[u+13,v-3],[u+18,v+8],[u+13,v+25],[u,v+21],[u-2,v+8]],p,b.flash>0)}
 let pts=k%3===0?[[x-20,y-18],[x-12,y-25],[x+12,y-25],[x+20,y-18],[x+14,y+17],[x,y+24],[x-14,y+17]]:k%3===1?[[x-20,y-19],[x+20,y-19],[x+24,y+2],[x+14,y+21],[x-14,y+21],[x-24,y+2]]:[[x,y-25],[x+22,y-13],[x+17,y+16],[x,y+25],[x-17,y+16],[x-22,y-13]];poly(pts,p,b.flash>0);poly([[x-17,y-36],[x-25,y-43-k],[x-8,y-39],[x+8,y-39],[x+25,y-43-k],[x+17,y-36],[x+18,y-19],[x-18,y-19]],p,b.flash>0);g.fillStyle='#fff6b0';g.beginPath();g.moveTo(x-13,y-34);g.lineTo(x-3,y-28);g.lineTo(x-12,y-25);g.closePath();g.fill();g.beginPath();g.moveTo(x+13,y-34);g.lineTo(x+3,y-28);g.lineTo(x+12,y-25);g.closePath();g.fill();glow(x,y,8,['#fff7d1',p[1],p[2]],12);hpBar(x,y-52,b.hp,b.max,74);text('GUARDIAN',x,y-60,8,p[0])}
if(s.siege){let b=s.siege,x=b.x,y=b.y-b.recoil*28,p=['#ffe0c6','#e95686','#6c274c'];g.save();g.shadowColor='#fa5d8e';g.shadowBlur=15;poly([[x-26,y-25],[x+26,y-25],[x+34,y-17],[x+34,y+17],[x+25,y+25],[x-25,y+25],[x-34,y+17],[x-34,y-17]],p,b.flash>0);g.shadowBlur=0;for(let k of [-1,1]){fill(x+k*25-5,y-12,10,24,'#3e1f44',2);fill(x+k*25-3,y-11,6,20,'#ffb1a7',2)}circle(x,y,13,'#3a1b42');g.strokeStyle='#ffca99';g.lineWidth=2.5;g.beginPath();g.arc(x,y,13,0,TAU);g.stroke();glow(x,y,7+3*Math.max(0,1-b.attackTimer/.6),['#fff8c3','#ff7d54','#bb2c50'],12);fill(x-7,y+11,14,18,'#713449',3);fill(x-4,y+13,8,15,'#ffc07d',2);g.restore();hpBar(x,y-35,b.hp,b.max,82);text('CRYSTAL SIEGE',x,y-44,9,'#ffc7d8')}
if(s.encounter){
 const e=s.encounter,{x,y}=e,t=e.age;g.save();
 const flash=e.flash>0,pal={crusher:['#fff2b9','#c89056','#533044'],vortex:['#e5e7ff','#9365ef','#33236f'],invader:['#e5ffff','#48c6eb','#1e386c'],thief:['#d9ffe0','#38dba1','#185463']}[e.kind];
 if(e.kind==='crusher'){
  // A faceted articulated gauntlet, with illuminated palm as weak point.
  g.globalAlpha=.72;g.setLineDash([4,5]);line([[x,y+32],[180,Y-14]],'#ff9469',2);g.setLineDash([]);g.globalAlpha=1;
  let pressure=clamp(e.clock/8.5,0,1);g.shadowColor='#f9a372';g.shadowBlur=13;
  poly([[x-17,y-37],[x+17,y-37],[x+24,y-16],[x-24,y-16]],pal,flash);
  for(let i=0;i<4;i++){let dx=(i-1.5)*15,dy=Math.sin(t*5+i)*2;crystal(x+dx-7,y+3,14,25+dy,pal,flash);crystal(x+dx-6,y+23+dy,12,13,pal,flash)}
  poly([[x-28,y-14],[x-18,y-25],[x+19,y-25],[x+28,y-13],[x+29,y+10],[x+17,y+20],[x-18,y+20],[x-30,y+10]],pal,flash);
  poly([[x-29,y-4],[x-39,y+4],[x-39,y+19],[x-30,y+23],[x-20,y+10]],pal,flash);
  g.shadowBlur=0;glow(x,y-1,11,['#fffacb','#ff986a','#b53d4c'],18);circle(x,y-1,3,'#fff');
  text('CRUSHER',x,y-50,10,'#ffe2b9');hpBar(x,y-41,e.hp,e.max,75);
  fill(135,D-16,90,5,'#0008',3);fill(135,D-16,90*pressure,5,'#ff6d64',3);text('IMPACT '+Math.max(0,8.5-e.clock).toFixed(1)+'s',180,D-24,9,'#ffd0b5');
 }else if(e.kind==='vortex'){
  let aura=g.createRadialGradient(x,y,8,x,y,99);aura.addColorStop(0,'#a26dff55');aura.addColorStop(1,'#a26dff00');circle(x,y,99,aura);
  g.shadowColor='#a994ff';g.shadowBlur=9;
  for(let j=0;j<5;j++){let pts=[];for(let i=0;i<45;i++){let a=j*TAU/5+i*.102-t*3,r=10+i*1.8;pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}line(pts,j%2?'#bd9bff85':'#6ff3ff91',j%2?1.6:2.1)}
  circle(x,y,18,'#150f35');glow(x,y,13,flash?['#fff','#fff','#c4a6ff']:pal,20);
  text('VORTEX',x,y-43,10,'#e5dcff');hpBar(x,y-34,e.hp,e.max,67);
 }else if(e.kind==='invader'){
  g.shadowColor='#61dfff';g.shadowBlur=12;
  poly([[x-43,y+6],[x-28,y-10],[x-12,y-17],[x+12,y-17],[x+28,y-10],[x+43,y+6],[x+21,y+14],[x-21,y+14]],pal,flash);
  poly([[x-22,y-6],[x-14,y-20],[x,y-25],[x+14,y-20],[x+22,y-6]],['#dffbff','#4386c1','#223258'],flash);
  for(let j of [-1,1]){glow(x+j*27,y+5,6,['#fff','#8af3ff','#248ca8'],13);line([[x+j*24,y+12],[x+j*30,y+26+Math.sin(t*14)*5]],'#78e9ffb0',3)}
  g.shadowBlur=0;glow(x,y+2,7,['#fffac0','#eabc63','#b56c25'],12);text('INVADER',x,y-41,10,'#ccf6ff');hpBar(x,y-32,e.hp,e.max,79);
  if(e.planted<4&&e.clock>1.9){g.save();g.globalAlpha=.35+.2*Math.sin(t*20);poly([[x-6,y+12],[x+6,y+12],[x+27,y+44],[x-27,y+44]],['#e6ffff','#52daf1','#166777']);g.restore()}
 }else{
  g.shadowColor='#61ffd0';g.shadowBlur=12;
  for(let j of [-1,1]){poly([[x+j*17,y-15],[x+j*29,y-25],[x+j*26,y-4],[x+j*34,y+7],[x+j*19,y+12]],pal,flash);line([[x+j*12,y+9],[x+j*25,y+20],[x+j*32,y+16]],'#80ddb9',4)}
  poly([[x,y-25],[x+21,y-13],[x+24,y+9],[x+11,y+24],[x-11,y+24],[x-24,y+9],[x-21,y-13]],pal,flash);
  g.shadowBlur=0;for(let j of [-1,1])glow(x+j*9,y-7,4,['#fffac9','#eeed67','#a27c1b'],9);
  crystal(x-12,y+4,24,16,['#edffe3','#287d66','#143d42'],flash);text(''+(e.stolenNormal+e.stolenBonus),x,y+12,11,'#ecffce');
  text('THIEF',x,y-41,10,'#bfffe5');hpBar(x,y-32,e.hp,e.max,65);if(e.stolenNormal+e.stolenBonus)text('STOLEN BALLS',x,y+35,8,'#aefedb');
 }
 g.restore();
}
for(let o of s.orbs){glow(o.x,o.y,o.r,o.c,12);text(o.v,o.x,o.y,10)}
for(let w of s.rings){g.save();g.globalAlpha=clamp(w.life/w.max,0,1);g.strokeStyle=w.c;g.lineWidth=2;for(let j=0;j<2;j++){g.beginPath();g.arc(w.x,w.y,Math.max(1,w.r-j*7),0,TAU);g.stroke()}g.restore()}
for(let f of s.fly){let k=1-f.life/.8;text('+'+f.v,f.x+(135-f.x)*k*k,f.y*(1-k*k),14,f.c)}
if(s.storm){let a=s.storm;g.save();g.globalAlpha=a.phase==='fade'?Math.max(0,1-a.age/1.2):.8;for(let j=0;j<7;j++){let pts=[];for(let x=0;x<=W;x+=5)pts.push([x,45+j*58+Math.sin(x/35-s.clock*8+j)*18]);line(pts,'#87edff70',1.4)}g.shadowColor='#8beaff';g.shadowBlur=20;line([[a.side===1?354:6,10],[a.side===1?354:6,D]],'#a3f5ff',3);g.restore();if(a.phase==='lock')text(Math.ceil(3-a.age)+'s',180,420,21,'#d5ffff')}
for(let e of s.enemies){g.save();g.shadowColor='#ff536c';g.shadowBlur=15;glow(e.x,e.y,e.r,['#ffe2cf','#ff4b67','#aa123e'],12);g.restore();let k=Math.max(0,e.age/e.duration-.045),p=s.enemyPoint(e,k);line([[p.x,p.y],[e.x,e.y]],'#ff7c9d88',3)}
if((s.state==='ready'||s.state==='flight'&&(s.siege||s.boss)&&s.enemies.length)&&!s.rebuilding&&!s.storm){let x=180,y=Y,vx=Math.cos(aim),vy=Math.sin(aim);for(let i=0;i<110;i++){x+=vx*5;y+=vy*5;if(x<10){x=10;vx*=-1}if(x>350){x=350;vx*=-1}if(y<10)break;if(i%2===0)circle(x,y,1.35,'#ffeac1aa');if(s.blocks.some(b=>overlap({x,y},b))||s.parts().some(b=>overlap({x,y},b))||s.siegeRect()&&overlap({x,y},s.siegeRect())||s.encounterRect()&&overlap({x,y},s.encounterRect()))break}}
for(let p of s.balls){g.save();g.globalAlpha=p.alpha??1;if(!p.dead){p.trail.forEach((q,i)=>{g.globalAlpha=(p.alpha??1)*i/p.trail.length*.48;circle(q[0],q[1],p.pierce?3:2,p.pierce?'#ffc45e':'#65fff0')});g.globalAlpha=p.alpha??1}glow(p.x,p.y,p.pierce?5.6:R,p.pierce?['#fff1b1','#ffc338','#c77d21']:['#fffde7','#bdfaf3','#61c7d4'],8);g.restore()}
for(let e of s.effects){g.save();g.globalAlpha=Math.min(1,e.life*3);if(e.kind==='dot')fill(e.x,e.y,2.7,2.7,e.c,0);else if(e.kind==='beam'){fill(5,e.y-7,350,14,e.c);fill(5,e.y-2,350,4,'#fff8ca')}else if(e.kind==='arc'){line(e.pts,e.c,4);line(e.pts,'#fff',1.2)}g.restore()}
let cannonAlpha=s.rebuilding>0?.35:1;if(s.invuln>0&&!s.rebuilding&&Math.sin(s.clock*18)>.2)cannonAlpha=.65;g.save();g.globalAlpha=cannonAlpha;let power=s.bonusPower?.kind;g.shadowColor=power?'#ffcb68':'#d3e9ff';g.shadowBlur=power?22:8;circle(180,Y,12,'#182744');g.strokeStyle='#f7d79f';g.lineWidth=2;g.beginPath();g.arc(180,Y,12,0,TAU);g.stroke();g.translate(180,Y);g.rotate(aim+Math.PI/2);crystal(-5,-22,10,22,['#fff4ba','#caae69','#8d692c']);g.restore();glow(180,Y,5,['#fffbe7','#ffd276','#a36b30'],8);if(s.shield>0){g.save();g.shadowColor='#77ecff';g.shadowBlur=12;g.strokeStyle='#8df4ff';g.lineWidth=2.5;g.beginPath();g.arc(180,Y,24,Math.PI,TAU);g.stroke();g.restore()}if(s.rebuilding>0){for(let i=0;i<13;i++){let a=i*TAU/13+s.clock*3,r=13+s.rebuilding*25;circle(180+Math.cos(a)*r,Y+Math.sin(a)*r,2,'#ffd38e')}}text('×'+s.stock,180,510,10,'#ffe4a0');
if(s.siege||s.boss||s.rebuilds<3){for(let i=0;i<3;i++){fill(12+i*16,502,12,5,i<s.rebuilds?'#8fe9b1':'#485266',2)}text('REBUILD',33,493,7,'#bcd6df')}
for(let e of s.texts)text(e.t,clamp(e.x,68,292),e.y,11,'#fff0b4');
if(['lost','clear','done','arrival'].includes(s.state)){fill(38,355,284,43,'#10182eea',10);text({lost:'TRY AGAIN',clear:'LEVEL COMPLETE',done:'VICTORY',arrival:'GUARDIAN ARRIVAL'}[s.state],180,377,17,'#ffe5a0')}
}
return {render};
});
