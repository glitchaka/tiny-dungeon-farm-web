import {CLASSES,ENEMIES,XP_TABLE,makeHero,gainXp,dice,attackRoll,modifier,proficiency} from './rules.js';
import {W,H,FLOOR,WALL,PORTAL,SOIL,CROP,createFarm,makeDungeon,walkable,index,randomWalkable} from './world.js';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
const ASSET_ROOT='https://raw.githubusercontent.com/glitchaka/tiny-dungeon-farm/main/assets/original/';
const farmImages=new Map();const dungeonSheet=new Image();
dungeonSheet.src=ASSET_ROOT+'tiny-dungeon/tilesheet.png';
const farmIds=[0,1,3,5,12,15,16,17,18,24,27,28,29,36,40,41,42,44,48,49,50,51,108,120];
for(const id of farmIds){const im=new Image();im.src=ASSET_ROOT+'tiny-farm/tile_'+String(id).padStart(4,'0')+'.png';farmImages.set(id,im)}
let state=null;let history=[];
const initial=()=>({version:1,hero:makeHero('Aventurero','fighter'),world:'farm',tiles:createFarm(),farm:createFarm(),pos:{x:3,y:3},enemies:[],day:1,turn:0,depth:0,seed:12345});
function emit(message){$('message').textContent=message;history.unshift(message);history=history.slice(0,12);$('log').replaceChildren(...history.map(msg=>{const div=document.createElement('div');div.textContent='• '+msg;return div}))}
function save(){if(!state)return;localStorage.setItem('tiny-dungeon-farm-save-v1',JSON.stringify(state));emit('Partida guardada en este navegador.')}
function load(){try{const raw=localStorage.getItem('tiny-dungeon-farm-save-v1');if(!raw)return false;const data=JSON.parse(raw);if(data.version!==1||!data.hero||!Array.isArray(data.tiles)||data.tiles.length!==W*H)return false;state=data;emit('Partida recuperada.');render();return true}catch{return false}}
function dungeon(){
 state.farm=state.tiles.slice();state.world='dungeon';state.tiles=makeDungeon();state.pos={x:1,y:1};state.depth++;state.enemies=[];
 const occ=new Set([index(1,1)]);const count=Math.min(7+state.depth,22);
 for(let i=0;i<count;i++){const p=randomWalkable(state.tiles,occ);if(!p)continue;const type=Math.min(ENEMIES.length-1,Math.floor(state.depth/3)+Math.floor(Math.random()*3));const template=ENEMIES[type];const scale=Math.floor(state.depth/3);state.enemies.push({...p,type,hp:template.hp+scale*3,maxHp:template.hp+scale*3})}
 emit('Mazmorra '+state.depth+': derrota monstruos y busca tesoros.');render();
}
function farm(){state.world='farm';state.tiles=state.farm.slice();state.pos={x:2,y:2};state.enemies=[];state.day++;state.hero.resources=state.hero.maxResources;emit('Regresas a la granja. Día '+state.day);render()}
function interact(){
 const {x,y}=state.pos,v=state.tiles[index(x,y)];
 if(v===PORTAL){state.world==='farm'?dungeon():farm();return}
 if(state.world==='farm'&&v===SOIL){state.tiles[index(x,y)]=CROP;state.turn++;emit('Sembraste una parcela.');render();return}
 if(state.world==='farm'&&v===CROP){state.tiles[index(x,y)]=SOIL;state.hero.gold+=5;state.hero.harvests++;const levels=gainXp(state.hero,15);emit('Cosecha: +5 oro, +15 EXP.'+(levels?' ¡Subiste '+levels+' nivel(es)!':''));render();return}
 emit(state.world==='farm'?'Acércate a las parcelas para sembrar o a la puerta para explorar.':'Vuelve al portal para regresar.');
}
function adjacent(enemy){return Math.abs(enemy.x-state.pos.x)+Math.abs(enemy.y-state.pos.y)===1}
function attack(bonus=0,multiplier=1){
 if(state.world!=='dungeon'){emit('No hay enemigos en la granja.');return}
 let e=state.enemies.find(adjacent);if(!e){emit('Acércate a un enemigo para atacar.');return}
 const template=ENEMIES[e.type],result=attackRoll(state.hero,template.ac,Math.random,bonus);
 if(result.hit){const base=dice(8)+modifier(state.hero.abilities[CLASSES[state.hero.cls].primary]);const dmg=Math.max(1,Math.floor(base*multiplier)*(result.critical?2:1));e.hp-=dmg;emit((result.critical?'¡Crítico! ':'')+'Golpeas a '+template.name+' por '+dmg+' de daño.');
 if(e.hp<=0){state.enemies=state.enemies.filter(v=>v!==e);state.hero.kills++;state.hero.gold+=Math.ceil(template.xp/10);const levels=gainXp(state.hero,template.xp);emit('Vences a '+template.name+': +'+template.xp+' EXP.'+(levels?' ¡Nivel '+state.hero.level+'!':''))}}
 else emit('Fallaste el ataque ('+result.total+' vs CA '+template.ac+').');
 finishTurn();
}
function ability(slot){const hero=state.hero,def=CLASSES[hero.cls],name=def.features[slot];if(!name||hero.level<([1,1,2,3][slot]))return;
 if(hero.resources<1){emit('No quedan recursos. Descansa en la granja.');return}
 if(['Segundo aliento','Curar heridas','Imposición de manos','Inspiración bárdica','Restauración sortílega'].includes(name)){hero.resources--;const heal=dice(8)+hero.level+2;hero.hp=Math.min(hero.maxHp,hero.hp+heal);emit(name+': recuperas '+heal+' PV.');finishTurn();return}
 if(['Forma salvaje','Acción astuta','Paso del viento','Exploración','Esquiva asombrosa','Evasión','Aura de protección','Indomable','Sentidos agudos','Recuperación arcana'].includes(name)){hero.resources--;hero.hp=Math.min(hero.maxHp,hero.hp+3);emit(name+': beneficio defensivo y +3 PV.');finishTurn();return}
 if(state.world!=='dungeon'||!state.enemies.some(adjacent)){emit('Necesitas un enemigo adyacente para usar '+name+'.');return}
 hero.resources--;emit('Usas '+name+'.');attack(2+Math.floor(slot/2),1.5+slot*.3);
}
function drink(){const hero=state.hero;if(hero.potions<=0){emit('No tienes pociones.');return}if(hero.hp>=hero.maxHp){emit('Ya tienes todos tus PV.');return}hero.potions--;const recovered=dice(4)+dice(4)+2;hero.hp=Math.min(hero.maxHp,hero.hp+recovered);emit('Poción: +'+recovered+' PV.');finishTurn()}
function rest(){if(state.world!=='farm'){emit('Solo puedes descansar en la granja.');return}state.day++;state.hero.hp=state.hero.maxHp;state.hero.resources=state.hero.maxResources;emit('Descanso largo: recuperas PV y recursos.');render();save()}
function enemyTurn(){for(const e of state.enemies){if(state.hero.hp<=0)break;const template=ENEMIES[e.type];if(adjacent(e)){const roll=dice(20)+template.attack;if(roll>=state.hero.ac){const d=Math.max(1,dice(template.damage));state.hero.hp-=d;emit(template.name+' te golpea: -'+d+' PV.')}}else{const dx=Math.sign(state.pos.x-e.x),dy=Math.sign(state.pos.y-e.y);const candidates=Math.abs(state.pos.x-e.x)>Math.abs(state.pos.y-e.y)?[[dx,0],[0,dy]]:[[0,dy],[dx,0]];for(const [mx,my] of candidates){const nx=e.x+mx,ny=e.y+my;if((mx||my)&&walkable(state.tiles,nx,ny)&&!(nx===state.pos.x&&ny===state.pos.y)&&!state.enemies.some(other=>other!==e&&other.x===nx&&other.y===ny)){e.x=nx;e.y=ny;break}}}}
 if(state.hero.hp<=0){state.hero.hp=Math.max(1,Math.floor(state.hero.maxHp/2));state.hero.gold=Math.floor(state.hero.gold*.75);state.pos={x:2,y:2};farm();emit('Caíste en combate: regresaste a la granja y perdiste parte del oro.')}
}
function finishTurn(){state.turn++;if(state.world==='dungeon')enemyTurn();render();if(state.turn%6===0)saveSilent()}
function saveSilent(){localStorage.setItem('tiny-dungeon-farm-save-v1',JSON.stringify(state))}
function move(dx,dy){if(!state)return;const nx=state.pos.x+dx,ny=state.pos.y+dy;if(!walkable(state.tiles,nx,ny))return;if(state.enemies.some(e=>e.x===nx&&e.y===ny)){attack();return}state.pos={x:nx,y:ny};finishTurn()}
function drawTile(x,y,t){
 const sx=x*16,sy=y*16,isFarm=state.world==='farm';
 const palette=isFarm?['#547538','#333b2b','#d6b45a','#734c35','#82bf40']:['#575b65','#262b35','#d6b45a','#734c35','#82bf40'];
 ctx.fillStyle=palette[t];ctx.fillRect(sx,sy,16,16);
 if(isFarm){const id=t===WALL?1:t===SOIL?40:t===CROP?41:0;const img=farmImages.get(id);if(img?.complete&&img.naturalWidth)ctx.drawImage(img,sx,sy,16,16)}
 else if(dungeonSheet.complete&&dungeonSheet.naturalWidth){const cx=t===WALL?1:0;ctx.drawImage(dungeonSheet,cx*16,0,16,16,sx,sy,16,16)}
 if(t===PORTAL){ctx.fillStyle='#fabd2f';ctx.fillRect(sx+4,sy+3,8,10);ctx.fillStyle='#3c3836';ctx.fillRect(sx+6,sy+5,4,6)}
 if(t===CROP){ctx.fillStyle='#b8bb26';ctx.fillRect(sx+7,sy+3,3,10);ctx.fillRect(sx+3,sy+5,10,3)}
}
function draw(){ctx.clearRect(0,0,480,272);for(let y=0;y<H;y++)for(let x=0;x<W;x++)drawTile(x,y,state.tiles[index(x,y)]);
 for(const e of state.enemies){const info=ENEMIES[e.type];ctx.fillStyle='#181818';ctx.fillRect(e.x*16+2,e.y*16+2,12,12);ctx.fillStyle=info.color;ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText(info.glyph.toUpperCase(),e.x*16+8,e.y*16+12);ctx.fillStyle='#fb4934';ctx.fillRect(e.x*16+1,e.y*16,Math.max(1,Math.round(14*e.hp/e.maxHp)),2)}
 const px=state.pos.x*16,py=state.pos.y*16;ctx.fillStyle='#282828';ctx.fillRect(px+3,py+2,10,12);ctx.fillStyle='#f9f5d7';ctx.fillRect(px+5,py+4,6,5);ctx.fillStyle='#83a598';ctx.fillRect(px+4,py+9,8,5);ctx.fillStyle='#fabd2f';ctx.fillRect(px+4,py+2,8,2);
}
function render(){if(!state)return;draw();const h=state.hero;$('worldName').textContent=state.world==='farm'?'🌱 Granja':'⚔ Mazmorra '+state.depth;$('time').textContent='Día '+state.day+' · Turno '+state.turn;$('gold').textContent=h.gold+' oro';$('characterName').textContent=h.name+' · Nv. '+h.level;$('classBadge').textContent=CLASSES[h.cls].name+' · '+h.ancestry;$('hp').max=h.maxHp;$('hp').value=h.hp;$('hpText').textContent=h.hp+'/'+h.maxHp;const goal=XP_TABLE[h.level]??XP_TABLE[19];$('xp').max=goal-(XP_TABLE[h.level-1]||0);$('xp').value=h.xp-(XP_TABLE[h.level-1]||0);$('xpText').textContent=h.level===20?'MAX':h.xp+'/'+goal;
 $('stats').replaceChildren(...[...Object.entries(h.abilities).map(([key,v])=>key.toUpperCase()+' '+v+' ('+(modifier(v)>=0?'+':'')+modifier(v)+')'),'CA '+h.ac,'Competencia +'+proficiency(h.level)].map(s=>{const el=document.createElement('span');el.textContent=s;return el}));
 $('abilities').replaceChildren(...CLASSES[h.cls].features.map((f,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+f;b.disabled=h.level<[1,1,2,3][i];b.onclick=()=>ability(i);return b}));
 $('resources').textContent=CLASSES[h.cls].resource+': '+h.resources+'/'+h.maxResources;$('inventory').textContent='Pociones: '+h.potions+' · Oro: '+h.gold;
 $('quests').textContent='Monstruos vencidos: '+h.kills+' · Cosechas: '+h.harvests+' · Profundidad: '+state.depth;
}
function newGame(){state=initial();$('setupDialog').showModal()}
$('classSelect').replaceChildren(...Object.entries(CLASSES).map(([key,v])=>{const opt=document.createElement('option');opt.value=key;opt.textContent=v.name;return opt}));
$('setup').onsubmit=e=>{e.preventDefault();const data=new FormData(e.target);state=initial();state.hero=makeHero(data.get('name'),data.get('class'),data.get('ancestry'));history=[];$('setupDialog').close();emit('Explora la granja; planta con E y entra al portal amarillo.');render();saveSilent()};
$('newGame').onclick=()=>{if(!state||confirm('¿Reemplazar la partida actual?'))newGame()};
$('saveGame').onclick=save;
window.addEventListener('keydown',e=>{if(!state||$('setupDialog').open||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return;const key=e.key.toLowerCase();const moves={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};if(moves[key]){e.preventDefault();move(...moves[key])}else if(key==='e'){interact()}else if(key===' '){e.preventDefault();attack()}else if(key==='f'){drink()}else if(key==='r'){rest()}else if('1234'.includes(key)&&key.length===1){ability(Number(key)-1)}});
document.querySelectorAll('[data-move]').forEach(el=>el.onclick=()=>move(...el.dataset.move.split(',').map(Number)));
document.querySelectorAll('[data-action]').forEach(el=>el.onclick=()=>el.dataset.action==='attack'?attack():interact());
let start=null;canvas.addEventListener('pointerdown',e=>start={x:e.clientX,y:e.clientY});canvas.addEventListener('pointerup',e=>{if(!start||!state)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)+Math.abs(dy)<18){interact();return}Math.abs(dx)>Math.abs(dy)?move(Math.sign(dx),0):move(0,Math.sign(dy));start=null});
if(!load())newGame();
