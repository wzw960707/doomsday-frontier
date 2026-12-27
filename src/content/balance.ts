export const balance = {
  step: 1 / 30,
  wave: 20,
  cap: 145,
  wall: 710,
  width: 600,
  engageY: 48,
  spawn: 2.25,
  /** Enemies need a short, readable opening before the first draft can interrupt play. */
  firstDraftAt: 8.5,
  /** The old curve let a single opening pack produce six drafts in twelve seconds. */
  draftXp: (l: number) => Math.floor(15 + l * 2 + l ** 1.15),
  levelXp: (l: number) => Math.round(120 + l ** 1.35 * 35),
  hp: (rank: number, wave: number) => 1 + 0.029 * rank + 0.00014 * rank * rank + 0.045 * (wave - 1),
  density: (rank: number, wave: number) => Math.min(8, 0.94 + 0.011 * rank + 0.097 * wave),
  hit: (rank: number, wave: number) => 1 + rank * 0.018 + wave * 0.032,
  player: (level: number, hero: number) => 1 + (level - 1) * 0.02 + (hero - 1) * 0.045,
  power: (rank: number) => Math.floor(900 + rank * 58),
  drop: (rank: number, win: boolean, kills: number) => ({
    gold: Math.round((win ? 160 + rank * 5 : 0) + kills * 1.8),
    metal: Math.floor(kills / 16) + (win ? 8 : 0),
    data: Math.floor(kills / 45) + (win ? 3 : 0),
  }),
  techCost: (l: number) => 8 + 4 * l,
  buildingCost: (l: number) => ({ gold: 120 + 150 * l, metal: 4 + 5 * l }),
  heroCost: (l: number) => ({ gold: 90 + 60 * l, metal: 1 + Math.floor(l / 4) }),
}
