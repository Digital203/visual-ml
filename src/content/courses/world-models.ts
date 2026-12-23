import type { Course } from "@/lib/types";

export const worldModelsCourse: Course = {
  slug: "world-models",
  moduleId: "frontier",
  order: 604,
  title: "World Models & Foundation Models",
  titleZh: "世界模型与基础模型",
  tagline: "在脑内模拟世界，用一个模型适配所有任务",
  taglineEn: "Simulate the world in the head; one model for all tasks",
  description:
    "世界模型让智能体在「想象」中训练策略：从 Ha & Schmidhuber 的 VAE+RNN 到 Dreamer 的潜空间 rollout 与 LeCun 的 JEPA，再到视频生成模型的争议；同时理解基础模型的规模法则、涌现与 in-context learning。",
  descriptionEn:
    "World models let agents train policies inside \"imagination\": from Ha & Schmidhuber's VAE+RNN to Dreamer's latent rollouts and LeCun's JEPA, with the video-generation debate thrown in — plus the scaling laws, emergence, and in-context learning behind foundation models.",
  difficulty: "advanced",
  estimatedMinutes: 45,
  nodeIds: ["frontier-world-models", "frontier-foundation-models"],
  prerequisites: ["neural-network", "backpropagation"],
  widgets: [],
  accent: "#c78a12",
  glyph: "🌐",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "给出世界模型的可操作定义：学习环境动态的可预测内部模型 $p(s_t\\mid s_{t-1},a_{t-1})$，并说明它「用于预测、规划与决策」的三用途。",
        "复述 Ha & Schmidhuber 的 V 模型（VAE+RNN+控制器）与 Dreamer 系列的 RSSM 潜空间想象训练，理解 model-based 相对 model-free 的样本效率优势与模型误差风险。",
        "理解 JEPA 在表示空间而非像素空间做预测的动机，以及能量视角下的自监督。",
        "能评估「视频生成模型是不是世界模型」这一争议的正反方论据（Sora 等）。",
        "掌握 scaling law（Kaplan/Chinchilla）、基础模型定义、涌现与 in-context learning 的现象与一个等价性理论结果，能讨论通才与专才的取舍。",
      ],
      itemsEn: [
        "Give an operational definition of a world model — a predictive internal model of environment dynamics $p(s_t\\mid s_{t-1},a_{t-1})$ — and its three uses: prediction, planning, decision-making.",
        "Recount Ha & Schmidhuber's V-MODEL (VAE+RNN+controller) and Dreamer's RSSM imagination training; grasp model-based RL's sample-efficiency edge and its model-error risk.",
        "Understand JEPA's motive to predict in representation space rather than pixels, and self-supervision from an energy perspective.",
        "Weigh both sides of the \"are video generators world models?\" debate (Sora and peers).",
        "Master scaling laws (Kaplan/Chinchilla), the foundation-model definition, the emergence and in-context-learning phenomena with an equivalence theorem, and the generalist-versus-specialist trade-off.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要世界模型与基础模型？",
      markdown: `先看 RL 的困境：真实世界里**样本贵得离谱**。真车试错一次撞墙是数十万美元，机器人学一个抓取要几万次物理交互，LLM 里一次 rollout 要跑完整推理。model-free RL 直接对着环境试，等于拿钱烧样本。人脑不是这么学习的——你不需要「亲自把咖啡杯从三楼扔下去」就知道它会碎，因为脑子里有个**模拟器**：先在脑内过一遍，再挑好的行动。这就是「在想象中学习（learning in imagination）」，是世界模型路线的全部动机。

2018 年 Ha 与 Schmidhuber 的论文《World Models》用三个神经网络搭出最小可行系统：视觉编码器 V 把画面压成潜向量、记忆模型 M（RNN）预测下一步、控制器 C 只在 M 想象的梦境里训练就能玩赛车游戏。2019 年后的 Dreamer V1–V3 把它工程化到工业水准：DreamerV3 用一套超参横扫 150+ 任务并首次在 Minecraft 里无辅助采到钻石；MuZero 路线（AlphaZero、AlphaStar 背后的「价值等价模型」）证明模型甚至不必重建观测、只要能预测价值与奖励即可。LeCun 更激进：在**表示空间**预测（JEPA），放弃逐像素重建——因为像素里的树叶怎么摆动与「球会落哪」毫无关系。

另一条平行线在问：**能不能一个模型干所有活？** 2021–2022 年斯坦福「基础模型（foundation model）」一文给出名字：在大规模通用数据上预训练、可适配到海量下游任务的模型。GPT、CLIP、SAM、视频生成器都是其化身。scaling law 告诉我们这条路「大力真能出奇迹」，涌现能力与 in-context learning 则告诉我们奇迹的形态。世界模型与基础模型在 2024–2026 年合流：具身智能用视频基础模型当世界模型，自动驾驶用生成式模拟器做闭环测试——「脑内模拟器」与「万能模型」正在长成同一个东西。`,
      markdownEn: `Start with RL's bind: in the real world **samples are absurdly expensive**. One fender-bender in an instrumented car burns hundreds of thousands of dollars, a robot needs tens of thousands of physical interactions per grasp, and every LLM rollout runs full inference. Model-free RL learns by poking the environment directly — that is, by setting money on fire. Human brains don't: you never need to hurl a coffee mug from the third floor to know it will shatter, because you run a **simulator** upstairs first and then act. That is "learning in imagination" — the entire motive for world models.

In 2018, Ha and Schmidhuber's paper "World Models" assembled the minimal viable system from three networks: a vision encoder V compresses frames into a latent vector, a memory model M (an RNN) predicts what comes next, and a controller C trained purely inside M's daydreams can already race cars. Dreamer V1–V3 industrialized the recipe: with one set of hyperparameters, DreamerV3 swept 150+ tasks and first collected a diamond in Minecraft without human data. The MuZero line (AlphaZero, AlphaStar's "value-equivalent model") showed a model needn't reconstruct observations at all — predicting value and reward suffices. LeCun goes further: predict in **representation space** (JEPA) and give up pixel-by-pixel reconstruction — how the leaves wobble has nothing to do with where the ball lands.

A parallel line asks: **can one model do everything?** The 2022 Stanford "foundation models" paper named it: models pretrained on broad, large-scale data and adaptable to a mass of downstream tasks. GPT, CLIP, SAM, and video generators are its avatars. Scaling laws say "scale really does work"; emergence and in-context learning show the shape of the miracle. The two lines merge in 2024–2026: embodied AI reuses video foundation models as world models, and autonomous driving runs closed-loop tests inside generative simulators — the "simulator in the head" and the "model for all tasks" are growing into the same thing.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**世界模型 = 脑子里的《模拟城市》。** 棋手落子前脑中已推演三步；司机变道前脑中已「看见」旁车会不会加速。这盏脑内模拟器需要三个部件：**看得见**（把原始观测压成状态——你看到的不是一亿像素，而是「车在左后 20 米、时速 60」）、**记得住猜得着**（给定当前状态和你的动作，预测下一状态）、**会打算盘**（在模拟里反复试错，比 model-free 便宜百万倍，因为做梦不烧胎）。

**为什么在潜空间做梦？** 像素是世界的「压缩包」，里面一半信息是不可预测也无所谓的（水面反光、草地纹理）。逼模型预测每个像素，算力全花在猜随机噪声上。Dreamer 的做法是让状态压缩先丢掉高频细节，RSSM 用确定性路径抓长期规律、随机路径抓不可约的随机性，双轨预测；JEPA 则更彻底——预测目标本身就是一个**学出来的表示**（目标编码器输出），模型只需说「接下来语义上会发生什么」，把「怎么说出来」的生成负担整个扔掉。这也是 LeCun 批评自回归 LLM 把「理解」浪费在「逐字吐像素」上的原因。

**基础模型的直觉是「预训练一次，处处白嫖」。** GPT-2 时代人们发现，没教过翻译的大模型居然能做零样本翻译；GPT-3 发现把几个例句塞进提示词，它当场「学会」新任务（in-context learning）。更惊人的是规模带来**质变**：模型越大、数据越多，某些能力（多位算术、链式推理）从接近随机突然跳到可用——涌现能力。虽然 2023 年 Schaeffer 等人论证「涌现多半是度量不连续的测量假象」，但度量正是我们实际关心的东西；而 2024 年后 o1 的「推理缩放」更是把能力曲线重新拉出一条新腿。通才模型不一定在每个任务上打败专才，但一个模型摊平几十种任务的训练成本，商业与工程上早已分出胜负。`,
      markdownEn: `**A world model is SimCity inside the head.** A chess player runs three moves before touching a piece; a driver "sees" whether the car beside will accelerate before merging. The simulator needs three parts: **eyes** (compress raw observations into a state — you don't perceive a hundred million pixels but "car 20 meters behind-left, 60 km/h"), **a guesser with memory** (predict the next state given the current one and your action), and **an abacus** (trial and error inside the simulation, a million times cheaper than model-free RL because dreams don't wear tires).

**Why dream in latent space?** Pixels are a lossy zip file of the world whose second half is unpredictable noise that doesn't matter (water glints, grass grain). Forcing prediction of every pixel spends all compute guessing randomness. Dreamer's compression drops high-frequency detail first; the RSSM uses a deterministic path for long-range regularities and a stochastic path for irreducible randomness, predicting along both tracks. JEPA goes all the way: the prediction target is itself a **learned representation** (a target-encoder output) — the model need only say what happens semantically next, dropping the generation burden of "saying it out loud" entirely. This is also why LeCun faults autoregressive LLMs for spending "understanding" on spitting out pixels one token at a time.

**The foundation-model intuition: "pretrain once, amortize everywhere."** Back in GPT-2, models never trained on translation still did zero-shot translation; GPT-3 showed that stuffing a few examples into the prompt teaches the task on the spot — in-context learning. Stranger still, scale brings **phase changes**: past certain model and data sizes, abilities like multi-digit arithmetic or chain-of-thought jump from near-chance to usable — emergent abilities. Schaeffer et al. (2023) argued emergence is largely an artifact of discontinuous metrics, yet metrics are precisely what we deploy; and o1-style test-time compute added a whole new leg to the capability curve in 2024. Generalists may not beat every specialist, but amortizing one model across dozens of tasks has already decided the commercial and engineering contest.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**世界模型（World Model）**：学习环境动态的可预测内部模型 $p_\\theta(s_t\\mid s_{t-1},a_{t-1})$（可含观测解码 $p(o_t\\mid s_t)$），用途三件套：预测未来、辅助规划、在想象中训练策略。",
        "**V-MODEL（Ha & Schmidhuber, 2018）**：VAE 编码器 V + 记忆 RNN M + 小型控制器 C；C 只在 M 生成的梦境中用演化策略训练，再把学到的策略搬回真实环境。",
        "**RSSM（Dreamer 核心）**：循环状态空间模型，把潜状态分成确定流 $h_t=f(h_{t-1},z_{t-1},a_{t-1})$ 与随机离散潜码 $z_t$，兼顾长期依赖与随机性；配奖励头与终止头。",
        "**想象 rollout（Imagination）**：真实起点 + 虚拟动作序列在潜空间展开 $\\hat G=\\sum_k\\gamma^k \\hat r_k$，actor-critic 全在想象中更新；DreamerV2/V3 加离散潜码、符号化回报、free bits 后稳定跨任务。",
        "**Model-based vs model-free**：前者样本效率高（复用想象轨迹）、可规划、可迁移，但有模型误差被策略利用（model exploitation）的风险；后者无模型偏差但吃样本。MPC、MCTS（MuZero/AlphaZero）与想象训练是三条利用路线。",
        "**JEPA（LeCun, 2022 起）**：联合嵌入预测架构——上下文经编码器 $s_x=E_x(x)$，目标经（动量）目标编码器 $s_y=\\bar E_y(y)$，预测器补全缺失表示，loss 只在表示空间 $\\|P(s_x,\\cdot)-\\mathrm{sg}(s_y)\\|^2$；不重建像素即不被迫建模不可预测细节。V-JEPA 2（2025）进一步用其做零样本机器人规划。",
        "**视频生成作为世界模型（争议）**：正方——Sora/Veo/Genie 3 显示物理一致的长视频、可交互环境（Genie 是可玩世界模型），「下一帧预测」是通用智能的合理预训练目标；反方——像素模型可「看起来对但物理错」（可穿模、物体恒存性失败），缺乏显式状态与动作接口，规模化未必通向理解。两派之争本质是「模拟外观够不够」。",
        "**Scaling law**：损失随参数 $N$、数据 $D$、算力 $C$ 呈幂律；Chinchilla 修正分配比例约 $N_{opt}\\propto C^{0.5},D_{opt}\\propto C^{0.5}$（详见 scaling-emergence 课程）。",
        "**基础模型（Foundation Model, Huang et al. 2022）**：在大规模通用数据上预训练、可适配大量下游任务的模型；特征：同质底座、任务即提示（prompt）、涌现能力、评测须多任务多指标。",
        "**In-context learning（ICL）**：不更新权重，仅在提示中给示例即可执行新任务。理论上（Xie et al. 2021; von Oswald et al. 2023）ICL 可被看作隐式梯度下降/回归——Transformer 前向传播能实现一层最小二乘更新。",
        "**通才 vs 专才**：基础模型赢在摊销成本与能力组合（组合泛化），专才赢在极限性能、延迟与能耗；2025 年主流实践是「大模型蒸馏 + 小模型专精 + 工具调用」的组合拳。",
      ],
      itemsEn: [
        "**World model**: a predictive internal model of environment dynamics, $p_\\theta(s_t\\mid s_{t-1},a_{t-1})$ (optionally with decoding $p(o_t\\mid s_t)$), used for three things: predicting the future, planning, and training policies in imagination.",
        "**V-MODEL (Ha & Schmidhuber, 2018)**: VAE encoder V + memory RNN M + a tiny controller C; C is trained by evolutionary strategies purely inside M's dreams, then shipped back to the real environment.",
        "**RSSM (the heart of Dreamer)**: a recurrent state-space model splitting the latent into a deterministic stream $h_t=f(h_{t-1},z_{t-1},a_{t-1})$ and stochastic discrete latents $z_t$, capturing both long-range structure and randomness, plus reward and termination heads.",
        "**Imagination rollout**: from a real start state, unroll $\\hat G=\\sum_k\\gamma^k \\hat r_k$ under virtual actions entirely in latent space, updating actor and critic inside the dream; DreamerV2/V3 made this stable across tasks with discrete latents, symlog returns, and free bits.",
        "**Model-based vs model-free**: model-based wins on sample efficiency, planning, and transfer, but risks the policy exploiting model error (model exploitation); model-free carries no model bias but devours samples. MPC, MCTS (MuZero/AlphaZero), and imagination training are the three exploitation routes.",
        "**JEPA (LeCun, 2022–)**: the joint embedding predictive architecture — context through $s_x=E_x(x)$, target through a (momentum) target encoder $s_y=\\bar E_y(y)$, a predictor completing the missing representation, with loss only in representation space: $\\|P(s_x,\\cdot)-\\mathrm{sg}(s_y)\\|^2$. Skipping pixel reconstruction means not being forced to model unpredictable detail. V-JEPA 2 (2025) extends it to zero-shot robot planning.",
        "**Video generation as world models (the debate)**: Pro — Sora/Veo/Genie 3 show physically coherent long video and playable interactive environments (Genie is literally a playable world model), making next-frame prediction a plausible pretraining objective for general intelligence; Con — pixel models can \"look right yet be physically wrong\" (object permanence failures, clipping through objects), lack explicit state-action interfaces, and scale may not buy understanding. The debate is ultimately whether simulating appearance is enough.",
        "**Scaling law**: loss follows power laws in parameters $N$, data $D$, and compute $C$; Chinchilla corrects the allocation toward $N_{opt}\\propto C^{0.5},D_{opt}\\propto C^{0.5}$ (see the scaling-emergence course).",
        "**Foundation model (Huang et al. 2022)**: a model pretrained on broad large-scale data and adaptable to many downstream tasks; hallmarks include a homogeneous substrate, task-as-prompt usage, emergent abilities, and multi-task multi-metric evaluation.",
        "**In-context learning (ICL)**: perform a new task from prompt examples alone, without weight updates. Theoretically (Xie et al. 2021; von Oswald et al. 2023) ICL can be viewed as implicit gradient descent/regression — one Transformer forward pass can implement a least-squares update.",
        "**Generalist vs specialist**: foundation models win by amortized cost and composed abilities (compositional generalization); specialists win at extreme performance, latency, and energy. The 2025 mainstream practice is a combo: distill big models, specialize small ones, call tools.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 潜状态动态与想象回报

世界模型把观测历史 $o_{\\le t}$ 压成（近似充分的）潜状态 $s_t$，训练一步转移、奖励与终止头：

$$\\mathcal{L}_{dyn}=-\\,\\mathbb{E}\\big[\\log p_\\theta(s_t\\mid s_{t-1},a_{t-1})+\\log p_\\theta(r_t\\mid s_t)+\\log p_\\theta(c_t\\mid s_t)\\big]$$

策略则从真实状态出发做 $H$ 步想象：$\\hat s_{t+1}\\sim p_\\theta(\\cdot\\mid \\hat s_t,a_t),\\ a_t=\\pi_\\phi(\\hat s_t)$，目标最大化

$$\\hat G_t=\\sum_{k=0}^{H-1}\\gamma^k\\,\\hat r_{t+k},\\qquad \\hat r\\sim p_\\theta(r\\mid \\hat s)$$

误差随 $H$ 复合：一步分布误差 $\\varepsilon$ 在 $H$ 步后放大到约 $O(H\\varepsilon)$（rollout 误差累积），故 Dreamer 用较短 $H$（15）加 GAE，规划类方法（MPC）则用模型不确定性当惩罚项自动收敛到可信视野。

### 2. RSSM 的分解与 ELBO

RSSM 潜变量取 $(h_t,z_t)$，$h_t$ 确定、$z_t$ 随机（DreamerV2 起用 32 个 32 类离散变量）。训练目标仍是序列版 VAE-ELBO：

$$\\log p(o_{1:T}\\mid a_{1:T})\\ge\\mathbb{E}_{q_\\phi}\\Big[\\sum_t \\log p_\\theta(o_t\\mid h_t,z_t)+\\log p_\\theta(z_t\\mid h_t,z_{t-1})-\\log q_\\phi(z_t\\mid h_t,o_t)\\Big]$$

后验 $q_\\phi(z_t\\mid h_t,o_t)$ 用当前观测修正，先验 $p_\\theta(z_t\\mid h_t,z_{t-1})$ 供想象时采样——两个 KL（一步预测 KL 与正则 KL）分别管「预测得准」与「后验别乱跑」。

### 3. JEPA 的表示空间预测

给定上下文 $x$ 与目标 $y$（同一输入的另一视图/未来段），JEPA 最小化

$$\\mathcal{L}_{JEPA}=\\big\\|P_\\theta\\big(E_x(x),\\,q\\big)-\\mathrm{sg}\\big[\\bar E_y(y)\\big]\\big\\|_2^2$$

$q$ 是掩码/位置查询。与像素生成的差别：重建式方法被迫给 $y$ 的**所有**细节分配概率，包括不可约噪声 $H(y_{pixel})$，而预测的信息上限只有 $H(y\\mid x)$——差额就是「必须建模的随机性税」。JEPA 用目标表示 $\\bar E_y(y)$ 主动丢弃高频细节（配合 EMA 目标编码器 + 方差正则防塌缩），把容量留给可预测的语义结构。这正是 LeCun「理解不该花在说每一个字上」的形式化。

### 4. 基础模型的规模法则（Chinchilla）

大模型预训练损失经验上服从

$$L(N,D)=E+\\frac{A}{N^{\\alpha}}+\\frac{B}{D^{\\beta}},\\qquad \\alpha\\approx\\beta\\approx 0.34$$

在训练算力约束 $C\\approx 6ND$（fwd+bwd 每 token 每参数约 2+4 FLOPs）下最小化 $L$，用拉格朗日乘子解得

$$N_{opt}\\propto C^{0.5},\\qquad D_{opt}\\propto C^{0.5}$$

即算力翻倍时参数与数据**各**翻倍——与 Kaplan 早期「偏重参数」的结论相反，据此训练的 70B Chinchilla 打败了 175B GPT-3。固定预算下「小模型 + 过量数据」的推论直接催生了 LLaMA 路线（详见 scaling-emergence 课程）。

### 5. ICL 与梯度下降的一个等价性结果

von Oswald et al.（2023）证明：对线性自回归 Transformer，可以**构造**权重使其对提示中示例 $(x_i,y_i)$ 的前向传播，精确等于对线性回归目标 $\\min_w\\sum_i\\|y_i-w x_i\\|^2$ 执行**一步（或多步）梯度下降**的更新后再查询 $x_{query}$：

$$W_{GD}^{\\top}x_{query}=W^{\\top}x_{query}-\\eta\\sum_i x_i\\,(W x_i-y_i)$$

即「示例的 in-context 学习」在构造情形下就是「权重里隐式发生的梯度下降」。这是一个构造性定理而非普适结论（对非线性注意力层仍只有经验对齐），但它解释了为什么 ICL 能力随预训练规模增强、以及 prompt 示例的形式（格式/顺序）为何如此敏感。`,
      markdownEn: `### 1. Latent dynamics and imagination returns

A world model compresses the observation history $o_{\\le t}$ into a (nearly sufficient) latent state $s_t$, training a one-step transition, reward, and termination head:

$$\\mathcal{L}_{dyn}=-\\,\\mathbb{E}\\big[\\log p_\\theta(s_t\\mid s_{t-1},a_{t-1})+\\log p_\\theta(r_t\\mid s_t)+\\log p_\\theta(c_t\\mid s_t)\\big]$$

The policy then runs $H$ imagined steps from a real state: $\\hat s_{t+1}\\sim p_\\theta(\\cdot\\mid \\hat s_t,a_t),\\ a_t=\\pi_\\phi(\\hat s_t)$, maximizing

$$\\hat G_t=\\sum_{k=0}^{H-1}\\gamma^k\\,\\hat r_{t+k},\\qquad \\hat r\\sim p_\\theta(r\\mid \\hat s)$$

Error compounds with $H$: a one-step distributional error $\\varepsilon$ grows to roughly $O(H\\varepsilon)$ after $H$ steps (rollout error accumulation), so Dreamer keeps $H$ short (15) and adds GAE, while planning methods (MPC) attach uncertainty penalties that automatically cap the credible horizon.

### 2. The RSSM factorization and its ELBO

The RSSM latent is $(h_t,z_t)$: $h_t$ deterministic, $z_t$ stochastic (discrete — 32 categorical variables of 32 classes from DreamerV2 on). Training still maximizes a sequential VAE-ELBO:

$$\\log p(o_{1:T}\\mid a_{1:T})\\ge\\mathbb{E}_{q_\\phi}\\Big[\\sum_t \\log p_\\theta(o_t\\mid h_t,z_t)+\\log p_\\theta(z_t\\mid h_t,z_{t-1})-\\log q_\\phi(z_t\\mid h_t,o_t)\\Big]$$

The posterior $q_\\phi(z_t\\mid h_t,o_t)$ is corrected by the current observation; the prior $p_\\theta(z_t\\mid h_t,z_{t-1})$ is what imagination samples during rollouts — two KLs (one-step prediction KL and regularization KL) keep "prediction accurate" and "posterior tamed" in check respectively.

### 3. JEPA's prediction in representation space

Given context $x$ and target $y$ (another view / a future segment of the same input), JEPA minimizes

$$\\mathcal{L}_{JEPA}=\\big\\|P_\\theta\\big(E_x(x),\\,q\\big)-\\mathrm{sg}\\big[\\bar E_y(y)\\big]\\big\\|_2^2$$

with $q$ a mask/position query. The contrast with pixel generation: reconstruction-based methods must assign probability to **every** detail of $y$, including irreducible noise $H(y_{pixel})$, yet the information ceiling of prediction is only $H(y\\mid x)$ — the difference is a "randomness tax" you are forced to model. JEPA deliberately discards high-frequency detail via the target representation $\\bar E_y(y)$ (EMA target encoder plus variance regularization against collapse), spending capacity on predictable semantic structure. That is the formalization of LeCun's "understanding should not be spent uttering every pixel".

### 4. Scaling laws for foundation models (Chinchilla)

Large-model pretraining loss empirically follows

$$L(N,D)=E+\\frac{A}{N^{\\alpha}}+\\frac{B}{D^{\\beta}},\\qquad \\alpha\\approx\\beta\\approx 0.34$$

Minimizing $L$ under the training-compute constraint $C\\approx 6ND$ (about 2+4 FLOPs per token per parameter for forward + backward) via Lagrange multipliers yields

$$N_{opt}\\propto C^{0.5},\\qquad D_{opt}\\propto C^{0.5}$$

— double the compute, double parameters **and** data each. Opposite to Kaplan's earlier parameter-heavy advice, the 70B Chinchilla trained under this rule beat the 175B GPT-3. The corollary "small model + far more data" under fixed budgets directly motivated the LLaMA line (see the scaling-emergence course).

### 5. An equivalence result: ICL as gradient descent

von Oswald et al. (2023) show that for linear self-attention Transformers one can **construct** weights such that the forward pass over in-context examples $(x_i,y_i)$, followed by querying $x_{query}$, exactly equals a one-step (or multi-step) gradient-descent update on the linear regression objective $\\min_w\\sum_i\\|y_i-w x_i\\|^2$:

$$W_{GD}^{\\top}x_{query}=W^{\\top}x_{query}-\\eta\\sum_i x_i\\,(W x_i-y_i)$$

"In-context learning from examples" is, in this constructed setting, "implicit gradient descent in the weights". This is a stated theorem for crafted cases (for nonlinear attention it remains an empirical alignment), but it explains why ICL strengthens with pretraining scale and why the format and order of prompt examples matter so much.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `画面分三栏：真实环境、梦中环境、策略。

- **左栏（真实）**：一辆赛车在游戏里行驶，画面经 V 压缩成一颗跳动的潜向量 $z_t$（画成一簇彩色坐标）；真实轨迹沿底部排成一条「经验链」。
- **中栏（梦境）**：从链上任一真实点出发，M 沿箭头逐帧「吐出」虚构未来——屏幕上的赛道随动作假设而扭曲。每一步画一个误差条：模型不确定性随想象步数 $k$ 像雪球一样增大，$H$ 步外几乎灰成噪声；把 $H$ 从 5 拖到 50，能直观看到「想象视野」的极限。
- **右栏（策略）**：控制器 C 的决策树在梦中反复回放评估，价值曲线上升；切到 model-free 对照，同样策略质量所需的「真实碰撞次数」计数器相差两三个数量级。
- **JEPA 对照视图**：同一帧未来，像素预测分支被迫画出每片草叶（误差巨大且无意义），表示预测分支只画「球在球门左上角」级别的语义箭头（误差小且有用）——两条 loss 曲线并排，谁在交「随机性税」一目了然。
- **基础模型视图**：把 $L(N,D)$ 画成对数坐标上的等高线地图，算力预算是一条斜线 $6ND=C$；沿着与等高线相切的那一点标注「计算最优」，拖动预算滑块，切点沿对角线滑出「Chinchilla 前沿」。`,
      markdownEn: `The screen splits into three columns: reality, the dream, and the policy.

- **Left (reality)**: a race car drives in the game; frames pass through V into a pulsing latent vector $z_t$ (drawn as a cluster of colored coordinates), and real trajectories line up along the bottom as an "experience chain".
- **Middle (the dream)**: from any real point on the chain, M exhales fictional futures frame by frame — the track visibly warps with each action hypothesis. Each step carries an error bar: model uncertainty snowballs with imagination depth $k$ and grays into noise past $H$; dragging $H$ from 5 to 50 makes the imagination horizon tangible.
- **Right (the policy)**: controller C's decisions are replayed and evaluated inside the dream while the value curve climbs; flip to the model-free control and the "real crashes spent" counter for equal policy quality differs by two to three orders of magnitude.
- **JEPA contrast view**: for the same future frame, the pixel-prediction branch must draw every blade of grass (huge, meaningless error) while the representation-prediction branch draws only a semantic arrow, "ball goes top-left corner" (small, useful error). Two loss curves side by side show exactly who is paying the randomness tax.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

# 线性潜空间世界模型: s_{t+1} = A s_t + B a_t  (+观测噪声)
# 用最小二乘从一条真实轨迹学 A, B, 然后在「想象」中长程 rollout
rng = np.random.default_rng(0)
d, k = 6, 2                      # 6 维潜状态, 2 维动作
A_true = rng.normal(0, 0.5 / np.sqrt(d), (d, d))
A_true = A_true / np.abs(np.linalg.eigvals(A_true)).max() * 0.9  # 保证稳定
B_true = rng.normal(0, 0.5, (d, k))

T = 400                          # 一条真实轨迹 (交互次数 = 样本成本!)
s, traj = rng.normal(0, 1, d), []
acts = rng.normal(0, 1, (T, k))
for t in range(T):
    s = A_true @ s + B_true @ acts[t] + rng.normal(0, 0.01, d)
    traj.append(s.copy())
S, Sn = np.array(traj[:-1]), np.array(traj[1:])

# 学习动力学: 解 [A B] 使 Sn ≈ [S, acts] @ [A; B]
X = np.hstack([S, acts[:-1]])                 # 回归设计矩阵
AB, *_ = np.linalg.lstsq(X, Sn, rcond=None)   # 一步最小二乘 = 全部「交互」
A_hat, B_hat = AB[:d], AB[d:]

# 想象 rollout: 只看误差随步数如何复合
s_true = Sn[-1].copy()
s_idea = s_true.copy()
H = 60
for t in range(H):
    a = acts[min(T - 1 + t, len(acts) - 1)] if t < 10 else rng.normal(0, 1, k)
    s_true = A_true @ s_true + B_true @ a
    s_idea = A_hat  @ s_idea + B_hat  @ a     # 在模型里做梦
    if t in (0, 4, 19, 59):
        err = np.linalg.norm(s_idea - s_true) / np.linalg.norm(s_true)
        print(f"想象第 {t+1:2d} 步: 相对误差 {err:8.4f}")
# 期望输出: 误差从 1e-2 量级指数增长 —— rollout 误差累积
# 这就是 Dreamer 只用短程想象 + 真实数据「锚定」的数学原因
\`\`\`

> 真实世界模型把这个线性回归换成「编码器 + RSSM/Transformer 动力学 + 解码/价值头」，并用 KL-ELBO 训练；但想象误差复合的规律不变，所以工程上处处可见其影子：短 $H$、模型不确定性惩罚、定期用真实数据再锚定。`,
      markdownEn: `\`\`\`python
import numpy as np

# Linear latent world model: s_{t+1} = A s_t + B a_t  (with observation noise)
# Learn A, B from ONE real trajectory by least squares, then rollout in "imagination"
rng = np.random.default_rng(0)
d, k = 6, 2                      # 6-D latent state, 2-D action
A_true = rng.normal(0, 0.5 / np.sqrt(d), (d, d))
A_true = A_true / np.abs(np.linalg.eigvals(A_true)).max() * 0.9  # keep it stable
B_true = rng.normal(0, 0.5, (d, k))

T = 400                          # one real trajectory (interactions = sample cost!)
s, traj = rng.normal(0, 1, d), []
acts = rng.normal(0, 1, (T, k))
for t in range(T):
    s = A_true @ s + B_true @ acts[t] + rng.normal(0, 0.01, d)
    traj.append(s.copy())
S, Sn = np.array(traj[:-1]), np.array(traj[1:])

# Learn the dynamics: fit [A B] so Sn ≈ [S, acts] @ [A; B]
X = np.hstack([S, acts[:-1]])                 # regression design matrix
AB, *_ = np.linalg.lstsq(X, Sn, rcond=None)   # one least-squares solve = ALL the "interaction"
A_hat, B_hat = AB[:d], AB[d:]

# Imagination rollout: watch error compound with horizon
s_true = Sn[-1].copy()
s_idea = s_true.copy()
H = 60
for t in range(H):
    a = acts[min(T - 1 + t, len(acts) - 1)] if t < 10 else rng.normal(0, 1, k)
    s_true = A_true @ s_true + B_true @ a
    s_idea = A_hat  @ s_idea + B_hat  @ a     # dreaming inside the model
    if t in (0, 4, 19, 59):
        err = np.linalg.norm(s_idea - s_true) / np.linalg.norm(s_true)
        print(f"imagination step {t+1:2d}: relative error {err:8.4f}")
# Expected: error grows exponentially from ~1e-2 — rollout error accumulation
# This is the mathematical reason Dreamer keeps imagination short and anchors
# it with real data.
\`\`\`

> A real world model replaces this regression with "encoder + RSSM/Transformer dynamics + decode/value heads" trained by a KL-ELBO, but the error-compounding law of rollouts is unchanged — which is why its fingerprints are everywhere: short $H$, uncertainty penalties in planning, and periodic re-anchoring on real data.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **具身智能与机器人**：Dreamer 系在车辆驾驶、机械臂与 Atari 上验证「想象中训练」；Nvidia Cosmos（2025）与 Tesla 的端到端 FSD 用生成式世界模型做自动驾驶闭环仿真与数据增广；V-JEPA 2 展示冻结视频世界模型 + 小规模规划器即可零样本操控机械臂。
- **游戏与决策智能体**：AlphaZero/MuZero 用「不必重建观测的价值等价模型」+MCTS 统治棋类；Genie 3、SimAIGC 等可交互世界模型把「用文本生成一个能玩的世界」变成产品级演示（2025）。
- **基础模型即服务**：GPT/Claude/Gemini 一个底座覆盖写作、代码、分析、代理任务；SAM 之于分割、CLIP 之于图文、Whisper 之于语音，都是「预训练一次、下游白嫖」的基础模型样本。
- **评测与局限**：MMLU/HLE、SWE-bench、ARC-AGI 等多任务套件反映「涌现是评测函数」的现实；局限包括基准污染、长时程一致性差、世界模型物理错误与分布外漂移。
- **湿实验闭环**：自动驾驶与机器人把世界模型当「无限试错的合成数据工厂」，显著降低真机事故率；科学域（材料、生物）则用基础模型 + 主动学习压缩实验次数。
- **注意**：模型误差会被策略利用（在梦里赢、在现实撞墙）；基础模型的推理成本与安全对齐成本，是「通才」路线必须持续偿还的利息。`,
      markdownEn: `- **Embodied AI and robotics**: the Dreamer line proved "train in imagination" across driving, manipulation, and Atari; Nvidia Cosmos (2025) and Tesla's end-to-end FSD use generative world models for closed-loop autonomous-driving simulation and data augmentation; V-JEPA 2 shows a frozen video world model plus a small planner can drive zero-shot robot manipulation.
- **Games and decision agents**: AlphaZero/MuZero pair "value-equivalent models that skip observation reconstruction" with MCTS to rule board games; playable world models like Genie 3 turn "generate a playable world from text" into product-grade demos (2025).
- **Foundation models as a service**: one GPT/Claude/Gemini substrate covers writing, code, analysis, and agentic tasks; SAM for segmentation, CLIP for vision-language, Whisper for speech — all textbook "pretrain once, amortize everywhere".
- **Evaluation and limits**: suites like MMLU/HLE, SWE-bench, and ARC-AGI embody the reality that "emergence is a function of the metric"; limits include benchmark contamination, weak long-horizon coherence, physical errors in world models, and out-of-distribution drift.
- **Closed loops with wet experiments**: self-driving and robotics run world models as "infinite trial-and-error synthetic data factories", cutting real-world crash rates; science uses foundation models plus active learning to shrink experiment counts.
- **Caveats**: policies exploit model error (winning in the dream, hitting walls in reality), and inference plus safety-alignment costs are interest the generalist route must keep paying.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "wm-q1",
          question: "Dreamer 类方法称能在「想象」中训练策略，其流程的正确描述是？",
          options: [
            "把真实环境复制一份跑双倍速",
            "用真实轨迹初始化潜状态，之后用学出的动力学模型生成虚拟轨迹，actor-critic 只在虚拟轨迹上更新",
            "先蒙特卡洛树搜索再监督微调",
            "用 GAN 生成图像直接当奖励",
          ],
          correctIndex: 1,
          explanation:
            "RSSM 先对真实数据学一步转移与奖励头；训练策略时从回放池取真实状态做起点，在潜空间里用先验（不看观测）展开 H 步想象，回报来自奖励头。真实交互只花在收集数据上，样本效率因此大增。",
        },
        {
          id: "wm-q2",
          question: "JEPA 与「预测下一帧像素」路线（如视频扩散模型）的关键分歧是什么？",
          options: [
            "JEPA 不使用神经网络",
            "JEPA 认为不该为不可预测的像素细节支付建模成本，应在表示空间预测抽象语义",
            "JEPA 不需要任何监督信号",
            "视频模型永远无法生成逼真画面",
          ],
          correctIndex: 1,
          explanation:
            "像素里含大量不可约随机性（反光、纹理），重建目标逼模型对这些细节分配概率，浪费容量且未必通向理解。JEPA 用学习到的目标表示当预测靶子，主动丢弃高频细节；代价是不再能直接生成画面。",
        },
        {
          id: "wm-q3",
          question: "按 Chinchilla 结果，固定模型大小只看数据量时，验证损失随数据呈幂律下降；若训练算力翻倍，最优做法是？",
          options: [
            "参数翻倍、数据不变",
            "数据翻倍、参数不变",
            "参数与数据各约翻倍（N ∝ C^0.5，D ∝ C^0.5）",
            "参数与数据各翻四倍",
          ],
          correctIndex: 2,
          explanation:
            "在 C ≈ 6ND 约束下最小化 L(N,D)=E+A/N^α+B/D^β（α≈β），解出 N_opt 与 D_opt 都正比于 C^0.5：算力增长应均分给模型与数据。Kaplan 早期偏重参数的结论被修正，直接催生了「小模型吃巨量数据」的 LLaMA 路线。",
        },
      ],
      quizEn: [
        {
          id: "wm-q1",
          question: "What correctly describes how Dreamer-style methods \"train policies in imagination\"?",
          options: [
            "They run a copy of the real environment at double speed",
            "Real trajectories initialize latent states; a learned dynamics model then generates virtual rollouts on which the actor-critic updates exclusively",
            "Monte Carlo tree search first, supervised fine-tuning after",
            "A GAN generates images that serve directly as rewards",
          ],
          correctIndex: 1,
          explanation:
            "The RSSM first learns one-step transitions and a reward head from real data. During policy training, rollouts start from replayed real states and unroll H latent steps using the prior alone (no observations), with rewards from the learned head. Real interaction is spent only collecting data — hence the sample efficiency.",
        },
        {
          id: "wm-q2",
          question: "What is the key disagreement between JEPA and pixel-prediction routes (e.g. video diffusion)?",
          options: [
            "JEPA uses no neural networks",
            "JEPA argues one should not pay modeling costs for unpredictable pixel detail, and should predict abstract semantics in representation space",
            "JEPA needs no supervision signal at all",
            "Video models can never render convincing images",
          ],
          correctIndex: 1,
          explanation:
            "Pixels carry huge irreducible randomness (glints, textures); reconstruction forces probability assignments over that detail, wasting capacity without guaranteeing understanding. JEPA aims prediction at a learned target representation, discarding high-frequency detail on purpose — the price being it can no longer render pictures directly.",
        },
        {
          id: "wm-q3",
          question: "Chinchilla shows validation loss follows power laws in data at fixed model size. If training compute doubles, the optimal response is?",
          options: [
            "Double the parameters, keep data fixed",
            "Double the data, keep parameters fixed",
            "Roughly double both parameters and data (N ∝ C^0.5, D ∝ C^0.5)",
            "Quadruple both parameters and data",
          ],
          correctIndex: 2,
          explanation:
            "Minimizing L(N,D)=E+A/N^α+B/D^β under C ≈ 6ND (with α≈β) yields N_opt and D_opt both proportional to C^0.5: compute growth splits evenly between model and data. This corrected Kaplan's parameter-heavy advice and directly inspired the LLaMA line of small models drinking enormous data.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "世界模型 = 学习环境动态 $p(s_t\\mid s_{t-1},a_{t-1})$ 并可解码奖励/观测；从 V-MODEL 到 Dreamer 的 RSSM，「在想象中训练」用短程潜空间 rollout 换样本效率。",
        "想象有代价：一步模型误差随 rollout 步数复合，短视野 + 真实数据锚定 + 不确定性惩罚是对策；MuZero 证明模型只需预测价值与奖励，无须重建观测。",
        "JEPA 把预测搬到表示空间，拒绝为不可预测的像素细节交「随机性税」；「视频生成器是不是世界模型」之争悬于「模拟外观是否通向理解」。",
        "基础模型以幂律 scaling（Chinchilla：$N,D$ 各 $\\propto C^{0.5}$）为经济基础，以涌现与 in-context learning 为能力表征；ICL 与梯度下降存在构造性等价结果。",
        "通才赢在成本摊销与能力组合，专才赢在极限与效率；2025 年的趋势是两条路线合流：基础模型供通用先验，世界模型供具身想象。",
      ],
      itemsEn: [
        "A world model learns environment dynamics $p(s_t\\mid s_{t-1},a_{t-1})$ with decodable reward/observation; from the V-MODEL to Dreamer's RSSM, \"training in imagination\" trades short latent rollouts for sample efficiency.",
        "Imagination has a price: one-step model error compounds along rollouts, countered by short horizons, real-data anchoring, and uncertainty penalties; MuZero showed a model need only predict value and reward, not observations.",
        "JEPA moves prediction into representation space, refusing the randomness tax on unpredictable pixels; the \"are video generators world models?\" debate hinges on whether simulating appearance yields understanding.",
        "Foundation models rest economically on power-law scaling (Chinchilla: $N,D\\propto C^{0.5}$) and phenotypically on emergence and in-context learning, with a constructive equivalence theorem linking ICL to gradient descent.",
        "Generalists win by amortization and composed abilities, specialists by extremes and efficiency; the 2025 trend merges them — foundation models supply general priors, world models supply embodied imagination.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "世界模型是强化学习（reinforcement-learning 课程）的「加速器」分支，Dreamer 的想象训练直接复用 actor-critic；视频世界模型与扩散/流匹配生成模型（generative-models-flow 课程、ai-diffusion）共享同一套生成技术；基础模型部分与预训练-微调范式（pretraining-finetuning）、大语言模型（ai-llm）一脉相承，缩放定律的完整推导见 scaling-emergence 课程。",
      markdownEn:
        "World models are the \"accelerator\" branch of reinforcement learning (see the reinforcement-learning course) — Dreamer's imagination training reuses actor-critic directly; video world models share their generation stack with diffusion and flow matching (the generative-models-flow course, ai-diffusion); the foundation-model half descends from pretraining–fine-tuning and large language models (ai-llm), with scaling laws derived in full in the scaling-emergence course.",
      relatedCourses: ["reinforcement-learning", "generative-models-flow"],
      relatedNodes: ["frontier-world-models", "frontier-foundation-models", "frontier-rl", "ai-llm", "ai-diffusion"],
    },
  ],
};
