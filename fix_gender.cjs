const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

code = code.replace(
  "gender: 'Boy' as 'Boy' | 'Girl'",
  "gender: 'male' as 'male' | 'female'"
);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed gender types");
