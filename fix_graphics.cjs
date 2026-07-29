const fs = require('fs');
let code = fs.readFileSync('src/game/GraphicsGenerator.ts', 'utf8');

const newFunctions = `
export function drawBuildingHouse(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // 80x64 House
  // Blue siding
  ctx.fillStyle = '#93c5fd';
  ctx.fillRect(5, 24, 70, 40);
  // Siding lines
  ctx.fillStyle = '#60a5fa';
  for(let y=28; y<64; y+=4) ctx.fillRect(5, y, 70, 1);
  
  // Brown Roof
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.moveTo(0, 24);
  ctx.lineTo(15, 0);
  ctx.lineTo(65, 0);
  ctx.lineTo(80, 24);
  ctx.fill();
  ctx.fillStyle = '#451a03';
  ctx.stroke();
  
  // Chimney
  ctx.fillStyle = '#b45309';
  ctx.fillRect(55, -10, 10, 20);
  
  // Door (center bottom) -> x=32..48, y=40..64
  ctx.fillStyle = '#92400e';
  ctx.fillRect(32, 40, 16, 24);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(44, 52, 2, 2); // knob
  
  // Windows
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(12, 35, 12, 12);
  ctx.fillRect(56, 35, 12, 12);
  ctx.strokeStyle = '#0369a1';
  ctx.strokeRect(12, 35, 12, 12);
  ctx.strokeRect(56, 35, 12, 12);
  // Window frames
  ctx.fillRect(17, 35, 2, 12);
  ctx.fillRect(12, 40, 12, 2);
  ctx.fillRect(61, 35, 2, 12);
  ctx.fillRect(56, 40, 12, 2);
  
  // Flower boxes
  ctx.fillStyle = '#b45309';
  ctx.fillRect(10, 47, 16, 4);
  ctx.fillRect(54, 47, 16, 4);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(12, 45, 12, 2);
  ctx.fillRect(56, 45, 12, 2);
}

export function drawBuildingMart(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // 80x64 Mart
  ctx.fillStyle = '#bfdbfe';
  ctx.fillRect(0, 16, 80, 48);
  ctx.fillStyle = '#93c5fd';
  for(let y=20; y<64; y+=4) ctx.fillRect(0, y, 80, 1);
  
  // Roof flat
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 8, 80, 8);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(20, 0, 15, 8); // AC unit
  
  // Sign
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(25, 20, 30, 8);
  ctx.fillStyle = '#334155';
  ctx.font = '6px monospace';
  ctx.fillText('MART', 30, 26);
  
  // Glass doors & windows
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(10, 32, 60, 32);
  ctx.fillStyle = '#e0f2fe'; // glass
  ctx.fillRect(12, 34, 15, 28);
  ctx.fillRect(53, 34, 15, 28);
  
  // Double Door
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(30, 34, 20, 30);
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeRect(30, 34, 20, 30);
  ctx.beginPath(); ctx.moveTo(40,34); ctx.lineTo(40,64); ctx.stroke();
  
  // Door handle
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(38, 48, 1, 6);
  ctx.fillRect(41, 48, 1, 6);
}

export function drawBuildingHealth(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // 80x64 Health Center
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(0, 16, 80, 48);
  ctx.fillStyle = '#7dd3fc';
  for(let y=20; y<64; y+=4) ctx.fillRect(0, y, 80, 1);
  
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 8, 80, 8);
  ctx.fillRect(30, 0, 20, 8); // AC unit
  
  // Cross
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(38, 18, 4, 10);
  ctx.fillRect(35, 21, 10, 4);
  
  // Sign
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(20, 30, 40, 6);
  ctx.fillStyle = '#334155';
  ctx.font = '4px monospace';
  ctx.fillText('HEALTH CENTER', 24, 34);
  
  // Doors & Windows
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(10, 40, 60, 24);
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(12, 42, 16, 20);
  ctx.fillRect(52, 42, 16, 20);
  
  // Double Door
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(32, 40, 16, 24);
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeRect(32, 40, 16, 24);
  ctx.beginPath(); ctx.moveTo(40,40); ctx.lineTo(40,64); ctx.stroke();
}

export function drawBuildingMall(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // 80x64 Mall
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 16, 80, 48);
  ctx.fillStyle = '#64748b';
  for(let y=20; y<64; y+=4) ctx.fillRect(0, y, 80, 1);
  
  // Roof & Clock
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 8, 80, 8);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(35, 0, 10, 10);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(40, 5, 3, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#000';
  ctx.fillRect(40, 5, 2, 1); ctx.fillRect(40, 3, 1, 2);
  
  // Large Glass facade
  ctx.fillStyle = '#e0f2fe';
  ctx.fillRect(10, 18, 16, 20);
  ctx.fillRect(54, 18, 16, 20);
  
  ctx.fillStyle = '#38bdf8'; // Sign area
  ctx.fillRect(28, 18, 24, 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = '5px monospace';
  ctx.fillText('GRAND MALL', 30, 25);
  
  // Entrance
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(25, 36, 30, 28);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(32, 42, 16, 22);
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeRect(32, 42, 16, 22);
  ctx.beginPath(); ctx.moveTo(40,42); ctx.lineTo(40,64); ctx.stroke();
}

export function drawBuildingArena(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // 80x64 Arena
  // Base
  ctx.fillStyle = '#93c5fd';
  ctx.fillRect(0, 32, 80, 32);
  ctx.fillStyle = '#60a5fa';
  for(let y=36; y<64; y+=4) ctx.fillRect(0, y, 80, 1);
  
  // Dome roof
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.arc(40, 32, 38, Math.PI, 0);
  ctx.fill();
  
  // Dome screen
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(30, 10, 20, 12);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(32, 12, 16, 8); // VS screen
  
  // Sign
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(20, 28, 40, 8);
  ctx.fillStyle = '#ffffff';
  ctx.font = '5px monospace';
  ctx.fillText('GRAND ARENA', 25, 34);
  
  // Entrance columns
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(10, 40, 60, 24);
  
  // Glass Door
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(32, 44, 16, 20);
  ctx.strokeStyle = '#94a3b8';
  ctx.strokeRect(32, 44, 16, 20);
  ctx.beginPath(); ctx.moveTo(40,44); ctx.lineTo(40,64); ctx.stroke();
}
`;

code += newFunctions;
fs.writeFileSync('src/game/GraphicsGenerator.ts', code);
console.log("Added building rendering functions");
