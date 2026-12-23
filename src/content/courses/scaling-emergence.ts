import type { Course } from "@/lib/types";

export const scalingEmergenceCourse: Course = {
  slug: "scaling-emergence",
  moduleId: "frontier",
  order: 606,
  title: "Scaling Laws & Emergence",
  titleZh: "缩放定律与涌现能力",
  tagline: "算力、数据、参数之间有一条可预测的曲线",
  taglineEn: "Compute, data and parameters follow a predictable curve",
  description:
    "缩放定律把「大力出奇迹」变成可外推的工程学：Kaplan 与 Chinchilla 的参数-数据分配之争、计算最优前沿、数据重复的代价；再看涌现能力之争（Wei vs Schaeffer）、grokking、以及 test-time compute 如何重新定义缩放。",
  descriptionEn:
    "Scaling laws turn \"more compute, more magic\" into exstraplable engineering: the Kaplan-versus-Chinchilla fight over parameter-data allocation, the compute-optimal frontier, and the price of replaying data; then the emergence debate (Wei vs Schaeffer), grokking, and how test-time compute redefines scaling.",
  difficulty: "advanced",
  estimatedMinutes: 40,
  nodeIds: [],
  prerequisites: ["pretraining-finetuning"],
  widgets: [],
  accent: "#c78a12",
  glyph: "📈",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "写出损失对参数 $N$、数据 $D$、算力 $C$ 的幂律形式，解释 Chinchilla 的计算最优分配 $N_{opt}\\propto C^{0.5},D_{opt}\\propto C^{0.5}$ 及其推导思路。",
        "理解训练算力 $C\\approx 6ND$ 的来历，能用它做参数量/数据量/预算的三角换算。",
        "区分训练时缩放与推理时缩放（test-time compute），说清 o1/R1 范式为什么给缩放曲线「加了一条腿」。",
        "复述涌现能力的定义（Wei）与「度量假象」批评（Schaeffer）双方论据，理解幂律 + 不连续指标如何制造「突然开窍」的观感。",
        "描述 grokking 的 train/test 时间线及其与正则化、权重的关系，了解数据受限训练（数据重复）与「过训练小模型用于推理」的现实取舍。",
      ],
      itemsEn: [
        "Write the power-law forms of loss in parameters $N$, data $D$, and compute $C$, and explain Chinchilla's compute-optimal allocation $N_{opt}\\propto C^{0.5},D_{opt}\\propto C^{0.5}$ and how it is derived.",
        "Understand where $C\\approx 6ND$ comes from and convert between parameter count, data volume, and budget.",
        "Separate train-time scaling from inference-time scaling (test-time compute) and explain why the o1/R1 paradigm \"adds a leg\" to the scaling curve.",
        "State both sides of the emergent-abilities debate (Wei versus Schaeffer) and show how power laws plus discontinuous metrics manufacture the illusion of sudden insight.",
        "Describe grokking's train/test timeline and its ties to regularization, and understand the practical trade-offs of data-constrained training (replay) and \"overtrained small models for inference\".",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么缩放定律重要？",
      markdown: `2020 年之前，训练大模型像酿一坛凭手气的酒：GPT-2 到 GPT-3 参数放大 100 倍，人们并不确定收益是否值得 460 万美元的电费。Kaplan 等人 2020 年的论文改变了游戏规则：交叉熵损失对 $N$、$D$、$C$ 各自服从**跨越六个数量级的干净幂律**，且在极大范围内与「模型怎么搭」几乎无关——只要 Transformer 够大，深度、注意力比例这些细节都是次要项。这意味着**缩放可以被科学地外推**：用 1000 次小模型实验拟合曲线，就能预测从未训练过的巨兽的损失，把「炼丹」变成「轨道计算」。GPT-3、PaLM、LLaMA 的立项书都建立在这条曲线上。

但 Kaplan 曲线埋着一个价值千金的错误。2022 年 Chinchilla（DeepMind）指出：GPT-3 的 175B 参数只吃了 300B token，严重「参数过剩、数据饥饿」；真正的计算最优策略是**参数量与数据量同比例增长**。按新配方训练的 70B 模型用四分之一的算力打败了 175B GPT-3——这个结论直接改写了此后所有开源模型的配方（LLaMA 全系以 1–2 万亿 token 预训练远超同代），也解释了为什么「小而吃饱和大而吃不饱」的模型推理成本天差地别。

2024 年后缩放理论迎来第二次扩容：o1 证明在数学题上「训练后花推理算力多想一会儿」能换来精度可预测地增长——**缩放从一条曲线变成一张地图**：横轴训练算力、纵轴推理算力，还有数据质量与重复度两个隐藏维度。理解这些曲线在哪里弯、在哪里断、在哪里骗人（涌现与度量），就是在理解大模型时代的经济学与物理学。`,
      markdownEn: `Before 2020, training a large model was brewing wine by feel: GPT-2 to GPT-3 multiplied parameters a hundredfold while nobody could promise the $4.6M electric bill was worth it. Kaplan et al.'s 2020 paper changed the game: cross-entropy loss obeys **clean power laws across six orders of magnitude** in each of $N$, $D$, and $C$, and — remarkably — barely cares how the model is built; once a Transformer is big enough, depth and attention proportions become second-order. Scaling became **scientifically exstraplable**: fit curves on a thousand small runs and predict the loss of a beast never trained — alchemy becomes orbital mechanics. GPT-3, PaLM, and LLaMA were all greenlit on that curve.

The Kaplan curve, however, buried a million-dollar bug. In 2022, Chinchilla (DeepMind) showed GPT-3's 175B parameters had eaten only 300B tokens — fat on parameters, starved on data — and that the true compute-optimal policy grows parameters and data **together**. The 70B model brewed to the new recipe beat 175B GPT-3 on a quarter of the compute. That finding rewrote every open-model recipe since (the whole LLaMA line drank 1–2 trillion tokens, far beyond its peers), and it explains why an over-fed small model and an under-fed giant cost worlds apart to serve.

After 2024, scaling theory got a second expansion: o1 demonstrated that spending inference compute to "think a while longer" on math buys predictably rising accuracy — **scaling became a map rather than a curve**: training compute on one axis, inference compute on the other, with data quality and replay as hidden dimensions. Knowing where these curves bend, break, and deceive (emergence and metrics) is knowing the economics and physics of the LLM era.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把训练大模型想成**备考**。参数 $N$ 是脑容量，数据 $D$ 是题量，算力 $C$ 是总学习时长。缩放定律的经验发现是：分数（负对数损失）对「脑容量、题量、时长」各自的对数近似线性——**每一样东西的收益都按固定比例递减**，翻倍投入只换来固定百分点的进步。这就是幂律的直觉：没有哪样资源存在「开窍点」，只有平滑的边际递减。

于是分配问题变成纯粹的资源会计：固定总时长，该背更多题还是长更大脑？Kaplan 的拟合说「长脑优先」，Chinchilla 重做实验（在更大参数范围、固定 token 预算曲线）发现「背题优先」被低估了：脑再大，题不够就是「聪明但没见过世面」——过参数化模型会死记硬背训练分布（这正对应经典统计的偏差-方差直觉）。最优点在两边力量平衡处，而 2022 年前所有大模型都站错了边。更妙的是「过训练小模型」的工程红利：训练时多花数据只为把小模型压到接近大模型的损失，**推理时**小模型每 token 便宜得多——对话式 AI 的经济学（一次训练、十亿次推理）让 LLaMA 路线成为必然。

**涌现的直觉是一个舞台魔术。** 真实剧情：能力的底层损失在平滑幂律下缓慢改善。魔术手法：我们常用的指标不连续——「解方程要全对才算会」「5 步推理错 1 步就判零分」。慢速爬坡 + 悬崖式打分 = 舞台上「突然」开窍。Schaeffer 团队 2023 年的论文就是这个揭秘：换一个平滑指标（如编辑距离），「涌现」立刻摊平成普通幂律。但 Wei 一方反击：即便视为度量效应，**预测何时发生仍然有用**，而且「从几乎不会到基本会」的跨度对应用就是质变。两派的共识区其实很大：损失缩放可预测，能力解锁阈值陡，两者同时成立。

**Grokking 是同一枚硬币的训练时版本**：训练损失几天就到底，验证损失在过拟合区躺几倍步数后突然归零——权重衰减在「先背答案、后找结构」的拉锯里持续惩罚大权重，直到模型被「劝」向简洁算法。它提醒我们：泛化可以是一次延迟的相变，而训练「够了」的判据可能远早于「真会」。`,
      markdownEn: `Treat large-model training as **exam prep**. Parameters $N$ are brain size, data $D$ is the number of practice problems, compute $C$ is total study hours. The empirical discovery of scaling laws: the grade (negative log-loss) is nearly linear in the logarithm of each ingredient — **every resource pays out at a fixed decaying rate**; doubling input buys a fixed decrement in loss. That is the power law's intuition: no resource has an "enlightenment point", only smooth diminishing returns.

Allocation then becomes pure resource accounting: with hours fixed, memorize more problems or grow a bigger brain? Kaplan's fits said brain first; Chinchilla's redone experiments (larger parameter sweeps, token-budget curves) showed problem volume had been undervalued — no matter how big the brain, too few problems yields "clever but unsophisticated". Overparameterized models rote-memorize the training distribution, which is exactly the classical bias-variance picture. The optimum sits where the two forces balance, and every pre-2022 giant stood on the wrong side. The engineering windfall of the "overtrained small model" is sweeter still: extra data during training compresses a small model toward large-model loss, and **at inference** every token is far cheaper — conversational AI's economics (train once, serve a billion times) makes the LLaMA route inevitable.

**Emergence is a stage magic trick.** The true plot: the underlying loss for an ability improves slowly along a smooth power law. The method: our favorite metrics are discontinuous — "solve the equation exactly or you can't do it", "get one step wrong in a five-step proof and score zero". Slow climb plus cliff-edge scoring equals "sudden enlightenment" on stage. Schaeffer et al. (2023) is the reveal: swap in a smooth metric (say, edit distance) and the "emergence" flattens instantly into an ordinary power law. Wei's side counterattacks: even as a metric artifact, **predicting when it fires remains useful**, and the jump from "barely works" to "basically works" is a qualitative change for applications. The truce zone is wide: loss scaling is predictable, ability thresholds are steep, both hold at once.

**Grokking is the same coin's training-time face**: training loss bottoms out within days, while validation loss lies in the overfitting zone for several times longer, then plunges from a third to near zero — weight decay, in the tug-of-war between "memorize first, find structure later", keeps punishing fat weights until the model is "persuaded" into the compact algorithm. The moral: generalization can be a delayed phase transition, and "trained enough" may arrive far before "actually knows it".`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**幂律缩放（Kaplan 2020）**：$L(N)\\approx\\big(N_c/N\\big)^{\\alpha_N}$、$L(D)\\approx\\big(D_c/D\\big)^{\\alpha_D}$、$L(C)\\approx\\big(C_c/C\\big)^{\\alpha_C}$，且联合形式可分离 $L(N,D)\\approx L_{\\infty}+A/N^{\\alpha}+B/D^{\\beta}$，指数约 0.076/0.095/0.050。",
        "**训练算力公式**：$C\\approx 6ND$（前向 2 + 反向 4 FLOPs 每 token 每参数），是参数-数据-预算三角换算的桥梁；MoE 下改用激活参数计。",
        "**计算最优前沿（Chinchilla 2022）**：固定 $C$ 最小化 $L$ 得 $N_{opt}\\propto C^{0.5},D_{opt}\\propto C^{0.5}$，且 $L_{opt}(C)$ 仍是幂律——前沿上的模型「多大配多少数据」有表可查。",
        "**Chinchilla 过训练**：固定算力下训练小于最优的模型、喂数倍于最优的数据，损失略差但推理每 token 便宜得多——LLaMA（7B@1.0–1.4T token）与后续小模型路线的理论依据。",
        "**缩放数据受限模型（Scaling Data-Constrained LMs, Muennighoff 2023）**：数据用尽后每 epoch 的「有效新数据」按 $D_{eff}=D(1-e^{-R/D})$ 衰减（$R$ 重复次数），重复收益指数折价——约 4 epoch 后近乎白费，数据成为比参数更稀缺的资源。",
        "**涌现能力（Wei 2022）**：多步算术、思维链等能力在模型跨过某规模前接近随机、之后骤升；配合「思维链提示只在够大的模型上有效」的实验成为「规模带来质变」的标准叙事。",
        "**度量假象论（Schaeffer 2023）**：骤变多由「底层平滑幂律 + 指标不连续（精确匹配、多步全对）」合成；换平滑指标即消失——但作者强调这不动摇缩放的可预测性与实用价值。",
        "**In-context learning 的规模出现**：few-shot 性能随规模从「背训练分布边际」→「模仿示例标签」→「真任务学习」逐级解锁（Razeghi 2023 的三机制分解）；与 world-models 课程里的 ICL≈隐式梯度下降理论呼应。",
        "**Grokking（Power 2022）**：模块化算术等算法任务上，训练损失先到底、验证损失在数百至数千倍步数后突然归零；机制解释含「正则化路径上的特征学习（Liu 2022）」「记忆→泛化的相位分离（Thilak 2022，MSG）」「权重范数与边缘稳定性」。",
        "**Test-time compute / o1（2024）**：总算力 $C_{tot}=C_{train}+\\mathbb{E}[C_{infer}]$；让模型生成更长思维链并用 RL/过程奖励训练，精度随推理 token 数呈新幂律上升——「慢想」开新曲线，测试时缩放与训练缩放可部分互换。",
        "**双缩放与推理经济学**：给定「性能-延迟-成本」三角，过训练小模型（Mamba/混合架构、LLaMA-3-8B 式）在对话负载下常胜欠训练大模型；2025 年 o3/DeepSeek-R1 把「小模型 + 长思考」推成新的计算最优组合。",
        "**外推的边界**：幂律在训练分布与损失维度可靠，但**能力阈值、数据质量、分布外任务**不可外推；「损失降 0.01 值多少钱」没有定理——这是涌现争论的实际意义：评测设计与立项决策都依赖对指标悬崖的清醒。",
      ],
      itemsEn: [
        "**Power-law scaling (Kaplan 2020)**: $L(N)\\approx\\big(N_c/N\\big)^{\\alpha_N}$, $L(D)\\approx\\big(D_c/D\\big)^{\\alpha_D}$, $L(C)\\approx\\big(C_c/C\\big)^{\\alpha_C}$, jointly separable as $L(N,D)\\approx L_{\\infty}+A/N^{\\alpha}+B/D^{\\beta}$ with exponents near 0.076/0.095/0.050.",
        "**Training compute formula**: $C\\approx 6ND$ (2 forward + 4 backward FLOPs per token per parameter) — the bridge converting between parameters, data, and budget; with MoE, count active parameters instead.",
        "**The compute-optimal frontier (Chinchilla 2022)**: minimizing $L$ at fixed $C$ gives $N_{opt}\\propto C^{0.5},D_{opt}\\propto C^{0.5}$, and $L_{opt}(C)$ remains a power law — a lookup table for \"how big, how much data\" along the frontier.",
        "**Chinchilla-overtraining**: at fixed compute, train a smaller-than-optimal model on several times the optimal data; loss is slightly worse but per-token inference costs collapse — the theory behind LLaMA (7B at 1.0–1.4T tokens) and the small-model line.",
        "**Scaling data-constrained LMs (Muennighoff 2023)**: once unique data runs out, each epoch's \"effective new data\" decays as $D_{eff}=D(1-e^{-R/D})$ ($R$ = repeats); replay value collapses near four epochs, making data scarcer than parameters.",
        "**Emergent abilities (Wei 2022)**: multi-step arithmetic and chain-of-thought sit at chance until a model crosses some size, then jump — \"CoT prompting only works on big enough models\" became the canonical \"scale brings qualitative change\" story.",
        "**The metric-artifact thesis (Schaeffer 2023)**: jumps are largely synthesized from \"smooth power-law loss underneath + discontinuous metrics on top (exact match, all-steps-correct)\"; switch to a smooth metric and emergence flattens — though the authors stress neither scaling predictability nor practical value is undermined.",
        "**How in-context learning emerges with scale**: few-shot performance unlocks in stages — memorizing the training marginal, imitating in-prompt labels, then genuine task learning (Razeghi 2023's three-mechanism decomposition), echoing the ICL-as-implicit-gradient-descent theory from the world-models course.",
        "**Grokking (Power 2022)**: on algorithmic tasks like modular arithmetic, train loss bottoms out first while validation loss drops to zero hundreds to thousands of steps later; mechanistic accounts include feature learning along the regularization path (Liu 2022), the memorization-generalization phase separation (Thilak 2022, MSG), and weight-norm edge-of-stability views.",
        "**Test-time compute / o1 (2024)**: total budget $C_{tot}=C_{train}+\\mathbb{E}[C_{infer}]$; letting the model draw longer chains of thought trained with RL/process rewards buys accuracy along a fresh power law in inference tokens — \"slow thinking\" opens a new curve, partially interchangeable with training scaling.",
        "**Dual scaling and inference economics**: given the performance-latency-cost triangle, overtrained small models (Mamba/hybrid architectures, LLaMA-3-8B-style) routinely beat undertrained giants on conversational workloads; o3 and DeepSeek-R1 pushed \"small model + long thinking\" into the new compute-optimal pair (2025).",
        "**Extrapolation borders**: power laws are trustworthy along the training distribution and the loss axis, but **ability thresholds, data quality, and out-of-distribution tasks** do not extrapolate; no theorem prices \"what is 0.01 of loss worth\" — the practical payoff of the emergence debate: metric design and go/no-go decisions demand clear eyes about metric cliffs.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 幂律形式与 Kaplan 联合缩放

经验形式（跨 7–8 个数量级拟合）：

$$L(N,D,C)=L_{\\infty}+\\frac{A}{N^{\\alpha}}+\\frac{B}{D^{\\beta}},\\qquad C\\approx 6ND$$

Kaplan 原始三参数的联合拟合写成 $L(N,D)=(N_c/N)^{\\alpha_N}+(D_c/D)^{\\alpha_D}+L_{\\infty}$，$\\alpha_N\\approx0.076$、$\\alpha_D\\approx0.095$、$\\alpha_C\\approx0.050$。三个事实刻进直觉：① 对数-对数坐标下是直线（幂律签名）；② 残差对架构/优化器不敏感；③ $L_{\\infty}\\approx1.7$ nats/token 像常数横在那里——互联网文本本身有不可压缩的熵。

### 2. 计算最优分配（Chinchilla 推导）

约束 $C=6ND$ 下最小化 $L$。令 $D=C/(6N)$ 代入：

$$L(N)=L_{\\infty}+\\frac{A}{N^{\\alpha}}+\\frac{B\\,(6N)^{\\beta}}{C^{\\beta}}$$

对 $N$ 求导置零：

$$-\\frac{\\alpha A}{N^{\\alpha+1}}+\\frac{\\beta B\\,6^{\\beta}N^{\\beta-1}}{C^{\\beta}}=0\\;\\Rightarrow\\;N_{opt}\\propto C^{\\frac{\\beta}{\\alpha+\\beta}},\\qquad D_{opt}\\propto C^{\\frac{\\alpha}{\\alpha+\\beta}}$$

$\\alpha\\approx\\beta$（实测 $0.34\\approx0.28$ 同一量级）即得 $N_{opt},D_{opt}\\propto C^{0.5}$。代入回 $L$ 得前沿损失 $L_{opt}(C)\\propto C^{-\\frac{\\alpha\\beta}{\\alpha+\\beta}}$——前沿本身也是幂律。GPT-3（175B/300B token）按此公式该配约 3–6T token：它站在前沿的错误一侧。

### 3. 数据重复的有效数据模型

数据受限训练假设重复 $R$ 次、唯一数据 $D$ 时，有效数据量

$$D_{eff}(D,R)=D\\big(1-e^{-R/D}\\big)\\ \\Rightarrow\\ L(D,R)=L_{\\infty}+\\Big(\\frac{A'}{D_{eff}}\\Big)^{\\beta'}$$

边际解释：第 $k$ 次重读同一 token 带来新信息的概率按 $e^{-k/D}$ 衰减——模型对「见过的样本」拟合越充分，重复的边际收益越低。拟合显示超过 4 epoch 的重复几乎不涨点；高质量合成/代码数据可部分对冲。结论：**数据是新的算力瓶颈**，这直接催生数据策展产业与合成数据研究。

### 4. 涌现 = 平滑底 + 悬崖尺

设某能力的底层指标（如交叉熵）随算力平滑改善：$\\ell(C)=E+AC^{-\\alpha}$。任务需「$m$ 步全对」，各步错误独立、单步错误率 $\\varepsilon(\\ell)$ 近似 $\\ell$ 的单调函数，则离散得分

$$S(C)=\\big(1-\\varepsilon(\\ell(C))\\big)^{m}$$

当 $\\varepsilon$ 小、$m$ 大时，$S$ 对 $C$ 的曲线在阈值处斜率陡增——近似 $S\\approx e^{-m\\varepsilon}$，若 $\\varepsilon\\propto C^{-\\alpha}$，形状上可任意接近阶跃。Schaeffer 的核心实验：BIG-Bench 上多数「涌现任务」换编辑距离/Brier 分数后幂律依旧。可保留的休战立场：**涌现是相对于指标的性质**——损失层面连续，任务成败层面可以离散；两侧都对，前提要讲清。

### 5. 训练缩放 × 推理缩放：双曲线与 grokking 时间线

o1 式系统的总算力 $C_{tot}=C_{train}+N_{rollout}\\cdot L_{CoT}\\cdot 6N_{model}$，经验上对固定任务集，精度随 $\\log C_{infer}$ 近线性提升——**两条曲线可兑换**：同样的最终精度，可以用更大的模型或更长的思考去买（数学/代码兑换率高、宽召回知识低）。

Grokking 的时间线是训练轴上的「涌现」：以模块加法 $a\\circ b\\ (\\bmod p)$ 为例，train acc 几分钟到 100%，val acc 长期卡在 1/3（记忆随机模式），在 $\\sim10^3$ 步后突然跳到 1.0。机制解释包括：延迟正则化路径（先大权重记忆电路、后小权重泛化电路）、与训练损失「边缘稳定性」震荡同步、数据略多于记忆阈值时最显著。教训：**验证指标的相变可被优化器日程推迟，早停判据可能系统性错过泛化**。`,
      markdownEn: `### 1. Power-law forms and Kaplan's joint scaling

The empirical form (fitted across 7–8 orders of magnitude):

$$L(N,D,C)=L_{\\infty}+\\frac{A}{N^{\\alpha}}+\\frac{B}{D^{\\beta}},\\qquad C\\approx 6ND$$

Kaplan's original joint fit reads $L(N,D)=(N_c/N)^{\\alpha_N}+(D_c/D)^{\\alpha_D}+L_{\\infty}$ with $\\alpha_N\\approx0.076$, $\\alpha_D\\approx0.095$, $\\alpha_C\\approx0.050$. Burn in three facts: (i) straight lines on log-log axes — the power-law signature; (ii) residuals barely notice architecture or optimizer ("just make it big"); (iii) $L_{\\infty}\\approx1.7$ nats/token sits there like a constant for English web text — the corpus has incompressible entropy.

### 2. Compute-optimal allocation (the Chinchilla derivation)

Minimize $L$ under $C=6ND$. Substitute $D=C/(6N)$:

$$L(N)=L_{\\infty}+\\frac{A}{N^{\\alpha}}+\\frac{B\\,(6N)^{\\beta}}{C^{\\beta}}$$

Differentiate with respect to $N$ and set to zero:

$$-\\frac{\\alpha A}{N^{\\alpha+1}}+\\frac{\\beta B\\,6^{\\beta}N^{\\beta-1}}{C^{\\beta}}=0\\;\\Rightarrow\\;N_{opt}\\propto C^{\\frac{\\beta}{\\alpha+\\beta}},\\qquad D_{opt}\\propto C^{\\frac{\\alpha}{\\alpha+\\beta}}$$

With $\\alpha\\approx\\beta$ (measured $0.34$ vs $0.28$, same order) this collapses to $N_{opt},D_{opt}\\propto C^{0.5}$. Substituting back gives frontier loss $L_{opt}(C)\\propto C^{-\\frac{\\alpha\\beta}{\\alpha+\\beta}}$ — the frontier itself is a power law. GPT-3 (175B parameters, 300B tokens) "should" have eaten 3–6T tokens by this formula: it stood on the wrong side of the frontier.

### 3. An effective-data model for replay

Under data-constrained training with $R$ repeats over $D$ unique tokens, effective data is

$$D_{eff}(D,R)=D\\big(1-e^{-R/D}\\big)\\ \\Rightarrow\\ L(D,R)=L_{\\infty}+\\Big(\\frac{A'}{D_{eff}}\\Big)^{\\beta'}$$

Marginal reading: the $k$-th re-read of a token carries new information with probability decaying as $e^{-k/D}$ — the better the model already fits what it has seen, the less replay teaches. Fits with $D$ around $10^{19}$–$10^{21}$ tokens show past roughly four epochs replay buys almost nothing; high-quality synthetic or code data partially hedges. The verdict: **data is the new compute bottleneck**, spawning the 2023–2026 data-curation industry and the synthetic-data research wave.

### 4. Emergence = smooth substrate + cliff-edge metric

Let a task's underlying metric (say cross-entropy) improve smoothly with compute: $\\ell(C)=E+AC^{-\\alpha}$. The task needs all $m$ steps correct, step errors are independent with per-step error $\\varepsilon(\\ell)$ a monotone function of $\\ell$, so the discrete score is

$$S(C)=\\big(1-\\varepsilon(\\ell(C))\\big)^{m}$$

For small $\\varepsilon$ and large $m$, $S$'s slope spikes near a threshold — Taylor-wise $S\\approx e^{-m\\varepsilon}$, and with $\\varepsilon\\propto C^{-\\alpha}$ the shape "a power law inside an exponential" approaches a step as closely as you like. Schaeffer's key experiment: most BIG-Bench "emergent tasks" fall back onto power laws under edit distance or Brier scores. A keepable truce (both camps, 2024): **emergence is a property relative to a metric** — continuous in loss, discontinuous in task success; both sides are right once the premise is stated.

### 5. Training scaling × inference scaling: dual curves and grokking's timeline

An o1-style system spends $C_{tot}=C_{train}+N_{rollout}\\cdot L_{CoT}\\cdot 6N_{model}$; empirically, on a fixed task set, accuracy rises near-linearly with $\\log C_{infer}$ (a logarithmic power law), translating the training-scaling curve family upward — **two curves, one currency**: the same final accuracy can be bought with a bigger model or a longer thought (exchange rates vary by task: high on math/code, low on broad recall).

Grokking's timeline is emergence along the training axis. For modular addition $a\\circ b\\ (\\bmod p)$: train accuracy hits 100% within minutes while validation accuracy lingers near 1/3 (memorized noise patterns) for about $10^3$ steps, then jumps from 0.3 to 1.0 within a handful of updates. The mechanism triad: (i) delayed regularization path — a large-weight memorization circuit forms first, then weight decay nudges the model onto a small-weight generalization circuit; (ii) the grokking point coincides with the "edge of stability" oscillation of training loss (the flat-then-undershoot regime is the trigger); (iii) it is most visible with data just above the memorization threshold, high learning rate, and strong weight decay. The lesson for large models: **validation phase transitions can be deferred by the optimizer's schedule, and early-stopping rules may systematically miss generalization**.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `主视图是一张对数-对数坐标的缩放曲线画布。

- **三条平行幂律线**：损失对 $N$、$D$、$C$ 的三条直线斜率恒定；拖动「算力预算」滑块，计算最优点沿前沿移动，可以看到 $N$ 与 $D$ 以相同斜率同步增长（$\\propto C^{0.5}$）；把滑块钉在 GPT-3 的位置，标注「参数过剩区」的红色阴影会盖住它。
- **「突然开窍」解剖图**：下层是平滑下行的交叉熵曲线（蓝），上层是精确匹配准确率（红）。给红曲线加一个阶跃式判分器动画：蓝线每降一格，红线在阈值处「跳崖」。切换「平滑指标」开关，红线立即摊平成与蓝线平行的幂律——这就是 Wei/Schaeffer 之争的全部道具。
- **Grokking 时间线**：横轴训练步（对数），train 损失早早躺平，val 损失长尾后断崖归零；旁边权重范数表盘在断崖前持续被 weight decay 压低，断崖瞬间指针回弹——「先记住、后想通」的仪表盘。
- **双缩放地图**：横轴训练算力、纵轴推理算力，等高线是精度。旧时代只有横轴方向移动；o1 之后允许沿纵轴滑动，图上画出「同一条等高线的两种买法」箭头。
- **数据重复面板**：把重复次数 $R$ 画成横轴，有效新数据 $D_{eff}$ 曲线在前 2–4 个 epoch 陡升、随后贴顶变平，旁边损失下探同步变缓——「数据吃干了」的可视化。`,
      markdownEn: `The main stage is a scaling canvas on log-log axes.

- **Three parallel power lines**: loss versus $N$, $D$, $C$ — three straight lines with constant slopes. Drag the compute-budget slider and the compute-optimal point travels along the frontier, $N$ and $D$ climbing in lockstep ($\\propto C^{0.5}$); pin the slider at GPT-3's spot and a red "overparameterized" shadow swallows it.
- **Anatomy of a sudden awakening**: a smooth descending cross-entropy curve below (blue) and exact-match accuracy above (red). A step-function scorer animates over the red one: every notch the blue curve drops, the red one trips over its cliff. Flip the smooth-metric switch and the red line flattens into a power law parallel to blue — every prop of the Wei/Schaeffer fight on one screen.
- **Grokking timeline**: training steps (log scale) on the horizontal; train loss flatlines early while validation loss trails long, then cliff-dives to zero. A weight-norm gauge beside it keeps being compressed by weight decay until the moment of the dive, when the needle springs back — the dashboard of "memorize first, understand later".
- **The dual-scaling map**: training compute on the x-axis, inference compute on the y-axis, accuracy as contour lines. The old era moved along x only; post-o1 you may also slide along y, and the canvas draws two arrows along the same contour labeled "two ways to buy the same accuracy".`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

# 用 log-log 线性回归拟合 loss-vs-compute 幂律: L(C) = a * C^(-alpha) + b
# 数据模拟: 按 Chinchilla 式前沿 + 噪声生成 30 个「小实验」
rng = np.random.default_rng(0)
C = np.logspace(14, 20, 30)                 # 训练算力 FLOPs
alpha_true, a_true, b_true = 0.05, 3.2, 1.7 # 真值 (Kaplan 量级)
L = b_true + a_true * C ** (-alpha_true) * 1e6 ** alpha_true \\
    + rng.normal(0, 0.002, len(C))          # + 测量噪声

# 先忽略 L_inf (小算力端误差不大), 对 log-log 做线性回归
mask = C < 1e18                             # 只用低算力段外推
lc, ll = np.log(C[mask]), np.log(L[mask] - 1.0)
slope, intercept = np.polyfit(lc, ll, 1)
alpha_fit = -slope
print(f"拟合斜率 = {slope:.4f}  ->  alpha = {alpha_fit:.4f} (真值 {alpha_true})")

# 迭代扣除不可约损失 b: 网格搜索使残差最平的 b
best = (1e9, None)
for b in np.linspace(1.0, 1.69, 70):
    r = np.log(L[mask] - b)
    s = np.polyfit(lc, r, 1)[0]
    resid = np.std(r - (s * lc + np.polyfit(lc, r, 1)[1]))
    if resid < best[0]:
        best = (resid, b)
b_fit = best[1]
s2, i2 = np.polyfit(lc, np.log(L[mask] - b_fit), 1)
print(f"扣除 L_inf 后: b = {b_fit:.2f}, alpha = {-s2:.4f}")

# 外推: 用低算力数据预测 GPT-4 量级 (2e25 FLOPs) 的损失
for C_target in (1e21, 1e25):
    pred = b_fit + np.exp(i2) * C_target ** s2
    print(f"C = {C_target:.0e}: 外推损失 ≈ {pred:.3f}")
# 观察: 外推在「同分布损失」上准; 但对能力/涌现类指标不做保证
\`\`\`

> 真实拟合请对「多个 $N$ × 多个 $D$ 的网格」联合优化 $L_{\\infty}+A/N^{\\alpha}+B/D^{\\beta}$（scipy.optimize），并区分单点外推与前沿外推；对数坐标上的直线直觉 + 残差检查，就是缩放研究员的全部日常。`,
      markdownEn: `\`\`\`python
import numpy as np

# Fit the loss-vs-compute power law L(C) = a * C^(-alpha) + b by log-log linear regression
# Simulated data: 30 "small experiments" sampled along a Chinchilla-style frontier + noise
rng = np.random.default_rng(0)
C = np.logspace(14, 20, 30)                 # training FLOPs
alpha_true, a_true, b_true = 0.05, 3.2, 1.7 # ground truth (Kaplan-scale)
L = b_true + a_true * C ** (-alpha_true) * 1e6 ** alpha_true \\
    + rng.normal(0, 0.002, len(C))          # + measurement noise

# Ignore L_inf first (harmless at low compute): linear regression on log-log
mask = C < 1e18                             # extrapolate from the low-compute segment only
lc, ll = np.log(C[mask]), np.log(L[mask] - 1.0)
slope, intercept = np.polyfit(lc, ll, 1)
alpha_fit = -slope
print(f"fitted slope = {slope:.4f}  ->  alpha = {alpha_fit:.4f} (true {alpha_true})")

# Then peel off the irreducible loss b: grid-search the b that flattens residuals
best = (1e9, None)
for b in np.linspace(1.0, 1.69, 70):
    r = np.log(L[mask] - b)
    s = np.polyfit(lc, r, 1)[0]
    resid = np.std(r - (s * lc + np.polyfit(lc, r, 1)[1]))
    if resid < best[0]:
        best = (resid, b)
b_fit = best[1]
s2, i2 = np.polyfit(lc, np.log(L[mask] - b_fit), 1)
print(f"after peeling L_inf: b = {b_fit:.2f}, alpha = {-s2:.4f}")

# Extrapolate: predict GPT-4-scale (2e25 FLOPs) loss from low-compute runs
for C_target in (1e21, 1e25):
    pred = b_fit + np.exp(i2) * C_target ** s2
    print(f"C = {C_target:.0e}: extrapolated loss ≈ {pred:.3f}")
# Notice: extrapolation is reliable for the in-distribution loss;
# it guarantees nothing about ability/emergence-style metrics.
\`\`\`

> For real fits, jointly optimize $L_{\\infty}+A/N^{\\alpha}+B/D^{\\beta}$ over a grid of many $N$ and $D$ (scipy.optimize), and keep single-point extrapolation apart from frontier extrapolation; straight-line intuition on log axes plus residual inspection is the entire daily routine of a scaling researcher.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **训练立项与预算规划**：所有前沿实验室的先验步骤都是「缩放竞赛」：跑 100–1000 个小规模 run 拟合 $L(N,D)$，选计算最优配置再 all-in（GPT-4、LLaMA 3、Qwen 的技术报告均走此流程）；Chinchilla 式「 isoFLOP 网格 + 三次多项式拟合」是行业标准操作。
- **推理模型经济学**：o3/DeepSeek-R1 用 RL 训练「思考长度」，简单题短答、难题长想，让单位预算的精度曲线（accuracy vs 推理 token）成为部署期可调的旋钮；API 定价（per thinking token）与「思考预算」参数都是双缩放的直接产品。
- **小模型路线**：Phi/MiniCPM/InternLM 等用教科书级合成数据把 3–8B 模型训到远超参数规模的表现（overtraining + 数据质量换算力）；端侧模型完全建立在「过训练小模型」的可能性上。
- **数据策略**：数据受限缩放决定「重复 4 epoch 即停、余量买数据策展/合成」；DCLM、DataComp 等基准把数据配比的消融做成了公开竞赛。
- **评测设计**：理解涌现的度量本质后，前沿团队转向过程奖励、连续得分、防泄露 holdout 与「缩放作图」式评测（能力对算力曲线），而不是单点 pass/fail。
- **注意**：幂律外推会翻车在分布边界——新数据域（视频、机器人轨迹）、新目标（RL 后训练）、新架构（MoE、Mamba）都需重新拟合；「拟合出的指数」不是自然常数。`,
      markdownEn: `- **Training greenlights and budgeting**: every frontier lab starts with a "scaling race": run 100–1000 small fits of $L(N,D)$, pick the compute-optimal config, then go all-in (GPT-4, LLaMA 3, and Qwen tech reports all document this); Chinchilla-style isoFLOP grids plus cubic fits are the standard play.
- **Reasoning-model economics**: o3 and DeepSeek-R1 train "thinking length" with RL — short answers for easy problems, long deliberation for hard ones — turning the accuracy-per-budget curve (accuracy vs inference tokens) into a deployment dial; per-thinking-token API pricing and "thinking budget" parameters are direct products of dual scaling.
- **The small-model route**: Phi, MiniCPM, InternLM and peers push 3–8B models far above their weight via textbook-grade synthetic data (overtraining plus data quality in lieu of compute); on-device models exist entirely because overtrained small models are possible.
- **Data strategy**: data-constrained scaling dictates "stop at four epochs, spend the rest on curation and synthesis"; DCLM and DataComp have turned data-mixture ablations into public competitions.
- **Evaluation design**: knowing emergence is partly metric-built, frontier teams move to process rewards, continuous scores, contamination-proof holdouts, and plot-against-compute evaluations instead of single-point pass/fail.
- **Caveats**: power-law extrapolation breaks at distribution borders — new data domains (video, robot trajectories), new objectives (RL post-training), new architectures (MoE, Mamba) all demand fresh fits; a fitted exponent is not a law of nature.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "sc-q1",
          question: "Chinchilla 相对 Kaplan 缩放定律的核心修正是什么？",
          options: [
            "损失不再服从幂律",
            "固定算力下参数与数据应近似同比例增长（各 ∝ C^0.5），而非优先堆参数",
            "数据比参数完全不重要",
            "大模型一定比小模型便宜",
          ],
          correctIndex: 1,
          explanation:
            "在 C≈6ND 约束下最小化 L(N,D)，当 α≈β 时解出 N_opt 与 D_opt 均正比于 C^0.5。Kaplan 的实验参数范围不够大、未充分探索数据侧，得出偏重参数的结论；纠偏后 70B Chinchilla 以四分之一算力胜过 175B GPT-3。",
        },
        {
          id: "sc-q2",
          question: "Schaeffer 等人「涌现可能是度量假象」的论证结构是？",
          options: [
            "涌现任务的大模型结果都是数据泄露",
            "底层指标（如损失）随算力平滑幂律改善，骤变来自精确匹配等多步判分的不连续指标",
            "所有评测都不可复现",
            "幂律只在小于 1B 参数时成立",
          ],
          correctIndex: 1,
          explanation:
            "他们把 BIG-Bench 的涌现任务换成编辑距离、Brier 分数等平滑度量后，骤升变成普通幂律——「悬崖」在尺子上而不在模型里。Wei 阵营反驳：即便相对度量，能力从不会到会的跨越真实存在且可预测，这正是争论留给评测设计的教训。",
        },
        {
          id: "sc-q3",
          question: "o1 开启的 test-time compute 缩放与传统训练缩放的准确关系是？",
          options: [
            "推理算力完全替代训练算力",
            "精度同时随训练算力与推理算力增长，两条近似幂律可部分互换，形成双维度缩放",
            "只有训练算力存在幂律",
            "推理缩放只对闲聊任务有效",
          ],
          correctIndex: 1,
          explanation:
            "固定模型让思维链变长、配合 RL/过程奖励，精度随推理 token 数呈新幂律；同一条精度等高线可以用更大模型或更长思考去买（数学代码类兑换率高）。缩放从一条曲线变成训练×推理的地图。",
        },
      ],
      quizEn: [
        {
          id: "sc-q1",
          question: "What is Chinchilla's core correction to Kaplan's scaling laws?",
          options: [
            "Loss no longer follows a power law",
            "At fixed compute, parameters and data should grow roughly in lockstep (each ∝ C^0.5) instead of prioritizing parameters",
            "Data does not matter at all compared to parameters",
            "Larger models are always cheaper",
          ],
          correctIndex: 1,
          explanation:
            "Minimizing L(N,D) under C≈6ND with α≈β yields N_opt and D_opt both proportional to C^0.5. Kaplan's sweeps never went wide enough in parameters nor explored the data axis thoroughly, biasing the fit toward parameter-heavy budgets; after the correction, 70B Chinchilla beat 175B GPT-3 on a quarter of the compute.",
        },
        {
          id: "sc-q2",
          question: "What is the structure of Schaeffer et al.'s argument that emergence may be a metric artifact?",
          options: [
            "All large-model results on emergent tasks are data contamination",
            "Underlying metrics (e.g. loss) improve smoothly along power laws while discontinuous metrics — exact match, multi-step all-or-nothing scoring — manufacture the sudden jump",
            "No evaluation is reproducible",
            "Power laws only hold below 1B parameters",
          ],
          correctIndex: 1,
          explanation:
            "Re-scoring BIG-Bench 'emergent' tasks with smooth measures like edit distance or Brier scores turns the jumps into ordinary power laws — the cliff lives in the ruler, not the model. Wei's camp replies that the crossing from cannot to can is real and predictable relative to the metrics we deploy; that is precisely the lesson for evaluation design.",
        },
        {
          id: "sc-q3",
          question: "What is the accurate relationship between o1-style test-time compute scaling and traditional training scaling?",
          options: [
            "Inference compute completely replaces training compute",
            "Accuracy grows with both training and inference compute — two approximate power laws, partially interchangeable, forming a two-dimensional scaling surface",
            "Only training compute obeys a power law",
            "Inference scaling only works for chit-chat tasks",
          ],
          correctIndex: 1,
          explanation:
            "Holding the model fixed, longer chains of thought trained with RL/process rewards give a fresh power law of accuracy versus inference tokens; the same accuracy contour can be bought with a bigger model or a longer thought (exchange rates are high on math and code). Scaling becomes a training-by-inference map rather than one curve.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "损失对参数、数据、算力服从跨数量级幂律 $L=L_{\\infty}+A/N^{\\alpha}+B/D^{\\beta}$；训练算力 $C\\approx 6ND$ 让三者可互换换算。",
        "Chinchilla：固定算力最优分配 $N_{opt},D_{opt}\\propto C^{0.5}$；「过训练小模型」牺牲少量损失换推理成本，是 LLaMA 与端侧模型的理论地基。",
        "数据受限后重复收益按 $D_{eff}=D(1-e^{-R/D})$ 衰减，约 4 epoch 封顶——数据策展成为新的缩放资源。",
        "涌现 = 平滑幂律 × 不连续指标：Wei 与 Schaeffer 之争的共识是「损失连续、成败悬崖」，评测设计必须自知所用的尺。",
        "Grokking 证明泛化可以是延迟相变（权重衰减先杀记忆电路）；test-time compute 给缩放加了推理轴——大模型的规模法则已从单曲线成长为训练×推理的地图。",
      ],
      itemsEn: [
        "Loss obeys cross-order-of-magnitude power laws $L=L_{\\infty}+A/N^{\\alpha}+B/D^{\\beta}$ in parameters, data, and compute; $C\\approx 6ND$ converts between the three.",
        "Chinchilla: the fixed-compute optimum is $N_{opt},D_{opt}\\propto C^{0.5}$; overtrained small models trade a sliver of loss for inference cost — the theoretical bedrock of the LLaMA line and on-device models.",
        "Under data constraints, replay value decays as $D_{eff}=D(1-e^{-R/D})$ and caps near four epochs — data curation becomes the new scaling resource.",
        "Emergence = smooth power law × discontinuous metric; the Wei-Schaeffer truce is that loss is continuous while task success is cliff-edged, and evaluation must know its own ruler.",
        "Grokking shows generalization can be a delayed phase transition (weight decay killing the memorization circuit); test-time compute adds an inference axis — the laws of scale have grown from a single curve into a training-by-inference map.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "缩放定律是预训练-微调范式（pretraining-finetuning 课程）的经济学延伸：算力分配、数据重复直接决定预训练配方。它是基础模型（frontier-foundation-models、ai-llm）叙事「大力出奇迹」的定量内核，in-context learning 的规模解锁与理论解释在 world-models 课程展开，o1/R1 的 RL 后训练（ai-rlhf、frontier-rl）则是双缩放曲线的第二条腿。",
      markdownEn:
        "Scaling laws are the economic extension of the pretraining–fine-tuning paradigm (see the pretraining-finetuning course): compute allocation and data replay directly set the pretraining recipe. They are the quantitative core of the \"brute force works\" narrative behind foundation models (frontier-foundation-models, ai-llm); the scale-gated unlock of in-context learning and its theory unfold in the world-models course, and the RL post-training of o1/R1 (ai-rlhf, frontier-rl) is the second leg of the dual-scaling curve.",
      relatedCourses: ["pretraining-finetuning", "world-models"],
      relatedNodes: ["frontier-foundation-models", "ai-llm", "ai-pretraining", "ai-rlhf", "frontier-rl"],
    },
  ],
};
