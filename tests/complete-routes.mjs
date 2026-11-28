import {Game,FLOOR} from '../dist/platformer.js';
const ids=process.argv.slice(2).length?process.argv.slice(2).map(Number):[0,1,2,9,15,21,27,39,45,47];
let failures=0;
for(const id of ids){const g=new Game(id,'layali',{weapons:[3,3,3,3,3,3]});g.assist=true;g.player.inv=1e8;let jumpCooldown=0,stuck=0,lastX=0,maxX=0,frames=0,falls=0,towerGoal=1;
 for(;frames<140000&&g.state==='playing';frames++){
  const p=g.player,l=g.level,s=g.section;g.keys={left:false,right:false,up:false,down:false,fire:true};g.player.inv=1e8;g.attack();jumpCooldown=Math.max(0,jumpCooldown-1);let tx=l.endX,target=null;
  if(l.boss&&!l.boss.dead){tx=l.boss.x-550;g.selectWeapon(5);}
  else if(l.mode==='race'){g.keys.right=true;for(const h of l.hazards)if(h.x-p.x>0&&h.x-p.x<320&&p.ground)g.jump();g.ability();g.step(1/60);g.events.length=0;continue;}
  else if(l.mode==='tower'){if(p.ground){const support=l.platforms.findIndex(a=>Math.abs(p.y+p.h-a.y)<10&&p.x+p.w>a.x&&p.x<a.x+a.w);towerGoal=Math.min(l.platforms.length-1,Math.max(1,support+1))}const a=l.platforms[towerGoal];if(a){tx=a.x+a.w/2-23;if(p.ground&&p.y+p.h>a.y+10)g.jump();if(!p.ground&&p.vy>30&&p.air<1&&p.y+p.h>a.y)g.jump();if(p.y+p.h<=l.platforms.at(-1).y+10)tx=l.endX-23}else tx=l.endX;}
  else if(s){
   if(l.mode==='arena'){if(s.wave===0){target=l.switches.find(a=>a.startWave&&a.section===s.index);tx=target.x-23;if(Math.abs(tx-p.x)<80)g.interact()}else {const e=l.enemies.find(e=>e.wave===s.wave&&e.section===s.index&&!e.dead);tx=e?e.x-100:s.end+120;g.selectWeapon(5)}}
   else {for(const a of s.targets){const obj=a.type==='badge'?l.badges[a.index]:a.type==='switch'?l.switches[a.index]:a.type==='enemy'?l.enemies[a.index]:null;if(obj&&!obj.got&&!obj.on&&!obj.dead){target={...obj,targetType:a.type};break}}if(target)tx=target.targetType==='enemy'?target.x-95:target.x-23;else tx=s.end+150;}
  }
  const high=target&&target.targetType!=='enemy'&&target.y<FLOOR-140;
  if(high){const ladder=l.ladders.filter(a=>Math.abs(a.y-(target.y+45))<30&&Math.abs(a.x-target.x)<650).sort((a,b)=>Math.abs(a.x-target.x)-Math.abs(b.x-target.x))[0];if(ladder&&p.y+p.h>ladder.y+12){tx=ladder.x+ladder.w/2-23;if(Math.abs(p.x-tx)<6){g.keys.up=true;g.keys.left=false;g.keys.right=false;}}}
  if(target&&target.y>FLOOR-140&&Math.abs(target.x-p.x)<650&&p.y+p.h<FLOOR-100&&p.ground){g.keys.down=true;g.jump()}
  if(!g.keys.up){g.keys.right=p.x<tx-4;g.keys.left=p.x>tx+4;}
  if(target?.targetType==='switch'&&Math.hypot(target.x-p.x-23,target.y-p.y-50)<150)g.interact();
  for(const gap of l.gaps)if(p.ground&&g.keys.right&&gap.x-(p.x+p.w)>0&&gap.x-(p.x+p.w)<65){g.jump();break}
  for(const gap of l.gaps)if(!p.ground&&p.vy>80&&p.air<1&&p.x>gap.x-100&&p.x<gap.x+gap.w)g.jump();
  if(p.rope)g.jump();
  if(Math.abs(p.x-lastX)<.3&&!g.keys.up)stuck++;else stuck=0;if(stuck>70&&p.ground){g.jump();stuck=0}
  lastX=p.x;maxX=Math.max(maxX,p.x);g.step(1/60);falls+=g.events.filter(e=>e.type==='respawn').length;g.events.length=0;
 }
 const info={id,state:g.state,seconds:Math.round(g.elapsed),x:Math.round(g.player.x),section:g.sectionIndex,bossPhase:g.level.boss?.phase,bossHp:g.level.boss?.hp,frames,maxX:Math.round(maxX),falls,targetState:g.section?.targets?.map(t=>({type:t.type,obj:t.type==='switch'?g.level.switches[t.index]:t.type==='badge'?g.level.badges[t.index]:g.level.enemies[t.index]})),player:{y:g.player.y,ground:g.player.ground,climb:g.player.climb,form:g.player.form}};console.log(JSON.stringify(info));if(g.state!=='won')failures++;
}
process.exitCode=failures?1:0;
