import {LEVELS,REGIONS,HEROES,WEAPONS,FORMS} from './campaign.js';
export {LEVELS,REGIONS,HEROES,WEAPONS,FORMS};
export const FLOOR=850, GRAVITY=1700;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const overlaps=(a,b)=>a.x+a.w>b.x&&a.x<b.x+b.w&&a.y+a.h>b.y&&a.y<b.y+b.h;
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const CHAPTERS=['سوق ومظلات','طريق البلكونات','ورشة الآليات','ساحة الحراس','ممر الحبال','بوابة الحي','أسطح متحركة','الطريق الأخير'];
const GOALS=['هات شارة الطريق العالي','شغّل مفتاحَي البوابة بـ E','هزم حراس الساحة','اجمع مفاتيح الممر الثلاثة','شغّل لوحة الطريق بالمغناطيس أو E','هات الشارة وافتح المخرج'];
const enemyNames=['العدّاء الخاطف','حارس الدرع','رامي الأسطح','المخرب التقني','روبوت الدورية','الدرون الكشاف','كلب الحراسة','غراب الممرات'];
export function makeLevel(id){
 const meta=LEVELS[clamp(Math.floor(id)||0,0,47)], r=rng(meta.seed), l={...meta};
 Object.assign(l,{platforms:[],ladders:[],ropes:[],coins:[],crates:[],enemies:[],hazards:[],badges:[],checkpoints:[],sections:[],switches:[],potions:[],boosts:[],signs:[],gaps:[],npcs:[],boss:null,startX:150,startY:FLOOR-100,top:0});
 const add=(x,y,w=200,kind='roof',extra={})=>{const p={x,y,w,h:kind==='ground'?380:30,kind,baseX:x,baseY:y,phase:r()*6,...extra};l.platforms.push(p);return p};
 const coin=(x,y,kind='gold',group=-1)=>l.coins.push({x,y,kind,group,got:false});
 const enemy=(x,type,section=0,y=FLOOR)=>{const e={id:l.enemies.length,x,y,w:[58,66,60,62,66,62,82,64][type],h:[106,115,108,112,102,62,66,65][type],type,name:enemyNames[type],origin:x,baseY:y,vx:(r()<.5?-1:1)*(type===0?95:type===6?110:52),face:-1,health:type===1?4:type===4?3:type===3?3:2,maxHp:type===1?4:3,dead:false,cooldown:0,attackTimer:1+r()*2,stun:0,telegraph:0,phase:r()*6,section,shot:0};l.enemies.push(e);return e};
 const checkpoint=(x,y=FLOOR)=>l.checkpoints.push({x,y,hit:false});
 if(meta.mode==='boss'){
  l.length=6000;l.endX=5700;l.arena={left:2600,right:5550};add(0,FLOOR,l.length+500,'ground');
  add(3000,690,240);add(5000,690,240);add(3980,580,240,'moving',{travel:120});
  l.ladders.push({x:3070,y:690,w:48,h:160},{x:5080,y:690,w:48,h:160});
  for(let x=300;x<2400;x+=200)coin(x,FLOOR-48);
  checkpoint(2350);l.npcs.push({x:650,y:FLOOR,type:0,text:'الزعيم مستنيك… راقب العلامة قبل كل ضربة!'});
  const hp=24+meta.region*3;l.boss={kind:meta.region,x:4480,y:FLOOR,w:380,h:340,home:4480,hp,maxHp:hp,phase:0,phases:3,timer:0,mode:'idle',cooldown:0,active:false,dead:false,cycle:0,dir:-1,weak:0,chargeX:3600,phaseIntro:0,shield:false};
  for(const x of [2850,5400])l.switches.push({x,y:FLOOR-70,on:false,boss:true});
  return l;
 }
 if(meta.mode==='tower'){
  l.length=1800;l.endX=900;l.top=-34650;add(0,FLOOR,1800,'ground');let y=FLOOR,x=600;
  for(let i=0;i<320;i++){y-=110;const nx=clamp(x+(r()<.5?-1:1)*(95+r()*75),150,1400);add(nx,y,210+(i%7===0?110:0),i%9===4?'moving':'roof',{travel:40});if(i%2===0)coin(nx+95,y-45);if(i%8===5)enemy(nx+100,7,0,y-170);if(i%26===0)checkpoint(nx+60,y);if(i%11===0)l.boosts.push({x:nx+55,y:y-28,kind:'spring'});x=nx}
  l.endY=y-60;l.endX=x+90;l.sections=[{name:'برج الغسيل',objective:'اطلع فوق الأسطح ووصل للنجمة الكبيرة',x:0,end:1800,complete:false}];
  l.badges.push({x:l.endX,y:l.endY,got:false,section:0});return l;
 }
 if(meta.mode==='race'){
  l.length=172000;l.endX=l.length-250;add(0,FLOOR,l.length+500,'ground');
  for(let x=1800,i=0;x<l.length-1500;x+=900,i++){
   if(i%4===0)l.hazards.push({x,y:FLOOR-70,w:85,h:70,type:'barrier',lane:i%3,phase:r()*6});
   else if(i%5===0)l.hazards.push({x,y:FLOOR-18,w:200,h:18,type:'oil',phase:0});
   if(i%3===0)l.boosts.push({x:x+260,y:FLOOR-35,kind:'nitro'});
   for(let j=0;j<3;j++)coin(x+100+j*65,FLOOR-90-(i%3)*15);
  }
  for(let x=28000;x<l.length;x+=28000)checkpoint(x);
  l.rivals=[{x:-200,speed:435,type:0},{x:650,speed:460,type:1},{x:1250,speed:475,type:2}];for(let x=6500;x<l.length-2000;x+=7200)l.boosts.push({x,y:FLOOR-26,kind:'spring'});l.sections=Array.from({length:3},(_,i)=>({name:['انطلاق بين العمارات','اختصار وسباق','خط النهاية'][i],objective:'وجّه العربية واتجنب العوائق… نطّ أو استخدم دفعة E',x:i*l.length/3,end:(i+1)*l.length/3,complete:false}));return l;
 }
 const isTank=meta.mode==='tank', isArena=meta.mode==='arena', isBonus=meta.mode==='bonus';
 const count=isArena?3:isBonus?3:meta.mode==='chase'?5:meta.mode==='transform'?6:meta.large?8:6;
 const size=isTank?12000:isArena?5000:isBonus?7000:meta.mode==='chase'?13500:16000;
 l.length=count*size;l.endX=l.length-250;
 for(let s=0;s<count;s++){
  const x0=s*size,x1=(s+1)*size,kind=isArena?2:isBonus?s%3:((s+meta.worldStage+meta.region)%6), goalX=x1-1250;
  const sec={x:x0,end:x1-200,index:s,name:(s+1)+' / '+count+' — '+CHAPTERS[(s+meta.worldStage)%8],kind,objective:isTank?'حطّم الحواجز الآلية وفعّل محطة الطريق بـ E':isArena?'شغّل اللوحة ثم خلّص ٣ موجات وافتح البوابة':isBonus?'اجمع الدهب وافتح الصندوق اللامع':GOALS[kind],complete:false,targets:[],kills:0,wave:isArena?0:-1};l.sections.push(sec);
  const gaps=[];if(!isTank&&!isArena)for(let n=1;n<=5;n++){const gx=x0+1000+n*(size-2200)/6;gaps.push({x:gx,w:130+Math.floor(r()*40)})}
  let cursor=x0;for(const g of gaps){add(cursor,FLOOR,g.x-cursor,'ground');cursor=g.x+g.w;l.gaps.push(g);add(g.x-150,735,120,'stone');add(g.x+g.w+25,725,130,'stone');l.ropes.push({x:g.x+60,y:410,length:335,phase:r()*6})}add(cursor,FLOOR,x1-cursor+20,'ground');
  for(let n=0;n<(isArena?5:12);n++){
   const x=x0+500+n*(size-1800)/(isArena?5:12), variant=(n+s+meta.region)%5;
   add(x,735,175,'stone');add(x+200,625,260,variant===2?'moving':'roof',{travel:48});
   l.ladders.push({x:x+280,y:625,w:46,h:225});
   if(variant===1||variant===3){add(x+320,510,200,'ledge');l.ladders.push({x:x+375,y:510,w:44,h:115})}
   for(let j=0;j<4;j++)coin(x+215+j*52,580);
   if(!isBonus){const type=(n+meta.region+s)%Math.min(8,meta.region+4);enemy(x+640,type,s);if(n%4===2)enemy(x+350,5,s,640)}
   if(n%2===0){l.crates.push({x:x+100,y:FLOOR-60,w:60,h:60,type:n%7===6?'hazard':'normal',dead:false});coin(x+120,FLOOR-45)}
   if(n%4===3&&!isArena)l.hazards.push({x:x+910,y:FLOOR-20,w:85,h:20,type:variant%2?'steam':'spikes',phase:r()*6});
  }
  for(let x=x0+230;x<x1-400;x+=220)if(!gaps.some(g=>x>g.x-25&&x<g.x+g.w+25))coin(x,FLOOR-48);
  const objectiveRoof=add(goalX-180,625,520,'roof');l.ladders.push({x:goalX+45,y:625,w:46,h:225});
  if(isTank){l.switches.push({x:goalX,y:FLOOR-65,on:false,section:s});sec.targets.push({type:'switch',index:l.switches.length-1});for(let n=0;n<3;n++)enemy(goalX-650-n*700,4,s)}
  else if(isArena){l.switches.push({x:x0+1300,y:FLOOR-65,on:false,section:s,startWave:true});sec.targets.push({type:'waves'});sec.name='ساحة '+(s+1)+' — '+['الإشارة','البلكونات','الطريق المفتوح'][s]}
  else if(isBonus){l.badges.push({x:goalX,y:580,got:false,section:s});sec.targets.push({type:'badge',index:l.badges.length-1});sec.kind=0}
  else if(kind===0||kind===5){l.badges.push({x:goalX,y:580,got:false,section:s});sec.targets.push({type:'badge',index:l.badges.length-1})}
  else if(kind===1||kind===4){for(let n=0;n<2;n++){l.switches.push({x:goalX-600+n*600,y:n===0?FLOOR-65:570,on:false,section:s});sec.targets.push({type:'switch',index:l.switches.length-1})}}
  else if(kind===2){for(let n=0;n<3;n++){const e=enemy(goalX-500+n*210,[1,4,0][n],s);e.guard=true;sec.targets.push({type:'enemy',index:e.id})}}
  else{add(goalX-520,625,380,'roof');l.ladders.push({x:goalX-430,y:625,w:46,h:225});for(let n=0;n<3;n++){l.badges.push({x:goalX-550+n*230,y:n===1?580:FLOOR-80,got:false,section:s});sec.targets.push({type:'badge',index:l.badges.length-1})}}
  if(s>0)checkpoint(x0+120);
  l.signs.push({x:x0+1750,y:FLOOR,text:REGIONS[meta.region].name,sub:sec.name});
  if(s===0||s%2===0)l.npcs.push({x:x0+380,y:FLOOR,type:s===0?meta.region%4:4+(s%4===0?0:1),text:s===0?'يلا بينا! '+sec.objective:'نقطة استراحة… والطريق اللي جاي فيه مفاجآت.'});
  if(meta.mode==='transform'||meta.mode==='chase'||(meta.region>=3&&s%3===1)){
   const form=meta.mode==='chase'?(s%2===0?2:1):(s+meta.region)%4;
   l.potions.push({x:x0+1000,y:FLOOR-55,form,taken:false,seconds:85});
   l.potions.push({x:x0+size*.62,y:FLOOR-55,form,taken:false,seconds:85});
  }
  if(isTank)l.boosts.push({x:goalX-1200,y:FLOOR-40,kind:'repair'});
 }
 l.npcs.push({x:80,y:FLOOR,type:4,text:'بابا محمد: يلا يا سكاكر… الحكاية لسه في أولها!'},{x:1050,y:FLOOR,type:5,text:'ماما: شاطرين يا حبايبي! خدوا نفس وكمّلوا.'});l.chase=meta.mode==='chase';return l;
}

export class Game{
 constructor(id=0,hero='layla',options={}){
  this.hero=HEROES[hero]?hero:'layla';this.options=options;this.assist=options.difficulty==='family';this.difficulty=options.difficulty||'adventure';this.weaponLevels=options.weapons||[1,1,0,0,0,0];this.load(id);
 }
 load(id){
  this.level=makeLevel(id);const l=this.level;this.player={x:l.startX,y:l.startY,w:46,h:100,vx:0,vy:0,face:1,ground:true,air:0,hp:HEROES[this.hero].hp,wounds:0,inv:1.2,attack:0,spin:0,spinCooldown:0,throwCooldown:0,climb:false,rope:null,ropeTime:0,grabCooldown:0,form:null,formTime:0,dash:0,heat:0,boost:0,lane:1,hit:0,landSquash:0,drop:0};
  this.events=[];this.keys={left:false,right:false,up:false,down:false,fire:false};this.state='playing';this.elapsed=0;this.candies=0;this.score=0;this.broken=0;this.badgeCount=0;this.sectionIndex=0;this.jumpBuffer=0;this.coyote=.12;this.projectiles=[];this.dangers=[];this.effects=[];this.checkpoint={x:l.startX,y:l.startY};this.auto=false;this.weapon=0;this.ammo=100;this.cooldowns={};this.hitstop=0;this.slow=0;this.combo=0;this.comboTime=0;this.chaserX=-900;this.windY=FLOOR+800;this.waveTimer=0;this.lastGate=-99;this.cameraZoom=1;this.timeScale=1;this.vehicle=l.mode==='race'?'car':l.mode==='tank'?'tank':null;this.rivals=l.rivals?.map(r=>({...r}))||[];this.rank=4;this.escort=this.vehicle==='tank'?{x:-150,hp:6,maxHp:6,inv:0}:null;
 }
 emit(type,data={}){this.events.push({type,...data})}
 get section(){return this.level.sections[Math.min(this.sectionIndex,this.level.sections.length-1)]||null}
 get objective(){if(this.level.boss){const b=this.level.boss;return b.dead?'الطريق اتفتح… وصل للبوابة':b.active?['راقب التحذير… واضرب وقت ظهور القلب','الطور '+(b.phase+1)+' / ٣ — '+(b.mode==='exposed'?'القلب مكشوف! اضرب دلوقتي':'اتحرك واتجنب الهجوم')][b.active?1:0]:'ادخل الساحة واستعد للزعيم'}const sec=this.section;if(!sec)return 'وصل للبوابة';if(this.level.mode==='tower')return sec.objective+' · '+Math.max(0,Math.floor((FLOOR-this.player.y-this.player.h)/110))+' / ٣٢٠';if(this.level.mode==='arena')return sec.wave?'الموجة '+sec.wave+' / ٣ — هزم الخصوم وافتح الطريق':sec.objective;const all=sec.targets||[],done=all.filter(t=>t.type==='badge'?this.level.badges[t.index].got:t.type==='switch'?this.level.switches[t.index].on:t.type==='enemy'?this.level.enemies[t.index].dead:false).length;return sec.objective+(all.length?' · '+done+' / '+all.length:'')}
 swap(){if(this.player.form||this.player.rope)return false;const p=this.player;this.hero=this.hero==='layla'?'layali':'layla';p.hp=Math.max(1,HEROES[this.hero].hp-p.wounds);this.emit('swap',{hero:this.hero});return true}
 jump(){if(this.state==='playing')this.jumpBuffer=.16}
 releaseJump(){const p=this.player;if(p.vy< -250&&p.form!=='falcon')p.vy*=.63}
 selectWeapon(index){if(this.weaponLevels[index]>0){this.weapon=index;this.emit('weaponSwitch',{weapon:index});return true}return false}
 cycleWeapon(){for(let n=1;n<=6;n++){const id=(this.weapon+n)%6;if(this.weaponLevels[id]>0){this.selectWeapon(id);return}}}
 attack(){
  const p=this.player;if(this.state!=='playing'||p.spinCooldown>0)return;
  p.spin=.32;p.attack=.28;p.spinCooldown=(this.weaponLevels[1]||1)>=2?.38:.44;this.emit('spin',{weapon:1});
  for(const e of this.level.enemies)if(!e.dead&&Math.abs(e.x+e.w/2-p.x-p.w/2)<HEROES[this.hero].range+e.w/2+Math.max(0,(this.weaponLevels[1]||1)-1)*18&&Math.abs(e.y-e.h/2-p.y-p.h/2)<120){this.damageEnemy(e,HEROES[this.hero].damage+Math.max(0,(this.weaponLevels[1]||1)-1),1);if(this.weaponLevels[1]>=3){e.x+=p.face*35;e.stun=Math.max(e.stun,.55)}}
  for(const c of this.level.crates)if(!c.dead&&Math.abs(c.x-p.x)<150&&Math.abs(c.y-p.y)<140)this.breakCrate(c);
  for(const q of this.projectiles)if(q.enemy&&Math.hypot(q.x-p.x,q.y-p.y-50)<150){q.enemy=false;q.hit=new Set();q.damage=2;q.maxLife=1.8;q.grade=1;q.vx=-q.vx*1.4;q.vy=-80;q.life=1.8;this.emit('parry',{x:q.x,y:q.y})}
  this.tryHitBoss(2+(this.weaponLevels[1]||1),p.x+p.face*90,p.y+50,150);
 }
 throw(){
  const p=this.player;if(this.state!=='playing'||p.throwCooldown>0)return;
  if(this.vehicle==='tank'){if(p.heat>88){this.emitLimited('overheat',1.5);return}p.heat+=18;p.throwCooldown=.42;this.launch(5,p.face*740,-180,4,2.2);this.emit('shot',{weapon:5,tank:true});return}
  if(this.vehicle==='car'){this.ability();return}
  const w=WEAPONS[this.weapon],grade=this.weaponLevels[this.weapon]||1;
  if(w.key==='staff'){this.attack();return}
  p.attack=.3;p.throwCooldown=w.cooldown*(grade===3?.85:1);
  const aim=this.aim();this.launch(this.weapon,Math.cos(aim)*w.speed,Math.sin(aim)*w.speed,w.damage+(grade-1)*.7,w.key==='boomerang'?(grade>=2?1.9:1.5):w.key==='light'?1.3:1.6,grade);
  if(w.key==='foam'&&grade>=2)this.launch(this.weapon,Math.cos(aim+.15)*w.speed,Math.sin(aim+.15)*w.speed,1,1.5,grade);
  if(w.key==='magnet'){for(const c of this.level.coins)if(!c.got&&Math.hypot(c.x-p.x,c.y-p.y)<600){c.x+=(p.x-c.x)*.6;c.y+=(p.y+40-c.y)*.6}for(const s of this.level.switches)if(!s.on&&Math.hypot(s.x-p.x,s.y-p.y)<550){s.on=true;this.emit('switch',{x:s.x,y:s.y})}}
  this.emit('shot',{weapon:this.weapon});
 }
 aim(){const p=this.player;let angle=p.face<0?Math.PI:0;if(this.keys.up)angle=p.face<0?-Math.PI*.72:-Math.PI*.28;else if(this.keys.down)angle=p.face<0?Math.PI*.8:Math.PI*.2;else{const targets=this.level.enemies.filter(e=>!e.dead&&(e.x-p.x)*p.face>0&&Math.abs(e.x-p.x)<780&&Math.abs(e.y-e.h/2-p.y-45)<240);if(targets.length){targets.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));const e=targets[0];angle=Math.atan2(e.y-e.h/2-(p.y+45),e.x+e.w/2-(p.x+23))}const b=this.level.boss;if(b?.active&&!b.dead&&b.mode==='exposed')angle=Math.atan2(b.y-b.h*.45-p.y-45,b.x-(p.x+23))}return angle}
 launch(weapon,vx,vy,damage,life,grade=1){const p=this.player;this.projectiles.push({x:p.x+p.w/2+p.face*48,y:p.y+44,vx,vy,life,maxLife:life,weapon,grade,damage,enemy:false,hit:new Set(),r:weapon===5?13:weapon===3?(grade>=3?29:18):9,returning:false,remainingHits:weapon===5?(grade>=2?3:1):weapon===0?(grade>=2?2:1):weapon===4?3:1})}
 ability(){
  const p=this.player;if(this.cooldowns.ability>0)return;
  if(!this.vehicle&&this.level.switches.some(s=>!s.on&&Math.hypot(s.x-(p.x+23),s.y-(p.y+50))<155)){this.interact();return}
  if(this.vehicle==='car'){if(p.boost<=0){p.boost=2.2;this.cooldowns.ability=6;this.emit('boost')}return}
  if(p.form==='cat'){p.dash=.45;p.inv=.5;this.cooldowns.ability=1.7;this.emit('dash')}
  else if(p.form==='turtle'){p.dash=.55;p.inv=.8;this.cooldowns.ability=1.2;this.attack();this.emit('guard')}
  else if(p.form==='falcon'){p.vy=700;p.dash=.3;this.cooldowns.ability=1;this.emit('dash')}
  else if(p.form==='monkey'){p.vy=-780;p.ground=false;this.cooldowns.ability=1.5;this.attack()}
  else this.interact();
 }
 interact(){const p=this.player;let used=false;
  for(const s of this.level.switches){if(!s.on&&Math.hypot(s.x-(p.x+23),s.y-(p.y+50))<155){s.on=true;used=true;this.emit('switch',{x:s.x,y:s.y});if(s.startWave&&this.section){this.section.wave=1;this.spawnWave(this.section)}if(s.boss&&this.level.boss){this.level.boss.weak=2.8;this.level.boss.mode='exposed';this.level.boss.shield=false}}}
  for(const n of this.level.npcs)if(Math.abs(n.x-p.x)<180){this.emit('dialogue',{text:n.text,npc:n.type});if(n.type>=4){p.hp=HEROES[this.hero].hp;p.wounds=0;this.emit('heal')}used=true}
  if(!used&&!p.ground)this.tryGrab();return used;
 }
 tryGrab(){const p=this.player;if(p.grabCooldown>0)return;if(p.rope){this.detach();return}for(const r of this.level.ropes){const a=Math.sin(this.elapsed*1.5+r.phase)*.65,rx=r.x+Math.sin(a)*r.length,ry=r.y+Math.cos(a)*r.length;if(Math.hypot(p.x+23-rx,p.y+25-ry)<115){p.rope=r;p.ropeTime=.2;p.ground=false;p.climb=false;this.emit('grab');return}}}
 detach(){const p=this.player;if(!p.rope)return;const r=p.rope,a=Math.sin(this.elapsed*1.5+r.phase)*.65;const v=Math.cos(this.elapsed*1.5+r.phase)*.975*r.length;p.vx=clamp(Math.cos(a)*v,-480,480);if(Math.abs(p.vx)<180)p.vx=p.face*260;p.vy=-680;p.rope=null;p.grabCooldown=.6;p.air=0;this.jumpBuffer=0;this.emit('jump')}
 transform(form,seconds=85){const p=this.player;p.form=FORMS[form]?.key||null;p.formTime=seconds;this.emit('transform',{form:p.form,x:p.x,y:p.y})}
 hurt(message='خد بالك من الحركة دي!',damage=1){const p=this.player;if(p.inv>0||this.state!=='playing')return;const take=this.assist?.5:this.difficulty==='challenge'?damage*1.5:damage;p.hp=Math.max(0,p.hp-take);p.wounds+=take;p.inv=this.assist?2.3:1.5;p.hit=.3;p.vx=-p.face*140;this.combo=0;this.hitstop=.065;this.emit('hurt',{message,x:p.x+23,y:p.y+50});if(p.hp<=0){this.state='lost';this.emit('lose')}}
 respawn(){this.hurt('نرجع لنقطة الحفظ… ونحاول تاني!');if(this.state!=='playing')return;Object.assign(this.player,{x:this.checkpoint.x,y:this.checkpoint.y,vx:0,vy:0,inv:2,rope:null,climb:false,form:null,formTime:0});this.chaserX=this.player.x-1200;if(this.escort){this.escort.x=this.player.x-320;this.escort.hp=6}this.emit('respawn')}
 breakCrate(c){if(c.dead)return;c.dead=true;if(c.type==='hazard'){this.hurt('الصندوق الأحمر خطر!');this.emit('impact',{x:c.x+30,y:c.y+30,color:'#ff766f',strength:4});return}this.broken++;this.candies+=4;this.score+=60;this.emit('break',{x:c.x+30,y:c.y+30})}
 damageEnemy(e,damage,weapon=-1){if(e.dead||e.cooldown>0)return;const p=this.player;
  if(e.type===1&&!e.shieldBroken&&weapon!==4&&weapon!==1&&(p.x-e.x)*e.face>0&&e.stun<=0){this.emit('blocked',{x:e.x+e.w/2,y:e.y-e.h/2});e.cooldown=.12;return}
  e.health-=damage;e.cooldown=.2;e.stun=weapon===3?2.5:weapon===4?.8:.17;e.x+=p.face*10;this.hitstop=Math.max(this.hitstop,weapon===5?.065:.035);this.emit('enemyHit',{x:e.x+e.w/2,y:e.y-e.h/2,weapon,damage});if(e.health<=0)this.kill(e);
 }
 kill(e){if(e.dead)return;e.dead=true;this.score+=100;this.combo++;this.comboTime=3;this.candies+=2;this.emit('enemy',{x:e.x+e.w/2,y:e.y-e.h/2,type:e.type,combo:this.combo})}
 spawnWave(sec){const r=rng(this.level.seed+sec.wave*13);for(let i=0;i<5+sec.wave;i++){const x=sec.x+1400+i*390;this.level.enemies.push({id:this.level.enemies.length,x,y:FLOOR,w:64,h:106,type:(i+sec.wave+this.level.region)%8,health:3+sec.wave,maxHp:3+sec.wave,origin:x,baseY:FLOOR,vx:50,face:-1,dead:false,cooldown:0,stun:0,attackTimer:2+r()*2,telegraph:0,phase:r()*6,section:sec.index,wave:sec.wave,guard:true})}this.emit('wave',{wave:sec.wave})}
 completeSections(){const sec=this.section;if(!sec||this.level.mode==='tower'||this.level.mode==='race')return;let ready=false;
  if(this.level.mode==='arena'){if(sec.wave>0){const alive=this.level.enemies.some(e=>!e.dead&&e.section===sec.index&&e.wave===sec.wave);if(!alive){if(sec.wave<3){sec.wave++;this.spawnWave(sec)}else ready=true}}}
  else ready=sec.targets.every(t=>t.type==='badge'?this.level.badges[t.index].got:t.type==='switch'?this.level.switches[t.index].on:t.type==='enemy'?this.level.enemies[t.index].dead:true);
  if(ready&&!sec.complete){sec.complete=true;this.score+=300;this.emit('sectionClear',{section:sec.index,name:sec.name})}
  const p=this.player;if(p.x+p.w>sec.end){if(sec.complete){if(this.sectionIndex<this.level.sections.length-1){this.sectionIndex++;const nextCp=this.level.checkpoints.find(c=>c.x>sec.end&&c.x<sec.end+700);if(nextCp){nextCp.hit=true;this.checkpoint={x:nextCp.x,y:nextCp.y-p.h};p.hp=HEROES[this.hero].hp;p.wounds=0;this.emit('checkpoint',{x:nextCp.x,y:nextCp.y})}this.emit('chapter',{section:this.sectionIndex,name:this.section.name,objective:this.section.objective})}}else{p.x=sec.end-p.w;p.vx=0;if(this.elapsed-this.lastGate>4){this.lastGate=this.elapsed;this.emit('gate',{message:sec.objective})}}}
 }
 step(dt){
  if(this.state!=='playing')return;dt=Math.min(dt,1/30);if(this.hitstop>0){this.hitstop-=dt;return}this.elapsed+=dt;
  const p=this.player,l=this.level,cfg=HEROES[this.hero];this.jumpBuffer-=dt;this.coyote-=dt;this.comboTime-=dt;if(this.comboTime<=0)this.combo=0;
  for(const k of ['inv','spin','spinCooldown','throwCooldown','attack','grabCooldown','hit','landSquash','boost','dash','drop'])p[k]=Math.max(0,p[k]-dt);for(const k in this.cooldowns)this.cooldowns[k]=Math.max(0,this.cooldowns[k]-dt);p.heat=Math.max(0,p.heat-dt*18);
  if(p.form){p.formTime=Math.max(0,p.formTime-dt);if(p.formTime<=0&&p.ground){p.form=null;this.emit('revert',{x:p.x,y:p.y})}}
  if(this.keys.fire)this.throw();
  let direction=(this.keys.right||this.auto?1:0)-(this.keys.left?1:0),oldX=p.x,oldY=p.y,wasGround=p.ground,held=false;
  if(direction)p.face=direction;
  if(this.vehicle==='car'){direction=this.keys.left?.2:this.keys.right?1:.75;p.face=1;this.sectionIndex=Math.min(2,Math.floor(p.x/(l.length/3)));}
  if(this.keys.up&&!p.rope&&!this.vehicle){const ladder=l.ladders.find(a=>Math.abs(p.x+23-(a.x+a.w/2))<42&&p.y+p.h>a.y-9&&p.y<a.y+a.h);if(ladder&&!direction){p.climb=true;p.x=ladder.x+ladder.w/2-23}else if(!p.ground&&p.form==='monkey')this.tryGrab()}
  if(p.rope){p.ropeTime-=dt;const r=p.rope,a=Math.sin(this.elapsed*1.5+r.phase)*.65;p.x=r.x+Math.sin(a)*r.length-23;p.y=r.y+Math.cos(a)*r.length-25;p.vx=0;p.vy=0;if(this.jumpBuffer>0&&p.ropeTime<=0)this.detach();else held=true}
  if(p.climb){const a=l.ladders.find(a=>Math.abs(p.x+23-a.x-a.w/2)<45&&p.y+p.h>=a.y-10&&p.y<=a.y+a.h);if(direction||this.jumpBuffer>0||!a)p.climb=false;else{p.vx=p.vy=0;p.y+=((this.keys.down?1:0)-(this.keys.up?1:0))*(p.form==='monkey'?330:230)*dt;p.ground=false;if(p.y+p.h<=a.y+8){p.y=a.y-p.h;p.climb=false;p.ground=true;this.coyote=.12}held=true}}
  if(!held){let speed=this.vehicle==='car'?(p.boost>0?780:560):this.vehicle==='tank'?245:p.form==='cat'?(p.dash>0?850:490):p.form==='turtle'?210:p.form==='monkey'?380:cfg.speed;
   if(p.dash>0&&p.form==='cat')direction=p.face;
   p.vx+=(direction*speed-p.vx)*Math.min(1,dt*(p.ground?12:6));if(!direction&&Math.abs(p.vx)<2)p.vx=0;
   if(this.jumpBuffer>0&&this.keys.down&&p.ground&&l.platforms.some(a=>a.kind!=='ground'&&Math.abs(p.y+p.h-a.y)<12&&p.x+p.w>a.x&&p.x<a.x+a.w)){p.drop=.27;p.y+=15;p.vy=120;p.ground=false;this.jumpBuffer=0;this.coyote=0}
   if(this.jumpBuffer>0){if(p.ground||this.coyote>0){p.vy=-(this.vehicle==='car'?570:this.vehicle==='tank'?400:p.form==='monkey'?790:cfg.jump);p.ground=false;p.air=0;this.coyote=0;this.jumpBuffer=0;this.emit('jump',{x:p.x,y:p.y+p.h})}else if(!this.vehicle&&p.air<1&&true){p.vy=this.hero==='layla'?-650:-610;p.air++;this.jumpBuffer=0;this.emit('jump',{double:true,x:p.x,y:p.y+100})}}
   let grav=GRAVITY;if(p.form==='falcon'&&this.keys.up&&p.vy>0){grav=210;p.vy=Math.min(p.vy,100)}
   p.x=clamp(p.x+p.vx*dt,20,l.length+40);p.vy+=grav*dt;p.y+=p.vy*dt;p.ground=false;
   for(const a of l.platforms){if(Math.abs(a.x-p.x)>a.w+1500)continue;const prev=a.x;if(a.kind==='moving')a.x=a.baseX+Math.sin(this.elapsed*1.1+a.phase)*(a.travel||48);if((a.kind==='ground'||p.drop<=0)&&p.vy>=0&&oldY+p.h<=a.y+9&&p.y+p.h>=a.y&&p.x+p.w>a.x+3&&p.x<a.x+a.w-3){p.y=a.y-p.h;p.vy=0;p.ground=true;p.air=0;this.coyote=.12;if(a.kind==='moving')p.x+=a.x-prev}}
   if(!wasGround&&p.ground){p.landSquash=.15;this.emit('land',{x:p.x+23,y:p.y+p.h,strength:Math.min(1,Math.abs(oldY-p.y)/25+.2)})}
  }
  for(const c of l.crates){if(c.dead||Math.abs(c.x-p.x)>240)continue;if(overlaps(p,c)){if(p.vy>0&&oldY+p.h<=c.y+10){this.breakCrate(c);p.vy=-450}else if(p.spin>0||this.vehicle){this.breakCrate(c)}else if(c.type==='hazard')this.breakCrate(c);else if(oldX+p.w<=c.x+8){p.x=c.x-p.w;p.vx=0}else if(oldX>=c.x+c.w-8){p.x=c.x+c.w;p.vx=0}}}
  const collectRange=this.vehicle?115:p.form==='turtle'?85:74;
  for(const c of l.coins)if(!c.got&&Math.abs(c.x-p.x)<130&&Math.hypot(p.x+23-c.x,p.y+50-c.y)<collectRange){c.got=true;this.candies++;this.score+=10;this.emit('coin',{x:c.x,y:c.y})}
  for(const b of l.badges)if(!b.got&&Math.abs(b.x-p.x)<130&&Math.hypot(p.x+23-b.x,p.y+45-b.y)<95){b.got=true;this.badgeCount++;this.score+=200;this.emit('badge',{x:b.x,y:b.y,count:this.badgeCount});if(l.mode==='tower'){this.state='won';this.emit('win')}}
  for(const a of l.potions)if(!a.taken&&Math.hypot(p.x+23-a.x,p.y+50-a.y)<100){a.taken=true;this.transform(a.form,a.seconds)}
  for(const a of l.boosts)if(Math.abs(p.x-a.x)<105&&Math.abs(p.y+100-a.y)<130&&(a.cooldown||0)<this.elapsed){a.cooldown=this.elapsed+5;if(a.kind==='spring'){p.vy=-890;p.ground=false;this.emit('spring')}else if(a.kind==='nitro'){p.boost=2;this.emit('boost')}else{p.hp=cfg.hp;p.wounds=0;this.emit('repair')}}
  if(this.vehicle==='car'){for(const r of this.rivals)r.x+=r.speed*(.94+Math.sin(this.elapsed*.3+r.type)*.08)*dt;this.rank=1+this.rivals.filter(r=>r.x>p.x).length;for(const r of this.rivals)if(Math.abs(r.x-p.x)<105&&p.ground)p.vx*=.995}
  if(this.escort){this.escort.inv=Math.max(0,this.escort.inv-dt);const target=p.x-320;this.escort.x+=(target-this.escort.x)*Math.min(1,dt*1.2)}
  this.stepEnemies(dt,oldY);
  for(const h of l.hazards){if(Math.abs(h.x-p.x)>160)continue;const active=h.type!=='steam'||Math.sin(this.elapsed*2+h.phase)>.25;if(active&&overlaps(p,h)){if(h.type==='oil'){p.vx*=.97;this.emitLimited('skid',1)}else{this.hurt(h.type==='steam'?'استنى البخار يهدى!':this.vehicle?'خد بالك من الحواجز!':'نط فوق العائق!');if(this.vehicle)p.vx*=.4}}}
  for(const cp of l.checkpoints)if(!cp.hit&&(l.mode==='tower'?p.y+p.h<cp.y+10&&Math.abs(p.x-cp.x)<250:p.x>cp.x-20&&p.ground)){cp.hit=true;this.checkpoint={x:cp.x,y:cp.y-p.h};p.hp=cfg.hp;p.wounds=0;this.ammo=100;this.emit('checkpoint',{x:cp.x,y:cp.y})}
  this.stepProjectiles(dt);this.stepDangers(dt);if(l.boss&&!l.boss.dead)this.stepBoss(dt);
  this.completeSections();
  if(l.chase){this.chaserX+=this.elapsed>3?Math.max(250,p.vx*.83)*dt:0;if(this.chaserX>p.x-130){this.hurt('الماكينة قربت… بسرعة!');this.chaserX=p.x-900}}
  if(l.mode==='tower'){this.windY=Math.min(this.windY,p.y+1100);if(p.y>this.windY){this.respawn();this.windY=this.checkpoint.y+1100}}
  else if(p.y>1150){this.respawn();return}
  if(l.mode!=='tower'&&p.x>l.endX-35){if(l.boss&&!l.boss.dead){p.x=l.endX-45}else if(!l.sections.length||l.mode==='race'||l.sections.every(s=>s.complete)){this.state='won';this.score+=1000;this.emit('win')}}
 }
 emitLimited(type,delay,data={}){if((this.cooldowns[type]||0)<=0){this.cooldowns[type]=delay;this.emit(type,data)}}
 stepEnemies(dt,oldY){const p=this.player,l=this.level;
  for(const e of l.enemies){if(e.dead||Math.abs(e.x-p.x)>1700)continue;e.cooldown=Math.max(0,e.cooldown-dt);e.stun=Math.max(0,e.stun-dt);e.attackTimer-=dt;const dx=p.x-e.x;if(e.type!==1||e.attackTimer<.6)e.face=dx<0?-1:1;
   if(e.stun<=0){
    if(e.type===5||e.type===7){e.y=(e.baseY??(e.type===5?FLOOR-260:FLOOR-210))+(e.baseY===FLOOR?(e.type===5?-260:-210):0)+Math.sin(this.elapsed*2+e.phase)*75;e.x+=(e.origin+Math.sin(this.elapsed*.8+e.phase)*180-e.x)*dt*2}
    else{let proposed=e.x+e.vx*dt;const support=l.platforms.some(a=>a.kind==='ground'&&proposed+e.w/2>a.x&&proposed+e.w/2<a.x+a.w);if(!support||Math.abs(proposed-e.origin)>260)e.vx=-e.vx;e.x+=e.vx*dt}
    if(e.attackTimer<.65&&e.attackTimer>0)e.telegraph=e.attackTimer;else e.telegraph=0;
    if(e.attackTimer<=0){e.attackTimer=e.type===0?2.7:3.3+(e.type%3)*.4;
     if(e.type===0||e.type===6){e.vx=e.face*(e.type===6?300:250);e.origin=e.x;e.stun=.12}
     else if(e.type===2||e.type===4||e.type===5){const aim=this.escort&&e.id%3===0?{x:this.escort.x,y:FLOOR-80}:{x:p.x+23,y:p.y+45};const a=Math.atan2(aim.y-e.y+e.h*.5,aim.x-e.x);this.projectiles.push({x:e.x+e.w/2,y:e.y-e.h*.6,vx:Math.cos(a)*(e.type===2?300:350),vy:Math.sin(a)*310-(e.type===2?180:0),life:3,enemy:true,weapon:e.type===2?0:5,r:10,damage:1})}
     else if(e.type===3){const friend=l.enemies.find(q=>q.type===4&&!q.dead&&Math.abs(q.x-e.x)<450);if(friend){friend.health=Math.min(friend.maxHp,friend.health+1);this.emit('repairEnemy',{x:e.x,y:e.y-100})}}
     else if(e.type===7){e.y=p.y+50;e.x+=e.face*90}
    }
   }
   const box={x:e.x,y:e.y-e.h,w:e.w,h:e.h};if(overlaps(p,box)){if(p.form==='turtle'&&p.dash>0||p.form==='cat'&&p.dash>0)this.damageEnemy(e,3,1);else if(p.vy>0&&oldY+p.h<=box.y+26){this.damageEnemy(e,2,1);p.vy=-500}else this.hurt('راوغ '+e.name+'… أو اضربه بالسلاح المناسب!')}
  }
 }
 stepProjectiles(dt){const p=this.player,l=this.level;
  for(const q of this.projectiles){q.life-=dt;if(q.weapon===2&&!q.enemy&&q.life<q.maxLife*.5){if(!q.returning){q.hit.clear();q.returning=true}const a=Math.atan2(p.y+44-q.y,p.x+23-q.x);q.vx+=(Math.cos(a)*(q.grade>=2?900:760)-q.vx)*dt*6;q.vy+=(Math.sin(a)*(q.grade>=2?900:760)-q.vy)*dt*6;if(Math.hypot(q.x-p.x,q.y-p.y-40)<50)q.life=0}if(q.weapon===2&&!q.enemy&&!q.returning&&q.grade>=3)q.vy+=((this.keys.down?1:0)-(this.keys.up?1:0))*dt*380;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.weapon===0||q.enemy&&q.weapon===0)q.vy+=220*dt;
   if(q.enemy){if(this.escort&&this.escort.inv<=0&&Math.hypot(q.x-this.escort.x,q.y-(FLOOR-70))<75){q.life=0;this.escort.hp--;this.escort.inv=1.7;this.emit('escortHurt');if(this.escort.hp<=0){this.escort.hp=6;this.respawn()}}if(q.life>0&&Math.hypot(q.x-p.x-23,q.y-p.y-50)<55){q.life=0;this.hurt('شوف التحذير… وراوغ المقذوف!')}}
   else{q.hit??=new Set();for(const e of l.enemies)if(!e.dead&&!q.hit.has(e.id)&&Math.abs(q.x-e.x-e.w/2)<e.w/2+q.r+8&&q.y>e.y-e.h-15&&q.y<e.y+15){this.damageEnemy(e,q.damage,q.weapon);q.hit.add(e.id);
     if(q.weapon===0&&q.grade>=3&&!q.split){q.split=true;const others=l.enemies.filter(o=>!o.dead&&o.id!==e.id&&Math.hypot(o.x-e.x,o.y-e.y)<420).slice(0,2);for(const o of others){const a=Math.atan2(o.y-o.h/2-q.y,o.x+o.w/2-q.x);this.projectiles.push({x:q.x,y:q.y,vx:Math.cos(a)*720,vy:Math.sin(a)*720,life:.6,maxLife:.6,weapon:0,grade:1,damage:1,enemy:false,hit:new Set([e.id]),r:6,remainingHits:1})}}
     if(q.weapon===3){e.stun=Math.max(e.stun,q.grade>=3?3.5:2.5);if(q.grade>=3)for(const o of l.enemies)if(!o.dead&&o.id!==e.id&&Math.hypot(o.x-e.x,o.y-e.y)<150)o.stun=Math.max(o.stun,1.6)}
     if(q.weapon===4&&q.grade>=2){e.shieldBroken=true;if(q.grade>=3){e.x+=(p.x-e.x)*.35;e.stun=1.8}}
     if(q.weapon===5&&q.grade>=3)for(const o of l.enemies)if(!o.dead&&[4,5].includes(o.type)&&Math.hypot(o.x-e.x,o.y-e.y)<230)o.stun=Math.max(o.stun,2);
     if(q.weapon!==2){q.remainingHits=(q.remainingHits||1)-1;if(q.remainingHits<=0)q.life=0}}
    if(q.weapon===2&&q.grade>=2)for(const sw of l.switches)if(!sw.on&&Math.hypot(q.x-sw.x,q.y-sw.y)<65){sw.on=true;this.emit('switch',{x:sw.x,y:sw.y})}
    for(const c of l.crates)if(!c.dead&&q.x>c.x-10&&q.x<c.x+c.w+10&&q.y>c.y-10&&q.y<c.y+c.h+10){this.breakCrate(c);if(q.weapon!==5)q.life=0}
    if(l.boss&&!l.boss.dead&&this.tryHitBoss(q.damage,q.x,q.y,q.r+20))q.life=0;
   }
  }
  this.projectiles=this.projectiles.filter(q=>q.life>0&&Math.abs(q.x-p.x)<2200);
 }
 tryHitBoss(damage,x,y,range=30){const b=this.level.boss;if(!b||b.dead||!b.active||b.cooldown>0||b.phaseIntro>0)return false;const bx=b.x,by=b.y-b.h*.45;if(Math.abs(x-bx)>b.w*.45+range||Math.abs(y-by)>b.h*.5+range)return false;
  if(b.mode!=='exposed'&&b.weak<=0){this.emitLimited('blocked',.4,{x,y});return false}
  b.hp-=damage;b.cooldown=.25;this.hitstop=.065;this.score+=40;this.emit('bossHit',{x,y,phase:b.phase});
  if(b.hp<=0){if(b.phase<2){b.phase++;b.maxHp=24+this.level.region*3+b.phase*6;b.hp=b.maxHp;b.phaseIntro=1.5;b.weak=0;b.timer=0;b.mode='phase';for(const s of this.level.switches)s.on=false;this.dangers=[];this.projectiles=this.projectiles.filter(q=>!q.enemy);this.emit('bossPhase',{phase:b.phase+1});if(this.assist){this.player.hp=HEROES[this.hero].hp;this.player.wounds=0}}else{b.dead=true;this.score+=1400;this.candies+=100;this.emit('bossDefeat',{x:b.x,y:b.y-b.h/2});this.timeScale=.4}}
  return true;
 }
 danger(x,y,w,h,type='blast',delay=.85,duration=.4){this.dangers.push({x,y,w,h,type,timer:delay,delay,life:duration,active:false,hit:false})}
 stepDangers(dt){for(const d of this.dangers){if(d.timer>0){d.timer-=dt;if(d.timer<=0){d.active=true;this.emit('danger',{x:d.x+d.w/2,y:d.y,type:d.type})}}else{d.life-=dt;if(!d.hit&&overlaps(this.player,d)){this.hurt('راقب العلامة الأرضية قبل الهجوم!');d.hit=true}}}this.dangers=this.dangers.filter(d=>d.timer>0||d.life>0)}
 stepBoss(dt){const b=this.level.boss,p=this.player;if(!b.active){if(p.x>b.home-1450){b.active=true;b.mode='warn';this.cameraZoom=.83;this.emit('bossStart',{kind:b.kind,name:this.level.bossName})}else return}
  b.cooldown=Math.max(0,b.cooldown-dt);b.weak=Math.max(0,b.weak-dt);if(b.phaseIntro>0){b.phaseIntro-=dt;return}
  const cycleTime=7.5-b.phase*.5,previous=b.timer;b.timer+=dt;const t=b.timer;b.mode=t<1.1?'warn':t<3.4?'attack':t<4.8?'recover':'exposed';
  if(b.weak>0)b.mode='exposed';const left=this.level.arena.left,right=this.level.arena.right;
  if(b.kind===0){if(t<1.1)b.dir=p.x<b.x?-1:1;if(b.mode==='attack')b.x=clamp(b.x+b.dir*(360+b.phase*70)*dt,left+250,right-250);else b.x+=(b.home-b.x)*dt*.25;
   if(previous<1.1&&t>=1.1){this.danger(b.x+b.dir*180,FLOOR-75,110,75,'crate',.6,.6);this.bossFan(b,3+b.phase,0)}
  }else if(b.kind===1){b.y=b.mode==='exposed'?FLOOR:FLOOR-150+Math.sin(this.elapsed*2)*70;b.x=b.home+Math.sin(this.elapsed*.55)*600;if(previous<1.1&&t>=1.1){b.chargeX=p.x;this.danger(p.x-75,FLOOR-350,160,350,'dive',.9,.65);this.bossFan(b,3+b.phase,-.2)}}
  else if(b.kind===2){b.y=FLOOR;if(previous<1.1&&t>=1.1){for(let i=0;i<2+b.phase;i++)this.danger(p.x-140+i*230,FLOOR-140,100,140,'drill',.8+i*.3,.5)}if(previous<3&&t>=3)this.bossFan(b,3+b.phase,.3)}
  else if(b.kind===3){b.x=b.home+Math.sin(this.elapsed*.4)*300;if(previous<1.1&&t>=1.1){for(let i=0;i<3+b.phase;i++)this.danger(left+150+i*500,FLOOR-200,150,200,'water',1+i*.14,.65)}if(this.level.switches.every(s=>s.on))b.weak=3}
  else if(b.kind===4){b.y=b.mode==='exposed'?FLOOR:FLOOR-170;const lane=Math.floor(this.elapsed*1.1)%3;if(previous<1.1&&t>=1.1){for(let i=0;i<3;i++)if(i!==lane)this.danger(left+150+i*850,FLOOR-80-b.phase*30,650,80+b.phase*30,'signal',1,.75);this.bossFan(b,3+b.phase,0)}}
  else if(b.kind===5){b.y=FLOOR-90;b.x=b.home-300;if(previous<1.1&&t>=1.1){for(let i=0;i<4+b.phase;i++){const a=i*Math.PI*2/(4+b.phase);this.projectiles.push({x:b.x,y:b.y-100,vx:Math.cos(a)*270,vy:Math.sin(a)*270,life:5,enemy:true,weapon:5,r:12})}}}
  else if(b.kind===6){b.x=b.home+Math.sin(this.elapsed*.6)*500;b.y=FLOOR;if(previous<1.1&&t>=1.1){this.danger(p.x-120,FLOOR-360,200,360,'magnet',1.1,.55);this.bossFan(b,3+b.phase,.1)}}
  else {b.x=b.home+Math.sin(this.elapsed*.45)*350;b.y=b.phase===2?FLOOR-140+Math.sin(this.elapsed*2)*65:FLOOR;if(previous<1.1&&t>=1.1){this.danger(p.x-100,FLOOR-240,200,240,'drill',.8,.5);this.bossFan(b,4+b.phase,-.1);if(b.phase>0)this.danger(p.x+400,FLOOR-100,450,100,'signal',1.2,.6)}}
  if(t>=cycleTime){b.timer=0;b.cycle++;for(const s of this.level.switches)if(s.boss&&b.kind===3)s.on=false}
  if(p.spin>0)this.tryHitBoss(2+(this.weaponLevels[1]||1),p.x+p.face*90,p.y+50,120);
  if(Math.abs(p.x+23-b.x)<b.w*.34&&p.y+p.h>b.y-b.h*.7&&p.y<b.y&&b.mode!=='exposed')this.hurt('خد مساحة… استنى نقطة الضعف!');
 }
 bossFan(b,n,spread=0){const p=this.player,aim=Math.atan2(p.y+50-(b.y-b.h*.55),p.x+23-b.x);for(let i=0;i<n;i++){const a=aim+(i-(n-1)/2)*.2+spread;this.projectiles.push({x:b.x,y:b.y-b.h*.55,vx:Math.cos(a)*(290+b.phase*45),vy:Math.sin(a)*(290+b.phase*45),life:4,enemy:true,weapon:5,r:12})}this.emit('bossAttack',{kind:b.kind})}
 snapshot(){return{version:3,id:this.level.id,hero:this.hero,elapsed:this.elapsed,candies:this.candies,score:this.score,broken:this.broken,badgeCount:this.badgeCount,sectionIndex:this.sectionIndex,checkpoint:this.checkpoint,weapon:this.weapon,coins:this.level.coins.map((c,i)=>c.got?i:-1).filter(i=>i>=0),badges:this.level.badges.map((c,i)=>c.got?i:-1).filter(i=>i>=0),switches:this.level.switches.map((c,i)=>c.on?i:-1).filter(i=>i>=0),sections:this.level.sections.map(s=>s.complete),enemies:this.level.enemies.filter(e=>e.dead).map(e=>e.id)}}
 restore(s){if(!s||s.version!==3||s.id!==this.level.id||!Number.isFinite(s.checkpoint?.x)||!Number.isFinite(s.checkpoint?.y))return false;this.checkpoint=s.checkpoint;Object.assign(this.player,{x:clamp(s.checkpoint.x,20,this.level.length),y:clamp(s.checkpoint.y,this.level.top-500,1000),hp:HEROES[this.hero].hp,wounds:0,inv:2});this.elapsed=Math.max(0,s.elapsed||0);this.candies=Math.max(0,s.candies||0);this.score=Math.max(0,s.score||0);this.broken=s.broken||0;this.badgeCount=s.badgeCount||0;this.sectionIndex=clamp(s.sectionIndex||0,0,Math.max(0,this.level.sections.length-1));this.weapon=this.weaponLevels[s.weapon]>0?s.weapon:0;for(const i of s.coins||[])if(this.level.coins[i])this.level.coins[i].got=true;for(const i of s.badges||[])if(this.level.badges[i])this.level.badges[i].got=true;for(const i of s.switches||[])if(this.level.switches[i])this.level.switches[i].on=true;for(const i of s.enemies||[])if(this.level.enemies[i])this.level.enemies[i].dead=true;for(let i=0;i<this.level.sections.length;i++)this.level.sections[i].complete=!!s.sections?.[i];for(const cp of this.level.checkpoints)if(cp.x<=s.checkpoint.x&&this.level.mode!=='tower'||this.level.mode==='tower'&&cp.y>=s.checkpoint.y)cp.hit=true;this.chaserX=this.player.x-1200;if(this.escort)this.escort.x=this.player.x-320;for(const r of this.rivals)r.x=this.player.x+(r.type-1)*500;this.events=[];return true}
}
