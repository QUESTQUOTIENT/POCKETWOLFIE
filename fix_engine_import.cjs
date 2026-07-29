const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const t1 = "drawNPCSprite, drawWolfieSpriteFront, drawWolfieSpriteBack";
const r1 = "drawNPCSprite, drawProfSprite, drawWolfieSpriteFront, drawWolfieSpriteBack";
code = code.replace(t1, r1);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed engine import");
