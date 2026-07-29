const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

// Move debug warp NPC away from the player house door
code = code.replace(
  "map: 'townMap', x: 15, y: 17,",
  "map: 'townMap', x: 18, y: 17,"
);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Moved debug NPC");
