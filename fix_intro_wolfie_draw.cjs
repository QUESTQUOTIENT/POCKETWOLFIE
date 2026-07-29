const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const targetDraw = "drawWolfieSpriteFront(this.ctx, 'w_001', this.canvas.width / 2 + 20, 60, 32);";
const replaceDraw = "this.ctx.drawImage(getGraphic('wolfie_f_water', (ctx, w, h) => drawWolfieSpriteFront(ctx, w, h, 'water'), 32, 32), this.canvas.width / 2 + 20, 60);";

code = code.replace(targetDraw, replaceDraw);
fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed wolfie draw");
