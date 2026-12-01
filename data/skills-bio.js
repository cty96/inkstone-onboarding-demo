/* 生物科研套件目录，ID 对应上架清单。 */
(function (g) {
  'use strict';
  var skills = [
    {
      id: 8905, slug: "nf-core-sarek", zh: "nf-core Sarek 变异分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "基于 nf-core/sarek 完成从序列比对到变异注释的分析流程，适用于胚系、单肿瘤及肿瘤—正常配对样本的 WES/WGS 变异检测。",
      q_titles: "配对样本变异汇总 | 查看样本与流程质控 | 核对检测结果文件",
      prep: ["项目文件：上传已有 Sarek 输出目录和运行时的样本表 CSV；如果只想复核结果，提供流程报告、质控文件及变异结果文件名即可。", "环境：准备 Python 3.11+、PyYAML、Java 17+、Nextflow 25.10.2+ 和 Docker。GPU 配置以所选运行方式为准。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请对照【上传 Sarek 样本表 CSV】，复核【上传 Sarek 流程报告和质控文件】，按样本列出质控状态和缺失产物。如果提供了【上传变异结果文件清单，可选】，也请核对文件名与样本 ID 是否一致。"
    },
    {
      id: 8917, slug: "bwa-mem2", zh: "BWA-MEM2 序列比对",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 BWA-MEM2 将短读长序列高效比对到参考基因组，适用于 WGS、WES 和外显子组分析，并提供索引与比对参数指导。",
      q_titles: "短读长序列比对 | 比对率与覆盖摘要",
      prep: ["项目文件：准备同一样本的 R1/R2 FASTQ.gz、与研究一致的参考基因组 FASTA；单端数据只需一个 FASTQ。", "环境：确认已安装bwa-mem2、samtools。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 BWA-MEM2 将【上传人类测序 FASTQ.gz，双端数据同时提供 R1 和 R2】比对到【上传参考基因组 FASTA】。交付坐标排序的 BAM，并汇总总读段数和比对率。"
    },
    {
      id: 8918, slug: "samtools", zh: "Samtools 比对文件处理",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "处理 SAM、BAM、CRAM 比对文件，支持排序、索引、格式转换、reads 过滤、重复标记、合并及比对质控。",
      q_titles: "对 BAM 排序和建立索引 | 转换比对文件格式 | 核对比对质量",
      prep: ["项目文件：上传待处理的 SAM/BAM/CRAM；如果是 CRAM，同时提供生成它时使用的参考 FASTA。", "环境：确认已安装samtools。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 Samtools 对【上传待处理的 BAM 文件】按坐标排序并建立索引，交付排序后的 BAM、BAI 和质控摘要。若处理的是 CRAM，请用【上传与 CRAM 匹配的参考 FASTA】读取。"
    },
    {
      id: 8907, slug: "gatk", zh: "GATK 变异检测",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 GATK HaplotypeCaller 检测胚系 SNP 和小片段插入缺失，支持 GVCF、联合基因分型、BQSR、倍性及特殊染色体场景。",
      q_titles: "胚系 SNP 与小 indel 检测 | 生成 GVCF | 汇总联合分型结果",
      prep: ["项目文件：上传人类样本已排序的 BAM 和 BAI、同版本参考 FASTA 及其索引和字典；仅分析部分区间时附目标区间文件。", "环境：确认已安装gatk、java。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 GATK 对【上传人类样本的已排序 BAM 和 BAI】进行胚系变异检测，参考使用【上传同版本的参考 FASTA、FAI 和序列字典】。如只分析指定区间，请读取【上传目标区间文件，可选】。交付 GVCF 和质控告警摘要。"
    },
    {
      id: 8919, slug: "bcftools", zh: "BCFtools 变异处理",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 BCFtools 从 BAM/CRAM 中检测 SNP 和插入缺失，并支持 VCF 标准化、过滤、查询及不同变异检测方案的选择。",
      q_titles: "筛选和查询 VCF | 规范化变异 | 汇总 SNP 和 indel",
      prep: ["项目文件：上传 VCF/BCF 和与其参考版本匹配的 FASTA；如有分析预设，附过滤规则。", "环境：确认已安装bcftools。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 BCFtools 对【上传人类样本的 VCF 或 BCF】按【上传匹配的参考 FASTA 和 FAI】做标准化，保留 FILTER 为 PASS 的记录，并导出整理后的 VCF 和各样本的 SNP、indel 数量。"
    },
    {
      id: 8920, slug: "ensembl-vep", zh: "Ensembl VEP 变异注释",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies", "external"],
      desc: "通过 Ensembl VEP REST 或本地 VEP、BCFtools、SnpEff、ANNOVAR 注释变异，提供转录本、变异后果、人群频率和预测证据。",
      q_titles: "查询转录本后果 | 提取频率和注释证据 | 批量注释变异",
      prep: ["公开记录：用 Ensembl 公共记录 rs429358（人类变异、GRCh38）试用，无需上传 VCF。入口 https://www.ensembl.org/Homo_sapiens/Variation/Explore?v=rs429358", "环境：在线查询需能访问 Ensembl VEP。走本地批注时准备 VEP、匹配的缓存版本，以及 bcftools、bgzip（按任务需要）。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请用 Ensembl VEP 查询人类变异 rs429358（GRCh38），列出相关基因、转录本、变异后果和注释来源。按转录本分开列。"
    },
    {
      id: 8921, slug: "igv", zh: "IGV 基因组可视化",
      cls_l1: "生命科学", cls_l2: "作图可视化", requirements: ["dependencies"],
      desc: "自动操作 IGV Desktop 加载 BAM、CRAM、VCF、FASTA 等轨道，执行基因组区域导航并生成可复现的 PNG/SVG 截图。",
      q_titles: "浏览指定变异位点 | 叠加比对和变异轨道 | 导出基因组截图",
      prep: ["项目文件：提供同一参考版本下的 BAM+BAI、VCF（如已压缩则附 TBI）和目标坐标，例如 chr7:140753300-140753400；使用项目真实坐标。", "环境：安装并打开 IGV Desktop，确认当前环境可访问本地或项目中的轨道文件。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请在 IGV Desktop 中加载【上传 BAM、BAI 和 VCF；压缩 VCF 同时提供 TBI】，使用【填写参考基因组版本】打开【填写染色体坐标区间】，导出标有坐标和样本名的 PNG。"
    },
    {
      id: 8913, slug: "cnvkit", zh: "CNVkit 拷贝数分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 CNVkit 从靶向测序或外显子组数据检测拷贝数变异，支持肿瘤—正常配对、单肿瘤及胚系样本分析。",
      q_titles: "汇总拷贝数分段 | 对照肿瘤与正常样本 | 绘制拷贝数概览",
      prep: ["项目文件：上传肿瘤 BAM/BAI、参考 FASTA 和捕获靶区 BED；有匹配对照时附正常 BAM/BAI，或提供已有 CNVkit 参考文件 .cnn。", "环境：确认已安装cnvkit、cnvkit.py。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 CNVkit 分析【上传人类肿瘤 BAM 和 BAI】的拷贝数变化，参考使用【上传参考 FASTA 和靶区 BED】。如有匹配正常样本或预建参考，请使用【上传正常 BAM 和 BAI，或 CNVkit 的 .cnn 参考，可选】。输出分段结果表和染色体概览图，并注明参考来源。"
    },
    {
      id: 8922, slug: "rdkit-bio", zh: "RDKit 化学信息学",
      cls_l1: "物质科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 RDKit 解析和处理 SMILES/SDF 分子，计算理化描述符、指纹和相似性，并进行子结构搜索、构象生成及反应处理。",
      q_titles: "核对 SMILES | 计算分子量等描述符 | 比较分子相似性",
      prep: ["直接试用：把示例中的三条 SMILES 直接粘贴到任务输入框，无需下载数据。", "环境：确认已安装rdkit==2026.3.6。"],
      steps: ["点击「添加」启用技能。", "把下方指令及其中的数据一起输入新任务。", "按需调整示例中的输出要求。"],
      prompt: "请用 RDKit 检查 3 条 SMILES：乙醇 CCO、苯 c1ccccc1、乙酸 CC(=O)O。输出名称、规范化 SMILES、分子量和 LogP 表格。"
    },
    {
      id: 8923, slug: "pubchem", zh: "PubChem 化合物查询",
      cls_l1: "物质科学", cls_l2: "文献调研", requirements: ["ready", "external"],
      desc: "通过 PubChem PUG REST 查询化合物性质、描述、assay 摘要和物质元数据，适用于化合物标识与基础信息获取。",
      q_titles: "通过名称或 CID 确认记录 | 查询分子式与基础理化信息 | 核对同义名",
      prep: ["公开记录：使用阿司匹林的 PubChem CID 2244，无需上传文件。入口 https://pubchem.ncbi.nlm.nih.gov/compound/2244", "联网：需能访问PubChem PUG REST。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请查 PubChem CID 2244 对应的化合物名称、分子式、分子量及常见同义名，并附原始记录链接。"
    },
    {
      id: 8924, slug: "chembl", zh: "ChEMBL 生物活性数据",
      cls_l1: "物质科学", cls_l2: "文献调研", requirements: ["ready", "external"],
      desc: "查询 ChEMBL 的化合物、靶点、assay、活性、作用机制和药物适应症数据，支持 SAR/QSAR 数据集构建及相似性和子结构检索。",
      q_titles: "查化合物与 assay 记录 | 汇总已有活性数据来源 | 核对记录和单位",
      prep: ["公开记录：使用阿司匹林的 ChEMBL ID CHEMBL25，无需上传文件。入口 https://www.ebi.ac.uk/chembl/explore/compound/CHEMBL25", "联网：需能访问EMBL-EBI ChEMBL。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请查询 ChEMBL 的 CHEMBL25 记录，选取至多 5 条可追溯的已公开活性记录，列出 assay ID、指标、数值、原始单位及来源链接。"
    },
    {
      id: 8925, slug: "meeko", zh: "Meeko 配体与受体准备",
      cls_l1: "物质科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 Meeko 准备配体和受体 PDBQT 文件，支持刚性或柔性受体设置、对接盒文件生成及对接构象导出。",
      q_titles: "整理教学用配体和受体文件 | 核对 PDBQT 文件 | 记录输入兼容性问题",
      prep: ["项目文件：上传手头已有的受体 PDB/mmCIF 和配体 SDF/MOL2，并注明两个文件的名称和来源。", "环境：确认已安装meeko、numpy、scipy、gemmi、rdkit。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 Meeko 检查【上传受体 PDB 或 mmCIF】和【上传配体 SDF 或 MOL2】，列出可读性、缺失的结构字段和文件兼容性问题。"
    },
    {
      id: 8911, slug: "autodock-vina", zh: "AutoDock Vina 分子对接",
      cls_l1: "物质科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 AutoDock Vina、Vinardo 和 Meeko 完成受体与配体准备、单个或批量分子对接、构象评分及结果解释。",
      q_titles: "查看教学对接结果 | 整理构象与评分 | 核对输出文件",
      prep: ["项目文件：上传已有 Vina 输出的 PDBQT 与运行日志文本；没有独立日志时，提供保存的终端输出或评分表。", "环境：确认已安装vina==1.2.7、meeko>=0.7。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请对照【上传已有 Vina 构象 PDBQT】和【上传运行日志、终端输出或评分表】，整理各构象的编号、评分和对应文件，并解释评分列及单位。"
    },
    {
      id: 8926, slug: "plip", zh: "PLIP 蛋白配体相互作用",
      cls_l1: "物质科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 PLIP 分析 PDB 复合物中的蛋白—配体相互作用，识别氢键、疏水接触、π 堆积、盐桥和水桥，并生成报告与可视化。",
      q_titles: "整理已公开复合物的相互作用 | 统计接触类型 | 输出结果图或表",
      prep: ["公开记录：在 RCSB PDB 打开 3PTB（胰蛋白酶与苯甲脒复合物），用「Download Files」下载 PDB 文件后上传，或直接给出 PDB 编号。入口 https://www.rcsb.org/structure/3PTB", "环境：确认已安装plip、pymol-open-source。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请用 PLIP 分析【上传 RCSB PDB 的 3PTB.pdb】中配体 BEN 与蛋白的相互作用，按链、残基和相互作用类型输出表格。"
    },
    {
      id: 8927, slug: "chai-1", zh: "Chai-1 复合物结构预测",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["gpu"],
      desc: "使用 Chai-1 在 GPU 上预测蛋白、核酸和小分子复合物结构，支持抗体—抗原、蛋白—配体共折叠及批量结构预测。",
      q_titles: "查看公开教学示例的结构结果 | 解释模型置信度 | 核对产物",
      prep: ["项目文件：上传现有 Chai-1 运行输出目录中的结构文件（如 .cif）和同批结果的置信度文件；只发截图不足以逐模型核对。", "环境：确认 GPU 环境及 Chai-1 已配置。仅核对已有结果时，准备结构文件和置信度文件即可。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请对照【上传同一次 Chai-1 运行生成的结构文件】和【上传对应的置信度文件】，按模型编号汇总已有置信度指标，并列出缺少对应文件的模型。"
    },
    {
      id: 8908, slug: "alphafold2-bio", zh: "AlphaFold2 蛋白结构预测",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["gpu"],
      desc: "通过 ColabFold 运行 AlphaFold2/AF2-Multimer，预测蛋白单体和复合物结构，并用 pLDDT、ipTM、RMSD 等指标评估结果。",
      q_titles: "查看公开教学示例结果 | 解读 pLDDT 和 PAE | 核对模型文件",
      prep: ["公开记录：可直接使用 AlphaFold DB 的人血红蛋白 α 链条目 P69905；它是数据库中的既有预测。入口 https://alphafold.ebi.ac.uk/entry/P69905", "复核数据库里的已有模型时，只需读取结构与置信度。实际运行预测仍需配置对应环境和 GPU。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请读取 AlphaFold DB 的人血红蛋白 α 链条目 P69905，或使用【上传 P69905 已有结构和置信度文件，可选】，按 pLDDT 概述高低置信度区段，并注明模型版本及来源。"
    },
    {
      id: 8928, slug: "rfd4-proteina", zh: "RFD4-Proteina 蛋白设计",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["gpu"],
      desc: "提供 RFD4-Proteina 蛋白设计工作流的概览，以及对已有评估与交付物的核对。",
      q_titles: "查看技能能力范围 | 核对已有报告与交付文件",
      prep: ["项目文件：上传项目中已有的评估报告、结果摘要和产物文件清单；可只提供文件名、路径和对应编号。", "环境：复核已有结果时准备项目报告与文件清单。来源清单将实际运行环境标为需要 GPU。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请对照【上传已有的 RFD4-Proteina 评估报告】和【上传产物清单，含结果编号、文件名或路径】，列出未找到对应产物的评估记录。"
    },
    {
      id: 8929, slug: "gemmi", zh: "Gemmi 晶体结构处理",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 Gemmi CLI 或 Python API 检查、验证和转换 PDB/mmCIF 坐标及 MTZ 反射文件，支持晶体结构质控和接触分析。",
      q_titles: "检查 PDB/mmCIF 结构 | 转换坐标格式 | 查看 MTZ 基本信息",
      prep: ["公开记录：在 RCSB PDB 的 3PTB 页面下载 mmCIF；若任务环境能联网，也可直接提供结构编号。入口 https://www.rcsb.org/structure/3PTB", "环境：确认已安装gemmi-program。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请用 Gemmi 检查【上传 RCSB PDB 的 3PTB mmCIF 文件】，列出链、残基数量和解析告警，再另存为 PDB。"
    },
    {
      id: 8930, slug: "dials", zh: "DIALS 衍射数据处理",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 DIALS 处理旋转衍射图像，覆盖导入、寻点、索引、精修、积分、对称性、缩放、合并和 MTZ 导出。",
      q_titles: "查看衍射处理阶段 | 核对索引与积分质控 | 整理反射数据产物",
      prep: ["项目文件：上传已有 DIALS 日志、处理摘要、MTZ；如希望核对文件对应关系，可同时提供 .expt 和 .refl 文件。", "环境：确认已安装dials。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请复核【上传 DIALS 运行日志和处理摘要】与【上传对应的 MTZ】，按处理阶段列出已记录的分辨率、完整度和警告。如有【上传对应的 .expt 和 .refl 文件，可选】，也请核对文件对应关系。"
    },
    {
      id: 8931, slug: "phenix", zh: "Phenix 晶体结构精修",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用获授权的本地 Phenix 进行晶体数据质量分析、结构精修和验证，并覆盖安装、注册、许可、隐私及原生命令行操作。",
      q_titles: "查看结构精修质控 | 整理 R 值与几何验证 | 复核已有报告",
      prep: ["项目文件：上传同一结构的 Phenix 精修前后日志或验证报告；如需核对文件身份，附对应模型 PDB/mmCIF 和反射文件 MTZ。", "环境：需要已获授权且可用的本地 Phenix 环境。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请对照【上传同一结构的 Phenix 精修前后日志或验证报告】，整理 Rwork、Rfree 和几何验证指标，并列出报告引用的模型和反射文件名。"
    },
    {
      id: 8932, slug: "phaser", zh: "Phaser 分子置换",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "通过 Phenix 或 CCP4 的本地 Phaser 执行晶体结构分子置换，支持 MR_AUTO 输入、结果输出及 TFZ、LLG、堆积质控。",
      q_titles: "查看分子置换结果 | 汇总 TFZ 和 LLG | 核对候选解文件",
      prep: ["项目文件：上传 Phaser 已有运行日志与候选解文件；如需追溯数据版本，附用到的 MTZ 与搜索模型文件名。", "环境：需要已获授权且可用的本地 Phenix 或 CCP4/Phaser 环境。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请对照【上传已有的 Phaser 运行日志】与【上传候选解文件】，按候选解列出 TFZ、LLG、输出文件名和日志警告。"
    },
    {
      id: 8933, slug: "cellprofiler", zh: "CellProfiler 显微图像分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "构建和运行可复现的 CellProfiler 显微图像流程，用于细胞核分割、细胞计数、荧光测量、批次处理和分割质控。",
      q_titles: "显微图像细胞计数 | 汇总荧光强度 | 查看分割质控",
      prep: ["项目文件：上传至少一张含细胞核通道的 TIFF 图像，注明通道名和每个像素对应的长度；已有 .cppipe 可一并提供。", "环境：准备 CellProfiler 4.2.8 或已配置的容器、NumPy 和 tifffile。先核验小样本能正常运行。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 CellProfiler 对【上传含细胞核通道的 TIFF 图像】做计数，通道和像素尺寸为【填写通道名和像素尺寸】。如有现成流程，请用【上传 .cppipe 文件，可选】。导出逐图计数表和分割遮罩叠加图。"
    },
    {
      id: 8934, slug: "fiji-imagej", zh: "Fiji/ImageJ 图像分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "通过 PyImageJ 以 headless 方式运行 ImageJ2/Fiji，支持 Python 数据交换、宏、脚本、插件及无人值守图像处理。",
      q_titles: "显微图像批处理 | 测量 ROI | 整理图像和测量表",
      prep: ["公开数据：打开 Fiji 的 File → Open Samples → Blobs，或下载示例图 blobs.gif。官方说明 https://imagej.net/ij/docs/guide/146-26.html", "环境：若需在项目中自动运行，确认已配置 Java、PyImageJ 和所需 Fiji/ImageJ 插件。"],
      steps: ["点击「添加」启用技能。", "在新任务里写明下方数据集名称。需要本地文件时，可从上方入口获取后上传。", "按需调整示例中的输出要求。"],
      prompt: "请用 Fiji 测量【上传 Fiji 自带的 Blobs 示例图像】，计算平均、最小及最大灰度，连同图像像素尺寸一并保存为 CSV。"
    },
    {
      id: 8935, slug: "flowkit", zh: "FlowKit 流式细胞分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies", "external"],
      desc: "使用 FlowKit 分析流式细胞数据，支持补偿、Logicle/双指数转换、层级门控、GatingML 和 FlowJo 工作区复现。",
      q_titles: "复现已有门控 | 核对补偿和转换 | 汇总各群体比例",
      prep: ["项目文件：上传项目已有的 FCS 文件、样本 ID 对照表、门控定义（GatingML XML 或支持的 FlowJo 工作区）；需要时附已有补偿矩阵。", "环境：确认已安装flowkit==1.3.2、uv。", "若需安装依赖，确认可访问PyPI。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 FlowKit 按【上传门控定义文件，GatingML XML 或 FlowJo 工作区】复核【上传 FCS 样本文件】。用【上传样本 ID 对照表】核对样本名，如需复用补偿设置，请用【上传补偿矩阵，可选】。输出各门内的细胞数和占父群体的比例，另列无法匹配的通道或样本。"
    },
    {
      id: 8936, slug: "qpcr", zh: "qPCR 定量分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies", "external"],
      desc: "使用 Python qpcr 包分析 Ct 表格，支持多 assay 文件、ΔCt/ΔΔCt、内参标准化、分组校验及结果导出。",
      q_titles: "检查 Ct 表 | 按内参和对照组计算相对表达 | 导出分组结果",
      prep: ["项目文件：上传仪器已导出的 Ct/Cq 表。每条记录写明样本 ID、基因/assay、重复编号和 Ct/Cq 数值，附分组、内参与对照组。", "环境：确认已安装qpcr==4.1.4、openpyxl。", "若需安装依赖，确认可访问PyPI。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请根据【上传仪器导出的 Ct/Cq 表，含样本 ID、基因或 assay、重复编号和数值】及【上传分组表，注明样本分组、内参和对照组】计算相对表达，按样本、基因和组别交付结果，并标出缺失 Ct 与重复差异。"
    },
    {
      id: 8937, slug: "pandas", zh: "pandas 数据处理",
      cls_l1: "通用研究", cls_l2: "数据与计算", requirements: ["ready"],
      desc: "提供 pandas 数据处理最佳实践，覆盖数据读取、清洗、选择、合并、分组、重塑、时间序列及 DataFrame 性能优化。",
      q_titles: "清洗表数据 | 按字段合并 | 生成分组汇总与透视表",
      prep: ["直接试用：用示例中给出的两张小表即可试用。真实任务可上传 CSV/Excel，并提供连接键。", "环境：确认项目的 Python 环境可以导入 pandas。旧环境缺包时先安装。"],
      steps: ["点击「添加」启用技能。", "把下方指令及其中的数据一起输入新任务。", "按需调整示例中的输出要求。"],
      prompt: "请用 pandas 合并两张表。表一（sample_id, value）：A01,12；A02,18；A03,14。表二（sample_id, group）：A01,对照；A02,处理。以表一为主按 sample_id 合并，输出结果、未匹配 ID 和各组均值。"
    },
    {
      id: 8938, slug: "scipy", zh: "SciPy 科学计算",
      cls_l1: "通用研究", cls_l2: "数据与计算", requirements: ["ready"],
      desc: "提供 SciPy 科学计算最佳实践，覆盖优化、数值线性代数、积分、插值、信号处理、稀疏系统和统计计算。",
      q_titles: "拟合数值模型 | 插值和积分 | 做基础统计与信号分析",
      prep: ["直接试用：用示例中的五组电压和压力即可。真实任务可上传有列名和单位的 CSV。", "环境：确认项目的 Python 环境可以导入 SciPy。旧环境缺包时先安装。"],
      steps: ["点击「添加」启用技能。", "把下方指令及其中的数据一起输入新任务。", "按需调整示例中的输出要求。"],
      prompt: "请用 SciPy 对校准点（V, kPa）：(0,1.1)、(1,3.0)、(2,5.2)、(3,7.0)、(4,9.1) 拟合线性模型，给出斜率、截距、残差和带单位的图。"
    },
    {
      id: 8939, slug: "matplotlib-bio", zh: "Matplotlib 科学绘图",
      cls_l1: "通用研究", cls_l2: "作图可视化", requirements: ["dependencies"],
      desc: "使用 Matplotlib 创建和定制科学图表，支持精细样式控制、多面板布局及 PNG、PDF、SVG 等出版级导出。",
      q_titles: "绘制多面板科研图 | 统一字体和坐标 | 导出 PDF/SVG/PNG",
      prep: ["直接试用：用示例中的四个时间点和两组测量值，无需下载数据。", "环境：确认已安装matplotlib==3.11.2、numpy、scipy、uv。"],
      steps: ["点击「添加」启用技能。", "把下方指令及其中的数据一起输入新任务。", "按需调整示例中的输出要求。"],
      prompt: "请用 Matplotlib 绘制两面板图。时间为 0、1、2、3 小时，组 A 浓度为 2、4、3、2 mg/L，组 B 为 1、2、2、1 mg/L。左图比较两组曲线，右图比较第 2 小时浓度，导出 SVG 和 PDF。"
    },
    {
      id: 8940, slug: "mageck", zh: "MAGeCK CRISPR 筛选分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies", "external"],
      desc: "使用 MAGeCK 分析 CRISPR 筛选 FASTQ 和 guide 计数矩阵，进行样本质控、富集/耗竭比较及基因效应和 FDR 排名。",
      q_titles: "检查现有筛选计数矩阵 | 汇总已跑出的富集统计 | 核对样本重复一致性",
      prep: ["项目文件：上传已有的 MAGeCK 计数表或既有结果表及样本分组，保留样本列名、重复编号和结果中的 FDR 字段。", "环境：确认已安装numpy、scipy、mageck、g++。", "若需安装依赖，确认可访问MAGeCK 下载站。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请复核【上传已有 MAGeCK 计数表】和【上传已有结果表，含 FDR】。按【上传样本分组及重复编号对照表】汇总计数深度和重复一致性，并标记结果表里的缺失值。"
    },
    {
      id: 8941, slug: "nf-core-rna-seq", zh: "nf-core RNA-seq 分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "准备和分析 bulk RNA-seq 数据，覆盖 nf-core/rnaseq、STAR/Salmon 定量、链特异性、重复设计及 DESeq2 计数矩阵构建。",
      q_titles: "汇总 bulk RNA-seq 样本质控 | 整理表达矩阵 | 检查样本表",
      prep: ["项目文件：上传已有 nf-core/rnaseq 输出目录中的 MultiQC 报告、基因计数文件和样本表 CSV。", "环境：确认已安装pandas、numpy、pytximport==0.13.0、pydeseq2、gseapy、gprofiler-official、nextflow。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请对照【上传 nf-core/rnaseq 的样本表 CSV】，汇总【上传已有 MultiQC 报告】和【上传已有基因计数文件】，交付按样本整理的质控表、基因计数矩阵与缺失文件清单。"
    },
    {
      id: 8942, slug: "star", zh: "STAR RNA 序列比对",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 STAR 将 RNA-seq reads 比对到基因组，支持剪接感知、双轮比对、GeneCounts、融合与可变剪接研究及 STARsolo。",
      q_titles: "生成 RNA-seq 比对文件 | 汇总比对日志 | 核对基因计数",
      prep: ["项目文件：上传已有的 bulk RNA-seq FASTQ、同版本参考 FASTA 和 GTF，并注明配对方式。只需汇总时上传 STAR 的 Log.final.out。", "环境：确认已安装STAR、samtools。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请从【上传各样本的 STAR Log.final.out，文件名需能区分样本】汇总总输入读段、唯一比对率和多重比对率，按样本输出 CSV。若日志文件都同名，请用【上传日志路径与样本 ID 对照表】区分。"
    },
    {
      id: 8943, slug: "salmon", zh: "Salmon 转录本定量",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 Salmon 或 kallisto 无需基因组比对即可定量转录本表达，支持索引选择、链特异性、偏差校正和推断重复。",
      q_titles: "整理转录本丰度 | 对照样本定量质量 | 准备下游输入文件",
      prep: ["项目文件：上传已有 Salmon 结果的 quant.sf、样本 ID 对照表，最好同时提供各样本的日志与转录组版本。", "环境：确认已安装salmon>=1.10、kallisto>=0.50。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请根据【上传各样本的 Salmon quant.sf】与【上传样本 ID 对照表】整理转录本 TPM 和估计读段数。有【上传样本定量日志，可选】时，一并汇总定量质量，并注明转录组参考版本【填写参考版本】。"
    },
    {
      id: 8944, slug: "tximport", zh: "tximport 表达数据导入",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "将 Salmon、kallisto、RSEM 的转录本定量结果导入 R 并汇总到基因层面，为 DESeq2/edgeR 提供正确计数和长度偏移。",
      q_titles: "导入转录本定量结果 | 汇总基因计数和长度矩阵 | 准备下游分析输入",
      prep: ["公开数据：用 Bioconductor 的 tximportData 包中 6 个 GEUVADIS 样本的 Salmon 结果。入口 https://bioconductor.org/packages/release/data/experiment/html/tximportData.html", "环境：确认 Rscript 和所需的 R/Bioconductor 包，如 tximport、DESeq2、txdbmaker。"],
      steps: ["点击「添加」启用技能。", "在新任务里写明下方数据集名称。需要本地文件时，可从上方入口获取后上传。", "按需调整示例中的输出要求。"],
      prompt: "请用 tximportData 自带的 Salmon 文件和转录本到基因的映射生成基因级计数与有效长度矩阵。若使用项目数据，请读取【上传各样本的 quant.sf】、【上传样本表】及【上传转录本到基因的对应表】。交代样本数与矩阵维度。"
    },
    {
      id: 8915, slug: "deseq2", zh: "DESeq2 差异表达分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 DESeq2 负二项 GLM 进行 bulk RNA-seq 差异表达分析，支持 Wald/LRT 检验、折叠变化收缩、配对和批次设计。",
      q_titles: "比较两个条件的表达 | 处理配对或批次设计 | 输出差异统计表",
      prep: ["项目文件：上传基因原始计数矩阵和样本信息表，提供相同的 sample_id、分组列；有批次或配对时附相应列。", "环境：确认 Rscript 和 DESeq2 已安装在执行任务的 R 环境。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 DESeq2 对【上传基因原始计数矩阵】做差异表达分析。根据【上传样本信息表，含样本 ID 和分组】比较处理组与对照组。有 batch 列时将其纳入模型。交付 log2FoldChange、校正 P 值和质控图。"
    },
    {
      id: 8912, slug: "fgsea", zh: "fgsea 基因集富集分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 Bioconductor fgsea 对预排序基因列表进行基因集富集分析，支持 GMT 通路、fgseaMultilevel、结果表和富集图。",
      q_titles: "从已有基因排名做基因集富集 | 输出富集结果与曲线",
      prep: ["项目文件：上传已有基因排名表和 GMT 基因集。排名表至少包含 gene_id、rank_score，两个文件的基因标识要一致。", "环境：确认 Rscript 和 Bioconductor fgsea 已安装。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 fgsea 对【上传基因排名表，含 gene_id 和 rank_score】与【上传 GMT 基因集文件】做预排序富集。输出 NES、校正 P 值和重叠基因数，并绘制排名靠前的基因集富集曲线。"
    },
    {
      id: 8945, slug: "scanpy-bio", zh: "Scanpy 单细胞分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 Scanpy 完成单细胞 RNA-seq 质控、标准化、降维、聚类、标记基因排序、可视化及与其他数据格式的衔接。",
      q_titles: "单细胞表达矩阵质控 | 聚类降维 | 查看各群标记基因",
      prep: ["公开数据：用 Scanpy 自带的 PBMC3k 公共示例，首次读取需联网。入口 https://scanpy.scverse.org/en/stable/generated/scanpy.datasets.pbmc3k.html", "环境：确认已安装scanpy[leiden]==1.12.4、anndata>=0.10。"],
      steps: ["点击「添加」启用技能。", "在新任务里写明下方数据集名称。需要本地文件时，可从上方入口获取后上传。", "按需调整示例中的输出要求。"],
      prompt: "请用 Scanpy 分析公开的 PBMC3k 示例，或读取【上传 PBMC3k 表达矩阵或 .h5ad，可选】，完成质控、降维和聚类，输出 UMAP、各群细胞数和处理后的 .h5ad。"
    },
    {
      id: 8910, slug: "anndata-bio", zh: "AnnData 单细胞数据管理",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies", "external"],
      desc: "创建、读取、验证和转换 AnnData 注释矩阵及 h5ad/Zarr 数据集，支持拼接、稀疏矩阵和 scverse 生态集成。",
      q_titles: "检查 obs/var 对齐 | 合并多个批次 | 转换 h5ad/Zarr",
      prep: ["项目文件：上传两个 .h5ad 文件，注明文件各自对应的批次，并提供基因匹配列名（例如 gene_id）。", "环境：确认已安装anndata==0.13.4、uv。", "若需安装依赖，确认可访问PyPI。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 AnnData 检查【上传批次一的 .h5ad】和【上传批次二的 .h5ad】，按【填写基因 ID 字段名，例如 gene_id】匹配共同基因并合并。保留批次列，报告合并前后的矩阵维度和丢弃基因数。"
    },
    {
      id: 8946, slug: "open-targets", zh: "Open Targets 靶点数据查询",
      cls_l1: "生命科学", cls_l2: "文献调研", requirements: ["dependencies", "external"],
      desc: "通过 otai CLI 以只读 SQL 查询 Open Targets 的靶点、疾病、药物、证据和关联数据，并探索不同数据发布版本。",
      q_titles: "查已有公开靶点—疾病关联 | 核对证据来源 | 比较数据库发布版本",
      prep: ["公开记录：输入已知人类基因 BRCA1 和疾病「乳腺癌」，可从 Open Targets 平台查询；运行前确认 otai 与公共数据访问可用。入口 https://platform.opentargets.org/", "环境：确认可运行 otai CLI。安装时可能需要 uv 和 Git，运行时需要能访问 Open Targets 公开数据存储。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请在 Open Targets 查询 BRCA1 与乳腺癌已有的关联，列出记录中的证据来源、关联评分和数据版本，并附记录链接。"
    },
    {
      id: 8947, slug: "clinvar", zh: "ClinVar 临床变异查询",
      cls_l1: "医学与健康", cls_l2: "文献调研", requirements: ["ready", "external"],
      desc: "通过 Clinical Tables 和 NCBI Variation 查询 ClinVar 变异，支持搜索以及 VCV、RCV、SCV、RefSNP 标识查询和映射。",
      q_titles: "通过变异 ID 查询记录 | 汇总数据库的临床意义及审查状态",
      prep: ["公开记录：可直接用公开 ClinVar Variation ID 13961 检索。入口 https://www.ncbi.nlm.nih.gov/clinvar/variation/13961/", "联网：需能访问NCBI ClinVar 与 Clinical Tables。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请查 ClinVar Variation ID 13961，整理数据库记录中的疾病条目、临床意义、审查状态和更新日期，并附原始记录链接。"
    },
    {
      id: 8948, slug: "clingen", zh: "ClinGen 临床基因证据",
      cls_l1: "医学与健康", cls_l2: "文献调研", requirements: ["ready", "external"],
      desc: "获取 ClinGen 基因—疾病有效性、剂量敏感性、临床可操作性及专家委员会变异致病性证据。",
      q_titles: "查看基因—疾病关联等级 | 查询剂量敏感性 | 定位专家组证据",
      prep: ["公开记录：用人类基因 BRCA1 试用，无需上传文件。入口 https://search.clinicalgenome.org/", "联网：需能访问ClinGen 公共查询端点。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请查询 ClinGen 中 BRCA1 的基因—疾病有效性和剂量敏感性公开记录，列出各记录的评审结论、日期和来源链接。"
    },
    {
      id: 8949, slug: "civic", zh: "CIViC 肿瘤变异证据",
      cls_l1: "医学与健康", cls_l2: "文献调研", requirements: ["ready", "external"],
      desc: "通过 CIViC GraphQL 查询肿瘤变异解释、基因和证据条目，并支持 schema 检查以适应当前接口。",
      q_titles: "查看特定肿瘤变异记录 | 汇总证据等级 | 定位原始研究",
      prep: ["公开记录：用公开肿瘤变异 BRAF V600E 查询，可加癌种「黑色素瘤」。入口 https://civicdb.org/", "联网：需能访问CIViC GraphQL。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请查询 CIViC 中 BRAF V600E 在黑色素瘤中的公开证据条目，列出证据类型、级别、原始文献和记录链接。"
    },
    {
      id: 8950, slug: "cbioportal", zh: "cBioPortal 肿瘤数据查询",
      cls_l1: "医学与健康", cls_l2: "文献调研", requirements: ["ready", "external"],
      desc: "通过 cBioPortal API 查询肿瘤研究、分子谱、突变、临床数据和样本信息。",
      q_titles: "查询公开研究与样本列表 | 查看分子谱 | 汇总突变频率",
      prep: ["公开记录：用 cBioPortal 的公开 TCGA PanCancer Atlas 乳腺癌研究，研究 ID brca_tcga_pan_can_atlas_2018。入口 https://www.cbioportal.org/study/summary?id=brca_tcga_pan_can_atlas_2018", "联网：需能访问cBioPortal API。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请查询 cBioPortal 研究 brca_tcga_pan_can_atlas_2018 中 TP53 的突变样本数与比例，注明使用的分子谱、分母和研究链接。"
    },
    {
      id: 8951, slug: "clinicaltrials", zh: "ClinicalTrials 临床试验查询",
      cls_l1: "医学与健康", cls_l2: "文献调研", requirements: ["ready", "external"],
      desc: "通过 ClinicalTrials.gov API v2 搜索临床试验，并获取元数据、枚举、搜索区域和字段统计。",
      q_titles: "按主题和地区找注册试验 | 查 NCT 编号 | 汇总试验状态与阶段",
      prep: ["公开记录：使用公开注册号 NCT04368728，无需上传文件。入口 https://clinicaltrials.gov/study/NCT04368728", "联网：需能访问ClinicalTrials.gov API。"],
      steps: ["点击「添加」启用技能。", "在新任务里填入下方数据库编号或条目名。需要本地文件时，可从上方入口下载。", "按需调整示例中的输出要求。"],
      prompt: "请从 ClinicalTrials.gov 查询 NCT04368728，整理官方标题、阶段、招募状态、登记的主要终点和最后更新时间，并附注册页。"
    },
    {
      id: 8952, slug: "lifelines", zh: "lifelines 生存分析",
      cls_l1: "通用研究", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 lifelines 分析右删失时间—事件数据，支持 Kaplan-Meier 生存曲线、组间 logrank 比较和 Cox 比例风险模型。",
      q_titles: "绘制 Kaplan–Meier 曲线 | 比较组间差异 | 整理 Cox 模型诊断",
      prep: ["公开数据：用 lifelines 文档内置的 Rossi 示例数据。入口 https://lifelines.readthedocs.io/en/stable/lifelines.datasets.html#lifelines.datasets.load_rossi", "环境：确认已安装lifelines、pandas。"],
      steps: ["点击「添加」启用技能。", "在新任务里写明下方数据集名称。需要本地文件时，可从上方入口获取后上传。", "按需调整示例中的输出要求。"],
      prompt: "请用 lifelines 的 Rossi 数据，以 week 为随访时间、arrest 为事件、fin 为分组，绘制 Kaplan–Meier 曲线。若用项目数据，请读取【上传含随访时长、事件标记和分组的表格】。附风险人数表和组间比较结果。"
    },
    {
      id: 8953, slug: "statsmodels-bio", zh: "statsmodels 统计建模",
      cls_l1: "通用研究", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 statsmodels 拟合和诊断统计模型，支持 OLS、GLM、离散与混合模型、ARIMA/SARIMAX、系数推断及预测。",
      q_titles: "拟合回归与广义线性模型 | 查看残差与区间 | 整理预测结果",
      prep: ["直接试用：用示例的五组数值直接试用。实际任务可上传包含因变量和自变量的表格。", "环境：确认已安装statsmodels==0.15.0、numpy==2.5.3、scipy==1.18.1、pandas==3.0.6。"],
      steps: ["点击「添加」启用技能。", "把下方指令及其中的数据一起输入新任务。", "按需调整示例中的输出要求。"],
      prompt: "请用 statsmodels 对（时间, 测量值）(0,1.2)、(1,2.9)、(2,5.1)、(3,6.8)、(4,9.0) 拟合 OLS，给出系数、置信区间和残差。注明这是演示数据。"
    },
    {
      id: 8906, slug: "pknca", zh: "PKNCA 药代动力学分析",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 PKNCA 对浓度—时间数据进行非房室药代动力学分析，计算 Cmax、Tmax、AUC、半衰期并检查末端相拟合。",
      q_titles: "计算浓度—时间汇总指标 | 检查末端相拟合 | 比较分组结果",
      prep: ["直接试用：用示例中的模拟浓度—时间数据即可。真实任务需提供浓度表、给药时间及剂量记录、单位和分析区间。", "环境：确认 Rscript 和 PKNCA R 包已安装，评测使用 PKNCA 0.12.1。"],
      steps: ["点击「添加」启用技能。", "把下方指令及其中的数据一起输入新任务。", "按需调整示例中的输出要求。"],
      prompt: "请用 PKNCA 处理一组模拟静脉给药数据：剂量 10 mg，给药时刻 0 h；采样时刻 0.5、1、2、4、6、8 h，对应浓度 8、6、4、2、1、0.5 mg/L。汇报观测 Cmax、Tmax、AUC 及可估计的半衰期，注明单位。"
    },
    {
      id: 8957, slug: "vardictjava", zh: "VarDictJava 肿瘤配对变异检测",
      cls_l1: "生命科学", cls_l2: "数据与计算", requirements: ["dependencies"],
      desc: "使用 VarDictJava 对肿瘤—正常配对 BAM 进行体细胞 SNV 和小 indel 检测，支持靶区分析、VCF 规范化以及 VEP/IGV 下游衔接。",
      q_titles: "查看肿瘤—正常配对的体细胞变异 | 导出 VCF | 交付靶区结果质控",
      prep: ["项目文件：上传同一参考下的肿瘤 BAM+BAI、配对正常 BAM+BAI、参考 FASTA 与索引、靶区 BED，并用样本表注明 tumor/normal 对应关系。", "环境：确认已安装java、vardict-java、Rscript、perl、samtools、bcftools、Xvfb、xauth。"],
      steps: ["点击「添加」启用技能。", "在新任务里上传上述文件，说明要分析的样本或范围。", "按需调整示例中的输出要求。"],
      prompt: "请用 VarDictJava 分析【上传人类肿瘤 BAM 和 BAI】与【上传配对正常 BAM 和 BAI】，按【上传肿瘤与正常样本配对表】匹配，使用【上传同版本的参考 FASTA 和 FAI】及【上传目标区间 BED】。交付候选体细胞 SNV 和小 indel 的 VCF，并注明参考版本与检测范围。"
    }
  ];
  skills.forEach(function (skill) {
    skill.name = skill.id + '_' + skill.slug;
    skill.collection = 'bio-research';
    skill.releaseTags = ['beta'];
    skill.decision = '可选';
    g.DATA.skills.push(skill);
  });
})(window);
