import { getGraphic, drawGrass, drawWater, drawTallGrass, drawDirtPath, drawTreeObstacle, drawIndoorFloor, drawLedgeSouth, drawBanner, drawIndoorWall, drawPlayerSprite, drawNPCSprite, drawProfSprite, drawWolfieSpriteFront, drawWolfieSpriteBack, drawCarpet, drawDesk, drawPC, drawBookshelf, drawPlant, drawBuildingHouse, drawBuildingMart, drawBuildingMall, drawBuildingHealth, drawBuildingArena } from './GraphicsGenerator';
import { Wolfie, WOLFIE_DATABASE, Move, instantiateWildWolfie, StatusCondition, getTypeMultiplier, ElementalType, getEligibleEvolution, WolfieSpeciesData, natureMultiplier } from './WolfieData';
import { ITEM_DATABASE, ItemCategory } from './ItemData';

export enum GameState {
  MainMenu,
  ProfessorIntro,
  Overworld,
  Battle,
  Respawn,
  PauseMenu,
  PartyMenu,
  PartySummary,
  BagMenu,
  TrainerCard,
  OptionsMenu,
  PCBox,
  ChainLink,
  PackCamp,
  ShopMenu
}

export enum BattleState {
  MainMenu,
  MoveSelection,
  Message,
  ActionSequence,
  PartySelection,
  LevelUp,
  LearnMovePrompt,
  ForgetMoveSelection,
  BagMenu,
  ItemPartySelection
}

export type BattleEvent = 
  | { type: 'message'; text: string }
  | { type: 'damage'; target: any; amount: number; isEffectiveness?: string }
  | { type: 'attack_anim'; moveId?: string; sourceIsPlayer?: boolean; moveName?: string; isPlayer?: boolean }
  | { type: 'level_up'; wolfie: any; oldStats?: any; newStats?: any; newLevel?: number; stats?: any }
  | { type: 'learn_move'; wolfie: any; newMove?: any; move?: any }
  | { type: 'next_trainer_wolfie' }
  | { type: 'end' }
  | { type: 'escape' }
  | { type: 'force_swap' }
  | { type: 'catch_success' };

enum TileType {
  Grass = 0,
  Path = 1,
  Obstacle = 2,
  TallGrass = 3,
  LedgeSouth = 4,
  Banner = 5,
  Water = 6,
  Building = 7,
  Door = 8,
  Carpet = 9,
  Desk = 10,
  PC = 11,
  Bookshelf = 12,
  Plant = 13,
  StairsDown = 14,
  StairsUp = 15,
  BuildingHouse = 16,
  BuildingMart = 17,
  BuildingMall = 18,
  BuildingHealth = 19,
  BuildingArena = 20,
  InvisibleSolid = 21
}

const TILE_SIZE = 16;

let mapSeed = 12345;
function mapRandom() {
  mapSeed = (mapSeed * 9301 + 49297) % 233280;
  return mapSeed / 233280;
}
const TOWN_MAP: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 50; x++) {
      if (x === 0 || x === 49 || y === 0 || y === 39) {
        row.push(2); // Border
      } else if (y === 10 && x > 10 && x < 20) {
        row.push(4); // South-Facing Ledge
      } else if (y >= 12 && y <= 15 && x >= 13 && x <= 17) {
        row.push(TileType.Building); // Player House
      } else if (y >= 12 && y <= 15 && x >= 18 && x <= 22) {
        row.push(TileType.Building); // Prof Lab
      } else if (y >= 12 && y <= 15 && x >= 23 && x <= 27) {
        row.push(TileType.Building); // Rival House
      } else if (y >= 25 && y <= 28 && x >= 5 && x <= 9) {
        row.push(TileType.Building); // New building obstacle 1
      } else if (y >= 25 && y <= 28 && x >= 25 && x <= 29) {
        row.push(TileType.Building); // New building obstacle 2
      } else if (y >= 15 && y <= 18 && x >= 35 && x <= 39) {
        row.push(TileType.Building); // New building obstacle 3
      } else if (mapRandom() < 0.1 && !(y >= 16 && y <= 18 && x >= 14 && x <= 28)) {
        row.push(2); // Obstacles
      } else if (mapRandom() < 0.15) {
        row.push(3); // Tall grass
      } else if (mapRandom() < 0.2) {
        row.push(1); // Paths
      } else {
        row.push(0); // Grass
      }
    }
    map.push(row);
  }
  
  // Create a small lake in town
  for (let y = 20; y < 25; y++) {
    for (let x = 5; x < 12; x++) {
      if ((y === 20 || y === 24) && (x === 5 || x === 11)) continue;
      map[y][x] = TileType.Water;
    }
  }

  map[15][15] = TileType.Door; // Player house door
  map[15][25] = TileType.Door; // Rival house door
  map[15][20] = TileType.Door; // Prof lab door
  
  // New houses warps
  map[28][7] = TileType.Door; // Door for new house 1
  map[29][7] = 1; // Exit tile
  map[28][27] = TileType.Door; // Door for new house 2
  map[29][27] = 1; // Exit tile
  map[18][37] = TileType.Door; // Door for new house 3
  map[19][37] = 1; // Exit tile

  // Path connections
  for (let x = 15; x <= 37; x++) map[16][x] = 1; // Horizontal path
  for (let y = 16; y <= 29; y++) map[y][7] = 1; // Vertical path to house 1
  for (let y = 16; y <= 29; y++) map[y][27] = 1; // Vertical path to house 2
  for (let y = 16; y <= 19; y++) map[y][37] = 1; // Vertical path to house 3

  // Clear spaces around doors to prevent getting stuck
  const doors = [{x:15,y:15}, {x:25,y:15}, {x:20,y:15}, {x:7,y:28}, {x:27,y:28}, {x:37,y:18}];
  for (const d of doors) {
    for (let dy = 1; dy <= 2; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (map[d.y + dy] && map[d.y + dy][d.x + dx] !== undefined) {
           map[d.y + dy][d.x + dx] = 1;
        }
      }
    }
  }
  return map;
})();


const PLAYER_LIVING_ROOM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 15; y++) {
    const row: number[] = [];
    for (let x = 0; x < 15; x++) {
      if (x === 0 || x === 14 || y === 0 || y === 14) {
        row.push(2); // Border
      } else {
        row.push(1); // Path/Floor
      }
    }
    map.push(row);
  }
  map[14][7] = 9; // Exit
  map[2][12] = 15; // Stairs up
  
  // Decor
  map[2][2] = 13; // Plant
  map[1][5] = 12; // Bookshelf
  map[1][6] = 12; // Bookshelf
  map[4][6] = 10; // Desk
  map[4][7] = 10; // Desk
  for (let cy = 7; cy <= 9; cy++) {
    for (let cx = 6; cx <= 8; cx++) {
      map[cy][cx] = 9; // Carpet
    }
  }
  return map;
})();

const PLAYER_BEDROOM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 15; y++) {
    const row: number[] = [];
    for (let x = 0; x < 10; x++) {
      if (x === 0 || x === 9 || y === 0 || y === 14) {
        row.push(2); // Border
      } else {
        row.push(1); // Path/Floor
      }
    }
    map.push(row);
  }
  map[2][8] = 14; // Stairs down
  
  // Decor
  map[2][2] = 11; // PC
  map[4][2] = 10; // Desk
  map[4][6] = 12; // Game Console/TV placeholder (Bookshelf)
  map[5][2] = 9; // Bed
  return map;
})();

const HOUSE_INTERIOR: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 15; y++) {
    const row: number[] = [];
    for (let x = 0; x < 15; x++) {
      if (x === 0 || x === 14 || y === 0 || y === 14) {
        row.push(2); // Border
      } else {
        row.push(1); // Path/Floor
      }
    }
    map.push(row);
  }
  map[14][7] = 1; // Exit
  // Add some decor
  map[2][2] = 13; // Plant
  map[2][12] = 13; // Plant
  map[1][5] = 12; // Bookshelf
  map[1][6] = 12; // Bookshelf
  map[4][6] = 10; // Desk
  map[4][7] = 10; // Desk
  map[4][8] = 11; // PC
  for (let cy = 7; cy <= 9; cy++) {
    for (let cx = 6; cx <= 8; cx++) {
      map[cy][cx] = 9; // Carpet
    }
  }
  return map;
})();

const PROF_LAB: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 15; y++) {
    const row: number[] = [];
    for (let x = 0; x < 15; x++) {
      if (x === 0 || x === 14 || y === 0 || y === 14) {
        row.push(2); // Border
      } else {
        row.push(1); // Path/Floor
      }
    }
    map.push(row);
  }
  map[14][7] = 1; // warp out
  // Add lab decor
  map[1][2] = 12; map[1][3] = 12; map[1][4] = 12; // Bookshelves
  map[1][10] = 12; map[1][11] = 12; map[1][12] = 12; // Bookshelves
  map[12][2] = 13; map[12][12] = 13; // Plants
  map[4][5] = 10; map[4][6] = 11; map[4][7] = 10; map[4][8] = 11; map[4][9] = 10; // Row of desks & PCs
  for (let cy = 8; cy <= 11; cy++) {
    for (let cx = 5; cx <= 9; cx++) {
      map[cy][cx] = 9; // Large carpet
    }
  }
  return map;
})();

const CRONOS_HUB: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 30; y++) {
    const row: number[] = [];
    for (let x = 0; x < 30; x++) {
      if (x === 0 || x === 29 || y === 0 || y === 29) {
        row.push(2); // Border
      } else if (y === 10 && x >= 5 && x <= 9) { // Healing Station
        row.push(2);
      } else if (y === 10 && x >= 15 && x <= 19) { // Mart
        row.push(2);
      } else {
        row.push(1); // Path/Floor
      }
    }
    map.push(row);
  }
  map[10][7] = 1; // Healing station door
  map[10][17] = 1; // Mart door
  map[29][15] = 1; // South exit
    for (let y = 15; y <= 18; y++) for (let x = 25; x <= 29; x++) map[y][x] = 7;
  map[19][27] = 1;
  return map;
})();

const HEALING_STATION: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 10; y++) {
    const row: number[] = [];
    for (let x = 0; x < 10; x++) {
      if (x === 0 || x === 9 || y === 0 || y === 9) row.push(2);
      else if (y === 3 && x >= 3 && x <= 6) row.push(10); // Counter as desks
      else row.push(1);
    }
    map.push(row);
  }
  map[9][4] = 1; // Exit
  map[3][4] = 11; map[3][5] = 11; // PCs on counter
  map[1][1] = 13; map[1][8] = 13; // Plants
  map[8][1] = 13; map[8][8] = 13; // Plants
  for (let cy = 5; cy <= 7; cy++) {
    for (let cx = 3; cx <= 6; cx++) {
      map[cy][cx] = 9; // Carpet in front of counter
    }
  }
  return map;
})();

const MART_INTERIOR: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 10; y++) {
    const row: number[] = [];
    for (let x = 0; x < 10; x++) {
      if (x === 0 || x === 9 || y === 0 || y === 9) row.push(2);
      else if (y === 4 && x >= 7 && x <= 8) row.push(10); // Counter as desk
      else row.push(1);
    }
    map.push(row);
  }
  map[9][4] = 1; // Exit
  map[1][1] = 12; map[1][2] = 12; // Shelves
  map[3][1] = 12; map[3][2] = 12; // Shelves
  map[5][1] = 12; map[5][2] = 12; // Shelves
  map[7][1] = 12; map[7][2] = 12; // Shelves
  map[4][8] = 11; // Cash register PC
  map[8][8] = 13; // Plant
  for (let cy = 1; cy <= 8; cy++) {
    map[cy][4] = 9; map[cy][5] = 9; // Aisle carpet
  }
  return map;
})();

const CRONOS_GROVE: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 30; x++) {
      if (x === 0 || x === 29 || y === 0 || y === 39) row.push(2); // Border
      else if (mapRandom() < 0.1) row.push(2); // Obstacles
      else if (mapRandom() < 0.4) row.push(3); // A lot of tall grass
      else row.push(1); // Path
    }
    map.push(row);
  }
  
  // Add a pond in the middle
  for (let y = 15; y < 25; y++) {
    for (let x = 18; x < 26; x++) {
      // Shape the pond a bit
      if ((y === 15 || y === 24) && (x === 18 || x === 25)) continue;
      map[y][x] = TileType.Water;
    }
  }

  map[39][15] = 1; // South exit
  map[0][15] = 1; // North exit
  // Clear a path
  for (let y = 0; y < 40; y++) {
    if (map[y][15] === 2) map[y][15] = 1;
    if (map[y][15] === TileType.Water) map[y][15] = 1; // bridge
  }
  // Secret potion bush
  map[37][13] = 2; // Bush
  return map;
})();

const ROCK_HUB: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 30; y++) {
    const row: number[] = [];
    for (let x = 0; x < 30; x++) {
      if (x === 0 || x === 29 || y === 0 || y === 29) {
        row.push(2); // Border
      } else if (y === 10 && x >= 5 && x <= 9) { // Healing Station
        row.push(2);
      } else if (y === 10 && x >= 15 && x <= 19) { // Mart
        row.push(2);
      } else if (y === 15 && x >= 10 && x <= 14) { // Gym
        row.push(2);
      } else {
        row.push(1); // Path/Floor
      }
    }
    map.push(row);
  }
  map[10][7] = 1; // Healing station door
  map[10][17] = 1; // Mart door
  map[15][12] = 1; // Gym door
  map[29][15] = 1; // South exit
  return map;
})();


const CRONOS_HUB_GYM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 20; y++) {
    const row: number[] = [];
    for (let x = 0; x < 20; x++) {
      if (x === 0 || x === 19 || y === 0 || y === 19) row.push(2);
      else row.push(1);
    }
    map.push(row);
  }
  // Add some gym flair (carpet runner)
  for (let cy = 2; cy <= 18; cy++) {
    map[cy][9] = 9;
    map[cy][10] = 9;
  }
  return map;
})();

const ROCK_HUB_GYM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 20; y++) {
    const row: number[] = [];
    for (let x = 0; x < 20; x++) {
      if (x === 0 || x === 19 || y === 0 || y === 19) row.push(2);
      else row.push(1);
    }
    map.push(row);
  }
  // Add some gym flair (carpet runner)
  for (let cy = 2; cy <= 18; cy++) {
    map[cy][9] = 9;
    map[cy][10] = 9;
  }
  return map;
})();

const MOON_PATH: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 30; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 29) row.push(2); // Border
      else if (mapRandom() < 0.2) row.push(3); // Grass
      else row.push(1); // Path
    }
    map.push(row);
  }
  map[15][39] = 1; // East exit
  return map;
})();


const INDIGO_PLATEAU: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 20; y++) {
    const row: number[] = [];
    for (let x = 0; x < 20; x++) {
      if (x === 0 || x === 19 || y === 0 || y === 19) row.push(2);
      else if (y === 5 && x >= 8 && x <= 12) row.push(2); // Door to champion
      else row.push(1);
    }
    map.push(row);
  }
  map[5][10] = 1; // Door
  map[19][10] = 1; // Bottom exit
  map[0][10] = 1; // North passage, opens after becoming Grand Oracle
  return map;
})();

const CHAMPION_ROOM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 20; y++) {
    const row: number[] = [];
    for (let x = 0; x < 20; x++) {
      if (x === 0 || x === 19 || y === 0 || y === 19) row.push(2);
      else row.push(1);
    }
    map.push(row);
  }
  // Add huge carpet runner
  for (let cy = 2; cy <= 18; cy++) {
    map[cy][8] = 9; map[cy][9] = 9; map[cy][10] = 9; map[cy][11] = 9;
  }
  return map;
})();

const WATER_HUB: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 30; y++) {
    const row: number[] = [];
    for (let x = 0; x < 30; x++) {
      if (x === 0 || x === 29 || y === 0 || y === 29) {
        row.push(2);
      } else if (y === 10 && x >= 5 && x <= 9) {
        row.push(2);
      } else if (y === 10 && x >= 15 && x <= 19) {
        row.push(2);
      } else if (y === 15 && x >= 10 && x <= 14) {
        row.push(2);
      } else if (y >= 20 && y <= 23 && x >= 20 && x <= 25) {
        row.push(2);
      } else if (mapRandom() < 0.1) {
        row.push(TileType.Water);
      } else {
        row.push(1);
      }
    }
    map.push(row);
  }
  map[10][7] = 1; // Healing station door
  map[10][17] = 1; // Mart door
  map[15][12] = 1; // Gym door
  map[23][22] = 1; // House door
  map[15][29] = 1; // East exit (from Moon path)
  map[15][0] = 1; // West exit (to Ice path)
  
  for(let x=6;x<=8;x++) map[11][x] = 1;
  for(let x=16;x<=18;x++) map[11][x] = 1;
  for(let x=11;x<=13;x++) map[16][x] = 1;
  for(let x=21;x<=23;x++) map[24][x] = 1;
  for(let x=28;x<=29;x++) map[15][x] = 1;
  for(let x=0;x<=2;x++) map[15][x] = 1;
  return map;
})();

const WATER_HUB_GYM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 20; y++) {
    const row: number[] = [];
    for (let x = 0; x < 20; x++) {
      if (x === 0 || x === 19 || y === 0 || y === 19) row.push(2);
      else row.push(1);
    }
    map.push(row);
  }
  // Add some gym flair (carpet runner)
  for (let cy = 2; cy <= 18; cy++) {
    map[cy][9] = 9;
    map[cy][10] = 9;
  }
  return map;
})();

const ICE_PATH: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 30; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 29) row.push(2); // Border
      else if (mapRandom() < 0.2) row.push(3); // Grass
      else row.push(1); // Path
    }
    map.push(row);
  }
  map[15][39] = 1; // East exit
  map[15][0] = 1; // West exit
  return map;
})();



const CIPHER_BASTION: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 50; x++) {
      if (x === 0 || x === 49 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.1) row.push(2);
      else row.push(0);
    }
    map.push(row);
  }
  // Clear paths
  for (let x = 1; x < 49; x++) map[19][x] = 1; // Main E-W path
  
  // Buildings
  // Gym
  for (let y = 15; y <= 18; y++) for (let x = 15; x <= 19; x++) map[y][x] = 7;
  map[19][17] = 1; // door path
  // Mart
  for (let y = 15; y <= 18; y++) for (let x = 30; x <= 34; x++) map[y][x] = 7;
  map[19][32] = 1; // door path
  // Center
  for (let y = 15; y <= 18; y++) for (let x = 5; x <= 9; x++) map[y][x] = 7;
  map[19][7] = 1; // door path
  // House
  for (let y = 25; y <= 28; y++) for (let x = 15; x <= 19; x++) map[y][x] = 7;
  map[24][17] = 1; map[29][17] = 1;
  return map;
})();

const SHARD_STEPPES: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 50; x++) {
      if (x === 0 || x === 49 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.15) row.push(3); // Grass
      else if (mapRandom() < 0.1) row.push(2);
      else row.push(0);
    }
    map.push(row);
  }
  for (let x = 1; x < 49; x++) map[19][x] = 1; // E-W path
  
  // Gym
  for (let y = 10; y <= 13; y++) for (let x = 20; x <= 24; x++) map[y][x] = 7;
  map[14][22] = 1; map[15][22] = 1; map[16][22] = 1; map[17][22] = 1; map[18][22] = 1; map[19][22] = 1;
  // Center
  for (let y = 22; y <= 25; y++) for (let x = 20; x <= 24; x++) map[y][x] = 7;
  map[21][22] = 1;
  return map;
})();

const VEIL_MARSHES: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 50; x++) {
      if (x === 0 || x === 49 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.2) row.push(6); // Water/marsh
      else if (mapRandom() < 0.1) row.push(2);
      else row.push(0);
    }
    map.push(row);
  }
  for (let x = 1; x < 49; x++) map[19][x] = 1; // E-W path
  for (let y = 19; y < 39; y++) map[y][25] = 1; // N-S path to Grove
  
  // Gym
  for (let y = 20; y <= 23; y++) for (let x = 20; x <= 24; x++) map[y][x] = 7;
  map[24][22] = 1; map[25][22] = 1; map[26][22] = 1;
  // Center
  for (let y = 10; y <= 13; y++) for (let x = 25; x <= 29; x++) map[y][x] = 7;
  map[14][27] = 1; map[15][27] = 1; map[16][27] = 1; map[17][27] = 1; map[18][27] = 1; map[19][27] = 1;
  return map;
})();

const GOVERNANCE_GROVE: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 50; x++) {
      if (x === 0 || x === 49 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.2) row.push(3); // Grass
      else if (mapRandom() < 0.1) row.push(2); // Tree
      else row.push(0);
    }
    map.push(row);
  }
  for (let x = 25; x < 49; x++) map[19][x] = 1; // E-W path out to right
  for (let y = 1; y < 19; y++) map[y][25] = 1; // N-S path from Marshes
  
  // Gym
  for (let y = 25; y <= 28; y++) for (let x = 25; x <= 29; x++) map[y][x] = 7;
  map[24][27] = 1; map[23][27] = 1; map[22][27] = 1; map[21][27] = 1; map[20][27] = 1; map[19][27] = 1;
  // Center
  for (let y = 15; y <= 18; y++) for (let x = 30; x <= 34; x++) map[y][x] = 7;
  map[19][32] = 1;
  return map;
})();

const BRIDGEPORT_SPIRES: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 50; x++) {
      if (x === 0 || x === 49 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.1) row.push(2); 
      else row.push(0);
    }
    map.push(row);
  }
  for (let x = 1; x < 49; x++) map[19][x] = 1; // E-W path
  
  // Gym
  for (let y = 15; y <= 18; y++) for (let x = 25; x <= 29; x++) map[y][x] = 7;
  map[19][27] = 1;
  // Center
  for (let y = 25; y <= 28; y++) for (let x = 15; x <= 19; x++) map[y][x] = 7;
  map[24][17] = 1; map[23][17] = 1; map[22][17] = 1; map[21][17] = 1; map[20][17] = 1; map[19][17] = 1;
  return map;
})();


const CIPHER_BASTION_GYM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 20; y++) {
    const row: number[] = [];
    for (let x = 0; x < 20; x++) {
      if (x === 0 || x === 19 || y === 0 || y === 19) row.push(2);
      else row.push(1);
    }
    map.push(row);
  }
  for (let cy = 2; cy <= 18; cy++) {
    map[cy][9] = 9;
    map[cy][10] = 9;
  }
  return map;
})();
const SHARD_STEPPES_GYM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 20; y++) {
    const row: number[] = [];
    for (let x = 0; x < 20; x++) {
      if (x === 0 || x === 19 || y === 0 || y === 19) row.push(2);
      else row.push(1);
    }
    map.push(row);
  }
  for (let cy = 2; cy <= 18; cy++) {
    map[cy][9] = 9;
    map[cy][10] = 9;
  }
  return map;
})();
const VEIL_MARSHES_GYM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 20; y++) {
    const row: number[] = [];
    for (let x = 0; x < 20; x++) {
      if (x === 0 || x === 19 || y === 0 || y === 19) row.push(2);
      else row.push(1);
    }
    map.push(row);
  }
  for (let cy = 2; cy <= 18; cy++) {
    map[cy][9] = 9;
    map[cy][10] = 9;
  }
  return map;
})();
const GOVERNANCE_GROVE_GYM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 20; y++) {
    const row: number[] = [];
    for (let x = 0; x < 20; x++) {
      if (x === 0 || x === 19 || y === 0 || y === 19) row.push(2);
      else row.push(1);
    }
    map.push(row);
  }
  for (let cy = 2; cy <= 18; cy++) {
    map[cy][9] = 9;
    map[cy][10] = 9;
  }
  return map;
})();
const BRIDGEPORT_SPIRES_GYM: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 20; y++) {
    const row: number[] = [];
    for (let x = 0; x < 20; x++) {
      if (x === 0 || x === 19 || y === 0 || y === 19) row.push(2);
      else row.push(1);
    }
    map.push(row);
  }
  for (let cy = 2; cy <= 18; cy++) {
    map[cy][9] = 9;
    map[cy][10] = 9;
  }
  return map;
})();
const MEMPOOL_MINES: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 30; x++) {
      if (x === 0 || x === 29 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.1) row.push(2);
      else row.push(0);
    }
    map.push(row);
  }
  return map;
})();


const ORACLES_PEAK: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.1) row.push(2); 
      else row.push(0);
    }
    map.push(row);
  }
  return map;
})();


const ANCIENT_RELICS: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2); // Border
      else if (mapRandom() < 0.15) row.push(2); // Ruins
      else if (mapRandom() < 0.1) row.push(3); // Tall grass
      else row.push(1); // Path
    }
    map.push(row);
  }
  map[39][20] = 1; // South exit
  map[0][20] = 1;  // North exit
  // Clear paths
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const TESTNET_DIMENSION: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2); // Border
      else if (mapRandom() < 0.2) row.push(5); // Digital void
      else row.push(0); // Floor
    }
    map.push(row);
  }
  map[39][20] = 1; // South exit
  // Clear paths
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const MAINNET_DIMENSION: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2); 
      else if (mapRandom() < 0.25) row.push(3); 
      else row.push(0); 
    }
    map.push(row);
  }
  map[39][20] = 1; 
  map[0][20] = 1;  
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const THE_TRUE_BLOCK: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2); 
      else if (mapRandom() < 0.1) row.push(2); 
      else row.push(4); 
    }
    map.push(row);
  }
  map[39][20] = 1; 
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const HARD_FORK: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2); 
      else if (x === 20 && y > 10) row.push(2); // A literal fork in the path
      else if (mapRandom() < 0.1) row.push(2); 
      else row.push(1); 
    }
    map.push(row);
  }
  map[39][15] = 1; 
  map[39][25] = 1; 
  map[0][20] = 1;  
  for (let y = 1; y < 11; y++) map[y][20] = 1;
  return map;
})();

const BURN_ADDRESS: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2); 
      else if (mapRandom() < 0.2) row.push(2); 
      else row.push(0); // Add lava later if needed, use floor for now
    }
    map.push(row);
  }
  map[39][20] = 1; 
  map[0][20] = 1;  
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const COLD_STORAGE: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2); 
      else if (mapRandom() < 0.15) row.push(2); 
      else row.push(1); 
    }
    map.push(row);
  }
  map[39][20] = 1; 
  map[0][20] = 1;  
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const GENESIS_CAVE: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2); 
      else if (mapRandom() < 0.05) row.push(2); 
      else row.push(4); 
    }
    map.push(row);
  }
  map[39][20] = 1; 
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const THE_DECENTRALIZED_FUTURE: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.2) row.push(3);
      else row.push(0); // grass
    }
    map.push(row);
  }
  map[39][20] = 1;
  map[0][20] = 1;
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const WEB3_GARDEN: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.3) row.push(3);
      else row.push(1);
    }
    map.push(row);
  }
  map[39][20] = 1;
  map[0][20] = 1;
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const DEFI_NEXUS: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.3) row.push(3);
      else row.push(1);
    }
    map.push(row);
  }
  map[39][20] = 1;
  map[0][20] = 1;
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const THE_ETERNAL_CHAIN: number[][] = (() => {
  const map: number[][] = [];
  for (let y = 0; y < 40; y++) {
    const row: number[] = [];
    for (let x = 0; x < 40; x++) {
      if (x === 0 || x === 39 || y === 0 || y === 39) row.push(2);
      else if (mapRandom() < 0.3) row.push(3);
      else row.push(0);
    }
    map.push(row);
  }
  map[39][20] = 1;
  for (let y = 1; y < 39; y++) map[y][20] = 1;
  return map;
})();

const MAPS: Record<string, number[][]> = {
  townMap: TOWN_MAP,
  playerLivingRoom: PLAYER_LIVING_ROOM,
  playerBedroom: PLAYER_BEDROOM,
  houseInterior: HOUSE_INTERIOR,
  shadowHideoutMap: HOUSE_INTERIOR,
  rivalHouseMap: HOUSE_INTERIOR,
  profLabMap: PROF_LAB,
  cronosHubMap: CRONOS_HUB,
  cronosHubGym: CRONOS_HUB_GYM,
  cronosGroveMap: CRONOS_GROVE,
  rockHubMap: ROCK_HUB,
  rockHubGym: ROCK_HUB_GYM,
  moonPathMap: MOON_PATH,
  waterHubMap: WATER_HUB,
  waterHubGym: WATER_HUB_GYM,
  icePathMap: ICE_PATH,
  healingStation: HEALING_STATION,
  martInterior: MART_INTERIOR,
  indigoPlateauMap: INDIGO_PLATEAU,
  championRoomMap: CHAMPION_ROOM,
  cipherBastionMap: CIPHER_BASTION,
  cipherBastionGym: CIPHER_BASTION_GYM,
  shardSteppesMap: SHARD_STEPPES,
  shardSteppesGym: SHARD_STEPPES_GYM,
  veilMarshesMap: VEIL_MARSHES,
  veilMarshesGym: VEIL_MARSHES_GYM,
  governanceGroveMap: GOVERNANCE_GROVE,
  governanceGroveGym: GOVERNANCE_GROVE_GYM,
  bridgeportSpiresMap: BRIDGEPORT_SPIRES,
  bridgeportSpiresGym: BRIDGEPORT_SPIRES_GYM,
  mempoolMinesMap: MEMPOOL_MINES,
  oraclesPeakMap: ORACLES_PEAK,
  ancientRelicsMap: ANCIENT_RELICS,
  testnetDimensionMap: TESTNET_DIMENSION,
  mainnetDimensionMap: MAINNET_DIMENSION,
  trueBlockMap: THE_TRUE_BLOCK,
  hardForkMap: HARD_FORK,
  burnAddressMap: BURN_ADDRESS,
  coldStorageMap: COLD_STORAGE,
  genesisCaveMap: GENESIS_CAVE,
  decentralizedFutureMap: THE_DECENTRALIZED_FUTURE,
  web3GardenMap: WEB3_GARDEN,
  defiNexusMap: DEFI_NEXUS,
  eternalChainMap: THE_ETERNAL_CHAIN
};


function replaceArea(m, sx, sy, w, h, type, doorX, doorY) {
   for (let y = sy; y < sy + h; y++) {
      for (let x = sx; x < sx + w; x++) {
         if (x >= 0 && x < m[0].length && y >= 0 && y < m.length) {
            if (x === sx && y === sy) {
                m[y][x] = type;
            } else if (x === doorX && y === doorY) {
                m[y][x] = TileType.Door; // 8
            } else {
                m[y][x] = TileType.InvisibleSolid; // 21
            }
         }
      }
   }
}

// Patch town map
const town = MAPS['townMap'];
if (town) {
  replaceArea(town, 13, 12, 5, 4, TileType.BuildingHouse, 15, 15);
  replaceArea(town, 18, 12, 5, 4, TileType.BuildingHouse, 20, 15);
  replaceArea(town, 23, 12, 5, 4, TileType.BuildingHouse, 25, 15);
  replaceArea(town, 5, 25, 5, 4, TileType.BuildingHouse, 7, 28);
  replaceArea(town, 25, 25, 5, 4, TileType.BuildingHouse, 27, 28);
  replaceArea(town, 35, 15, 5, 4, TileType.BuildingHouse, 37, 18);
}

// Patch Hubs
['cronosHubMap', 'waterHubMap', 'rockHubMap', 'cipherBastionMap', 'shardSteppesMap', 'veilMarshesMap', 'governanceGroveMap', 'bridgeportSpiresMap'].forEach(h => {
  const m = MAPS[h];
  if (m) {
    replaceArea(m, 5, 7, 5, 4, TileType.BuildingHealth, 7, 10);
    replaceArea(m, 15, 7, 5, 4, TileType.BuildingMart, 17, 10);
    replaceArea(m, 10, 12, 5, 4, TileType.BuildingArena, 12, 15);
  }
});

// Patch any generic 5x4 buildings in other maps
Object.keys(MAPS).forEach(mapName => {
  if (['townMap'].includes(mapName) || mapName.includes('Hub') || mapName.includes('Bastion') || mapName.includes('Steppes') || mapName.includes('Marshes') || mapName.includes('Grove') || mapName.includes('Spires')) return;
  const m = MAPS[mapName];
  for (let y = 0; y < m.length - 3; y++) {
    for (let x = 0; x < m[y].length - 4; x++) {
       let is5x4 = true;
       for (let i = 0; i < 4; i++) {
          for (let j = 0; j < 5; j++) {
             if (m[y+i][x+j] !== TileType.Building) {
                is5x4 = false;
                break;
             }
          }
       }
       if (is5x4) {
          // Assume door is at bottom center (x+2, y+3) or (x+2, y+4)
          // Find if there's a warp there
          let doorX = x + 2;
          let doorY = y + 3;
          replaceArea(m, x, y, 5, 4, TileType.BuildingHouse, doorX, doorY);
       }
    }
  }
});

const WARP_ZONES: Record<string, {x: number, y: number, destMap: string, destX: number, destY: number}[]> = {
  townMap: [
    { x: 15, y: 15, destMap: 'playerLivingRoom', destX: 7, destY: 13 },
    { x: 25, y: 15, destMap: 'rivalHouseMap', destX: 7, destY: 13 },
    { x: 20, y: 15, destMap: 'profLabMap', destX: 7, destY: 13 },
    { x: 7, y: 28, destMap: 'houseInterior', destX: 7, destY: 13 },
    { x: 27, y: 28, destMap: 'shadowHideoutMap', destX: 7, destY: 13 },
    { x: 37, y: 18, destMap: 'houseInterior', destX: 7, destY: 13 },
    { x: 15, y: 0, destMap: 'cronosHubMap', destX: 15, destY: 28 }
  ],

  playerLivingRoom: [
    { x: 7, y: 14, destMap: 'townMap', destX: 15, destY: 16 },
    { x: 12, y: 2, destMap: 'playerBedroom', destX: 8, destY: 3 }
  ],
  playerBedroom: [
    { x: 8, y: 2, destMap: 'playerLivingRoom', destX: 12, destY: 3 }
  ],
  houseInterior: [
    { x: 7, y: 14, destMap: 'RETURN', destX: 0, destY: 0 }
  ],
  shadowHideoutMap: [
    { x: 7, y: 14, destMap: 'townMap', destX: 27, destY: 29 }
  ],
  rivalHouseMap: [
    { x: 7, y: 14, destMap: 'townMap', destX: 25, destY: 16 }
  ],
  profLabMap: [
    { x: 7, y: 14, destMap: 'townMap', destX: 20, destY: 16 }
  ],
  cronosHubMap: [
    { x: 15, y: 29, destMap: 'townMap', destX: 15, destY: 1 },
    { x: 7, y: 10, destMap: 'healingStation', destX: 4, destY: 8 },
    { x: 17, y: 10, destMap: 'martInterior', destX: 4, destY: 8 },
    { x: 15, y: 0, destMap: 'cronosGroveMap', destX: 15, destY: 38 }
  ,
    { x: 27, y: 19, destMap: 'cronosHubGym', destX: 10, destY: 18 }
  ],
  cronosGroveMap: [
    { x: 15, y: 39, destMap: 'cronosHubMap', destX: 15, destY: 1 },
    { x: 15, y: 0, destMap: 'rockHubMap', destX: 15, destY: 28 }
  ,
    { x: 15, y: 0, destMap: 'mempoolMinesMap', destX: 15, destY: 28 }
  ],
  cronosHubGym: [
    { x: 10, y: 19, destMap: 'cronosHubMap', destX: 27, destY: 20 }
  ],
  rockHubMap: [
    { x: 15, y: 29, destMap: 'cronosGroveMap', destX: 15, destY: 1 },
    { x: 7, y: 10, destMap: 'healingStation', destX: 4, destY: 8 },
    { x: 17, y: 10, destMap: 'martInterior', destX: 4, destY: 8 },
    { x: 12, y: 15, destMap: 'rockHubGym', destX: 7, destY: 13 },
    { x: 0, y: 15, destMap: 'moonPathMap', destX: 38, destY: 15 }
  ],
  moonPathMap: [
    { x: 39, y: 15, destMap: 'rockHubMap', destX: 1, destY: 15 },
    { x: 0, y: 15, destMap: 'waterHubMap', destX: 28, destY: 15 }
  ],
  waterHubMap: [
    { x: 29, y: 15, destMap: 'moonPathMap', destX: 1, destY: 15 },
    { x: 7, y: 10, destMap: 'healingStation', destX: 4, destY: 8 },
    { x: 17, y: 10, destMap: 'martInterior', destX: 4, destY: 8 },
    { x: 12, y: 15, destMap: 'waterHubGym', destX: 7, destY: 13 },
    { x: 22, y: 23, destMap: 'houseInterior', destX: 7, destY: 13 },
    { x: 0, y: 15, destMap: 'cipherBastionMap', destX: 48, destY: 19 }
  ],
  waterHubGym: [
    { x: 7, y: 14, destMap: 'waterHubMap', destX: 12, destY: 16 }
  ],
  icePathMap: [
    { x: 39, y: 15, destMap: 'bridgeportSpiresMap', destX: 48, destY: 19 },
    { x: 0, y: 15, destMap: 'indigoPlateauMap', destX: 18, destY: 10 }
  ],
  indigoPlateauMap: [
    { x: 10, y: 19, destMap: 'bridgeportSpiresMap', destX: 48, destY: 19 },
    { x: 10, y: 5, destMap: 'championRoomMap', destX: 7, destY: 13 },
    { x: 10, y: 0, destMap: 'oraclesPeakMap', destX: 20, destY: 38 }
  ],
  championRoomMap: [
    { x: 7, y: 14, destMap: 'indigoPlateauMap', destX: 10, destY: 6 }
  ],
  rockHubGym: [
    { x: 7, y: 14, destMap: 'rockHubMap', destX: 12, destY: 16 }
  ],
  healingStation: [
    { x: 4, y: 9, destMap: 'RETURN', destX: 0, destY: 0 }
  ],
  martInterior: [
    { x: 4, y: 9, destMap: 'RETURN', destX: 0, destY: 0 }
  ]
,
  cipherBastionMap: [
    { x: 17, y: 19, destMap: 'cipherBastionGym', destX: 10, destY: 18 },
    { x: 32, y: 19, destMap: 'martInterior', destX: 4, destY: 8 },
    { x: 7, y: 19, destMap: 'healingStation', destX: 4, destY: 8 },
    { x: 17, y: 29, destMap: 'houseInterior', destX: 7, destY: 13 },
    { x: 0, y: 19, destMap: 'waterHubMap', destX: 48, destY: 15 },
    { x: 49, y: 19, destMap: 'shardSteppesMap', destX: 1, destY: 19 }
  ],
  cipherBastionGym: [
    { x: 10, y: 19, destMap: 'cipherBastionMap', destX: 17, destY: 20 }
  ],
  shardSteppesMap: [
    { x: 0, y: 19, destMap: 'cipherBastionMap', destX: 48, destY: 19 },
    { x: 22, y: 14, destMap: 'shardSteppesGym', destX: 10, destY: 18 },
    { x: 22, y: 21, destMap: 'healingStation', destX: 4, destY: 8 },
    { x: 49, y: 19, destMap: 'veilMarshesMap', destX: 1, destY: 19 }
  ],
  shardSteppesGym: [
    { x: 10, y: 19, destMap: 'shardSteppesMap', destX: 22, destY: 15 }
  ],
  veilMarshesMap: [
    { x: 0, y: 19, destMap: 'shardSteppesMap', destX: 48, destY: 19 },
    { x: 22, y: 24, destMap: 'veilMarshesGym', destX: 10, destY: 18 },
    { x: 27, y: 14, destMap: 'healingStation', destX: 4, destY: 8 },
    { x: 25, y: 39, destMap: 'governanceGroveMap', destX: 25, destY: 1 }
  ],
  veilMarshesGym: [
    { x: 10, y: 19, destMap: 'veilMarshesMap', destX: 22, destY: 25 }
  ],
  governanceGroveMap: [
    { x: 25, y: 0, destMap: 'veilMarshesMap', destX: 25, destY: 38 },
    { x: 27, y: 24, destMap: 'governanceGroveGym', destX: 10, destY: 18 },
    { x: 32, y: 19, destMap: 'healingStation', destX: 4, destY: 8 },
    { x: 49, y: 19, destMap: 'bridgeportSpiresMap', destX: 1, destY: 19 }
  ],
  governanceGroveGym: [
    { x: 10, y: 19, destMap: 'governanceGroveMap', destX: 27, destY: 30 }
  ],
  bridgeportSpiresMap: [
    { x: 0, y: 19, destMap: 'governanceGroveMap', destX: 48, destY: 19 },
    { x: 27, y: 19, destMap: 'bridgeportSpiresGym', destX: 10, destY: 18 },
    { x: 17, y: 24, destMap: 'healingStation', destX: 4, destY: 8 },
    { x: 49, y: 19, destMap: 'indigoPlateauMap', destX: 10, destY: 18 },
    { x: 40, y: 19, destMap: 'icePathMap', destX: 38, destY: 15 }
  ],
  bridgeportSpiresGym: [
    { x: 10, y: 19, destMap: 'bridgeportSpiresMap', destX: 27, destY: 20 }
  ],
  mempoolMinesMap: [
    // Connected to Cronos Grove
    { x: 15, y: 29, destMap: 'cronosGroveMap', destX: 15, destY: 1 }
  ],
  oraclesPeakMap: [
    
    // Connected to Indigo Plateau
    { x: 20, y: 39, destMap: 'indigoPlateauMap', destX: 1, destY: 10 }
  ,
    { x: 20, y: 0, destMap: 'ancientRelicsMap', destX: 20, destY: 38 }
  ],
  ancientRelicsMap: [
    { x: 20, y: 39, destMap: 'oraclesPeakMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'testnetDimensionMap', destX: 20, destY: 38 }
  ],
  testnetDimensionMap: [
    { x: 20, y: 39, destMap: 'ancientRelicsMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'mainnetDimensionMap', destX: 20, destY: 38 }
  ],
  mainnetDimensionMap: [
    { x: 20, y: 39, destMap: 'testnetDimensionMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'trueBlockMap', destX: 20, destY: 38 }
  ],
  trueBlockMap: [
    { x: 20, y: 39, destMap: 'mainnetDimensionMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'hardForkMap', destX: 20, destY: 38 }
  ],
  hardForkMap: [
    { x: 15, y: 39, destMap: 'trueBlockMap', destX: 20, destY: 1 },
    { x: 25, y: 39, destMap: 'trueBlockMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'burnAddressMap', destX: 20, destY: 38 }
  ],
  burnAddressMap: [
    { x: 20, y: 39, destMap: 'hardForkMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'coldStorageMap', destX: 20, destY: 38 }
  ],
  coldStorageMap: [
    { x: 20, y: 39, destMap: 'burnAddressMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'genesisCaveMap', destX: 20, destY: 38 }
  ],
  genesisCaveMap: [
    { x: 20, y: 39, destMap: 'coldStorageMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'decentralizedFutureMap', destX: 20, destY: 38 }
  ],
  decentralizedFutureMap: [
    { x: 20, y: 39, destMap: 'genesisCaveMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'web3GardenMap', destX: 20, destY: 38 }
  ],
  web3GardenMap: [
    { x: 20, y: 39, destMap: 'decentralizedFutureMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'defiNexusMap', destX: 20, destY: 38 }
  ],
  defiNexusMap: [
    { x: 20, y: 39, destMap: 'web3GardenMap', destX: 20, destY: 1 },
    { x: 20, y: 0, destMap: 'eternalChainMap', destX: 20, destY: 38 }
  ],
  eternalChainMap: [
    { x: 20, y: 39, destMap: 'defiNexusMap', destX: 20, destY: 1 }
  ]
};

interface DialogueNode {
  text: string;
  choices?: { text: string; nextId: string | null }[];
  nextId?: string | null;
  setFlag?: { flag: string; value: boolean };
  giveItem?: { itemId: string; quantity: number; category: 'items' | 'medicine' | 'keyItems' };
  giveWolfie?: { id: string; level: number };
  setStarter?: string;
  openShop?: boolean;
  triggerWildBattle?: { id: string; level: number, postBattleWarp?: { destMap: string, destX: number, destY: number } };
  healParty?: boolean;
  openPC?: boolean;
  warp?: { destMap: string, destX: number, destY: number };
}

class NPC {
  map: string = '';
  x: number = 0;
  y: number = 0;
  spriteId?: string;
  direction?: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' = 'DOWN';
  text?: string;
  dialogue?: Record<string, DialogueNode>;
  startNode?: string;
  behavior?: 'Static' | 'Random' | 'Pathing';
  path?: {x: number, y: number}[];
  pathIndex?: number;
  behaviorTimer?: number;
  conditionalBranches?: {
    flag: string;
    flagValue: boolean;
    text?: string;
    dialogue?: Record<string, DialogueNode>;
    startNode?: string;
  }[];
  hideIfFlag?: { flag: string; value: boolean };
  requireFlag?: string;

  constructor(data: Partial<NPC>) {
    Object.assign(this, data);
    if (!this.direction) this.direction = 'DOWN';
  }
}

class Trainer extends NPC {
  name: string = 'Trainer';
  viewDistance: number = 3;
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' = 'DOWN';
  trainerState: 'idle' | 'spotted' | 'moving' | 'defeated' = 'idle';
  spottedTimer: number = 0;
  moveTimer: number = 0;
  party: { id: string, level: number }[] = [];
  moneyReward: number = 100;
  defeatDialogue: string = "I lost...";
  potions: number = 0;
  onDefeatFlag?: string;
  requireFlag?: string;

  constructor(data: Partial<Trainer>) {
    super(data);
    if (data.name !== undefined) this.name = data.name;
    if (data.viewDistance !== undefined) this.viewDistance = data.viewDistance;
    if (data.direction !== undefined) this.direction = data.direction;
    if (data.party !== undefined) this.party = data.party;
    if (data.moneyReward !== undefined) this.moneyReward = data.moneyReward;
    if (data.defeatDialogue !== undefined) this.defeatDialogue = data.defeatDialogue;
    if (data.potions !== undefined) this.potions = data.potions;
    if (data.onDefeatFlag !== undefined) this.onDefeatFlag = data.onDefeatFlag;
    if (data.requireFlag !== undefined) this.requireFlag = data.requireFlag;
  }
}

interface EventTrigger {
  map: string;
  x: number;
  y: number;
  callbackFunction: (engine: any) => void;
  hasTriggered?: boolean;
}

const EVENT_TRIGGERS: EventTrigger[] = [];

const INTERACTABLE_OBJECTS: (NPC | Trainer)[] = [
  // CH 1: Prologue & The Choosing
  new NPC({
    map: 'townMap', x: 20, y: 16,
    spriteId: 'prof',
    behavior: 'Static', direction: 'DOWN',
    hideIfFlag: { flag: "metCronosOutside", value: true },
    dialogue: {
      "start": {
        text: "Prof. Cronos: Good morning, Chain Seeker. I imagine you already know what today is.",
        choices: [
          { text: "The day I finally get to leave.", nextId: "ready" },
          { text: "I'm not sure I'm ready.", nextId: "ready" },
          { text: "Kael looks like he's about to burst.", nextId: "ready" }
        ]
      },
      "ready": {
        text: "Prof. Cronos: Anyone who tells you they felt ready on this exact morning is telling you a story they like better than the true one.\nKael: Some of us felt ready since we were six!\nProf. Cronos: Yes. I remember. Come on, then. Inside.",
        setFlag: { flag: "metCronosOutside", value: true }
      }
    }
  }),
  new NPC({
    map: 'townMap', x: 19, y: 16,
    behavior: 'Static', direction: 'DOWN',
    hideIfFlag: { flag: "metCronosOutside", value: true },
    text: "Kael: There you are. I've been up since the birds. The actual birds, not the wolf ones."
  }),
  new NPC({
    map: 'profLabMap', x: 7, y: 5,
    spriteId: 'prof',
    behavior: 'Static', direction: 'DOWN',
    requireFlag: "metCronosOutside",
    hideIfFlag: { flag: "gotStarter", value: true },
    text: "Prof. Cronos: Three Cores. Three companions. Go on. Nobody's watching you pick wrong, because there isn't one."
  }),
  new NPC({
    map: 'profLabMap', x: 5, y: 5,
    behavior: 'Static', direction: 'DOWN',
    requireFlag: "metCronosOutside",
    hideIfFlag: { flag: "gotStarter", value: true },
    text: "Kael: Can I just say — I already know which one I want.\nProf. Cronos: It won't make the choosing go any faster."
  }),
  new NPC({
    map: 'profLabMap', x: 6, y: 7,
    behavior: 'Static',
    hideIfFlag: { flag: "gotStarter", value: true },
    requireFlag: "metCronosOutside",
    dialogue: {
      "start": {
        text: "It's the Vine-Core. Choose this starter?",
        choices: [ { text: "Yes", nextId: "choseVine" }, { text: "No", nextId: null } ]
      },
      "choseVine": {
        text: "You chose Vine-Core! Kael grabs the Blaze-Node.",
        giveWolfie: { id: "w_001", level: 5 },
        setFlag: { flag: "gotStarter", value: true },
        setStarter: "w_001",
        nextId: "rivalBattle"
      },
      "rivalBattle": {
        text: "Kael: Right. First duel. Before either of us leaves this room. I want to know what I'm working with.",
        triggerWildBattle: { id: "w_004", level: 5 }
      }
    }
  }),
  new NPC({
    map: 'profLabMap', x: 7, y: 7,
    behavior: 'Static',
    hideIfFlag: { flag: "gotStarter", value: true },
    requireFlag: "metCronosOutside",
    dialogue: {
      "start": {
        text: "It's the Blaze-Node. Choose this starter?",
        choices: [ { text: "Yes", nextId: "choseBlaze" }, { text: "No", nextId: null } ]
      },
      "choseBlaze": {
        text: "You chose Blaze-Node! Kael grabs the Aqua-Bridge.",
        giveWolfie: { id: "w_004", level: 5 },
        setFlag: { flag: "gotStarter", value: true },
        setStarter: "w_004",
        nextId: "rivalBattle"
      },
      "rivalBattle": {
        text: "Kael: Right. First duel. Before either of us leaves this room. I want to know what I'm working with.",
        triggerWildBattle: { id: "w_007", level: 5 }
      }
    }
  }),
  new NPC({
    map: 'profLabMap', x: 8, y: 7,
    behavior: 'Static',
    hideIfFlag: { flag: "gotStarter", value: true },
    requireFlag: "metCronosOutside",
    dialogue: {
      "start": {
        text: "It's the Aqua-Bridge. Choose this starter?",
        choices: [ { text: "Yes", nextId: "choseAqua" }, { text: "No", nextId: null } ]
      },
      "choseAqua": {
        text: "You chose Aqua-Bridge! Kael grabs the Blaze-Node.",
        giveWolfie: { id: "w_007", level: 5 },
        setFlag: { flag: "gotStarter", value: true },
        setStarter: "w_007",
        nextId: "rivalBattle"
      },
      "rivalBattle": {
        text: "Kael: Right. First duel. Before either of us leaves this room. I want to know what I'm working with.",
        triggerWildBattle: { id: "w_004", level: 5 }
      }
    }
  }),
  new NPC({
    map: 'profLabMap', x: 7, y: 6,
    behavior: 'Static',
    requireFlag: "gotStarter",
    hideIfFlag: { flag: "gotPokedex", value: true },
    dialogue: {
      "start": {
        text: "Prof. Cronos: That's quite enough data for one morning. Here, take the Chain Link and this Resonance Orb.",
        giveItem: { itemId: "pokeball", quantity: 5, category: "items" },
        setFlag: { flag: "gotPokedex", value: true },
        nextId: "passphrase"
      },
      "passphrase": {
        text: "Somewhere in you, right now, is a song. It's yours, and it's the only thing that can open a Vault that belongs to you. Sing it to your own Vault, and only your own Vault.",
        nextId: "road"
      },
      "road": {
        text: "Go on, then. Both of you. The road doesn't get shorter for waiting on it."
      }
    }
  }),
  new NPC({
    map: 'townMap', x: 15, y: 3,
    behavior: 'Static',
    requireFlag: "gotPokedex",
    hideIfFlag: { flag: "kael_gate_done", value: true },
    dialogue: {
      "start": {
        text: "Kael: Close. That was close. I'm choosing to remember it as a tie.",
        choices: [ {text: "Next", nextId: "part2" } ]
      },
      "part2": {
        text: "Hey. For what it's worth — glad it's you out here too. Not because I need the company. Just easier to have someone to beat later.",
        setFlag: { flag: "kael_gate_done", value: true }
      }
    }
  }),
  
  // CH 2: First Steps
  new NPC({
    map: 'cronosHubMap', x: 19, y: 15,
    behavior: 'Static',
    text: "Local Trader: He asked to hear my song. Just once, 'just to set things up.' Didn't think twice about it — it felt like paperwork, not a secret."
  }),
  new NPC({
    map: 'cronosHubMap', x: 21, y: 16,
    behavior: 'Static',
    text: "Elder Stallkeep: That's the trick of it, dear. It's never dressed up as a secret. It's dressed up as a formality."
  }),

  // CH 3: Proofwood Hollow
  new NPC({
    map: 'rockHubMap', x: 10, y: 25,
    behavior: 'Static',
    text: "Apprentice: New face. You here for Thane Ember? Everyone's here for Thane Ember eventually. Get all three forges lit right, and he'll know you mean it."
  }),
  new Trainer({
    map: 'rockHubGym', x: 10, y: 10,
    name: "Thane Ember",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Thane Ember: Hardest one first. Good. Most people light the easy one first, feel good about themselves, and give up by the second.",
    party: [{id: "w_021", level: 12}, {id: "w_027", level: 14}],
    moneyReward: 1200,
    defeatDialogue: "There it is. You didn't quit when it got difficult. That's the Work Badge — earned, not given.",
    onDefeatFlag: "workBadge",
    potions: 1
  }),

  // CH 4: Stakeholm Fields
  new Trainer({
    map: 'cronosGroveMap', x: 20, y: 15,
    name: "Halden Stakewell",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 2,
    text: "Halden Stakewell: You'll want the badge. Everyone who walks up this terrace wants the badge. Nobody is ready for what earning it actually costs. Time.",
    party: [{id: "w_031", level: 20}, {id: "w_034", level: 21}], 
    moneyReward: 2000,
    defeatDialogue: "There it is. Stake Badge. And Stake Root — plant it wherever the ground looks like it needs a reason to hold.",
    onDefeatFlag: "stakeBadge",
    potions: 2
  }),
  new NPC({
    map: 'cronosGroveMap', x: 15, y: 35,
    behavior: 'Static',
    requireFlag: "stakeBadge",
    hideIfFlag: { flag: "ch4_rival_done", value: true },
    dialogue: {
      "start": {
        text: "Kael: There you are. Took you long enough. You waited. On purpose. For a plant. I wouldn't have. I got my badge an hour ago.",
        choices: [ { text: "Maybe that's why it worked.", nextId: "part2" } ]
      },
      "part2": {
        text: "See, that — that's the whole disagreement, right there. Come on. Cipher Bastion's next.",
        setFlag: { flag: "ch4_rival_done", value: true }
      }
    }
  }),

  // CH 5: Cipher Bastion
  new NPC({
    map: 'cipherBastionMap', x: 20, y: 15,
    behavior: 'Static',
    text: "Sela: Visitor. Guardian's inside, past the second vault door. Vex likes people who notice details, not people who force locks."
  }),
  new NPC({
    map: 'cipherBastionMap', x: 25, y: 15,
    behavior: 'Static',
    text: "Elder Merrot: Lost my Long Verse in a flood, of all things. Twelve pieces to a proper Verse, and I've spent longer looking for them..."
  }),
  new Trainer({
    map: 'cipherBastionGym', x: 10, y: 10,
    name: "Vex Cipherborn",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Vex: You got through faster than most. Either you're clever, or someone told you the pattern. Let's see what you're made of.",
    party: [{id: "w_041", level: 28}, {id: "w_048", level: 30}],
    moneyReward: 3000,
    defeatDialogue: "There it is. Cipher Badge — and the Cipher Key, for locks that aren't quite so willing to talk you through them.",
    onDefeatFlag: "cipherBadge",
    potions: 2
  }),

  // CH 6: Liquidity Lakes
  new Trainer({
    map: 'waterHubGym', x: 10, y: 10,
    name: "Naia Flowtide",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Naia Flowtide: Made it through without draining a single pool for yourself. Speaks well of you. Let's see if you trade as well in a fight.",
    party: [{id: "w_051", level: 32}, {id: "w_056", level: 34}],
    moneyReward: 3500,
    defeatDialogue: "There it is! Flow Badge — and Bridge Surf. Docks are that way, your friend's been waiting.",
    onDefeatFlag: "flowBadge",
    potions: 3
  }),
  new Trainer({
    map: 'waterHubMap', x: 10, y: 15,
    name: "Kael",
    behavior: 'Static',
    direction: 'RIGHT',
    viewDistance: 4,
    requireFlag: "flowBadge",
    hideIfFlag: { flag: "ch6_rival_done", value: true },
    text: "Kael: Finally. Flow Badge, I take it. Now — real talk. Full duel. I want to see what you've actually built.",
    party: [{id: "w_021", level: 32}, {id: "w_051", level: 33}],
    moneyReward: 1500,
    defeatDialogue: "Okay — okay, you've clearly been doing something right.",
    onDefeatFlag: "ch6_rival_done",
    potions: 2
  }),

  // CH 7: Mempool Mines
  new NPC({
    map: 'mempoolMinesMap', x: 15, y: 25,
    behavior: 'Static',
    text: "Ferro: Mempool. Wouldn't call it dangerous, exactly. Wouldn't call it settled, either. Things down there haven't quite decided if they're staying."
  }),

  // CH 8: Shard Steppes
  new Trainer({
    map: 'shardSteppesGym', x: 10, y: 10,
    name: "Rook Shardwind",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Rook: Trial's done, badge trial's still owed. Feels strange to go straight from that into a duel, but life doesn't pause. Come on.",
    party: [{id: "w_075", level: 40}, {id: "w_081", level: 42}],
    moneyReward: 4000,
    defeatDialogue: "Data Badge — and Shard Step. Keep your eyes open. Whatever's coming, it's not staying quiet much longer.",
    onDefeatFlag: "dataBadge",
    potions: 3
  }),

  // CH 9: Veil Marshes
  new NPC({
    map: 'veilMarshesMap', x: 25, y: 35,
    behavior: 'Static',
    text: "Fenn: New face, uncovered face. That's alright here — masks are a choice, not a requirement."
  }),
  new Trainer({
    map: 'veilMarshesGym', x: 10, y: 10,
    name: "Iris Veilshade",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Iris: They're using the fog. Our fog. If concealment is only a right when it's used the way I approve of, it was never really a right.",
    party: [{id: "w_087", level: 46}, {id: "w_091", level: 48}],
    moneyReward: 4500,
    defeatDialogue: "Void Badge — and Oracle Light. Help me find out what's really out there. I'd rather ask than wonder.",
    onDefeatFlag: "voidBadge",
    potions: 3
  }),

  // CH 10: The Infiltration (Shadow Hideout)
  new Trainer({
    map: 'shadowHideoutMap', x: 7, y: 7,
    name: "Ledger Wraith",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Ledger Wraith: Guests. Knowing isn't the same as stopping. I was passed over for something I'd earned. I've found people who disagree.",
    party: [{id: "w_044", level: 48}, {id: "w_123", level: 50}],
    moneyReward: 2000,
    defeatDialogue: "Noted. This was never the important room, regardless.",
    onDefeatFlag: "ch10_wraith_defeated",
    potions: 2
  }),
  new NPC({
    map: 'shadowHideoutMap', x: 7, y: 4,
    behavior: 'Static',
    requireFlag: "ch10_wraith_defeated",
    hideIfFlag: { flag: "rescued_genesis_fragment", value: true },
    dialogue: {
      "start": {
        text: "You find a strange, trembling creature. The Chain Link reads: UNKNOWN.",
        choices: [ { text: "Carry it gently", nextId: "rescue" } ]
      },
      "rescue": {
        text: "You rescued the Genesis Fragment! Iris suggests taking it to Prof. Cronos.",
        setFlag: { flag: "rescued_genesis_fragment", value: true }
      }
    }
  }),

  // CH 11: Governance Grove
  new Trainer({
    map: 'governanceGroveGym', x: 10, y: 10,
    name: "Elder Rootspeak",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Rootspeak: You've arrived on a fitting day. Let's see if you can hold your own without leaning on just one favorite.",
    party: [{id: "w_099", level: 50}, {id: "w_103", level: 52}],
    moneyReward: 5000,
    defeatDialogue: "There it is. Faith Badge — and Ledger Scan. Go into whatever's waiting having actually decided what you believe.",
    onDefeatFlag: "faithBadge",
    potions: 3
  }),

  // CH 12: Bridgeport Spires
  new Trainer({
    map: 'bridgeportSpiresGym', x: 10, y: 10,
    name: "Captain Bridger Vale",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Bridger Vale: Eighth Node. Bridges aren't about the two sides. They're about everything that has to hold, in between.",
    party: [{id: "w_111", level: 55}, {id: "w_114", level: 58}],
    moneyReward: 6000,
    defeatDialogue: "Nexus Badge — and Dimensional Step. Whatever your friend decides... that's his crossing to make.",
    onDefeatFlag: "nexusBadge",
    potions: 3
  }),

  // CH 13: The Forbidden Ledger (moonPathMap used as representation)
  new NPC({
    map: 'icePathMap', x: 20, y: 15,
    behavior: 'Static',
    text: "Signpost: No settlement past this point. No badge waits here either. Just the road, and what's left of the last time it was fought over."
  }),

  // CH 14: Consensus City
  new Trainer({ map: 'indigoPlateauMap', x: 10, y: 16, name: "Consul Mira Quorum", behavior: 'Static', direction: 'DOWN', viewDistance: 4, text: "I'm curious whether you can win having actually listened to eight different people's rules.", party: [{id: "w_101", level: 60}, {id: "w_108", level: 62}], moneyReward: 5000, defeatDialogue: "Good. You listened and still arrived as yourself.", onDefeatFlag: "e4_1", potions: 4 }),
  new Trainer({ map: 'indigoPlateauMap', x: 10, y: 13, name: "Flint Shardmaster", behavior: 'Static', direction: 'DOWN', viewDistance: 4, text: "No speeches. Let's just go.", party: [{id: "w_077", level: 62}, {id: "w_085", level: 64}], moneyReward: 5500, defeatDialogue: "Fast fight. Good fight.", onDefeatFlag: "e4_2", requireFlag: "e4_1", potions: 4 }),
  new Trainer({ map: 'indigoPlateauMap', x: 10, y: 10, name: "Nyx Veilwright", behavior: 'Static', direction: 'DOWN', viewDistance: 4, text: "You won't always be sure what I'm about to do.", party: [{id: "w_089", level: 64}, {id: "w_097", level: 66}], moneyReward: 6000, defeatDialogue: "You adjusted faster than I expected.", onDefeatFlag: "e4_3", requireFlag: "e4_2", potions: 4 }),
  new Trainer({ map: 'indigoPlateauMap', x: 10, y: 7, name: "Warden Talon Bridgewright", behavior: 'Static', direction: 'DOWN', viewDistance: 4, text: "Last of the four. Let's see if your philosophies hold up.", party: [{id: "w_113", level: 66}, {id: "w_121", level: 68}], moneyReward: 6500, defeatDialogue: "You clearly took something from all eight Nodes.", onDefeatFlag: "e4_4", requireFlag: "e4_3", potions: 4 }),

  // CH 15: The 51% Attack
  new Trainer({
    map: 'indigoPlateauMap', x: 15, y: 5,
    name: "Dr. Mallory Voss",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    requireFlag: "e4_4",
    hideIfFlag: { flag: "voss_defeated", value: true },
    text: "Dr. Voss: I intend to finish what the redirect started. Let's settle it the way the Pact itself was settled. With whoever's still standing at the end.",
    party: [{id: "w_126", level: 70}, {id: "w_130", level: 72}, {id: "w_132", level: 75}],
    moneyReward: 10000,
    defeatDialogue: "Fifty-one was always the wrong number to chase. I think some part of me knew that before you ever proved it.",
    onDefeatFlag: "voss_defeated",
    potions: 4
  }),

  // CH 16: Grand Oracle
  new Trainer({
    map: 'championRoomMap', x: 7, y: 4,
    name: "Seren Farsight",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    requireFlag: "voss_defeated",
    text: "Seren Farsight: This title's a relay baton, not a trophy case. Let's see what eight Nodes' worth of lessons actually add up to.",
    party: [{id: "w_134", level: 80}, {id: "w_140", level: 85}],
    moneyReward: 15000,
    defeatDialogue: "There it is. That's — congratulations, truly. Grand Oracle.",
    onDefeatFlag: "beatGame",
    potions: 4
  }),

  // CH 17: Ancient Bridge Relics & Genesis Trio
  new Trainer({
    map: 'ancientRelicsMap', x: 20, y: 20,
    name: "Cronos Alpha",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    requireFlag: "beatGame",
    text: "Cronos Alpha: You crossed eight grounds of honest effort. Show me you understood what any of it cost.",
    party: [{id: "w_142", level: 90}],
    moneyReward: 0,
    defeatDialogue: "Carry what this cost you honestly, and it will have been worth exactly as much as you let it be.",
    onDefeatFlag: "caught_alpha"
  }),
  new Trainer({
    map: 'ancientRelicsMap', x: 10, y: 20,
    name: "Cronos Beta",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    requireFlag: "beatGame",
    text: "Cronos Beta: Truth costs less than performance, in the long run. That alone tells me enough.",
    party: [{id: "w_143", level: 90}],
    moneyReward: 0,
    defeatDialogue: "What you plant honestly, you're entitled to harvest without apology.",
    onDefeatFlag: "caught_beta"
  }),
  new Trainer({
    map: 'ancientRelicsMap', x: 30, y: 20,
    name: "Cronos Gamma",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    requireFlag: "beatGame",
    text: "Cronos Gamma: Uncertainty, honestly held, is worth more to me than false confidence ever could be.",
    party: [{id: "w_144", level: 90}],
    moneyReward: 0,
    defeatDialogue: "Not everything that hides means harm. Not everything that's seen means safety.",
    onDefeatFlag: "caught_gamma"
  }),

  // CH 18: Testnet Dimension & Aeon
  new Trainer({
    map: 'testnetDimensionMap', x: 20, y: 10,
    name: "Aeon",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    requireFlag: "caught_alpha", // Require previous legends
    text: "Aeon: You crossed the same ground twice to find me. Once for real. Once for practice.",
    party: [{id: "w_147", level: 100}],
    moneyReward: 0,
    defeatDialogue: "Now it's mutual, which is rather the only way I was ever going to agree to this.",
    onDefeatFlag: "caught_aeon"
  }),
  
  // Debug Warp
  new NPC({
    map: 'townMap', x: 18, y: 17,
    behavior: 'Static',
    direction: 'UP',
    dialogue: {
      "start": {
        text: "Debug: Warp to The Eternal Chain (Chapter 28)?",
        choices: [
          { text: "Yes", nextId: "warp" },
          { text: "No", nextId: "end" }
        ]
      },
      "warp": {
        text: "Warping...",
        warp: { destMap: "eternalChainMap", destX: 20, destY: 38 }
      },
      "end": {
        text: "Okay, play normally!"
      }
    }
  })

, // CH 19: The Mainnet Dimension
  new Trainer({
    map: 'mainnetDimensionMap', x: 20, y: 15,
    name: "Architect of Reality",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Architect: Welcome to the Mainnet. Everything here is immutable. Are you prepared to write your truth?",
    party: [{id: "w_145", level: 90}, {id: "w_146", level: 95}],
    moneyReward: 20000,
    defeatDialogue: "Your truth holds strong.",
    onDefeatFlag: "ch19_architect",
    potions: 4
  }),

  // CH 20: The True Block
  new Trainer({
    map: 'trueBlockMap', x: 20, y: 15,
    name: "Block Guardian",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Guardian: I guard the true block. No false data passes here.",
    party: [{id: "w_147", level: 95}],
    moneyReward: 30000,
    defeatDialogue: "The block accepts you.",
    onDefeatFlag: "ch20_guardian",
    potions: 4
  }),

  // CH 21: The Hard Fork
  new Trainer({
    map: 'hardForkMap', x: 20, y: 15,
    name: "Dissident Vael",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Vael: Two paths forward. Only one has the majority hash. But I believe in the other.",
    party: [{id: "w_149", level: 95}, {id: "w_148", level: 98}],
    moneyReward: 50000,
    defeatDialogue: "The longest chain wins. I accept this.",
    onDefeatFlag: "ch21_vael",
    potions: 4
  }),
  
  // CH 22: The Burn Address
  new Trainer({
    map: 'burnAddressMap', x: 20, y: 20,
    name: "The Incinerator",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Incinerator: Everything sent here is lost forever. Let's see if your Wolfies suffer the same fate.",
    party: [{id: "w_028", level: 100}, {id: "w_032", level: 100}, {id: "w_035", level: 100}],
    moneyReward: 80000,
    defeatDialogue: "You survived the fire.",
    onDefeatFlag: "ch22_incinerator",
    potions: 4
  }),

  // CH 23: Cold Storage
  new Trainer({
    map: 'coldStorageMap', x: 20, y: 15,
    name: "Guardian Frost",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Frost: My assets have been locked here since the Genesis. They are perfectly preserved.",
    party: [{id: "w_055", level: 100}, {id: "w_059", level: 100}, {id: "w_062", level: 100}],
    moneyReward: 100000,
    defeatDialogue: "Shattered.",
    onDefeatFlag: "ch23_frost",
    potions: 4
  }),

  // CH 24: The Genesis Cave
  new Trainer({
    map: 'genesisCaveMap', x: 20, y: 10,
    name: "The First Miner",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "First Miner: I dug the first block. I hold the original keys. You think you can overwrite me?",
    party: [{id: "w_150", level: 110}, {id: "w_149", level: 110}, {id: "w_145", level: 110}, {id: "w_007", level: 120}],
    moneyReward: 200000,
    defeatDialogue: "The network evolves. I am obsolete.",
    onDefeatFlag: "ch24_first_miner",
    potions: 4
  }),
  new NPC({
    map: 'genesisCaveMap', x: 20, y: 7,
    behavior: 'Static',
    direction: 'DOWN',
    requireFlag: "ch24_first_miner",
    dialogue: {
      "start": {
        text: "You found the Genesis Artifact! Your journey is truly complete.",
        choices: [{text: "Take it", nextId: "take"}]
      },
      "take": {
        text: "You obtained the Genesis Artifact!",
        setFlag: { flag: "got_genesis_artifact", value: true },
        nextId: null
      }
    },
    hideIfFlag: { flag: "got_genesis_artifact", value: true }
  })


, // CH 25: The Decentralized Future
  new Trainer({
    map: 'decentralizedFutureMap', x: 20, y: 15,
    name: "Visionary Hal",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Hal: The future is open. It belongs to everyone. Prove you can thrive in the open ecosystem.",
    party: [{id: "w_148", level: 100}, {id: "w_149", level: 100}],
    moneyReward: 150000,
    defeatDialogue: "You see the vision.",
    onDefeatFlag: "ch25_hal",
    potions: 4
  }),

  // CH 26: Web3 Garden
  new Trainer({
    map: 'web3GardenMap', x: 20, y: 15,
    name: "Botanist Vita",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Vita: We are growing something new here. The roots intertwine with the blockchain. Do you have the patience to nurture it?",
    party: [{id: "w_040", level: 105}, {id: "w_101", level: 105}, {id: "w_110", level: 105}],
    moneyReward: 180000,
    defeatDialogue: "Your roots are strong.",
    onDefeatFlag: "ch26_vita",
    potions: 4
  }),

  // CH 27: DeFi Nexus
  new Trainer({
    map: 'defiNexusMap', x: 20, y: 15,
    name: "Yield Master Satoshi",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "Satoshi: Liquidity flows like water, but it requires a master to direct it. Show me your yields!",
    party: [{id: "w_053", level: 110}, {id: "w_061", level: 110}, {id: "w_077", level: 110}, {id: "w_085", level: 110}],
    moneyReward: 250000,
    defeatDialogue: "You have mastered the flow of capital.",
    onDefeatFlag: "ch27_satoshi",
    potions: 4
  }),

  // CH 28: The Eternal Chain
  new Trainer({
    map: 'eternalChainMap', x: 20, y: 10,
    name: "The First Developer",
    behavior: 'Static',
    direction: 'DOWN',
    viewDistance: 4,
    text: "First Developer: You have journeyed far. You have seen the chain from Genesis to eternity. I am the creator. Face me, and become legend.",
    party: [{id: "w_145", level: 120}, {id: "w_146", level: 120}, {id: "w_147", level: 120}, {id: "w_150", level: 130}],
    moneyReward: 500000,
    defeatDialogue: "The code is written. The game is yours. You have truly mastered the Wolfies Chainverse.",
    onDefeatFlag: "ch28_first_developer",
    potions: 4
  }),
  new NPC({
    map: 'eternalChainMap', x: 20, y: 7,
    behavior: 'Static',
    direction: 'DOWN',
    requireFlag: "ch28_first_developer",
    dialogue: {
      "start": {
        text: "The Eternal Node hums with endless power. It offers you a choice.",
        choices: [
          {text: "Claim the Eternal Node", nextId: "take"},
          {text: "Leave it for others", nextId: "leave"}
        ]
      },
      "take": {
        text: "You claimed the Eternal Node! You are now the ultimate guardian of the Chainverse.",
        setFlag: { flag: "claimed_eternal_node", value: true },
        nextId: null
      },
      "leave": {
        text: "You leave the Node. The Chainverse belongs to everyone.",
        setFlag: { flag: "claimed_eternal_node", value: true },
        nextId: null
      }
    },
    hideIfFlag: { flag: "claimed_eternal_node", value: true }
  })
,
  new NPC({
    map: 'martInterior', x: 7, y: 3,
    behavior: 'Static',
    direction: 'DOWN',
    dialogue: {
      "start": {
        text: "Welcome to the Chain Mart! Take a look at our wares.",
        choices: [
          { text: "Browse wares", nextId: "browse" },
          { text: "No thanks", nextId: "end" }
        ]
      },
      "browse": {
        text: "Here's what we've got in stock.",
        openShop: true,
        nextId: "end"
      },
      "end": {
        text: "Come again!"
      }
    }
  }),
  new NPC({
    map: 'healingStation', x: 4, y: 2,
    behavior: 'Static',
    direction: 'DOWN',
    dialogue: {
      "start": {
        text: "Welcome to our Chain Center! We heal your Wolfies to perfect health. Would you like us to heal your party?",
        choices: [
          { text: "Yes", nextId: "heal" },
          { text: "No", nextId: "end" }
        ]
      },
      "heal": {
        text: "Okay, I'll take your Wolfies for a few seconds...",
        healParty: true,
        nextId: "done"
      },
      "done": {
        text: "Thank you for waiting. Your Wolfies are fully healed! We hope to see you again."
      },
      "end": {
        text: "We hope to see you again."
      }
    }
  }),
  new NPC({
    map: 'healingStation', x: 5, y: 3,
    behavior: 'Static',
    direction: 'DOWN',
    dialogue: {
      "start": {
        text: "Booting up the Wolfie PC Storage System...",
        openPC: true,
        nextId: null
      }
    }
  }),


  new NPC({
    map: 'profLabMap', x: 6, y: 4,
    behavior: 'Static',
    direction: 'DOWN',
    dialogue: {
      "start": {
        text: "Booting up the Wolfie PC Storage System...",
        openPC: true,
        nextId: null
      }
    }
  }),
  new NPC({
    map: 'profLabMap', x: 8, y: 4,
    behavior: 'Static',
    direction: 'DOWN',
    dialogue: {
      "start": {
        text: "Booting up the Wolfie PC Storage System...",
        openPC: true,
        nextId: null
      }
    }
  }),


  new NPC({
    map: 'playerBedroom', x: 3, y: 2,
    behavior: 'Static',
    direction: 'DOWN',
    dialogue: {
      "start": {
        text: "Booting up the Wolfie PC Storage System... Wait, there is a Potion stored here!",
        giveItem: { itemId: "potion", quantity: 1, category: 'medicine' },
        setFlag: { flag: "got_pc_potion", value: true },
        nextId: "end"
      },
      "end": {
        text: "Booting up the Wolfie PC Storage System...",
        openPC: true,
        nextId: null
      }
    },
    conditionalBranches: [
      {
        flag: "got_pc_potion",
        flagValue: true,
        startNode: "end"
      }
    ]
  }),
  new NPC({
    map: 'playerLivingRoom', x: 8, y: 7,
    behavior: 'Static',
    direction: 'DOWN',
    dialogue: {
      "start": {
        text: "Dad: Good morning! The local Professor is looking for you.",
        nextId: "give_bag"
      },
      "give_bag": {
        text: "Dad: Before you go, take this Bag to hold your items!",
        setFlag: { flag: "got_bag", value: true },
        nextId: "end"
      },
      "end": {
        text: "Dad: You should head to the Professor's Lab now."
      }
    },
    conditionalBranches: [
      {
        flag: "got_bag",
        flagValue: true,
        startNode: "end"
      }
    ]
  }),
  new NPC({
    map: 'rivalHouseMap', x: 8, y: 4,
    behavior: 'Static',
    direction: 'DOWN',
    dialogue: {
      "start": {
        text: "It's someone else's PC...",
      }
    }
  })
];
const MAP_DISPLAY_NAMES: Record<string, string> = {
  townMap: 'Cronos Hub Town',
  playerLivingRoom: "Player's Living Room",
  playerBedroom: "Player's Bedroom",
  houseInterior: 'Home',
  shadowHideoutMap: "Forkers' Hideout",
  rivalHouseMap: "Kael's House",
  profLabMap: "Prof. Cronos's Lab",
  cronosHubMap: 'Cronos Hub',
  cronosHubGym: 'Cronos Hub Arena',
  cronosGroveMap: 'Cronos Grove',
  rockHubMap: 'Proofwood Hollow',
  rockHubGym: 'Proofwood Hollow Arena',
  moonPathMap: 'Moon Path',
  waterHubMap: 'Stakeholm Fields',
  waterHubGym: 'Stakeholm Fields Arena',
  icePathMap: 'Frostwire Pass',
  healingStation: 'Chain Center',
  martInterior: 'Chain Mart',
  indigoPlateauMap: 'Consensus Summit',
  championRoomMap: "Grand Oracle's Chamber",
  cipherBastionMap: 'Cipher Bastion',
  cipherBastionGym: 'Cipher Bastion Arena',
  shardSteppesMap: 'Shard Steppes',
  shardSteppesGym: 'Shard Steppes Arena',
  veilMarshesMap: 'Veil Marshes',
  veilMarshesGym: 'Veil Marshes Arena',
  governanceGroveMap: 'Governance Grove',
  governanceGroveGym: 'Governance Grove Arena',
  bridgeportSpiresMap: 'Bridgeport Spires',
  bridgeportSpiresGym: 'Bridgeport Spires Arena',
  mempoolMinesMap: 'Mempool Mines',
  oraclesPeakMap: "Oracle's Peak",
  ancientRelicsMap: 'Ancient Bridge Relics',
  testnetDimensionMap: 'Testnet Dimension',
  mainnetDimensionMap: 'Mainnet Dimension',
  trueBlockMap: 'The True Block',
  hardForkMap: 'Hard Fork',
  burnAddressMap: 'Burn Address',
  coldStorageMap: 'Cold Storage',
  genesisCaveMap: 'Genesis Cave',
  decentralizedFutureMap: 'The Decentralized Future',
  web3GardenMap: 'Web3 Garden',
  defiNexusMap: 'DeFi Nexus',
  eternalChainMap: 'The Eternal Chain'
};

export class GameEngine {

  private returnMapInfo: { map: string, x: number, y: number } | null = null;
  private pcBoxCursor: number = 0;
  private pcBoxMode: 'select' | 'action' = 'select';
  private pcBoxSelectedIdx: number = -1;
  private pcBoxScroll: number = 0;
  private pcBoxState: 'menu' | 'party' | 'box' = 'menu';

  // Chain Link (Pokedex) state
  private chainLinkView: 'list' | 'detail' = 'list';
  private chainLinkCursor: number = 0;
  private chainLinkScroll: number = 0;
  private chainLinkTypeFilter: ElementalType | null = null;
  private chainLinkDetailId: string | null = null;

  // Pack Camp (bonding) state
  private packCampCursor: number = 0;
  private packCampView: 'select' | 'actions' | 'message' = 'select';
  private packCampMessage: string = '';
  private packCampActionCursor: number = 0;

  // Chain Mart (shop) state
  private shopCursor: number = 0;
  private shopScroll: number = 0;
  private shopMode: 'browse' | 'message' = 'browse';
  private shopMessage: string = '';
  private readonly shopCatalog: { id: string; price: number }[] = [
    { id: 'pokeball', price: 200 },
    { id: 'great_orb', price: 600 },
    { id: 'ultra_orb', price: 1200 },
    { id: 'potion', price: 300 },
    { id: 'super_potion', price: 700 },
    { id: 'antidote', price: 100 },
    { id: 'burn_heal', price: 250 },
    { id: 'ice_heal', price: 250 },
    { id: 'paralyze_heal', price: 200 },
    { id: 'awakening', price: 250 },
    { id: 'consensus_reset', price: 250 },
    { id: 'revive', price: 1500 },
    { id: 'escape_rope', price: 550 },
    { id: 'repel', price: 350 },
    { id: 'validators_crest', price: 3000 },
    { id: 'data_fragment', price: 3000 },
    { id: 'liquidity_shard', price: 3000 },
    { id: 'void_crystal', price: 3000 },
    { id: 'oracle_lens', price: 3000 }
  ];

  private buyShopItem(itemId: string, price: number) {
    if (this.globalData.money < price) {
      this.shopMessage = `You don't have enough Gems for that.`;
      this.shopMode = 'message';
      return;
    }
    this.globalData.money -= price;
    const itemDef = ITEM_DATABASE[itemId];
    const category = itemDef.category === ItemCategory.Medicine ? 'medicine'
      : itemDef.category === ItemCategory.KeyItems ? 'keyItems' : 'items';
    const list = this.globalData.inventory[category];
    const existing = list.find(e => e.id === itemId);
    if (existing) {
      existing.quantity++;
    } else {
      list.push({ id: itemId, quantity: 1 });
    }
    this.shopMessage = `Bought one ${itemDef.name} for ¥${price}!`;
    this.shopMode = 'message';
  }

  private bondThresholds = [0, 10, 25, 45, 70];
  private bondLevelForXP(xp: number): number {
    let lvl = 1;
    for (let i = this.bondThresholds.length - 1; i >= 0; i--) {
      if (xp >= this.bondThresholds[i]) { lvl = i + 1; break; }
    }
    return Math.min(5, lvl);
  }

  private applyPackCampAction(wolfie: Wolfie, action: 'Feed' | 'Play' | 'Groom' | 'Talk') {
    const gains: Record<string, number> = { Feed: 3, Play: 4, Groom: 3, Talk: 2 };
    const prevLevel = wolfie.bond;
    wolfie.bondXP += gains[action];
    wolfie.bond = this.bondLevelForXP(wolfie.bondXP);

    const verbs: Record<string, string> = {
      Feed: `You feed ${wolfie.name} a warm bowl of Resonance Fuel.`,
      Play: `You toss a data-orb and ${wolfie.name} bounds after it, delighted.`,
      Groom: `You brush out ${wolfie.name}'s coat until it shines.`,
      Talk: `You sit with ${wolfie.name} for a while and just talk.`
    };
    let msg = verbs[action];
    if (wolfie.bond > prevLevel) {
      msg += ` Bond increased to level ${wolfie.bond}!`;
      if (wolfie.bond === 3 && prevLevel < 3) {
        msg += ` ${wolfie.name} nuzzles you, and for a moment you both remember the day you first met.`;
      } else if (wolfie.bond === 5 && prevLevel < 5) {
        msg += ` ${wolfie.name} looks at you like it's known you forever. Maybe, in a way, it has.`;
      }
    }
    this.packCampMessage = msg;
  }

  /** XP bonus granted by a Wolfie's Pack Camp bond level, per the design spec. */
  private bondXpMultiplier(bond: number): number {
    switch (bond) {
      case 2: return 1.05;
      case 3: return 1.10;
      case 4: return 1.15;
      case 5: return 1.20;
      default: return 1.0;
    }
  }

  /** Extra crit chance granted by a Wolfie's Pack Camp bond level (levels 4-5), per the design spec. */
  private bondCritBonus(bond: number): number {
    if (bond >= 5) return 2 / 24;
    if (bond >= 4) return 1 / 24;
    return 0;
  }

  private getChainLinkFilteredSpecies(): WolfieSpeciesData[] {
    const all = Object.values(WOLFIE_DATABASE).sort((a, b) => {
      const na = parseInt(a.id.split('_')[1], 10);
      const nb = parseInt(b.id.split('_')[1], 10);
      return na - nb;
    });
    if (this.chainLinkTypeFilter === null) return all;
    return all.filter(s => s.type === this.chainLinkTypeFilter);
  }

  private saveGame() {
    localStorage.setItem('wolfie_save', JSON.stringify({
      currentMapName: this.currentMapName,
      globalData: this.globalData
    }));
    // We could show a message here, but for now just save silently or log
    console.log("Game saved!");
  }

  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private logicalWidth: number = 240;
  private logicalHeight: number = 160;
  private scaleFactor: number = 1;
  private animationFrameId: number = 0;
  private lastTime: number = 0;
  private keys: Record<string, boolean> = {};
  
  private overworldMessage: string | null = null;
  private overworldMessageDisplayedLength: number = 0;
  private overworldMessageTimer: number = 0;
  private activeDialogue: Record<string, DialogueNode> | null = null;
  private currentDialogueNodeId: string | null = null;
  private dialogueChoiceIndex: number = 0;
  private currentMapName: string = 'houseInterior';
  private fadeState: 'none' | 'fadeOut' | 'fadeIn' = 'none';
  private fadeTimer: number = 0;
  private pendingWarp: {destMap: string, destX: number, destY: number} | null = null;
  private isRunning: boolean = false;
  private walkAnimTimer: number = 0;
  private isJumping: boolean = false;
  private jumpTimer: number = 0;
  private jumpStartX: number = 0;
  private jumpStartY: number = 0;
  private jumpTargetX: number = 0;
  private jumpTargetY: number = 0;

  private lastPlayerTileX: number = -1;
  private lastPlayerTileY: number = -1;
  private encounterFlashTimer: number = 0;
  private battleCursorIndex: number = 0; // 0: Fight, 1: Bag, 2: Wolfies, 3: Run
  private battleState: BattleState = BattleState.MainMenu;
  private battleEnemy: Wolfie | null = null;
  private escapeAttempts: number = 0;
  private repelStepsRemaining: number = 0;
  private locationBannerText: string = '';
  private locationBannerTimer: number = 0;
  private lastBannerMap: string = '';

  private showLocationBanner(mapName: string) {
    if (mapName === this.lastBannerMap) return;
    this.lastBannerMap = mapName;
    const label = MAP_DISPLAY_NAMES[mapName];
    if (!label) return;
    this.locationBannerText = label;
    this.locationBannerTimer = 2.2;
  }
  private isTrainerBattle: boolean = false;
  private trainerParty: Wolfie[] = [];
  private trainerActiveIndex: number = 0;
  private battleMessageQueue: string[] = [];
  private introStep: number = 0;
  private introMessageLength: number = 0;
  private introMessage: string = '';
  private introSelectedGender: 'male' | 'female' = 'male';
  private introNameInput: string = '';
  private introNameCursorX: number = 0;
  private introNameCursorY: number = 0;
  private introNameGrid: string[][] = [
    ['A','B','C','D','E','F','G','H','I','J'],
    ['K','L','M','N','O','P','Q','R','S','T'],
    ['U','V','W','X','Y','Z',' ','-','DEL','OK']
  ];
  private battleMessage: string = "";
  private battleMessageNextState: BattleState = BattleState.MoveSelection;
  
  private battleEvents: BattleEvent[] = [];
  private currentBattleEvent: BattleEvent | null = null;
  private battleAnimTimer: number = 0;

  // Title Screen State
  private mainMenuState: 'Title' | 'Menu' = 'Title';
  private mainMenuCursorIndex: number = 0; // 0: New Game, 1: Continue, 2: Options
  private titleTime: number = 0;
  private menuSlideY: number = 100; // Offset from bottom, goes to 0

  // Pause Menu State
  private pauseMenuCursorIndex: number = 0;

  // Bag Menu State
  private bagCategoryIndex: number = 0; // 0: items, 1: medicine, 2: keyItems
  private bagItemIndex: number = 0;

  // Party Menu State
  private partyMenuCursorIndex: number = 0;
  private activeItemUse: { category: 'items' | 'medicine' | 'keyItems', index: number } | null = null;
  private partyMenuFlashTimer: number = 0;
  private partyMenuFlashSlot: number = -1;

  // Central Game Data
  public state: GameState = GameState.MainMenu;
  public globalData = {
    walletAddress: null as string | null,
    walletError: null as string | null,
    wrongNetwork: false,
    ownedWolfieIDs: [] as number[],
    storyFlags: {} as Record<string, boolean>,
    money: 0,
    player: {
      x: 120,
      y: 96,
      speed: 100, // Pixels per second
      direction: 'DOWN' as 'UP' | 'DOWN' | 'LEFT' | 'RIGHT',
      playerParty: [] as Wolfie[],
      pcBox: [] as Wolfie[],
      name: '',
      gender: 'male' as 'male' | 'female',
      starterId: null as string | null
    },
    inventory: {
      items: [{ id: 'pokeball', quantity: 5 }],
      medicine: [],
      keyItems: []
    } as { 
      items: { id: string, quantity: number }[], 
      medicine: { id: string, quantity: number }[], 
      keyItems: { id: string, quantity: number }[] 
    },
    dex: {
      seen: [] as string[],
      caught: [] as string[]
    }
  };

  private markSpeciesSeen(speciesId: string) {
    if (!this.globalData.dex.seen.includes(speciesId)) {
      this.globalData.dex.seen.push(speciesId);
    }
  }

  private markSpeciesCaught(speciesId: string) {
    if (!this.globalData.dex.caught.includes(speciesId)) {
      this.globalData.dex.caught.push(speciesId);
    }
    this.markSpeciesSeen(speciesId);
  }

  // Cutscene State
  public isCutsceneActive: boolean = false;
  public cutscenePhase: string = '';
  public cutsceneTimer: number = 0;
  public cutsceneCameraX: number = 0;
  public cutsceneCameraY: number = 0;
  public cutsceneTargetCameraX: number = 0;
  public cutsceneTargetCameraY: number = 0;
  public cutsceneText: string = "";
  public cutsceneTextDisplayedLength: number = 0;
  public cutsceneTextTimer: number = 0;
  public activeTrainer: Trainer | null = null;

  private processDialogueNodeEffects(node: DialogueNode) {
    if (node.setFlag) {
      this.globalData.storyFlags[node.setFlag.flag] = node.setFlag.value;
    }
    if (node.giveItem) {
      const { itemId, quantity, category } = node.giveItem;
      const list = this.globalData.inventory[category];
      const existing = list.find(i => i.id === itemId);
      if (existing) {
        existing.quantity += quantity;
      } else {
        list.push({ id: itemId, quantity });
      }
    }
    if (node.giveWolfie) {
      if (this.globalData.player.playerParty.length < 6) {
        this.globalData.player.playerParty.push(instantiateWildWolfie(node.giveWolfie.id, node.giveWolfie.level));
      }
      this.markSpeciesSeen(node.giveWolfie.id);
      this.markSpeciesCaught(node.giveWolfie.id);
    }
    if (node.setStarter) {
      this.globalData.player.starterId = node.setStarter;
    }
    if (node.openShop) {
      this.state = GameState.ShopMenu;
      this.shopCursor = 0;
      this.shopScroll = 0;
      this.shopMode = 'browse';
      this.shopMessage = '';
    }
    if (node.healParty) {
      for (const w of this.globalData.player.playerParty) {
        w.currentHp = w.baseHp;
        w.status = null;
        w.statusTurns = 0;
        for (const m of w.learnedMoves) m.currentPP = m.move.maxPP;
      }
    if (node.openPC) {
      this.state = GameState.PCBox;
      this.pcBoxCursor = 0;
      this.pcBoxMode = 'select'; // 'select' | 'deposit' | 'withdraw'
      this.pcBoxSelectedIdx = -1;
    }
    
    if (node.warp) {
      this.pendingWarp = node.warp;
      this.fadeState = 'fadeOut';
      this.fadeTimer = 0;
      this.currentDialogueNodeId = null;
    }
    }
  }


  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    
    // Disable image smoothing for crisp pixel art style
    this.ctx.imageSmoothingEnabled = false;

    // Load save game
    const saved = localStorage.getItem('wolfie_save');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.currentMapName && parsed.globalData) {
          this.currentMapName = parsed.currentMapName;
          this.globalData = parsed.globalData;
          if (this.currentMapName === 'houseInterior' && this.globalData.player.y >= 70 && this.globalData.player.y <= 85 && this.globalData.player.x >= 110 && this.globalData.player.x <= 130) {
            this.globalData.player.y = 96;
          }
        }
      } catch (e) {
        console.error("Failed to load save:", e);
      }
    }
    this.showLocationBanner(this.currentMapName);
  }

  public getCanvas() { return this.canvas; }
  public getGlobalData() { return this.globalData; }

  public start() {
    
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.canvas.addEventListener('click', this.handleMouseClick);
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public stop() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.canvas.removeEventListener('click', this.handleMouseClick);
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  private handleMouseClick = async (e: MouseEvent) => {
    // Mouse click handling logic
    if (this.state === GameState.ProfessorIntro && this.introStep === 5) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const clickX = (e.clientX - rect.left) * scaleX;
      const clickY = (e.clientY - rect.top) * scaleY;
      
      // Check keyboard grid clicks
      // Grid area: 10, 60, width - 20, 80
      // x from 0 to 9, y from 0 to 2
      // kx = 20 + x * 20, ky = 80 + y * 20
      // rect for each key is roughly (kx - 5, ky - 12, 18, 16)
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 10; x++) {
          const kx = 20 + x * 20;
          const ky = 52 + y * 16;
          if (clickX >= kx - 5 && clickX <= kx - 5 + 18 && clickY >= ky - 12 && clickY <= ky - 12 + 16) {
            this.introNameCursorX = x;
            this.introNameCursorY = y;
            
            const selected = this.introNameGrid[y][x];
            if (selected === 'DEL') {
              this.introNameInput = this.introNameInput.slice(0, -1);
            } else if (selected === 'OK') {
              if (this.introNameInput.trim().length > 0) {
                this.introStep++;
                this.introMessage = "Right! So your name is " + this.introNameInput.trim() + "!";
                this.introMessageLength = 0;
                this.globalData.player.name = this.introNameInput.trim();
                this.globalData.player.gender = this.introSelectedGender;
              }
            } else {
              if (this.introNameInput.length < 7) {
                this.introNameInput += selected;
              }
            }
            return;
          }
        }
      }
    }
  };

  private async connectWallet() {
    // Scrapped for now
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;

    // Basic state transitions for demonstration
    if (this.state === GameState.MainMenu) {
      if (this.mainMenuState === 'Title') {
        if (e.code === 'Enter') {
          this.mainMenuState = 'Menu';
        }
      } else if (this.mainMenuState === 'Menu') {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (this.mainMenuCursorIndex > 0) this.mainMenuCursorIndex--;
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          if (this.mainMenuCursorIndex < 2) this.mainMenuCursorIndex++;
        } else if (e.code === 'Enter' || e.code === 'Space') {
          if (this.mainMenuCursorIndex === 0) { // New Game
            this.globalData.player.playerParty = [];
            this.state = GameState.ProfessorIntro;
            this.introStep = 0;
            this.introMessage = "Welcome to the world of Wolfies!";
            this.introMessageLength = 0;
            this.introSelectedGender = 'male';
            this.introNameInput = '';
          }
        }
      }
    } else if (this.state === GameState.ProfessorIntro) {
      if (this.introStep === 4) { // Gender selection
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          this.introSelectedGender = 'male';
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          this.introSelectedGender = 'female';
        } else if (e.code === 'Enter' || e.code === 'Space') {
          this.introStep++;
          this.introMessage = "What is your name?";
          this.introMessageLength = 0;
        }
      } else if (this.introStep === 5) { // Name input
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          this.introNameCursorY = Math.max(0, this.introNameCursorY - 1);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          this.introNameCursorY = Math.min(2, this.introNameCursorY + 1);
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          this.introNameCursorX = Math.max(0, this.introNameCursorX - 1);
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          this.introNameCursorX = Math.min(9, this.introNameCursorX + 1);
        } else if (e.code === 'Enter' || e.code === 'Space') {
          const selected = this.introNameGrid[this.introNameCursorY][this.introNameCursorX];
          if (selected === 'DEL') {
            this.introNameInput = this.introNameInput.slice(0, -1);
          } else if (selected === 'OK') {
            if (this.introNameInput.trim().length > 0) {
              this.introStep++;
              this.introMessage = "Right! So your name is " + this.introNameInput.trim() + "!";
              this.introMessageLength = 0;
              this.globalData.player.name = this.introNameInput.trim();
              this.globalData.player.gender = this.introSelectedGender;
            }
          } else {
            if (this.introNameInput.length < 7) {
              this.introNameInput += selected;
            }
          }
        } else if (e.code === 'Backspace') {
          this.introNameInput = this.introNameInput.slice(0, -1);
        } else if (e.key.length === 1 && this.introNameInput.length < 7 && /^[a-zA-Z0-9 ]$/.test(e.key)) {
          this.introNameInput += e.key;
          this.introNameCursorX = 9;
          this.introNameCursorY = 2;
        }
      } else { // Text advancing
        if (e.code === 'Enter' || e.code === 'Space') {
          if (this.introMessageLength < this.introMessage.length) {
            this.introMessageLength = this.introMessage.length;
          } else {
            this.introStep++;
            this.introMessageLength = 0;
            if (this.introStep === 1) {
              this.introMessage = "My name is PROF. PINE!\nPeople call me the WOLFIE PROFESSOR!";
            } else if (this.introStep === 2) {
              this.introMessage = "This world is inhabited by creatures\ncalled Wolfies.";
            } else if (this.introStep === 3) {
              this.introMessage = "For some people, Wolfies are pets.\nOthers use them for battling.";
            } else if (this.introStep === 4) {
              this.introMessage = "Are you a boy or a girl?";
            } else if (this.introStep === 7) {
              this.introMessage = "Your very own Wolfie legend is about\nto unfold! Let's go!";
            } else if (this.introStep === 8) {
              this.state = GameState.Overworld;
              this.currentMapName = 'playerBedroom';
              this.globalData.player.x = 4 * 16 + 8;
              this.globalData.player.y = 5 * 16 + 8;
              this.globalData.player.direction = 'DOWN';
            }
          }
        }
      }
    } else if (this.state === GameState.Overworld) {
      if (this.isCutsceneActive) {
        if (this.cutscenePhase === 'dialogue') {
          if (e.code === 'Enter' || e.code === 'Space') {
            if (this.cutsceneTextDisplayedLength < this.cutsceneText.length) {
              this.cutsceneTextDisplayedLength = this.cutsceneText.length;
            } else {
              this.isCutsceneActive = false;
              this.cutscenePhase = '';
              if (this.activeTrainer) {
                this.state = GameState.Battle;
                this.battleCursorIndex = 0;
                
                this.isTrainerBattle = true;
                this.trainerParty = this.activeTrainer.party.map(p => instantiateWildWolfie(p.id, p.level));
                this.trainerActiveIndex = 0;
                this.battleEnemy = this.trainerParty[0]; 

                this.escapeAttempts = 0;
                // keep activeTrainer around for rendering
                
                this.battleMessageQueue = [`Trainer ${this.activeTrainer.name} wants to battle!`, `Trainer sent out ${this.battleEnemy.name}!`, `Go, ${this.globalData.player.playerParty[0].name}!`];
                this.battleState = BattleState.Message;
                this.battleMessageNextState = BattleState.MainMenu;
                this.battleMessage = this.battleMessageQueue.shift()!;
              }
            }
          }
        }
        return; // Block all other input during cutscene
      }
      
      if (this.overworldMessage !== null) {
        if (this.activeDialogue && this.currentDialogueNodeId) {
          const node = this.activeDialogue[this.currentDialogueNodeId];
          const isTextFullyDisplayed = this.overworldMessageDisplayedLength >= this.overworldMessage.length;
          
          if (isTextFullyDisplayed && node.choices) {
            if (e.code === 'ArrowUp' || e.code === 'KeyW') {
              if (this.dialogueChoiceIndex > 0) this.dialogueChoiceIndex--;
            } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
              if (this.dialogueChoiceIndex < node.choices.length - 1) this.dialogueChoiceIndex++;
            } else if (e.code === 'Enter' || e.code === 'Space') {
              const choice = node.choices[this.dialogueChoiceIndex];
              if (choice.nextId) {
                this.currentDialogueNodeId = choice.nextId;
                const nextNode = this.activeDialogue[this.currentDialogueNodeId];
                this.overworldMessage = nextNode.text;
                this.processDialogueNodeEffects(nextNode);
                this.overworldMessageDisplayedLength = 0;
                this.overworldMessageTimer = 0;
                this.dialogueChoiceIndex = 0;
              } else {
                if (node.triggerWildBattle) {
                  this.state = GameState.Battle;
                  this.battleState = BattleState.MainMenu;
                  this.battleCursorIndex = 0;
                  this.isTrainerBattle = false;
                  this.battleEnemy = instantiateWildWolfie(node.triggerWildBattle.id, node.triggerWildBattle.level);
                  this.markSpeciesSeen(this.battleEnemy.id);
                  this.escapeAttempts = 0;
                  this.battleMessageQueue = [`A wild ${this.battleEnemy.name} appeared!`, `Go, ${this.globalData.player.playerParty[0].name}!`];
                  this.battleState = BattleState.Message;
                  this.battleMessageNextState = BattleState.MainMenu;
                  this.battleMessage = this.battleMessageQueue.shift()!;
                  if (node.triggerWildBattle.postBattleWarp) {
                    this.pendingWarp = node.triggerWildBattle.postBattleWarp;
                    this.fadeState = 'fadeOut';
                    this.fadeTimer = 0;
                  }
                }
                this.overworldMessage = null;
                this.activeDialogue = null;
                this.currentDialogueNodeId = null;
              }
            }
          } else {
            if (e.code === 'Enter' || e.code === 'Space') {
              if (this.overworldMessageDisplayedLength < this.overworldMessage.length) {
                this.overworldMessageDisplayedLength = this.overworldMessage.length;
              } else {
                if (node.nextId) {
                  this.currentDialogueNodeId = node.nextId;
                  const nextNode = this.activeDialogue[this.currentDialogueNodeId];
                  this.overworldMessage = nextNode.text;
                  this.processDialogueNodeEffects(nextNode);
                  this.overworldMessageDisplayedLength = 0;
                  this.overworldMessageTimer = 0;
                } else {
                  if (node.triggerWildBattle) {
                    this.state = GameState.Battle;
                    this.battleState = BattleState.MainMenu;
                    this.battleCursorIndex = 0;
                    this.isTrainerBattle = false;
                    this.battleEnemy = instantiateWildWolfie(node.triggerWildBattle.id, node.triggerWildBattle.level);
                    this.markSpeciesSeen(this.battleEnemy.id);
                    this.escapeAttempts = 0;
                    this.battleMessageQueue = [`A wild ${this.battleEnemy.name} appeared!`, `Go, ${this.globalData.player.playerParty[0].name}!`];
                    this.battleState = BattleState.Message;
                    this.battleMessageNextState = BattleState.MainMenu;
                    this.battleMessage = this.battleMessageQueue.shift()!;
                    if (node.triggerWildBattle.postBattleWarp) {
                      this.pendingWarp = node.triggerWildBattle.postBattleWarp;
                      this.fadeState = 'fadeOut';
                      this.fadeTimer = 0;
                    }
                  }
                  this.overworldMessage = null;
                  this.activeDialogue = null;
                  this.currentDialogueNodeId = null;
                }
              }
            }
          }
        } else {
          // Simple text message
          if (e.code === 'Enter' || e.code === 'Space') {
            if (this.overworldMessageDisplayedLength < this.overworldMessage.length) {
              this.overworldMessageDisplayedLength = this.overworldMessage.length;
            } else {
              this.overworldMessage = null;
            }
          }
        }
      } else {
        if (e.code === 'Enter' || e.code === 'Space') {
          // Check for interactable object in front of player
          const currentTileX = Math.floor(this.globalData.player.x / TILE_SIZE);
          const currentTileY = Math.floor(this.globalData.player.y / TILE_SIZE);
          let targetX = currentTileX;
          let targetY = currentTileY;
          if (this.globalData.player.direction === 'UP') targetY--;
          else if (this.globalData.player.direction === 'DOWN') targetY++;
          else if (this.globalData.player.direction === 'LEFT') targetX--;
          else if (this.globalData.player.direction === 'RIGHT') targetX++;
          
          const obj = INTERACTABLE_OBJECTS.find(o => o.map === this.currentMapName && o.x === targetX && o.y === targetY && !(((o.hideIfFlag && this.globalData.storyFlags[o.hideIfFlag.flag] === o.hideIfFlag.value) || (o.requireFlag && !this.globalData.storyFlags[o.requireFlag]))));
          if (obj) {
            // Make the NPC face the player
            if (this.globalData.player.direction === 'UP') obj.direction = 'DOWN';
            else if (this.globalData.player.direction === 'DOWN') obj.direction = 'UP';
            else if (this.globalData.player.direction === 'LEFT') obj.direction = 'RIGHT';
            else if (this.globalData.player.direction === 'RIGHT') obj.direction = 'LEFT';

            let activeText = obj.text;
            let activeDialogue = obj.dialogue;
            let activeStartNode = obj.startNode;
            
            if (obj.conditionalBranches) {
              for (const branch of obj.conditionalBranches) {
                if (this.globalData.storyFlags[branch.flag] === branch.flagValue) {
                  if (branch.text) activeText = branch.text;
                  if (branch.dialogue) activeDialogue = branch.dialogue;
                  if (branch.startNode) activeStartNode = branch.startNode;
                  break; // Take the first matching branch
                }
              }
            }

            if (activeDialogue && activeStartNode) {
              this.activeDialogue = activeDialogue;
              this.currentDialogueNodeId = activeStartNode;
              const startNodeObj = this.activeDialogue[this.currentDialogueNodeId];
              this.overworldMessage = startNodeObj.text;
              this.processDialogueNodeEffects(startNodeObj);
              this.overworldMessageDisplayedLength = 0;
              this.overworldMessageTimer = 0;
              this.dialogueChoiceIndex = 0;
            } else if (activeText) {
              this.overworldMessage = activeText;
              this.overworldMessageDisplayedLength = 0;
              this.overworldMessageTimer = 0;
            }
          }
        } else if (e.code === 'KeyB') {
          if (this.globalData.player.playerParty.length > 0) {
            this.state = GameState.Battle;
            this.battleState = BattleState.MainMenu;
            this.battleCursorIndex = 0;
            this.isTrainerBattle = false;
            this.battleEnemy = instantiateWildWolfie("w_002", 5);
            this.markSpeciesSeen(this.battleEnemy.id);
            this.escapeAttempts = 0;
            
            // Set message state to intro
            this.battleMessageQueue = [`A wild ${this.battleEnemy.name} appeared!`, `Go, ${this.globalData.player.playerParty[0].name}!`];
            this.battleState = BattleState.Message;
            this.battleMessageNextState = BattleState.MainMenu;
            this.battleMessage = this.battleMessageQueue.shift()!;
          }
        } else if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyM') {
          this.state = GameState.PauseMenu;
          this.pauseMenuCursorIndex = 0;
        }
      }
    } else if (this.state === GameState.PauseMenu) {
      if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyM') {
        this.state = GameState.Overworld;
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (this.pauseMenuCursorIndex > 0) this.pauseMenuCursorIndex--;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (this.pauseMenuCursorIndex < 7) this.pauseMenuCursorIndex++; // 8 options: 0 to 7
      } else if (e.code === 'Enter' || e.code === 'Space') {
        if (this.pauseMenuCursorIndex === 0) { // Wolfies
          this.state = GameState.PartyMenu;
        } else if (this.pauseMenuCursorIndex === 1) { // Bag
          this.state = GameState.BagMenu;
          this.bagCategoryIndex = 0;
          this.bagItemIndex = 0;
        } else if (this.pauseMenuCursorIndex === 2) { // Chain Link
          this.state = GameState.ChainLink;
          this.chainLinkView = 'list';
          this.chainLinkCursor = 0;
          this.chainLinkScroll = 0;
          this.chainLinkTypeFilter = null;
        } else if (this.pauseMenuCursorIndex === 3) { // Pack Camp
          this.state = GameState.PackCamp;
          this.packCampView = 'select';
          this.packCampCursor = 0;
        } else if (this.pauseMenuCursorIndex === 4) { // Trainer Card
          this.state = GameState.TrainerCard;
        } else if (this.pauseMenuCursorIndex === 5) { // Save
          this.saveGame();
          this.state = GameState.Overworld;
        } else if (this.pauseMenuCursorIndex === 6) { // Options
          this.state = GameState.OptionsMenu;
        } else if (this.pauseMenuCursorIndex === 7) { // Exit
          this.state = GameState.MainMenu;
          this.mainMenuState = 'Title';
        }
      }
        } else if (this.state === GameState.PCBox) {
      if (this.pcBoxState === 'menu') {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          this.pcBoxCursor = Math.max(0, this.pcBoxCursor - 1);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          this.pcBoxCursor = Math.min(2, this.pcBoxCursor + 1); // withdraw, deposit, cancel
        } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') {
          if (this.pcBoxCursor === 0) {
             this.pcBoxState = 'box';
             this.pcBoxCursor = 0;
             this.pcBoxScroll = 0;
          } else if (this.pcBoxCursor === 1) {
             this.pcBoxState = 'party';
             this.pcBoxCursor = 0;
          } else {
             this.state = GameState.Overworld;
          }
        } else if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB') {
          this.state = GameState.Overworld;
        }
      } else if (this.pcBoxState === 'box') {
         if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB') {
           this.pcBoxState = 'menu';
           this.pcBoxCursor = 0;
         } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
           this.pcBoxCursor = Math.max(0, this.pcBoxCursor - 1);
           if (this.pcBoxCursor < this.pcBoxScroll) this.pcBoxScroll = this.pcBoxCursor;
         } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
           this.pcBoxCursor = Math.min(Math.max(0, this.globalData.player.pcBox.length - 1), this.pcBoxCursor + 1);
           if (this.pcBoxCursor >= this.pcBoxScroll + 5) this.pcBoxScroll = this.pcBoxCursor - 4;
         } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') {
           if (this.globalData.player.pcBox.length > 0) {
             if (this.globalData.player.playerParty.length < 6) {
               const wolfie = this.globalData.player.pcBox.splice(this.pcBoxCursor, 1)[0];
               this.globalData.player.playerParty.push(wolfie);
               this.pcBoxCursor = Math.min(this.pcBoxCursor, Math.max(0, this.globalData.player.pcBox.length - 1));
               // We could add a message here but let's just do it
             }
           }
         }
      } else if (this.pcBoxState === 'party') {
         if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB') {
           this.pcBoxState = 'menu';
           this.pcBoxCursor = 1;
         } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
           this.pcBoxCursor = Math.max(0, this.pcBoxCursor - 1);
         } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
           this.pcBoxCursor = Math.min(this.globalData.player.playerParty.length - 1, this.pcBoxCursor + 1);
         } else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') {
           if (this.globalData.player.playerParty.length > 1) {
             const wolfie = this.globalData.player.playerParty.splice(this.pcBoxCursor, 1)[0];
             this.globalData.player.pcBox.push(wolfie);
             this.pcBoxCursor = Math.min(this.pcBoxCursor, this.globalData.player.playerParty.length - 1);
           }
         }
      }
    } else if (this.state === GameState.TrainerCard || this.state === GameState.OptionsMenu) {
      if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB' || e.code === 'KeyM') {
        this.state = GameState.PauseMenu;
      }
    } else if (this.state === GameState.ChainLink) {
      const allTypes = Object.values(ElementalType);
      const list = this.getChainLinkFilteredSpecies();
      if (this.chainLinkView === 'list') {
        if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB' || e.code === 'KeyM') {
          this.state = GameState.PauseMenu;
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (this.chainLinkCursor > 0) {
            this.chainLinkCursor--;
            if (this.chainLinkCursor < this.chainLinkScroll) this.chainLinkScroll = this.chainLinkCursor;
          }
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          if (this.chainLinkCursor < list.length - 1) {
            this.chainLinkCursor++;
            if (this.chainLinkCursor >= this.chainLinkScroll + 8) this.chainLinkScroll = this.chainLinkCursor - 7;
          }
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          const curIdx = this.chainLinkTypeFilter === null ? -1 : allTypes.indexOf(this.chainLinkTypeFilter);
          this.chainLinkTypeFilter = curIdx <= 0 ? null : allTypes[curIdx - 1];
          this.chainLinkCursor = 0;
          this.chainLinkScroll = 0;
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          const curIdx = this.chainLinkTypeFilter === null ? -1 : allTypes.indexOf(this.chainLinkTypeFilter);
          this.chainLinkTypeFilter = curIdx >= allTypes.length - 1 ? allTypes[0] : allTypes[curIdx + 1];
          this.chainLinkCursor = 0;
          this.chainLinkScroll = 0;
        } else if (e.code === 'Enter' || e.code === 'Space') {
          const sel = list[this.chainLinkCursor];
          if (sel && this.globalData.dex.seen.includes(sel.id)) {
            this.chainLinkDetailId = sel.id;
            this.chainLinkView = 'detail';
          }
        }
      } else {
        // detail view
        if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB' || e.code === 'KeyM' || e.code === 'Enter' || e.code === 'Space') {
          this.chainLinkView = 'list';
        }
      }
    } else if (this.state === GameState.PackCamp) {
      const party = this.globalData.player.playerParty;
      if (this.packCampView === 'select') {
        if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB' || e.code === 'KeyM') {
          this.state = GameState.PauseMenu;
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (this.packCampCursor > 0) this.packCampCursor--;
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          if (this.packCampCursor < party.length - 1) this.packCampCursor++;
        } else if (e.code === 'Enter' || e.code === 'Space') {
          if (party.length > 0) {
            this.packCampView = 'actions';
            this.packCampActionCursor = 0;
          }
        }
      } else if (this.packCampView === 'actions') {
        if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB' || e.code === 'KeyM') {
          this.packCampView = 'select';
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          this.packCampActionCursor = Math.max(0, this.packCampActionCursor - 1);
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          this.packCampActionCursor = Math.min(3, this.packCampActionCursor + 1);
        } else if (e.code === 'Enter' || e.code === 'Space') {
          const actions: ('Feed' | 'Play' | 'Groom' | 'Talk')[] = ['Feed', 'Play', 'Groom', 'Talk'];
          const wolfie = party[this.packCampCursor];
          if (wolfie) {
            this.applyPackCampAction(wolfie, actions[this.packCampActionCursor]);
            this.packCampView = 'message';
          }
        }
      } else if (this.packCampView === 'message') {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB') {
          this.packCampView = 'actions';
        }
      }
    } else if (this.state === GameState.ShopMenu) {
      if (this.shopMode === 'browse') {
        if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB') {
          this.state = GameState.Overworld;
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (this.shopCursor > 0) {
            this.shopCursor--;
            if (this.shopCursor < this.shopScroll) this.shopScroll = this.shopCursor;
          }
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          if (this.shopCursor < this.shopCatalog.length - 1) {
            this.shopCursor++;
            if (this.shopCursor >= this.shopScroll + 6) this.shopScroll = this.shopCursor - 5;
          }
        } else if (e.code === 'Enter' || e.code === 'Space') {
          const entry = this.shopCatalog[this.shopCursor];
          if (entry) this.buyShopItem(entry.id, entry.price);
        }
      } else {
        // message
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB') {
          this.shopMode = 'browse';
        }
      }
    } else if (this.state === GameState.PartyMenu) {
      const party = this.globalData.player.playerParty;
      
      if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB' || e.code === 'KeyM') {
        if (this.activeItemUse) {
          this.state = GameState.BagMenu;
          this.activeItemUse = null;
        } else {
          this.state = GameState.PauseMenu;
        }
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (this.partyMenuCursorIndex >= 2) this.partyMenuCursorIndex -= 2;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (this.partyMenuCursorIndex + 2 < party.length) this.partyMenuCursorIndex += 2;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (this.partyMenuCursorIndex % 2 !== 0) this.partyMenuCursorIndex -= 1;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (this.partyMenuCursorIndex % 2 === 0 && this.partyMenuCursorIndex + 1 < party.length) this.partyMenuCursorIndex += 1;
      } else if (e.code === 'Enter' || e.code === 'Space') {
        if (this.activeItemUse) {
          const wolfie = party[this.partyMenuCursorIndex];
          const itemList = this.globalData.inventory[this.activeItemUse.category];
          const itemEntry = itemList[this.activeItemUse.index];

          const result = itemEntry ? this.applyItemEffect(itemEntry.id, wolfie) : { used: false, message: '' };
          const itemUsed = result.used;

          if (result.message) {
            this.state = GameState.Overworld;
            this.overworldMessage = result.message;
            this.overworldMessageDisplayedLength = 0;
            this.overworldMessageTimer = 0;
          }

          if (itemUsed) {
            itemEntry.quantity--;
            
            this.partyMenuFlashTimer = 0.3; // 300ms flash
            this.partyMenuFlashSlot = this.partyMenuCursorIndex;
            
            // Remove item if empty
            if (itemEntry.quantity <= 0) {
              itemList.splice(this.activeItemUse.index, 1);
              if (this.bagItemIndex >= itemList.length && this.bagItemIndex > 0) {
                this.bagItemIndex--;
              }
            }
            this.activeItemUse = null;
          }
        } else {
          this.state = GameState.PartySummary;
        }
      }
    } else if (this.state === GameState.PartySummary) {
      if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB' || e.code === 'KeyM') {
        this.state = GameState.PartyMenu;
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (this.partyMenuCursorIndex > 0) this.partyMenuCursorIndex--;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (this.partyMenuCursorIndex + 1 < this.globalData.player.playerParty.length) this.partyMenuCursorIndex++;
      }
    } else if (this.state === GameState.BagMenu) {
      const categories = ['items', 'medicine', 'keyItems'] as const;
      const currentCategory = categories[this.bagCategoryIndex];
      const itemsList = this.globalData.inventory[currentCategory];
      
      if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB' || e.code === 'KeyM') {
        this.state = GameState.PauseMenu;
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (this.bagCategoryIndex > 0) {
          this.bagCategoryIndex--;
          this.bagItemIndex = 0;
        }
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (this.bagCategoryIndex < 2) {
          this.bagCategoryIndex++;
          this.bagItemIndex = 0;
        }
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (this.bagItemIndex > 0) this.bagItemIndex--;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (this.bagItemIndex < itemsList.length - 1) this.bagItemIndex++;
      } else if (e.code === 'Enter' || e.code === 'Space') {
        if (itemsList.length > 0) {
          const item = itemsList[this.bagItemIndex];
          const itemDef = ITEM_DATABASE[item.id];
          const ascensionItems = ['validators_crest', 'data_fragment', 'liquidity_shard', 'void_crystal', 'oracle_lens'];
          const repelSteps: Record<string, number> = { repel: 100, super_repel: 200, max_repel: 250 };
          if (itemDef && (itemDef.category === ItemCategory.Medicine || ascensionItems.includes(item.id))) {
            this.activeItemUse = { category: currentCategory, index: this.bagItemIndex };
            this.state = GameState.PartyMenu;
            this.partyMenuCursorIndex = 0;
          } else if (item.id in repelSteps) {
            this.repelStepsRemaining = repelSteps[item.id];
            item.quantity--;
            if (item.quantity <= 0) {
              itemsList.splice(this.bagItemIndex, 1);
              if (this.bagItemIndex >= itemsList.length && this.bagItemIndex > 0) this.bagItemIndex--;
            }
            this.state = GameState.Overworld;
            this.overworldMessage = `Used ${itemDef!.name}! Wild encounters are suppressed for a while.`;
            this.overworldMessageDisplayedLength = 0;
            this.overworldMessageTimer = 0;
          } else if (item.id === 'escape_rope') {
            item.quantity--;
            if (item.quantity <= 0) {
              itemsList.splice(this.bagItemIndex, 1);
              if (this.bagItemIndex >= itemsList.length && this.bagItemIndex > 0) this.bagItemIndex--;
            }
            this.currentMapName = 'houseInterior';
            this.returnMapInfo = null;
            this.globalData.player.x = 120;
            this.globalData.player.y = 80;
            this.state = GameState.Overworld;
            this.overworldMessage = `Used the Escape Rope! You were whisked back home.`;
            this.overworldMessageDisplayedLength = 0;
            this.overworldMessageTimer = 0;
          } else if (item.id === 'bicycle') {
            this.globalData.player.speed = this.globalData.player.speed === 100 ? 200 : 100;
            this.state = GameState.Overworld;
            this.overworldMessage = this.globalData.player.speed === 200 ? "You got on the Bicycle!" : "You got off the Bicycle!";
            this.overworldMessageDisplayedLength = 0;
            this.overworldMessageTimer = 0;
          }
        }
      }
    } else if (this.state === GameState.Respawn) {
      if (e.code === 'Enter' || e.code === 'Space') {
        this.state = GameState.Overworld;
      }
    } else if (this.state === GameState.Battle) {
      const activeWolfie = this.globalData.player.playerParty[0];
      
      if (this.battleState === BattleState.MainMenu) {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (this.battleCursorIndex >= 2) this.battleCursorIndex -= 2;
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          if (this.battleCursorIndex <= 1) this.battleCursorIndex += 2;
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          if (this.battleCursorIndex % 2 !== 0) this.battleCursorIndex -= 1;
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          if (this.battleCursorIndex % 2 === 0) this.battleCursorIndex += 1;
        } else if (e.code === 'Enter' || e.code === 'Space') {
          if (this.battleCursorIndex === 0) {
            // Fight
            this.battleState = BattleState.MoveSelection;
            this.battleCursorIndex = 0;
          } else if (this.battleCursorIndex === 1) {
            // Bag
            this.battleState = BattleState.BagMenu;
            this.bagCategoryIndex = 1; // medicine only for now
            this.bagItemIndex = 0;
          } else if (this.battleCursorIndex === 2) {
            // Wolfies
            this.battleState = BattleState.PartySelection;
            this.battleCursorIndex = 0;
          } else if (this.battleCursorIndex === 3) {
            // Run
            if (this.isTrainerBattle) {
              this.battleMessage = "You can't run from a trainer battle!";
            } else if (this.battleEnemy) {
              const applyStatMod = (base: number, modifier: number) => {
                if (modifier < 0) {
                  return base * (2 / (2 - modifier));
                } else if (modifier > 0) {
                  return base * ((2 + modifier) / 2);
                }
                return base;
              };
              
              const A = applyStatMod(activeWolfie.baseSpeed, activeWolfie.statModifiers.speed);
              const B = applyStatMod(this.battleEnemy.baseSpeed, this.battleEnemy.statModifiers.speed);
              const C = this.escapeAttempts;
              
              let F = 0;
              const bMod = Math.floor(B / 4) % 256;
              if (bMod === 0) {
                F = 256;
              } else {
                F = Math.floor((A * 32) / bMod) + 30 * C;
              }
              
              const rand = Math.floor(Math.random() * 256);
              if (rand < F) {
                this.battleEvents = [];
                this.battleEvents.push({ type: 'message', text: 'Got away safely!' });
                this.battleEvents.push({ type: 'escape' });
                this.battleState = BattleState.ActionSequence;
                this.advanceBattleSequence();
              } else {
                this.escapeAttempts++;
                this.battleEvents = [];
                this.battleEvents.push({ type: 'message', text: "Can't escape!" });
                this.executeEnemyTurn(activeWolfie);
                this.battleState = BattleState.ActionSequence;
                this.advanceBattleSequence();
              }
            } else {
              this.state = GameState.Overworld;
            }
          }
        }
      } else if (this.battleState === BattleState.PartySelection) {
        if (e.code === 'Escape' || e.code === 'Backspace') {
          if (this.globalData.player.playerParty[0].currentHp > 0) {
            this.battleState = BattleState.MainMenu;
            this.battleCursorIndex = 0;
          }
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (this.battleCursorIndex > 1) this.battleCursorIndex -= 2;
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          if (this.battleCursorIndex < 4) this.battleCursorIndex += 2;
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          if (this.battleCursorIndex % 2 !== 0) this.battleCursorIndex -= 1;
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          if (this.battleCursorIndex % 2 === 0 && this.battleCursorIndex + 1 < 6) this.battleCursorIndex += 1;
        } else if (e.code === 'Enter' || e.code === 'Space') {
          const party = this.globalData.player.playerParty;
          if (this.battleCursorIndex !== 0 && this.battleCursorIndex < party.length) {
            const selectedWolfie = party[this.battleCursorIndex];
            if (selectedWolfie.currentHp > 0) {
              // Swap
              const temp = party[0];
              party[0] = selectedWolfie;
              party[this.battleCursorIndex] = temp;
              
              this.battleEvents = [];
              this.battleEvents.push({ type: 'message', text: `Go, ${selectedWolfie.name}!` });
              
              if (temp.currentHp === 0) {
                // Was a force swap due to faint, turn is over
                this.battleEvents.push({ type: 'end' });
                this.battleState = BattleState.ActionSequence;
                this.advanceBattleSequence();
              } else {
                // Normal swap takes a turn
                this.executeEnemyTurn(selectedWolfie);
              }
            }
          }
        }
      } else if (this.battleState === BattleState.MoveSelection) {
        const numMoves = activeWolfie.learnedMoves.length;
        if (e.code === 'Escape' || e.code === 'Backspace') {
          this.battleState = BattleState.MainMenu;
          this.battleCursorIndex = 0;
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (this.battleCursorIndex >= 2) this.battleCursorIndex -= 2;
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          if (this.battleCursorIndex + 2 < numMoves) this.battleCursorIndex += 2;
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          if (this.battleCursorIndex % 2 !== 0) this.battleCursorIndex -= 1;
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          if (this.battleCursorIndex % 2 === 0 && this.battleCursorIndex + 1 < numMoves) this.battleCursorIndex += 1;
        } else if (e.code === 'Enter' || e.code === 'Space') {
          const equippedMove = activeWolfie.learnedMoves[this.battleCursorIndex];
          if (equippedMove.currentPP <= 0) {
            this.battleState = BattleState.Message;
            this.battleMessageQueue = ['No GP left!'];
            this.battleMessage = this.battleMessageQueue.shift()!;
          } else {
            equippedMove.currentPP -= 1;
            this.executeTurn(equippedMove.move, activeWolfie);
          }
        }
      } else if (this.battleState === BattleState.Message) {
        if (e.code === 'Enter' || e.code === 'Space') {
          if (this.battleMessageQueue.length > 0) {
            this.battleMessage = this.battleMessageQueue.shift()!;
          } else {
            this.battleState = this.battleMessageNextState;
            this.battleCursorIndex = 0;
          }
        }
      } else if (this.battleState === BattleState.ActionSequence) {
        if (this.currentBattleEvent?.type === 'message' && (e.code === 'Enter' || e.code === 'Space')) {
          this.advanceBattleSequence();
        }
      } else if (this.battleState === BattleState.LevelUp) {
        if (e.code === 'Enter' || e.code === 'Space') {
          this.advanceBattleSequence();
        }
      } else if (this.battleState === BattleState.LearnMovePrompt) {
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (this.battleCursorIndex > 0) this.battleCursorIndex -= 1;
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          if (this.battleCursorIndex < 4) this.battleCursorIndex += 1;
        } else if (e.code === 'Enter' || e.code === 'Space') {
          if (this.battleCursorIndex === 4) {
            // Cancel chosen
            this.currentBattleEvent = { type: 'message', text: `${activeWolfie.name} did not learn ${(this.currentBattleEvent as any).newMove.name}.` };
            this.battleMessage = this.currentBattleEvent.text;
            this.battleState = BattleState.ActionSequence;
          } else {
            // Forget selected move
            const oldMoveName = activeWolfie.learnedMoves[this.battleCursorIndex].move.name;
            const newMove = (this.currentBattleEvent as any).newMove;
            activeWolfie.learnedMoves[this.battleCursorIndex] = { move: newMove, currentPP: newMove.maxPP };
            this.battleEvents.unshift({ type: 'message', text: `${activeWolfie.name} forgot ${oldMoveName}, and learned ${newMove.name}!` });
            this.currentBattleEvent = { type: 'message', text: `1, 2, and... Poof!` };
            this.battleMessage = this.currentBattleEvent.text;
            this.battleState = BattleState.ActionSequence;
          }
        }
      } else if (this.battleState === BattleState.BagMenu) {
        const categories = ['items', 'medicine', 'keyItems'] as const;
        const currentCategory = categories[this.bagCategoryIndex];
        const itemsList = this.globalData.inventory[currentCategory];
        
        if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB') {
          this.battleState = BattleState.MainMenu;
          this.battleCursorIndex = 0;
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          if (this.bagCategoryIndex > 0) {
            this.bagCategoryIndex--;
            this.bagItemIndex = 0;
          }
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          if (this.bagCategoryIndex < 2) {
            this.bagCategoryIndex++;
            this.bagItemIndex = 0;
          }
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (this.bagItemIndex > 0) this.bagItemIndex--;
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          if (this.bagItemIndex < itemsList.length - 1) this.bagItemIndex++;
        } else if (e.code === 'Enter' || e.code === 'Space') {
          if (itemsList.length > 0) {
            const item = itemsList[this.bagItemIndex];
            const itemDef = ITEM_DATABASE[item.id];
            const orbMultiplier = this.getOrbMultiplier(item.id);
            if (itemDef && itemDef.category === ItemCategory.Medicine) {
              this.activeItemUse = { category: currentCategory, index: this.bagItemIndex };
              this.battleState = BattleState.ItemPartySelection;
              this.battleCursorIndex = 0;
            } else if (orbMultiplier > 0) {
              if (this.isTrainerBattle) {
                this.battleEvents.unshift({ type: 'message', text: "You can't catch other Tamers' Soul Wolves!" });
                this.battleState = BattleState.ActionSequence;
                this.advanceBattleSequence();
              } else {
                // Use a Resonance Orb!
                const itemEntry = itemsList[this.bagItemIndex];
                itemEntry.quantity--;
                if (itemEntry.quantity <= 0) {
                  itemsList.splice(this.bagItemIndex, 1);
                  if (this.bagItemIndex >= itemsList.length && this.bagItemIndex > 0) {
                    this.bagItemIndex--;
                  }
                }
                
                this.battleEvents = [];
                this.battleEvents.push({ type: 'message', text: `You threw a ${itemDef.name}!` });
                
                const catchRate = this.computeCatchRate(orbMultiplier);
                if (Math.random() < catchRate) {
                  this.battleEvents.push({ type: 'message', text: `Resonance established! ${this.battleEnemy!.name} has joined your pack!` });
                  this.battleEvents.push({ type: 'catch_success' });
                } else {
                  this.battleEvents.push({ type: 'message', text: `Oh no! It broke free!` });
                  this.executeEnemyTurn(activeWolfie);
                }
                this.battleState = BattleState.ActionSequence;
                this.advanceBattleSequence();
              }
            }
          }
        }
      } else if (this.battleState === BattleState.ItemPartySelection) {
        const party = this.globalData.player.playerParty;
        if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyB') {
          this.battleState = BattleState.BagMenu;
          this.activeItemUse = null;
        } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          if (this.battleCursorIndex >= 2) this.battleCursorIndex -= 2;
        } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          if (this.battleCursorIndex + 2 < party.length) this.battleCursorIndex += 2;
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          if (this.battleCursorIndex % 2 !== 0) this.battleCursorIndex -= 1;
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          if (this.battleCursorIndex % 2 === 0 && this.battleCursorIndex + 1 < party.length) this.battleCursorIndex += 1;
        } else if (e.code === 'Enter' || e.code === 'Space') {
          if (this.activeItemUse) {
            const wolfie = party[this.battleCursorIndex];
            const itemList = this.globalData.inventory[this.activeItemUse.category];
            const itemEntry = itemList[this.activeItemUse.index];

            const result = itemEntry ? this.applyItemEffect(itemEntry.id, wolfie) : { used: false, message: '' };
            const itemUsed = result.used;
            const message = result.message;
            
            if (itemUsed) {
              itemEntry.quantity--;
              if (itemEntry.quantity <= 0) {
                itemList.splice(this.activeItemUse.index, 1);
              }
              
              this.activeItemUse = null;
              this.battleEvents = [];
              this.battleEvents.push({ type: 'message', text: message });
              this.executeEnemyTurn(activeWolfie);
            }
          }
        }
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private loop = (timestamp: number) => {
    // Calculate delta time in seconds
    const dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  private performAttack(attacker: Wolfie, defender: Wolfie, move: Move) {
    if (attacker.status === 'Reorg\'d') {
      if (attacker.statusTurns > 0) {
        attacker.statusTurns--;
        this.battleEvents.push({ type: 'message', text: `${attacker.name} is fast asleep...` });
        return;
      } else {
        attacker.status = null;
        this.battleEvents.push({ type: 'message', text: `${attacker.name} woke up!` });
      }
    }

    if (attacker.status === 'FrozenLedger') {
      if (Math.random() < 0.25) {
        attacker.status = null;
        this.battleEvents.push({ type: 'message', text: `${attacker.name} thawed out of the Frozen Ledger!` });
      } else {
        this.battleEvents.push({ type: 'message', text: `${attacker.name} is locked in the Frozen Ledger and can't move!` });
        return;
      }
    }

    if (attacker.status === 'DDoSd') {
      if (Math.random() < 0.25) {
        this.battleEvents.push({ type: 'message', text: `${attacker.name} was DDoS'd and couldn't respond in time!` });
        return;
      }
    }

    if (attacker.status === 'Forked') {
      if (attacker.statusTurns > 0) {
        attacker.statusTurns--;
        if (Math.random() < (1 / 3)) {
          const selfDmg = Math.max(1, Math.floor(attacker.baseAttack * 0.5));
          attacker.currentHp -= selfDmg;
          if (attacker.currentHp < 0) attacker.currentHp = 0;
          this.battleEvents.push({ type: 'message', text: `${attacker.name} is Forked and hurt itself in the confusion!` });
          this.battleEvents.push({ type: 'damage', target: attacker, amount: selfDmg });
          return;
        }
      } else {
        attacker.status = null;
        this.battleEvents.push({ type: 'message', text: `${attacker.name} snapped out of the Fork!` });
      }
    }

    if (move.isMultiTurn && !attacker.activeMultiTurnMove) {
      attacker.activeMultiTurnMove = move;
      attacker.isSemiInvulnerable = true;
      this.battleEvents.push({ type: 'message', text: `${attacker.name} used ${move.name} and is preparing to strike!` });
      return;
    }
    
    if (attacker.activeMultiTurnMove && attacker.activeMultiTurnMove.name === move.name) {
      attacker.isSemiInvulnerable = false;
      attacker.activeMultiTurnMove = null;
    }

    if (move.name === 'Wrapped Form') {
      attacker.wrappedOriginalType = attacker.elementalType;
      attacker.elementalType = defender.elementalType;
      this.battleEvents.push({ type: 'message', text: `${attacker.name} used Wrapped Form and copied ${defender.name}'s type!` });
      return;
    }

    this.battleEvents.push({ type: 'message', text: `${attacker.name} used ${move.name}!` });
    const isPlayer = this.globalData.player.playerParty.includes(attacker);
    this.battleEvents.push({ type: 'attack_anim', moveId: move.id, sourceIsPlayer: isPlayer });
    
    if (defender.isSemiInvulnerable) {
      this.battleEvents.push({ type: 'message', text: `${attacker.name}'s attack missed ${defender.name}!` });
      return;
    }
    
    // Check accuracy
    if (Math.random() * 100 > move.accuracy) {
      this.battleEvents.push({ type: 'message', text: `${attacker.name}'s attack missed!` });
      return;
    }
    
    if (move.statMod) {
      const target = move.statMod.amount > 0 ? attacker : defender;
      const mod = move.statMod;
      target.statModifiers[mod.stat] += mod.amount;
      if (target.statModifiers[mod.stat] > 6) target.statModifiers[mod.stat] = 6;
      if (target.statModifiers[mod.stat] < -6) target.statModifiers[mod.stat] = -6;
      
      const statName = mod.stat.charAt(0).toUpperCase() + mod.stat.slice(1);
      const changeText = mod.amount > 0 ? 'rose!' : 'fell!';
      this.battleEvents.push({ type: 'message', text: `${target.name}'s ${statName} ${changeText}` });
    }

    if (move.power > 0) {
      const rng = 0.85 + Math.random() * 0.15; // 0.85 to 1.0
      
      const level = attacker.level || 5;
      
      let attackStat = attacker.baseAttack;
      let defenseStat = defender.baseDefense;
      
      const applyStatMod = (base: number, modifier: number) => {
        if (modifier < 0) {
          return base * (2 / (2 - modifier));
        } else if (modifier > 0) {
          return base * ((2 + modifier) / 2);
        }
        return base;
      };
      
      attackStat = applyStatMod(attackStat, attacker.statModifiers.attack);
      defenseStat = applyStatMod(defenseStat, defender.statModifiers.defense);
      
      if (attacker.status === 'Slashhed') {
        attackStat = Math.floor(attackStat / 2);
      }
      
      const power = move.power;
      const typeMultiplier = getTypeMultiplier(move.type, defender.elementalType);
      const stab = move.type === attacker.elementalType ? 1.5 : 1.0;

      const critChance = (1 / 24) + this.bondCritBonus(attacker.bond);
      const isCrit = Math.random() < critChance;

      let damage = Math.floor((((2 * level / 5 + 2) * attackStat * power / defenseStat) / 50 + 2) * stab * typeMultiplier * rng * (isCrit ? 1.5 : 1));
      if (damage < 1) damage = 1;

      const wasFullHp = defender.currentHp === defender.baseHp;
      defender.currentHp -= damage;
      if (defender.currentHp < 0) defender.currentHp = 0;
      if (defender.ability === 'Sturdy Core' && wasFullHp && defender.currentHp === 0) {
        defender.currentHp = 1;
        this.battleEvents.push({ type: 'message', text: `${defender.name} held on with Sturdy Core!` });
      }

      if (isCrit) {
        this.battleEvents.push({ type: 'message', text: "A critical hit!" });
      }
      if (typeMultiplier > 1) {
        this.battleEvents.push({ type: 'message', text: "It's super effective!" });
      } else if (typeMultiplier < 1) {
        this.battleEvents.push({ type: 'message', text: "It's not very effective..." });
      }

      this.battleEvents.push({ type: 'damage', target: defender, amount: damage });
    }

    if (move.statusEffect && defender.currentHp > 0 && defender.status === null) {
      if (Math.random() * 100 <= move.statusEffect.chance) {
        this.applyStatusCondition(defender, move.statusEffect.condition);
        this.battleEvents.push({ type: 'message', text: `${defender.name} was inflicted with ${move.statusEffect.condition}!` });
      }
    }

    if (attacker.wrappedOriginalType !== null) {
      attacker.elementalType = attacker.wrappedOriginalType;
      attacker.wrappedOriginalType = null;
      this.battleEvents.push({ type: 'message', text: `${attacker.name} settled back into its original type.` });
    }
  }

  private getEnemyMove(playerWolfie: Wolfie): Move | 'POTION' {
    if (!this.battleEnemy) return { name: "Struggle", power: 10, type: 0 as any, accuracy: 100, maxPP: 10 };

    if (this.isTrainerBattle && this.activeTrainer && this.activeTrainer.potions > 0 && this.battleEnemy.currentHp < this.battleEnemy.baseHp * 0.25) {
      this.activeTrainer.potions--;
      return 'POTION';
    }

    if (this.battleEnemy.activeMultiTurnMove) {
      return this.battleEnemy.activeMultiTurnMove;
    }

    let availableMoves = this.battleEnemy.learnedMoves.filter(m => m.currentPP > 0);
    let enemyEquippedMove;
    
    if (availableMoves.length > 0) {
      if (this.isTrainerBattle && this.activeTrainer) {
        let bestMove = availableMoves[0];
        let bestMultiplier = -1;
        for (const m of availableMoves) {
          const multiplier = getTypeMultiplier(m.move.type, playerWolfie.elementalType);
          if (multiplier > bestMultiplier) {
            bestMultiplier = multiplier;
            bestMove = m;
          } else if (multiplier === bestMultiplier) {
            if (m.move.power > bestMove.move.power) {
              bestMove = m;
            }
          }
        }
        enemyEquippedMove = bestMove;
      } else {
        enemyEquippedMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
      }
      enemyEquippedMove.currentPP -= 1;
    } else {
      enemyEquippedMove = { move: { name: "Struggle", power: 10, type: 0 as any, accuracy: 100, maxPP: 10 }, currentPP: 1 };
    }
    
    return enemyEquippedMove.move;
  }

  private executeEnemyTurn(playerWolfie: Wolfie) {
    if (!this.battleEnemy) return;
    
    const enemyMove = this.getEnemyMove(playerWolfie);
    
    if (enemyMove === 'POTION') {
      this.battleEvents.push({ type: 'message', text: `${this.activeTrainer!.name} used a Chain Patch!` });
      this.battleEnemy.currentHp = Math.min(this.battleEnemy.baseHp, this.battleEnemy.currentHp + 50);
      this.battleEvents.push({ type: 'message', text: `${this.battleEnemy.name} recovered CI!` });
    } else {
      this.performAttack(this.battleEnemy, playerWolfie, enemyMove);
    }

    this.evaluateEndTurnStatuses(playerWolfie);
    this.evaluateEndTurnStatuses(this.battleEnemy);

    if (playerWolfie.currentHp === 0) {
      const hasAliveWolfie = this.globalData.player.playerParty.some(w => w.currentHp > 0);
      this.battleEvents.push({ type: 'message', text: `${playerWolfie.name} fainted!` });
      if (hasAliveWolfie) {
        this.battleEvents.push({ type: 'force_swap' });
      } else {
        this.battleEvents.push({ type: 'message', text: `You blacked out...` });
        this.battleEvents.push({ type: 'end' });
      }
    } else {
      this.battleEvents.push({ type: 'end' });
    }

    this.battleState = BattleState.ActionSequence;
    this.advanceBattleSequence();
  }

  private statusAbbrev(s: StatusCondition): string {
    switch (s) {
      case 'Rugged': return 'RUG';
      case 'Slashhed': return 'SLSH';
      case 'Reorg\'d': return 'REORG';
      case 'Forked': return 'FORK';
      case 'FrozenLedger': return 'FRZN';
      case 'DDoSd': return 'DDoS';
      case 'BadBlock': return 'BADBLK';
      default: return '';
    }
  }

  public applyStatusCondition(wolfie: Wolfie, status: StatusCondition) {
    if (wolfie.ability === 'Immutable Ledger' && (status === 'Rugged' || status === 'BadBlock')) return;
    if (wolfie.ability === 'Thermal Shield' && status === 'Slashhed') return;
    if (wolfie.ability === 'Insomniac Node' && status === 'Reorg\'d') return;
    if (wolfie.status === null && wolfie.currentHp > 0) {
      wolfie.status = status;
      if (status === 'Reorg\'d') {
        wolfie.statusTurns = Math.floor(Math.random() * 3) + 1; // 1 to 3 turns
      } else if (status === 'Forked') {
        wolfie.statusTurns = Math.floor(Math.random() * 3) + 2; // 2 to 4 turns
      } else if (status === 'BadBlock') {
        wolfie.badBlockStage = 1;
      }
    }
  }

  /** Central resolver for every consumable Medicine item. Returns whether the item had
   *  an effect (and should be consumed) plus the message to display. */
  private applyItemEffect(itemId: string, wolfie: Wolfie): { used: boolean; message: string } {
    const itemName = ITEM_DATABASE[itemId]?.name || itemId;
    const flatHeal: Record<string, number> = { potion: 50, super_potion: 200, hyper_patch: 500 };

    if (itemId === 'revive' || itemId === 'max_revive') {
      if (wolfie.currentHp > 0) return { used: false, message: '' };
      wolfie.currentHp = itemId === 'max_revive' ? wolfie.baseHp : Math.floor(wolfie.baseHp * 0.5);
      wolfie.status = null;
      wolfie.badBlockStage = 1;
      return { used: true, message: `Player used ${itemName}! ${wolfie.name} was revived!` };
    }

    if (wolfie.currentHp <= 0) return { used: false, message: '' }; // everything else requires a conscious Wolfie

    if (itemId in flatHeal) {
      if (wolfie.currentHp >= wolfie.baseHp) return { used: false, message: '' };
      wolfie.currentHp = Math.min(wolfie.currentHp + flatHeal[itemId], wolfie.baseHp);
      return { used: true, message: `Player used ${itemName} on ${wolfie.name}!` };
    }

    if (itemId === 'max_patch') {
      if (wolfie.currentHp >= wolfie.baseHp) return { used: false, message: '' };
      wolfie.currentHp = wolfie.baseHp;
      return { used: true, message: `Player used ${itemName} on ${wolfie.name}! Fully restored!` };
    }

    if (itemId === 'full_restore' || itemId === 'full_ledger_reset') {
      if (wolfie.currentHp >= wolfie.baseHp && wolfie.status === null) return { used: false, message: '' };
      wolfie.currentHp = wolfie.baseHp;
      wolfie.status = null;
      wolfie.badBlockStage = 1;
      return { used: true, message: `Player used ${itemName} on ${wolfie.name}! Fully restored and cured!` };
    }

    const statusCureMap: Record<string, StatusCondition> = {
      antidote: 'Rugged',
      burn_heal: 'Slashhed',
      ice_heal: 'FrozenLedger',
      paralyze_heal: 'DDoSd',
      awakening: 'Reorg\'d',
      consensus_reset: 'Forked'
    };
    if (itemId in statusCureMap) {
      if (wolfie.status !== statusCureMap[itemId]) return { used: false, message: '' };
      wolfie.status = null;
      wolfie.badBlockStage = 1;
      return { used: true, message: `Player used ${itemName} on ${wolfie.name}!` };
    }

    if (itemId === 'full_heal') {
      if (wolfie.status === null) return { used: false, message: '' };
      wolfie.status = null;
      wolfie.badBlockStage = 1;
      return { used: true, message: `Player used ${itemName} on ${wolfie.name}! Status cured!` };
    }

    const ascensionItems = ['validators_crest', 'data_fragment', 'liquidity_shard', 'void_crystal', 'oracle_lens'];
    if (ascensionItems.includes(itemId)) {
      const evoSpecies = getEligibleEvolution(wolfie, { heldItemId: itemId });
      if (!evoSpecies) {
        return { used: false, message: `Nothing happened. ${itemName} had no effect on ${wolfie.name}.` };
      }
      const oldName = wolfie.name;
      wolfie.evolveInto(evoSpecies);
      this.markSpeciesSeen(evoSpecies.id);
      this.markSpeciesCaught(evoSpecies.id);
      return { used: true, message: `${itemName} resonates! ${oldName} ascended into ${wolfie.name}!` };
    }

    return { used: false, message: '' };
  }

  /** Capture-rate items (Resonance Orbs). Master Orb always succeeds. */
  private getOrbMultiplier(itemId: string): number {
    if (itemId === 'master_orb') return Infinity;
    if (itemId === 'ultra_orb') return 2.0;
    if (itemId === 'great_orb') return 1.5;
    if (itemId === 'pokeball') return 1.0;
    return 0;
  }

  private computeCatchRate(orbMultiplier: number): number {
    if (!this.battleEnemy || !Number.isFinite(orbMultiplier)) return 1;
    const hpFraction = this.battleEnemy.baseHp > 0 ? Math.max(0, this.battleEnemy.currentHp / this.battleEnemy.baseHp) : 0;
    let rate = 0.1 + (1 - hpFraction) * 0.7; // weaker enemy => easier catch, per section 7.9
    if (this.battleEnemy.status) {
      const strongHold: StatusCondition[] = ['Reorg\'d', 'FrozenLedger'];
      rate += strongHold.includes(this.battleEnemy.status) ? 0.2 : 0.1; // status bonus, per section 7.9
    }
    rate *= orbMultiplier;
    return Math.min(0.95, Math.max(0.05, rate));
  }

  private evaluateEndTurnStatuses(wolfie: Wolfie) {
    if (wolfie.currentHp <= 0) return;

    if (wolfie.status === 'Rugged') {
      const damage = Math.max(1, Math.floor(wolfie.baseHp / 8));
      wolfie.currentHp -= damage;
      if (wolfie.currentHp < 0) wolfie.currentHp = 0;
      this.battleEvents.push({ type: 'message', text: `${wolfie.name} is hurt by Rugged corruption!` });
      this.battleEvents.push({ type: 'damage', target: wolfie, amount: damage });
    } else if (wolfie.status === 'Slashhed') {
      const damage = Math.max(1, Math.floor(wolfie.baseHp / 16));
      wolfie.currentHp -= damage;
      if (wolfie.currentHp < 0) wolfie.currentHp = 0;
      this.battleEvents.push({ type: 'message', text: `${wolfie.name} is hurt by its burn!` });
      this.battleEvents.push({ type: 'damage', target: wolfie, amount: damage });
    } else if (wolfie.status === 'BadBlock') {
      const denom = wolfie.badBlockStage === 1 ? 16 : wolfie.badBlockStage === 2 ? 8 : 4;
      const damage = Math.max(1, Math.floor(wolfie.baseHp / denom));
      wolfie.currentHp -= damage;
      if (wolfie.currentHp < 0) wolfie.currentHp = 0;
      this.battleEvents.push({ type: 'message', text: `${wolfie.name} is badly hurt by Bad Block corruption!` });
      this.battleEvents.push({ type: 'damage', target: wolfie, amount: damage });
      if (wolfie.badBlockStage < 3) wolfie.badBlockStage++;
    }
  }

  private executeTurn(playerMove: Move, playerWolfie: Wolfie) {
    if (!this.battleEnemy) return;
    
    const enemyMove = this.getEnemyMove(playerWolfie);

    const applyStatMod = (base: number, modifier: number) => {
      if (modifier < 0) {
        return base * (2 / (2 - modifier));
      } else if (modifier > 0) {
        return base * ((2 + modifier) / 2);
      }
      return base;
    };

    let playerSpeed = applyStatMod(playerWolfie.baseSpeed, playerWolfie.statModifiers.speed);
    let enemySpeed = applyStatMod(this.battleEnemy.baseSpeed, this.battleEnemy.statModifiers.speed);
    if (playerWolfie.status === 'DDoSd') playerSpeed = Math.floor(playerSpeed / 2);
    if (this.battleEnemy.status === 'DDoSd') enemySpeed = Math.floor(enemySpeed / 2);

    this.battleEvents = [];

    if (enemyMove === 'POTION') {
      this.battleEvents.push({ type: 'message', text: `${this.activeTrainer!.name} used a Chain Patch!` });
      this.battleEnemy.currentHp = Math.min(this.battleEnemy.baseHp, this.battleEnemy.currentHp + 50);
      this.battleEvents.push({ type: 'message', text: `${this.battleEnemy.name} recovered CI!` });
      this.performAttack(playerWolfie, this.battleEnemy, playerMove);
    } else {
      if (playerSpeed >= enemySpeed) {
        this.performAttack(playerWolfie, this.battleEnemy, playerMove);
        if (this.battleEnemy.currentHp > 0) {
          this.performAttack(this.battleEnemy, playerWolfie, enemyMove);
        }
      } else {
        this.performAttack(this.battleEnemy, playerWolfie, enemyMove);
        if (playerWolfie.currentHp > 0) {
          this.performAttack(playerWolfie, this.battleEnemy, playerMove);
        }
      }
    }

    this.evaluateEndTurnStatuses(playerWolfie);
    this.evaluateEndTurnStatuses(this.battleEnemy);

    if (this.battleEnemy.currentHp === 0) {
      if (this.isTrainerBattle) {
        this.battleEvents.push({ type: 'message', text: `Trainer's ${this.battleEnemy.name} fainted!` });
      } else {
        this.battleEvents.push({ type: 'message', text: `Wild enemy fainted!` });
      }
      
      const species = WOLFIE_DATABASE[this.battleEnemy.id];
      const xpGained = Math.floor(Math.floor((species.yieldXP * this.battleEnemy.level) / 5) * (this.isTrainerBattle ? 1.5 : 1) * this.bondXpMultiplier(playerWolfie.bond));
      playerWolfie.currentXP += xpGained;
      
      this.battleEvents.push({ type: 'message', text: `${playerWolfie.name} gained ${xpGained} XP!` });
      
      while (playerWolfie.currentXP >= playerWolfie.nextLevelXP) {
        const oldStats = {
          hp: playerWolfie.baseHp,
          attack: playerWolfie.baseAttack,
          defense: playerWolfie.baseDefense,
          speed: playerWolfie.baseSpeed
        };
        
        playerWolfie.level++;
        playerWolfie.nextLevelXP = playerWolfie.level * playerWolfie.level * playerWolfie.level;
        
        const wolfieSpecies = WOLFIE_DATABASE[playerWolfie.id];
        
        playerWolfie.baseHp = Math.floor(0.01 * (2 * wolfieSpecies.baseStats.hp) * playerWolfie.level) + playerWolfie.level + 10;
        playerWolfie.baseAttack = Math.floor((Math.floor(((wolfieSpecies.baseStats.attack * 2) * playerWolfie.level) / 100) + 5) * natureMultiplier(playerWolfie.nature, 'attack'));
        playerWolfie.baseDefense = Math.floor((Math.floor(((wolfieSpecies.baseStats.defense * 2) * playerWolfie.level) / 100) + 5) * natureMultiplier(playerWolfie.nature, 'defense'));
        playerWolfie.baseSpeed = Math.floor((Math.floor(((wolfieSpecies.baseStats.speed * 2) * playerWolfie.level) / 100) + 5) * natureMultiplier(playerWolfie.nature, 'speed'));
        if (playerWolfie.ability === 'Overclocked') playerWolfie.baseSpeed = Math.floor(playerWolfie.baseSpeed * 1.1);
        
        playerWolfie.currentHp += (playerWolfie.baseHp - oldStats.hp);
        
        const newStats = {
          hp: playerWolfie.baseHp,
          attack: playerWolfie.baseAttack,
          defense: playerWolfie.baseDefense,
          speed: playerWolfie.baseSpeed
        };
        
        this.battleEvents.push({ 
          type: 'level_up', 
          wolfie: playerWolfie, 
          oldStats: oldStats, 
          newStats: newStats 
        });
        
        const newMoves = wolfieSpecies.levelupMoves.filter(m => m.level === playerWolfie.level);
        for (const m of newMoves) {
          this.battleEvents.push({
            type: 'learn_move',
            wolfie: playerWolfie,
            newMove: m.move
          });
        }

        // Chain Ascension (evolution) check — fires as soon as this level's requirement is met.
        const evoSpecies = getEligibleEvolution(playerWolfie, { currentMap: this.currentMapName });
        if (evoSpecies) {
          const oldName = playerWolfie.name;
          this.battleEvents.push({ type: 'message', text: `What? ${oldName} is undergoing Chain Ascension!` });
          playerWolfie.evolveInto(evoSpecies);
          this.markSpeciesSeen(evoSpecies.id);
          this.markSpeciesCaught(evoSpecies.id);
          this.battleEvents.push({ type: 'message', text: `Congratulations! ${oldName} ascended into ${playerWolfie.name}!` });
        }
      }
      
      if (this.isTrainerBattle && this.trainerActiveIndex + 1 < this.trainerParty.length) {
        this.battleEvents.push({ type: 'next_trainer_wolfie' });
      } else {
        if (this.isTrainerBattle && this.activeTrainer) {
          this.globalData.money += this.activeTrainer.moneyReward;
          this.battleEvents.push({ type: 'message', text: this.activeTrainer.defeatDialogue });
          this.battleEvents.push({ type: 'message', text: `You got $${this.activeTrainer.moneyReward} for winning!` });
          if (this.activeTrainer.onDefeatFlag) {
            this.globalData.storyFlags[this.activeTrainer.onDefeatFlag] = true;
            if (this.activeTrainer.onDefeatFlag === "beatGame") {
              this.battleEvents.push({ type: 'message', text: "Welcome to the Hall of Fame!" });
              // We will handle the warp in advanceBattleSequence or when battle ends
            }
          }
        }
        this.battleEvents.push({ type: 'message', text: `You won!` });
      }
    } else if (playerWolfie.currentHp === 0) {
      this.battleEvents.push({ type: 'message', text: `${playerWolfie.name} fainted!` });
      this.battleEvents.push({ type: 'message', text: `You blacked out...` });
    }
    
    this.battleEvents.push({ type: 'end' });

    this.battleState = BattleState.ActionSequence;
    this.advanceBattleSequence();
  }

  private advanceBattleSequence() {
    if (this.battleEvents.length > 0) {
      this.currentBattleEvent = this.battleEvents.shift()!;
      if (this.currentBattleEvent.type === 'message') {
        this.battleMessage = this.currentBattleEvent.text;
      } else if (this.currentBattleEvent.type === 'damage') {
        this.battleAnimTimer = 0.5; // animate over 0.5s
      } else if (this.currentBattleEvent.type === 'attack_anim') {
        this.battleAnimTimer = 0.4; // 0.4s for attack animation and hit flash
      } else if (this.currentBattleEvent.type === 'level_up') {
        this.battleState = BattleState.LevelUp;
      } else if (this.currentBattleEvent.type === 'force_swap') {
        this.battleState = BattleState.PartySelection;
        this.battleCursorIndex = 0;
      } else if (this.currentBattleEvent.type === 'learn_move') {
        const { wolfie, newMove } = this.currentBattleEvent;
        if (wolfie.learnedMoves.length < 4) {
          wolfie.learnedMoves.push({ move: newMove, currentPP: newMove.maxPP });
          this.currentBattleEvent = { type: 'message', text: `${wolfie.name} learned ${newMove.name}!` };
          this.battleMessage = this.currentBattleEvent.text;
        } else {
          this.battleState = BattleState.LearnMovePrompt;
        }
      } else if (this.currentBattleEvent.type === 'next_trainer_wolfie') {
        this.trainerActiveIndex++;
        this.battleEnemy = this.trainerParty[this.trainerActiveIndex];
        this.battleMessageQueue = [`Trainer sent out ${this.battleEnemy.name}!`, `What will ${this.globalData.player.playerParty[0].name} do?`];
        this.battleState = BattleState.Message;
        this.battleMessageNextState = BattleState.MainMenu;
        this.battleMessage = this.battleMessageQueue.shift()!;
      } else if (this.currentBattleEvent.type === 'catch_success') {
        if (this.battleEnemy) {
          this.markSpeciesCaught(this.battleEnemy.id);
          if (this.globalData.player.playerParty.length < 6) {
            this.globalData.player.playerParty.push(this.battleEnemy);
          } else {
            this.globalData.player.pcBox.push(this.battleEnemy); this.battleEvents.push({ type: "message", text: `${this.battleEnemy.name} was sent to PC Box!` });
          }
        }
        const playerWolfie = this.globalData.player.playerParty[0];
        this.state = GameState.Overworld;
        playerWolfie.statModifiers = { attack: 0, defense: 0, speed: 0 };
        playerWolfie.isSemiInvulnerable = false;
        playerWolfie.activeMultiTurnMove = null;
      } else if (this.currentBattleEvent.type === 'escape') {
        const playerWolfie = this.globalData.player.playerParty[0];
        this.state = GameState.Overworld;
        playerWolfie.statModifiers = { attack: 0, defense: 0, speed: 0 };
        playerWolfie.isSemiInvulnerable = false;
        playerWolfie.activeMultiTurnMove = null;
      } else if (this.currentBattleEvent.type === 'end') {
        const playerWolfie = this.globalData.player.playerParty[0];
        if (this.battleEnemy?.currentHp === 0 && (!this.isTrainerBattle || this.trainerActiveIndex + 1 === this.trainerParty.length)) {
          this.state = GameState.Overworld;
          playerWolfie.statModifiers = { attack: 0, defense: 0, speed: 0 };
          playerWolfie.isSemiInvulnerable = false;
          playerWolfie.activeMultiTurnMove = null;
          if (this.activeTrainer?.onDefeatFlag === "beatGame") {
            this.currentMapName = 'houseInterior';
            this.globalData.player.x = 7 * 16 + 8;
            this.globalData.player.y = 13 * 16 + 8;
            this.globalData.player.playerParty.forEach(w => {
              w.currentHp = w.baseHp;
              w.learnedMoves.forEach(m => m.currentPP = (m as any).maxPP || 10);
            });
          }
          this.activeTrainer = null;
        } else if (playerWolfie.currentHp === 0) {
          this.state = GameState.Respawn;
          this.currentMapName = 'houseInterior';
          this.returnMapInfo = null;
          this.globalData.player.x = 120;
          this.globalData.player.y = 80;
          
          for (const w of this.globalData.player.playerParty) {
            w.currentHp = w.baseHp; 
            w.displayHp = w.baseHp;
            w.status = null;
            w.statusTurns = 0;
            w.statModifiers = { attack: 0, defense: 0, speed: 0 };
            w.isSemiInvulnerable = false;
            w.activeMultiTurnMove = null;
          }
          this.activeTrainer = null;
        } else {
          if (playerWolfie.activeMultiTurnMove) {
            this.executeTurn(playerWolfie.activeMultiTurnMove, playerWolfie);
          } else {
            this.battleState = BattleState.MainMenu;
            this.battleCursorIndex = 0;
          }
        }
      }
    }
  }

  private update(dt: number) {
    switch (this.state) {
      case GameState.MainMenu:
        this.titleTime += dt;
        if (this.mainMenuState === 'Menu') {
          // Slide in animation
          if (this.menuSlideY > 0) {
            this.menuSlideY -= 400 * dt; // slide speed
            if (this.menuSlideY < 0) this.menuSlideY = 0;
          }
        } else {
          this.menuSlideY = 100; // Reset slide if back in Title
        }
        break;
        
      case GameState.Overworld:
        // Update NPC Behavior
        INTERACTABLE_OBJECTS.forEach(obj => {
          if (obj.map !== this.currentMapName) return;
          if (((obj.hideIfFlag && this.globalData.storyFlags[obj.hideIfFlag.flag] === obj.hideIfFlag.value) || (obj.requireFlag && !this.globalData.storyFlags[obj.requireFlag]))) return;
          
          if (obj.behavior === 'Random' || obj.behavior === 'Pathing') {
            if (obj.behaviorTimer === undefined) obj.behaviorTimer = 0;
            obj.behaviorTimer += dt;
            if (obj.behaviorTimer >= 3.0) {
              obj.behaviorTimer -= 3.0; // keep remainder
              
              let nextX = obj.x;
              let nextY = obj.y;
              let nextIndex = obj.pathIndex;

              if (obj.behavior === 'Random') {
                const dir = Math.floor(Math.random() * 4);
                if (dir === 0) { nextY--; obj.direction = 'UP'; }
                else if (dir === 1) { nextY++; obj.direction = 'DOWN'; }
                else if (dir === 2) { nextX--; obj.direction = 'LEFT'; }
                else if (dir === 3) { nextX++; obj.direction = 'RIGHT'; }
              } else if (obj.behavior === 'Pathing' && obj.path) {
                if (obj.pathIndex === undefined) obj.pathIndex = 0;
                nextIndex = (obj.pathIndex + 1) % obj.path.length;
                nextX = obj.path[nextIndex].x;
                nextY = obj.path[nextIndex].y;
                if (nextX < obj.x) obj.direction = 'LEFT';
                else if (nextX > obj.x) obj.direction = 'RIGHT';
                else if (nextY < obj.y) obj.direction = 'UP';
                else if (nextY > obj.y) obj.direction = 'DOWN';
              }
              
              // Validate move
              let canMove = true;
              const currentMap = MAPS[this.currentMapName] || MAPS['houseInterior'];
              if (nextY >= 0 && nextY < currentMap.length && nextX >= 0 && nextX < currentMap[0].length) {
                const tile = currentMap[nextY][nextX];
                if (tile === TileType.Obstacle || tile === TileType.Water) canMove = false;
              } else {
                canMove = false;
              }
              
              if (canMove) {
                const playerTx = Math.floor(this.globalData.player.x / TILE_SIZE);
                const playerTy = Math.floor(this.globalData.player.y / TILE_SIZE);
                if (playerTx === nextX && playerTy === nextY) canMove = false;
              }

              if (canMove) {
                if (INTERACTABLE_OBJECTS.some(o => o !== obj && o.map === obj.map && o.x === nextX && o.y === nextY && !(((o.hideIfFlag && this.globalData.storyFlags[o.hideIfFlag.flag] === o.hideIfFlag.value) || (o.requireFlag && !this.globalData.storyFlags[o.requireFlag]))))) {
                  canMove = false;
                }
              }
              
              if (canMove) {
                obj.x = nextX;
                obj.y = nextY;
                if (obj.behavior === 'Pathing') obj.pathIndex = nextIndex;
              }
            }
          }
        });

        if (this.fadeState !== 'none') {
          this.fadeTimer += dt;
          if (this.fadeState === 'fadeOut') {
            if (this.fadeTimer >= 0.5) {
              // Swap map
              if (this.pendingWarp) {
                if (this.pendingWarp.destMap === 'RETURN') {
                  const returnInfo = this.returnMapInfo || { map: 'townMap', x: 15, y: 16 };
                  this.currentMapName = returnInfo.map;
                  this.globalData.player.x = returnInfo.x * TILE_SIZE + TILE_SIZE / 2;
                  this.globalData.player.y = returnInfo.y * TILE_SIZE + TILE_SIZE / 2;
                  this.returnMapInfo = null; // Clear it out
                } else {
                  // If we are entering a generic interior, save the return info
                  const genericInteriors = ['houseInterior', 'healingStation', 'martInterior'];
                  if (genericInteriors.includes(this.pendingWarp.destMap)) {
                    // Only save if we are coming from an outdoor map
                    if (!genericInteriors.includes(this.currentMapName)) {
                       // Figure out which door we stepped on. Let's just use the warp source coords.
                       // Actually, we can just step out exactly one tile below the door.
                       // The warp object doesn't have the source x,y directly here, but wait, the warp IS the source x,y!
                       this.returnMapInfo = { map: this.currentMapName, x: (this.pendingWarp as any).x, y: (this.pendingWarp as any).y + 1 };
                    }
                  }
                  
                  this.currentMapName = this.pendingWarp.destMap;
                  this.globalData.player.x = this.pendingWarp.destX * TILE_SIZE + TILE_SIZE / 2;
                  this.globalData.player.y = this.pendingWarp.destY * TILE_SIZE + TILE_SIZE / 2;
                }
                this.pendingWarp = null;
              }
              this.showLocationBanner(this.currentMapName);
              this.fadeState = 'fadeIn';
              this.fadeTimer = 0;
            }
          } else if (this.fadeState === 'fadeIn') {
            if (this.fadeTimer >= 0.5) {
              this.fadeState = 'none';
              this.fadeTimer = 0;
            }
          }
          break; // prevent movement during fade
        }

        if (!this.isCutsceneActive) {
          const currentTileX = Math.floor(this.globalData.player.x / TILE_SIZE);
          const currentTileY = Math.floor(this.globalData.player.y / TILE_SIZE);
          const currentMap = MAPS[this.currentMapName] || MAPS['houseInterior'];

          for (const obj of INTERACTABLE_OBJECTS) {
            if (obj instanceof Trainer && obj.map === this.currentMapName && obj.trainerState === 'idle') {
              if (obj.onDefeatFlag && this.globalData.storyFlags[obj.onDefeatFlag]) { obj.trainerState = 'defeated'; continue; }
              if (this.globalData.player.playerParty.length === 0) continue;
              if (obj.requireFlag && !this.globalData.storyFlags[obj.requireFlag]) continue;
              
              let spotted = false;
              let dx = 0;
              let dy = 0;
              let dist = 0;

              if (obj.direction === 'UP' && currentTileX === obj.x && currentTileY < obj.y) {
                dist = obj.y - currentTileY;
                dy = -1;
              } else if (obj.direction === 'DOWN' && currentTileX === obj.x && currentTileY > obj.y) {
                dist = currentTileY - obj.y;
                dy = 1;
              } else if (obj.direction === 'LEFT' && currentTileY === obj.y && currentTileX < obj.x) {
                dist = obj.x - currentTileX;
                dx = -1;
              } else if (obj.direction === 'RIGHT' && currentTileY === obj.y && currentTileX > obj.x) {
                dist = currentTileX - obj.x;
                dx = 1;
              }

              if (dist > 0 && dist <= obj.viewDistance) {
                let blocked = false;
                for (let i = 1; i <= dist; i++) {
                  const checkX = obj.x + dx * i;
                  const checkY = obj.y + dy * i;
                  if (checkY >= 0 && checkY < currentMap.length && checkX >= 0 && checkX < currentMap[0].length) {
                    if (currentMap[checkY][checkX] === TileType.Obstacle || currentMap[checkY][checkX] === TileType.LedgeSouth || currentMap[checkY][checkX] === TileType.Water) {
                      blocked = true;
                      break;
                    }
                  } else {
                    blocked = true;
                    break;
                  }
                }
                if (!blocked) {
                  spotted = true;
                }
              }

              if (spotted) {
                obj.trainerState = 'spotted';
                obj.spottedTimer = 1.0; // 1 second for ! animation
                this.isCutsceneActive = true;
                this.cutscenePhase = 'trainer_spotted';
                this.activeTrainer = obj;
                // Face the player towards the trainer
                if (dy === -1) this.globalData.player.direction = 'DOWN';
                else if (dy === 1) this.globalData.player.direction = 'UP';
                else if (dx === -1) this.globalData.player.direction = 'RIGHT';
                else if (dx === 1) this.globalData.player.direction = 'LEFT';
                
                // Focus camera on player/trainer mid-point
                this.cutsceneCameraX = this.globalData.player.x - this.logicalWidth / 2;
                this.cutsceneCameraY = this.globalData.player.y - this.logicalHeight / 2;
                break;
              }
            }
          }
        }

        if (this.isCutsceneActive) {
          if (this.cutscenePhase === 'panning_to_target') {
            const panSpeed = 100 * dt;
            let arrivedX = false;
            let arrivedY = false;
            if (Math.abs(this.cutsceneTargetCameraX - this.cutsceneCameraX) < panSpeed) {
              this.cutsceneCameraX = this.cutsceneTargetCameraX;
              arrivedX = true;
            } else {
              this.cutsceneCameraX += Math.sign(this.cutsceneTargetCameraX - this.cutsceneCameraX) * panSpeed;
            }
            if (Math.abs(this.cutsceneTargetCameraY - this.cutsceneCameraY) < panSpeed) {
              this.cutsceneCameraY = this.cutsceneTargetCameraY;
              arrivedY = true;
            } else {
              this.cutsceneCameraY += Math.sign(this.cutsceneTargetCameraY - this.cutsceneCameraY) * panSpeed;
            }
            if (arrivedX && arrivedY) {
              this.cutscenePhase = 'dialogue';
            }
          } else if (this.cutscenePhase === 'trainer_spotted') {
            if (this.activeTrainer) {
              this.activeTrainer.spottedTimer -= dt;
              if (this.activeTrainer.spottedTimer <= 0) {
                this.activeTrainer.trainerState = 'moving';
                this.cutscenePhase = 'trainer_moving';
              }
            }
          } else if (this.cutscenePhase === 'trainer_moving') {
            if (this.activeTrainer) {
              this.activeTrainer.moveTimer += dt;
              if (this.activeTrainer.moveTimer >= 0.2) { // move 1 tile every 0.2s
                this.activeTrainer.moveTimer -= 0.2;
                const playerTileX = Math.floor(this.globalData.player.x / TILE_SIZE);
                const playerTileY = Math.floor(this.globalData.player.y / TILE_SIZE);
                
                const distToPlayer = Math.abs(this.activeTrainer.x - playerTileX) + Math.abs(this.activeTrainer.y - playerTileY);
                if (distToPlayer > 1) {
                  if (this.activeTrainer.direction === 'UP') this.activeTrainer.y--;
                  else if (this.activeTrainer.direction === 'DOWN') this.activeTrainer.y++;
                  else if (this.activeTrainer.direction === 'LEFT') this.activeTrainer.x--;
                  else if (this.activeTrainer.direction === 'RIGHT') this.activeTrainer.x++;
                }
                
                if (Math.abs(this.activeTrainer.x - playerTileX) + Math.abs(this.activeTrainer.y - playerTileY) <= 1) {
                  this.cutscenePhase = 'dialogue';
                  this.activeTrainer.trainerState = 'defeated'; // Mark defeated so they don't battle again immediately
                  this.cutsceneText = this.activeTrainer.text || "Let's battle!";
                  this.cutsceneTextDisplayedLength = 0;
                  this.cutsceneTextTimer = 0;
                }
              }
            }
          } else if (this.cutscenePhase === 'dialogue') {
            this.cutsceneTextTimer += dt;
            while (this.cutsceneTextTimer >= 0.03 && this.cutsceneTextDisplayedLength < this.cutsceneText.length) {
              this.cutsceneTextTimer -= 0.03;
              this.cutsceneTextDisplayedLength++;
            }
          }
          break; // Prevent movement during cutscene
        }

        if (this.overworldMessage !== null) {
          this.overworldMessageTimer += dt;
          while (this.overworldMessageTimer >= 0.03 && this.overworldMessageDisplayedLength < this.overworldMessage.length) {
            this.overworldMessageTimer -= 0.03;
            this.overworldMessageDisplayedLength++;
          }
          break; // Prevent movement when message is active
        }

        if (this.isJumping) {
          this.jumpTimer += dt;
          const progress = Math.min(this.jumpTimer / 0.4, 1.0);
          
          this.globalData.player.x = this.jumpStartX + (this.jumpTargetX - this.jumpStartX) * progress;
          const jumpArc = Math.sin(progress * Math.PI) * 12;
          this.globalData.player.y = this.jumpStartY + (this.jumpTargetY - this.jumpStartY) * progress - jumpArc;
          
          if (progress >= 1.0) {
            this.isJumping = false;
            this.globalData.player.x = this.jumpTargetX;
            this.globalData.player.y = this.jumpTargetY;
          }
          break; // Skip normal movement
        }

        if (this.locationBannerTimer > 0) {
          this.locationBannerTimer = Math.max(0, this.locationBannerTimer - dt);
        }

        // If we are flashing for an encounter, pause movement and count down
        if (this.encounterFlashTimer > 0) {
          this.encounterFlashTimer -= dt;
          if (this.encounterFlashTimer <= 0) {
            this.state = GameState.Battle;
            this.battleMessageQueue = [`A wild ${this.battleEnemy!.name} appeared!`, `Go, ${this.globalData.player.playerParty[0].name}!`];
            this.battleState = BattleState.Message;
            this.battleMessageNextState = BattleState.MainMenu;
            this.battleMessage = this.battleMessageQueue.shift()!;
          }
          break; // Skip movement
        }

        // Update logic for Overworld
        let dx = 0;
        let dy = 0;
        
        const isShiftPressed = this.keys['ShiftLeft'] || this.keys['ShiftRight'];
        if (isShiftPressed) {
          this.isRunning = true;
        }

        const isMoving = (this.keys['ArrowUp'] || this.keys['KeyW']) || 
                         (this.keys['ArrowDown'] || this.keys['KeyS']) || 
                         (this.keys['ArrowLeft'] || this.keys['KeyA']) || 
                         (this.keys['ArrowRight'] || this.keys['KeyD']);
                         
        if (!isMoving) {
          this.isRunning = false;
          this.walkAnimTimer = 0;
        } else {
          // Accelerate walking animation cycles to match
          this.walkAnimTimer += dt * (this.isRunning ? 2 : 1);
        }
        
        const currentSpeed = this.isRunning ? this.globalData.player.speed * 2 : this.globalData.player.speed;
        
        if (this.keys['ArrowUp'] || this.keys['KeyW']) {
          dy -= currentSpeed * dt;
          this.globalData.player.direction = 'UP';
        }
        if (this.keys['ArrowDown'] || this.keys['KeyS']) {
          dy += currentSpeed * dt;
          this.globalData.player.direction = 'DOWN';
        }
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
          dx -= currentSpeed * dt;
          this.globalData.player.direction = 'LEFT';
        }
        if (this.keys['ArrowRight'] || this.keys['KeyD']) {
          dx += currentSpeed * dt;
          this.globalData.player.direction = 'RIGHT';
        }

        const isSolid = (x: number, y: number) => {
          const size = 12; // Collision box size
          const left = x - size / 2;
          const right = x + size / 2;
          const top = y - size / 2;
          const bottom = y + size / 2;
          
          const corners = [
            { tx: Math.floor(left / TILE_SIZE), ty: Math.floor(top / TILE_SIZE) },
            { tx: Math.floor(right / TILE_SIZE), ty: Math.floor(top / TILE_SIZE) },
            { tx: Math.floor(left / TILE_SIZE), ty: Math.floor(bottom / TILE_SIZE) },
            { tx: Math.floor(right / TILE_SIZE), ty: Math.floor(bottom / TILE_SIZE) }
          ];
          
          const currentMap = MAPS[this.currentMapName] || MAPS['houseInterior'];
          for (const c of corners) {
            if (c.ty < 0 || c.ty >= currentMap.length || c.tx < 0 || c.tx >= currentMap[0].length) return true;
            
            // Check interactable objects
            if (INTERACTABLE_OBJECTS.some(o => o.map === this.currentMapName && o.x === c.tx && o.y === c.ty && !(((o.hideIfFlag && this.globalData.storyFlags[o.hideIfFlag.flag] === o.hideIfFlag.value) || (o.requireFlag && !this.globalData.storyFlags[o.requireFlag]))))) {
              return true;
            }
            
            const tile = currentMap[c.ty][c.tx];
            if (tile === TileType.Obstacle || tile === TileType.Water || tile === TileType.Building || tile === TileType.Desk || tile === TileType.PC || tile === TileType.Bookshelf || tile === TileType.Plant || tile >= TileType.InvisibleSolid || (tile >= TileType.BuildingHouse && tile <= TileType.BuildingArena)) return true;
            if (tile === TileType.LedgeSouth) return true; // Ledge is ALWAYS solid to normal walking
          }
          return false;
        };

        const currentMap = MAPS[this.currentMapName] || MAPS['houseInterior'];

        // Trigger jump if trying to walk down into a LedgeSouth
        if (dy > 0 && this.globalData.player.direction === 'DOWN') {
           const tx = Math.floor(this.globalData.player.x / TILE_SIZE);
           const currentTy = Math.floor(this.globalData.player.y / TILE_SIZE);
           const nextTy = currentTy + 1;
           
           // If the player is at the bottom half of the tile and the next tile is a ledge
           const tileBottomEdge = (currentTy + 1) * TILE_SIZE;
           const playerBottomEdge = this.globalData.player.y + 6 + dy;
           
           if (playerBottomEdge >= tileBottomEdge) {
               if (nextTy >= 0 && nextTy < currentMap.length && currentMap[nextTy][tx] === TileType.LedgeSouth) {
                   this.isJumping = true;
                   this.jumpTimer = 0;
                   this.jumpStartX = this.globalData.player.x;
                   this.jumpStartY = this.globalData.player.y;
                   this.jumpTargetX = tx * TILE_SIZE + TILE_SIZE / 2;
                   this.jumpTargetY = (currentTy + 2) * TILE_SIZE + TILE_SIZE / 2;
                   dy = 0;
                   dx = 0;
               }
           }
        }

        const currentlySolid = isSolid(this.globalData.player.x, this.globalData.player.y);
        
        if (dx !== 0) {
           if (currentlySolid || !isSolid(this.globalData.player.x + dx, this.globalData.player.y)) {
               this.globalData.player.x += dx;
           }
        }
        if (dy !== 0) {
           if (currentlySolid || !isSolid(this.globalData.player.x, this.globalData.player.y + dy)) {
               this.globalData.player.y += dy;
           }
        }

        // Check for tile changes
        const currentTileX = Math.floor(this.globalData.player.x / TILE_SIZE);
        const currentTileY = Math.floor(this.globalData.player.y / TILE_SIZE);

        if (currentTileX !== this.lastPlayerTileX || currentTileY !== this.lastPlayerTileY) {
          this.lastPlayerTileX = currentTileX;
          this.lastPlayerTileY = currentTileY;

          if (!this.keys['ShiftLeft'] && !this.keys['ShiftRight']) {
            this.isRunning = false;
          }

          // Check for event triggers
          const trigger = EVENT_TRIGGERS.find(t => t.map === this.currentMapName && t.x === currentTileX && t.y === currentTileY && !t.hasTriggered);
          if (trigger) {
            trigger.hasTriggered = true; // one-time trigger, or remove this if repeatable
            trigger.callbackFunction(this);
          }

          // Check for warps
          const warpZones = WARP_ZONES[this.currentMapName] || [];
          const warp = warpZones.find(w => w.x === currentTileX && w.y === currentTileY);
          if (warp && this.fadeState === 'none') {
            this.fadeState = 'fadeOut';
            this.fadeTimer = 0;
            this.pendingWarp = warp;
          }

          // Check if we stepped into tall grass
          if (currentTileY >= 0 && currentTileY < currentMap.length && 
              currentTileX >= 0 && currentTileX < currentMap[currentTileY].length) {
            if (currentMap[currentTileY][currentTileX] === TileType.TallGrass && this.globalData.player.playerParty.length > 0) {
              if (this.repelStepsRemaining > 0) {
                this.repelStepsRemaining--;
              } else if (Math.random() < 0.1) {
                // 10% chance for an encounter
                this.encounterFlashTimer = 1.0; // Flash for 1 second
                
                let possibleEnemies = ["w_010", "w_012", "w_014", "w_015"];
                let minLevel = 3;
                let maxLevel = 5;
                if (this.currentMapName === 'cronosGroveMap') {
                  possibleEnemies = ["w_017", "w_019", "w_021", "w_024", "w_156"];
                  minLevel = 5; maxLevel = 8;
                } else if (this.currentMapName === 'rockHubMap') {
                  possibleEnemies = ["w_031", "w_034", "w_038", "w_039"];
                  minLevel = 8; maxLevel = 12;
                } else if (this.currentMapName === 'moonPathMap') {
                  possibleEnemies = ["w_041", "w_044", "w_048", "w_050", "w_152"];
                  minLevel = 10; maxLevel = 14;
                } else if (this.currentMapName === 'waterHubMap') {
                  possibleEnemies = ["w_051", "w_056", "w_060", "w_064"];
                  minLevel = 12; maxLevel = 15;
                } else if (this.currentMapName === 'cipherBastionMap') {
                  possibleEnemies = ["w_041", "w_044", "w_048", "w_050"];
                  minLevel = 22; maxLevel = 27;
                } else if (this.currentMapName === 'shardSteppesMap') {
                  possibleEnemies = ["w_075", "w_079", "w_081", "w_084", "w_151"];
                  minLevel = 28; maxLevel = 32;
                } else if (this.currentMapName === 'veilMarshesMap') {
                  possibleEnemies = ["w_087", "w_091", "w_095", "w_098", "w_154"];
                  minLevel = 33; maxLevel = 37;
                } else if (this.currentMapName === 'governanceGroveMap') {
                  possibleEnemies = ["w_099", "w_103", "w_107", "w_109"];
                  minLevel = 38; maxLevel = 42;
                } else if (this.currentMapName === 'bridgeportSpiresMap') {
                  possibleEnemies = ["w_111", "w_114", "w_119", "w_120"];
                  minLevel = 43; maxLevel = 47;
                } else if (this.currentMapName === 'icePathMap') {
                  possibleEnemies = ["w_123", "w_125", "w_127", "w_131"];
                  minLevel = 45; maxLevel = 50;
                } else if (this.currentMapName === 'indigoPlateauMap') {
                  possibleEnemies = ["w_133", "w_135", "w_137", "w_139"];
                  minLevel = 48; maxLevel = 55;
                } else if (this.currentMapName === 'mempoolMinesMap') {
                  possibleEnemies = ["w_065", "w_068", "w_070", "w_074"];
                  minLevel = 20; maxLevel = 25;
                } else if (this.currentMapName === 'oraclesPeakMap') {
                  possibleEnemies = ["w_141", "w_142", "w_143", "w_144"];
                  minLevel = 60; maxLevel = 70;
                } else if (this.currentMapName === 'testnetDimensionMap') {
                  possibleEnemies = ["w_141", "w_142", "w_143", "w_144"];
                  minLevel = 65; maxLevel = 75;
                } else if (this.currentMapName === 'mainnetDimensionMap') {
                  possibleEnemies = ["w_145", "w_146", "w_147", "w_141"];
                  minLevel = 70; maxLevel = 80;
                } else if (this.currentMapName === 'trueBlockMap') {
                  possibleEnemies = ["w_145", "w_146", "w_147", "w_148"];
                  minLevel = 75; maxLevel = 85;
                } else if (this.currentMapName === 'hardForkMap') {
                  possibleEnemies = ["w_145", "w_148", "w_149"];
                  minLevel = 80; maxLevel = 90;
                } else if (this.currentMapName === 'burnAddressMap') {
                  possibleEnemies = ["w_148", "w_149", "w_150"];
                  minLevel = 85; maxLevel = 95;
                } else if (this.currentMapName === 'coldStorageMap') {
                  possibleEnemies = ["w_149", "w_150"];
                  minLevel = 90; maxLevel = 95;
                } else if (this.currentMapName === 'genesisCaveMap') {
                  possibleEnemies = ["w_150"];
                  minLevel = 95; maxLevel = 100;
                } else if (this.currentMapName === 'decentralizedFutureMap') {
                  possibleEnemies = ["w_145", "w_146", "w_147", "w_148", "w_149"];
                  minLevel = 95; maxLevel = 105;
                } else if (this.currentMapName === 'web3GardenMap') {
                  possibleEnemies = ["w_040", "w_101", "w_110"];
                  minLevel = 100; maxLevel = 110;
                } else if (this.currentMapName === 'defiNexusMap') {
                  possibleEnemies = ["w_053", "w_061", "w_077", "w_085"];
                  minLevel = 105; maxLevel = 115;
                } else if (this.currentMapName === 'eternalChainMap') {
                  possibleEnemies = ["w_145", "w_146", "w_147", "w_148", "w_149", "w_150", "w_155"];
                  minLevel = 115; maxLevel = 120;
                }
                const enemyId = possibleEnemies[Math.floor(Math.random() * possibleEnemies.length)];
                this.isTrainerBattle = false;
                this.battleEnemy = instantiateWildWolfie(enemyId, Math.floor(Math.random() * (maxLevel - minLevel + 1)) + minLevel);
                this.markSpeciesSeen(this.battleEnemy.id);
                this.battleState = BattleState.MainMenu;
                this.battleCursorIndex = 0;
                this.escapeAttempts = 0;
              }
            }
          }
        }
        break;
        
      case GameState.Battle:
        if (this.battleState === BattleState.ActionSequence) {
          if (this.currentBattleEvent?.type === 'damage') {
            const target = this.currentBattleEvent.target;
            
            // Move displayHp towards currentHp over the remaining time
            if (this.battleAnimTimer > 0) {
              const diff = target.displayHp - target.currentHp;
              // Smooth decrease relative to remaining time
              const step = diff * (dt / this.battleAnimTimer); 
              target.displayHp -= step;
              this.battleAnimTimer -= dt;
              
              if (this.battleAnimTimer <= 0) {
                target.displayHp = target.currentHp;
                this.advanceBattleSequence();
              }
            } else {
              target.displayHp = target.currentHp;
              this.advanceBattleSequence();
            }
          } else if (this.currentBattleEvent?.type === 'attack_anim') {
            if (this.battleAnimTimer > 0) {
              this.battleAnimTimer -= dt;
              if (this.battleAnimTimer <= 0) {
                this.advanceBattleSequence();
              }
            } else {
              this.advanceBattleSequence();
            }
          }
        }
        break;
      case GameState.PartyMenu:
        if (this.partyMenuFlashTimer > 0) {
          this.partyMenuFlashTimer -= dt;
          if (this.partyMenuFlashTimer <= 0) {
            this.partyMenuFlashTimer = 0;
            this.partyMenuFlashSlot = -1;
          }
        }
        break;
      case GameState.Respawn:
        // Handled via keyboard input
        break;
    }
  }

  private renderWrappedText(text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
    const lines = [];
    const textLines = text.split('\n');
    
    for (const textLine of textLines) {
      const words = textLine.split(' ');
      let line = '';
      
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        const metrics = this.ctx.measureText(testLine);
        const testWidth = metrics.width;
        
        if (testWidth > maxWidth && i > 0) {
          lines.push(line);
          line = words[i] + ' ';
        } else {
          line = testLine;
        }
      }
      lines.push(line);
    }

    lines.forEach((l, index) => {
      this.ctx.fillText(l, x, y + (index * lineHeight));
    });
  }

  private render() {
    this.scaleFactor = Math.min(this.canvas.width / this.logicalWidth, this.canvas.height / this.logicalHeight);
    
    this.ctx.save();
    this.ctx.scale(this.scaleFactor, this.scaleFactor);
    // Center the drawing area if the aspect ratio doesn't perfectly match
    const offsetX = (this.canvas.width - this.logicalWidth * this.scaleFactor) / 2 / this.scaleFactor;
    const offsetY = (this.canvas.height - this.logicalHeight * this.scaleFactor) / 2 / this.scaleFactor;
    this.ctx.translate(offsetX, offsetY);

    // Disable image smoothing for crisp pixel art style
    this.ctx.imageSmoothingEnabled = false;

    // Clear the screen for the next frame
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(-offsetX, -offsetY, this.canvas.width / this.scaleFactor, this.canvas.height / this.scaleFactor);

    // Draw the actual logical game area background
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    switch (this.state) {
      case GameState.MainMenu:
        this.renderMainMenu();
        break;
      case GameState.ProfessorIntro:
        this.renderProfessorIntro();
        break;
      case GameState.Overworld:
      case GameState.PauseMenu:
        this.renderOverworld();
        if (this.state === GameState.PauseMenu) {
          this.renderPauseMenu();
        }
        break;
      case GameState.Battle:
        this.renderBattle();
        if (this.battleState === BattleState.PartySelection || this.battleState === BattleState.ItemPartySelection) {
          this.renderPartyMenu(this.battleCursorIndex);
        } else if (this.battleState === BattleState.BagMenu) {
          this.renderBattleBagMenu();
        }
        break;
      case GameState.PartyMenu:
        this.renderPartyMenu();
        break;
      case GameState.PartySummary:
        this.renderPartySummary();
        break;
      case GameState.BagMenu:
        this.renderBagMenu();
        break;
      case GameState.TrainerCard:
        this.renderTrainerCard();
        break;
      case GameState.OptionsMenu:
        this.renderOptionsMenu();
        break;
      case GameState.PCBox:
        this.renderPCBox();
        break;
      case GameState.ChainLink:
        this.renderChainLink();
        break;
      case GameState.PackCamp:
        this.renderPackCamp();
        break;
      case GameState.ShopMenu:
        this.renderShopMenu();
        break;
      case GameState.Respawn:
        this.renderRespawn();
        break;
    }
    
    this.ctx.restore();
  }

  
  private renderPCBox() {
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(0, 0, this.logicalWidth, 25);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 12px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('WOLFIE PC STORAGE', this.logicalWidth / 2, 17);

    if (this.pcBoxState === 'menu') {
      const options = ['Withdraw Wolfie', 'Deposit Wolfie', 'Cancel'];
      this.ctx.fillStyle = '#334155';
      this.ctx.textAlign = 'left';
      options.forEach((opt, idx) => {
        if (this.pcBoxCursor === idx) {
           this.ctx.fillText('> ' + opt, 40, 60 + idx * 25);
        } else {
           this.ctx.fillText('  ' + opt, 40, 60 + idx * 25);
        }
      });
      this.ctx.fillText('Select an option.', 20, 140);
    } else if (this.pcBoxState === 'box') {
      this.ctx.fillStyle = '#334155';
      this.ctx.textAlign = 'left';
      this.ctx.fillText('PC BOX (Press Action to Withdraw)', 20, 40);
      if (this.globalData.player.pcBox.length === 0) {
         this.ctx.fillText('The box is empty.', 20, 60);
      } else {
         for (let i = 0; i < 5; i++) {
            const idx = this.pcBoxScroll + i;
            if (idx < this.globalData.player.pcBox.length) {
               const w = this.globalData.player.pcBox[idx];
               const prefix = this.pcBoxCursor === idx ? '> ' : '  ';
               this.ctx.fillText(prefix + 'Lv' + w.level + ' ' + w.name, 20, 60 + i * 20);
            }
         }
      }
    } else if (this.pcBoxState === 'party') {
      this.ctx.fillStyle = '#334155';
      this.ctx.textAlign = 'left';
      this.ctx.fillText('PARTY (Press Action to Deposit)', 20, 40);
      for (let i = 0; i < this.globalData.player.playerParty.length; i++) {
         const w = this.globalData.player.playerParty[i];
         const prefix = this.pcBoxCursor === i ? '> ' : '  ';
         this.ctx.fillText(prefix + 'Lv' + w.level + ' ' + w.name, 20, 60 + i * 16);
      }
    }
  }

  private renderChainLink() {
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(0, 0, this.logicalWidth, 20);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 10px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('CHAIN LINK', this.logicalWidth / 2, 13);

    const list = this.getChainLinkFilteredSpecies();
    const totalSpecies = Object.keys(WOLFIE_DATABASE).length;

    if (this.chainLinkView === 'list') {
      this.ctx.font = '7px monospace';
      this.ctx.textAlign = 'left';
      this.ctx.fillStyle = '#334155';
      const filterLabel = this.chainLinkTypeFilter === null ? 'All Types' : this.chainLinkTypeFilter;
      this.ctx.fillText(`Filter: ${filterLabel}   Caught ${this.globalData.dex.caught.length}/${totalSpecies}`, 6, 30);

      const rowsVisible = 9;
      this.ctx.font = '8px monospace';
      for (let i = 0; i < rowsVisible; i++) {
        const idx = this.chainLinkScroll + i;
        if (idx >= list.length) break;
        const sp = list[idx];
        const seen = this.globalData.dex.seen.includes(sp.id);
        const caught = this.globalData.dex.caught.includes(sp.id);
        const isCursor = this.chainLinkCursor === idx;
        const prefix = isCursor ? '>' : ' ';
        const mark = caught ? '\u2726' : seen ? '\u25CB' : ' ';
        const label = seen ? `${sp.id} ${sp.name}` : `${sp.id} ???`;
        this.ctx.fillStyle = isCursor ? '#0f172a' : '#334155';
        this.ctx.fillText(`${prefix}${mark} ${label}`, 6, 42 + i * 12);
      }
      this.ctx.fillStyle = '#64748b';
      this.ctx.font = '7px monospace';
      this.ctx.fillText('\u2190\u2192 filter type   Enter: details   B: back', 6, this.logicalHeight - 5);
    } else {
      const sp = this.chainLinkDetailId ? WOLFIE_DATABASE[this.chainLinkDetailId] : null;
      if (sp) {
        const caught = this.globalData.dex.caught.includes(sp.id);
        this.ctx.textAlign = 'left';
        this.ctx.fillStyle = '#0f172a';
        this.ctx.font = 'bold 10px monospace';
        this.ctx.fillText(`${sp.id}  ${sp.name}`, 6, 34);
        this.ctx.font = '8px monospace';
        this.ctx.fillText(`Type: ${sp.type}    Status: ${caught ? 'Bonded' : 'Sighted only'}`, 6, 48);
        this.ctx.fillText(`HP ${sp.baseStats.hp}  ATK ${sp.baseStats.attack}  DEF ${sp.baseStats.defense}  SPD ${sp.baseStats.speed}`, 6, 60);

        if (sp.evolvesTo) {
          const next = WOLFIE_DATABASE[sp.evolvesTo.speciesId];
          const lvlTxt = sp.evolvesTo.level ? ` at Lv${sp.evolvesTo.level}` : '';
          this.ctx.fillText(`Ascends into ${next?.name || '???'}${lvlTxt}`, 6, 72);
        } else {
          this.ctx.fillText(`Does not undergo Chain Ascension.`, 6, 72);
        }

        const lore = sp.lore || 'No further Chain Link data has been recorded for this Soul Wolf yet.';
        this.ctx.font = '7px monospace';
        this.renderWrappedText(lore, 6, 88, this.logicalWidth - 12, 9);

        this.ctx.fillStyle = '#64748b';
        this.ctx.fillText('Enter/B: back to list', 6, this.logicalHeight - 5);
      }
    }
  }

  private renderPackCamp() {
    this.ctx.fillStyle = '#fef3c7';
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(0, 0, this.logicalWidth, 20);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 10px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('PACK CAMP', this.logicalWidth / 2, 13);

    const party = this.globalData.player.playerParty;

    if (this.packCampView === 'select') {
      this.ctx.font = '8px monospace';
      this.ctx.textAlign = 'left';
      this.ctx.fillStyle = '#334155';
      this.ctx.fillText('Who would you like to spend time with?', 6, 32);
      party.forEach((w, idx) => {
        const isCursor = this.packCampCursor === idx;
        this.ctx.fillStyle = isCursor ? '#0f172a' : '#334155';
        this.ctx.fillText(`${isCursor ? '>' : ' '} Lv${w.level} ${w.name}  (Bond ${w.bond}/5)`, 6, 48 + idx * 14);
      });
      this.ctx.fillStyle = '#64748b';
      this.ctx.font = '7px monospace';
      this.ctx.fillText('Enter: choose   B: back', 6, this.logicalHeight - 5);
    } else if (this.packCampView === 'actions') {
      const wolfie = party[this.packCampCursor];
      if (wolfie) {
        this.ctx.font = '8px monospace';
        this.ctx.textAlign = 'left';
        this.ctx.fillStyle = '#334155';
        this.ctx.fillText(`${wolfie.name}  -  Bond Level ${wolfie.bond}/5 (${wolfie.bondXP} pts)`, 6, 32);
        const actions = ['Feed', 'Play', 'Groom', 'Talk'];
        actions.forEach((a, idx) => {
          const isCursor = this.packCampActionCursor === idx;
          this.ctx.fillStyle = isCursor ? '#0f172a' : '#334155';
          this.ctx.fillText(`${isCursor ? '>' : ' '} ${a}`, 6, 50 + idx * 14);
        });
        this.ctx.fillStyle = '#64748b';
        this.ctx.font = '7px monospace';
        const bonus = this.bondXpMultiplier(wolfie.bond);
        const critBonus = this.bondCritBonus(wolfie.bond);
        this.ctx.fillText(`XP bonus: +${Math.round((bonus - 1) * 100)}%   Crit bonus: +${Math.round(critBonus * 2400) / 100}%`, 6, this.logicalHeight - 14);
        this.ctx.fillText('Enter: do it   B: back', 6, this.logicalHeight - 5);
      }
    } else if (this.packCampView === 'message') {
      this.ctx.font = '8px monospace';
      this.ctx.textAlign = 'left';
      this.ctx.fillStyle = '#0f172a';
      this.renderWrappedText(this.packCampMessage, 6, 36, this.logicalWidth - 12, 11);
      this.ctx.fillStyle = '#64748b';
      this.ctx.font = '7px monospace';
      this.ctx.fillText('Enter: continue', 6, this.logicalHeight - 5);
    }
  }

  private renderShopMenu() {
    this.ctx.fillStyle = '#f0fdf4';
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
    this.ctx.fillStyle = '#166534';
    this.ctx.fillRect(0, 0, this.logicalWidth, 20);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 10px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('CHAIN MART', this.logicalWidth / 2, 13);

    if (this.shopMode === 'browse') {
      this.ctx.font = '7px monospace';
      this.ctx.textAlign = 'left';
      this.ctx.fillStyle = '#166534';
      this.ctx.fillText(`Your Gems: \u00A5${this.globalData.money}`, 6, 30);

      const rowsVisible = 6;
      this.ctx.font = '8px monospace';
      for (let i = 0; i < rowsVisible; i++) {
        const idx = this.shopScroll + i;
        if (idx >= this.shopCatalog.length) break;
        const entry = this.shopCatalog[idx];
        const itemDef = ITEM_DATABASE[entry.id];
        const isCursor = this.shopCursor === idx;
        this.ctx.fillStyle = isCursor ? '#0f172a' : '#334155';
        const label = `${isCursor ? '>' : ' '} ${itemDef?.name || entry.id}`;
        this.ctx.fillText(label, 6, 42 + i * 14);
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`\u00A5${entry.price}`, this.logicalWidth - 6, 42 + i * 14);
        this.ctx.textAlign = 'left';
      }
      this.ctx.fillStyle = '#64748b';
      this.ctx.font = '7px monospace';
      this.ctx.fillText('Enter: buy one   B: leave', 6, this.logicalHeight - 5);
    } else {
      this.ctx.font = '8px monospace';
      this.ctx.textAlign = 'left';
      this.ctx.fillStyle = '#0f172a';
      this.renderWrappedText(this.shopMessage, 6, 40, this.logicalWidth - 12, 11);
      this.ctx.fillStyle = '#64748b';
      this.ctx.font = '7px monospace';
      this.ctx.fillText('Enter: continue', 6, this.logicalHeight - 5);
    }
  }

  private renderTrainerCard() {
    this.ctx.fillStyle = '#f8fafc'; // slate-50
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    // Header
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(0, 0, this.logicalWidth, 25);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 12px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('SEEKER CARD', this.logicalWidth / 2, 17);

    // ID Card Box
    this.ctx.fillStyle = '#cbd5e1'; // slate-300
    this.ctx.fillRect(20, 40, this.logicalWidth - 40, 100);
    this.ctx.strokeStyle = '#334155';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(20, 40, this.logicalWidth - 40, 100);

    // Profile Pic Placeholder
    this.ctx.fillStyle = '#ef4444'; // red-500
    this.ctx.fillRect(this.logicalWidth - 70, 50, 40, 40);

    this.ctx.fillStyle = '#000000';
    this.ctx.textAlign = 'left';
    this.ctx.font = '10px monospace';
    this.ctx.fillText(`Name:  ${this.globalData.player.name || 'Player'}`, 30, 60);
    this.ctx.fillText(`Gems: ¥${this.globalData.money}`, 30, 80);
    this.ctx.fillText(`Chain Link: ${this.globalData.dex.caught.length}/${Object.keys(WOLFIE_DATABASE).length} (seen ${this.globalData.dex.seen.length})`, 30, 100);
    this.ctx.fillText(`Badges:  ${this.countBadges()}/8`, 30, 120);
  }

  private countBadges(): number {
    const badgeFlags = ['workBadge', 'stakeBadge', 'cipherBadge', 'flowBadge', 'dataBadge', 'voidBadge', 'faithBadge', 'nexusBadge'];
    return badgeFlags.filter(f => this.globalData.storyFlags[f]).length;
  }

  private renderOptionsMenu() {
    this.ctx.fillStyle = '#1e293b'; // slate-800
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    // Header
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(0, 0, this.logicalWidth, 25);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 12px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('OPTIONS', this.logicalWidth / 2, 17);

    // Options text
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.textAlign = 'left';
    this.ctx.font = '10px monospace';
    this.ctx.fillText('Text Speed: Fast', 40, 60);
    this.ctx.fillText('Battle Animations: On', 40, 90);
    this.ctx.fillText('Battle Style: Shift', 40, 120);
    
    // Fake option selected
    this.ctx.fillText('▶', 20, 60);
    
    this.ctx.font = '8px monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Options are locked for this version.', this.logicalWidth / 2, this.logicalHeight - 15);
  }

  private renderRespawn() {
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = '12px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('You whited out!', this.logicalWidth / 2, this.logicalHeight / 2 - 10);
    
    this.ctx.font = '8px monospace';
    this.ctx.fillText('Press SPACE to respawn', this.logicalWidth / 2, this.logicalHeight / 2 + 20);
  }

  private renderPartyMenu(cursorIndex?: number) {
    const activeCursor = cursorIndex !== undefined ? cursorIndex : this.partyMenuCursorIndex;
    
    this.ctx.fillStyle = '#1e293b'; // slate-800
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = 'bold 16px monospace';
    this.ctx.textAlign = 'center';
    
    if (this.activeItemUse) {
      this.ctx.fillText('Use on who?', this.logicalWidth / 2, 20);
    } else {
      this.ctx.fillText('PARTY', this.logicalWidth / 2, 20);
    }

    const party = this.globalData.player.playerParty;
    const startY = 30;
    const slotHeight = 38;
    const slotWidth = (this.logicalWidth - 30) / 2;

    for (let i = 0; i < 6; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      
      const slotX = 10 + col * (slotWidth + 10);
      const slotY = startY + row * (slotHeight + 5);
      
      this.ctx.fillStyle = '#334155'; // slate-700
      this.ctx.fillRect(slotX, slotY, slotWidth, slotHeight);
      
      // Highlight if cursor is on this slot
      if (activeCursor === i) {
        this.ctx.strokeStyle = '#facc15'; // yellow-400
        this.ctx.lineWidth = 2;
      } else {
        this.ctx.strokeStyle = '#475569'; // slate-600
        this.ctx.lineWidth = 1;
      }
      this.ctx.strokeRect(slotX, slotY, slotWidth, slotHeight);
      
      // Healing flash effect
      if (this.partyMenuFlashSlot === i && this.partyMenuFlashTimer > 0) {
        const flashAlpha = Math.min(1, this.partyMenuFlashTimer / 0.3);
        this.ctx.fillStyle = `rgba(34, 197, 94, ${flashAlpha * 0.5})`; // green-500 with alpha
        this.ctx.fillRect(slotX, slotY, slotWidth, slotHeight);
      }

      if (i < party.length) {
        const wolfie = party[i];
        
        // Sprite placeholder
        this.ctx.fillStyle = '#3b82f6'; // blue-500
        this.ctx.fillRect(slotX + 5, slotY + 5, 20, 20);

        // Text
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '8px monospace';
        this.ctx.textAlign = 'left';
        
        // Truncate name if it's too long
        let shortName = wolfie.name;
        if (shortName.length > 9) shortName = shortName.substring(0, 8) + '.';
        this.ctx.fillText(shortName, slotX + 30, slotY + 13);
        
        this.ctx.fillStyle = '#94a3b8'; // slate-400
        this.ctx.fillText(`Lv${wolfie.level}`, slotX + 30, slotY + 23);

        // HP
        this.ctx.textAlign = 'right';
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillText(`${Math.ceil(wolfie.currentHp)}/${wolfie.baseHp}`, slotX + slotWidth - 5, slotY + 23);
        
        // HP Bar
        const barWidth = 35;
        const barHeight = 4;
        const barX = slotX + slotWidth - 40;
        const barY = slotY + 28;
        
        this.ctx.fillStyle = '#94a3b8'; // bg
        this.ctx.fillRect(barX, barY, barWidth, barHeight);
        
        const hpPercent = Math.max(0, wolfie.currentHp / wolfie.baseHp);
        this.ctx.fillStyle = hpPercent > 0.5 ? '#22c55e' : hpPercent > 0.2 ? '#eab308' : '#ef4444';
        this.ctx.fillRect(barX, barY, barWidth * hpPercent, barHeight);
      } else {
        this.ctx.fillStyle = '#64748b'; // slate-500
        this.ctx.font = '10px monospace';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Empty', slotX + slotWidth / 2, slotY + 22);
      }
    }
  }

  private renderPartySummary() {
    this.ctx.fillStyle = '#1e293b'; // slate-800
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    const party = this.globalData.player.playerParty;
    const wolfie = party[this.partyMenuCursorIndex];
    if (!wolfie) return;

    // Header
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(0, 0, this.logicalWidth, 25);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 12px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('WOLFIE SUMMARY', this.logicalWidth / 2, 17);

    // Wolfie Sprite Box
    this.ctx.fillStyle = '#475569';
    this.ctx.fillRect(10, 35, 60, 60);
    this.ctx.drawImage(getGraphic('wolfie_f_' + wolfie.elementalType, (ctx, w, h) => drawWolfieSpriteFront(ctx, w, h, wolfie.elementalType), 40, 40), 20, 45);

    // Basic Info
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.textAlign = 'left';
    this.ctx.font = '10px monospace';
    this.ctx.fillText(wolfie.name, 80, 45);
    this.ctx.fillText(`Lv${wolfie.level}`, 80, 60);
    this.ctx.fillText(`Type: ${wolfie.elementalType}`, 80, 75);
    
    let statusStr = 'OK';
    if (wolfie.status) statusStr = wolfie.status;
    this.ctx.fillText(`Status: ${statusStr}`, 80, 90);
    this.ctx.font = '7px monospace';
    this.ctx.fillText(`${wolfie.nature} nature \u00B7 ${wolfie.ability}`, 80, 100);
    this.ctx.font = '10px monospace';

    // Stats Box
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(10, 105, 110, 50);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = '8px monospace';
    this.ctx.fillText(`CI:  ${Math.ceil(wolfie.currentHp)}/${wolfie.baseHp}`, 15, 115);
    this.ctx.fillText(`AP: ${wolfie.baseAttack}`, 15, 125);
    this.ctx.fillText(`DS: ${wolfie.baseDefense}`, 15, 135);
    this.ctx.fillText(`SP: ${wolfie.baseSpeed}`, 15, 145);

    // XP Info
    const currentLevelXP = Math.pow(wolfie.level - 1, 3);
    const nextLevelXP = wolfie.nextLevelXP;
    const xpRange = nextLevelXP - currentLevelXP;
    const xpProgress = Math.max(0, wolfie.currentXP - currentLevelXP);
    
    this.ctx.textAlign = 'right';
    this.ctx.fillText(`XP: ${Math.floor(wolfie.currentXP)}`, 115, 115);
    this.ctx.fillText(`Next: ${Math.floor(nextLevelXP - wolfie.currentXP)}`, 115, 125);
    
    // XP Bar
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillRect(15, 150, 100, 2);
    this.ctx.fillStyle = '#3b82f6';
    const xpPercent = xpRange > 0 ? xpProgress / xpRange : 1;
    this.ctx.fillRect(15, 150, 100 * xpPercent, 2);

    // Moves Box
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(130, 35, 100, 120);
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.textAlign = 'center';
    this.ctx.font = '10px monospace';
    this.ctx.fillText('MOVES', 180, 45);
    
    this.ctx.textAlign = 'left';
    this.ctx.font = '8px monospace';
    for (let i = 0; i < 4; i++) {
      const moveEntry = wolfie.learnedMoves[i];
      const moveY = 60 + i * 25;
      if (moveEntry) {
        if (moveEntry.move.isUltimate) {
          this.ctx.fillStyle = '#eab308';
        } else {
          this.ctx.fillStyle = '#f8fafc';
        }
        this.ctx.fillText(moveEntry.move.name, 135, moveY);
        this.ctx.fillStyle = '#94a3b8';
        this.ctx.fillText(`GP: ${moveEntry.currentPP}/${moveEntry.move.maxPP}`, 135, moveY + 10);
      } else {
        this.ctx.fillStyle = '#64748b';
        this.ctx.fillText('- Empty -', 135, moveY);
      }
    }
  }


  private renderProfessorIntro() {
    this.ctx.fillStyle = '#f0f0f0';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Professor
    drawProfSprite(this.ctx, 32, 48, 'DOWN');

    if (this.introStep >= 2) {
      // Draw Wolfie next to him
      this.ctx.drawImage(getGraphic('wolfie_f_water', (ctx, w, h) => drawWolfieSpriteFront(ctx, w, h, 'water'), 32, 32), this.canvas.width / 2 + 20, 60);
    }

    if (this.introStep === 4) {
      // Gender selection UI
      this.ctx.fillStyle = '#fff';
      this.ctx.fillRect(this.canvas.width / 2 - 40, 60, 80, 50);
      this.ctx.strokeRect(this.canvas.width / 2 - 40, 60, 80, 50);
      
      this.ctx.fillStyle = '#000';
      this.ctx.font = '10px "Press Start 2P", monospace';
      this.ctx.fillText("Male", this.canvas.width / 2 - 20, 75);
      this.ctx.fillText("Female", this.canvas.width / 2 - 20, 95);
      
      this.ctx.fillText(">", this.canvas.width / 2 - 35, this.introSelectedGender === 'male' ? 75 : 95);
    } else if (this.introStep === 5) {
      // Name input UI
      this.ctx.fillStyle = '#fff';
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
          const ky = 52 + y * 16;
          
          if (x === this.introNameCursorX && y === this.introNameCursorY) {
            this.ctx.fillStyle = '#ccc';
            this.ctx.fillRect(kx - 5, ky - 12, 18, 16);
          }
          
          this.ctx.fillStyle = '#000';
          if (key === 'DEL' || key === 'OK') {
             this.ctx.font = '6px "Press Start 2P", monospace';
             this.ctx.fillText(key, kx - 2, ky);
          } else {
             this.ctx.font = '10px "Press Start 2P", monospace';
             this.ctx.fillText(key, kx, ky);
          }
        }
      }
    }

    // Text box
    this.ctx.fillStyle = '#fff';
    this.ctx.fillRect(10, this.canvas.height - 50, this.canvas.width - 20, 40);
    this.ctx.strokeStyle = '#000';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(10, this.canvas.height - 50, this.canvas.width - 20, 40);

    this.ctx.fillStyle = '#000';
    this.ctx.font = '10px "Press Start 2P", monospace';
    
    // Typewriter effect
    if (this.introMessageLength < this.introMessage.length) {
      this.introMessageLength += 0.5;
    }
    
    const displayMsg = this.introMessage.substring(0, Math.floor(this.introMessageLength));
    const lines = displayMsg.split('\n');
    for (let i = 0; i < lines.length; i++) {
      this.ctx.fillText(lines[i], 20, this.canvas.height - 35 + (i * 15));
    }
    
    // Blinking arrow if text fully displayed
    if (this.introMessageLength >= this.introMessage.length && this.introStep !== 4 && this.introStep !== 5) {
      if (Math.floor(Date.now() / 500) % 2 === 0) {
        this.ctx.fillText("v", this.canvas.width - 25, this.canvas.height - 15);
      }
    }
  }

  private renderMainMenu() {
    // Rolling Background / Parallax
    const bgOffset = (this.titleTime * 20) % 32;
    for (let x = -32; x < this.logicalWidth + 32; x += 32) {
      for (let y = -32; y < this.logicalHeight + 32; y += 32) {
        this.ctx.fillStyle = ((x + y) / 32) % 2 === 0 ? '#3b82f6' : '#2563eb'; // blue-500 : blue-600
        this.ctx.fillRect(x - bgOffset, y + bgOffset, 32, 32);
      }
    }

    // Title Logo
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
    this.ctx.fillText('16-BIT CLASSIC', this.logicalWidth / 2, titleY + 58);

    if (this.mainMenuState === 'Title') {
      // Blinking Text
      if (Math.floor(this.titleTime * 2) % 2 === 0) {
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '12px monospace';
        this.ctx.fillText('Press ENTER to Start', this.logicalWidth / 2, 120);
      }
    } else if (this.mainMenuState === 'Menu') {
      // Menu Window
      const menuWidth = 120;
      const menuHeight = 70;
      const menuX = this.logicalWidth / 2 - menuWidth / 2;
      const menuY = this.logicalHeight / 2 + this.menuSlideY;

      this.ctx.fillStyle = '#f8fafc';
      this.ctx.fillRect(menuX, menuY, menuWidth, menuHeight);
      this.ctx.strokeStyle = '#334155';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(menuX, menuY, menuWidth, menuHeight);

      this.ctx.fillStyle = '#000000';
      this.ctx.font = '10px monospace';
      this.ctx.textAlign = 'left';
      
      const textX = menuX + 25;
      this.ctx.fillText('New Game', textX, menuY + 20);
      
      this.ctx.fillStyle = '#94a3b8'; // slate-400 (Disabled)
      this.ctx.fillText('Continue', textX, menuY + 40);
      
      this.ctx.fillStyle = '#000000';
      this.ctx.fillText('Options', textX, menuY + 60);

      // Cursor
      const cursorY = menuY + 17 + this.mainMenuCursorIndex * 20;
      this.ctx.fillText('▶', menuX + 10, cursorY);
    }
  }

  private renderPauseMenu() {
    const menuWidth = 95;
    const menuHeight = 175;
    const menuX = this.logicalWidth - menuWidth - 5;
    const menuY = 5;

    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(menuX, menuY, menuWidth, menuHeight);
    this.ctx.strokeStyle = '#334155';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(menuX, menuY, menuWidth, menuHeight);

    this.ctx.fillStyle = '#000000';
    this.ctx.font = '10px monospace';
    this.ctx.textAlign = 'left';
    
    const options = ['Wolfies', 'Bag', 'Chain Link', 'Pack Camp', this.globalData.player.name || 'Player', 'Save', 'Option', 'Exit'];
    const textX = menuX + 20;
    
    options.forEach((opt, idx) => {
      this.ctx.fillText(opt, textX, menuY + 20 + idx * 20);
    });

    // Cursor
    const cursorY = menuY + 17 + this.pauseMenuCursorIndex * 20;
    this.ctx.fillText('▶', menuX + 8, cursorY);
  }

  private renderBattleBagMenu() {
    const menuWidth = 140;
    const menuHeight = 160;
    const menuX = this.logicalWidth - menuWidth - 10;
    const menuY = 10;

    // Background
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(menuX, menuY, menuWidth, menuHeight);
    this.ctx.strokeStyle = '#334155';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(menuX, menuY, menuWidth, menuHeight);

    // Title
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(menuX, menuY, menuWidth, 25);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 12px monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('Medicine', menuX + menuWidth / 2, menuY + 16);

    // List
    this.ctx.fillStyle = '#000000';
    this.ctx.font = '10px monospace';
    this.ctx.textAlign = 'left';
    
    const itemsList = this.globalData.inventory.medicine;
    
    if (itemsList.length === 0) {
      this.ctx.fillText('Bag is empty.', menuX + 15, menuY + 45);
    } else {
      itemsList.forEach((itemEntry, idx) => {
        const itemY = menuY + 45 + idx * 20;
        const itemDef = ITEM_DATABASE[itemEntry.id];
        const name = itemDef ? itemDef.name : itemEntry.id;
        
        this.ctx.fillText(name, menuX + 25, itemY);
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`x${itemEntry.quantity}`, menuX + menuWidth - 10, itemY);
        this.ctx.textAlign = 'left';
        
        if (idx === this.bagItemIndex) {
          this.ctx.fillText('▶', menuX + 10, itemY - 2);
        }
      });
    }
  }

  private renderBagMenu() {
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
    
    // Header
    this.ctx.fillStyle = '#334155';
    this.ctx.fillRect(0, 0, this.logicalWidth, 30);
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = '12px monospace';
    this.ctx.textAlign = 'left';
    
    const categories = ['Items', 'Medicine', 'Key Items'];
    const tabWidth = this.logicalWidth / 3;
    
    categories.forEach((cat, idx) => {
      const textX = idx * tabWidth + 10;
      if (idx === this.bagCategoryIndex) {
        this.ctx.fillStyle = '#eab308'; // highlight active tab
      } else {
        this.ctx.fillStyle = '#94a3b8';
      }
      this.ctx.fillText(cat, textX, 20);
    });

    // Item List
    this.ctx.fillStyle = '#000000';
    this.ctx.font = '10px monospace';
    
    const internalCategories = ['items', 'medicine', 'keyItems'] as const;
    const currentCategory = internalCategories[this.bagCategoryIndex];
    const itemsList = this.globalData.inventory[currentCategory];
    
    if (itemsList.length === 0) {
      this.ctx.fillText('Bag is empty.', 15, 60);
    } else {
      itemsList.forEach((itemEntry, idx) => {
        const itemY = 60 + idx * 25;
        const itemDef = ITEM_DATABASE[itemEntry.id];
        const name = itemDef ? itemDef.name : itemEntry.id;
        
        this.ctx.fillText(name, 30, itemY);
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`x${itemEntry.quantity}`, this.logicalWidth - 20, itemY);
        this.ctx.textAlign = 'left';
        
        if (idx === this.bagItemIndex) {
          this.ctx.fillText('▶', 15, itemY - 2);
          
          // Draw description box at the bottom
          this.ctx.fillStyle = '#e2e8f0';
          this.ctx.fillRect(0, this.logicalHeight - 40, this.logicalWidth, 40);
          this.ctx.fillStyle = '#334155';
          this.ctx.fillRect(0, this.logicalHeight - 40, this.logicalWidth, 2);
          
          this.ctx.fillStyle = '#000000';
          this.ctx.font = '9px monospace';
          
          // Simple text wrapping for description
          const desc = itemDef ? itemDef.description : 'Unknown item.';
          this.renderWrappedText(desc, 10, this.logicalHeight - 26, this.logicalWidth - 20, 12);
          
          this.ctx.font = '10px monospace';
        }
      });
    }
  }

  private renderOverworld() {
    // Clear background to black
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    const currentMap = MAPS[this.currentMapName] || MAPS['houseInterior'];

    // Calculate camera position centered on player
    let cameraX = this.globalData.player.x - this.logicalWidth / 2;
    let cameraY = this.globalData.player.y - this.logicalHeight / 2;

    if (this.isCutsceneActive) {
      cameraX = this.cutsceneCameraX;
      cameraY = this.cutsceneCameraY;
    }

    // Clamp camera to map boundaries
    const maxCameraX = Math.max(0, currentMap[0].length * TILE_SIZE - this.logicalWidth);
    const maxCameraY = Math.max(0, currentMap.length * TILE_SIZE - this.logicalHeight);
    
    if (!this.isCutsceneActive) {
      cameraX = Math.max(0, Math.min(cameraX, maxCameraX));
      cameraY = Math.max(0, Math.min(cameraY, maxCameraY));
    } else {
      // Might want to clamp cutscene camera too, or assume it's pre-clamped if desired.
      cameraX = Math.max(0, Math.min(cameraX, maxCameraX));
      cameraY = Math.max(0, Math.min(cameraY, maxCameraY));
    }

    this.renderMap(cameraX, cameraY, currentMap);

    // Draw Player sprite
    const playerScreenX = Math.floor(this.globalData.player.x - cameraX - 8);
    const playerScreenY = Math.floor(this.globalData.player.y - cameraY - 8);
    this.ctx.drawImage(getGraphic('player_' + this.globalData.player.direction, (ctx, w, h) => drawPlayerSprite(ctx, w, h, this.globalData.player.direction), TILE_SIZE, TILE_SIZE), playerScreenX, playerScreenY);

    // Overlay Instructions
    this.ctx.fillStyle = '#000000';
    this.ctx.font = '8px monospace';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('WASD/Arrows to move', 5, 10);
    this.ctx.fillText('Press B for Battle', 5, 20);
    this.ctx.fillText('Press M for Menu', 5, 30);

    // Render flash effect if transitioning to battle
    if (this.encounterFlashTimer > 0) {
      const flashProgress = 1.0 - this.encounterFlashTimer; // 0.0 to 1.0
      
      // Initial flashing
      if (flashProgress < 0.5) {
        const isFlash = Math.floor(this.encounterFlashTimer * 20) % 2 === 0;
        this.ctx.fillStyle = isFlash ? '#FFFFFF' : '#000000';
        this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
      } else {
        // Black rects closing in
        this.ctx.fillStyle = '#000000';
        const closeProgress = (flashProgress - 0.5) * 2; // 0.0 to 1.0
        const rectHeight = (this.logicalHeight / 2) * closeProgress;
        this.ctx.fillRect(0, 0, this.logicalWidth, rectHeight);
        this.ctx.fillRect(0, this.logicalHeight - rectHeight, this.logicalWidth, rectHeight);
      }
    }
    
    if (this.isCutsceneActive && this.cutscenePhase === 'dialogue') {
      this.ctx.fillStyle = '#f8fafc';
      this.ctx.fillRect(10, this.logicalHeight - 50, this.logicalWidth - 20, 40);
      this.ctx.strokeStyle = '#334155';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(10, this.logicalHeight - 50, this.logicalWidth - 20, 40);

      this.ctx.fillStyle = '#0f172a';
      this.ctx.font = '10px monospace';
      this.ctx.textAlign = 'left';
      
      const displayedText = this.cutsceneText.substring(0, this.cutsceneTextDisplayedLength);
      const lines = displayedText.split('\n');
      lines.forEach((line, index) => {
        this.ctx.fillText(line, 15, this.logicalHeight - 35 + (index * 12));
      });
    } else if (this.overworldMessage) {
      this.ctx.fillStyle = '#f8fafc';
      this.ctx.fillRect(10, this.logicalHeight - 50, this.logicalWidth - 20, 40);
      this.ctx.strokeStyle = '#334155';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(10, this.logicalHeight - 50, this.logicalWidth - 20, 40);

      this.ctx.fillStyle = '#0f172a';
      this.ctx.font = '10px monospace';
      this.ctx.textAlign = 'left';
      
      const displayedText = this.overworldMessage.substring(0, this.overworldMessageDisplayedLength);
      this.renderWrappedText(displayedText, 15, this.logicalHeight - 35, this.logicalWidth - 30, 12);

      // Render choices if applicable
      if (this.activeDialogue && this.currentDialogueNodeId && this.overworldMessageDisplayedLength >= this.overworldMessage.length) {
        const node = this.activeDialogue[this.currentDialogueNodeId];
        if (node.choices) {
          const choiceBoxWidth = 60;
          const choiceBoxHeight = node.choices.length * 15 + 10;
          const choiceBoxX = this.logicalWidth - choiceBoxWidth - 20;
          const choiceBoxY = this.logicalHeight - 50 - choiceBoxHeight - 5;
          
          this.ctx.fillStyle = '#f8fafc';
          this.ctx.fillRect(choiceBoxX, choiceBoxY, choiceBoxWidth, choiceBoxHeight);
          this.ctx.strokeStyle = '#334155';
          this.ctx.lineWidth = 2;
          this.ctx.strokeRect(choiceBoxX, choiceBoxY, choiceBoxWidth, choiceBoxHeight);

          this.ctx.fillStyle = '#0f172a';
          node.choices.forEach((choice, index) => {
            this.ctx.fillText(choice.text, choiceBoxX + 15, choiceBoxY + 12 + (index * 15));
            if (index === this.dialogueChoiceIndex) {
              this.ctx.fillText('▶', choiceBoxX + 5, choiceBoxY + 12 + (index * 15) - 1);
            }
          });
        }
      }
    }

    // Render fade overlay
    if (this.fadeState !== 'none') {
      let alpha = 0;
      if (this.fadeState === 'fadeOut') {
        alpha = Math.min(this.fadeTimer / 0.5, 1.0);
      } else if (this.fadeState === 'fadeIn') {
        alpha = 1.0 - Math.min(this.fadeTimer / 0.5, 1.0);
      }
      this.ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
      this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
    }

    // Render location name banner
    if (this.locationBannerTimer > 0 && this.locationBannerText) {
      const bannerAlpha = this.locationBannerTimer > 0.4 ? 1.0 : this.locationBannerTimer / 0.4;
      this.ctx.save();
      this.ctx.globalAlpha = bannerAlpha;
      this.ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      this.ctx.fillRect(0, 8, this.logicalWidth, 16);
      this.ctx.fillStyle = '#f8fafc';
      this.ctx.font = 'bold 9px monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(this.locationBannerText, this.logicalWidth / 2, 19);
      this.ctx.restore();
    }
  }

  private renderMap(cameraX: number, cameraY: number, currentMap: number[][]) {
    const startCol = Math.max(0, Math.floor(cameraX / TILE_SIZE) - 5);
    const endCol = Math.min(currentMap[0].length - 1, Math.floor((cameraX + this.logicalWidth) / TILE_SIZE) + 5);
    const startRow = Math.max(0, Math.floor(cameraY / TILE_SIZE) - 5);
    const endRow = Math.min(currentMap.length - 1, Math.floor((cameraY + this.logicalHeight) / TILE_SIZE) + 5);

    const isIndoor = ['playerBedroom', 'playerLivingRoom', 'houseInterior', 'cronosHubGym', 'shadowHideoutMap', 'rivalHouseMap', 'profLabMap', 'healingStation', 'martInterior', 'rockHubGym', 'waterHubGym', 'cipherBastionGym', 'shardSteppesGym', 'veilMarshesGym', 'governanceGroveGym', 'bridgeportSpiresGym', 'mempoolMinesMap', 'championRoomMap'].includes(this.currentMapName);

    for (let y = startRow; y <= endRow; y++) {
      if (y < 0 || y >= currentMap.length) continue;
      for (let x = startCol; x <= endCol; x++) {
        if (x < 0 || x >= currentMap[y].length) continue;

        let tile = currentMap[y][x];
        
        if (this.currentMapName === 'townMap' && this.globalData.storyFlags.wolfVillageSaved) {
          if (tile === TileType.Obstacle && y === 0 && x > 2 && x < 27 && x % 3 === 0) {
            tile = TileType.Banner;
          }
        }

        const screenX = Math.floor(x * TILE_SIZE - cameraX);
        const screenY = Math.floor(y * TILE_SIZE - cameraY);

        if (tile === TileType.Grass) {
          this.ctx.drawImage(getGraphic('grass', drawGrass, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.Path) {
          if (isIndoor) this.ctx.drawImage(getGraphic('indoorFloor', drawIndoorFloor, TILE_SIZE, TILE_SIZE), screenX, screenY);
          else this.ctx.drawImage(getGraphic('dirtPath', drawDirtPath, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.Obstacle) {
          if (isIndoor) this.ctx.drawImage(getGraphic('indoorWall', drawIndoorWall, TILE_SIZE, TILE_SIZE), screenX, screenY);
          else this.ctx.drawImage(getGraphic('treeObstacle', drawTreeObstacle, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.Water) {
          this.ctx.drawImage(getGraphic('water', drawWater, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.LedgeSouth) {
          this.ctx.drawImage(getGraphic('ledgeSouth', drawLedgeSouth, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.TallGrass) {
          this.ctx.drawImage(getGraphic('tallGrass', drawTallGrass, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.Banner) {
          this.ctx.drawImage(getGraphic('banner', drawBanner, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.StairsDown || tile === TileType.StairsUp) {
          this.ctx.fillStyle = '#111'; // Dark hole
          this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          this.ctx.fillStyle = '#555';
          for (let i=0; i<3; i++) {
             this.ctx.fillStyle = (i%2===0) ? '#666' : '#444';
             this.ctx.fillRect(screenX, screenY + i*5, TILE_SIZE, 5);
          }
        } else if (tile === TileType.Carpet) {
          this.ctx.drawImage(getGraphic('carpet', drawCarpet, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.Desk) {
          this.ctx.drawImage(getGraphic('indoorFloor', drawIndoorFloor, TILE_SIZE, TILE_SIZE), screenX, screenY);
          this.ctx.drawImage(getGraphic('desk', drawDesk, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.PC) {
          this.ctx.drawImage(getGraphic('indoorFloor', drawIndoorFloor, TILE_SIZE, TILE_SIZE), screenX, screenY);
          this.ctx.drawImage(getGraphic('desk', drawDesk, TILE_SIZE, TILE_SIZE), screenX, screenY);
          this.ctx.drawImage(getGraphic('pc', drawPC, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.Bookshelf) {
          this.ctx.drawImage(getGraphic('indoorFloor', drawIndoorFloor, TILE_SIZE, TILE_SIZE), screenX, screenY);
          this.ctx.drawImage(getGraphic('bookshelf', drawBookshelf, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.Plant) {
          this.ctx.drawImage(getGraphic('indoorFloor', drawIndoorFloor, TILE_SIZE, TILE_SIZE), screenX, screenY);
          this.ctx.drawImage(getGraphic('plant', drawPlant, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (tile === TileType.Building) {
          const isBottom = y < currentMap.length - 1 && currentMap[y+1][x] !== TileType.Building && currentMap[y+1][x] !== TileType.Door;
          if (isBottom) {
             // Wall
             this.ctx.fillStyle = '#fef3c7'; // Cream wall
             this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
             this.ctx.strokeStyle = '#d4d4d8';
             this.ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
             // Window
             if (x % 2 === 0) {
                 this.ctx.fillStyle = '#bae6fd'; // Light blue window
                 this.ctx.fillRect(screenX + 4, screenY + 4, 8, 8);
                 this.ctx.fillStyle = '#7dd3fc';
                 this.ctx.fillRect(screenX + 8, screenY + 4, 1, 8);
                 this.ctx.fillRect(screenX + 4, screenY + 8, 8, 1);
             }
          } else {
             // Roof
             this.ctx.fillStyle = '#b91c1c'; // Red roof
             this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
             this.ctx.fillStyle = '#991b1b';
             this.ctx.fillRect(screenX, screenY + TILE_SIZE - 4, TILE_SIZE, 4);
             this.ctx.strokeStyle = '#7f1d1d';
             this.ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          }
        } else if (tile === TileType.Door) {
          // Wall underneath
          this.ctx.fillStyle = '#fef3c7';
          this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          this.ctx.strokeStyle = '#d4d4d8';
          this.ctx.strokeRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
          
          // Door frame
          this.ctx.fillStyle = '#451a03'; // Dark brown door
          this.ctx.fillRect(screenX + 2, screenY + 2, TILE_SIZE - 4, TILE_SIZE - 2);
          
          // Door knob
          this.ctx.fillStyle = '#facc15'; // Gold knob
          this.ctx.beginPath();
          this.ctx.arc(screenX + 11, screenY + 9, 1.5, 0, Math.PI * 2);
          this.ctx.fill();
        } else {
          this.ctx.fillStyle = '#000';
          this.ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
        }
      }
    }

    INTERACTABLE_OBJECTS.forEach(obj => {
      if (obj.map !== this.currentMapName) return;
      if (((obj.hideIfFlag && this.globalData.storyFlags[obj.hideIfFlag.flag] === obj.hideIfFlag.value) || (obj.requireFlag && !this.globalData.storyFlags[obj.requireFlag]))) return;
      if (obj instanceof Trainer && obj.requireFlag && !this.globalData.storyFlags[obj.requireFlag]) return;
      
      if (
        obj.x >= startCol && obj.x <= endCol &&
        obj.y >= startRow && obj.y <= endRow
      ) {
        const screenX = Math.floor(obj.x * TILE_SIZE - cameraX);
        let screenY = Math.floor(obj.y * TILE_SIZE - cameraY);
        
        // Basic idle animation bobbing
        let bobOffset = 0;
        if (obj.behavior !== 'Static') {
           // Move bobbing based on their behavior timer
           const t = obj.behaviorTimer || 0;
           bobOffset = Math.sin(t * Math.PI * 2) > 0 ? 1 : 0;
        } else {
           // Static bobbing based on global time, offset by position
           bobOffset = Math.sin((performance.now() / 400) + obj.x + obj.y) > 0 ? 1 : 0;
        }
        
        screenY -= bobOffset;
        
        if (obj instanceof Trainer) {
          this.ctx.drawImage(getGraphic('trainer_' + (obj as any).direction, (ctx, w, h) => { drawNPCSprite(ctx, w, h, true, (obj as any).direction || 'DOWN'); }, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else if (obj.spriteId === 'prof') {
          this.ctx.drawImage(getGraphic('prof_' + (obj as any).direction, (ctx, w, h) => { drawProfSprite(ctx, w, h, (obj as any).direction || 'DOWN'); }, TILE_SIZE, TILE_SIZE), screenX, screenY);
        } else {
          this.ctx.drawImage(getGraphic('npc_' + (obj as any).direction, (ctx, w, h) => { drawNPCSprite(ctx, w, h, false, (obj as any).direction || 'DOWN'); }, TILE_SIZE, TILE_SIZE), screenX, screenY);
        }
        
        if (obj instanceof Trainer && obj.trainerState === 'spotted') {
          this.ctx.fillStyle = '#ffffff';
          this.ctx.font = 'bold 12px monospace';
          this.ctx.textAlign = 'center';
          this.ctx.fillText('!', Math.floor(obj.x * TILE_SIZE - cameraX + TILE_SIZE / 2), Math.floor(obj.y * TILE_SIZE - cameraY - 2));
          this.ctx.textAlign = 'left'; 
        }
      }
    });
  }

  private renderBattle() {
    // Draw Battle Background (Solid Grass Green)
    this.ctx.fillStyle = '#4ade80'; // Tailwind green-400
    this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

    // Enemy Platform (Top Right)
    this.ctx.fillStyle = '#166534'; // Tailwind green-800
    this.ctx.beginPath();
    this.ctx.ellipse(this.logicalWidth - 60, 50, 50, 15, 0, 0, Math.PI * 2);
    this.ctx.fill();

    let enemyX = this.logicalWidth - 80;
    let enemyY = 14;
    let playerX = 36;
    let playerY = 51;
    let showEnemyHitFlash = false;
    let showPlayerHitFlash = false;
    
    if (this.battleState === BattleState.ActionSequence && this.currentBattleEvent?.type === 'attack_anim') {
      const p = this.battleAnimTimer / 0.4; // 1.0 down to 0.0
      
      // Lunge forwards then back
      let lungeOffset = 0;
      if (p > 0.5) {
        lungeOffset = (1.0 - p) * 2 * 20; // 0 to 20
      } else {
        lungeOffset = (p * 2) * 20; // 20 to 0
      }

      if (this.currentBattleEvent.sourceIsPlayer) {
        playerX += lungeOffset;
        playerY -= lungeOffset * 0.5;
        if (p < 0.6 && Math.floor(p * 20) % 2 === 0) {
          showEnemyHitFlash = true;
        }
      } else {
        enemyX -= lungeOffset;
        enemyY += lungeOffset * 0.5;
        if (p < 0.6 && Math.floor(p * 20) % 2 === 0) {
          showPlayerHitFlash = true;
        }
      }
    }

    // Enemy Wolfie placeholder (Front View)
    if (this.battleEnemy && this.battleEnemy.displayHp > 0) {
      if (!showEnemyHitFlash) {
        this.ctx.drawImage(getGraphic('wolfie_f_' + this.battleEnemy.elementalType, (ctx, w, h) => drawWolfieSpriteFront(ctx, w, h, this.battleEnemy.elementalType), 40, 40), enemyX, enemyY);
      } else {
        // Draw hit spark
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? 15 : 6;
          const a = (i / 8) * Math.PI * 2;
          this.ctx.lineTo(enemyX + 20 + Math.cos(a) * r, enemyY + 20 + Math.sin(a) * r);
        }
        this.ctx.fill();
      }
    }
    
    if (this.isTrainerBattle && this.activeTrainer) {
      this.ctx.fillStyle = '#dc2626'; // Trainer color
      this.ctx.fillRect(this.logicalWidth - 35, 20, 16, 28); 
      
      this.ctx.fillStyle = '#000000';
      this.ctx.textAlign = 'right';
      this.ctx.font = '8px monospace';
      this.ctx.fillText(this.activeTrainer.name, this.logicalWidth - 5, 12);
      this.ctx.textAlign = 'left';
    }

    // Player Platform (Bottom Left)
    this.ctx.fillStyle = '#166534'; // Tailwind green-800
    this.ctx.beginPath();
    this.ctx.ellipse(60, 100, 60, 20, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Player Wolfie placeholder (Back View)
    const activeWolfie = this.globalData.player.playerParty[0];
    if (activeWolfie && activeWolfie.displayHp > 0) {
      if (!showPlayerHitFlash) {
        this.ctx.drawImage(getGraphic('wolfie_b_' + activeWolfie.elementalType, (ctx, w, h) => drawWolfieSpriteBack(ctx, w, h, activeWolfie.elementalType), 48, 48), playerX, playerY);
      } else {
        // Draw hit spark
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? 15 : 6;
          const a = (i / 8) * Math.PI * 2;
          this.ctx.lineTo(playerX + 24 + Math.cos(a) * r, playerY + 24 + Math.sin(a) * r);
        }
        this.ctx.fill();
      }
    }

    // Enemy HP Box (Top Left)
    this.ctx.fillStyle = '#f8fafc'; // Slate 50
    this.ctx.strokeStyle = '#334155'; // Slate 700
    this.ctx.lineWidth = 1;
    this.ctx.fillRect(10, 10, 110, 30);
    this.ctx.strokeRect(10, 10, 110, 30);
    
    this.ctx.fillStyle = '#000000';
    this.ctx.font = '8px monospace';
    this.ctx.textAlign = 'left';
    
    let enemyStatus = '';
    if (this.battleEnemy && this.battleEnemy.status) {
      enemyStatus = ` [${this.statusAbbrev(this.battleEnemy.status)}]`;
    }
    const enemyName = this.battleEnemy ? this.battleEnemy.name + enemyStatus : 'wild Soul Wolf';
    
    const enemyLevel = this.battleEnemy ? `Lv${this.battleEnemy.level}` : 'Lv5';
    this.ctx.fillText(enemyName, 15, 20);
    this.ctx.textAlign = 'right';
    this.ctx.fillText(enemyLevel, 115, 20);
    
    // Draw Enemy HP bar
    this.ctx.textAlign = 'left';
    const enemyHpPercent = this.battleEnemy ? this.battleEnemy.displayHp / this.battleEnemy.baseHp : 1;
    this.ctx.fillStyle = enemyHpPercent > 0.5 ? '#22c55e' : enemyHpPercent > 0.2 ? '#eab308' : '#ef4444';
    this.ctx.fillRect(15, 25, 100 * enemyHpPercent, 4);
    this.ctx.strokeStyle = '#000000';
    this.ctx.strokeRect(15, 25, 100, 4);

    // Player HP Box (Bottom Right - just above dialogue box)
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(this.logicalWidth - 120, this.logicalHeight - 128, 110, 43);
    this.ctx.strokeRect(this.logicalWidth - 120, this.logicalHeight - 128, 110, 43);

    this.ctx.fillStyle = '#000000';
    this.ctx.font = '8px monospace';
    this.ctx.textAlign = 'left';
    
    let playerStatus = '';
    if (activeWolfie && activeWolfie.status) {
      playerStatus = ` [${this.statusAbbrev(activeWolfie.status)}]`;
    }
    const name = activeWolfie ? activeWolfie.name + playerStatus : 'Player';
    
    const playerLevel = activeWolfie ? `Lv${activeWolfie.level}` : 'Lv5';
    const hp = activeWolfie ? `CI: ${Math.ceil(activeWolfie.displayHp)}/${activeWolfie.baseHp}` : 'CI: ??/??';

    this.ctx.fillText(name, this.logicalWidth - 115, this.logicalHeight - 115);
    this.ctx.textAlign = 'right';
    this.ctx.fillText(playerLevel, this.logicalWidth - 15, this.logicalHeight - 115);
    
    // Draw Player HP bar
    this.ctx.textAlign = 'left';
    const playerHpPercent = activeWolfie ? activeWolfie.displayHp / activeWolfie.baseHp : 1;
    this.ctx.fillStyle = playerHpPercent > 0.5 ? '#22c55e' : playerHpPercent > 0.2 ? '#eab308' : '#ef4444';
    this.ctx.fillRect(this.logicalWidth - 115, this.logicalHeight - 105, 100 * playerHpPercent, 4);
    this.ctx.strokeStyle = '#000000';
    this.ctx.strokeRect(this.logicalWidth - 115, this.logicalHeight - 105, 100, 4);
    
    this.ctx.fillStyle = '#000000';
    this.ctx.textAlign = 'right';
    this.ctx.fillText(hp, this.logicalWidth - 15, this.logicalHeight - 95);

    // Draw Player XP Bar
    if (activeWolfie) {
      const currentLevelXP = Math.pow(activeWolfie.level - 1, 3);
      const nextLevelXP = activeWolfie.nextLevelXP;
      const xpRange = nextLevelXP - currentLevelXP;
      const xpProgress = Math.max(0, activeWolfie.currentXP - currentLevelXP);
      const xpPercent = xpRange > 0 ? xpProgress / xpRange : 1;
      
      this.ctx.fillStyle = '#3b82f6'; // blue-500
      this.ctx.fillRect(this.logicalWidth - 115, this.logicalHeight - 87, 100 * xpPercent, 2);
    }

    // Bottom Dialogue / Menu Box (Bottom Third)
    const dialogHeight = this.logicalHeight / 3;
    const dialogY = this.logicalHeight - dialogHeight;
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.fillRect(0, dialogY, this.logicalWidth, dialogHeight);
    this.ctx.strokeStyle = '#334155';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(1, dialogY + 1, this.logicalWidth - 2, dialogHeight - 2);

    this.ctx.fillStyle = '#000000';
    this.ctx.font = '10px monospace';
    this.ctx.textAlign = 'left';

    if (this.battleState === BattleState.Message || (this.battleState === BattleState.ActionSequence && this.currentBattleEvent?.type === 'message')) {
      this.renderWrappedText(this.battleMessage, 15, dialogY + 25, this.logicalWidth - 30, 12);
      this.ctx.fillText('Press ENTER', this.logicalWidth - 80, this.logicalHeight - 15);
    } else if (this.battleState === BattleState.ActionSequence && this.currentBattleEvent?.type === 'damage') {
      // Just render the last message while animating damage
      this.renderWrappedText(this.battleMessage, 15, dialogY + 25, this.logicalWidth - 30, 12);
    } else if (this.battleState === BattleState.LevelUp && this.currentBattleEvent?.type === 'level_up') {
      const { wolfie, oldStats, newStats } = this.currentBattleEvent;
      this.renderWrappedText(`${wolfie.name} ascended to Consensus Level ${wolfie.level}!`, 15, dialogY + 15, this.logicalWidth - 30, 10);
      
      this.ctx.font = '8px monospace';
      this.ctx.fillText(`CI:      ${oldStats.hp} -> ${newStats.hp} (+${newStats.hp - oldStats.hp})`, 15, dialogY + 30);
      this.ctx.fillText(`AP:      ${oldStats.attack} -> ${newStats.attack} (+${newStats.attack - oldStats.attack})`, 15, dialogY + 42);
      this.ctx.fillText(`DS:     ${oldStats.defense} -> ${newStats.defense} (+${newStats.defense - oldStats.defense})`, 15, dialogY + 54);
      this.ctx.fillText(`SP:      ${oldStats.speed} -> ${newStats.speed} (+${newStats.speed - oldStats.speed})`, 15, dialogY + 66);
      
      this.ctx.font = '10px monospace';
      this.ctx.fillText('Press ENTER', this.logicalWidth - 80, this.logicalHeight - 15);
    } else if (this.battleState === BattleState.LearnMovePrompt && this.currentBattleEvent?.type === 'learn_move') {
      const { wolfie, newMove } = this.currentBattleEvent;

      // Full screen overlay
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
      this.ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

      // Split window: Left (New Move), Right (Current Moves + Cancel)
      const centerX = this.logicalWidth / 2;

      // Left Panel
      this.ctx.fillStyle = '#1e293b'; // slate-800
      this.ctx.fillRect(10, 10, centerX - 15, this.logicalHeight - 20);
      this.ctx.strokeStyle = '#f8fafc';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(10, 10, centerX - 15, this.logicalHeight - 20);

      this.ctx.fillStyle = '#f8fafc';
      this.ctx.textAlign = 'center';
      this.ctx.font = '12px monospace';
      this.ctx.fillText('NEW MOVE', 10 + (centerX - 15) / 2, 25);

      this.ctx.font = '10px monospace';
      this.ctx.textAlign = 'left';
      this.ctx.fillText(`Name: ${newMove.name}`, 20, 45);
      this.ctx.fillText(`Type: ${newMove.type}`, 20, 60);
      this.ctx.fillText(`Pwr:  ${newMove.power > 0 ? newMove.power : '-'}`, 20, 75);
      this.ctx.fillText(`Acc:  ${newMove.accuracy}%`, 20, 90);
      this.ctx.fillText(`GP:   ${newMove.maxPP}`, 20, 105);
      
      let extraY = 125;
      this.ctx.font = '8px monospace';
      if (newMove.isUltimate) {
        this.ctx.fillStyle = '#eab308';
        this.ctx.fillText(`* Ultimate Attack`, 20, extraY);
        extraY += 12;
      }
      if (newMove.statMod) {
        this.ctx.fillStyle = '#a78bfa';
        this.ctx.fillText(`* Modifies ${newMove.statMod.stat}`, 20, extraY);
        extraY += 12;
      }
      if (newMove.isMultiTurn) {
        this.ctx.fillStyle = '#38bdf8';
        this.ctx.fillText(`* Multi-turn move`, 20, extraY);
        extraY += 12;
      }
      if (newMove.statusEffect) {
        this.ctx.fillStyle = '#fb923c';
        this.ctx.fillText(`* Chance of ${newMove.statusEffect.condition}`, 20, extraY);
      }
      this.ctx.font = '10px monospace';

      // Right Panel
      this.ctx.fillStyle = '#1e293b';
      this.ctx.fillRect(centerX + 5, 10, centerX - 15, this.logicalHeight - 20);
      this.ctx.strokeRect(centerX + 5, 10, centerX - 15, this.logicalHeight - 20);

      this.ctx.fillStyle = '#f8fafc';
      this.ctx.textAlign = 'center';
      this.ctx.font = '12px monospace';
      this.ctx.fillText('FORGET MOVE?', centerX + 5 + (centerX - 15) / 2, 25);

      this.ctx.font = '10px monospace';
      this.ctx.textAlign = 'left';

      const startX = centerX + 15;
      let startY = 45;

      for (let i = 0; i < 4; i++) {
        const moveEntry = wolfie.learnedMoves[i];
        if (moveEntry) {
          if (moveEntry.move.isUltimate) {
            this.ctx.fillStyle = '#eab308';
          } else {
            this.ctx.fillStyle = '#f8fafc';
          }
          this.ctx.fillText(moveEntry.move.name, startX + 15, startY);
          
          this.ctx.font = '8px monospace';
          this.ctx.fillStyle = '#94a3b8';
          this.ctx.fillText(`${moveEntry.move.type} | Pwr: ${moveEntry.move.power > 0 ? moveEntry.move.power : '-'}`, startX + 15, startY + 12);
          this.ctx.font = '10px monospace';
        }
        startY += 30;
      }

      this.ctx.fillStyle = '#ef4444'; // red-500
      this.ctx.fillText('Cancel', startX + 15, startY);
      this.ctx.font = '8px monospace';
      this.ctx.fillStyle = '#94a3b8';
      this.ctx.fillText('Keep old moves', startX + 15, startY + 12);
      this.ctx.font = '10px monospace';

      // Cursor
      this.ctx.fillStyle = '#f8fafc';
      const cursorY = 45 + this.battleCursorIndex * 30;
      this.ctx.fillText('▶', startX, cursorY - 2);
    } else if (this.battleState === BattleState.MoveSelection) {
      const numMoves = activeWolfie.learnedMoves.length;
      for (let i = 0; i < numMoves; i++) {
        const equippedMove = activeWolfie.learnedMoves[i];
        const moveX = 15 + (i % 2) * 120;
        const moveY = dialogY + 25 + Math.floor(i / 2) * 25;
        
        if (equippedMove.move.isUltimate) {
          this.ctx.fillStyle = '#eab308'; // gold
        } else {
          this.ctx.fillStyle = '#000000';
        }
        
        // Show Name
        this.ctx.fillText(equippedMove.move.name, moveX + 15, moveY);
        
        // Show PP
        this.ctx.font = '8px monospace';
        if (equippedMove.currentPP === 0) {
          this.ctx.fillStyle = '#ef4444'; // red-500
        } else {
          this.ctx.fillStyle = '#64748b'; // slate-500
        }
        this.ctx.fillText(`GP: ${equippedMove.currentPP}/${equippedMove.move.maxPP}`, moveX + 15, moveY + 10);
        this.ctx.font = '10px monospace'; // restore font
      }
      
      this.ctx.fillStyle = '#000000';
      const cursorX = 15 + (this.battleCursorIndex % 2) * 120;
      const cursorY = dialogY + 25 + Math.floor(this.battleCursorIndex / 2) * 25 - 3;
      this.ctx.fillText('▶', cursorX, cursorY);
      
    } else {
      // Dialogue text on the left
      this.renderWrappedText(`What will\n${name} do?`, 15, dialogY + 30, this.logicalWidth - 140, 15);

      // Menu on the right
      const menuX = this.logicalWidth - 130;
      const menuY = dialogY + 30;

      this.ctx.fillText('FIGHT', menuX, menuY);
      this.ctx.fillText('BAG', menuX + 65, menuY);
      this.ctx.fillText('CHAINVERSE', menuX, menuY + 20);
      
      if (this.isTrainerBattle) {
        this.ctx.fillStyle = '#94a3b8'; // gray out
      }
      this.ctx.fillText('RUN', menuX + 65, menuY + 20);
      this.ctx.fillStyle = '#000000';

      // Draw Cursor
      const cursorX = menuX - 12 + (this.battleCursorIndex % 2) * 65;
      const cursorY = menuY - 3 + Math.floor(this.battleCursorIndex / 2) * 20;
      
      this.ctx.fillText('▶', cursorX, cursorY);
    }
  }
}
