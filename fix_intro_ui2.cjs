const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const targetRender = `      this.ctx.fillStyle = '#fff';
      this.ctx.fillRect(this.canvas.width / 2 - 60, 20, 120, 30);
      this.ctx.strokeRect(this.canvas.width / 2 - 60, 20, 120, 30);
      
      this.ctx.fillStyle = '#000';
      this.ctx.font = '10px "Press Start 2P", monospace';
      this.ctx.fillText(this.introNameInput + (Math.floor(Date.now() / 500) % 2 === 0 ? '_' : ''), this.canvas.width / 2 - 50, 40);
      
      // Draw keyboard grid
      this.ctx.fillStyle = '#fff';
      this.ctx.fillRect(10, 50, this.canvas.width - 20, 55);
      this.ctx.strokeRect(10, 50, this.canvas.width - 20, 55);
      
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 10; x++) {
          const key = this.introNameGrid[y][x];
          const kx = 20 + x * 20;
          const ky = 62 + y * 16;`;
const replaceRender = `      this.ctx.fillStyle = '#fff';
      this.ctx.fillRect(this.canvas.width / 2 - 60, 10, 120, 25);
      this.ctx.strokeRect(this.canvas.width / 2 - 60, 10, 120, 25);
      
      this.ctx.fillStyle = '#000';
      this.ctx.font = '10px "Press Start 2P", monospace';
      this.ctx.fillText(this.introNameInput + (Math.floor(Date.now() / 500) % 2 === 0 ? '_' : ''), this.canvas.width / 2 - 50, 28);
      
      // Draw keyboard grid
      this.ctx.fillStyle = '#fff';
      this.ctx.fillRect(10, 40, this.canvas.width - 20, 50);
      this.ctx.strokeRect(10, 40, this.canvas.width - 20, 50);
      
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 10; x++) {
          const key = this.introNameGrid[y][x];
          const kx = 20 + x * 20;
          const ky = 52 + y * 16;`;

code = code.replace(targetRender, replaceRender);

const targetMouseClick = `      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 10; x++) {
          const kx = 20 + x * 20;
          const ky = 62 + y * 16;`;
const replaceMouseClick = `      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 10; x++) {
          const kx = 20 + x * 20;
          const ky = 52 + y * 16;`;
code = code.replace(targetMouseClick, replaceMouseClick);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed intro ui positions 2");
