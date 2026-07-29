const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const targetGlobalData = `    player: {
      x: 120,
      y: 96,
      speed: 100, // Pixels per second
      direction: 'DOWN' as 'DOWN' | 'UP' | 'LEFT' | 'RIGHT',
      playerParty: [] as Wolfie[],
      pcBox: [] as Wolfie[]
    },`;
    
const replaceGlobalData = `    player: {
      x: 120,
      y: 96,
      speed: 100,
      direction: 'DOWN' as 'DOWN' | 'UP' | 'LEFT' | 'RIGHT',
      playerParty: [] as Wolfie[],
      pcBox: [] as Wolfie[],
      name: '',
      gender: 'Boy' as 'Boy' | 'Girl'
    },`;
    
code = code.replace(targetGlobalData, replaceGlobalData);

// fix 5 arguments error
const targetDrawLine = `          this.ctx.fillRect(screenX, screenY + i*5, TILE_SIZE, 5);`;
// wait, the error is: src/game/GameEngine.ts(4640,80): error TS2554: Expected 4 arguments, but got 5.
// Let's check line 4640.
