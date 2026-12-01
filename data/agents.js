/* agents.js — 智能体目录
   id 用于原型中的任务引用与历史记录，builtInId 标识由系统调度的内置角色。 */
window.AGENTS = [
  { id: 'cai-copilot', name: 'CAi Copilot 药物设计', desc: '把药物设计专家需求转化为候选小分子与计算依据，支持靶点、先导化合物、母核解析与多目标迭代优化', ic: 'brain', suite: 'bio', tags: '药物设计 小分子 靶点 先导化合物' },
  { id: 'chem', builtInId: 'scientific.chemistry', name: '化学专家', desc: '负责分子、反应、光谱、热化学与合成证据。', ic: 'flask', suite: 'mat', tags: '化学 分子 反应 光谱 合成' },
  { id: 'earth', builtInId: 'scientific.earth', name: '地球科学专家', desc: '负责气候、遥感、海洋、地质与地球系统证据。', ic: 'planetS', suite: 'mat', tags: '地球 气候 遥感 海洋 地质' },
  { id: 'math', builtInId: 'scientific.mathematics', name: '数学专家', desc: '负责符号计算、数值分析、统计与优化问题。', ic: 'compass', suite: 'gen', tags: '数学 符号计算 数值分析 统计 优化' },
  { id: 'life', builtInId: 'scientific.life', name: '生命科学专家', desc: '负责生命科学数据库证据、结构化实体与领域计算。', ic: 'brain', suite: 'bio', tags: '生命科学 生物 数据库 基因 蛋白' },
  { id: 'phys', builtInId: 'scientific.physics', name: '物理专家', desc: '负责物理建模、仿真、定量推导与一致性验证。', ic: 'scale', suite: 'mat', tags: '物理 建模 仿真 推导' },
  { id: 'earthlink', name: '地球科学家 EarthLink', desc: '解决气候科学中的数据处理、分析与推理问题', ic: 'globe', suite: 'earth', tags: '气候 数据处理 分析' },
  { id: 'matsci', builtInId: 'scientific.materials', name: '物质科学专家', desc: '负责材料结构、性能、合成、表征与候选筛选。', ic: 'frame', suite: 'mat', tags: '材料 结构 性能 合成 表征' },
  { id: 'ep-agent', name: '电镀 EP-Agent', desc: '打通“分子—电化学—填孔—工艺”跨尺度闭环，加速配方与工艺优化', ic: 'frame', suite: 'mat', tags: '电镀 电化学 配方 工艺' },
  { id: 'explore', builtInId: 'explorer', name: '探索专家', desc: '只读探索 Project 中的代码、文件、配置与测试。', ic: 'cmd', suite: 'gen', tags: '项目 代码 文件 探索' },
  { id: 'review', builtInId: 'reviewer', name: '评审专家', desc: '持续检查研究过程、证据与结论的一致性。', ic: 'eye', suite: 'gen', tags: '评审 证据 结论 一致性' }
];
