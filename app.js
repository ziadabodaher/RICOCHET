'use strict';
const $=id=>document.getElementById(id),canvas=$('cv'),ctx=canvas.getContext('2d'),{Game,W,H,Y}=RicoEngine,{LEVELS}=RicoLevels;
const pathKey=location.pathname.replace(/index\.html$/,'');
const key='ricochet-v13-campaign:'+pathKey;
function load(){try{let data=JSON.parse(localStorage.getItem(key)||'null');if(data)return data;
 let legacy=JSON.parse(localStorage.getItem('ricochet-v12')||localStorage.getItem('ricochet-v12-preview:'+pathKey)||'null');
 if(legacy)return {level:Math.max(0,Math.min(999,Math.floor(Number(legacy.level)||0))),score:Math.max(0,Number(legacy.score)||0),done:!!legacy.done};
 }catch{}return{level:0,score:0,done:false}}
let campaign=load(),testMode=false,sound=true,ac=null,aim=-Math.PI/2,drag=false,paused=false,last=0,installEvent;
function save(){try{localStorage.setItem(key,JSON.stringify(campaign))}catch{}}
function audio(){if(!sound)return;try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}}
function osc(f,to,d=.12,vol=.032,type='sine',delay=0){if(!sound||!ac)return;try{let t=ac.currentTime+delay,o=ac.createOscillator(),gain=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(12,to),t+d);gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(vol,t+.008);gain.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gain);gain.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch{}}
function noise(d=.2,vol=.06,filter=1200,delay=0){if(!sound||!ac)return;try{let t=ac.currentTime+delay,n=ac.createBuffer(1,Math.floor(ac.sampleRate*d),ac.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;let src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=n;f.type='lowpass';f.frequency.value=filter;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);src.connect(f);f.connect(g);g.connect(ac.destination);src.start(t)}catch{}}
let lastHit=0;function event(type,d){if(type==='hit'){if(!ac||ac.currentTime-lastHit<.035)return;lastHit=ac.currentTime;osc(400+d.energy*4,280+d.energy*3,.045,.025,'triangle')}
 else if(type==='launch')osc(280,440,.08,.04,'triangle');
 else if(type==='orb'){osc(780,1050,.17,.04);osc(1050,1540,.12,.021,'sine',.04)}
 else if(type==='armor'||type==='mirror'){osc(1200,550,.08,.027,'triangle')}
 else if(type==='bonus'||type==='power'){osc(520,950,.16,.045,'triangle');osc(780,1520,.2,.035,'sine',.06)}
 else if(type==='portal'){osc(380,1680,.23,.055,'triangle');noise(.19,.04,2500)}
 else if(type==='shatter'||type==='intercept'){noise(.14,.055,2800);osc(470,170,.11,.04,'triangle')}
 else if(type==='inflate'){osc(110,630,.42,.075,'sawtooth')}
 else if(type==='bomb'||type==='beam'){noise(.35,.085,950);osc(135,30,.33,.11,'triangle')}
 else if(type==='wind'){noise(.65,.07,1300);osc(190,85,.58,.045,'triangle')}
 else if(type==='lock'||type==='fade'){osc(type==='lock'?160:390,type==='lock'?75:100,.26,.04,'sine')}
 else if(type==='fusion'){if(d.phase==='flash'){osc(720,220,.12,.075,'square');osc(248,640,.13,.055,'triangle')}else if(d.phase==='mechanical'){for(let i=0;i<5;i++){osc(140+i*80,75+i*60,.055,.052,'square',i*.07);noise(.07,.038,2400,i*.07)}osc(85,380,.4,.045,'sawtooth')}else{noise(.35,.1,720);osc(138,32,.42,.15,'triangle');osc(420,140,.18,.065,'square')}}
 else if(type==='enemyCharge'){osc(d.source==='siege'?62:120,235,.27,.05,'triangle');noise(.18,.023,950)}
 else if(type==='enemyLaunch'){noise(.22,.095,d.source==='siege'?550:1100);osc(d.source==='siege'?98:142,31,.36,.15,'triangle');osc(200,58,.23,.048,'sawtooth')}
 else if(type==='cannonHit'){noise(.42,.10,620);osc(90,26,.43,.14,'triangle');if(navigator.vibrate)navigator.vibrate(35)}
 else if(type==='rebuild'){osc(320,960,.35,.06,'triangle');osc(650,1350,.26,.035,'sine',.1)}
 else if(type==='boss'||type==='bossDown'||type==='complete'){osc(135,260,.25,.055,'triangle');osc(325,650,.22,.04,'triangle',.13);if(type!=='boss')osc(780,1180,.27,.045,'sine',.24)}
 else if(type==='encounter'){let f={crusher:85,vortex:270,invader:520,thief:740}[d.kind];osc(f,f*.45,.44,.075,'triangle');osc(f*1.8,f,.27,.035,'sine',.16)}
 else if(type==='encounterHit'){osc(300,120,.1,.05,'triangle');noise(.065,.035,1200)}
 else if(type==='encounterDown'){noise(.35,.07,1100);osc(450,1100,.25,.055,'triangle');osc(700,1600,.25,.04,'sine',.17)}
 else if(type==='plant'){osc(780,260,.16,.035,'triangle')}
 else if(type==='steal'){osc(1100,220,.22,.055,'triangle');osc(480,140,.18,.03,'sine',.07)}
 else if(type==='lost'){osc(290,60,.6,.06,'triangle');noise(.3,.04,700)}
 else if(type==='bossHit'||type==='siegeHit')osc(180,100,.10,.04,'triangle')
}
function make(level,score,done=false){let g=new Game({level,score,onEvent:event,onProgress:(level,score,done)=>{if(!testMode){campaign={level,score,done};save()}}});if(done)g.state='done';aim=-Math.PI/2;return g}
let game=make(campaign.level,campaign.score,campaign.done);save();
function present(){const v=[game.lv+1,game.score.toLocaleString(),game.stock,game.count];['level','score','stock','count'].forEach((id,i)=>{let el=$(id);if(el.textContent!==String(v[i]))el.textContent=String(v[i])});$('bar').style.width=(game.normalStock/50)*100+'%';if($('msg').textContent!==game.message)$('msg').textContent=game.message;$('rec').disabled=game.state!=='flight'||!!game.storm||!!game.fusion||game.rebuilding>0;$('badge').hidden=!testMode;$('stockdetail').textContent=game.normalStock+' / 50 + '+game.bonusStock;document.documentElement.style.setProperty('--theme',game.cfg.theme.bg[0])}
function frame(t){let dt=Math.min(.032,Math.max(0,(t-last)/1000||0));last=t;if(!paused&&!document.hidden)game.step(dt);RicoRender.render(ctx,game,{aim,scale:2});present();requestAnimationFrame(frame)}
function target(e){let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;aim=Math.max(-Math.PI+.14,Math.min(-.14,Math.atan2(Math.min(y,Y-8)-Y,x-180)))}
function canAim(){return game.state==='ready'||game.state==='flight'&&(game.siege||game.boss)&&game.enemies.length}
canvas.addEventListener('pointerdown',e=>{if(!canAim())return;e.preventDefault();audio();drag=true;target(e);try{canvas.setPointerCapture(e.pointerId)}catch{}});
canvas.addEventListener('pointermove',e=>{if(drag)target(e)});
canvas.addEventListener('pointerup',e=>{if(drag){target(e);drag=false;game.fire(aim)}});
canvas.addEventListener('pointercancel',()=>drag=false);
document.addEventListener('keydown',e=>{if(paused||e.target.tagName==='INPUT'||e.target.tagName==='BUTTON')return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();aim=Math.max(-Math.PI+.14,Math.min(-.14,aim+(e.key==='ArrowLeft'?-.06:.06)))}else if(e.code==='Space'||e.key==='Enter'){e.preventDefault();audio();game.fire(aim)}});
$('rec').onclick=()=>{game.end()};$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♫':'×';if(sound){audio();osc(440,670,.12,.04)}};
function show(d){paused=true;d.showModal()}function close(d){d.close();paused=false;last=performance.now()}
$('retrydialog').addEventListener('close',()=>paused=false);$('leveldialog').addEventListener('close',()=>paused=false);
$('reset').onclick=()=>show($('retrydialog'));$('yesretry').onclick=()=>{close($('retrydialog'));game.init();aim=-Math.PI/2};$('noretry').onclick=()=>close($('retrydialog'));
$('test').onclick=()=>{$('stage').value=game.lv+1;show($('leveldialog'))};$('close').onclick=()=>close($('leveldialog'));
function goTest(n){testMode=true;game=make(Math.max(0,Math.min(999,Math.floor(Number(n)||1)-1)),0);close($('leveldialog'))}
$('testplay').onclick=()=>goTest($('stage').value);$('campaign').onclick=()=>{testMode=false;game=make(campaign.level,campaign.score,campaign.done);close($('leveldialog'))};
for(let [label,feature] of [['Bomb','bomb'],['Triple portal','portal'],['Vortex storm','storm'],['Crystal siege','siege'],['Armored blocks','armor'],['Moving shields','mirror'],['Guardian','boss'],['Late challenge',null],['Crusher','crusher'],['Vortex','vortex'],['Invader','invader'],['Thief','thief']]){let b=document.createElement('button'),n=feature?LEVELS.find(l=>l[feature]||l.encounter===feature).number:900;b.textContent=label+' · '+n;b.onclick=()=>goTest(n);$('presets').append(b)}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;$('install').hidden=false});$('install').onclick=async()=>{if(installEvent){await installEvent.prompt();installEvent=null;$('install').hidden=true}};window.addEventListener('appinstalled',()=>$('install').hidden=true);
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
requestAnimationFrame(frame);
