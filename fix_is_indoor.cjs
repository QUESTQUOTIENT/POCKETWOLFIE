const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

code = code.replace(
  "const isIndoor = ['houseInterior'",
  "const isIndoor = ['playerBedroom', 'playerLivingRoom', 'houseInterior'"
);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed isIndoor");
