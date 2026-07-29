const fs = require('fs');
let code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

// Adjust the keyboard grid position
const targetRender = `      // Draw keyboard grid
      this.ctx.fillStyle = '#fff';
      this.ctx.fillRect(10, 60, this.canvas.width - 20, 80);
      this.ctx.strokeRect(10, 60, this.canvas.width - 20, 80);
      
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 10; x++) {
          const key = this.introNameGrid[y][x];
          const kx = 20 + x * 20;
          const ky = 80 + y * 20;`;
const replaceRender = `      // Draw keyboard grid
      this.ctx.fillStyle = '#fff';
      this.ctx.fillRect(10, 50, this.canvas.width - 20, 55);
      this.ctx.strokeRect(10, 50, this.canvas.width - 20, 55);
      
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 10; x++) {
          const key = this.introNameGrid[y][x];
          const kx = 20 + x * 20;
          const ky = 62 + y * 16;`;

code = code.replace(targetRender, replaceRender);

const targetMouseClick = `      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 10; x++) {
          const kx = 20 + x * 20;
          const ky = 80 + y * 20;`;

const replaceMouseClick = `      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 10; x++) {
          const kx = 20 + x * 20;
          const ky = 62 + y * 16;`;

code = code.replace(targetMouseClick, replaceMouseClick);

fs.writeFileSync('src/game/GameEngine.ts', code);
console.log("Fixed intro ui positions");
