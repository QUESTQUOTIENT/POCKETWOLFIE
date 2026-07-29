const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

code = code.replace(
  "map[2][8] = 1; // Stairs down",
  "map[2][8] = 9; // Stairs down"
);

code = code.replace(
  "map[2][12] = 1; // Stairs up",
  "map[2][12] = 9; // Stairs up"
);

code = code.replace(
  "map[14][7] = 1; // Exit",
  "map[14][7] = 9; // Exit"
);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed stairs visual");
