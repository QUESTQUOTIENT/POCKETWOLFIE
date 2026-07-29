export const GraphicsCache: Record<string, HTMLCanvasElement> = {};

export function getGraphic(key: string, drawFn: (ctx: CanvasRenderingContext2D, width: number, height: number) => void, width: number = 16, height: number = 16): HTMLCanvasElement {
  if (GraphicsCache[key]) return GraphicsCache[key];
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  // Disable image smoothing for crisp pixel art
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, width, height);
  GraphicsCache[key] = canvas;
  return canvas;
}

// Utility to draw from a 16x16 string matrix
function drawMatrix(ctx: CanvasRenderingContext2D, matrix: string[], palette: Record<string, string>, w: number, h: number) {
  const pixelW = w / 16;
  const pixelH = h / 16;
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const char = matrix[y] ? matrix[y][x] : ' ';
      if (char && char !== ' ') {
        ctx.fillStyle = palette[char] || '#000000';
        ctx.fillRect(Math.floor(x * pixelW), Math.floor(y * pixelH), Math.ceil(pixelW), Math.ceil(pixelH));
      }
    }
  }
}

export function drawGrass(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#84cc52', // Base light green
    '2': '#65a337', // Medium green
    '3': '#467c22', // Dark green blade shadow
  };
  const matrix = [
    "1111111111111111",
    "1122111111112211",
    "1123111111112311",
    "1113111111111311",
    "1111111111111111",
    "1111111111111111",
    "1111112211111111",
    "1111112311111111",
    "1111111311111111",
    "1111111111111111",
    "1111111111111111",
    "1221111111111221",
    "1231111111111231",
    "1131111111111131",
    "1111111111111111",
    "1111111111111111"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawTallGrass(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#84cc52', // Background grass
    '2': '#467c22', // Dark shadow
    '3': '#1c4912', // Deepest shadow
    '4': '#ffffff', // Highlight tip
    '5': '#65a337'  // Mid blade
  };
  const matrix = [
    "1111411111114111",
    "1114511111145111",
    "1145521111455211",
    "1155221111552211",
    "1455231114552311",
    "1552331115523311",
    "1111111111111111",
    "1111111411111111",
    "1111114511111111",
    "1111145521111111",
    "1111455231111111",
    "1111552331111111",
    "1114522311111111",
    "1115233311111111",
    "1111111111111111",
    "1111111111111111"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawWater(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#2563eb', // Deep blue
    '2': '#3b82f6', // Mid blue
    '3': '#60a5fa', // Light ripple
    '4': '#93c5fd'  // Highlight
  };
  const matrix = [
    "1111111112211111",
    "1111111122221111",
    "1122211123321111",
    "1223321124321111",
    "1234321123221111",
    "1123211112111111",
    "1112111111111111",
    "1111111111111221",
    "1111122211112232",
    "1111223321112342",
    "1111234321111221",
    "1111123211111111",
    "1111112111111111",
    "1111111111111111",
    "1221111111112211",
    "2222111111122221"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawDirtPath(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#d9a066', // Sand
    '2': '#c68b59', // Darker sand
    '3': '#b0774b', // Deep pebble
  };
  const matrix = [
    "1111121111111311",
    "1121111111111111",
    "1111111111221111",
    "1111311111111111",
    "1111111111111121",
    "1221111111111111",
    "1111111311111111",
    "1111111111121111",
    "1112111111111111",
    "1111111122111113",
    "1311111111111111",
    "1111111111111211",
    "1111122111111111",
    "1111111111111111",
    "1111111113111111",
    "1211111111111112"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawTreeObstacle(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#84cc52', // Grass bg
    '2': '#194f1e', // Tree shadow
    '3': '#297c30', // Tree mid
    '4': '#46b24a', // Tree highlight
    '5': '#633d26', // Trunk
    '6': '#422413'  // Trunk shadow
  };
  const matrix = [
    "1111122222111111",
    "1112233333221111",
    "1123344443332111",
    "1233444444333211",
    "1234444444433211",
    "2334443344433321",
    "2334432234433321",
    "2333322223333321",
    "1233322223333211",
    "1122332233322111",
    "1111222222211111",
    "1111116556111111",
    "1111116556111111",
    "1111116556111111",
    "1111126556211111",
    "1111112222111111"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawIndoorFloor(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#d4a373', // Wood light
    '2': '#bc8a5f', // Wood mid
    '3': '#9a6b47', // Wood dark (lines)
    '4': '#70482d'  // Nail/deep crack
  };
  const matrix = [
    "3333333333333333",
    "1111121131111211",
    "1121111134111111",
    "1111111131111121",
    "1111211131111111",
    "2111111131211111",
    "1111112131111111",
    "4111111131112111",
    "3333333333333333",
    "1131111111211114",
    "1132111111111111",
    "1131112111111211",
    "2131111111111111",
    "1131111112111111",
    "1131121111111112",
    "1431111111111111"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawIndoorWall(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#9ca3af', // Brick face light
    '2': '#6b7280', // Brick mid
    '3': '#4b5563', // Brick shadow
    '4': '#374151'  // Mortar
  };
  const matrix = [
    "4444444444444444",
    "1111111411111114",
    "1222223412222234",
    "1222223412222234",
    "1222223412222234",
    "1222223412222234",
    "1333333413333334",
    "4444444444444444",
    "1111411111114111",
    "2223412222234122",
    "2223412222234122",
    "2223412222234122",
    "2223412222234122",
    "3333413333334133",
    "4444444444444444",
    "1111111111111111"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

// Re-using simplified drawing for characters but better structured
export function drawPlayerSprite(ctx: CanvasRenderingContext2D, w: number, h: number, dir: string) {
  // Clear bg
  ctx.clearRect(0,0,w,h);
  
  const palette = {
    'W': '#ffffff', // White fur
    'G': '#cbd5e1', // Grey fur shading
    'D': '#1e293b', // Dark suit
    'L': '#334155', // Lighter suit (highlights)
    'B': '#0f172a', // Very dark/black (boots/belt)
    'C': '#172554', // Dark blue cape
    'N': '#1e3a8a', // Cape highlight
    'X': '#000000', // Black (eyes, nose, outline)
    'E': '#3b82f6', // Eye color (blue)
    'T': '#f8fafc'  // Tail
  };

  let matrix: string[] = [];

  if (dir === 'DOWN') {
    matrix = [
      "     WG WG      ",
      "    GWWWWWG     ",
      "    WWXEWXW     ",
      "    WGWXXWW     ",
      "     GWWWG      ",
      "    CCDDDDCC    ",
      "   CCLDDDDLCC   ",
      "   CCDDDDDDCC   ",
      "   CWDDBBDDWC   ",
      "    TDDDDDD     ",
      "    TTDDDD      ",
      "     DD  DD     ",
      "     DD  DD     ",
      "     BB  BB     ",
      "     BB  BB     ",
      "                "
    ];
  } else if (dir === 'UP') {
    matrix = [
      "     WG WG      ",
      "    GWWWWWG     ",
      "    WWWWWWW     ",
      "    WWWWWWW     ",
      "     GWWWG      ",
      "    CCCCCCCC    ",
      "   CCCCCCCCCC   ",
      "   CCCCCCCCCC   ",
      "   CCCCCCCCCC   ",
      "   C CCCCC  C   ",
      "    TTDDDD      ",
      "    TTDDDD      ",
      "     DD  DD     ",
      "     DD  DD     ",
      "     BB  BB     ",
      "                "
    ];
  } else if (dir === 'LEFT') {
    matrix = [
      "      WGW       ",
      "     GWWWG      ",
      "    XWEWWG      ",
      "   XXWWWWG      ",
      "     GWWG       ",
      "   CCCDDD       ",
      "  CCCCDDDD      ",
      " CCCCCDDDD      ",
      " CCCCCDDBBW     ",
      "  CCC DDDD      ",
      " TT   DDDD      ",
      " TT   DD        ",
      "      DD        ",
      "     BB         ",
      "     BB         ",
      "                "
    ];
  } else if (dir === 'RIGHT') {
    matrix = [
      "       WGW      ",
      "      GWWWG     ",
      "      GWWEWX    ",
      "      GWWWWXX   ",
      "       GWWG     ",
      "       DDDCCC   ",
      "      DDDDCCCC  ",
      "      DDDDCCCCC ",
      "     WBB DDCCCCC",
      "      DDDD CCC  ",
      "      DDDD   TT ",
      "        DD   TT ",
      "        DD      ",
      "         BB     ",
      "         BB     ",
      "                "
    ];
  }

  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawNPCSprite(ctx: CanvasRenderingContext2D, w: number, h: number, isTrainer: boolean, dir: string = 'DOWN') {
  ctx.clearRect(0,0,w,h);
  
  const h1 = isTrainer ? '#10b981' : '#a8a29e'; // Hat/Hair
  const h2 = isTrainer ? '#059669' : '#78716c'; // Hat/Hair shadow
  const s1 = '#fcd34d'; // Skin
  const b1 = isTrainer ? '#f43f5e' : '#6366f1'; // Shirt
  const b2 = isTrainer ? '#e11d48' : '#4f46e5'; // Shirt shadow
  const p1 = '#292524'; // Pants
  
  const palette = {
    'H': h1, 'D': h2, 'S': s1, 'B': b1, 'N': b2, 'P': p1, 'X': '#000000', 'W': '#ffffff'
  };

  let matrix: string[] = [];
  if (dir === 'DOWN') {
    matrix = [
      "                ",
      "      HHHH      ",
      "     HHHHHH     ",
      "     HDHHHH     ",
      "     SSSSSS     ",
      "    SSXSSXSS    ",
      "    SSSSSSSS    ",
      "     SSSSSS     ",
      "    BBBBBBBB    ",
      "   BWWBBBBWWB   ",
      "   BW  BB  WB   ",
      "       PP       ",
      "      PPPP      ",
      "      P  P      ",
      "     XX  XX     ",
      "                "
    ];
  } else if (dir === 'UP') {
    matrix = [
      "                ",
      "      HHHH      ",
      "     HHHHHH     ",
      "     HHHHHD     ",
      "     DDDDDD     ",
      "    DDDDDDDD    ",
      "    DDDDDDDD    ",
      "     DSDDDD     ",
      "    BBBBBBBB    ",
      "   BBBBNNBBBB   ",
      "   BB  NN  BB   ",
      "       PP       ",
      "      PPPP      ",
      "      P  P      ",
      "     XX  XX     ",
      "                "
    ];
  } else if (dir === 'LEFT') {
    matrix = [
      "                ",
      "       HHHH     ",
      "      HHHHHH    ",
      "     HHHHHDH    ",
      "      SSSSSS    ",
      "     SSXSSS     ",
      "     SSSSSS     ",
      "      SSSSS     ",
      "     BBBBBBB    ",
      "     BWWBBB     ",
      "     BW BB      ",
      "       PP       ",
      "      PPPP      ",
      "      P  P      ",
      "     XX  XX     ",
      "                "
    ];
  } else {
    matrix = [
      "                ",
      "     HHHH       ",
      "    HHHHHH      ",
      "    HDHHHHH     ",
      "    SSSSSS      ",
      "     SSSXSS     ",
      "     SSSSSS     ",
      "     SSSSS      ",
      "    BBBBBBB     ",
      "     BBBWWBB    ",
      "      BB WB     ",
      "       PP       ",
      "      PPPP      ",
      "      P  P      ",
      "     XX  XX     ",
      "                "
    ];
  }
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawWolfieSpriteFront(ctx: CanvasRenderingContext2D, w: number, h: number, typeStr: string) {
  ctx.clearRect(0,0,w,h);
  const typeColors = {
    'Normal': ['#d6d3d1', '#a8a29e', '#78716c'],
    'Fire': ['#fca5a5', '#ef4444', '#b91c1c'],
    'Water': ['#93c5fd', '#3b82f6', '#1d4ed8'],
    'Grass': ['#86efac', '#22c55e', '#15803d'],
    'Electric': ['#fde047', '#eab308', '#a16207'],
  };
  const [light, mid, dark] = (typeColors as any)[typeStr] || ['#c4b5fd', '#8b5cf6', '#6d28d9'];
  
  const palette = {
    '1': light, '2': mid, '3': dark, 'X': '#000000', 'W': '#ffffff'
  };

  // Generic front monster sprite
  const matrix = [
    "                ",
    "    22    22    ",
    "   2122  2122   ",
    "  221222221222  ",
    "  221122221122  ",
    "  222222222222  ",
    "  23W322223W32  ",
    "  23X322223X32  ",
    "   2222332222   ",
    "    22322322    ",
    "  222222222222  ",
    " 21122222222112 ",
    " 21112222221112 ",
    " 22222333322222 ",
    "  232  33  232  ",
    "  XX   XX   XX  "
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawWolfieSpriteBack(ctx: CanvasRenderingContext2D, w: number, h: number, typeStr: string) {
  ctx.clearRect(0,0,w,h);
  const typeColors = {
    'Normal': ['#d6d3d1', '#a8a29e', '#78716c'],
    'Fire': ['#fca5a5', '#ef4444', '#b91c1c'],
    'Water': ['#93c5fd', '#3b82f6', '#1d4ed8'],
    'Grass': ['#86efac', '#22c55e', '#15803d'],
    'Electric': ['#fde047', '#eab308', '#a16207'],
  };
  const [light, mid, dark] = (typeColors as any)[typeStr] || ['#c4b5fd', '#8b5cf6', '#6d28d9'];
  
  const palette = {
    '1': light, '2': mid, '3': dark, 'X': '#000000', 'W': '#ffffff'
  };

  // Generic back monster sprite
  const matrix = [
    "                ",
    "    22    22    ",
    "   2232  2232   ",
    "  222332233222  ",
    "  223333333322  ",
    "  233333333332  ",
    "  233333333332  ",
    "  233333333332  ",
    " 22333333333322 ",
    " 23332222223332 ",
    " 23321111112332 ",
    " 23211111111232 ",
    " 23211111111232 ",
    " 22222333322222 ",
    "  232  33  232  ",
    "  XX   XX   XX  "
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}
export function drawLedgeSouth(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#a3a3a3', // Ledge top
    '2': '#737373', // Ledge face
    '3': '#404040', // Ledge shadow
    'G': '#84cc52'  // Grass below
  };
  const matrix = [
    "1111111111111111",
    "1111111111111111",
    "1111111111111111",
    "1111111111111111",
    "1111111111111111",
    "1111111111111111",
    "1111111111111111",
    "1111111111111111",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "2222222222222222",
    "3333333333333333",
    "3333333333333333",
    "GGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGG"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}
export function drawBanner(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#f43f5e', // Red banner
    '2': '#be123c', // Red shadow
    '3': '#fcd34d', // Gold trim
    '4': '#fbbf24', // Gold shadow
    'P': '#78350f'  // Wood pole
  };
  const matrix = [
    "3333333333333333",
    "4444444444444444",
    "1111111111111111",
    "1111111111111111",
    "1111111111111111",
    "1111111111111111",
    "1111111111111111",
    "2222222222222222",
    "3333333333333333",
    "4444444444444444",
    "      PPPP      ",
    "      PPPP      ",
    "      PPPP      ",
    "      PPPP      ",
    "      PPPP      ",
    "      PPPP      "
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}


export function drawCarpet(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#ef4444', // Red carpet
    '2': '#b91c1c', // Dark red edge
  };
  const matrix = [
    "2222222222222222",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2111111111111112",
    "2222222222222222"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawDesk(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#92400e', // Wood top
    '2': '#78350f', // Wood edge
    '3': '#451a03', // Wood shadow/legs
    'P': '#d1d5db', // Papers
  };
  const matrix = [
    "2222222222222222",
    "2111111111111112",
    "211PPPP111111112",
    "211PPPP111111112",
    "211PPPP111111112",
    "2111111111111112",
    "2222222222222222",
    "333          333",
    "333          333",
    "333          333",
    "333          333",
    "333          333",
    "333          333",
    "333          333",
    "333          333",
    "333          333"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawPC(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#cbd5e1', // PC body
    '2': '#94a3b8', // PC edge
    '3': '#475569', // screen border
    '4': '#38bdf8', // screen bright
    '5': '#0284c7', // screen dark
  };
  const matrix = [
    "2222222222222222",
    "2111111111111112",
    "2133333333333312",
    "2134444444444312",
    "2134444444444312",
    "2134444554444312",
    "2134445555444312",
    "2134444444444312",
    "2134444444444312",
    "2133333333333312",
    "2111111111111112",
    "2222222222222222",
    "  111      111  ",
    "  111      111  ",
    " 21112222221112 ",
    " 22222222222222 "
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawBookshelf(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#78350f', // Wood
    '2': '#451a03', // Shadow
    'B': '#3b82f6', // Book 1
    'R': '#ef4444', // Book 2
    'G': '#22c55e', // Book 3
    'Y': '#eab308', // Book 4
  };
  const matrix = [
    "1111111111111111",
    "1222222222222221",
    "12BB2Y2R2GGG2B21",
    "12BB2Y2R2GGG2B21",
    "12BB2Y2R2GGG2B21",
    "1111111111111111",
    "1222222222222221",
    "12YYY2RR2G2B2Y21",
    "12YYY2RR2G2B2Y21",
    "12YYY2RR2G2B2Y21",
    "1111111111111111",
    "1222222222222221",
    "12RR2BB2YYY2GG21",
    "12RR2BB2YYY2GG21",
    "12RR2BB2YYY2GG21",
    "1111111111111111"
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawPlant(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const palette = {
    '1': '#ea580c', // Pot
    '2': '#c2410c', // Pot edge
    '3': '#16a34a', // Leaf dark
    '4': '#4ade80', // Leaf light
  };
  const matrix = [
    "                ",
    "       3        ",
    "      343   3   ",
    "    3 343  343  ",
    "   343 3   343  ",
    "   343 3333 3   ",
    "    3   44      ",
    "      334433    ",
    "     34444443   ",
    "       3443     ",
    "        33      ",
    "      222222    ",
    "     21111112   ",
    "     21111112   ",
    "     21111112   ",
    "      222222    "
  ];
  drawMatrix(ctx, matrix, palette, w, h);
}

export function drawProfSprite(ctx: CanvasRenderingContext2D, w: number, h: number, dir: string = 'DOWN') {
  ctx.clearRect(0,0,w,h);
  
  const palette = {
    'H': '#8b5a2b', // Brown Hair
    'D': '#5c3a21', // Dark Brown Hair Shadow
    'S': '#f5d0b5', // Skin
    'B': '#9ca3af', // Grey Hoodie
    'N': '#6b7280', // Grey Hoodie Shadow
    'P': '#3b82f6', // Blue Jeans
    'X': '#000000', // Black outlines/eyes
    'W': '#ffffff', // White (eyes/shoes)
    'G': '#4b5563'  // Glasses
  };

  let matrix: string[] = [];
  if (dir === 'DOWN') {
    matrix = [
      "      HHHH      ",
      "     HHHHHH     ",
      "    H HHHH H    ",
      "    HSGSSGSH    ",
      "    HSWXWXSH    ",
      "    H SSSS H    ",
      "      HHHH      ",
      "     BBBBBB     ",
      "    BBNBBBNBB   ",
      "    BBBBBBBBB   ",
      "    BB BB BB    ",
      "       PP       ",
      "      PPPP      ",
      "      P  P      ",
      "     WW  WW     ",
      "                "
    ];
  } else if (dir === 'UP') {
    matrix = [
      "      HHHH      ",
      "     HHHHHH     ",
      "    H HHHH H    ",
      "    HHHHHHHH    ",
      "    HHHHHHHH    ",
      "    H HHHH H    ",
      "      HHHH      ",
      "     BBBBBB     ",
      "    BBNBBBNBB   ",
      "    BBBBBBBBB   ",
      "    BB BB BB    ",
      "       PP       ",
      "      PPPP      ",
      "      P  P      ",
      "     WW  WW     ",
      "                "
    ];
  } else if (dir === 'LEFT') {
    matrix = [
      "       HHH      ",
      "      HHHHH     ",
      "      HHH H     ",
      "      GSG H     ",
      "      WXSHH     ",
      "      SSH H     ",
      "       HHH      ",
      "      BBBBB     ",
      "     BBBNBB     ",
      "     BBBBB      ",
      "     BB B       ",
      "       PP       ",
      "      PPPP      ",
      "      P  P      ",
      "     WW  WW     ",
      "                "
    ];
  } else if (dir === 'RIGHT') {
    matrix = [
      "      HHH       ",
      "     HHHHH      ",
      "     H HHH      ",
      "     H GSG      ",
      "     HHSXW      ",
      "     H HSS      ",
      "      HHH       ",
      "     BBBBB      ",
      "      BBNBBB    ",
      "      BBBBB     ",
      "       B BB     ",
      "       PP       ",
      "      PPPP      ",
      "      P  P      ",
      "     WW  WW     ",
      "                "
    ];
  }

  drawMatrix(ctx, matrix, palette, w, h);
}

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
