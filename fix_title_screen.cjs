const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const target = `    // Title Logo
    this.ctx.fillStyle = '#1e3a8a'; // blue-900 (Shadow)
    this.ctx.font = 'bold 36px monospace';
    this.ctx.textAlign = 'center';
    const titleY = 50 + Math.sin(this.titleTime * 3) * 5;
    this.ctx.fillText('CHAINVERSE', this.logicalWidth / 2 + 2, titleY + 2);
    
    this.ctx.fillStyle = '#facc15'; // yellow-400
    this.ctx.fillText('CHAINVERSE', this.logicalWidth / 2, titleY);
    this.ctx.strokeStyle = '#a16207'; // yellow-800
    this.ctx.lineWidth = 1;
    this.ctx.strokeText('CHAINVERSE', this.logicalWidth / 2, titleY);`;

const replacement = `    // Title Logo
    const titleY = 40 + Math.sin(this.titleTime * 3) * 5;
    
    // Pocket
    this.ctx.fillStyle = '#1e3a8a';
    this.ctx.font = 'bold 20px "Press Start 2P", monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('POCKET', this.logicalWidth / 2 + 2, titleY - 10 + 2);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.fillText('POCKET', this.logicalWidth / 2, titleY - 10);
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 2;
    this.ctx.strokeText('POCKET', this.logicalWidth / 2, titleY - 10);
    
    // Wolfie
    this.ctx.fillStyle = '#1e3a8a';
    this.ctx.font = 'bold 28px "Press Start 2P", monospace';
    this.ctx.fillText('WOLFIE', this.logicalWidth / 2 + 2, titleY + 25 + 2);
    this.ctx.fillStyle = '#facc15';
    this.ctx.fillText('WOLFIE', this.logicalWidth / 2, titleY + 25);
    this.ctx.strokeStyle = '#000000';
    this.ctx.lineWidth = 2;
    this.ctx.strokeText('WOLFIE', this.logicalWidth / 2, titleY + 25);
    
    // Subtitle
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '8px "Press Start 2P", monospace';
    this.ctx.fillText('ADVENTURE AWAITS', this.logicalWidth / 2, titleY + 45);
    this.ctx.fillText('16-BIT CLASSIC', this.logicalWidth / 2, titleY + 58);`;

code = code.replace(target, replacement);
fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed title screen");
