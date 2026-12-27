# 《末日边境：异能防线》战场美术升级交接

## 1. 当前总目标与验收标准

将战场中的虚线圆圈、像素碎片、简化几何召唤物和 Demo 感爆炸全部升级为分流派体积光效与 2.5 倍超采样机械精灵，并通过格式化、类型检查、逻辑测试、生产构建、浏览器验收和定向战场截图检查。

## 2. 已完成改动清单

- `src/art/field.ts`
  - 移除旧的 `ring()`、`setLineDash()`、11 个菱形碎片和方块火星路径。
  - 增加带缓存的程序化体积烟雾纹理、多层径向柔光和 `globalCompositeOperation = 'lighter'` 合成。
  - 增加冰霜、烈焰、电磁、虚空、生化五套领域绘制器。冰霜包含贝塞尔气旋带、冰裂纹和折射闪光。烈焰包含火舌羽流、熔岩热浪和上升火星。电磁包含节点、分支锯齿闪电和离子波纹。虚空包含 source-over 深黑事件视界、倾斜吸积盘和星尘拖尾。生化包含翻涌毒雾、柔性气泡和腐蚀泡影。
  - `bullet`、`missile`、`spark`、`beam`、`phoenix`、`boom` 和 `shatter` 全部改为渐变曳光、核心高光、柔光冲击波、体积云团和径向线状火星。
  - `motes()` 与 `sparks()` 使用径向渐变粒子和线段，不再绘制方块或菱形粒子。危险区域改为弯曲体积光束。血条改用圆角矢量路径。
- `src/art/summons.ts`
  - 新增机械召唤物离屏精灵缓存，使用 `surface(..., 2.5)` 超采样和十帧动画缓存。
  - `id === 21` 为四足机械战犬，包含背甲、液压关节、散热格栅、狼头、战术目镜、下颚能量刃、推进器喷焰、阴影和冲刺动画。
  - `id === 18/19/22/23` 分别为自动炮台、无人机、激光切割器、自爆机器人，包含金属渐变、结构线、铆钉、散热口、旋翼运动模糊、能源核心和投影。
- `src/art/terrain.ts`
  - 将湿地纹理、地面噪点和实验室微粒的微小 `rect` 粒子改为径向柔光 `softSpeck()`。剩余 `rect` 仅用于建筑结构、灯带、轨道和标识线。
- `src/art/city.ts`
  - 移除背景裂隙的虚线圆环和菱形碎片，改为连续椭圆弧带与短流线。
- `src/ui/battle.css`
  - 移除战斗界面中的 repeating linear/conic 虚线纹理，替换为连续渐变和柔和椭圆光晕。
- `src/art/Beast.tsx`
  - 已静态核查。该文件没有 `setLineDash`、`rect` 粒子或虚线圆路径，现有异兽使用分层路径、渐变和发光器官，无需额外改动。

## 3. 已运行验证与真实结果

- `npm run format && npx tsc --noEmit && npm test && npm run build` 通过。
- `npm test` 通过，62/62 项通过。覆盖全部技能、召唤技能、首领、分支、存档、150k 敌人压力和 160 条战役加 32 条特殊任务模拟。
- `npm run build` 通过。Vite 产物为 `dist/assets/index-Kepkk8Dr.js`，约 470.38 kB，gzip 约 166.87 kB。
- `npm run e2e -- 768 1280` 通过，`Browser acceptance passed`，无 page error、HTTP 错误或布局溢出。生成 `test-results/768-fight.png`、`test-results/768x1280-fight.png`、对应暂停/选卡截图以及 1280 布局截图。
- 定向战场画布脚本通过，返回 `errors: []`，生成 `test-results/visual-field-768.png`，文件大小 887549 bytes。该画布同时放置冰霜、烈焰、电磁、虚空、生化领域和机械战犬、自动炮台、无人机、激光切割器、自爆机器人。
- 静态扫描 `grep -RInE 'setLineDash|lineDash|dotted|dashed|repeating-(linear|conic)-gradient' src/art src/ui/battle.css` 无输出。`field.ts`、`Beast.tsx` 和粒子相关 `terrain.ts` 路径不再包含虚线或方块粒子。

## 4. 未完成事项与下一步第一条指令

- 本次美术升级没有待修复的自动验收项。继续开发时第一条指令可执行 `npm run dev`，打开 `test-results/visual-field-768.png` 与最新实机截图进行人工色彩和层次检查。
- `terrain.ts` 中仍保留用于建筑、桥梁、轨道和灯带的矩形结构绘制，这些不是粒子特效。若后续要进一步统一成纯路径，可只改这些静态背景结构。
- 当前截图验收使用 Chromium 158。真实低端手机、Firefox/WebKit 和实际音频设备仍应在发布前做设备级回归。

## 5. 关键约束与已排雷结论

- 没有修改战斗逻辑、技能数值、存档格式或 UI 交互接口。`zone()` 仍消费原有 `Zone` 数据，召唤技能只替换渲染实现。
- 体积纹理和机械精灵均有有界缓存，避免长时间战斗持续分配画布。召唤物使用 2.5 倍离屏超采样后再缩放到战场。
- 虚空核心必须先用 `source-over` 绘制深黑事件视界，再以 `lighter` 绘制吸积盘，否则黑核会被加法混合吞掉。该顺序已验证。
- 不覆盖用户存档，不读取或输出任何密钥、令牌或私钥。`test-results/` 为本地截图和性能产物，不参与源码构建。
