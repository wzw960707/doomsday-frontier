export const slots = ['主武器', '头部装备', '身体装甲', '能源核心', '战术芯片', '辅助装置']
export const affixes = [
  '攻击',
  '暴击率',
  '暴击伤害',
  '攻速',
  '技能伤害',
  '技能范围',
  '冷却缩减',
  '生命',
  '防御',
  '持续时间',
]
export const sets = [
  ['烬火', '焚城突击枪', '隔热面甲', '熔岩甲', '余烬炉', '引燃器', '燃料舱', '枪击点燃目标'],
  ['雷鸣', '电磁步枪', '静电目镜', '风暴外骨骼', '电容', '高压线圈', '电弧仪', '枪击弹射闪电'],
  ['霜卫', '霜棱长枪', '极光镜', '冰川壁垒', '凝冰核', '碎冰片', '低温阀', '冻结来袭者'],
  ['兵蜂', '蜂刺机枪', '指挥终端', '蜂巢护甲', '集群电池', '智控板', '维护站', '周期投放炮台'],
  ['折跃', '引力脉冲枪', '深渊眼', '偏转甲', '奇点', '跃迁片', '虫洞锚', '射击牵引同类'],
  ['青藤', '孢子步枪', '过滤器', '共生衣', '培养皿', '毒液腺', '中和剂', '子弹附加毒素'],
  ['破阵', '轨道狙击枪', '鹰眼', '侦察服', '加速器', '锁定器', '破甲器', '武器额外贯穿'],
  ['壁垒', '重型散弹枪', '钢盔', '复合钢板', '堡垒盾', '反伤片', '急救包', '反射伤害'],
  ['虹彩', '光谱枪', '棱镜', '光子衣', '调色盘', '共振器', '增幅环', '异能持续延长'],
  ['黎明', '先遣步枪', '信号盔', '先锋甲', '晨星', '通讯片', '救生舱', '击杀恢复生命'],
].map(([name, ...a], id) => ({
  id,
  name,
  pieces: a.slice(0, 6),
  bonus: a[6],
  school: [0, 1, 2, 3, 4, 5, 2, 2, 1, 0][id],
  seed: [0, 6, 12, 18, 24, 30, 28, 15, 1, 5][id],
}))
export type Gear = {
  uid: number
  id: number
  quality: number
  level: number
  star: number
  refine: number
  affix: number
  roll: number
  lock: boolean
}
export const suit = (g: Gear) => Math.floor(g.id / 6)
export const gearName = (id: number) =>
  sets[Math.floor(id / 6)].name + ' · ' + sets[Math.floor(id / 6)].pieces[id % 6]
export const value = (g: Gear) => 1 + 0.32 * g.quality + 0.05 * g.level + 0.08 * g.refine + 0.15 * g.star
export const score = (g: Gear) => Math.round(90 * value(g) + g.roll * 2)
export const primary = [0, 1, 7, 4, 6, 5]
export const mainValue = (g: Gear) => Math.round(value(g) * [12, 3, 14, 9, 4, 8][g.id % 6])
export const rollQuality = (x: number) => [0.46, 0.77, 0.93, 0.985, 0.999, 1].findIndex((v) => x < v)
export const upgradeNames = ['强化', '精炼', '升星', '重铸', '洗练', '合成']
export const limits = [30, 10, 5, 5]
export function cost(g: Gear, i: number) {
  const level = [g.level, g.refine, g.star, g.quality, 0, g.quality][i]
  return {
    gold: [70, 160, 350, 600, 80, 100][i] * (level + 1),
    metal: [2, 5, 10, 18, 4, 2][i] * (level + 1),
  }
}
