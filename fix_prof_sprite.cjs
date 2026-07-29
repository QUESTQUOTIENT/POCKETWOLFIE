const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const t1 = `  new NPC({
    map: 'townMap', x: 20, y: 16,
    behavior: 'Static', direction: 'DOWN',`;
const r1 = `  new NPC({
    map: 'townMap', x: 20, y: 16,
    spriteId: 'prof',
    behavior: 'Static', direction: 'DOWN',`;
code = code.replace(t1, r1);

const t2 = `  new NPC({
    map: 'profLabMap', x: 7, y: 5,
    behavior: 'Static', direction: 'DOWN',`;
const r2 = `  new NPC({
    map: 'profLabMap', x: 7, y: 5,
    spriteId: 'prof',
    behavior: 'Static', direction: 'DOWN',`;
code = code.replace(t2, r2);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed prof sprites");
