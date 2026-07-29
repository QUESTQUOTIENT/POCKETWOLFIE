import fs from 'fs';
const code = fs.readFileSync('src/game/GameEngine.ts', 'utf8');

const TileType = {
  Grass: 0, Path: 1, Obstacle: 2, TallGrass: 3, LedgeSouth: 4, Banner: 5, Water: 6, Building: 7
};

// I can just read WARP_ZONES inside TOWN_MAP manually
