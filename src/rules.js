// Original game logic inspired by the SRD 5.1 (CC BY 4.0). This is an arcade adaptation,
// not an exhaustive tabletop rules engine. No proprietary subclass or setting text is used.
export const CLASSES = {
barbarian:{name:'Bárbaro',die:12,primary:'str',armor:14,features:['Furia','Ataque temerario','Ataque adicional','Crítico brutal'],resource:'furia'},
bard:{name:'Bardo',die:8,primary:'cha',armor:13,features:['Inspiración bárdica','Magia','Pericia','Secretos mágicos'],resource:'inspiracion'},
cleric:{name:'Clérigo',die:8,primary:'wis',armor:16,features:['Llama sagrada','Curar heridas','Canalizar divinidad','Intervención divina'],resource:'magia'},
druid:{name:'Druida',die:8,primary:'wis',armor:13,features:['Látigo de espinas','Curar heridas','Forma salvaje','Magia natural'],resource:'forma'},
fighter:{name:'Guerrero',die:10,primary:'str',armor:16,features:['Segundo aliento','Acción súbita','Ataque adicional','Indomable'],resource:'impulso'},
monk:{name:'Monje',die:8,primary:'dex',armor:15,features:['Artes marciales','Ráfaga de golpes','Paso del viento','Golpe aturdidor'],resource:'ki'},
paladin:{name:'Paladín',die:10,primary:'str',armor:17,features:['Imposición de manos','Castigo divino','Ataque adicional','Aura de protección'],resource:'magia'},
ranger:{name:'Explorador',die:10,primary:'dex',armor:15,features:['Marca del cazador','Exploración','Ataque adicional','Sentidos agudos'],resource:'magia'},
rogue:{name:'Pícaro',die:8,primary:'dex',armor:14,features:['Ataque furtivo','Acción astuta','Esquiva asombrosa','Evasión'],resource:'astucia'},
sorcerer:{name:'Hechicero',die:6,primary:'cha',armor:12,features:['Rayo de fuego','Magia innata','Metamagia','Restauración sortílega'],resource:'hechiceria'},
warlock:{name:'Brujo',die:8,primary:'cha',armor:13,features:['Descarga sobrenatural','Pacto','Invocaciones','Arcanum místico'],resource:'pacto'},
wizard:{name:'Mago',die:6,primary:'int',armor:12,features:['Rayo de fuego','Misil mágico','Recuperación arcana','Maestría en conjuros'],resource:'magia'}
};
export const XP_TABLE=[0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
export const unlockLevels=[1,1,2,3]; // Features are staged, not exact 5e feature tables.
export function modifier(score){return Math.floor((score-10)/2)}
export function proficiency(level){return 2+Math.floor((level-1)/4)}
export function dice(sides,rand=Math.random){return 1+Math.floor(rand()*sides)}
export function makeHero(name,cls,ancestry='human'){
 const def=CLASSES[cls]||CLASSES.fighter;const abilities={str:14,dex:13,con:14,int:12,wis:12,cha:12};
 if(['rogue','ranger','monk'].includes(cls)){abilities.dex=16;abilities.str=10}
 if(['wizard'].includes(cls))abilities.int=16;
 if(['cleric','druid'].includes(cls))abilities.wis=16;
 if(['bard','sorcerer','warlock'].includes(cls))abilities.cha=16;
 if(ancestry==='orc')abilities.str+=2;if(ancestry==='elf')abilities.dex+=2;if(ancestry==='dwarf')abilities.con+=2;if(ancestry==='halfling')abilities.dex+=2;if(ancestry==='human')Object.keys(abilities).forEach(k=>abilities[k]++);
 const hp=def.die+modifier(abilities.con);
 return {name:name.trim()||'Aventurero',cls,ancestry,level:1,xp:0,abilities,hp,maxHp:hp,ac:def.armor,resources:3,maxResources:3,potions:3,gold:0,kills:0,harvests:0};
}
export function gainXp(hero,amount){
 hero.xp+=amount;let levels=0;
 while(hero.level<20 && hero.xp>=XP_TABLE[hero.level]){hero.level++;levels++;const hit= Math.max(1,Math.ceil(CLASSES[hero.cls].die/2)+1+modifier(hero.abilities.con));hero.maxHp+=hit;hero.hp=Math.min(hero.maxHp,hero.hp+hit);hero.maxResources=3+Math.floor(hero.level/2);hero.resources=hero.maxResources;if([4,8,12,16,19].includes(hero.level)){hero.abilities[CLASSES[hero.cls].primary]+=2;}}
 return levels;
}
export function attackRoll(hero,targetAc,rand=Math.random,bonus=0){const roll=dice(20,rand);const total=roll+modifier(hero.abilities[CLASSES[hero.cls].primary])+proficiency(hero.level)+bonus;return {roll,total,hit:roll===20||(roll!==1&&total>=targetAc),critical:roll===20}}
export const ENEMIES=[
 {name:'Rata cavernaria',hp:7,ac:12,attack:3,damage:4,xp:25,glyph:'r',color:'#bdae93'},
 {name:'Esqueleto',hp:13,ac:13,attack:4,damage:5,xp:50,glyph:'s',color:'#d5c4a1'},
 {name:'Goblin',hp:9,ac:15,attack:4,damage:5,xp:50,glyph:'g',color:'#8ec07c'},
 {name:'Orco',hp:18,ac:13,attack:5,damage:7,xp:100,glyph:'o',color:'#b8bb26'},
 {name:'Troll',hp:38,ac:15,attack:7,damage:10,xp:450,glyph:'T',color:'#fe8019'}
];
