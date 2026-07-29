import * as fs from 'fs';
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const TileType = {
  Grass: 0, Path: 1, Obstacle: 2, TallGrass: 3, LedgeSouth: 4, Banner: 5, Water: 6, Building: 7
};

const mapRegex = /const ([A-Z_]+):\s*number\[\]\[\]\s*=\s*\(\(\)\s*=>\s*\{([\s\S]*?return map;)\n\}\)\(\);/g;

let match;
while ((match = mapRegex.exec(code)) !== null) {
  const mapName = match[1];
  const mapBody = match[2];
  try {
     const ts = require('typescript');
     let jsCode = ts.transpile(`return (() => { ${mapBody} })();`);
     jsCode = jsCode.replace(/Object\.defineProperty\(exports.*/, '');
     jsCode = jsCode.replace(/\"use strict\";/, '');
     const fn = new Function('TileType', jsCode);
     const m = fn(TileType);
     if (!m || m.length === 0) {
        console.log("Empty Map!", mapName);
     }
  } catch (e) {
     console.log("Error in Map", mapName, e.message);
  }
}
