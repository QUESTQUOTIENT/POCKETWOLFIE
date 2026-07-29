const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const targetGlobalData = `      direction: 'DOWN' as 'UP' | 'DOWN' | 'LEFT' | 'RIGHT',
      playerParty: [] as Wolfie[],
      pcBox: [] as Wolfie[]
    },`;
    
const replaceGlobalData = `      direction: 'DOWN' as 'UP' | 'DOWN' | 'LEFT' | 'RIGHT',
      playerParty: [] as Wolfie[],
      pcBox: [] as Wolfie[],
      name: '',
      gender: 'Boy' as 'Boy' | 'Girl'
    },`;
    
code = code.replace(targetGlobalData, replaceGlobalData);
fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed globalData properly");
