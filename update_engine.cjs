const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

// 1. Update imports
const importTarget = "drawPlant } from './GraphicsGenerator';";
const importReplace = "drawPlant, drawBuildingHouse, drawBuildingMart, drawBuildingMall, drawBuildingHealth, drawBuildingArena } from './GraphicsGenerator';";
code = code.replace(importTarget, importReplace);

// 2. Update TileType enum
const enumTarget = `  StairsUp = 15
}`;
const enumReplace = `  StairsUp = 15,
  BuildingHouse = 16,
  BuildingMart = 17,
  BuildingMall = 18,
  BuildingHealth = 19,
  BuildingArena = 20,
  InvisibleSolid = 21
}`;
code = code.replace(enumTarget, enumReplace);

// 3. Update isSolid
const solidTarget = "if (tile === TileType.Obstacle || tile === TileType.Water || tile === TileType.Building || tile === TileType.Desk || tile === TileType.PC || tile === TileType.Bookshelf || tile === TileType.Plant) return true;";
const solidReplace = "if (tile === TileType.Obstacle || tile === TileType.Water || tile === TileType.Building || tile === TileType.Desk || tile === TileType.PC || tile === TileType.Bookshelf || tile === TileType.Plant || tile >= TileType.InvisibleSolid || (tile >= TileType.BuildingHouse && tile <= TileType.BuildingArena)) return true;";
code = code.replace(solidTarget, solidReplace);

// 4. Update camera bounds in renderOverworld
const startColTarget = `    const startCol = Math.floor(cameraX / TILE_SIZE);
    const endCol = Math.floor((cameraX + this.logicalWidth) / TILE_SIZE);
    const startRow = Math.floor(cameraY / TILE_SIZE);
    const endRow = Math.floor((cameraY + this.logicalHeight) / TILE_SIZE);`;
const startColReplace = `    const startCol = Math.max(0, Math.floor(cameraX / TILE_SIZE) - 5);
    const endCol = Math.min(currentMap[0].length - 1, Math.floor((cameraX + this.logicalWidth) / TILE_SIZE) + 5);
    const startRow = Math.max(0, Math.floor(cameraY / TILE_SIZE) - 5);
    const endRow = Math.min(currentMap.length - 1, Math.floor((cameraY + this.logicalHeight) / TILE_SIZE) + 5);`;
code = code.replace(startColTarget, startColReplace);

// 5. Update render tile logic
const renderTarget = `        } else if (tile === TileType.Building) {
          const isBottom = y < currentMap.length - 1 && currentMap[y+1][x] !== TileType.Building && currentMap[y+1][x] !== TileType.Door;
          if (isBottom) {
             // Wall
             this.ctx.fillStyle = '#fef3c7'; // Cream wall
             this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
             this.ctx.strokeStyle = '#d4d4d8';
             this.ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
             // Window
             if (x % 2 === 0) {
                 this.ctx.fillStyle = '#bae6fd'; // Light blue window
                 this.ctx.fillRect(screenX + 4, screenY + 4, 8, 8);
                 this.ctx.fillStyle = '#7dd3fc';
                 this.ctx.fillRect(screenX + 8, screenY + 4, 1, 8);
                 this.ctx.fillRect(screenX + 4, screenY + 8, 8, 1);
             }
          } else {
             // Roof
             this.ctx.fillStyle = '#fb923c'; // Orange roof
             this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
             this.ctx.strokeStyle = '#ea580c';
             this.ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
             
             // Shingles
             this.ctx.beginPath();
             this.ctx.moveTo(screenX + 4, screenY + 8);
             this.ctx.lineTo(screenX + 12, screenY + 8);
             this.ctx.stroke();
          }
        } else if (tile === TileType.Door) {
          // Wall underneath
          this.ctx.fillStyle = '#fef3c7';
          this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          this.ctx.strokeStyle = '#d4d4d8';
          this.ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          
          // Door frame
          this.ctx.fillStyle = '#451a03'; // Dark brown door
          this.ctx.fillRect(screenX + 2, screenY + 2, TILE_SIZE - 4, TILE_SIZE - 2);
          
          // Door knob
          this.ctx.fillStyle = '#facc15'; // Gold knob
          this.ctx.beginPath();
          this.ctx.arc(screenX + 11, screenY + 9, 1.5, 0, Math.PI * 2);
          this.ctx.fill();
        }`;
        
const renderReplace = `        } else if (tile >= TileType.BuildingHouse && tile <= TileType.BuildingArena) {
           let drawFn;
           if (tile === TileType.BuildingHouse) drawFn = drawBuildingHouse;
           else if (tile === TileType.BuildingMart) drawFn = drawBuildingMart;
           else if (tile === TileType.BuildingMall) drawFn = drawBuildingMall;
           else if (tile === TileType.BuildingHealth) drawFn = drawBuildingHealth;
           else if (tile === TileType.BuildingArena) drawFn = drawBuildingArena;
           if (drawFn) {
              this.ctx.drawImage(getGraphic('building_' + tile, drawFn, 80, 64), screenX, screenY);
           }
        } else if (tile === TileType.InvisibleSolid || tile === TileType.Building || tile === TileType.Door) {
           // Do nothing
        }`;
code = code.replace(renderTarget, renderReplace);

// 6. Append map patching logic at the end, right before the constructor or at the end of the file
// Actually, putting it right after MAPS is defined is easiest. Let's find "const WARP_ZONES"
const patchTarget = "const WARP_ZONES: Record<string, {x: number, y: number, destMap: string, destX: number, destY: number}[]> = {";
const patchScript = `
function replaceArea(m, sx, sy, w, h, type, doorX, doorY) {
   for (let y = sy; y < sy + h; y++) {
      for (let x = sx; x < sx + w; x++) {
         if (x >= 0 && x < m[0].length && y >= 0 && y < m.length) {
            if (x === sx && y === sy) {
                m[y][x] = type;
            } else if (x === doorX && y === doorY) {
                m[y][x] = TileType.Door; // 8
            } else {
                m[y][x] = TileType.InvisibleSolid; // 21
            }
         }
      }
   }
}

// Patch town map
const town = MAPS['townMap'];
if (town) {
  replaceArea(town, 13, 12, 5, 4, TileType.BuildingHouse, 15, 15);
  replaceArea(town, 18, 12, 5, 4, TileType.BuildingHouse, 20, 15);
  replaceArea(town, 23, 12, 5, 4, TileType.BuildingHouse, 25, 15);
  replaceArea(town, 5, 25, 5, 4, TileType.BuildingHouse, 7, 28);
  replaceArea(town, 25, 25, 5, 4, TileType.BuildingHouse, 27, 28);
  replaceArea(town, 35, 15, 5, 4, TileType.BuildingHouse, 37, 18);
}

// Patch Hubs
['cronosHubMap', 'waterHubMap', 'rockHubMap', 'cipherBastionMap', 'shardSteppesMap', 'veilMarshesMap', 'governanceGroveMap', 'bridgeportSpiresMap'].forEach(h => {
  const m = MAPS[h];
  if (m) {
    replaceArea(m, 5, 7, 5, 4, TileType.BuildingHealth, 7, 10);
    replaceArea(m, 15, 7, 5, 4, TileType.BuildingMart, 17, 10);
    replaceArea(m, 10, 12, 5, 4, TileType.BuildingArena, 12, 15);
  }
});

// Patch any generic 5x4 buildings in other maps
Object.keys(MAPS).forEach(mapName => {
  if (['townMap'].includes(mapName) || mapName.includes('Hub') || mapName.includes('Bastion') || mapName.includes('Steppes') || mapName.includes('Marshes') || mapName.includes('Grove') || mapName.includes('Spires')) return;
  const m = MAPS[mapName];
  for (let y = 0; y < m.length - 3; y++) {
    for (let x = 0; x < m[y].length - 4; x++) {
       let is5x4 = true;
       for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 5; j++) {
             if (m[y+i][x+j] !== TileType.Building) {
                is5x4 = false;
                break;
             }
          }
       }
       if (is5x4) {
          // Assume door is at bottom center (x+2, y+3) or (x+2, y+4)
          // Find if there's a warp there
          let doorX = x + 2;
          let doorY = y + 3;
          replaceArea(m, x, y, 5, 4, TileType.BuildingHouse, doorX, doorY);
       }
    }
  }
});

const WARP_ZONES: Record<string, {x: number, y: number, destMap: string, destX: number, destY: number}[]> = {`;
code = code.replace(patchTarget, patchScript);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Updated engine");
