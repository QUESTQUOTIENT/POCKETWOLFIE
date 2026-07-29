const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const badDraw = `          for (let i=0; i<3; i++) {
             this.ctx.fillRect(screenX, screenY + i*5, TILE_SIZE, 5);
             this.ctx.fillStyle = (i%2===0) ? '#666' : '#444';
          }`;

const goodDraw = `          for (let i=0; i<3; i++) {
             this.ctx.fillStyle = (i%2===0) ? '#666' : '#444';
             this.ctx.fillRect(screenX, screenY + i*5, TILE_SIZE, 5);
          }`;

code = code.replace(badDraw, goodDraw);
fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed stairs draw");
