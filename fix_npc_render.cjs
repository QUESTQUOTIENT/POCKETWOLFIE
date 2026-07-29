const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const target = `        if (obj instanceof Trainer) {
          this.ctx.drawImage(getGraphic('trainer_' + (obj as any).direction, (ctx, w, h) => { drawNPCSprite(ctx, w, h, true, (obj as any).direction || 'DOWN'); }, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else {
          this.ctx.drawImage(getGraphic('npc_' + (obj as any).direction, (ctx, w, h) => { drawNPCSprite(ctx, w, h, false, (obj as any).direction || 'DOWN'); }, TILE_SIZE, TILE_SIZE), screenX, screenY);
        }`;

const replacement = `        if (obj instanceof Trainer) {
          this.ctx.drawImage(getGraphic('trainer_' + (obj as any).direction, (ctx, w, h) => { drawNPCSprite(ctx, w, h, true, (obj as any).direction || 'DOWN'); }, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (obj.spriteId === 'prof') {
          this.ctx.drawImage(getGraphic('prof_' + (obj as any).direction, (ctx, w, h) => { drawProfSprite(ctx, w, h, (obj as any).direction || 'DOWN'); }, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else {
          this.ctx.drawImage(getGraphic('npc_' + (obj as any).direction, (ctx, w, h) => { drawNPCSprite(ctx, w, h, false, (obj as any).direction || 'DOWN'); }, TILE_SIZE, TILE_SIZE), screenX, screenY);
        }`;

code = code.replace(target, replacement);

// Replace intro professor
const introTarget = `drawNPCSprite(this.ctx, 32, 48, true, 'DOWN');`;
const introReplace = `drawProfSprite(this.ctx, 32, 48, 'DOWN');`;
code = code.replace(introTarget, introReplace);

// It might be using generic filler for prof in intro? Let's check intro placeholder prof:
// this.ctx.fillRect(this.canvas.width / 2 - 16, 50, 32, 48); // placeholder prof

const profRect = `    this.ctx.fillStyle = '#a0a0a0';
    this.ctx.fillRect(this.canvas.width / 2 - 16, 50, 32, 48); // placeholder prof`;
const profDraw = `    drawProfSprite(this.ctx, 32, 48, 'DOWN');`;
code = code.replace(profRect, profDraw);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed NPC render");
