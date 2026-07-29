const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

// Move Mom/PC NPC out of the corner
code = code.replace(
  "map: 'playerBedroom', x: 2, y: 2,",
  "map: 'playerBedroom', x: 3, y: 2,"
);

// Move Dad off the center column
code = code.replace(
  "map: 'playerLivingRoom', x: 7, y: 7,",
  "map: 'playerLivingRoom', x: 8, y: 7,"
);

// Just in case, let's also make sure we didn't block the stairs in profLab
code = code.replace(
  "map: 'profLabMap', x: 7, y: 13,", // Wait, no NPC there.
  "map: 'profLabMap', x: 7, y: 13,"
);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed NPC positions");
