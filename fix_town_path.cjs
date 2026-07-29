const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const target = "} else if (mapRandom() < 0.1) {";
const replace = "} else if (mapRandom() < 0.1 && !(y >= 16 && y <= 18 && x >= 14 && x <= 28)) {";

code = code.replace(target, replace);
fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed town paths");
