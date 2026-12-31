export const W=30,H=17,FLOOR=0,WALL=1,PORTAL=2,SOIL=3,CROP=4;
const at=(x,y)=>y*W+x;
export function createFarm(){
 const tiles=Array(W*H).fill(FLOOR);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(!x||!y||x===W-1||y===H-1)tiles[at(x,y)]=WALL;
  else if(y>=5&&y<=10&&x>=5&&x<=13)tiles[at(x,y)]=SOIL;
 }tiles[at(2,2)]=PORTAL;return tiles;
}
export function makeDungeon(rand=Math.random){
 const tiles=Array(W*H).fill(WALL);
 for(let y=1;y<H-1;y+=2)for(let x=1;x<W-1;x+=2){
  tiles[at(x,y)]=FLOOR;
  if(x===1&&y===1)continue;
  if(y===1 || (x>1 && rand()<.5))tiles[at(x-1,y)]=FLOOR;
  else tiles[at(x,y-1)]=FLOOR;
 }
 tiles[at(1,1)]=PORTAL;return tiles;
}
export function walkable(tiles,x,y){return x>=0&&y>=0&&x<W&&y<H&&tiles[at(x,y)]!==WALL}
export function index(x,y){return at(x,y)}
export function randomWalkable(tiles,occupied,rand=Math.random){
 for(let n=0;n<400;n++){const x=1+Math.floor(rand()*(W-2)),y=1+Math.floor(rand()*(H-2)),key=at(x,y);
 if(tiles[key]===FLOOR&&!occupied.has(key)&&Math.abs(x-1)+Math.abs(y-1)>5){occupied.add(key);return {x,y}}}
 return null;
}
