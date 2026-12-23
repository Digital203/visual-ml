import type { Course } from "@/lib/types";

export const ai4ScienceCourse: Course = {
  slug: "ai4science",
  moduleId: "frontier",
  order: 605,
  title: "AI for Science",
  titleZh: "AI for Science",
  tagline: "让神经网络学会物理、分子与蛋白质的语言",
  taglineEn: "Teaching networks the language of physics, molecules and proteins",
  description:
    "机器学习正在成为科学发现的「第四范式」引擎：从蛋白质语言模型 ESM-2、结构预测 AlphaFold2，到分子生成、等变力场、物理信息神经网络与神经算子、AI 气象模型 GraphCast/GenCast，理解它们各自的归纳偏置与真实局限。",
  descriptionEn:
    "Machine learning is becoming the engine of science's \"fourth paradigm\": from the protein language model ESM-2 and the AlphaFold2 structure predictor to molecular generation, equivariant force fields, physics-informed neural networks, neural operators, and AI weather models GraphCast/GenCast — each with its inductive biases and honest limitations.",
  difficulty: "advanced",
  estimatedMinutes: 45,
  nodeIds: ["frontier-ai4science", "frontier-protein-lm", "frontier-molecule-generation"],
  prerequisites: ["neural-network"],
  widgets: [],
  accent: "#c78a12",
  glyph: "🧪",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "描绘 AI4Science 版图：蛋白质、分子、材料、气象、PDE 求解五大主战场及各自的数据形态。",
        "理解蛋白质语言模型（ESM-2 的掩码氨基酸预测）为何能免费吸收进化信息，以及 AlphaFold2 的 Evoformer/IPA 与端到端结构输出为何是范式突破。",
        "掌握分子的三种表示（SMILES/图/3D 坐标）及 VAE、GAN、扩散、流匹配在各表示上的用法。",
        "理解等变性约束（SE(3)/等变消息传递）为什么是 3D 力场的正确归纳偏置，PINN 如何把 PDE 残差写进损失，神经算子如何「学算子而非学解」。",
        "能评估 AI 气象模型（GraphCast/GenCast）的成色与科学 AI 的三大局限：幻觉、评测、湿实验闭环。",
      ],
      itemsEn: [
        "Map the AI4Science landscape: proteins, molecules, materials, weather, and PDE solving, each with its own data morphology.",
        "Understand why protein language models (ESM-2's masked-amino-acid prediction) absorb evolutionary information for free, and why AlphaFold2's Evoformer/IPA plus end-to-end structure output was a paradigm break.",
        "Master the three molecular representations (SMILES/graphs/3D coordinates) and how VAEs, GANs, diffusion, and flow matching are deployed on each.",
        "Explain why equivariance constraints (SE(3)/equivariant message passing) are the right inductive bias for 3D force fields, how PINNs fold PDE residuals into the loss, and how neural operators \"learn the operator, not the solution\".",
        "Judge the mettle of AI weather models (GraphCast/GenCast) and the three limits of scientific AI: hallucination, evaluation, and the wet-lab loop.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要 AI for Science？",
      markdown: `科学的传统支柱是**理论**与**实验**（加上计算模拟这第三支柱）。但当系统复杂到第一性原理算不动时——蛋白质折叠的构型空间是天文数字（Levinthal 悖论：512 个残基的蛋白若穷举构象比宇宙年龄还久）、分子动力学被 DFT 的 $O(N^3)$ 复杂度卡死、数值天气预报要在超算上解百万网格的偏微分方程——**数据驱动的学习**成了第四条腿。

2020 年代的成果清单足以让任何领域侧目：AlphaFold2 把实验级蛋白质结构预测从数年缩到数分钟，2024 年 Nagpal、Hassabis、Jumper 因此获诺贝尔化学奖；ESM 系列与 ProtTrans 证明「只读序列不读结构」的语言模型也能预测突变效应、设计新酶；材料领域 GNoME 一次发现 220 万种稳定晶体（约等于人类八百年合成量）；气象领域 GraphCast 在多数指标上击败业务数值预报的 ECMWF HRES，GenCast 首次让 AI 在集合预报技巧上超越传统；数学领域 AlphaProof/AlphaEvolve（2025）开始自动猜想与优化算法发现（矩阵乘）。

这些系统成功的共同配方是：**把领域不变量做进架构**（等变性、置换不变性、物理残差），**把数据富矿挖成自监督任务**（进化序列、轨迹、再分析数据），**把昂贵的评估变成可微损失**（能量、PDE 残差、似然）。学 AI4Science，学的就是「科学先验 × 深度学习」这门翻译术：怎么把对称性写成网络结构、把守恒律写成损失函数、把百万年进化写成上下文。`,
      markdownEn: `Science has traditionally rested on **theory** and **experiment** (with computational simulation as the third pillar). But when systems outgrow first-principles compute — the conformational space of protein folding is astronomical (Levinthal's paradox: exhaustive sampling of a 512-residue protein exceeds the age of the universe), molecular dynamics is throttled by DFT's $O(N^3)$ scaling, numerical weather prediction grinds PDEs over million-cell meshes on supercomputers — **data-driven learning** becomes the fourth leg.

The 2020s scoreboard turns heads in every field: AlphaFold2 compressed experiment-grade protein structure prediction from years to minutes, earning Nagpal, Hassabis, and Jumper the 2024 Nobel Prize in Chemistry; the ESM and ProtTrans lines proved that language models reading sequences only — no structures — can still predict mutation effects and design new enzymes; in materials, GNoME surfaced 2.2 million stable crystals at once (some eight centuries of human synthesis); in weather, GraphCast beat ECMWF's operational HRES on most verification targets, and GenCast became the first AI to top traditional ensembles on forecast skill; in mathematics, AlphaProof and AlphaEvolve (2025) now automate conjecture and have found faster matrix-multiplication algorithms.

The shared recipe behind these wins: **bake domain invariants into the architecture** (equivariance, permutation invariance, physical residuals), **mine data riches into self-supervised tasks** (evolutionary sequences, trajectories, reanalysis archives), and **turn expensive evaluation into differentiable losses** (energies, PDE residuals, likelihoods). Studying AI4Science is studying this translation craft between scientific priors and deep learning: symmetry as architecture, conservation as loss, and a hundred million years of evolution as context.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**蛋白质是 20 个字母写的书，进化是唯一的作者。** 自然界没有给我们「结构手册」，却留下了 2.5 亿条测序序列——每两条同源序列的差异里都刻着「哪些位置可以换、哪些必须守恒、哪两个残基必须手拉手（共变）」。ESM-2 做的事简单到残忍：像 BERT 一样随机遮掉 15% 的氨基酸让模型猜。猜对一个被遮的位置，等于免费学到「这个位置被进化锁死」或「谁能替它」的约束；这些约束的集合，几乎就是折叠结构的另一种编码。所以语言模型不用看任何结构，就能把折叠「读」出来——AlphaFold2 的 MSA 模块（Evoformer）本质上是把同样的共变信息显式地做成注意力层间的行-列双向更新。

**AlphaFold2 的第二重突破是「端到端输出几何」。** 前代方法把结构拆成二面角或距离图分类再拼接，误差层层传递；AF2 让网络直接维护每个残基的**刚体坐标系**（Frame Affine），在结构模块里迭代刷新，并用「不变点注意力」让两个残基交换信息时只看**相对**位置——几何天然正确。

**分子世界有三个坐标系，选择表示就是选择偏置。** SMILES 把分子写成字符串（可以「说分子话」，但同一分子有无数写法、语法还可能非法）；图丢掉几何但保住连接（消息传递网络天然置换不变）；3D 坐标最物理，但要求网络尊重刚体运动——否则同一分子转个角度能量就变了，荒谬。等变网络（NequIP/MACE 的张量积、e3nn 库）把「旋转后原子力跟着旋转」做进权重结构，于是一百万条 DFT 轨迹就能学到化学精度力场，比传统经验力场快两个量级还不丢精度。

**PINN 的直觉是把「定律」当第二个数据集。** 网络不再只拟合观测点，还被要求在全空间随机撒的配点上满足 $y''+y=0$：把微分用自动微分算出、残差进损失。观测稀疏、几何复杂时，物理残差就是免费的正则项。**AI 气象的直觉**是：45 年 ERA5 再分析数据 = 被物理引擎「演示」了 45 年的巨型监督数据集，图网络在 1 度网格上学「明天减今天」的增量算子，推理从小时级掉到秒级——精度来自数据里编码的物理，速度来自砍掉显式求解。`,
      markdownEn: `**Proteins are books written in 20 letters, and evolution is the only author.** Nature left us no structure manual but 250 million sequenced proteins — the differences between two homologous sequences encode which positions may vary, which are locked, and which residues must hold hands (covariation). ESM-2 does something brutally simple: mask 15% of the amino acids BERT-style and make the model guess. Guessing a masked position right is free tuition on "this site is locked by evolution" or "these residues can substitute"; the aggregate of those constraints is nearly another encoding of the fold. Hence a language model can read out the fold without ever seeing a structure — AlphaFold2's MSA stack (the Evoformer) is the same covariation signal, made explicit as row-column alternating attention updates.

**AlphaFold2's second breakthrough is end-to-end geometry.** Predecessors split structure into dihedral or distance-map classification and stitched, compounding errors; AF2 lets the network maintain a rigid-body **frame per residue** (Frame Affine), refined iteratively in the structure module, with **invariant point attention** so two residues exchange information purely through **relative** geometry — rotation and translation fall out for free, and geometry comes out right by construction.

**The molecular world has three coordinate systems, and choosing a representation means choosing a bias.** SMILES writes molecules as strings (models can "speak molecule", but one molecule has countless spellings and grammar can break); graphs keep connectivity and discard geometry (message passing is permutation-invariant for free); 3D coordinates are maximally physical but demand that networks respect rigid motion — otherwise rotating a molecule changes its predicted energy, which is absurd. Equivariant networks (tensor-product convolutions in NequIP/MACE, many-body terms in Allegro, the e3nn library) hard-wire "forces rotate when you rotate the atoms" into the weight structure, so a million DFT trajectories buy chemical-accuracy force fields two orders of magnitude faster than classical empirical ones without losing accuracy.

**PINN's intuition: treat the law as a second dataset.** The network must not only fit observed points but also satisfy $y''+y=0$ at random collocation points across the domain: differentiate by automatic differentiation, push the residual into the loss. Where observations are sparse and geometry complex, the physics residual is a free regularizer. **The AI-weather intuition**: 45 years of ERA5 reanalysis = a colossal supervised dataset "demonstrated" by a physics engine, where a graph net learns the "tomorrow minus today" increment operator on a 1-degree grid — inference drops from hours to seconds. Accuracy comes from physics encoded in data; speed comes from deleting the explicit solve.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**第四范式（数据密集型科学）**：Jim Gray 提出「实验→理论→计算→数据探索」四段论；AI4Science 即在机器学习上做科学发现，2023 年后扩展出自动实验室（self-driving lab）与 AI 数学家（AlphaProof）两支。",
        "**序列 vs 结构**：蛋白质数据库 PDB 约 20 万条实验结构 vs UniProt 数亿条序列——结构贵、序列便宜，这正是「用语言模型学结构」的经济学基础。",
        "**蛋白质语言模型（pLM）**：ESM-2（最高 150 亿参数）、ProtTrans 在海量序列上做掩码氨基酸预测（MLM 同款目标）；表示可直接预测二级结构、接触图、突变效应（ESM-1v），是「进化信息藏在序列里」的实证。",
        "**AlphaFold2**：Evoformer 对 MSA（多序列比对）与残基对做行-列双向注意力更新；Structure Module 用 Frame Affine 维护每残基刚体坐标、IPA 保证 SE(3) 不变；端到端回归原子坐标 + pLDDT 置信度，2020 CASP14 逼近实验精度。",
        "**AlphaFold DB 与逆向设计**：AFDB 公开 2 亿+预测结构成为生物学公共基础设施；RFdiffusion（扩散生成骨架）+ ProteinMPNN（序列设计）把「先结构后序列」的 de novo 蛋白设计变成流水线，ESM3/Chroma 走生成式语言模型路线。",
        "**分子三表示**：SMILES/SELFIES 字符串（可语言建模，语法脆弱）、图（GNN 消息传递，置换不变）、3D 坐标+原子类型（物理完备，需等变性）。",
        "**分子生成**：JT-VAE/GCPN 在图上做片段级生成，GFlowNet 用流平衡采样目标分布，REINVENT/libInvent 用强化学习/扩散做基于结构的药物设计；2023 年后等变扩散与流匹配（如 MDLM 离散扩散、FluxMol）成为 3D 分子生成主流。",
        "**等变网络与学习力场**：NequIP/MACE 用高阶张量积特征保证严格等变，Allegro 用局域体元素；力场精度达 DFT 的 kJ/mol 级、速度接近经验力场，分子模拟从百纳秒推进到微秒-毫米尺度。「等变性」细节见架构课程（arch-equivariant）。",
        "**PINN（物理信息神经网络）**：损失 $L=L_{data}+\\lambda_1 L_{PDE}+\\lambda_2 L_{BC}$，微分全靠自动微分；适合正问题与参数反演，对高频/长时间混沌问题需课程化加权（如残差自适应采样、VA-PINN）。",
        "**神经算子（Neural Operator）**：DeepONet/FNO 学「函数空间到函数空间」的算子而非单条解，一次训练多初值复用，分辨率无关（FNO 谱卷积）；是 CFD 替代求解器的主流路线。",
        "**AI 气象**：GraphCast（图网格编码器-处理器-解码器 + 迭代滚动，0.25 度 6 小时步）与 GenCast（扩散模型直接生成集合预报）在 15 天预报技巧上超越 ECMWF 传统 HRES/ENS；后续 AIFS（业务化）、NeuralGCM（混合建模）展示不同融合姿态。",
        "**三大局限**：①幻觉/物理违背（生成不存在的分子、打破守恒）；②评测偏差（测试集泄露、分布外泛化弱，AF2 对无序蛋白/复合物仍吃力）；③湿实验闭环贵（预测到验证之间仍是科研瓶颈，正被自动实验室缓解）。",
      ],
      itemsEn: [
        "**The fourth paradigm (data-intensive science)**: Jim Gray's ladder — experimental, theoretical, computational, data exploration. AI4Science is scientific discovery atop machine learning; since 2023 it has sprouted self-driving labs and AI mathematicians (AlphaProof).",
        "**Sequences vs structures**: the PDB holds ~200k experimentally solved structures against hundreds of millions of UniProt sequences — structures are expensive, sequences are cheap; the whole economic case for reading folds with language models.",
        "**Protein language models (pLMs)**: ESM-2 (up to 15B parameters) and ProtTrans run masked-amino-acid prediction (the very MLM objective) over massive sequence banks; their embeddings directly predict secondary structure, contact maps, and mutation effects (ESM-1v) — proof that evolutionary information lives in sequences.",
        "**AlphaFold2**: the Evoformer runs row-column alternating attention over the MSA (multiple sequence alignment) and residue-pair stack; the structure module keeps per-residue rigid frames via Frame Affine with IPA guaranteeing SE(3) invariance; it regresses atom coordinates plus pLDDT confidence end to end, reaching experimental accuracy at CASP14 (2020).",
        "**AlphaFold DB and inverse design**: the AFDB's 200M+ predicted structures became public biological infrastructure; RFdiffusion (diffusion over backbones) plus ProteinMPNN (sequence design) industrialized de novo design in a structure-then-sequence pipeline, with ESM3/Chroma pursuing generative language-model routes.",
        "**Three molecular representations**: SMILES/SELFIES strings (language-model-able, brittle grammar), graphs (message-passing GNNs, permutation invariant), and 3D coordinates with atom types (physically complete, demands equivariance).",
        "**Molecular generation**: JT-VAE/GCPN generate fragment-wise over graphs; GFlowNets sample target distributions via flow balance; REINVENT/libInvent apply reinforcement learning and diffusion for structure-based drug design. Since 2023, equivariant diffusion and flow matching (discrete diffusion like MDLM, FluxMol) have become mainstream for 3D molecules.",
        "**Equivariant networks and learned force fields**: NequIP/MACE enforce strict equivariance with high-order tensor-product features; Allegro uses localized body-ordered terms. Force fields now hit DFT accuracy in kJ/mol at near-empirical speed, pushing simulations from hundreds of nanoseconds to microseconds and beyond. See the architecture course (arch-equivariant) for the equivariance details.",
        "**PINNs (physics-informed neural networks)**: a loss $L=L_{data}+\\lambda_1 L_{PDE}+\\lambda_2 L_{BC}$ with all derivatives by automatic differentiation; excellent for forward problems and parameter inversion, while high-frequency or long-chaotic-time regimes need curriculum and adaptive residual weighting (e.g. VA-PINN).",
        "**Neural operators**: DeepONet/FNO learn maps between function spaces rather than a single solution — train once, reuse across initial conditions, resolution-independent (FNO's spectral convolutions); the mainstream route to surrogate CFD solvers.",
        "**AI weather**: GraphCast (graph-mesh encoder-processor-decoder, iterated rolling at 0.25 degrees on 6-hour steps) and GenCast (diffusion directly generating ensembles) beat ECMWF's operational HRES/ENS at 15-day skill; successors AIFS (operational) and NeuralGCM (hybrid) show contrasting fusion stances.",
        "**Three limits**: (i) hallucination and physical violation (impossible molecules, broken conservation); (ii) evaluation bias (test-set leakage, weak out-of-distribution generalization — AF2 still struggles with disordered proteins and large complexes); (iii) the wet-lab loop remains the bottleneck between prediction and validation, partially eased by automated labs.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 掩码氨基酸预测：pLM 的自监督目标

与 BERT 完全同构：对序列 $x=(x_1,\\dots,x_L)$，$x_i\\in\\{20 种氨基酸\\}$，随机取掩码集 $M$（15%），最大化

$$\\mathcal{L}_{MLM}=-\\,\\mathbb{E}_{x}\\sum_{i\\in M}\\log p_\\theta(x_i\\mid x_{\\backslash M})$$

单条序列看似只有一个监督信号，但同源家族里掩码位置的「可替代氨基酸分布」被数百万条序列反复投票——模型学到的是**进化适应性地形（fitness landscape）**的投影，与折叠约束互为对偶。实验证据：ESM-1v 的掩码似然比直接对应突变扫描（r≈0.8）。

### 2. SE(3) 等变约束：力场的正确偏置

势能面必须满足：刚体变换不改变能量、旋转后力向量同旋。设 $g=(R,t)\\in SE(3)$ 作用于原子构型 $X=\\{x_i\\}$，要求能量 $E$ 为**不变量**、力 $F=-\\nabla_X E$ 为**等变量**：

$$E(gX)=E(X),\\qquad F(gX)=R\\,F(X)$$

普通 MLP/图网络只满足置换不变，等变性要靠架构：用球谐特征 $Y^l_m$ 把原子邻域展开成不可约表示，层间用 Clebsch–Gordan 张量积耦合（$l_1\\otimes l_2\\to l$），权重只在该耦合的不变子空间里取——等变性由构造保证；只保不变则样本效率大降（NequIP 报告需多两个数量级的数据）。力作为能量梯度的副作用是**自动守恒**：无旋与能量守恒由自动微分免费给出。

### 3. PINN：把方程写进损失

求 $y''+y=0,\\ y(0)=1,\\ y'(0)=0$（真解 $\\cos t$）。用网络 $u_\\theta(t)$ 逼近，损失三项：

$$L(\\theta)=\\underbrace{\\lambda_d\\sum_i\\|u_\\theta(t_i)-y_i\\|^2}_{数据项}+\\underbrace{\\lambda_r\\sum_j\\big\\|u_\\theta''(t_j)+u_\\theta(t_j)\\big\\|^2}_{PDE 残差}+\\underbrace{\\lambda_b\\big(|u_\\theta(0)-1|^2+|u_\\theta'(0)|^2\\big)}_{边界/初始条件}$$

关键在于 $u_\\theta''$ 由**自动微分**对计算图再导一次（反传的反传），不需要差分网格。配点在域内随机撒：网络在「没数据的点」被方程约束——物理即正则。PDE 情形同理，残差 $\\mathcal{N}[u]=\\partial_t u+c\\cdot\\nabla u-\\nu\\Delta u$ 全靠 autograd；难点是三项权重的病态平衡与频谱偏置。

### 4. 神经算子：学映射而非学解

经典求解器对每个初值 $a$ 重解一次；算子学习追求学 $G:a\\mapsto u$（如热方程的解算子）。FNO 的核心层在频域做全局卷积：

$$v_l(x)=\\sigma\\Big(W_l v_{l-1}(x)+\\mathcal{F}^{-1}\\big(R_l\\,\\mathcal{F}v_{l-1}(x)\\big)\\Big),\\qquad R_\\theta\\ \\text{截断到 } |k|\\le K$$

频域乘积即空间卷积，$O(N\\log N)$ 且**离散化一致**：在 64 网格训练、1024 网格推理几乎不掉点——这正是替代多分辨率 CFD 求解器的关键性质。

### 5. 生成模型用于分子：呼应生成课程

等变扩散在坐标 + 原子类型上加噪-去噪，SE(3) 等变保证轨迹不破坏物理对称性；流匹配用直线路径 + 等变速度场压缩采样步数；离散扩散（MDLM 式掩码解码）处理原子类型与键。评估三件套仍是化学特供：QED/SA、对接打分、湿实验命中率——最后一项至今教所有生成模型做人。`,
      markdownEn: `### 1. Masked amino-acid prediction: the pLM self-supervised objective

Exactly BERT's setup: for a sequence $x=(x_1,\\dots,x_L)$, $x_i$ among the 20 amino acids, take a random mask set $M$ (15%) and maximize

$$\\mathcal{L}_{MLM}=-\\,\\mathbb{E}_{x}\\sum_{i\\in M}\\log p_\\theta(x_i\\mid x_{\\backslash M})$$

A single sequence seems to carry one supervision bit, but across a homologous family the "acceptable-substitution distribution" at each masked position is voted on by millions of homologs — what the model actually learns is a projection of the evolutionary **fitness landscape**. Evidence: ESM-1v's masked-likelihood ratios track mutation-scanning experiments (correlation r≈0.8).

### 2. The SE(3) equivariance constraint: force fields' correct bias

A potential-energy surface must leave energy unchanged under rigid motions and rotate forces with the system. Writing $g=(R,t)\\in SE(3)$ acting on atomic configurations $X=\\{x_i\\}$, energy $E$ must be an **invariant** and forces $F=-\\nabla_X E$ **equivariant**:

$$E(gX)=E(X),\\qquad F(gX)=R\\,F(X)$$

Plain MLPs/graph nets only give permutation invariance; equivariance must be architectural. Expand each atomic neighborhood in spherical harmonics $Y^l_m$ into irreducible representations, couple layers with Clebsch–Gordan tensor products ($l_1\\otimes l_2\\to l$), and restrict weights to the invariant subspace of each coupling — equivariance then holds by construction (e3nn auto-generates the equivariance tensors). Keeping only invariance wrecks sample efficiency (NequIP reports two orders of magnitude more data for equal accuracy). Taking forces as energy gradients also buys **automatic conservation**: the field is curl-free and energy-conserving by autograd, for free.

### 3. PINNs: the equation, folded into the loss

Solve $y''+y=0,\\ y(0)=1,\\ y'(0)=0$ (true solution $\\cos t$) with a network $u_\\theta(t)$ and a three-term loss:

$$L(\\theta)=\\underbrace{\\lambda_d\\sum_i\\|u_\\theta(t_i)-y_i\\|^2}_{data}+\\underbrace{\\lambda_r\\sum_j\\big\\|u_\\theta''(t_j)+u_\\theta(t_j)\\big\\|^2}_{PDE\\ residual}+\\underbrace{\\lambda_b\\big(|u_\\theta(0)-1|^2+|u_\\theta'(0)|^2\\big)}_{initial\\ conditions}$$

The crux: $u_\\theta''$ comes from **automatic differentiation** differentiating the graph once more (backprop of backprop) — no finite-difference grid anywhere. Collocation points $t_j$ scatter uniformly through the domain: away from data the equation itself constrains the net — physics as a regularizer. PDEs work the same, the residual $\\mathcal{N}[u]=\\partial_t u+c\\cdot\\nabla u-\\nu\\Delta u$ fully by autograd; training pain lies in the ill-balanced weights (residual gradients are naturally huge) and the spectral bias toward low frequencies — the weighted/NTK-curriculum methods of the 2020s all attack exactly this.

### 4. Neural operators: learn the map, not the solution

Classical solvers restart per initial condition $a$; operator learning aims to learn $G:a\\mapsto u$ (say, the heat-equation solution map). FNO's core layer convolves globally in frequency space:

$$v_l(x)=\\sigma\\Big(W_l v_{l-1}(x)+\\mathcal{F}^{-1}\\big(R_l\\,\\mathcal{F}v_{l-1}(x)\\big)\\Big),\\qquad R_\\theta\\ \\text{truncated to } |k|\\le K$$

A frequency-domain product is a spatial convolution: $O(N\\log N)$ and **discretization-consistent** — train on a 64-grid, deploy on 1024 with little loss, the very property needed to replace multi-resolution CFD solvers.

### 5. Generative models for molecules: an echo of the generation course

3D molecular generation deploys the generation course toolkit piece by piece: equivariant diffusion noises and denoises coordinates plus atom types, SE(3)-equivariance keeping trajectories from breaking physical symmetry; flow matching (FluxMol and peers) uses straight probability paths with equivariant velocity fields, compressing sampling steps further; discrete diffusion (MDLM, ProteinMPNN-style masked decoding) handles atom types and bonds. The evaluation triad remains chemistry-specific: QED/SA synthesizability, docking scores, and wet-lab hit rate — the last still humbles every generative model.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `画面中央是一条多肽链从「字符串」到「折叠结构」的流水线。

- **第一步（读序列）**：20 个字母的序列条上随机几个字母被涂黑（掩码），模型猜中时该位置亮起绿色——同一位置在数百条同源序列里被不同氨基酸替换又投票，屏幕上这些替换像涟漪一样汇聚成「进化分布」热力条；共变的两列之间拉出细线，逐渐编织成接触图的雏形。
- **第二步（几何迭代）**：残基对之间出现相对坐标架（三根正交小箭头），IPA 注意力只读取两架之间的相对旋转/平移——把整个分子旋转 90°，所有箭头跟着转、连线上的数值纹丝不动（不变性的现场演示）。
- **第三步（等变力场对照）**：同一水分子旋转前后并排显示，普通 MLP 的能量读数变了（红色警示），等变网络的读数不变、力向量精确随分子旋转（绿色）；下方样本效率曲线显示达到 1 kJ/mol 精度所需轨迹数差两个数量级。
- **第四步（PINN 视角）**：解 $\\cos t$ 的曲线上只有 3 个数据点（蓝点），但全区间布满配点（灰点）；训练动画中网络先贴住数据点，随后「被方程推着」在数据空白处弯出正确弧度——物理残差就是看不见的第二个数据集。`,
      markdownEn: `Center stage: an assembly line from "string" to "fold" for one polypeptide chain.

- **Step 1 (reading the sequence)**: a few letters of the 20-letter strip get blacked out (masked); positions the model guesses right glow green. Across hundreds of homologs the substitutes at that position arrive like ripples, pooling into an "evolution distribution" heatbar; thin lines string covarying columns together — a contact map crystallizing out of pure text.
- **Step 2 (geometric iteration)**: residue pairs sprout relative frames (three orthogonal micro-arrows); IPA attention reads only the relative rotation/translation between frames — rotate the whole molecule 90° and every arrow turns with it while the numbers on the connecting lines refuse to budge (invariance, live).
- **Step 3 (equivariant force-field control)**: one water molecule rendered side-by-side before and after rotation; the plain MLP's energy readout disagrees (red alert) while the equivariant net reads identical energy and rotates its force vectors exactly with the molecule (green); below, the sample-efficiency curves need two orders of magnitude fewer trajectories to hit 1 kJ/mol.
- **Step 4 (the PINN view)**: the solution curve of $\\cos t$ carries only 3 data points (blue), yet gray collocation points blanket the whole interval; in the training animation the net first nails the blue points, then the equation itself bends the gaps into the correct arc — the physics residual is a second, invisible dataset.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

# 用 PINN 思想解 ODE: y'' + y = 0, y(0)=1, y'(0)=0  (真解 cos t)
# 教学用「傅里叶特征 + 线性层」手写 autograd 版:
# u(t) = sum_k [ a_k cos(w_k t) + b_k sin(w_k t) ]  -> u'' 可解析求 (autograd 同理)
rng = np.random.default_rng(0)
K = 8
w = np.arange(1, K + 1) * (np.pi / 2)          # 固定频率基
a = rng.normal(0, 0.5, K); b = rng.normal(0, 0.5, K)

def u(t, p):
    a, b = p[:K], p[K:]
    return a @ np.cos(np.outer(w, t)) + b @ np.sin(np.outer(w, t))

def du(t, p):        # 解析一阶导 (等价于自动微分)
    a, b = p[:K], p[K:]
    return -a @ (np.sin(np.outer(w, t)) * w[:, None]) \\
           + b @ (np.cos(np.outer(w, t)) * w[:, None])

def d2u(t, p):       # 解析二阶导 = 网络对计算图再求一次导
    a, b = p[:K], p[K:]
    return -a @ (np.cos(np.outer(w, t)) * (w ** 2)[:, None]) \\
           - b @ (np.sin(np.outer(w, t)) * (w ** 2)[:, None])

# 数据点(稀疏) + 配点(物理) + 初始条件, 三项损失
t_d = np.array([0.5, 2.0, 4.0])                 # 仅有 3 个观测
y_d = np.cos(t_d)
t_r = rng.uniform(0, 5, 50)                     # PDE 残差配点

lam_d, lam_r, lam_b, lr = 1.0, 1.0, 10.0, 0.05
for it in range(4000):
    p = np.concatenate([a, b])
    res = d2u(t_r, (a, b)) + u(t_r, (a, b))      # PDE 残差 u''+u
    ic1, ic2 = u(np.array([0.0]), (a, b))[0], du(np.array([0.0]), (a, b))[0]
    loss = (lam_d * np.sum((u(t_d, (a, b)) - y_d) ** 2)
            + lam_r * np.mean(res ** 2)
            + lam_b * (ic1 - 1) ** 2 + lam_b * ic2 ** 2)
    if it % 1000 == 0:
        print(f"iter {it:4d}  loss {loss:.5f}  |  残差均方 {np.mean(res**2):.6f}")
    # 数值梯度下降演示 (真实 PINN: autograd + Adam)
    for i, arr in enumerate([a, b]):
        num = np.zeros_like(arr)
        for j in range(len(arr)):
            e = np.eye(len(arr))[j] * 1e-4
            a2, b2 = (a + e, b) if i == 0 else (a, b + e)
            pp = np.concatenate([a2, b2])
            r2 = d2u(t_r, pp) + u(t_r, pp)
            l2 = (lam_d * np.sum((u(t_d, pp) - y_d) ** 2)
                  + lam_r * np.mean(r2 ** 2)
                  + lam_b * (u(np.array([0.0]), pp)[0] - 1) ** 2
                  + lam_b * du(np.array([0.0]), pp)[0] ** 2)
            num[j] = (l2 - loss) / 1e-4
        if i == 0: a -= lr * num
        else:      b -= lr * num

ts = np.linspace(0, 5, 6)
print("t:      ", np.round(ts, 1))
print("u_pred: ", np.round(u(ts, (a, b)), 3))
print("cos t:  ", np.round(np.cos(ts), 3))
# 3 个观测点 + 方程残差 -> 整条曲线被「扶」成 cos
\`\`\`

> 真实 PINN 用 PyTorch：对 $t$ 设 \`requires_grad=True\`、\`torch.autograd.grad(u, t, create_graph=True)\` 连导两次，损失同构，再交给 Adam；高维 PDE 与湍流场景需残差自适应采样、课程化权重（如 NTK 加权），或干脆改用神经算子（FNO）。`,
      markdownEn: `\`\`\`python
import numpy as np

# A PINN-flavored solve of y'' + y = 0, y(0)=1, y'(0)=0  (true solution cos t)
# Teaching build: Fourier features + linear head, with analytic "autograd"
# u(t) = sum_k [ a_k cos(w_k t) + b_k sin(w_k t) ]  -> u'' in closed form (autograd does the same)
rng = np.random.default_rng(0)
K = 8
w = np.arange(1, K + 1) * (np.pi / 2)          # fixed frequency basis
a = rng.normal(0, 0.5, K); b = rng.normal(0, 0.5, K)

def u(t, p):
    a, b = p[:K], p[K:]
    return a @ np.cos(np.outer(w, t)) + b @ np.sin(np.outer(w, t))

def du(t, p):        # analytic first derivative (equivalent to autograd)
    a, b = p[:K], p[K:]
    return -a @ (np.sin(np.outer(w, t)) * w[:, None]) \\
           + b @ (np.cos(np.outer(w, t)) * w[:, None])

def d2u(t, p):       # analytic second derivative = differentiating the graph once more
    a, b = p[:K], p[K:]
    return -a @ (np.cos(np.outer(w, t)) * (w ** 2)[:, None]) \\
           - b @ (np.sin(np.outer(w, t)) * (w ** 2)[:, None])

# sparse data points + collocation (physics) + initial conditions: the 3-term loss
t_d = np.array([0.5, 2.0, 4.0])                 # only 3 observations
y_d = np.cos(t_d)
t_r = rng.uniform(0, 5, 50)                     # PDE-residual collocation points

lam_d, lam_r, lam_b, lr = 1.0, 1.0, 10.0, 0.05
for it in range(4000):
    p = np.concatenate([a, b])
    res = d2u(t_r, (a, b)) + u(t_r, (a, b))      # PDE residual u''+u
    ic1, ic2 = u(np.array([0.0]), (a, b))[0], du(np.array([0.0]), (a, b))[0]
    loss = (lam_d * np.sum((u(t_d, (a, b)) - y_d) ** 2)
            + lam_r * np.mean(res ** 2)
            + lam_b * (ic1 - 1) ** 2 + lam_b * ic2 ** 2)
    if it % 1000 == 0:
        print(f"iter {it:4d}  loss {loss:.5f}  |  mean res^2 {np.mean(res**2):.6f}")
    # numeric gradient descent for the demo (real PINNs: autograd + Adam)
    for i, arr in enumerate([a, b]):
        num = np.zeros_like(arr)
        for j in range(len(arr)):
            e = np.eye(len(arr))[j] * 1e-4
            a2, b2 = (a + e, b) if i == 0 else (a, b + e)
            pp = np.concatenate([a2, b2])
            r2 = d2u(t_r, pp) + u(t_r, pp)
            l2 = (lam_d * np.sum((u(t_d, pp) - y_d) ** 2)
                  + lam_r * np.mean(r2 ** 2)
                  + lam_b * (u(np.array([0.0]), pp)[0] - 1) ** 2
                  + lam_b * du(np.array([0.0]), pp)[0] ** 2)
            num[j] = (l2 - loss) / 1e-4
        if i == 0: a -= lr * num
        else:      b -= lr * num

ts = np.linspace(0, 5, 6)
print("t:      ", np.round(ts, 1))
print("u_pred: ", np.round(u(ts, (a, b)), 3))
print("cos t:  ", np.round(np.cos(ts), 3))
# 3 observations + the equation's residual -> the whole curve gets "nudged" into cos
\`\`\`

> A real PINN is PyTorch: set \`requires_grad=True\` on $t$, call \`torch.autograd.grad(u, t, create_graph=True)\` twice in a row, keep the same three-term loss, hand it to Adam; high-dimensional PDEs and turbulence need adaptive residual sampling and curriculum weights (NTK-style), or simply switch to neural operators (FNO).`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **药物发现**：Insilico Medicine 的 ISM001-055（特发性肺纤维化）成为首批进入 II/III 期的 AI 设计药物之一；生成模型 + 自由能微扰（Schrödinger/FEP+）+ 对接虚拟筛选组成主流管线；AlphaFold 3（2024）把蛋白质-配体/核酸复合物结构一起预测，直接服务抗体与降解剂设计。
- **蛋白质工程**：ESM3、RFdiffusion + ProteinMPNN 设计出可表达的 novo 蛋白与结合蛋白（binder），RFC/ binder 竞赛（Capraro 等 2025）显示「AI 设计→湿实验验证」命中率从早期的个位数百分比升到 10–30%；自适应实验室（如 Liverpool 的移动化学家）把合成-测试-学习闭环自动化。
- **材料**：GNoME（DeepMind, Nature 2023）发现 38 万种「可合成」稳定材料与 220 万候选晶体；A-Lab 自主合成出新相；固体电解质、正极、光伏材料都有 AI 加速的实例。
- **气象与气候**：GraphCast/GenCast/AIFS 进入业务前评估与部分业务运行（ECMWF 2024 起提供 GraphCast 产品）；混合建模（NeuralGCM）把 ML 子模型插进动力内核做气候预估——气候敏感性问题仍需物理一致性兜底。
- **数学与算法**：AlphaGeometry 解 IMO 几何题、FunSearch/AlphaEvolve 发现新矩阵乘法算法与数据中心调度启发式（2025），AI 开始产出「人类会引用」的科学工件。
- **注意**：AI 预测仍需实验确认（pLDDT 低区、环区、复合物界面）；生成分子的合成可行性是硬约束；气象 AI 在极端事件与气候外推上仍要谦逊。`,
      markdownEn: `- **Drug discovery**: Insilico Medicine's ISM001-055 (idiopathic pulmonary fibrosis) became one of the first AI-designed drugs to reach Phase II/III; generation plus free-energy perturbation (Schrödinger/FEP+) plus docking-based virtual screening forms the mainstream pipeline; AlphaFold 3 (2024) predicts protein-ligand/nucleic-acid complexes outright, feeding antibody and degrader design directly.
- **Protein engineering**: ESM3 and RFdiffusion + ProteinMPNN produce expressible de novo proteins and binders, and the RFC/binder races (Capraro et al., 2025) show design-to-wet-lab hit rates climbing from single digits to 10–30%; self-driving labs (Liverpool's mobile chemist) automate the synthesize-test-learn loop.
- **Materials**: GNoME (DeepMind, Nature 2023) surfaced 380k synthesizable stable crystals among 2.2M candidates; A-Lab autonomously synthesized new phases; solid electrolytes, cathodes, and photovoltaics all have AI-accelerated case studies.
- **Weather and climate**: GraphCast/GenCast/AIFS are entering operational evaluation and partial production (ECMWF has served GraphCast products since 2024); hybrid modeling (NeuralGCM) bolts ML subgrid models onto dynamical cores for climate projection — climate sensitivity still needs physical consistency as the backstop.
- **Mathematics and algorithms**: AlphaGeometry solves IMO geometry, FunSearch and AlphaEvolve found new matrix-multiplication algorithms and data-center scheduling heuristics (2025) — AI is starting to produce artifacts humans cite.
- **Caveats**: AI predictions still need experimental confirmation (low-pLDDT regions, loops, complex interfaces); synthetic accessibility is the hard constraint on generated molecules; weather AI must stay humble on extremes and climate extrapolation.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "sci-q1",
          question: "蛋白质语言模型不用任何结构标注就能预测折叠与突变效应，根本原因是？",
          options: [
            "氨基酸性质由化学教科书决定，与数据无关",
            "数亿条同源序列中，每个位置的可替换模式与共变关系隐式编码了结构的物理约束",
            "Transformer 的注意力机制天然输出三维坐标",
            "序列长度与蛋白质大小成正比",
          ],
          correctIndex: 1,
          explanation:
            "进化是对结构可行性的持续采样实验：功能与结构禁入的突变被淘汰，需要协同的残基对共变。掩码预测任务迫使模型吸收这张「进化适应性地形」，而它几乎就是折叠约束的对偶表述，因此表示中自然涌现二级结构、接触图与突变效应。",
        },
        {
          id: "sci-q2",
          question: "学习力场要求网络对原子旋转平移满足等变/不变性，最核心的收益是？",
          options: [
            "模型参数量更小",
            "物理对称性由构造保证，避免网络把坐标系当特征，样本效率提升数量级且力自动守恒",
            "训练不需要 GPU",
            "可以不用 DFT 数据",
          ],
          correctIndex: 1,
          explanation:
            "能量是标量（不变量）、力是向量（等变量）是硬物理。不加约束的网络会学出「指向实验室坐标轴」的假偏好，需要海量数据才能平均掉；等变架构把对称性写进权重结构，数据需求骤降，且力取能量梯度自动无旋守恒。",
        },
        {
          id: "sci-q3",
          question: "PINN 与传统数值求解器相比，其损失函数独有的组成部分是？",
          options: [
            "边界条件的最小二乘项",
            "在域内随机配点上用自动微分计算的 PDE 残差项",
            "预测值与观测值的均方误差",
            "L2 权重衰减",
          ],
          correctIndex: 1,
          explanation:
            "数值方法靠离散格式保证方程成立、靠数据给初边值；PINN 反过来：网络本身可微，方程以残差形式进入损失，在没数据的配点上被「审问」。数据项与边界项传统方法也有，唯有「方程即损失」是 PINN 的签名，代价是优化病态与训练不稳定。",
        },
      ],
      quizEn: [
        {
          id: "sci-q1",
          question: "Why can protein language models predict folds and mutation effects with zero structure labels?",
          options: [
            "Amino-acid properties come from chemistry textbooks, not data",
            "Across hundreds of millions of homologous sequences, per-position substitution patterns and covariation implicitly encode structural physics",
            "Transformer attention natively outputs 3D coordinates",
            "Sequence length is proportional to protein size",
          ],
          correctIndex: 1,
          explanation:
            "Evolution is a running experiment on structural feasibility: mutations that break function are culled, and residue pairs that must co-adapt covary. Masked prediction forces the model to absorb this fitness landscape — nearly the dual of fold constraints — so secondary structure, contacts, and mutation effects emerge in the representations.",
        },
        {
          id: "sci-q2",
          question: "Why require learned force fields to be equivariant/invariant under rigid motions? The core payoff is?",
          options: [
            "Fewer parameters",
            "Physical symmetry holds by construction, so the network cannot treat the coordinate frame as a feature — sample efficiency improves by orders of magnitude and forces conserve energy automatically",
            "Training needs no GPU",
            "DFT data becomes unnecessary",
          ],
          correctIndex: 1,
          explanation:
            "Energy is a scalar (invariant) and force a vector (equivariant) — hard physics. Unconstrained nets learn spurious preferences pointing at lab axes and need oceans of data to average them out; equivariant architectures fold symmetry into the weight structure, slashing data needs, and forces as energy gradients are curl-free and conserving for free.",
        },
        {
          id: "sci-q3",
          question: "Compared with traditional numerical solvers, which component of a PINN's loss is unique to it?",
          options: [
            "Least-squares terms on boundary conditions",
            "The PDE-residual term computed by automatic differentiation at random interior collocation points",
            "Mean squared error between predictions and observations",
            "L2 weight decay",
          ],
          correctIndex: 1,
          explanation:
            "Numerical schemes satisfy the equation via discretization and take initial/boundary data from input; PINNs invert this — the differentiable network is interrogated by the equation itself, as a residual loss at collocation points lacking data. Data and boundary terms exist in classical methods too; only \"equation-as-loss\" is PINN's signature, paid for in ill-conditioned optimization.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "AI4Science 的统一配方：领域不变量进架构（等变/置换/物理残差）+ 数据富矿进自监督任务（进化序列/轨迹/再分析）+ 昂贵评估进可微损失（能量/PDE 残差）。",
        "蛋白质：序列便宜结构贵 → pLM（ESM-2 掩码预测）吸收进化信息；AlphaFold2 用 Evoformer + IPA/Frame Affine 端到端出结构，AFDB 与 RFdiffusion/ProteinMPNN 把「读结构」延伸为「设计蛋白」。",
        "分子：SMILES/图/3D 三表示决定模型偏置；扩散与流匹配（+等变性）是 3D 生成主流，等变力场（NequIP/MACE）用 kJ/mol 精度把分子动力学提速数量级。",
        "物理与地球系统：PINN 把 PDE 残差写进损失（自动微分免网格），神经算子学函数空间映射（FNO 分辨率无关），GraphCast/GenCast 证明「数据里学物理」在业务级预报上可胜传统求解器。",
        "清醒剂：幻觉与物理违背、分布外评测、湿实验闭环仍限制着整个领域——AI 是第四范式的引擎，不是替代实验与理论的魔法。",
      ],
      itemsEn: [
        "AI4Science's shared recipe: domain invariants into the architecture (equivariance, permutation, physical residuals) + data riches into self-supervised tasks (evolution, trajectories, reanalysis) + expensive evaluation into differentiable losses (energy, PDE residuals).",
        "Proteins: cheap sequences, expensive structures → pLMs (ESM-2 masking) absorb evolution; AlphaFold2's Evoformer plus IPA/Frame Affine emits structures end to end, and the AFDB with RFdiffusion/ProteinMPNN extend \"reading folds\" into \"designing proteins\".",
        "Molecules: SMILES/graph/3D representations dictate model bias; diffusion and flow matching plus equivariance lead 3D generation, and equivariant force fields (NequIP/MACE) accelerate molecular dynamics by orders of magnitude at kJ/mol accuracy.",
        "Physics and Earth systems: PINNs put PDE residuals into the loss (autograd, no mesh), neural operators learn function-space maps (FNO is resolution-agnostic), and GraphCast/GenCast proved \"physics learned from data\" beats traditional solvers at operational forecast skill.",
        "The sobering pills: hallucination and physical violation, out-of-distribution evaluation, and the wet-lab loop still cap the field — AI is the fourth paradigm's engine, not magic that replaces theory and experiment.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课程调用多门先修：蛋白质/分子语言模型复用 Transformer 与掩码自监督（representation-learning 课程、transformer 课程）；分子生成的扩散与流匹配直接来自 generative-models-flow 课程；等变架构的群论细节见 vit-equivariant 课程；GNN 消息传递是分子图的骨架（arch-gnn/arch-mpnn）。气象与材料的多任务基础模型思维则通向 frontier-foundation-models。",
      markdownEn:
        "This course calls on several prerequisites: protein/molecule language models reuse Transformers and masked self-supervision (the representation-learning and transformer courses); molecular generation's diffusion and flow matching come straight from the generative-models-flow course; equivariant architecture's group-theory details live in the vit-equivariant course; GNN message passing is the backbone of molecular graphs (arch-gnn/arch-mpnn). The multi-task foundation-model mindset behind weather and materials leads onward to frontier-foundation-models.",
      relatedCourses: ["representation-learning", "generative-models-flow", "vit-equivariant"],
      relatedNodes: ["frontier-ai4science", "frontier-protein-lm", "frontier-molecule-generation", "arch-gnn", "arch-equivariant"],
    },
  ],
};
