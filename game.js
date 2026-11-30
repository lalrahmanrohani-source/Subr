(() => {
"use strict";
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const $=id=>document.getElementById(id);
const home=$("home"),hud=$("hud"),pauseScreen=$("pause"),endScreen=$("end"),help=$("help");
let W=0,H=0,dpr=1,state="home",last=0,raf=0,keys={},mouse={x:0,y:0,down:false},joy={x:0,y:0,active:false,pointer:null},audioCtx=null;
let player,enemies=[],bullets=[],crates=[],particles=[],camera={x:0,y:0},world={w:2200,h:2200},kills=0,elapsed=0,ammo=30,reserve=120,reload=0,fireCooldown=0,zoneRadius=950,zoneTimer=0,shake=0;
const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=Math.floor(W*dpr);canvas.height=Math.floor(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
addEventListener("resize",resize);resize();
function sound(freq=180,dur=.07,type="square",vol=.035){try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur)}catch(e){}}
function reset(){player={x:world.w/2,y:world.h/2,r:16,hp:100,angle:0,speed:230};enemies=[];bullets=[];particles=[];crates=[];kills=0;elapsed=0;ammo=30;reserve=120;reload=0;fireCooldown=0;zoneRadius=950;zoneTimer=0;camera.x=player.x;camera.y=player.y;
 for(let i=0;i<13;i++)spawnEnemy();for(let i=0;i<9;i++)crates.push({x:rand(150,world.w-150),y:rand(150,world.h-150),type:Math.random()<.55?"ammo":"health",r:13});
}
function spawnEnemy(){let a=rand(0,Math.PI*2),r=rand(420,900);enemies.push({x:clamp(player.x+Math.cos(a)*r,60,world.w-60),y:clamp(player.y+Math.sin(a)*r,60,world.h-60),r:15,hp:60,speed:rand(55,88),cool:rand(.5,2),angle:0})}
function start(){reset();state="playing";home.classList.add("hidden");pauseScreen.classList.add("hidden");endScreen.classList.add("hidden");help.classList.add("hidden");hud.classList.remove("hidden");$("pauseBtn").classList.remove("hidden");last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);sound(520,.12,"sine")}
function pause(){if(state!=="playing")return;state="paused";pauseScreen.classList.remove("hidden");$("pauseBtn").classList.add("hidden")}
function resume(){if(state!=="paused")return;state="playing";pauseScreen.classList.add("hidden");$("pauseBtn").classList.remove("hidden");last=performance.now();raf=requestAnimationFrame(loop)}
function finish(win){state="ended";hud.classList.add("hidden");$("pauseBtn").classList.add("hidden");$("endTitle").textContent=win?"VICTORY!":"BATTLE OVER";$("endStats").textContent=`Eliminations: ${kills}  •  Survival time: ${Math.floor(elapsed)} seconds` ;endScreen.classList.remove("hidden");sound(win?720:95,.4,"sawtooth")}
function toMenu(){state="home";pauseScreen.classList.add("hidden");endScreen.classList.add("hidden");hud.classList.add("hidden");$("pauseBtn").classList.add("hidden");home.classList.remove("hidden");drawMenu()}
function reloadGun(){if(reload>0||ammo===30||reserve<=0)return;reload=1.05;sound(260,.08,"triangle")}
function shoot(){if(state!=="playing"||fireCooldown>0||reload>0)return;if(ammo<=0){reloadGun();return}ammo--;fireCooldown=.16;let a=player.angle;bullets.push({x:player.x+Math.cos(a)*23,y:player.y+Math.sin(a)*23,vx:Math.cos(a)*690,vy:Math.sin(a)*690,life:1.05,owner:"p",r:4});for(let i=0;i<3;i++)particles.push({x:player.x+Math.cos(a)*24,y:player.y+Math.sin(a)*24,vx:rand(-45,45)+Math.cos(a)*rand(20,90),vy:rand(-45,45)+Math.sin(a)*rand(20,90),life:.18,color:"#ffc96b"});sound(125,.055,"sawtooth",.045)}
function update(dt){elapsed+=dt;fireCooldown=Math.max(0,fireCooldown-dt);if(reload>0){reload-=dt;if(reload<=0){let n=Math.min(30-ammo,reserve);ammo+=n;reserve-=n;sound(430,.07,"triangle")}}
 let mx=0,my=0;if(keys.w||keys.ArrowUp)my--;if(keys.s||keys.ArrowDown)my++;if(keys.a||keys.ArrowLeft)mx--;if(keys.d||keys.ArrowRight)mx++;mx+=joy.x;my+=joy.y;let len=Math.hypot(mx,my);if(len>1){mx/=len;my/=len}
 player.x=clamp(player.x+mx*player.speed*dt,30,world.w-30);player.y=clamp(player.y+my*player.speed*dt,30,world.h-30);
 const aimX=mouse.x+camera.x-W/2,aimY=mouse.y+camera.y-H/2;
 if(mouse.x||mouse.y)player.angle=Math.atan2(aimY-player.y,aimX-player.x);
 if(mouse.down)shoot();
 if(joy.active&&Math.hypot(joy.x,joy.y)>.1){/* joystick controls movement only */}
 camera.x+=(player.x-camera.x)*Math.min(1,dt*7);camera.y+=(player.y-camera.y)*Math.min(1,dt*7);
 zoneTimer+=dt;if(zoneTimer>22){zoneTimer=0;zoneRadius=Math.max(300,zoneRadius-75)}
 if(Math.hypot(player.x-world.w/2,player.y-world.h/2)>zoneRadius){player.hp-=10*dt;$("zoneText").textContent="OUTSIDE SAFE ZONE";}else $("zoneText").textContent="SAFE ZONE";
 for(const e of enemies){let d=dist(e,player);e.angle=Math.atan2(player.y-e.y,player.x-e.x);if(d>180){e.x+=Math.cos(e.angle)*e.speed*dt;e.y+=Math.sin(e.angle)*e.speed*dt}else{e.cool-=dt;if(e.cool<=0){e.cool=rand(1.1,2.1);let a=e.angle+rand(-.12,.12);bullets.push({x:e.x,y:e.y,vx:Math.cos(a)*360,vy:Math.sin(a)*360,life:2,owner:"e",r:4})}}}
 for(const b of bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.owner==="p"){for(const e of enemies){if(e.hp>0&&Math.hypot(e.x-b.x,e.y-b.y)<e.r+4){e.hp-=35;b.life=0;for(let i=0;i<5;i++)particles.push({x:b.x,y:b.y,vx:rand(-100,100),vy:rand(-100,100),life:.35,color:"#e9a45a"});break}}}else if(Math.hypot(player.x-b.x,player.y-b.y)<player.r+4){player.hp-=12;b.life=0;shake=5;sound(80,.06,"square")}}
 bullets=bullets.filter(b=>b.life>0&&b.x>0&&b.y>0&&b.x<world.w&&b.y<world.h);
 let before=enemies.length;enemies=enemies.filter(e=>e.hp>0);if(enemies.length<before){kills+=before-enemies.length;if(enemies.length<16&&Math.random()<.55)spawnEnemy()}
 for(const c of crates){if(!c.used&&dist(c,player)<28){c.used=true;if(c.type==="health")player.hp=Math.min(100,player.hp+35);else reserve=Math.min(240,reserve+45);sound(650,.14,"sine")}}
 crates=crates.filter(c=>!c.used);
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;p.vx*=.96;p.vy*=.96}particles=particles.filter(p=>p.life>0);
 player.hp=clamp(player.hp,0,100);if(player.hp<=0)finish(false);if(kills>=20)finish(true);
 $("healthText").textContent=Math.ceil(player.hp);$("healthBar").style.width=player.hp+"%";$("healthBar").style.background=player.hp<30?"#d9534f":"#70c77b";$("ammoText").textContent=`${ammo} / ${reserve}`;$("killsText").textContent=kills;
}
function drawWorld(){ctx.fillStyle="#314737";ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2-camera.x,H/2-camera.y);
 // terrain tiles
 const startX=Math.floor((camera.x-W/2)/100)*100,startY=Math.floor((camera.y-H/2)/100)*100;
 for(let x=startX;x<camera.x+W/2+100;x+=100)for(let y=startY;y<camera.y+H/2+100;y+=100){ctx.fillStyle=((Math.floor(x/100)+Math.floor(y/100))%2)?"#354b39":"#304535";ctx.fillRect(x,y,100,100);if((Math.abs(x*7+y*13)%9)<1){ctx.fillStyle="#496044";ctx.beginPath();ctx.arc(x+rand(10,90),y+rand(10,90),rand(2,5),0,7);ctx.fill()}}
 // roads
 ctx.fillStyle="#777767";ctx.fillRect(world.w/2-65,0,130,world.h);ctx.fillRect(0,world.h/2-55,world.w,110);ctx.strokeStyle="#d3c99a";ctx.lineWidth=3;ctx.setLineDash([22,20]);ctx.beginPath();ctx.moveTo(world.w/2,0);ctx.lineTo(world.w/2,world.h);ctx.moveTo(0,world.h/2);ctx.lineTo(world.w,world.h/2);ctx.stroke();ctx.setLineDash([]);
 // buildings
 for(let i=0;i<25;i++){let x=150+(i*317)%1900,y=120+(i*491)%1900;if(Math.hypot(x-world.w/2,y-world.h/2)<190)continue;ctx.fillStyle="#26333a";ctx.fillRect(x,y,95,78);ctx.fillStyle="#53605d";ctx.fillRect(x+7,y+7,81,64);ctx.fillStyle="#9a987f";for(let q=0;q<3;q++)ctx.fillRect(x+15+q*24,y+18,10,8);ctx.fillStyle="#18252a";ctx.fillRect(x+38,y+48,20,23)}
 // safe circle
 ctx.beginPath();ctx.arc(world.w/2,world.h/2,zoneRadius,0,Math.PI*2);ctx.strokeStyle="#9bcf79";ctx.lineWidth=4;ctx.setLineDash([14,10]);ctx.stroke();ctx.setLineDash([]);
 // supply crates
 for(const c of crates){ctx.fillStyle=c.type==="health"?"#b94e45":"#d1a44b";ctx.fillRect(c.x-11,c.y-11,22,22);ctx.strokeStyle="#f8e6b6";ctx.lineWidth=2;ctx.strokeRect(c.x-11,c.y-11,22,22);ctx.fillStyle="#172027";ctx.font="bold 13px sans-serif";ctx.textAlign="center";ctx.fillText(c.type==="health"?"+":"A",c.x,c.y+5)}
 // enemies
 for(const e of enemies){ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.angle);ctx.fillStyle="#a7443d";ctx.beginPath();ctx.arc(0,0,e.r,0,7);ctx.fill();ctx.fillStyle="#242a2b";ctx.fillRect(0,-5,25,10);ctx.restore();ctx.fillStyle="#171d1d";ctx.fillRect(e.x-16,e.y-25,32,4);ctx.fillStyle="#d75a4f";ctx.fillRect(e.x-16,e.y-25,32*e.hp/60,4)}
 // bullets
 for(const b of bullets){ctx.fillStyle=b.owner==="p"?"#ffd36e":"#f07854";ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,7);ctx.fill()}
 // particles
 for(const p of particles){ctx.globalAlpha=clamp(p.life*3,0,1);ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,4,4)}ctx.globalAlpha=1;
 // player
 ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.angle);ctx.fillStyle="#d6aa4d";ctx.beginPath();ctx.arc(0,0,player.r,0,7);ctx.fill();ctx.fillStyle="#24313a";ctx.fillRect(-2,-7,27,14);ctx.fillStyle="#f0d58c";ctx.fillRect(4,-4,13,8);ctx.restore();
 ctx.restore();
 // vignette
 let g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,"transparent");g.addColorStop(1,"#08110d66");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
function drawMenu(){ctx.fillStyle="#17231d";ctx.fillRect(0,0,W,H);for(let i=0;i<40;i++){let x=(i*173)%W,y=(i*97)%H;ctx.fillStyle="#344c3b";ctx.beginPath();ctx.arc(x,y,2+(i%4),0,7);ctx.fill()} }
function loop(t){if(state!=="playing")return;let dt=Math.min(.033,(t-last)/1000||.016);last=t;update(dt);drawWorld();raf=requestAnimationFrame(loop)}
function pointerPos(e){let r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
canvas.addEventListener("pointermove",e=>{let p=pointerPos(e);mouse.x=p.x;mouse.y=p.y});
canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"){mouse.down=true;let p=pointerPos(e);mouse.x=p.x;mouse.y=p.y}});
addEventListener("pointerup",()=>mouse.down=false);
addEventListener("keydown",e=>{keys[e.key]=true;if(e.key==="Escape")state==="playing"?pause():resume();if(e.key.toLowerCase()==="r")reloadGun()});
addEventListener("keyup",e=>keys[e.key]=false);
const stickArea=$("stickArea"),stick=$("stick");
function setJoy(e){let r=stickArea.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=42,l=Math.hypot(dx,dy);if(l>max){dx=dx/l*max;dy=dy/l*max}joy.x=dx/max;joy.y=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`}
stickArea.addEventListener("pointerdown",e=>{joy.active=true;joy.pointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setJoy(e)});
stickArea.addEventListener("pointermove",e=>{if(joy.active&&e.pointerId===joy.pointer)setJoy(e)});
function stopJoy(){joy.active=false;joy.x=joy.y=0;stick.style.transform="translate(0,0)"}
stickArea.addEventListener("pointerup",stopJoy);stickArea.addEventListener("pointercancel",stopJoy);
$("fireBtn").addEventListener("pointerdown",e=>{e.preventDefault();shoot();fireHold=true});let fireHold=false;$("fireBtn").addEventListener("pointerup",()=>fireHold=false);$("fireBtn").addEventListener("pointercancel",()=>fireHold=false);
const oldUpdate=update; // hold-to-fire on mobile
const originalLoop=loop;
$("playBtn").onclick=start;$("againBtn").onclick=start;$("resumeBtn").onclick=resume;$("pauseBtn").onclick=pause;$("reloadBtn").onclick=reloadGun;$("quitBtn").onclick=toMenu;$("menuBtn").onclick=toMenu;
$("howBtn").onclick=()=>help.classList.remove("hidden");$("closeHelp").onclick=()=>help.classList.add("hidden");
drawMenu();
// fire held mobile via small frame ticker
setInterval(()=>{if(state==="playing"&&fireHold)shoot()},90);
// PWA install
let deferredPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").hidden=false});
$("installBtn").onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installBtn").hidden=true};
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();