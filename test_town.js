import fs from 'fs';
const code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');
const mapRegex = /const TOWN_MAP:\s*number\[\]\[\]\s*=\s*\(\(\)\s*=>\s*\{([\s\S]*?return map;)\n\}\)\(\);/g;
const m = mapRegex.exec(code);
const fn = new Function('TileType', `return (() => { ${m[1]} })()`);
const TileType = {
  Grass: 0, Path: 1, Obstacle: 2, TallGrass: 3, LedgeSouth: 4, Banner: 5, Water: 6, Building: 7
};
const town = fn(TileType);
console.log("town[29][7]:", town[29][7]); // house 1 return
console.log("town[15][15]:", town[15][15]); // prof lab return
console.log("town[15][30]:", town[15][30]); // healing return
console.log("town[29][37]:", town[29][37]); // mart return
console.log("town[19][37]:", town[19][37]); // house 2 return
console.log("town[29][27]:", town[29][27]); // house 3 return
