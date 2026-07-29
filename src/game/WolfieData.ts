export enum ElementalType {
  Work = 'Work',
  Stake = 'Stake',
  Flow = 'Flow',
  Data = 'Data',
  Faith = 'Faith',
  Void = 'Void',
  Nexus = 'Nexus',
  Oracle = 'Oracle',
  Ledger = 'Ledger',
  Meme = 'Meme',
  Genesis = 'Genesis'
}


export function getTypeMultiplier(attackType: ElementalType, defendType: ElementalType): number {
  if (attackType === ElementalType.Genesis) return 2.0;
  
      const typeChart: Record<string, Record<string, number>> = {
    'Work': { 'Void': 2, 'Ledger': 2, 'Stake': 0.5, 'Data': 0.5 },
    'Stake': { 'Work': 2, 'Meme': 2, 'Flow': 0.5, 'Faith': 0.5 },
    'Flow': { 'Stake': 2, 'Void': 2, 'Data': 0.5, 'Nexus': 0.5 },
    'Data': { 'Work': 2, 'Flow': 2, 'Meme': 2, 'Faith': 0.5, 'Ledger': 0.5 },
    'Faith': { 'Data': 2, 'Stake': 2, 'Nexus': 0.5, 'Meme': 0.5 },
    'Void': { 'Ledger': 2, 'Nexus': 2, 'Work': 0.5, 'Flow': 0.5, 'Oracle': 0.5 },
    'Nexus': { 'Flow': 2, 'Faith': 2, 'Void': 0.5, 'Oracle': 0.5 },
    'Oracle': { 'Void': 2, 'Nexus': 2, 'Meme': 0.5 },
    'Ledger': { 'Meme': 2, 'Data': 2, 'Work': 0.5, 'Void': 0.5 },
    'Meme': { 'Faith': 2, 'Oracle': 2, 'Data': 0.5, 'Ledger': 0.5, 'Stake': 0.5 }
  };

  let multiplier = 1.0;
  if (typeChart[attackType] && typeChart[attackType][defendType] !== undefined) {
    multiplier = typeChart[attackType][defendType];
  }

  return multiplier;
}


export interface Move {
  id?: string;
  name: string;
  power: number;
  type: ElementalType;
  accuracy: number;
  maxPP: number;
  isUltimate?: boolean;
  statMod?: { stat: 'attack' | 'defense' | 'speed', amount: number };
  isMultiTurn?: boolean;
  statusEffect?: { condition: StatusCondition, chance: number };
}

export interface EquippedMove {
  move: Move;
  currentPP: number;
}

export interface LevelUpMove {
  level: number;
  move: Move;
}

export interface BaseStats {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
}

export interface EvolutionData {
  speciesId: string;
  level?: number;
  itemId?: string;
  requiresLocation?: string;
  requiresTimeOfDay?: 'day' | 'night';
  requiresBondLevel?: number;
  requiresPartySpeciesId?: string;
  trade?: boolean;
}

export interface WolfieSpeciesData {
  id: string;
  name: string;
  type: ElementalType;
  baseStats: BaseStats;
  levelupMoves: LevelUpMove[];
  yieldXP: number;
  evolvesTo?: EvolutionData;
  lore?: string;
}

export type StatusCondition = null | 'Rugged' | 'Slashhed' | 'Reorg\'d' | 'Forked' | 'FrozenLedger' | 'DDoSd' | 'BadBlock';

export const NATURES: { name: string; boost: 'attack' | 'defense' | 'speed' | null; cut: 'attack' | 'defense' | 'speed' | null }[] = [
  { name: 'Balanced', boost: null, cut: null },
  { name: 'Stalwart', boost: 'attack', cut: 'defense' },
  { name: 'Guarded', boost: 'defense', cut: 'attack' },
  { name: 'Swift', boost: 'speed', cut: 'attack' },
  { name: 'Sturdy', boost: 'defense', cut: 'speed' },
  { name: 'Reckless', boost: 'attack', cut: 'speed' },
  { name: 'Steady', boost: 'speed', cut: 'defense' }
];

export const ABILITIES: { name: string; description: string }[] = [
  { name: 'Sturdy Core', description: "Won't faint from full HP in a single hit." },
  { name: 'Immutable Ledger', description: "Can't be inflicted with Rugged or Bad Block." },
  { name: 'Thermal Shield', description: "Can't be inflicted with Slashhed." },
  { name: 'Insomniac Node', description: "Can't be inflicted with Reorg'd." },
  { name: 'Overclocked', description: "Naturally faster than most Soul Wolves." }
];

export function natureMultiplier(nature: string, stat: 'attack' | 'defense' | 'speed'): number {
  const n = NATURES.find(x => x.name === nature);
  if (!n) return 1.0;
  if (n.boost === stat) return 1.1;
  if (n.cut === stat) return 0.9;
  return 1.0;
}

export class Wolfie {
  public uid: string;
  public id: string;
  public name: string;
  public elementalType: ElementalType;
  public nature: string;
  public ability: string;
  
  public baseHp: number;
  public baseAttack: number;
  public baseDefense: number;
  public baseSpeed: number;
  
  public learnedMoves: EquippedMove[];
  public level: number;
  public currentXP: number;
  public nextLevelXP: number;

  public currentHp: number;
  public displayHp: number;

  public status: StatusCondition = null;
  public statusTurns: number = 0;
  public badBlockStage: number = 1;

  public bond: number = 1;
  public bondXP: number = 0;
  public wrappedOriginalType: ElementalType | null = null;

  public statModifiers = {
    attack: 0,
    defense: 0,
    speed: 0
  };
  public isSemiInvulnerable: boolean = false;
  public activeMultiTurnMove: Move | null = null;

  constructor(species: WolfieSpeciesData, level: number) {
    this.uid = `w_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    this.id = species.id;
    this.name = species.name;
    this.elementalType = species.type;
    this.level = level;
    this.currentXP = 0;
    this.nextLevelXP = level * level * level;
    this.nature = NATURES[Math.floor(Math.random() * NATURES.length)].name;
    this.ability = ABILITIES[Math.floor(Math.random() * ABILITIES.length)].name;

    this.baseHp = Math.floor(0.01 * (2 * species.baseStats.hp) * level) + level + 10;
    this.baseAttack = Math.floor((Math.floor(0.01 * (2 * species.baseStats.attack) * level) + 5) * natureMultiplier(this.nature, 'attack'));
    this.baseDefense = Math.floor((Math.floor(0.01 * (2 * species.baseStats.defense) * level) + 5) * natureMultiplier(this.nature, 'defense'));
    this.baseSpeed = Math.floor((Math.floor(0.01 * (2 * species.baseStats.speed) * level) + 5) * natureMultiplier(this.nature, 'speed'));
    if (this.ability === 'Overclocked') this.baseSpeed = Math.floor(this.baseSpeed * 1.1);

    this.learnedMoves = species.levelupMoves
      .filter(m => m.level <= level)
      .map(m => ({ move: m.move, currentPP: m.move.maxPP }))
      .slice(-4);

    if (this.learnedMoves.length === 0) {
      this.learnedMoves = [ { 
        move: { name: "Struggle", power: 10, type: ElementalType.Data, accuracy: 100, maxPP: 10 }, 
        currentPP: 10 
      } ];
    }

    this.currentHp = this.baseHp;
    this.displayHp = this.baseHp;
  }

  /** Performs a Chain Ascension: swaps this Wolfie to a new species while preserving
   *  level, XP, HP ratio, status, bond, and previously-learned moves. */
  public evolveInto(newSpecies: WolfieSpeciesData) {
    const hpRatio = this.baseHp > 0 ? this.currentHp / this.baseHp : 1;

    this.id = newSpecies.id;
    this.name = newSpecies.name;
    this.elementalType = newSpecies.type;

    this.baseHp = Math.floor(0.01 * (2 * newSpecies.baseStats.hp) * this.level) + this.level + 10;
    this.baseAttack = Math.floor((Math.floor(0.01 * (2 * newSpecies.baseStats.attack) * this.level) + 5) * natureMultiplier(this.nature, 'attack'));
    this.baseDefense = Math.floor((Math.floor(0.01 * (2 * newSpecies.baseStats.defense) * this.level) + 5) * natureMultiplier(this.nature, 'defense'));
    this.baseSpeed = Math.floor((Math.floor(0.01 * (2 * newSpecies.baseStats.speed) * this.level) + 5) * natureMultiplier(this.nature, 'speed'));
    if (this.ability === 'Overclocked') this.baseSpeed = Math.floor(this.baseSpeed * 1.1);

    this.currentHp = Math.max(1, Math.round(this.baseHp * hpRatio));
    this.displayHp = this.currentHp;

    // Learn any moves the new form unlocks at-or-below the current level that aren't already known.
    const newlyEligible = newSpecies.levelupMoves
      .filter(m => m.level <= this.level)
      .map(m => m.move);
    for (const mv of newlyEligible) {
      if (!this.learnedMoves.some(lm => lm.move.name === mv.name)) {
        this.learnedMoves.push({ move: mv, currentPP: mv.maxPP });
      }
    }
    this.learnedMoves = this.learnedMoves.slice(-4);
  }
}

/** Returns the species this Wolfie should ascend into right now, or null if not eligible.
 *  ctx supplies the optional conditions some ascensions require beyond level. */
export function getEligibleEvolution(
  wolfie: Wolfie,
  ctx: { currentMap?: string; isNight?: boolean; partySpeciesIds?: string[]; heldItemId?: string } = {}
): WolfieSpeciesData | null {
  const species = WOLFIE_DATABASE[wolfie.id];
  if (!species || !species.evolvesTo) return null;
  const evo = species.evolvesTo;

  if (evo.level !== undefined && wolfie.level < evo.level) return null;
  if (evo.requiresLocation && ctx.currentMap !== evo.requiresLocation) return null;
  if (evo.requiresTimeOfDay === 'night' && !ctx.isNight) return null;
  if (evo.requiresTimeOfDay === 'day' && ctx.isNight) return null;
  if (evo.requiresBondLevel !== undefined && wolfie.bond < evo.requiresBondLevel) return null;
  if (evo.requiresPartySpeciesId && !(ctx.partySpeciesIds || []).includes(evo.requiresPartySpeciesId)) return null;
  if (evo.itemId && ctx.heldItemId !== evo.itemId) return null;

  const nextSpecies = WOLFIE_DATABASE[evo.speciesId];
  return nextSpecies || null;
}


export const WOLFIE_DATABASE: Record<string, WolfieSpeciesData> = {
  "w_001": {
    id: "w_001",
    name: "Vine-Core",
    type: ElementalType.Stake,
    baseStats: { hp: 45, attack: 49, defense: 49, speed: 45 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_002", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Slashing Penalty', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Validator Strike', power: 55, type: ElementalType.Stake, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_002": {
    id: "w_002",
    name: "Rootstake",
    type: ElementalType.Stake,
    baseStats: { hp: 60, attack: 62, defense: 63, speed: 60 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_003", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Delegate Boost', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Consensus Crush', power: 65, type: ElementalType.Stake, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_003": {
    id: "w_003",
    name: "Elderoot Warden",
    type: ElementalType.Stake,
    baseStats: { hp: 80, attack: 82, defense: 83, speed: 80 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Rug Pull', power: 0, type: ElementalType.Stake, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Rugged', chance: 30 } } },
      { level: 38, move: { name: 'Stake Slam', power: 90, type: ElementalType.Stake, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_004": {
    id: "w_004",
    name: "Blaze-Node",
    type: ElementalType.Work,
    baseStats: { hp: 39, attack: 52, defense: 43, speed: 65 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_005", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Overclock Drain', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Pickaxe Swing', power: 55, type: ElementalType.Work, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_005": {
    id: "w_005",
    name: "Forgehowl",
    type: ElementalType.Work,
    baseStats: { hp: 58, attack: 64, defense: 58, speed: 80 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_006", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Hash Power Surge', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Drill Bit Barrage', power: 65, type: ElementalType.Work, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_006": {
    id: "w_006",
    name: "Infernal Validator",
    type: ElementalType.Work,
    baseStats: { hp: 78, attack: 84, defense: 78, speed: 100 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Thermal Overload', power: 0, type: ElementalType.Work, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Slashhed', chance: 30 } } },
      { level: 38, move: { name: 'Furnace Slam', power: 90, type: ElementalType.Work, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_007": {
    id: "w_007",
    name: "Aqua-Bridge",
    type: ElementalType.Flow,
    baseStats: { hp: 44, attack: 48, defense: 65, speed: 43 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_008", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Liquidity Drain', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Swap Strike', power: 55, type: ElementalType.Flow, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_008": {
    id: "w_008",
    name: "Tidalink",
    type: ElementalType.Flow,
    baseStats: { hp: 59, attack: 63, defense: 80, speed: 58 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_009", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Yield Surge', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: 1 } } },
      { level: 38, move: { name: 'Current Crash', power: 65, type: ElementalType.Flow, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_009": {
    id: "w_009",
    name: "Leviathan Nexus",
    type: ElementalType.Flow,
    baseStats: { hp: 79, attack: 83, defense: 100, speed: 78 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cold Wallet Freeze', power: 0, type: ElementalType.Flow, accuracy: 90, maxPP: 15, statusEffect: { condition: 'FrozenLedger', chance: 30 } } },
      { level: 38, move: { name: 'Tidal Surge', power: 90, type: ElementalType.Flow, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_010": {
    id: "w_010",
    name: "Pingling",
    type: ElementalType.Data,
    baseStats: { hp: 30, attack: 20, defense: 22, speed: 46 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_011", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Packet Loss', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Byte Barrage', power: 55, type: ElementalType.Data, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_011": {
    id: "w_011",
    name: "Pingfox",
    type: ElementalType.Data,
    baseStats: { hp: 52, attack: 38, defense: 36, speed: 68 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cache Boost', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Query Strike', power: 65, type: ElementalType.Data, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_012": {
    id: "w_012",
    name: "Sparkit",
    type: ElementalType.Work,
    baseStats: { hp: 34, attack: 28, defense: 20, speed: 30 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_013", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Overclock Drain', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'ASIC Meltdown', power: 110, type: ElementalType.Work, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_013": {
    id: "w_013",
    name: "Sparkhound",
    type: ElementalType.Work,
    baseStats: { hp: 58, attack: 50, defense: 34, speed: 46 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Hash Power Surge', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Pickaxe Swing', power: 55, type: ElementalType.Work, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_014": {
    id: "w_014",
    name: "Mossling",
    type: ElementalType.Stake,
    baseStats: { hp: 48, attack: 30, defense: 50, speed: 18 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_158", itemId: "validators_crest" },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Slashing Penalty', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Total Slashing', power: 110, type: ElementalType.Stake, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_015": {
    id: "w_015",
    name: "Driftpup",
    type: ElementalType.Flow,
    baseStats: { hp: 32, attack: 26, defense: 22, speed: 40 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_016", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Liquidity Drain', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Flash Flood Loan', power: 110, type: ElementalType.Flow, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_016": {
    id: "w_016",
    name: "Driftfin",
    type: ElementalType.Flow,
    baseStats: { hp: 56, attack: 46, defense: 38, speed: 64 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Yield Surge', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: 1 } } },
      { level: 38, move: { name: 'Swap Strike', power: 55, type: ElementalType.Flow, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_017": {
    id: "w_017",
    name: "Glimmermoth",
    type: ElementalType.Data,
    baseStats: { hp: 40, attack: 34, defense: 24, speed: 58 },
    yieldXP: 120,
    evolvesTo: { speciesId: "w_159", itemId: "data_fragment" },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Fork', power: 0, type: ElementalType.Data, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Forked', chance: 30 } } },
      { level: 38, move: { name: 'Data Deluge', power: 90, type: ElementalType.Data, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_018": {
    id: "w_018",
    name: "Stoneshell",
    type: ElementalType.Ledger,
    baseStats: { hp: 60, attack: 24, defense: 62, speed: 12 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Audit Exposure', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Entry Strike', power: 55, type: ElementalType.Ledger, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_019": {
    id: "w_019",
    name: "Fernhop",
    type: ElementalType.Stake,
    baseStats: { hp: 38, attack: 26, defense: 34, speed: 36 },
    yieldXP: 60,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Delegate Boost', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Validator Strike', power: 55, type: ElementalType.Stake, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_020": {
    id: "w_020",
    name: "Tricklewing",
    type: ElementalType.Flow,
    baseStats: { hp: 30, attack: 28, defense: 20, speed: 52 },
    yieldXP: 60,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cold Wallet Freeze', power: 0, type: ElementalType.Flow, accuracy: 90, maxPP: 15, statusEffect: { condition: 'FrozenLedger', chance: 30 } } },
      { level: 38, move: { name: 'Current Crash', power: 65, type: ElementalType.Flow, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_021": {
    id: "w_021",
    name: "Cinderpaw",
    type: ElementalType.Work,
    baseStats: { hp: 36, attack: 32, defense: 24, speed: 34 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_022", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Thermal Overload', power: 0, type: ElementalType.Work, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Slashhed', chance: 30 } } },
      { level: 38, move: { name: 'Drill Bit Barrage', power: 65, type: ElementalType.Work, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_022": {
    id: "w_022",
    name: "Bellowmane",
    type: ElementalType.Work,
    baseStats: { hp: 62, attack: 54, defense: 42, speed: 48 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_023", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Overclock Drain', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Furnace Slam', power: 90, type: ElementalType.Work, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_023": {
    id: "w_023",
    name: "Furnace Colossus",
    type: ElementalType.Work,
    baseStats: { hp: 98, attack: 88, defense: 74, speed: 58 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Hash Power Surge', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'ASIC Meltdown', power: 110, type: ElementalType.Work, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_024": {
    id: "w_024",
    name: "Slagfang",
    type: ElementalType.Work,
    baseStats: { hp: 40, attack: 36, defense: 26, speed: 38 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_025", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Thermal Overload', power: 0, type: ElementalType.Work, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Slashhed', chance: 30 } } },
      { level: 38, move: { name: 'Pickaxe Swing', power: 55, type: ElementalType.Work, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_025": {
    id: "w_025",
    name: "Slagmaw Ravager",
    type: ElementalType.Work,
    baseStats: { hp: 70, attack: 66, defense: 48, speed: 54 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Overclock Drain', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Drill Bit Barrage', power: 65, type: ElementalType.Work, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_026": {
    id: "w_026",
    name: "Hearthowl",
    type: ElementalType.Work,
    baseStats: { hp: 64, attack: 50, defense: 52, speed: 44 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Hash Power Surge', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Furnace Slam', power: 90, type: ElementalType.Work, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_027": {
    id: "w_027",
    name: "Timberjaw",
    type: ElementalType.Work,
    baseStats: { hp: 44, attack: 40, defense: 36, speed: 30 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_028", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Thermal Overload', power: 0, type: ElementalType.Work, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Slashhed', chance: 30 } } },
      { level: 38, move: { name: 'ASIC Meltdown', power: 110, type: ElementalType.Work, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_028": {
    id: "w_028",
    name: "Ironbark Warden",
    type: ElementalType.Work,
    baseStats: { hp: 82, attack: 70, defense: 78, speed: 40 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Overclock Drain', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Pickaxe Swing', power: 55, type: ElementalType.Work, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_029": {
    id: "w_029",
    name: "Kindlepup",
    type: ElementalType.Work,
    baseStats: { hp: 26, attack: 22, defense: 18, speed: 32 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_030", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Hash Power Surge', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Drill Bit Barrage', power: 65, type: ElementalType.Work, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_030": {
    id: "w_030",
    name: "Ashwisp",
    type: ElementalType.Work,
    baseStats: { hp: 42, attack: 36, defense: 28, speed: 50 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Thermal Overload', power: 0, type: ElementalType.Work, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Slashhed', chance: 30 } } },
      { level: 38, move: { name: 'Furnace Slam', power: 90, type: ElementalType.Work, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_031": {
    id: "w_031",
    name: "Fieldrunner",
    type: ElementalType.Stake,
    baseStats: { hp: 34, attack: 26, defense: 28, speed: 38 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_032", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Rug Pull', power: 0, type: ElementalType.Stake, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Rugged', chance: 30 } } },
      { level: 38, move: { name: 'Consensus Crush', power: 65, type: ElementalType.Stake, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_032": {
    id: "w_032",
    name: "Harvestmane",
    type: ElementalType.Stake,
    baseStats: { hp: 58, attack: 44, defense: 48, speed: 52 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_033", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Slashing Penalty', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Stake Slam', power: 90, type: ElementalType.Stake, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_033": {
    id: "w_033",
    name: "Granary Titan",
    type: ElementalType.Stake,
    baseStats: { hp: 96, attack: 72, defense: 90, speed: 46 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Delegate Boost', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Total Slashing', power: 110, type: ElementalType.Stake, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_034": {
    id: "w_034",
    name: "Lockhorn",
    type: ElementalType.Stake,
    baseStats: { hp: 46, attack: 34, defense: 44, speed: 26 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_035", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Rug Pull', power: 0, type: ElementalType.Stake, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Rugged', chance: 30 } } },
      { level: 38, move: { name: 'Validator Strike', power: 55, type: ElementalType.Stake, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_035": {
    id: "w_035",
    name: "Bulwark Ram",
    type: ElementalType.Stake,
    baseStats: { hp: 78, attack: 64, defense: 72, speed: 38 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Slashing Penalty', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Consensus Crush', power: 65, type: ElementalType.Stake, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_036": {
    id: "w_036",
    name: "Driftseed",
    type: ElementalType.Stake,
    baseStats: { hp: 40, attack: 30, defense: 34, speed: 44 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_037", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Delegate Boost', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Stake Slam', power: 90, type: ElementalType.Stake, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_037": {
    id: "w_037",
    name: "Coinmoth",
    type: ElementalType.Stake,
    baseStats: { hp: 36, attack: 32, defense: 24, speed: 60 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Rug Pull', power: 0, type: ElementalType.Stake, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Rugged', chance: 30 } } },
      { level: 38, move: { name: 'Total Slashing', power: 110, type: ElementalType.Stake, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_038": {
    id: "w_038",
    name: "Pasturewolf",
    type: ElementalType.Stake,
    baseStats: { hp: 42, attack: 30, defense: 38, speed: 34 },
    yieldXP: 60,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Slashing Penalty', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Validator Strike', power: 55, type: ElementalType.Stake, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_039": {
    id: "w_039",
    name: "Thistlecub",
    type: ElementalType.Stake,
    baseStats: { hp: 38, attack: 32, defense: 36, speed: 30 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_040", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Delegate Boost', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Consensus Crush', power: 65, type: ElementalType.Stake, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_040": {
    id: "w_040",
    name: "Bramblecoat",
    type: ElementalType.Stake,
    baseStats: { hp: 66, attack: 54, defense: 62, speed: 40 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Rug Pull', power: 0, type: ElementalType.Stake, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Rugged', chance: 30 } } },
      { level: 38, move: { name: 'Stake Slam', power: 90, type: ElementalType.Stake, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_041": {
    id: "w_041",
    name: "Latchling",
    type: ElementalType.Ledger,
    baseStats: { hp: 36, attack: 26, defense: 40, speed: 24 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_042", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Immutable Stance', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Block Bash', power: 65, type: ElementalType.Ledger, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_042": {
    id: "w_042",
    name: "Padlock Hound",
    type: ElementalType.Ledger,
    baseStats: { hp: 60, attack: 44, defense: 62, speed: 34 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_043", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Ledger Corruption', power: 0, type: ElementalType.Ledger, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Chain Slam', power: 90, type: ElementalType.Ledger, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_043": {
    id: "w_043",
    name: "Cryptvault Sentinel",
    type: ElementalType.Ledger,
    baseStats: { hp: 92, attack: 76, defense: 96, speed: 38 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Audit Exposure', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Genesis Rewrite', power: 110, type: ElementalType.Ledger, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_044": {
    id: "w_044",
    name: "Whisperkey",
    type: ElementalType.Ledger,
    baseStats: { hp: 38, attack: 30, defense: 36, speed: 46 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_045", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Immutable Stance', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Entry Strike', power: 55, type: ElementalType.Ledger, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_045": {
    id: "w_045",
    name: "Cipherwraith",
    type: ElementalType.Ledger,
    baseStats: { hp: 68, attack: 58, defense: 58, speed: 64 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Ledger Corruption', power: 0, type: ElementalType.Ledger, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Block Bash', power: 65, type: ElementalType.Ledger, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_046": {
    id: "w_046",
    name: "Runehide",
    type: ElementalType.Ledger,
    baseStats: { hp: 62, attack: 36, defense: 68, speed: 22 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Audit Exposure', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Chain Slam', power: 90, type: ElementalType.Ledger, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_047": {
    id: "w_047",
    name: "Seal-pup",
    type: ElementalType.Ledger,
    baseStats: { hp: 50, attack: 38, defense: 46, speed: 40 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Immutable Stance', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Genesis Rewrite', power: 110, type: ElementalType.Ledger, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_048": {
    id: "w_048",
    name: "Tallyfox",
    type: ElementalType.Ledger,
    baseStats: { hp: 34, attack: 30, defense: 34, speed: 42 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_049", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Ledger Corruption', power: 0, type: ElementalType.Ledger, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Entry Strike', power: 55, type: ElementalType.Ledger, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_049": {
    id: "w_049",
    name: "Archivist Fox",
    type: ElementalType.Ledger,
    baseStats: { hp: 64, attack: 56, defense: 56, speed: 60 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Audit Exposure', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Block Bash', power: 65, type: ElementalType.Ledger, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_050": {
    id: "w_050",
    name: "Boltclaw",
    type: ElementalType.Ledger,
    baseStats: { hp: 44, attack: 42, defense: 40, speed: 28 },
    yieldXP: 60,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Immutable Stance', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Chain Slam', power: 90, type: ElementalType.Ledger, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_051": {
    id: "w_051",
    name: "Ripplekit",
    type: ElementalType.Flow,
    baseStats: { hp: 33, attack: 25, defense: 24, speed: 42 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_052", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Liquidity Drain', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Tidal Surge', power: 90, type: ElementalType.Flow, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_052": {
    id: "w_052",
    name: "Wavemane",
    type: ElementalType.Flow,
    baseStats: { hp: 57, attack: 45, defense: 40, speed: 60 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_053", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Yield Surge', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: 1 } } },
      { level: 38, move: { name: 'Flash Flood Loan', power: 110, type: ElementalType.Flow, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_053": {
    id: "w_053",
    name: "Cascade Broker",
    type: ElementalType.Flow,
    baseStats: { hp: 88, attack: 74, defense: 64, speed: 78 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cold Wallet Freeze', power: 0, type: ElementalType.Flow, accuracy: 90, maxPP: 15, statusEffect: { condition: 'FrozenLedger', chance: 30 } } },
      { level: 38, move: { name: 'Swap Strike', power: 55, type: ElementalType.Flow, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_054": {
    id: "w_054",
    name: "Barterfin",
    type: ElementalType.Flow,
    baseStats: { hp: 42, attack: 34, defense: 30, speed: 54 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Liquidity Drain', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Current Crash', power: 65, type: ElementalType.Flow, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_055": {
    id: "w_055",
    name: "Tollhopper",
    type: ElementalType.Flow,
    baseStats: { hp: 46, attack: 30, defense: 42, speed: 32 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_160", itemId: "liquidity_shard" },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Yield Surge', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: 1 } } },
      { level: 38, move: { name: 'Tidal Surge', power: 90, type: ElementalType.Flow, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_056": {
    id: "w_056",
    name: "Confluence Pup",
    type: ElementalType.Flow,
    baseStats: { hp: 38, attack: 30, defense: 32, speed: 44 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_057", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cold Wallet Freeze', power: 0, type: ElementalType.Flow, accuracy: 90, maxPP: 15, statusEffect: { condition: 'FrozenLedger', chance: 30 } } },
      { level: 38, move: { name: 'Flash Flood Loan', power: 110, type: ElementalType.Flow, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_057": {
    id: "w_057",
    name: "Confluence Warden",
    type: ElementalType.Flow,
    baseStats: { hp: 72, attack: 58, defense: 62, speed: 60 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Liquidity Drain', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Swap Strike', power: 55, type: ElementalType.Flow, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_058": {
    id: "w_058",
    name: "Poolskimmer",
    type: ElementalType.Flow,
    baseStats: { hp: 30, attack: 28, defense: 22, speed: 56 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_059", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Yield Surge', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: 1 } } },
      { level: 38, move: { name: 'Current Crash', power: 65, type: ElementalType.Flow, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_059": {
    id: "w_059",
    name: "Deepledger Eel",
    type: ElementalType.Flow,
    baseStats: { hp: 58, attack: 48, defense: 54, speed: 46 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cold Wallet Freeze', power: 0, type: ElementalType.Flow, accuracy: 90, maxPP: 15, statusEffect: { condition: 'FrozenLedger', chance: 30 } } },
      { level: 38, move: { name: 'Tidal Surge', power: 90, type: ElementalType.Flow, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_060": {
    id: "w_060",
    name: "Loonlet",
    type: ElementalType.Flow,
    baseStats: { hp: 34, attack: 26, defense: 26, speed: 46 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_061", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Liquidity Drain', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Flash Flood Loan', power: 110, type: ElementalType.Flow, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_061": {
    id: "w_061",
    name: "Auctioneer Loon",
    type: ElementalType.Flow,
    baseStats: { hp: 60, attack: 48, defense: 40, speed: 64 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Yield Surge', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: 1 } } },
      { level: 38, move: { name: 'Swap Strike', power: 55, type: ElementalType.Flow, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_062": {
    id: "w_062",
    name: "Brinewhisker",
    type: ElementalType.Flow,
    baseStats: { hp: 50, attack: 40, defense: 46, speed: 38 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cold Wallet Freeze', power: 0, type: ElementalType.Flow, accuracy: 90, maxPP: 15, statusEffect: { condition: 'FrozenLedger', chance: 30 } } },
      { level: 38, move: { name: 'Current Crash', power: 65, type: ElementalType.Flow, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_063": {
    id: "w_063",
    name: "Sluicehound",
    type: ElementalType.Flow,
    baseStats: { hp: 48, attack: 42, defense: 44, speed: 34 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Liquidity Drain', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Tidal Surge', power: 90, type: ElementalType.Flow, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_064": {
    id: "w_064",
    name: "Ferrycub",
    type: ElementalType.Flow,
    baseStats: { hp: 44, attack: 34, defense: 38, speed: 48 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Yield Surge', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: 1 } } },
      { level: 38, move: { name: 'Flash Flood Loan', power: 110, type: ElementalType.Flow, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_065": {
    id: "w_065",
    name: "Glitchimp",
    type: ElementalType.Void,
    baseStats: { hp: 36, attack: 32, defense: 28, speed: 48 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_066", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Nullify', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Void Lash', power: 55, type: ElementalType.Void, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_066": {
    id: "w_066",
    name: "Static Howler",
    type: ElementalType.Void,
    baseStats: { hp: 64, attack: 56, defense: 46, speed: 66 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Null Pointer Focus', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Blackhole Pull', power: 65, type: ElementalType.Void, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_067": {
    id: "w_067",
    name: "Unconfirmed Spark",
    type: ElementalType.Void,
    baseStats: { hp: 40, attack: 44, defense: 30, speed: 70 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Corruption', power: 0, type: ElementalType.Void, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Abyssal Strike', power: 90, type: ElementalType.Void, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_068": {
    id: "w_068",
    name: "Cavefang",
    type: ElementalType.Work,
    baseStats: { hp: 44, attack: 40, defense: 34, speed: 36 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_069", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Overclock Drain', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'ASIC Meltdown', power: 110, type: ElementalType.Work, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_069": {
    id: "w_069",
    name: "Deepvein Mole",
    type: ElementalType.Work,
    baseStats: { hp: 54, attack: 42, defense: 52, speed: 24 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Hash Power Surge', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Pickaxe Swing', power: 55, type: ElementalType.Work, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_070": {
    id: "w_070",
    name: "Fluxbat",
    type: ElementalType.Data,
    baseStats: { hp: 34, attack: 30, defense: 26, speed: 54 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_071", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Packet Loss', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Zero-Day Exploit', power: 110, type: ElementalType.Data, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_071": {
    id: "w_071",
    name: "Chaosbat Prime",
    type: ElementalType.Data,
    baseStats: { hp: 62, attack: 54, defense: 42, speed: 82 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cache Boost', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Byte Barrage', power: 55, type: ElementalType.Data, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_072": {
    id: "w_072",
    name: "Orphan Byte",
    type: ElementalType.Data,
    baseStats: { hp: 38, attack: 32, defense: 30, speed: 50 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Fork', power: 0, type: ElementalType.Data, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Forked', chance: 30 } } },
      { level: 38, move: { name: 'Query Strike', power: 65, type: ElementalType.Data, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_073": {
    id: "w_073",
    name: "Rustling Wraith",
    type: ElementalType.Void,
    baseStats: { hp: 46, attack: 38, defense: 40, speed: 46 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_161", itemId: "void_crystal" },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Nullify', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Total Erasure', power: 110, type: ElementalType.Void, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_074": {
    id: "w_074",
    name: "Emberdregs",
    type: ElementalType.Work,
    baseStats: { hp: 40, attack: 36, defense: 32, speed: 30 },
    yieldXP: 60,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Thermal Overload', power: 0, type: ElementalType.Work, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Slashhed', chance: 30 } } },
      { level: 38, move: { name: 'Drill Bit Barrage', power: 65, type: ElementalType.Work, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_075": {
    id: "w_075",
    name: "Splinterling",
    type: ElementalType.Data,
    baseStats: { hp: 32, attack: 26, defense: 24, speed: 44 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_076", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Packet Loss', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Data Deluge', power: 90, type: ElementalType.Data, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_076": {
    id: "w_076",
    name: "Fracture Fox",
    type: ElementalType.Data,
    baseStats: { hp: 56, attack: 46, defense: 38, speed: 64 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_077", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cache Boost', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Zero-Day Exploit', power: 110, type: ElementalType.Data, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_077": {
    id: "w_077",
    name: "Parallel Prime",
    type: ElementalType.Data,
    baseStats: { hp: 86, attack: 76, defense: 62, speed: 86 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Fork', power: 0, type: ElementalType.Data, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Forked', chance: 30 } } },
      { level: 38, move: { name: 'Byte Barrage', power: 55, type: ElementalType.Data, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_078": {
    id: "w_078",
    name: "Windshard",
    type: ElementalType.Data,
    baseStats: { hp: 42, attack: 36, defense: 30, speed: 68 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Packet Loss', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Query Strike', power: 65, type: ElementalType.Data, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_079": {
    id: "w_079",
    name: "Ropewalker Pup",
    type: ElementalType.Data,
    baseStats: { hp: 38, attack: 32, defense: 34, speed: 46 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cache Boost', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Data Deluge', power: 90, type: ElementalType.Data, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_080": {
    id: "w_080",
    name: "Ropewalker Sentinel",
    type: ElementalType.Data,
    baseStats: { hp: 70, attack: 58, defense: 60, speed: 58 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Fork', power: 0, type: ElementalType.Data, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Forked', chance: 30 } } },
      { level: 38, move: { name: 'Zero-Day Exploit', power: 110, type: ElementalType.Data, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_081": {
    id: "w_081",
    name: "Meshhound",
    type: ElementalType.Data,
    baseStats: { hp: 44, attack: 34, defense: 36, speed: 52 },
    yieldXP: 60,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Packet Loss', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Byte Barrage', power: 55, type: ElementalType.Data, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_082": {
    id: "w_082",
    name: "Latency Cub",
    type: ElementalType.Data,
    baseStats: { hp: 48, attack: 30, defense: 44, speed: 20 },
    yieldXP: 120,
    evolvesTo: { speciesId: "w_083", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cache Boost', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Query Strike', power: 65, type: ElementalType.Data, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_083": {
    id: "w_083",
    name: "Throughput Drake",
    type: ElementalType.Data,
    baseStats: { hp: 66, attack: 68, defense: 48, speed: 72 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Fork', power: 0, type: ElementalType.Data, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Forked', chance: 30 } } },
      { level: 38, move: { name: 'Data Deluge', power: 90, type: ElementalType.Data, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_084": {
    id: "w_084",
    name: "Shardsplitter",
    type: ElementalType.Data,
    baseStats: { hp: 50, attack: 40, defense: 46, speed: 40 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_085", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Packet Loss', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Zero-Day Exploit', power: 110, type: ElementalType.Data, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_085": {
    id: "w_085",
    name: "Shardweave Colossus",
    type: ElementalType.Data,
    baseStats: { hp: 90, attack: 78, defense: 80, speed: 52 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cache Boost', power: 0, type: ElementalType.Data, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Byte Barrage', power: 55, type: ElementalType.Data, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_086": {
    id: "w_086",
    name: "Consensus Moth",
    type: ElementalType.Data,
    baseStats: { hp: 40, attack: 32, defense: 36, speed: 48 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Fork', power: 0, type: ElementalType.Data, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Forked', chance: 30 } } },
      { level: 38, move: { name: 'Query Strike', power: 65, type: ElementalType.Data, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_087": {
    id: "w_087",
    name: "Mistkit",
    type: ElementalType.Void,
    baseStats: { hp: 34, attack: 28, defense: 26, speed: 40 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_088", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Null Pointer Focus', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Void Lash', power: 55, type: ElementalType.Void, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_088": {
    id: "w_088",
    name: "Foglurk",
    type: ElementalType.Void,
    baseStats: { hp: 58, attack: 48, defense: 42, speed: 54 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_089", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Corruption', power: 0, type: ElementalType.Void, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Blackhole Pull', power: 65, type: ElementalType.Void, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_089": {
    id: "w_089",
    name: "Veiled Sovereign",
    type: ElementalType.Void,
    baseStats: { hp: 90, attack: 74, defense: 72, speed: 62 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Nullify', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Abyssal Strike', power: 90, type: ElementalType.Void, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_090": {
    id: "w_090",
    name: "Maskmoth",
    type: ElementalType.Void,
    baseStats: { hp: 38, attack: 32, defense: 30, speed: 56 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Null Pointer Focus', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Total Erasure', power: 110, type: ElementalType.Void, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_091": {
    id: "w_091",
    name: "Hushpup",
    type: ElementalType.Void,
    baseStats: { hp: 36, attack: 30, defense: 30, speed: 38 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_092", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Corruption', power: 0, type: ElementalType.Void, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Void Lash', power: 55, type: ElementalType.Void, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_092": {
    id: "w_092",
    name: "Hushwolf",
    type: ElementalType.Void,
    baseStats: { hp: 66, attack: 56, defense: 56, speed: 52 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Nullify', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Blackhole Pull', power: 65, type: ElementalType.Void, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_093": {
    id: "w_093",
    name: "Concealer Crab",
    type: ElementalType.Void,
    baseStats: { hp: 52, attack: 36, defense: 58, speed: 22 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_094", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Null Pointer Focus', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Abyssal Strike', power: 90, type: ElementalType.Void, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_094": {
    id: "w_094",
    name: "Wraith Egret",
    type: ElementalType.Void,
    baseStats: { hp: 46, attack: 40, defense: 38, speed: 58 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Corruption', power: 0, type: ElementalType.Void, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Total Erasure', power: 110, type: ElementalType.Void, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_095": {
    id: "w_095",
    name: "Bogwatch",
    type: ElementalType.Void,
    baseStats: { hp: 44, attack: 32, defense: 44, speed: 28 },
    yieldXP: 60,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Nullify', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Void Lash', power: 55, type: ElementalType.Void, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_096": {
    id: "w_096",
    name: "Shrouded Cub",
    type: ElementalType.Void,
    baseStats: { hp: 40, attack: 32, defense: 36, speed: 40 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_097", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Null Pointer Focus', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Blackhole Pull', power: 65, type: ElementalType.Void, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_097": {
    id: "w_097",
    name: "Shrouded Elder",
    type: ElementalType.Void,
    baseStats: { hp: 74, attack: 58, defense: 66, speed: 54 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Corruption', power: 0, type: ElementalType.Void, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Abyssal Strike', power: 90, type: ElementalType.Void, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_098": {
    id: "w_098",
    name: "Silt Serpent",
    type: ElementalType.Void,
    baseStats: { hp: 48, attack: 42, defense: 40, speed: 44 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Nullify', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Total Erasure', power: 110, type: ElementalType.Void, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_099": {
    id: "w_099",
    name: "Thornvote",
    type: ElementalType.Faith,
    baseStats: { hp: 36, attack: 28, defense: 30, speed: 36 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_100", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Vote of No Confidence', power: 0, type: ElementalType.Faith, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Governance Strike', power: 55, type: ElementalType.Faith, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_100": {
    id: "w_100",
    name: "Councilmane",
    type: ElementalType.Faith,
    baseStats: { hp: 60, attack: 46, defense: 50, speed: 48 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_101", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Community Rally', power: 0, type: ElementalType.Faith, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Quorum Call', power: 65, type: ElementalType.Faith, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_101": {
    id: "w_101",
    name: "Canopy Convener",
    type: ElementalType.Faith,
    baseStats: { hp: 92, attack: 72, defense: 86, speed: 50 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Crisis of Faith', power: 0, type: ElementalType.Faith, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Reorg\'d', chance: 30 } } },
      { level: 38, move: { name: 'Consensus Wave', power: 90, type: ElementalType.Faith, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_102": {
    id: "w_102",
    name: "Choir Sparrow",
    type: ElementalType.Faith,
    baseStats: { hp: 36, attack: 30, defense: 28, speed: 54 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Vote of No Confidence', power: 0, type: ElementalType.Faith, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Unanimous Verdict', power: 110, type: ElementalType.Faith, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_103": {
    id: "w_103",
    name: "Handclasp Pup",
    type: ElementalType.Faith,
    baseStats: { hp: 38, attack: 30, defense: 34, speed: 36 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_104", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Community Rally', power: 0, type: ElementalType.Faith, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Governance Strike', power: 55, type: ElementalType.Faith, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_104": {
    id: "w_104",
    name: "Handclasp Warden",
    type: ElementalType.Faith,
    baseStats: { hp: 70, attack: 54, defense: 64, speed: 46 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Crisis of Faith', power: 0, type: ElementalType.Faith, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Reorg\'d', chance: 30 } } },
      { level: 38, move: { name: 'Quorum Call', power: 65, type: ElementalType.Faith, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_105": {
    id: "w_105",
    name: "Quorum Vole",
    type: ElementalType.Faith,
    baseStats: { hp: 34, attack: 26, defense: 32, speed: 30 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Vote of No Confidence', power: 0, type: ElementalType.Faith, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Consensus Wave', power: 90, type: ElementalType.Faith, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_106": {
    id: "w_106",
    name: "Whisperroot",
    type: ElementalType.Faith,
    baseStats: { hp: 50, attack: 38, defense: 48, speed: 38 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Community Rally', power: 0, type: ElementalType.Faith, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Unanimous Verdict', power: 110, type: ElementalType.Faith, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_107": {
    id: "w_107",
    name: "Bannerhawk",
    type: ElementalType.Faith,
    baseStats: { hp: 42, attack: 36, defense: 36, speed: 50 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_108", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Crisis of Faith', power: 0, type: ElementalType.Faith, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Reorg\'d', chance: 30 } } },
      { level: 38, move: { name: 'Governance Strike', power: 55, type: ElementalType.Faith, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_108": {
    id: "w_108",
    name: "Consensus Elder",
    type: ElementalType.Faith,
    baseStats: { hp: 64, attack: 48, defense: 62, speed: 32 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Vote of No Confidence', power: 0, type: ElementalType.Faith, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Quorum Call', power: 65, type: ElementalType.Faith, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_109": {
    id: "w_109",
    name: "Kinship Cub",
    type: ElementalType.Faith,
    baseStats: { hp: 32, attack: 26, defense: 28, speed: 34 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_110", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Community Rally', power: 0, type: ElementalType.Faith, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Consensus Wave', power: 90, type: ElementalType.Faith, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_110": {
    id: "w_110",
    name: "Rootbind Serpent",
    type: ElementalType.Faith,
    baseStats: { hp: 54, attack: 40, defense: 50, speed: 30 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Crisis of Faith', power: 0, type: ElementalType.Faith, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Reorg\'d', chance: 30 } } },
      { level: 38, move: { name: 'Unanimous Verdict', power: 110, type: ElementalType.Faith, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_111": {
    id: "w_111",
    name: "Causewing",
    type: ElementalType.Nexus,
    baseStats: { hp: 34, attack: 28, defense: 26, speed: 46 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_112", level: 16 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Bandwidth Choke', power: 0, type: ElementalType.Nexus, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Bridge Bolt', power: 55, type: ElementalType.Nexus, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_112": {
    id: "w_112",
    name: "Spanwolf",
    type: ElementalType.Nexus,
    baseStats: { hp: 58, attack: 48, defense: 44, speed: 64 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_113", level: 34 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Bridge Reinforce', power: 0, type: ElementalType.Nexus, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Relay Rush', power: 65, type: ElementalType.Nexus, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_113": {
    id: "w_113",
    name: "Archway Sovereign",
    type: ElementalType.Nexus,
    baseStats: { hp: 94, attack: 78, defense: 80, speed: 66 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Distributed Denial', power: 0, type: ElementalType.Nexus, accuracy: 90, maxPP: 15, statusEffect: { condition: 'DDoSd', chance: 30 } } },
      { level: 38, move: { name: 'Cross-Chain Crash', power: 90, type: ElementalType.Nexus, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_114": {
    id: "w_114",
    name: "Portcub",
    type: ElementalType.Nexus,
    baseStats: { hp: 38, attack: 30, defense: 32, speed: 48 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_115", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Bandwidth Choke', power: 0, type: ElementalType.Nexus, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Network Collapse', power: 110, type: ElementalType.Nexus, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_115": {
    id: "w_115",
    name: "Portmaster Hound",
    type: ElementalType.Nexus,
    baseStats: { hp: 72, attack: 58, defense: 60, speed: 64 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Bridge Reinforce', power: 0, type: ElementalType.Nexus, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Bridge Bolt', power: 55, type: ElementalType.Nexus, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_116": {
    id: "w_116",
    name: "Cablewalker",
    type: ElementalType.Nexus,
    baseStats: { hp: 50, attack: 44, defense: 46, speed: 52 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Distributed Denial', power: 0, type: ElementalType.Nexus, accuracy: 90, maxPP: 15, statusEffect: { condition: 'DDoSd', chance: 30 } } },
      { level: 38, move: { name: 'Relay Rush', power: 65, type: ElementalType.Nexus, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_117": {
    id: "w_117",
    name: "Threshold Moth",
    type: ElementalType.Nexus,
    baseStats: { hp: 40, attack: 32, defense: 34, speed: 56 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Bandwidth Choke', power: 0, type: ElementalType.Nexus, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Cross-Chain Crash', power: 90, type: ElementalType.Nexus, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_118": {
    id: "w_118",
    name: "Toll Serpent",
    type: ElementalType.Nexus,
    baseStats: { hp: 48, attack: 38, defense: 46, speed: 34 },
    yieldXP: 90,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Bridge Reinforce', power: 0, type: ElementalType.Nexus, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Network Collapse', power: 110, type: ElementalType.Nexus, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_119": {
    id: "w_119",
    name: "Signal Gull",
    type: ElementalType.Nexus,
    baseStats: { hp: 36, attack: 32, defense: 30, speed: 58 },
    yieldXP: 60,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Distributed Denial', power: 0, type: ElementalType.Nexus, accuracy: 90, maxPP: 15, statusEffect: { condition: 'DDoSd', chance: 30 } } },
      { level: 38, move: { name: 'Bridge Bolt', power: 55, type: ElementalType.Nexus, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_120": {
    id: "w_120",
    name: "Windward Pup",
    type: ElementalType.Nexus,
    baseStats: { hp: 32, attack: 26, defense: 26, speed: 42 },
    yieldXP: 60,
    evolvesTo: { speciesId: "w_121", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Bandwidth Choke', power: 0, type: ElementalType.Nexus, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Relay Rush', power: 65, type: ElementalType.Nexus, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_121": {
    id: "w_121",
    name: "Anchor Colossus",
    type: ElementalType.Nexus,
    baseStats: { hp: 88, attack: 76, defense: 84, speed: 36 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Bridge Reinforce', power: 0, type: ElementalType.Nexus, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Cross-Chain Crash', power: 90, type: ElementalType.Nexus, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_122": {
    id: "w_122",
    name: "Crossing Wisp",
    type: ElementalType.Nexus,
    baseStats: { hp: 38, attack: 30, defense: 28, speed: 60 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Distributed Denial', power: 0, type: ElementalType.Nexus, accuracy: 90, maxPP: 15, statusEffect: { condition: 'DDoSd', chance: 30 } } },
      { level: 38, move: { name: 'Network Collapse', power: 110, type: ElementalType.Nexus, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_123": {
    id: "w_123",
    name: "Scargrowl",
    type: ElementalType.Void,
    baseStats: { hp: 56, attack: 50, defense: 44, speed: 46 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Null Pointer Focus', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Void Lash', power: 55, type: ElementalType.Void, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_124": {
    id: "w_124",
    name: "Petrified Howler",
    type: ElementalType.Ledger,
    baseStats: { hp: 72, attack: 54, defense: 80, speed: 30 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Ledger Corruption', power: 0, type: ElementalType.Ledger, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Genesis Rewrite', power: 110, type: ElementalType.Ledger, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_125": {
    id: "w_125",
    name: "Forkspawn",
    type: ElementalType.Void,
    baseStats: { hp: 48, attack: 44, defense: 38, speed: 48 },
    yieldXP: 120,
    evolvesTo: { speciesId: "w_126", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Corruption', power: 0, type: ElementalType.Void, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Blackhole Pull', power: 65, type: ElementalType.Void, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_126": {
    id: "w_126",
    name: "Forkspawn Ravager",
    type: ElementalType.Void,
    baseStats: { hp: 80, attack: 74, defense: 58, speed: 64 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Nullify', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Abyssal Strike', power: 90, type: ElementalType.Void, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_127": {
    id: "w_127",
    name: "Relicfang",
    type: ElementalType.Work,
    baseStats: { hp: 64, attack: 56, defense: 62, speed: 38 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Overclock Drain', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Furnace Slam', power: 90, type: ElementalType.Work, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_128": {
    id: "w_128",
    name: "Cindergeist",
    type: ElementalType.Work,
    baseStats: { hp: 58, attack: 52, defense: 46, speed: 56 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Hash Power Surge', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'ASIC Meltdown', power: 110, type: ElementalType.Work, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_129": {
    id: "w_129",
    name: "Ledgerbone Wyrm",
    type: ElementalType.Ledger,
    baseStats: { hp: 84, attack: 62, defense: 88, speed: 34 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Audit Exposure', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Entry Strike', power: 55, type: ElementalType.Ledger, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_130": {
    id: "w_130",
    name: "Warscar Titan",
    type: ElementalType.Work,
    baseStats: { hp: 100, attack: 90, defense: 92, speed: 40 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Thermal Overload', power: 0, type: ElementalType.Work, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Slashhed', chance: 30 } } },
      { level: 38, move: { name: 'Pickaxe Swing', power: 55, type: ElementalType.Work, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_131": {
    id: "w_131",
    name: "Nullhound",
    type: ElementalType.Void,
    baseStats: { hp: 62, attack: 58, defense: 50, speed: 60 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Null Pointer Focus', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Total Erasure', power: 110, type: ElementalType.Void, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_132": {
    id: "w_132",
    name: "Grimledger Wraith",
    type: ElementalType.Void,
    baseStats: { hp: 70, attack: 60, defense: 64, speed: 58 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Chain Corruption', power: 0, type: ElementalType.Void, accuracy: 90, maxPP: 15, statusEffect: { condition: 'BadBlock', chance: 30 } } },
      { level: 38, move: { name: 'Void Lash', power: 55, type: ElementalType.Void, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_133": {
    id: "w_133",
    name: "Skywatch Pup",
    type: ElementalType.Oracle,
    baseStats: { hp: 40, attack: 32, defense: 34, speed: 48 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_134", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Oracle, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Oracle, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Oracle, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Feed Manipulation', power: 0, type: ElementalType.Oracle, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Prophecy Strike', power: 55, type: ElementalType.Oracle, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_134": {
    id: "w_134",
    name: "Skywatch Seer",
    type: ElementalType.Oracle,
    baseStats: { hp: 78, attack: 66, defense: 64, speed: 72 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Oracle, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Oracle, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Oracle, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Foresight', power: 0, type: ElementalType.Oracle, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: 1 } } },
      { level: 38, move: { name: 'Price Feed Surge', power: 65, type: ElementalType.Oracle, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_135": {
    id: "w_135",
    name: "Farseer Owl",
    type: ElementalType.Oracle,
    baseStats: { hp: 56, attack: 46, defense: 52, speed: 58 },
    yieldXP: 120,
    evolvesTo: { speciesId: "w_162", itemId: "oracle_lens" },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Oracle, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Oracle, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Oracle, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Oracle Confusion', power: 0, type: ElementalType.Oracle, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Forked', chance: 30 } } },
      { level: 38, move: { name: 'Truth Beam', power: 90, type: ElementalType.Oracle, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_136": {
    id: "w_136",
    name: "Truthglass Moth",
    type: ElementalType.Oracle,
    baseStats: { hp: 44, attack: 38, defense: 36, speed: 60 },
    yieldXP: 90,
    evolvesTo: { speciesId: "w_137", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Oracle, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Oracle, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Oracle, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Feed Manipulation', power: 0, type: ElementalType.Oracle, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Absolute Certainty', power: 110, type: ElementalType.Oracle, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_137": {
    id: "w_137",
    name: "Mirrorfang",
    type: ElementalType.Oracle,
    baseStats: { hp: 58, attack: 50, defense: 48, speed: 54 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Oracle, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Oracle, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Oracle, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Foresight', power: 0, type: ElementalType.Oracle, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: 1 } } },
      { level: 38, move: { name: 'Prophecy Strike', power: 55, type: ElementalType.Oracle, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_138": {
    id: "w_138",
    name: "Prophetic Ram",
    type: ElementalType.Oracle,
    baseStats: { hp: 62, attack: 54, defense: 58, speed: 40 },
    yieldXP: 120,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Oracle, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Oracle, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Oracle, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Oracle Confusion', power: 0, type: ElementalType.Oracle, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Forked', chance: 30 } } },
      { level: 38, move: { name: 'Price Feed Surge', power: 65, type: ElementalType.Oracle, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_139": {
    id: "w_139",
    name: "Beaconhound",
    type: ElementalType.Oracle,
    baseStats: { hp: 60, attack: 56, defense: 50, speed: 52 },
    yieldXP: 120,
    evolvesTo: { speciesId: "w_140", level: 18 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Oracle, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Oracle, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Oracle, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Feed Manipulation', power: 0, type: ElementalType.Oracle, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Truth Beam', power: 90, type: ElementalType.Oracle, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_140": {
    id: "w_140",
    name: "Skyledger Colossus",
    type: ElementalType.Oracle,
    baseStats: { hp: 96, attack: 82, defense: 90, speed: 58 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Oracle, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Oracle, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Oracle, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Foresight', power: 0, type: ElementalType.Oracle, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: 1 } } },
      { level: 38, move: { name: 'Absolute Certainty', power: 110, type: ElementalType.Oracle, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_141": {
    id: "w_141",
    name: "Farwander",
    type: ElementalType.Nexus,
    baseStats: { hp: 68, attack: 58, defense: 60, speed: 62 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Bandwidth Choke', power: 0, type: ElementalType.Nexus, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Bridge Bolt', power: 55, type: ElementalType.Nexus, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_142": {
    id: "w_142",
    name: "Nomad Ember",
    type: ElementalType.Work,
    baseStats: { hp: 64, attack: 60, defense: 48, speed: 66 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Overclock Drain', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Drill Bit Barrage', power: 65, type: ElementalType.Work, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_143": {
    id: "w_143",
    name: "Quietkeep",
    type: ElementalType.Void,
    baseStats: { hp: 66, attack: 50, defense: 62, speed: 50 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Nullify', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Blackhole Pull', power: 65, type: ElementalType.Void, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_144": {
    id: "w_144",
    name: "Lastlight Fox",
    type: ElementalType.Oracle,
    baseStats: { hp: 60, attack: 54, defense: 46, speed: 70 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Oracle, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Oracle, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Oracle, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Oracle Confusion', power: 0, type: ElementalType.Oracle, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Forked', chance: 30 } } },
      { level: 38, move: { name: 'Prophecy Strike', power: 55, type: ElementalType.Oracle, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_145": {
    id: "w_145",
    name: "Cronos Alpha",
    type: ElementalType.Work,
    baseStats: { hp: 110, attack: 100, defense: 90, speed: 90 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Work, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Work, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Work, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Hash Power Surge', power: 0, type: ElementalType.Work, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 38, move: { name: 'Furnace Slam', power: 90, type: ElementalType.Work, accuracy: 85, maxPP: 10 } }
    ]
  },
  "w_146": {
    id: "w_146",
    name: "Cronos Beta",
    type: ElementalType.Stake,
    baseStats: { hp: 110, attack: 90, defense: 100, speed: 90 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Slashing Penalty', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: -1 } } },
      { level: 38, move: { name: 'Total Slashing', power: 110, type: ElementalType.Stake, accuracy: 75, maxPP: 5 } }
    ]
  },
  "w_147": {
    id: "w_147",
    name: "Cronos Gamma",
    type: ElementalType.Flow,
    baseStats: { hp: 110, attack: 90, defense: 90, speed: 100 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Cold Wallet Freeze', power: 0, type: ElementalType.Flow, accuracy: 90, maxPP: 15, statusEffect: { condition: 'FrozenLedger', chance: 30 } } },
      { level: 38, move: { name: 'Swap Strike', power: 55, type: ElementalType.Flow, accuracy: 100, maxPP: 20 } }
    ]
  },
  "w_148": {
    id: "w_148",
    name: "Aurelia",
    type: ElementalType.Flow,
    baseStats: { hp: 100, attack: 85, defense: 95, speed: 95 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Liquidity Drain', power: 0, type: ElementalType.Flow, accuracy: 100, maxPP: 20, statMod: { stat: 'speed', amount: -1 } } },
      { level: 38, move: { name: 'Current Crash', power: 65, type: ElementalType.Flow, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_149": {
    id: "w_149",
    name: "Solidus",
    type: ElementalType.Ledger,
    baseStats: { hp: 100, attack: 95, defense: 95, speed: 85 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Immutable Stance', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 38, move: { name: 'Block Bash', power: 65, type: ElementalType.Ledger, accuracy: 95, maxPP: 15 } }
    ]
  },
  "w_150": {
    id: "w_150",
    name: "Aeon",
    type: ElementalType.Nexus,
    baseStats: { hp: 120, attack: 110, defense: 110, speed: 110 },
    yieldXP: 180,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Nexus, accuracy: 100, maxPP: 35 } },
      { level: 5, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Nexus, accuracy: 95, maxPP: 20 } },
      { level: 12, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Nexus, accuracy: 90, maxPP: 10 } },
      { level: 20, move: { name: 'Wrapped Form', power: 0, type: ElementalType.Nexus, accuracy: 100, maxPP: 5 } }
    ],
    lore: "Warden of the Hidden Bridge. Aeon can wrap itself in a borrowed type for a single turn, gaining that type's own strength against it."
  },
  "w_151": {
    id: "w_151",
    name: "Fee Burner",
    type: ElementalType.Ledger,
    baseStats: { hp: 62, attack: 72, defense: 58, speed: 66 },
    yieldXP: 70,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Ledger, accuracy: 100, maxPP: 35 } },
      { level: 7, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Ledger, accuracy: 95, maxPP: 20 } },
      { level: 15, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Ledger, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Audit Exposure', power: 0, type: ElementalType.Ledger, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 38, move: { name: 'Chain Slam', power: 90, type: ElementalType.Ledger, accuracy: 85, maxPP: 10 } }
    ],
    lore: "It devours a sliver of every transaction that passes near it, growing stronger as the chain grows busier."
  },
  "w_152": {
    id: "w_152",
    name: "Faucet Pup",
    type: ElementalType.Faith,
    baseStats: { hp: 50, attack: 44, defense: 50, speed: 54 },
    yieldXP: 55,
    evolvesTo: { speciesId: "w_153", level: 20 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 8, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 17, move: { name: 'Crisis of Faith', power: 0, type: ElementalType.Faith, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Reorg\'d', chance: 30 } } }
    ],
    lore: "Testnet lore says it hatched from the very first faucet drip. It never asks for more than it needs."
  },
  "w_153": {
    id: "w_153",
    name: "Faucet Warden",
    type: ElementalType.Faith,
    baseStats: { hp: 79, attack: 71, defense: 79, speed: 82 },
    yieldXP: 112,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Faith, accuracy: 100, maxPP: 35 } },
      { level: 8, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Faith, accuracy: 95, maxPP: 20 } },
      { level: 20, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Faith, accuracy: 90, maxPP: 10 } },
      { level: 28, move: { name: 'Community Rally', power: 0, type: ElementalType.Faith, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } },
      { level: 40, move: { name: 'Unanimous Verdict', power: 110, type: ElementalType.Faith, accuracy: 75, maxPP: 5 } }
    ],
    lore: "It guards the old testnet faucets, distributing what's left to any Soul Wolf who genuinely needs it."
  },
  "w_154": {
    id: "w_154",
    name: "Slippage Wisp",
    type: ElementalType.Void,
    baseStats: { hp: 56, attack: 82, defense: 50, speed: 92 },
    yieldXP: 96,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 10, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 18, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 26, move: { name: 'Nullify', power: 0, type: ElementalType.Void, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: -1 } } },
      { level: 39, move: { name: 'Blackhole Pull', power: 65, type: ElementalType.Void, accuracy: 95, maxPP: 15 } }
    ],
    lore: "It lives in the gap between the price you expected and the price you got. Rare, quick, and easy to lose track of."
  },
  "w_155": {
    id: "w_155",
    name: "Genesis Wyrm",
    type: ElementalType.Genesis,
    baseStats: { hp: 130, attack: 120, defense: 120, speed: 115 },
    yieldXP: 220,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Genesis, accuracy: 100, maxPP: 35 } },
      { level: 10, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Genesis, accuracy: 95, maxPP: 20 } },
      { level: 25, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Genesis, accuracy: 90, maxPP: 10 } },
      { level: 40, move: { name: 'Genesis Block', power: 120, type: ElementalType.Genesis, accuracy: 95, maxPP: 5 } }
    ],
    lore: "The very first block, given form. Every chain in the Chainverse traces its history back to something like this."
  },
  "w_156": {
    id: "w_156",
    name: "Shitpost Pup",
    type: ElementalType.Meme,
    baseStats: { hp: 48, attack: 58, defense: 38, speed: 60 },
    yieldXP: 58,
    evolvesTo: { speciesId: "w_157", level: 19 },
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Meme, accuracy: 100, maxPP: 35 } },
      { level: 6, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Meme, accuracy: 95, maxPP: 20 } },
      { level: 14, move: { name: 'Shitpost Slam', power: 55, type: ElementalType.Meme, accuracy: 100, maxPP: 20 } }
    ],
    lore: "It spreads faster than anyone can fact-check it. Nobody's sure who made the first one."
  },
  "w_157": {
    id: "w_157",
    name: "Viral Alpha",
    type: ElementalType.Meme,
    baseStats: { hp: 74, attack: 88, defense: 60, speed: 92 },
    yieldXP: 118,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Meme, accuracy: 100, maxPP: 35 } },
      { level: 6, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Meme, accuracy: 95, maxPP: 20 } },
      { level: 14, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Meme, accuracy: 90, maxPP: 10 } },
      { level: 24, move: { name: 'Hype Train', power: 0, type: ElementalType.Meme, accuracy: 100, maxPP: 20, statMod: { stat: 'attack', amount: 1 } } },
      { level: 32, move: { name: 'Rug Pull Meme', power: 0, type: ElementalType.Meme, accuracy: 90, maxPP: 15, statusEffect: { condition: 'Rugged', chance: 30 } } },
      { level: 42, move: { name: 'To The Moon', power: 90, type: ElementalType.Meme, accuracy: 85, maxPP: 10 } }
    ],
    lore: "It doesn't need to be good. It just needs everyone looking at it at the same time."
  },
  "w_158": {
    id: "w_158",
    name: "Mosswarden",
    type: ElementalType.Stake,
    baseStats: { hp: 76, attack: 58, defense: 92, speed: 34 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Stake, accuracy: 100, maxPP: 35 } },
      { level: 1, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Stake, accuracy: 95, maxPP: 20 } },
      { level: 1, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Stake, accuracy: 90, maxPP: 10 } },
      { level: 1, move: { name: 'Immutable Stance', power: 0, type: ElementalType.Stake, accuracy: 100, maxPP: 20, statMod: { stat: 'defense', amount: 1 } } }
    ],
    lore: "A validator's crest fused to its shell overnight. It hasn't moved from its post since."
  },
  "w_159": {
    id: "w_159",
    name: "Glimmerwyrm",
    type: ElementalType.Data,
    baseStats: { hp: 62, attack: 68, defense: 48, speed: 90 },
    yieldXP: 170,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Data, accuracy: 100, maxPP: 35 } },
      { level: 1, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Data, accuracy: 95, maxPP: 20 } },
      { level: 1, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Data, accuracy: 90, maxPP: 10 } },
      { level: 1, move: { name: 'Zero-Day Exploit', power: 110, type: ElementalType.Data, accuracy: 75, maxPP: 5 } }
    ],
    lore: "The fragment it swallowed rewrote something fundamental. It doesn't fly in straight lines anymore."
  },
  "w_160": {
    id: "w_160",
    name: "Tollbreaker",
    type: ElementalType.Flow,
    baseStats: { hp: 68, attack: 56, defense: 70, speed: 58 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Flow, accuracy: 100, maxPP: 35 } },
      { level: 1, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Flow, accuracy: 95, maxPP: 20 } },
      { level: 1, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Flow, accuracy: 90, maxPP: 10 } },
      { level: 1, move: { name: 'Flash Flood Loan', power: 110, type: ElementalType.Flow, accuracy: 75, maxPP: 5 } }
    ],
    lore: "No toll survives it twice. The shard let it stop asking permission from the pools it crosses."
  },
  "w_161": {
    id: "w_161",
    name: "Hollow Wraith",
    type: ElementalType.Void,
    baseStats: { hp: 66, attack: 66, defense: 62, speed: 72 },
    yieldXP: 150,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Void, accuracy: 100, maxPP: 35 } },
      { level: 1, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Void, accuracy: 95, maxPP: 20 } },
      { level: 1, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Void, accuracy: 90, maxPP: 10 } },
      { level: 1, move: { name: 'Total Erasure', power: 110, type: ElementalType.Void, accuracy: 75, maxPP: 5 } }
    ],
    lore: "The crystal didn't fill the hole in it. It just made the hole load-bearing."
  },
  "w_162": {
    id: "w_162",
    name: "Farseer Prophet",
    type: ElementalType.Oracle,
    baseStats: { hp: 78, attack: 62, defense: 74, speed: 76 },
    yieldXP: 170,
    levelupMoves: [
      { level: 1, move: { name: 'Basic Node Strike', power: 30, type: ElementalType.Oracle, accuracy: 100, maxPP: 35 } },
      { level: 1, move: { name: 'Enhanced Network Attack', power: 50, type: ElementalType.Oracle, accuracy: 95, maxPP: 20 } },
      { level: 1, move: { name: 'Protocol Breach', power: 80, type: ElementalType.Oracle, accuracy: 90, maxPP: 10 } },
      { level: 1, move: { name: 'Absolute Certainty', power: 110, type: ElementalType.Oracle, accuracy: 75, maxPP: 5 } }
    ],
    lore: "Through the lens it no longer predicts prices. It just states them, slightly before they happen."
  },
};

export function instantiateWildWolfie(speciesId: string, level: number): Wolfie {
  const species = WOLFIE_DATABASE[speciesId];
  if (!species) throw new Error(`Species ID ${speciesId} not found`);
  return new Wolfie(species, level);
}

