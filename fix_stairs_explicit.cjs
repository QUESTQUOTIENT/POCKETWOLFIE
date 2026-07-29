const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

// Add TileType values
code = code.replace(
  "Plant = 13",
  "Plant = 13,\n  StairsDown = 14,\n  StairsUp = 15"
);

// Map updates
code = code.replace(
  "map[2][8] = 9; // Stairs down",
  "map[2][8] = 14; // Stairs down"
);
code = code.replace(
  "map[2][12] = 9; // Stairs up",
  "map[2][12] = 15; // Stairs up"
);

// Add drawing logic
const targetRender = `        } else if (tile === TileType.Carpet) {
          this.ctx.drawImage(getGraphic('carpet', drawCarpet, TILE_SIZE, TILE_SIZE), screenX, screenY);`;
          
const replaceRender = `        } else if (tile === TileType.StairsDown || tile === TileType.StairsUp) {
          this.ctx.fillStyle = '#111'; // Dark hole
          this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          this.ctx.fillStyle = '#555';
          for (let i=0; i<3; i++) {
             this.ctx.fillRect(screenX, screenY + i*5, TILE_SIZE, 5);
             this.ctx.fillStyle = (i%2===0) ? '#666' : '#444';
          }
        } else if (tile === TileType.Carpet) {
          this.ctx.drawImage(getGraphic('carpet', drawCarpet, TILE_SIZE, TILE_SIZE), screenX, screenY);`;

code = code.replace(targetRender, replaceRender);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed stairs explicit");
