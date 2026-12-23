import type { Course } from "@/lib/types";

export const peftMoeCourse: Course = {
  slug: "peft-moe",
  moduleId: "modern-ai",
  order: 504,
  title: "LoRA and Mixture of Experts",
  titleZh: "低秩适配与混合专家",
  tagline: "只调 0.1% 的参数，或只激活一部分专家",
  taglineEn: "Tune 0.1% of the weights, or light up only some experts",
  description:
    "两条用稀疏换效率的路线：LoRA 用低秩增量 $\\Delta W=BA$ 把微调参数量压到千分之几，配合 QLoRA、适配器合并与多租户服务成为 PEFT 事实标准；MoE 用 top-k 路由只激活部分专家，让总参数量与单 token 算力解耦（Mixtral、DeepSeek-V3），并面对负载均衡与路由坍塌的持续斗争。",
  descriptionEn:
    "Two routes that trade sparsity for efficiency: LoRA compresses fine-tuning to fractions of a percent of parameters with a low-rank increment $\\Delta W=BA$, and with QLoRA, adapter merging, and multi-tenant serving has become the de facto PEFT standard; MoE decouples total parameters from per-token compute by lighting up only top-k experts (Mixtral, DeepSeek-V3), at the price of an ongoing battle with load balancing and routing collapse.",
  difficulty: "advanced",
  estimatedMinutes: 40,
  nodeIds: ["ai-lora", "ai-moe"],
  prerequisites: ["pretraining-finetuning", "matrix-operations"],
  widgets: [],
  accent: "#cf3a6b",
  glyph: "⋔",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能算清全参数微调的显存账（权重/梯度/优化器状态），解释 LoRA 的参数量优势 $2rd$ vs $d^2$ 从何而来。",
        "理解低秩假设与内在秩（intrinsic rank）假说，会为任务选择 rank $r$、缩放系数 $\\alpha/r$ 与目标模块（q/v 还是全部线性层）。",
        "掌握 QLoRA 三件套（4bit NF4 量化、双重量化、分页优化器）与 LoRA 合并部署、多适配器热切换的服务模式，并能一句话说清 adapter/prompt/Prefix-tuning 的差异。",
        "能写出 MoE 的 top-k 门控 $g(x)=\\mathrm{softmax}(x\\cdot W_g)$ 与辅助负载均衡损失 $N\\sum_i f_i P_i$，解释专家并行中 all-to-all 通信的来源。",
        "理解稀疏激活如何让「总参数 ≠ 单 token 算力」（Mixtral 8x7B、DeepSeek-V3 671B/37B），并说出路由坍塌、共享专家、细粒度专家等工程对策。",
      ],
      itemsEn: [
        "Do the full fine-tuning memory ledger (weights/gradients/optimizer state) and explain where LoRA's parameter advantage $2rd$ vs $d^2$ comes from.",
        "Understand the low-rank hypothesis and intrinsic rank, and choose a rank $r$, scaling factor $\\alpha/r$, and target modules (q/v or every linear layer) for a task.",
        "Master the QLoRA triad (4-bit NF4, double quantization, paged optimizers) plus merged deployment and multi-adapter hot-swapping, and state in one sentence how adapter/prompt/Prefix-tuning differ.",
        "Write the MoE top-k gate $g(x)=\\mathrm{softmax}(x\\cdot W_g)$ and the auxiliary load-balancing loss $N\\sum_i f_i P_i$, and explain where all-to-all communication in expert parallelism comes from.",
        "Understand how sparse activation makes \"total parameters ≠ per-token compute\" (Mixtral 8x7B, DeepSeek-V3 671B/37B) and name the countermeasures: routing collapse, shared experts, fine-grained experts.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么要「少调参数」和「少算参数」？",
      markdown: `微调一个 70B 模型做参数更新，显存账单大约这样：bf16 权重 140 GB、bf16 梯度 140 GB、Adam 优化器状态（fp32 动量+方差+主权重）约 280+ GB，再加激活值——单卡 80 GB 根本无从下手，得几十张卡开 ZeRO 分片才跑得动。而大量实证表明，**任务适配真正需要的「变化量」远比权重大小小**：换个领域风格，可能只有参数空间里的一个低维流形方向在动。既然改变是低秩的，为什么要为全部 $d^2$ 个参数维护优化器状态？这就是 LoRA 在 2021 年提出的问题，如今它已是 HuggingFace 上超过一半微调任务的默认方法，也是企业同时维护几十个「模型 × 客户」适配器的事实标准。

另一个方向的浪费发生在**前向计算**里：稠密模型每生成一个 token 都要把全部参数搬过一遍 GPU——推理成本约等于「每 token 参数量 × 2 FLOPs」，参数越大越聪明也越慢。MoE 的想法是让每一层养 $N$ 个专家、但每个 token 只路由给其中 $k$ 个：总参数决定「知识容量」，激活参数决定「每 token 算力」，两者从此解耦。2023 年 Mixtral 8x7B 用 47B 总参数、13B 激活打赢同规模稠密模型，2024 年底 DeepSeek-V3 把细粒度专家与共享专家路由推到 671B 总参数 / 37B 激活、逼近前沿稠密模型，直接带动 2025 年各家开源模型全面 MoE 化。

两条路线共享同一个哲学：**大模型的冗余里藏着免费的效率**——更新是低秩的，于是微调只碰千分之几的参数；计算是稀疏可选的，于是算力只花在被路由到的角落。本课程把这两个「省钱手术」的数学与工程各自讲透。`,
      markdownEn: `Here is the memory bill for full fine-tuning a 70B model: bf16 weights 140 GB, bf16 gradients 140 GB, Adam's fp32 momentum/variance/master-weights north of 280 GB, activations on top — a single 80 GB card has no chance, and you shard across dozens of GPUs with ZeRO. Yet overwhelming evidence says **the "change" a task actually needs is far smaller than the weights themselves**: shifting domain style may move parameters only along a low-dimensional manifold. If the change is low-rank, why maintain optimizer state for all $d^2$ entries? That question was LoRA in 2021; today it is the default for over half of HuggingFace fine-tuning jobs and the de facto standard for enterprises maintaining dozens of "model × customer" adapters.

The other waste lives in the **forward pass**: a dense model hauls every parameter across the GPU per token — inference cost is roughly "active parameters × 2 FLOPs per token", so bigger means smarter and slower together. MoE lets each layer keep $N$ experts while routing every token to just $k$: total parameters set the knowledge capacity, active parameters set per-token compute, and the two decouple. Mixtral 8x7B beat same-size dense models in 2023 with 47B total / 13B active; DeepSeek-V3 pushed fine-grained plus shared-expert routing to 671B total / 37B active in late 2024, approaching frontier dense models and dragging the whole open-source field toward MoE in 2025.

Both routes share one philosophy: **the redundancy of large models hides free efficiency** — updates are low-rank, so fine-tuning touches fractions of a percent of parameters; computation is selectively sparse, so FLOPs flow only where routing points. This course gives each of these money-saving surgeries its own full mathematical and engineering treatment.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**LoRA：调音台推子，而不是重建录音棚。**

想象 70B 模型是一间录音棚，$W$ 是几千个旋钮的出厂标定。全参数微调等于把每个旋钮都松一遍——工程浩大还容易把出厂调校「拧花」（遗忘）。LoRA 观察到：做音乐改编时其实只需要动几路推子的组合。于是在冻结的 $W$ 旁边挂一个**瘦高的旁路** $\\Delta W = BA$（$B$ 是 $d\\times r$、$A$ 是 $r\\times d$，$r$ 常取 8–64）：先 $A$ 把输入投影到 $r$ 维「意图空间」，再 $B$ 抬回原宽。训练只有旁路这几十万到几百万个参数，优化器状态可以忽略；推理时把 $BA$ 乘进 $W$，零延迟。低秩不是玄学：微调前后权重差 $\\Delta W$ 的「有效秩」实测很低——模型学到的适配本来就挤在少数方向上，LoRA 只是不假装需要整个空间。

**MoE：三甲医院分诊台。**

稠密 FFN 像把所有病人都交给同一位全能医生；MoE 改成分诊台 + 专科诊室：门控网络看一眼 token 的隐状态，给每个专家打分，只叫 **top-k 名**专家会诊（如 k=2），其余专家这一轮完全不上工。总诊室数量（参数量）决定医院能看多少种病，每次叫到的医生数（激活参数）决定挂号费（FLOPs）。麻烦在于**分诊公平性**：若分诊台偏心，病人都涌向同一间诊室，其他诊室永远闲着的医生等于不存在——这就是路由坍塌；所以要加一条辅助损失：「哪个专家被叫得太多就罚哪个」，把流量摊平。DeepSeek 的进一步招法是让分诊台同时保留一间 24 小时值班的**全科诊室**（共享专家）保证下限，再把科室拆得很细（256 个细粒度小专家）让组合覆盖更多病种。

一个共同点：两者都赌「大模型的每个 token / 每个任务并不需要全部容量」——一个赌在**训练时**，一个赌在**推理时**。`,
      markdownEn: `**LoRA: move faders on the mixing desk; don't rebuild the studio.**

Picture a 70B model as a recording studio, $W$ its factory-calibrated thousands of knobs. Full fine-tuning loosens every knob — enormous work, and easy to smudge the factory calibration (forgetting). LoRA notices that covering a new song only needs a few fader combinations. So hang a **skinny side path** $\\Delta W = BA$ beside the frozen $W$ ($B$ is $d\\times r$, $A$ is $r\\times d$, $r$ typically 8–64): $A$ first projects the input into an $r$-dimensional "intent space", then $B$ lifts it back. Only the side path trains — hundreds of thousands to millions of parameters, optimizer state negligible; at inference, multiply $BA$ into $W$ for zero added latency. The low-rank bet is not mysticism: the measured effective rank of the weight delta $\\Delta W$ between fine-tuned and base models is genuinely small — the adaptation was always squeezed into a few directions; LoRA merely refuses to pretend it needs the whole space.

**MoE: the triage desk of a major hospital.**

A dense FFN hands every patient to one omniscient doctor; MoE swaps in a triage desk plus specialty clinics. The gate glances at the token's hidden state, scores each expert, and summons only the **top-k** (say k=2) for consultation while the others stay home that round. The number of clinics (parameters) sets how many diseases the hospital treats; the doctors summoned per visit (active parameters) set the bill (FLOPs). The catch is **triage fairness**: if the desk plays favorites, all patients crowd one clinic and the idle doctors might as well not exist — routing collapse. Hence an auxiliary loss that fines whichever expert gets called too often, flattening traffic. DeepSeek's refinement keeps a 24/7 general-practice clinic (a shared expert) guaranteeing a floor, then shards specialties very finely (256 small experts) so combinations cover more diseases.

One commonality: both wager that "each token / each task does not need the whole capacity" — one bets during **training**, the other during **inference**.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**低秩适配（LoRA）**：冻结 $W\\in\\mathbb{R}^{d\\times d}$，只训 $\\Delta W=\\frac{\\alpha}{r}BA$，$B\\in\\mathbb{R}^{d\\times r}$、$A\\in\\mathbb{R}^{r\\times d}$；$B$ 零初始化保证起步时 $\\Delta W=0$，参数量 $2rd \\ll d^2$（$d=4096, r=16$ 时约为全参数的 0.8%）。",
        "**内在维度假说（Aldo Agha / Li et al. 2018）**：模型适配到下游任务所需的有效参数维度远低于总参数——LoRA 的 $r=1$ 到 4 常已够用，这是低秩旁路成立的经验基础。",
        "**rank 与 alpha**：$r$ 控制容量，任务越接近预训练分布 $r$ 越小；缩放 $\\alpha/r$ 让换 rank 不必重调学习率；工程经验：先 q/v 投影，效果不足再加注 o/gate/up/down。",
        "**QLoRA**：基座 4bit NF4 量化冻结 + bf16 LoRA 旁路，配双重量化（对量化常数再量化）与分页优化器（Adam 状态换出到 CPU 防 OOM 尖峰），让 65B 模型在单张 48GB 卡上可训。",
        "**合并与多适配器服务**：推理前把 $\\frac{\\alpha}{r}BA$ 乘进 $W$，零额外延迟；不合并则用 S-LoRA/Multi-LoRA 在同一批请求里按请求热切换旁路，实现「一个基座 + 一百个租户」。",
        "**其他 PEFT 一句谈**：Adapter 在网络里插小瓶颈层（多串行延迟）、Prefix/Prompt tuning 只学拼在 K/V 或输入前的软 token（占上下文、易不稳），LoRA 因「零推理延迟 + 可合并」胜出。",
        "**MoE 与 top-k 路由**：FFN 复制成 $N$ 个专家，门控 $g(x)=\\mathrm{softmax}(W_g x)$ 取前 $k$ 个（典型 $k/N=2/8$、$2/64$、$8/256$），输出按路由权重加权和；每 token 只算 $k$ 个专家，激活参数 $\\ll$ 总参数。",
        "**负载均衡损失（Switch Transformer）**：$\\mathcal{L}_{\\text{bal}} = N\\sum_{i=1}^{N} f_i \\cdot P_i$，$f_i$ 是路由到专家 $i$ 的 token 占比（不可导、按直通估计参与），$P_i$ 是平均门控概率；当所有专家均分（$f_i=P_i=1/N$）时取最小，专治路由坍塌。",
        "**专家并行与 all-to-all**：专家分散在不同 GPU，每个 token 需把激活发往其专家所在卡、算完再收回，两次 all-to-all 通信是 MoE 训练带宽的主要开销，需与注意力层的集合通信重叠调度。",
        "**路由坍塌（routing collapse）**：早期随机路由使部分专家得不到梯度、永久掉队，正反馈下流量集中于少数专家；对策：辅助损失、专家 dropout、bias 式无偏路由（DeepSeek-V2/V3 用可调 token 偏置替代辅助 loss）、更平滑的门控（GShard 噪声）。",
        "**共享专家与细粒度专家**：留 1 个每 token 必过的共享专家保证通用能力下限；把专家切小切多（DeepSeekMoE 256 选 8）提高组合多样性、降低单专家冗余——2025 年开源 MoE（Kimi K2、Qwen3、GLM-4.5）几乎全部采用这套设计。",
        "**稀疏激活的算力账**：每 token FLOPs $\\approx 2\\times$ 激活参数，Mixtral 8x7B 总参 47B 但每 token 约 13B，推理显存装总参、算力付激活——MoE「以显存换算力」，与 LoRA「以旁路换优化器状态」互为镜像。",
      ],
      itemsEn: [
        "**LoRA (Low-Rank Adaptation)**: freeze $W\\in\\mathbb{R}^{d\\times d}$ and train only $\\Delta W=\\frac{\\alpha}{r}BA$ with $B\\in\\mathbb{R}^{d\\times r}$, $A\\in\\mathbb{R}^{r\\times d}$; zero-init on $B$ guarantees $\\Delta W=0$ at start, and the parameter count $2rd \\ll d^2$ (about 0.8% of full parameters at $d=4096, r=16$).",
        "**Intrinsic-dimension hypothesis (Aldo Aha? no — Li et al. 2018)**: adapting a model to a downstream task needs far fewer effective dimensions than total parameters — LoRA often works with $r$ as low as 1–4, the empirical foundation of the low-rank side path.",
        "**Rank and alpha**: $r$ sets capacity — the closer the task to the pretraining distribution, the smaller it can be; the scaling $\\alpha/r$ lets you change rank without retuning the learning rate; engineering rule of thumb: start with q/v projections, add o/gate/up/down if short of quality.",
        "**QLoRA**: a frozen 4-bit NF4 backbone plus a bf16 LoRA side path, with double quantization (quantizing the quantization constants) and paged optimizers (swapping Adam state to CPU against OOM spikes), making a 65B model trainable on a single 48 GB GPU.",
        "**Merging and multi-adapter serving**: fold $\\frac{\\alpha}{r}BA$ into $W$ before inference for zero added latency; or keep adapters unmerged and let S-LoRA/Multi-LoRA hot-swap side paths per request — one base serving a hundred tenants.",
        "**Other PEFT in one line each**: Adapters insert tiny bottleneck layers in-series (added latency); Prefix/Prompt tuning learn soft tokens prepended to K/V or the input (they eat context and train unstably); LoRA wins on \"zero inference latency + mergeable\".",
        "**MoE and top-k routing**: replicate the FFN into $N$ experts, score them with a gate $g(x)=\\mathrm{softmax}(W_g x)$, keep the top $k$ (typical $k/N$ of 2/8, 2/64, 8/256), and sum expert outputs weighted by gate values; each token pays for $k$ experts, so active parameters $\\ll$ total.",
        "**Load-balancing loss (Switch Transformer)**: $\\mathcal{L}_{\\text{bal}} = N\\sum_{i=1}^{N} f_i \\cdot P_i$, where $f_i$ is the fraction of tokens routed to expert $i$ (non-differentiable, passed via straight-through) and $P_i$ the mean gate probability; minimized exactly when traffic is uniform ($f_i=P_i=1/N$) — the cure for routing collapse.",
        "**Expert parallelism and all-to-all**: experts live on different GPUs, so every token's activation is shipped to its expert's card and collected back — two all-to-all collectives per MoE layer dominate bandwidth, and must be overlapped with attention's own collectives.",
        "**Routing collapse**: early random routing starves some experts of gradient, they never recover, and traffic concentrates in a positive-feedback loop; countermeasures: the auxiliary loss, expert dropout, bias-based unbiased routing (DeepSeek-V2/V3 replace the aux loss with adjustable token biases), and smoother gating (GShard noise).",
        "**Shared and fine-grained experts**: keep one always-on shared expert to guarantee a floor of general capability; shard experts smaller and more numerous (DeepSeekMoE: pick 8 of 256) for combinatorial diversity with less per-expert redundancy — the design essentially all 2025 open MoEs ship (Kimi K2, Qwen3, GLM-4.5).",
        "**The sparse-activation FLOPs ledger**: per-token FLOPs $\\approx 2\\times$ active parameters; Mixtral 8x7B holds 47B total but ~13B active per token — memory pays for total, compute pays for active. MoE trades memory for compute just as LoRA trades side paths for optimizer state: mirror-image economies.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. LoRA 的参数账与缩放

对权重 $W\\in\\mathbb{R}^{d\\times d}$（方阵简化），前向变为

$$h = Wx + \\Delta W x = Wx + \\frac{\\alpha}{r}BAx,\\qquad B\\in\\mathbb{R}^{d\\times r},\\ A\\in\\mathbb{R}^{r\\times d}$$

训练参数量 $2rd$ 对比全量 $d^2$，比值 $\\frac{2r}{d}$：$d=4096$、$r=16$ 时仅 0.8%，优化器状态同比例消失。系数 $\\frac{\\alpha}{r}$（$\\alpha$ 固定）使换 $r$ 时旁路的输出尺度近似不变，学习率无需重调。初始化取 $B=0$（或 $A$ 高斯、$B$ 零），保证训练起点 $\\Delta W=0$、与基座完全一致。

### 2. 为什么低秩够用：内在秩假说

LoRA 的原生论证借用 intrinsic dimension 结果：预训练模型适配新任务时，有效改变被限制在远小于 $d$ 的子空间。经验上 $\\Delta W$ 的谱衰减极快——前几个奇异值吃掉绝大部分能量，取 rank 4–64 已覆盖 99%+ 的有效改变量。反例提醒：预训练本身是全秩的（用 LoRA 做预训练需要大 $r$），且当微调任务与预训练分布相距极远（如新语言），低秩容量可能不足——这时需要加大 $r$ 或回到全参数。

### 3. MoE 门控与 top-k

token 隐状态 $x\\in\\mathbb{R}^{d}$，门控打分后取前 $k$ 大并重新归一：

$$g(x)=\\mathrm{softmax}(W_g x),\\qquad \\mathcal{T}=\\mathrm{top\\text{-}}k\\ g(x),\\qquad y=\\sum_{i\\in\\mathcal{T}} g_i(x)\\,E_i(x)$$

$k$ 个专家外的 $E_j$ 完全跳过——被跳过不等于没学到，而是本 token 不支付其 FLOPs。路由决策离散不可导，梯度只经由保留专家的 $g_i(x)$ 回传（top-k 截断处不传）。

### 4. 辅助负载均衡损失

设一个 batch 内路由到专家 $i$ 的 token 比例为 $f_i=\\frac{1}{T}\\sum_x \\mathbb{1}[x\\in\\mathcal{T}_i]$（离散、对参数不可导），平均门控概率 $P_i=\\frac{1}{T}\\sum_x g_i(x)$。Switch Transformer 的负载均衡项：

$$\\mathcal{L}_{\\text{bal}} = N\\sum_{i=1}^{N} f_i \\cdot P_i$$

由 $\\sum_i f_i=\\sum_i P_i=1$，当且仅当所有专家均摊（$f_i=P_i=1/N$）时取最小值 1：想让某个 $f_i$ 偏大，必须付出 $P_i$ 增长的代价，梯度借此把门控推离「赢家通吃」。DeepSeek-V2/V3 用另一条路：给门控 logits 加可调偏置 $b_i$（过载专家加分被多选、偏置随流量自调整），实现无辅助损失的均衡，避免均衡项干扰主任务。

### 5. 稀疏激活的算力账

每 token 前向 FLOPs 近似 $2\\times$（激活参数）。以 Mixtral 8x7B 为例：总参约 47B，但注意力 + 每层 2/8 专家激活，每 token 仅约 13B——训练与推理算力按 13B 计，显存/带宽却按 47B 计。DeepSeek-V3 更极端：671B 总参 / 37B 激活（外加 1 个共享专家）。于是 MoE 的部署经济学是「**买显存送算力**」：同等延迟下容量翻数倍，代价是专家权重必须常驻（缓存命中率与 all-to-all 带宽成为新瓶颈）。`,
      markdownEn: `### 1. LoRA's parameter ledger and scaling

For a weight $W\\in\\mathbb{R}^{d\\times d}$ (square for simplicity), the forward pass becomes

$$h = Wx + \\Delta W x = Wx + \\frac{\\alpha}{r}BAx,\\qquad B\\in\\mathbb{R}^{d\\times r},\\ A\\in\\mathbb{R}^{r\\times d}$$

Trainable parameters $2rd$ against full $d^2$ — the ratio $\\frac{2r}{d}$: a mere 0.8% at $d=4096$, $r=16$, and optimizer state vanishes in the same proportion. The factor $\\frac{\\alpha}{r}$ (with fixed $\\alpha$) keeps the side path's output scale roughly constant when changing $r$, so the learning rate needs no retuning. Initializing $B=0$ (with $A$ Gaussian) guarantees $\\Delta W=0$ at step zero — an exact copy of the base model.

### 2. Why low rank suffices: intrinsic rank

LoRA's native argument borrows the intrinsic-dimension result: adapting a pretrained model to a new task confines the effective change to a subspace far smaller than $d$. Empirically the spectrum of $\\Delta W$ decays fast — the top few singular values carry most of the energy, and rank 4–64 already covers 99%+ of the effective change. Two cautions: pretraining itself is full-rank (LoRA-pretraining needs big $r$), and when the target task sits very far from the pretraining distribution (say, a new language), low-rank capacity can run short — raise $r$ or return to full fine-tuning.

### 3. MoE gating and top-k

With hidden state $x\\in\\mathbb{R}^{d}$, score all experts, keep the top $k$, renormalize:

$$g(x)=\\mathrm{softmax}(W_g x),\\qquad \\mathcal{T}=\\mathrm{top\\text{-}}k\\ g(x),\\qquad y=\\sum_{i\\in\\mathcal{T}} g_i(x)\\,E_i(x)$$

Every $E_j$ outside the top-k is skipped entirely — skipped is not unlearned; this token simply doesn't pay its FLOPs. The routing decision is discrete and non-differentiable; gradients flow only through the kept experts' $g_i(x)$ (nothing passes the top-k cutoff).

### 4. The auxiliary load-balancing loss

Let $f_i=\\frac{1}{T}\\sum_x \\mathbb{1}[x\\in\\mathcal{T}_i]$ be the fraction of a batch routed to expert $i$ (discrete, no gradient), and $P_i=\\frac{1}{T}\\sum_x g_i(x)$ the mean gate probability. The Switch Transformer balancing term:

$$\\mathcal{L}_{\\text{bal}} = N\\sum_{i=1}^{N} f_i \\cdot P_i$$

Given $\\sum_i f_i=\\sum_i P_i=1$, the minimum 1 is attained exactly at uniform load ($f_i=P_i=1/N$): inflating any $f_i$ forces $P_i$ to rise, and the gradient uses this channel to pull gating away from winner-take-all. DeepSeek-V2/V3 take the other road: an adjustable bias $b_i$ on the gate logits (overloaded experts get penalized and shed tokens, the bias self-adjusting with traffic) achieves balance without an auxiliary term competing with the main loss.

### 5. The sparse-activation compute ledger

Per-token forward FLOPs $\\approx 2\\times$ active parameters. Mixtral 8x7B: about 47B total, but attention plus 2-of-8 experts per layer leaves roughly 13B active per token — training and inference FLOPs bill at 13B while memory and bandwidth bill at 47B. DeepSeek-V3 goes further: 671B total / 37B active (plus one shared expert). The deployment economics of MoE are "**buy VRAM, get compute free**": several times the capacity at equal latency, with expert weights pinned in memory as the cost (cache hit rates and all-to-all bandwidth become the new bottlenecks).`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `图解分上下两组，共享一个 $d=8$、$r=2$ 的放大玩具便于看清形状。

上组是 **LoRA 的旁路**：左侧 $W$ 是一个 $8\\times 8$ 的实心蓝方块（冻结，带锁图标），右侧并排一个 $8\\times 2$ 的高瘦绿矩阵 $B$ 与一个 $2\\times 8$ 的扁橙矩阵 $A$，中间写着 $h=Wx+\\frac{\\alpha}{r}BAx$。动画依次点亮：输入向量先进 $A$ 被压成 2 维（橙条缩短）、再经 $B$ 抬回 8 维（绿条伸长）加到 $Wx$ 上。旁边一条柱状图对比「全参数 64 个格子全亮」与「LoRA 只亮 $2\\times8\\times2=32$ 中的旁路格子」，数字标注参数量之比 $\\frac{2rd}{d^2}=\\frac{2r}{d}$。

下组是 **MoE 的分诊**：顶部一条 token 序列，每个 token 落到底部一个门控条，softmax 打分后只有 top-2 的专家格子亮成暖色、其余灰掉；三条专家柱记录整批 token 的到达计数，未加均衡损失时柱子「一家独大」（标注 routing collapse），打开辅助损失开关后柱子被逐步压平至等高。底部一张「总参数 vs 激活参数」双柱：Mixtral 47B 总 / 13B 激活、DeepSeek-V3 671B 总 / 37B 激活，直观显示「显存付总量、算力付激活」。`,
      markdownEn: `Two panels share one enlarged toy with $d=8$ and $r=2$ so the shapes stay legible.

The top panel is the **LoRA side path**: on the left, $W$ is a solid blue $8\\times 8$ block (frozen, padlock icon); beside it a tall green $8\\times 2$ matrix $B$ and a flat orange $2\\times 8$ matrix $A$, with $h=Wx+\\frac{\\alpha}{r}BAx$ in the middle. The animation lights up step by step: the input first enters $A$ and shrinks to 2 dimensions (orange bar contracts), then $B$ lifts it back to 8 (green bar extends) and adds onto $Wx$. A side bar chart contrasts "all 64 cells lit under full fine-tuning" with "only the $2\\times8\\times2=32$ side-path cells lit", labeled with the parameter ratio $\\frac{2rd}{d^2}=\\frac{2r}{d}$.

The bottom panel is **MoE triage**: a token sequence across the top, each token dropping onto a gate bar that softmax-scores the experts, lighting only the top-2 expert cells warm and graying the rest; three expert columns tally batch arrivals, and without the balancing loss one column towers "winner-take-all" (labeled routing collapse) until the auxiliary-loss switch levels them to equal height. Along the base, a "total vs active parameters" pair of bars — Mixtral 47B total / 13B active, DeepSeek-V3 671B total / 37B active — makes "memory pays total, compute pays active" undeniable.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import torch
import torch.nn as nn
import torch.nn.functional as F

# ---------- 1) LoRA 线性层：冻结 W，只训 B@A ----------
class LoRALinear(nn.Module):
    def __init__(self, in_d, out_d, r=8, alpha=16):
        super().__init__()
        self.base = nn.Linear(in_d, out_d)
        for p in self.base.parameters():
            p.requires_grad = False          # 主干冻结
        self.scale = alpha / r               # alpha/r 缩放，换 r 不重调 lr
        self.A = nn.Linear(in_d, r, bias=False)   # r x in_d
        self.B = nn.Linear(r, out_d, bias=False)  # out_d x r
        nn.init.zeros_(self.B.weight)        # B 零初始化：起步 ΔW = 0

    def forward(self, x):
        return self.base(x) + self.scale * self.B(self.A(x))

    @torch.no_grad()
    def merge(self):                          # 部署：ΔW 乘回 W，零额外延迟
        self.base.weight.add_(
            self.scale * (self.B.weight @ self.A.weight))
        return self.base

lora = LoRALinear(4096, 4096, r=16, alpha=32)
trainable = sum(p.numel() for p in lora.parameters() if p.requires_grad)
print(f"可训练参数 {trainable:,} / 4096^2 = {trainable/4096**2:.2%}")
# 可训练参数 262,144 / 4096^2 = 1.56%（单层的 LoRA；整网占比更低）

# ---------- 2) MoE top-k 门控路由（约 20 行）----------
class TopKMoE(nn.Module):
    def __init__(self, d, n_experts=8, k=2):
        super().__init__()
        self.k = k
        self.gate = nn.Linear(d, n_experts, bias=False)
        self.experts = nn.ModuleList([
            nn.Sequential(nn.Linear(d, 4 * d), nn.SiLU(),
                          nn.Linear(4 * d, d))
            for _ in range(n_experts)])

    def forward(self, x):                     # x: [T, d]
        probs = F.softmax(self.gate(x), dim=-1)      # [T, N]
        w_sel, idx_sel = probs.topk(self.k, dim=-1)  # top-k
        w_sel = w_sel / w_sel.sum(-1, keepdim=True)  # 重归一
        out = torch.zeros_like(x)
        for rank in range(self.k):            # 按槽位收集同专家 token
            for e in range(probs.shape[-1]):
                m = idx_sel[:, rank] == e     # 本专家在槽 rank 的 token
                if m.any():
                    out[m] += (w_sel[m, rank, None]
                               * self.experts[e](x[m]))
        # 辅助负载均衡: N * Σ f_i·P_i（Switch Transformer）
        f = torch.zeros_like(probs[0])
        for rank in range(self.k):
            f.scatter_add_(0, idx_sel[:, rank],
                           torch.ones_like(w_sel[:, 0]))
        f = f / (x.shape[0] * self.k)
        aux = probs.shape[-1] * (f * probs.mean(0)).sum()
        return out, aux

tokens = torch.randn(64, 32)
moe = TopKMoE(d=32, n_experts=8, k=2)
y, aux = moe(tokens)
print("输出", tuple(y.shape), "均衡损失", round(aux.item(), 3))
\`\`\`

> 生产环境用 \`peft.LoraConfig(r=16, lora_alpha=32, target_modules="all-linear")\` + \`trl.SFTTrainer(peft_config=...)\` 一行挂上 LoRA，QLoRA 再配 \`BitsAndBytesConfig(load_in_4bit=True, quantization_type=nf4)\`；MoE 侧 \`transformers.MixtralMoE\`、DeepSeek 的 DeepEP + 专家并行才是完整形态——上面手写的价值在于看清「旁路加法」与「top-k 稀疏 + 均衡损失」这两个核心机制。`,
      markdownEn: `\`\`\`python
import torch
import torch.nn as nn
import torch.nn.functional as F

# ---------- 1) LoRA linear layer: freeze W, train only B@A ----------
class LoRALinear(nn.Module):
    def __init__(self, in_d, out_d, r=8, alpha=16):
        super().__init__()
        self.base = nn.Linear(in_d, out_d)
        for p in self.base.parameters():
            p.requires_grad = False          # freeze the backbone
        self.scale = alpha / r               # alpha/r scaling: change r, keep lr
        self.A = nn.Linear(in_d, r, bias=False)   # r x in_d
        self.B = nn.Linear(r, out_d, bias=False)  # out_d x r
        nn.init.zeros_(self.B.weight)        # zero-init B: dW = 0 at start

    def forward(self, x):
        return self.base(x) + self.scale * self.B(self.A(x))

    @torch.no_grad()
    def merge(self):                          # deploy: fold dW into W, zero latency
        self.base.weight.add_(
            self.scale * (self.B.weight @ self.A.weight))
        return self.base

lora = LoRALinear(4096, 4096, r=16, alpha=32)
trainable = sum(p.numel() for p in lora.parameters() if p.requires_grad)
print(f"trainable {trainable:,} / 4096^2 = {trainable/4096**2:.2%}")
# trainable 262,144 / 4096^2 = 1.56% (one layer; whole-network share is lower)

# ---------- 2) MoE top-k gating (about 20 lines) ----------
class TopKMoE(nn.Module):
    def __init__(self, d, n_experts=8, k=2):
        super().__init__()
        self.k = k
        self.gate = nn.Linear(d, n_experts, bias=False)
        self.experts = nn.ModuleList([
            nn.Sequential(nn.Linear(d, 4 * d), nn.SiLU(),
                          nn.Linear(4 * d, d))
            for _ in range(n_experts)])

    def forward(self, x):                     # x: [T, d]
        probs = F.softmax(self.gate(x), dim=-1)      # [T, N]
        w_sel, idx_sel = probs.topk(self.k, dim=-1)  # top-k
        w_sel = w_sel / w_sel.sum(-1, keepdim=True)  # renormalize
        out = torch.zeros_like(x)
        for rank in range(self.k):            # gather same-expert tokens per slot
            for e in range(probs.shape[-1]):
                m = idx_sel[:, rank] == e     # tokens holding expert e in slot rank
                if m.any():
                    out[m] += (w_sel[m, rank, None]
                               * self.experts[e](x[m]))
        # auxiliary load balancing: N * Σ f_i·P_i (Switch Transformer)
        f = torch.zeros_like(probs[0])
        for rank in range(self.k):
            f.scatter_add_(0, idx_sel[:, rank],
                           torch.ones_like(w_sel[:, 0]))
        f = f / (x.shape[0] * self.k)
        aux = probs.shape[-1] * (f * probs.mean(0)).sum()
        return out, aux

tokens = torch.randn(64, 32)
moe = TopKMoE(d=32, n_experts=8, k=2)
y, aux = moe(tokens)
print("output", tuple(y.shape), "balance loss", round(aux.item(), 3))
\`\`\`

> In production, \`peft.LoraConfig(r=16, lora_alpha=32, target_modules="all-linear")\` plus \`trl.SFTTrainer(peft_config=...)\` attaches LoRA in one line, and QLoRA adds \`BitsAndBytesConfig(load_in_4bit=True, quantization_type=nf4)\`; on the MoE side, \`transformers.MixtralMoE\` and DeepSeek's DeepEP + expert parallelism are the full form — the hand-written versions exist to expose the two core mechanisms: the side-path addition and top-k sparsity with a balancing loss.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **企业多租户微调**：一个开源基座 + 每客户一个 LoRA 适配器（几十 MB），S-LoRA/vLLM 在同一个批次里热切换旁路，服务一百个租户只需一份基座权重；QLoRA 让 34B–65B 模型在单卡 48G 上完成训练，「一人一卡微调大模型」成为常态。
- **开源旗舰的 MoE 化**：Mixtral 8x7B 之后，DeepSeek-V2/V3、Qwen3（同期发布稠密与 MoE 双线）、Kimi K2、GLM-4.5 全面转向细粒度 MoE；选开源模型时「总参数 / 激活参数」两个数字缺一不可——前者决定显存与知识容量，后者决定延迟与吞吐。
- **适配器合并与模型编辑**：Task Arithmetic 证明不同任务的 LoRA 可以线性相加（「数学 + 代码」= 两个旁路相加）；LoraHub、模型手术（model surgery）用合并做能力组装与遗忘；DARE/TIES 先稀疏化再合并以减少冲突。
- **推理侧 MoE 的现实**：DeepSeek-R1 以 MoE 形态发布，37B 激活让 671B 模型在合理成本下服务；代价是专家权重必须常驻 HBM/内存，消费级显卡反而偏爱同级稠密小模型（llama.cpp 的 MoE offload 是绕法）——「MoE 省算力不省显存」是选型第一提醒。
- **常见坑**：LoRA 目标模块太窄（只挂 q/v）可能学不动新知识，可全线性层 + 适度提高 $r$；合并后无法再切回基座，务必保留旁路权重；MoE 微调时路由分布随任务漂移，DPO/RL 阶段若关掉均衡损失易出现专家死亡；对 MoE 做 LoRA 需要给每个专家分别挂旁路，参数量优势比稠密模型打折扣。`,
      markdownEn: `- **Multi-tenant enterprise fine-tuning**: one open base plus one LoRA adapter per customer (tens of MB); S-LoRA/vLLM hot-swap side paths within a single batch, serving a hundred tenants from one copy of the base weights; QLoRA puts 34B–65B training on a single 48 GB card, making "one person, one GPU, one big model" routine.
- **The MoE-ification of open flagships**: after Mixtral 8x7B, DeepSeek-V2/V3, Qwen3 (shipping dense and MoE siblings together), Kimi K2, and GLM-4.5 went all-in on fine-grained MoE; when choosing an open model you need both numbers — "total / active parameters": the first sets VRAM and knowledge capacity, the second sets latency and throughput.
- **Adapter merging and model editing**: Task Arithmetic showed LoRA deltas add linearly ("math + code" = sum of two side paths); LoraHub and model surgery assemble or excise abilities via merging; DARE/TIES sparsify before merging to reduce interference.
- **The reality of inference-side MoE**: DeepSeek-R1 ships as an MoE, and 37B active lets a 671B model serve at sane cost; the catch is that expert weights must stay resident in HBM/RAM, so consumer GPUs actually prefer same-tier dense small models (llama.cpp's MoE offload is the workaround) — "MoE saves compute, not memory" is the first selection warning.
- **Classic traps**: LoRA targets too narrow (q/v only) may fail to absorb genuinely new knowledge — go all-linear with a moderate $r$ bump; merging is irreversible, so archive adapter weights; when fine-tuning MoEs, routing distributions drift with the task, and switching off the balancing loss during DPO/RL can silently kill experts; LoRA on an MoE needs per-expert side paths, discounting the parameter advantage relative to dense models.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "pm-q1",
          question: "对一个 d×d 的方阵权重，LoRA 用 rank=r 的旁路 ΔW=BA 替代全量更新，可训练参数量与全量的比值是？",
          options: [
            "r/d",
            "2r/d",
            "r²/d²",
            "d/2r",
          ],
          correctIndex: 1,
          explanation:
            "B 有 d·r 个参数、A 有 r·d 个，合计 2rd，对比全量 d² 得 2r/d。例如 d=4096、r=16 时约 0.8%，优化器状态也随之缩小——这是 LoRA 省显存的根源。",
        },
        {
          id: "pm-q2",
          question: "MoE 中辅助负载均衡损失 N·Σ fᵢPᵢ 的设计意图是？",
          options: [
            "让每个专家的参数量保持相同",
            "惩罚流量过度集中：只有所有专家的分流比例与平均门控概率都均匀（各为 1/N）时该项最小，从而防止路由坍塌",
            "让门控输出尽量接近 one-hot",
            "直接最大化每个专家的利用率方差",
          ],
          correctIndex: 1,
          explanation:
            "fᵢ（被路由占比）与 Pᵢ（平均门控概率）各自求和为 1，乘积和在所有专家均摊时取最小。若某专家被过度选择，梯度通过 Pᵢ 把它压回去；否则少数专家赢家通吃、其余专家得不到梯度而死亡。",
        },
        {
          id: "pm-q3",
          question: "Mixtral 8x7B 总参数约 47B、每 token 激活约 13B。关于它的部署，正确的说法是？",
          options: [
            "显存和算力都按 13B 计，等于白赚 34B 参数",
            "算力按激活参数计（每 token 约 2×13B FLOPs），但显存/带宽必须装下 47B 总参数——MoE 省算力不省显存",
            "算力按 47B 计，因此比同级稠密模型更慢",
            "未被路由的专家在推理时会被动态卸载再加载，因此显存只需 13B",
          ],
          correctIndex: 1,
          explanation:
            "top-k 稀疏只减少 FLOPs：每个 token 只付激活专家的算力；但任意 token 都可能被路由到任意专家，全部专家权重需常驻（或高代价 offload）。因此 MoE 用显存与带宽换算力，端侧部署常反选稠密小模型。",
        },
      ],
      quizEn: [
        {
          id: "pm-q1",
          question: "For a d×d square weight matrix, LoRA replaces the full update with a rank-r side path ΔW=BA. What is the ratio of trainable parameters to full fine-tuning?",
          options: [
            "r/d",
            "2r/d",
            "r²/d²",
            "d/2r",
          ],
          correctIndex: 1,
          explanation:
            "B holds d·r parameters and A holds r·d, totalling 2rd against d² for full updates — the ratio 2r/d. At d=4096 and r=16 that is roughly 0.8%, and optimizer state shrinks by the same factor: the root of LoRA's memory savings.",
        },
        {
          id: "pm-q2",
          question: "What is the design intent of the MoE auxiliary load-balancing loss N·Σ fᵢPᵢ?",
          options: [
            "Keep every expert the same parameter count",
            "Penalize over-concentrated traffic: the term is minimized only when routing fractions and mean gate probabilities are uniform (each 1/N), preventing routing collapse",
            "Push the gate output toward one-hot",
            "Maximize the variance of expert utilization",
          ],
          correctIndex: 1,
          explanation:
            "fᵢ (routed fraction) and Pᵢ (mean gate probability) each sum to 1, so their product-sum is smallest under perfectly even load. If an expert is over-selected, gradients push Pᵢ back down; otherwise a few experts win everything while the rest starve of gradient and die.",
        },
        {
          id: "pm-q3",
          question: "Mixtral 8x7B has about 47B total parameters and ~13B active per token. Which statement about deploying it is correct?",
          options: [
            "Both memory and compute bill at 13B — 34B parameters for free",
            "Compute bills at the active parameters (~2×13B FLOPs per token), but memory/bandwidth must hold all 47B — MoE saves compute, not VRAM",
            "Compute bills at 47B, making it slower than a same-size dense model",
            "Unrouted experts are dynamically paged out and back in, so memory only needs 13B",
          ],
          correctIndex: 1,
          explanation:
            "Top-k sparsity cuts only FLOPs: each token pays for its active experts. But any token may route to any expert, so all expert weights must stay resident (or pay heavy offload). MoE trades VRAM and bandwidth for compute — which is why edge deployments often prefer dense small models.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "LoRA：冻结 $W$，只训 $\\Delta W=\\frac{\\alpha}{r}BA$，参数量比 $2rd/d^2=2r/d$（$d$=4096、$r$=16 约 0.8%）；$B$ 零初始化起步无损，$\\alpha/r$ 解耦 rank 与学习率，合并后零推理延迟。",
        "低秩的底气是内在秩假说：适配的改变谱衰减极快，$r$=4–64 常已足够；任务离预训练分布远或要注入新知识时加大 $r$、扩目标模块，甚至回到全参数。",
        "QLoRA = 4bit NF4 冻结基座 + bf16 旁路 + 双重量化 + 分页优化器，单卡训 65B；合并部署零延迟，S-LoRA 多租户热切换是服务主流形态；adapter/prompt/Prefix 各有所短，LoRA 胜出在「零延迟 + 可合并」。",
        "MoE：$g(x)=\\mathrm{softmax}(W_gx)$ 选 top-k，输出按门控加权；算力付激活参数、显存付总参数（Mixtral 47B/13B、DeepSeek-V3 671B/37B），部署经济学是「买显存送算力」。",
        "路由必须防坍塌：$\\mathcal{L}_{\\text{bal}}=N\\sum_i f_iP_i$ 在均摊时最小，或用 DeepSeek 式 token 偏置做无辅助均衡；共享专家保下限、细粒度专家提组合多样性、专家并行的代价是 all-to-all 带宽。",
      ],
      itemsEn: [
        "LoRA: freeze $W$, train only $\\Delta W=\\frac{\\alpha}{r}BA$ — a parameter ratio of $2rd/d^2=2r/d$ (about 0.8% at $d$=4096, $r$=16); zero-init on $B$ starts lossless, $\\alpha/r$ decouples rank from learning rate, and merging leaves zero inference latency.",
        "The low-rank bet rests on the intrinsic-rank hypothesis: adaptation deltas have fast spectral decay, so $r$=4–64 usually suffices; for far-from-distribution tasks or genuine knowledge injection, raise $r$, widen target modules, or return to full fine-tuning.",
        "QLoRA = 4-bit NF4 frozen backbone + bf16 side path + double quantization + paged optimizers, training 65B on one GPU; merged deployment costs nothing per token, and S-LoRA multi-tenant hot-swapping is the mainstream serving pattern; adapters/prompt/prefix each fall short where LoRA wins: zero latency plus mergeability.",
        "MoE: $g(x)=\\mathrm{softmax}(W_gx)$ picks the top-k and outputs gate-weighted sums; compute bills active parameters while memory bills total (Mixtral 47B/13B, DeepSeek-V3 671B/37B) — deployment economics summarized as \"buy VRAM, get compute free\".",
        "Routing must be defended from collapse: $\\mathcal{L}_{\\text{bal}}=N\\sum_i f_iP_i$ is minimized exactly at uniform load, or use DeepSeek-style token biases for loss-free balancing; shared experts hold the floor, fine-grained experts boost combinatorial diversity, and expert parallelism bills the all-to-all bandwidth.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "LoRA 直接回应「预训练与微调」留下的显存账单：全参数微调的优化器状态与遗忘问题由低秩旁路缓解，其矩阵乘法与低秩分解的数学来自矩阵运算课程。MoE 则是 Transformer 前馈块的路由化改造，与注意力一起决定每 token 的算力账；MoE 的对齐（DPO/GRPO 下的路由漂移）在「指令微调与人类对齐」中有讨论。",
      markdownEn:
        "LoRA answers the memory bill left by Pretraining and Fine-tuning: the optimizer state and forgetting of full fine-tuning shrink under a low-rank side path, and the matrix-product and low-rank-factorization mathematics come from the matrix-operations course. MoE is a routing retrofit of the Transformer feed-forward block that, together with attention, sets the per-token compute ledger; aligning MoEs (routing drift under DPO/GRPO) is discussed in Instruction Tuning, RLHF and DPO.",
      relatedCourses: ["pretraining-finetuning", "alignment-rlhf", "matrix-operations", "transformer"],
      relatedNodes: ["ai-lora", "ai-moe", "ai-finetuning", "arch-transformer", "math-linear-algebra"],
    },
  ],
};
