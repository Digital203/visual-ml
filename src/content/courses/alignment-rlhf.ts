import type { Course } from "@/lib/types";

export const alignmentRlhfCourse: Course = {
  slug: "alignment-rlhf",
  moduleId: "modern-ai",
  order: 503,
  title: "Instruction Tuning, RLHF and DPO",
  titleZh: "指令微调与人类对齐",
  tagline: "让模型不只会说，而是说到你心里",
  taglineEn: "From fluent to genuinely helpful and aligned",
  description:
    "理解从「会接龙」到「会帮忙」的对齐之路：指令微调如何激活指令跟随能力，InstructGPT 的 SFT→奖励模型→PPO 三步流水线，KL 约束下的强化学习目标与 reward hacking，DPO 如何把奖励模型代数成分类损失，以及 IPO/KTO/ORPO/GRPO、Constitutional AI、对齐税与安全拒绝。",
  descriptionEn:
    "Understand the road from \"can continue text\" to \"can actually help\": how instruction tuning unlocks instruction following, InstructGPT's three-stage SFT → reward model → PPO pipeline, the KL-constrained reinforcement-learning objective and reward hacking, how DPO algebraically turns the reward model into a classification loss, plus the IPO/KTO/ORPO/GRPO family, Constitutional AI, the alignment tax, and safety refusals.",
  difficulty: "advanced",
  estimatedMinutes: 45,
  nodeIds: ["ai-instruction-tuning", "ai-rlhf"],
  prerequisites: ["pretraining-finetuning"],
  widgets: [],
  accent: "#cf3a6b",
  glyph: "◎",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能区分「预训练学知识」与「指令微调学行为」，说明为什么基座模型有知识却不会听话，以及指令多样性为何比单任务数据量更关键。",
        "能完整复述 InstructGPT 三步流水线（SFT → 奖励模型 → PPO），写出 PPO 截断目标与带 KL 惩罚的对齐目标 $\\max \\mathbb{E}[r] - \\beta D_{KL}(\\pi_\\theta\\|\\pi_{ref})$。",
        "理解 KL 约束与 $\\beta$ 的作用：它如何防「奖励欺骗」与风格坍缩，以及 reward hacking、采样昂贵、四模型同驻训练不稳定等 RLHF 痛点。",
        "能从 KL 约束最优策略的闭式解 $\\pi^*\\propto\\pi_{ref}\\exp(r/\\beta)$ 推出 DPO loss，并说出 IPO/KTO/ORPO/SimPO/GRPO 各自修补的问题。",
        "了解 Constitutional AI/RLAIF 用 AI 反馈替代部分人标、对齐税的来源与代价，以及安全训练中「拒绝」行为的两面性。",
      ],
      itemsEn: [
        "Distinguish \"pretraining learns knowledge\" from \"instruction tuning learns behavior\", explain why a base model knows things but won't obey, and why instruction diversity beats single-task volume.",
        "Fully recount the InstructGPT pipeline (SFT → reward model → PPO) and write both the PPO clipped objective and the KL-penalized alignment objective $\\max \\mathbb{E}[r] - \\beta D_{KL}(\\pi_\\theta\\|\\pi_{ref})$.",
        "Understand the KL constraint and the role of $\\beta$: how they guard against reward hacking and style collapse, alongside RLHF's pain points — expensive sampling, instability, and four co-resident models.",
        "Derive the DPO loss from the closed-form KL-constrained optimum $\\pi^*\\propto\\pi_{ref}\\exp(r/\\beta)$, and state what each of IPO/KTO/ORPO/SimPO/GRPO repairs.",
        "Know how Constitutional AI/RLAIF substitutes AI feedback for part of the human labels, where the alignment tax comes from, and the double edge of refusal behavior in safety training.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么「会说」不等于「有用」？",
      markdown: `给基座模型一句「帮我写一封辞职信」，它最可能的反应不是写信，而是再补五封别人写的辞职信——因为预训练语料里，这句话后面通常跟着更多文本，而不是「服从」。模型的目标从来是「像人写的」，不是「让人满意」。这中间差着一条鸿沟：**有帮助、诚实、无害的输出分布，无法只靠下一个 token 的统计规律自动涌现**。

2022 年的 InstructGPT 给出了工程答案，也确立了此后所有对话模型的模板：先让人类写几百上千条高质量示范做 SFT，激活「回答问题」这一行为模式；再让人对同一提示的多个回答排序，训一个**奖励模型**把「人类喜欢」变成可优化的标量分数；最后用强化学习（PPO）让语言模型去最大化这个分数，同时用 KL 惩罚拴住它别跑出人类可理解的区域。ChatGPT 正是这条流水线在 2022 年底的量产版本。

RLHF 威力巨大，但工程上出了名的难：训练时要同时驻留策略、参考、奖励、价值四个模型，每一步都要先采样生成再打分再更新，算力与显存开销远超 SFT，且对超参极敏感；更微妙的是 **reward hacking**——策略会找到奖励模型评分虚高的「捷径」，比如把回答写得又长又自信。2023 年的 DPO 用一个漂亮的代数变换证明：KL 约束下的最优策略可以把奖励模型「消元」，直接拿偏好对做分类式训练，免掉采样与四个模型，训练成本低一个量级，于是 Llama、Qwen、Mistral 等开源阵营大规模采用 DPO 及其变体；而 DeepSeek-R1 在 2025 年用可验证奖励的 GRPO 证明，强化学习在推理能力上仍有监督蒸馏给不了的东西。对齐因此不是一次性工序，而是「行为塑形」的持续战场。`,
      markdownEn: `Prompt a base model with "write me a resignation letter" and it will most likely not write one — it will produce five more resignation letters written by other people. In the pretraining corpus, that sentence is usually followed by more text, not by obedience. The model's objective was always "look human-written", never "satisfy the human". Between the two lies a gap: **a helpful, honest, harmless output distribution does not emerge automatically from next-token statistics**.

InstructGPT's 2022 engineering answer set the template every chat model since has followed: have humans write a few hundred to a few thousand gold demonstrations and SFT on them to unlock the "answer the question" behavior; have humans rank several responses to the same prompt and train a **reward model** that turns "humans prefer" into a scalar score; then use reinforcement learning (PPO) to maximize that score while a KL penalty leashes the policy from wandering out of human-comprehensible territory. ChatGPT was exactly this pipeline, productized in late 2022.

RLHF is powerful but notoriously hard to run: training keeps four models resident at once — policy, reference, reward, value — and every step first samples generations, then scores, then updates, so compute and memory dwarf SFT, and results are hypersensitive to hyperparameters. More subtly, **reward hacking**: the policy discovers shortcuts the reward model overrates, like answers that are long and confident. DPO in 2023 proved with one elegant algebraic move that the KL-constrained optimal policy can "eliminate the variable" of the reward model, training directly on preference pairs with a classification-style loss — no sampling, no four models, an order of magnitude cheaper — so the open-source camp (Llama, Qwen, Mistral) adopted DPO and its variants at scale; and DeepSeek-R1 showed in 2025, with GRPO on verifiable rewards, that RL still delivers reasoning ability that supervised distillation cannot. Alignment is thus not a one-time operation but an ongoing battleground over behavior.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把对齐想象成**培训一位博览群书但没做过服务的图书管理员**。

1. **指令微调是「岗前示范」**：给他看几百个「客人问 → 好回答长什么样」的案例，他立刻明白职业角色：被问就答、该短则短、不确定就说不确定。这一步仍然是监督学习，只是数据从「网页续写」换成「对话示范」，loss mask 保证他只学「答案部分」。关键经验（来自 FLAN 与 InstructGPT）是**任务多样性**：见过一百种指令的小数据，比单一任务的大数据更能泛化到没见过的指令。

2. **奖励模型是「把口味蒸馏成打分器」**：让模型对同一问题写四五个答案，人类只需排序而非撰写——排序便宜且更一致。用 Bradley–Terry 假设把成对偏好变成标量分数的极大似然问题，就得到一个「模拟人类口味」的打分器。口味从此可以被机器批量评估，这是后续一切自动对齐的地基。

3. **PPO + KL 是「戴着镣铐讨好评委」**：策略模型采样答案、评委打分，梯度把概率推向高分答案。但若只顾分数，模型会摸到评委的怪癖——话痨、爱堆辞藻、假装确定（reward hacking）；KL 惩罚相当于一根拴在参考模型（SFT 模型）上的橡皮筋：往高分方向走可以，离老家太远每远一步都要交「罚款」。$\\beta$ 就是罚单单价：调大守旧、调大安全但平庸；调小激进、上限高但容易跑飞。

4. **DPO 是「不请评委，直接对比着学」**：既然最优策略的形状是「参考概率 × 评委偏好的指数放大」，不如把奖励用策略与参考的对数比表示，代回 Bradley–Terry——奖励模型整个被消掉，剩下一个「让胜出答案相对参考的对数概率比落败答案更高」的二分类损失。没有采样、没有评分、没有四个模型，一行 loss 就是整场强化学习的浓缩。`,
      markdownEn: `Picture alignment as **onboarding a librarian who has read everything but never worked the front desk**.

1. **Instruction tuning is the demonstration phase**: show them a few hundred "guest asks → good answer looks like this" cases and they instantly grasp the job: answer when asked, keep it short when it should be short, admit uncertainty. This step is still supervised learning; only the data changes from "web continuation" to "dialogue demonstrations", with a loss mask so they learn the answer portion alone. The key lesson (from FLAN and InstructGPT) is **task diversity**: a small set spanning a hundred kinds of instructions generalizes to unseen instructions far better than a large single-task set.

2. **The reward model distills taste into a scorer**: have the model write four or five answers per question and let humans merely rank — ranking is cheaper and more consistent than writing. A Bradley–Terry assumption turns pairwise preferences into a maximum-likelihood problem over scalar scores, yielding a "human-taste simulator". Taste can now be evaluated by machines at scale — the foundation of all later automated alignment.

3. **PPO with KL is "pleasing the judge in handcuffs"**: the policy samples answers, the judge scores, gradients push probability toward high scores. Chase only the score and the model finds the judge's quirks — verbosity, purple prose, fake certainty (reward hacking). The KL penalty is a rubber band tied to the reference model (the SFT model): walk toward higher scores, but every step away from home incurs a fine. $\\beta$ is the fine's unit price: higher keeps the model safe but mediocre, lower makes it aggressive and prone to bolting.

4. **DPO skips the judge and learns from contrasts**: since the optimal policy has the shape "reference probability × exponentially amplified judge preference", rewrite the reward as the policy-vs-reference log-ratio and substitute it into Bradley–Terry — the reward model cancels entirely, leaving a binary-classification loss: "make the winner's log-probability advantage over the reference beat the loser's". No sampling, no scoring, no four models: one line of loss concentrates an entire RL run.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**指令微调（Instruction Tuning）**：在「指令 → 回答」对上做带 loss mask 的 SFT，把基座的续写分布改写成「响应指令」的条件分布；FLAN/PaLM 证明指令多样性是泛化第一要素，数据可人写、可合成（Self-Instruct、Evol-Instruct）、可从更强模型蒸馏（Vicuna 一脉）。",
        "**Chat template**：ChatML、Llama、Qwen 等模板把多轮对话序列化为带角色标记（system/user/assistant）的单一 token 流；训练与部署必须使用同一模板，否则「训练时会、上线后废」。",
        "**奖励模型（Reward Model, RM）**：拿 SFT 模型去掉语言头、加标量输出头，用成对偏好数据按 Bradley–Terry 损失训练，$r_\\phi(x,y)$ 输出「人类会多喜欢这个回答」；RM 的偏好准确率（如人类一致率 70–75%）直接封顶后续 RL 的上限。",
        "**PPO 对齐**：策略 $\\pi_\\theta$ 采样回答 → RM 给末端奖励 → 价值网络估计基线，用截断重要性比更新；为省显存用 SFT 权重初始化价值网络，四个模型（策略/参考/价值/RM）同驻显存是 RLHF 昂贵的直接原因。",
        "**KL 约束与 $\\beta$**：目标 $\\max_\\theta \\mathbb{E}_{y\\sim\\pi_\\theta}[r_\\phi(x,y)] - \\beta D_{KL}(\\pi_\\theta(\\cdot|x)\\,\\|\\,\\pi_{ref}(\\cdot|x))$，token 级逐位惩罚把策略拴在参考模型附近；$\\beta$ 太小 → 跑飞/风格坍缩（复读、套话），太大 → 学不动。",
        "**Reward hacking（奖励欺骗）**：策略利用 RM 的系统性偏好（更长、更自信、格式花哨、阿谀 sycophancy）刷分而真实质量不涨；对策：RM 集成、偏好数据迭代刷新（iterative RLHF）、长度归一、KL 兜底、以及直接换掉显式 RM（DPO 系）。",
        "**DPO（Direct Preference Optimization）**：把 KL 约束最优解 $\\pi^* \\propto \\pi_{ref}\\exp(r/\\beta)$ 反解出隐式奖励 $r=\\beta\\log\\frac{\\pi^*}{\\pi_{ref}}+\\beta\\log Z$ 代入 Bradley–Terry，配分函数消掉，得到只在偏好对上做逻辑回归的闭式损失，免采样、免 RM、免价值网络。",
        "**DPO 家族**：IPO 防偏好概率饱和（过拟合到 1）；KTO 用「好/坏」二元标注替代成对偏好（前景理论）；ORPO 把 SFT 与对齐合成一步（odds ratio 惩罚）；SimPO 去参考模型、用长度归一对数概率当隐式奖励；GRPO（DeepSeekMath、DeepSeek-R1）用组内多条采样的均值当基线，砍掉价值网络。",
        "**Constitutional AI / RLAIF**：Anthropic 路线——给一组原则（constitution），让模型自我批评并修改回答（supervised 阶段），再用 AI 判官代替人类标偏好（RL 阶段）；RLAIF 泛指一切用大模型反馈替代人标的做法，可扩展性好但有判官偏见的系统性风险。",
        "**对齐税（alignment tax）**：SFT/RLHF 后模型在部分客观基准（如 MMLU 原始续写口径）上反而变差——对话目标挤占了知识容量；用通用数据回放、混合目标（SFT loss 与偏好 loss 同训）、以及推理模型「RL 换推理」的新范式缓解，2025 年后 RL 后训练甚至能把基准推回并超越。",
        "**安全与拒绝**：红线数据（危险请求、越狱攻击）教模型说「我不便回答」；过度拒绝（refusal 过度触发，正常请求也被拒）是安全训练的经典副作用，需用边界样本与「拒绝准则」校准，并在评测中单独盯过度拒绝率。",
      ],
      itemsEn: [
        "**Instruction tuning**: loss-masked SFT on instruction–response pairs, rewriting the base model's continuation distribution into a distribution that responds to instructions; FLAN/PaLM showed instruction diversity is the first ingredient of generalization — data may be human-written, synthetic (Self-Instruct, Evol-Instruct), or distilled from stronger models (the Vicuna lineage).",
        "**Chat template**: ChatML, Llama, and Qwen templates serialize multi-turn dialogue into one token stream with role markers (system/user/assistant); training and serving must share the same template or the model \"worked in training, broke in production\".",
        "**Reward model (RM)**: strip the LM head off the SFT model, add a scalar head, and train on pairwise preferences with a Bradley–Terry loss; $r_\\phi(x,y)$ scores \"how much a human would like this answer\", and the RM's preference accuracy (human agreement typically 70–75%) caps everything downstream.",
        "**PPO alignment**: the policy $\\pi_\\theta$ samples an answer → the RM gives an end-of-sequence reward → a value network estimates the baseline, and updates use clipped importance ratios; the value net is initialized from SFT weights to save memory, and keeping four models resident (policy/reference/value/RM) is exactly why RLHF is expensive.",
        "**KL constraint and $\\beta$**: the objective $\\max_\\theta \\mathbb{E}_{y\\sim\\pi_\\theta}[r_\\phi(x,y)] - \\beta D_{KL}(\\pi_\\theta(\\cdot|x)\\,\\|\\,\\pi_{ref}(\\cdot|x))$ adds a token-level penalty pinning the policy near the reference; too small a $\\beta$ means bolting and style collapse (repetition, boilerplate), too large means nothing is learned.",
        "**Reward hacking**: the policy exploits systematic RM preferences — verbosity, confidence, fancy formatting, sycophancy — inflating scores without real quality; countermeasures: RM ensembles, iteratively refreshed preference data (iterative RLHF), length normalization, the KL backstop, or dropping the explicit RM altogether (the DPO family).",
        "**DPO (Direct Preference Optimization)**: invert the KL-constrained optimum $\\pi^* \\propto \\pi_{ref}\\exp(r/\\beta)$ into an implicit reward $r=\\beta\\log\\frac{\\pi^*}{\\pi_{ref}}+\\beta\\log Z$, substitute it into Bradley–Terry, and the partition function cancels — leaving a closed-form logistic-regression loss over preference pairs, with no sampling, no RM, and no value network.",
        "**The DPO family**: IPO prevents preference probabilities from saturating (overfitting toward 1); KTO replaces pairs with per-example good/bad labels (prospect theory); ORPO fuses SFT and alignment in one step via an odds-ratio penalty; SimPO drops the reference model and uses length-normalized log-probability as the implicit reward; GRPO (DeepSeekMath, DeepSeek-R1) uses the mean reward of a sampled group as the baseline, deleting the value network.",
        "**Constitutional AI / RLAIF**: Anthropic's route — give the model a set of principles (a constitution), have it self-critique and revise answers (supervised stage), then let an AI judge replace human preference labels (RL stage); RLAIF denotes any scheme substituting model feedback for human labels — scalable, but systematic judge biases ride along.",
        "**Alignment tax**: after SFT/RLHF, models can regress on objective benchmarks (e.g., raw-completion MMLU) because conversational objectives crowd out knowledge capacity; mitigations include replaying general data, mixed objectives (training SFT and preference losses together), and the newer \"reasoning via RL\" paradigm — since 2025, RL post-training can push benchmarks past the base model again.",
        "**Safety and refusal**: red-line data (dangerous requests, jailbreaks) teaches the model to decline; over-refusal — legitimate requests also rejected — is the classic side effect, calibrated with boundary cases and explicit refusal criteria, with the over-refusal rate tracked as its own metric.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 奖励模型：Bradley–Terry 极大似然

人类对同一提示 $x$ 下的回答给出排序，拆成偏好对 $(y_w \\succ y_l \\mid x)$。假设存在潜在分数 $r(x,y)$，偏好概率服从 Bradley–Terry 模型：

$$p_\\phi(y_w \\succ y_l \\mid x) = \\sigma\\big(r_\\phi(x, y_w) - r_\\phi(x, y_l)\\big)$$

对全部偏好对做极大似然（最小化负对数似然），并把 $r_\\phi$ 参数化为 SFT 模型加标量头——注意只约束分差，绝对分值不可比，这也是「不同 RM 的分数不能混用」的原因。

### 2. RLHF 的 KL 约束目标与 PPO 截断

对齐的总体目标是带 KL 惩罚的奖励最大化：

$$\\max_{\\theta}\\ \\mathbb{E}_{x\\sim D,\\ y\\sim\\pi_\\theta(\\cdot|x)}\\big[r_\\phi(x,y)\\big] - \\beta\\, D_{KL}\\big(\\pi_\\theta(\\cdot|x)\\ \\|\\ \\pi_{ref}(\\cdot|x)\\big)$$

逐 token 展开后，每个生成 token 的即时奖励是 $r_t = r_\\phi(x,y)\\cdot\\mathbb{1}[t=T] - \\beta\\big(\\log\\pi_\\theta(y_t|\\cdot) - \\log\\pi_{ref}(y_t|\\cdot)\\big)$。策略梯度用 PPO 的截断目标更新：

$$\\mathcal{L}^{\\text{PPO}} = \\mathbb{E}_t\\Big[\\min\\big(\\rho_t \\hat{A}_t,\\ \\mathrm{clip}(\\rho_t, 1-\\epsilon, 1+\\epsilon)\\hat{A}_t\\big)\\Big],\\qquad \\rho_t = \\frac{\\pi_\\theta(y_t|\\cdot)}{\\pi_{\\theta_{old}}(y_t|\\cdot)}$$

截断限制每次更新的重要性比偏离，防止一条高优势样本把策略踹出可信域。

### 3. KL 约束的最优策略：闭式解

对任意固定 $r$，KL 正则化优化可精确求解。在分布集合上用拉格朗日乘子：

$$\\max_{\\pi}\\ \\mathbb{E}_{y\\sim\\pi}[r(y)] - \\beta\\, D_{KL}(\\pi\\|\\pi_{ref}) \\;\\Rightarrow\\; \\pi^*(y) = \\frac{1}{Z(x)}\\,\\pi_{ref}(y)\\,\\exp\\!\\Big(\\frac{r(x,y)}{\\beta}\\Big)$$

其中 $Z(x)=\\sum_y \\pi_{ref}(y)\\exp(r(x,y)/\\beta)$ 是配分函数。直觉：最优策略在参考策略上按「奖励/温度 $\\beta$」指数倾斜（exponential tilting）——$\\beta$ 大就贴着 $\\pi_{ref}$ 不动，小就大胆追分。

### 4. DPO：把奖励模型消元

把闭式解反解出奖励：$r(x,y) = \\beta\\log\\frac{\\pi^*(y|x)}{\\pi_{ref}(y|x)} + \\beta\\log Z(x)$。代入 Bradley–Terry 时 $\\beta\\log Z(x)$ 只依赖 $x$，在分差中**精确消掉**：

$$p(y_w \\succ y_l \\mid x) = \\sigma\\Big(\\beta\\log\\tfrac{\\pi_\\theta(y_w|x)}{\\pi_{ref}(y_w|x)} - \\beta\\log\\tfrac{\\pi_\\theta(y_l|x)}{\\pi_{ref}(y_l|x)}\\Big)$$

于是对齐退化为对策略本身的二分类极大似然，即 DPO 损失：

$$\\mathcal{L}_{\\text{DPO}}(\\theta) = -\\,\\mathbb{E}_{(x,y_w,y_l)}\\log\\sigma\\Big(\\beta\\log\\frac{\\pi_\\theta(y_w)}{\\pi_{ref}(y_w)} - \\beta\\log\\frac{\\pi_\\theta(y_l)}{\\pi_{ref}(y_l)}\\Big)$$

梯度形如「加权策略梯度」：权重是当前隐式奖励误差 $\\sigma(\\hat r_l - \\hat r_w)$——模型越「分不清」的样本对梯度越大，等价于一个自适应课程。代价是没有在线采样，只学静态偏好分布，分布外（off-distribution）泛化不如真正的 RL。`,
      markdownEn: `### 1. The reward model: Bradley–Terry maximum likelihood

Humans rank responses to the same prompt $x$; the rankings split into preference pairs $(y_w \\succ y_l \\mid x)$. Assuming a latent score $r(x,y)$, preference probabilities follow the Bradley–Terry model:

$$p_\\phi(y_w \\succ y_l \\mid x) = \\sigma\\big(r_\\phi(x, y_w) - r_\\phi(x, y_l)\\big)$$

Maximize the likelihood over all pairs (minimize negative log-likelihood), parameterizing $r_\\phi$ as the SFT model with a scalar head — note only score differences are constrained, so absolute values are meaningless, which is why "scores from different RMs cannot be mixed".

### 2. The KL-constrained RLHF objective and PPO clipping

Alignment maximizes reward under a KL penalty:

$$\\max_{\\theta}\\ \\mathbb{E}_{x\\sim D,\\ y\\sim\\pi_\\theta(\\cdot|x)}\\big[r_\\phi(x,y)\\big] - \\beta\\, D_{KL}\\big(\\pi_\\theta(\\cdot|x)\\ \\|\\ \\pi_{ref}(\\cdot|x)\\big)$$

Unrolled per token, each generated token's immediate reward is $r_t = r_\\phi(x,y)\\cdot\\mathbb{1}[t=T] - \\beta\\big(\\log\\pi_\\theta(y_t|\\cdot) - \\log\\pi_{ref}(y_t|\\cdot)\\big)$. The policy gradient uses PPO's clipped objective:

$$\\mathcal{L}^{\\text{PPO}} = \\mathbb{E}_t\\Big[\\min\\big(\\rho_t \\hat{A}_t,\\ \\mathrm{clip}(\\rho_t, 1-\\epsilon, 1+\\epsilon)\\hat{A}_t\\big)\\Big],\\qquad \\rho_t = \\frac{\\pi_\\theta(y_t|\\cdot)}{\\pi_{\\theta_{old}}(y_t|\\cdot)}$$

The clip bounds how far one importance ratio may move per update, keeping a single high-advantage sample from kicking the policy out of its trust region.

### 3. The optimal policy under a KL constraint: closed form

For any fixed $r$, the KL-regularized problem is exactly solvable via Lagrange multipliers over the simplex:

$$\\max_{\\pi}\\ \\mathbb{E}_{y\\sim\\pi}[r(y)] - \\beta\\, D_{KL}(\\pi\\|\\pi_{ref}) \\;\\Rightarrow\\; \\pi^*(y) = \\frac{1}{Z(x)}\\,\\pi_{ref}(y)\\,\\exp\\!\\Big(\\frac{r(x,y)}{\\beta}\\Big)$$

with partition function $Z(x)=\\sum_y \\pi_{ref}(y)\\exp(r(x,y)/\\beta)$. The intuition: the optimal policy exponentially tilts the reference by "reward over temperature $\\beta$" — a large $\\beta$ hugs $\\pi_{ref}$, a small one chases the score boldly.

### 4. DPO: eliminating the reward model

Invert the closed form to get the reward: $r(x,y) = \\beta\\log\\frac{\\pi^*(y|x)}{\\pi_{ref}(y|x)} + \\beta\\log Z(x)$. Substituted into Bradley–Terry, the term $\\beta\\log Z(x)$ depends only on $x$ and **cancels exactly** in the difference:

$$p(y_w \\succ y_l \\mid x) = \\sigma\\Big(\\beta\\log\\tfrac{\\pi_\\theta(y_w|x)}{\\pi_{ref}(y_w|x)} - \\beta\\log\\tfrac{\\pi_\\theta(y_l|x)}{\\pi_{ref}(y_l|x)}\\Big)$$

Alignment degenerates into maximum likelihood on a binary classifier over the policy itself — the DPO loss:

$$\\mathcal{L}_{\\text{DPO}}(\\theta) = -\\,\\mathbb{E}_{(x,y_w,y_l)}\\log\\sigma\\Big(\\beta\\log\\frac{\\pi_\\theta(y_w)}{\\pi_{ref}(y_w)} - \\beta\\log\\frac{\\pi_\\theta(y_l)}{\\pi_{ref}(y_l)}\\Big)$$

Its gradient is a "weighted policy gradient" whose weight is the current implicit-reward error $\\sigma(\\hat r_l - \\hat r_w)$ — pairs the model currently confuses get the largest gradient, an adaptive curriculum built in. The price: no online sampling, so it only fits the static preference distribution, generalizing off-distribution worse than genuine RL.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `图解上半是 **InstructGPT 三步流水线**：同一提示「解释一下黑洞」先经 SFT 得到初代助手；助手采样出 A/B/C 三个回答，人类只拖拽排序（A ≻ C ≻ B），排序流进奖励模型训练框，输出每个回答的标量分。第三步把打分器接入强化学习回路：策略模型采样 → RM 打分 → 价值网络估基线 → 优势 $\\hat A$ 反推策略更新，回路旁边挂着一条从参考模型伸出的 KL 橡皮筋。

下半是**同一问题上 RLHF 与 DPO 的对照**。左侧 RLHF 面板里，随着训练步数增加，RM 分数一路上扬但真实质量曲线在虚线处掉头向下——reward hacking 的标志性剪刀差；右侧 DPO 面板只有「胜出/落败回答的对数概率差」与损失两条曲线，损失下降、margin 扩大，四个模型缩成两个（策略 + 冻结参考）。底部并排三条 $\\beta$ 调参轨迹：$\\beta$ 过小策略熵骤降（风格坍缩），过大 KL 纹丝不动（学不动），中间的 U 形即「甜点区」。`,
      markdownEn: `The upper half is the **InstructGPT three-stage pipeline**: after SFT on the prompt "explain a black hole", the first-pass assistant samples answers A/B/C; a human merely drags them into order (A ≻ C ≻ B), and the rankings flow into the reward-model training box, emitting a scalar score per answer. Stage three wires the scorer into an RL loop: the policy samples → the RM scores → the value network estimates a baseline → advantage $\\hat A$ updates the policy, with a KL rubber band strung from the reference model alongside the loop.

The lower half **contrasts RLHF and DPO on the same problem**. In the left panel, as steps accumulate the RM score climbs while true quality turns down past a dashed line — the signature scissors of reward hacking. In the right panel there are only two curves, the winner-vs-loser log-probability margin and the loss: loss falls, margin widens, and four models shrink to two (policy + frozen reference). Along the bottom, three $\\beta$ trajectories: too small and policy entropy tanks (style collapse), too large and KL refuses to budge (nothing learned) — the U-shape between them marks the sweet spot.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import torch
import torch.nn.functional as F

def seq_logprob(logits, ids, mask):
    """逐序列求 log p(y|x)：teacher-forcing 下逐 token 交叉熵之和。
    logits: [B, T, V] 已右移对齐; ids: [B, T]; mask: [B, T] 只数答案 token"""
    logp = torch.log_softmax(logits.float(), dim=-1)      # [B, T, V]
    tok_logp = logp.gather(-1, ids.unsqueeze(-1)).squeeze(-1)  # [B, T]
    return (tok_logp * mask).sum(dim=-1)                  # [B]

def dpo_loss(policy_logits, ref_logits, ids, mask, beta=0.1):
    """手写 DPO：只需要两套模型的对数概率，十几行。"""
    # 策略与参考模型各自给出 log pi_theta(y|x), log pi_ref(y|x)
    pol = seq_logprob(policy_logits, ids, mask)           # [B]
    ref = seq_logprob(ref_logits, ids, mask)              # [B]
    # 把「胜出 w / 落败 l」拼在一个 batch 里：前半 w，后半 l
    B = ids.shape[0] // 2
    pol_w, pol_l = pol[:B], pol[B:]
    ref_w, ref_l = ref[:B], ref[B:]
    # 隐式奖励 r_hat = beta * log(pi / pi_ref)，无需显式奖励模型
    logits_diff = beta * ((pol_w - ref_w) - (pol_l - ref_l))
    # 极大似然：让「胜出被偏好」的概率趋近 1
    return -F.logsigmoid(logits_diff).mean(), logits_diff.mean().detach()

# 用法：前向两次（policy / ref 各一次，ref 用 torch.no_grad()），
# 拼 batch 时保证同一行 prompt 对应 y_w 与 y_l，mask 只盖住回答部分。
# loss, margin = dpo_loss(pol_logits, ref_logits, ids, mask, beta=0.1)
\`\`\`

> 实战直接用 \`trl.DPOTrainer\`（或 \`KTOTrainer\`、\`GRPOTrainer\`）：它内置参考模型管理、beta/label_smoothing、批量配对与梯度检查点；生产配方常见 \`beta=0.1\\sim0.5\`、学习率 5e-7、训 1 个 epoch 内即停，并盯「chosen/rejected 对数概率同降」的经典退化信号。`,
      markdownEn: `\`\`\`python
import torch
import torch.nn.functional as F

def seq_logprob(logits, ids, mask):
    """Per-sequence log p(y|x): sum of teacher-forced token log-probs.
    logits: [B, T, V] already shifted to align; ids: [B, T]; mask: [B, T]
    covering answer tokens only"""
    logp = torch.log_softmax(logits.float(), dim=-1)      # [B, T, V]
    tok_logp = logp.gather(-1, ids.unsqueeze(-1)).squeeze(-1)  # [B, T]
    return (tok_logp * mask).sum(dim=-1)                  # [B]

def dpo_loss(policy_logits, ref_logits, ids, mask, beta=0.1):
    """Hand-written DPO: needs only log-probs from two models, ~a dozen lines."""
    # policy and reference each give log pi_theta(y|x), log pi_ref(y|x)
    pol = seq_logprob(policy_logits, ids, mask)           # [B]
    ref = seq_logprob(ref_logits, ids, mask)              # [B]
    # pack winner w / loser l in one batch: first half w, second half l
    B = ids.shape[0] // 2
    pol_w, pol_l = pol[:B], pol[B:]
    ref_w, ref_l = ref[:B], ref[B:]
    # implicit reward r_hat = beta * log(pi / pi_ref); no explicit RM needed
    logits_diff = beta * ((pol_w - ref_w) - (pol_l - ref_l))
    # maximum likelihood: push "winner is preferred" toward probability 1
    return -F.logsigmoid(logits_diff).mean(), logits_diff.mean().detach()

# Usage: two forward passes (policy / ref; wrap ref in torch.no_grad());
# each batch row pairs one prompt with y_w and y_l, mask covers answers only.
# loss, margin = dpo_loss(pol_logits, ref_logits, ids, mask, beta=0.1)
\`\`\`

> In production, reach for \`trl.DPOTrainer\` (or \`KTOTrainer\`, \`GRPOTrainer\`): reference-model management, beta/label_smoothing, pair batching, and gradient checkpointing are built in; typical recipes use \`beta=0.1\\sim0.5\`, a 5e-7 learning rate, early stopping inside one epoch, and close watch on the classic degeneration signal of chosen and rejected log-probabilities dropping together.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **对话助手的出厂工序**：ChatGPT、Claude、Gemini 与几乎所有开源对话模型（Llama 3 用 DPO 系、Qwen 用 DPO+GRPO 组合）都把「SFT → 偏好优化」作为发布前必经之路；产品迭代里的「人设微调」（更简洁、更少道歉）也是在偏好数据上再做一轮轻量 DPO。
- **推理模型的 RL 复兴**：o1 与 DeepSeek-R1 证明，用**可验证奖励**（数学答案对错、代码测试通过）做 RL（GRPO/PPO），能涌现出自我反思、长思维链等 SFT 蒸馏不出的行为；2025 年起「RL 后训练」成为推理模型的主战场，奖励从人类偏好扩展到规则与执行器。
- **企业低成本对齐**：拿不动四个模型的团队用 DPO/KTO 在消费级显卡上对齐 7B 模型；偏好数据可直接用 GPT-4o/Claude 当判官生成（LLM-as-a-Judge + Arena-Hard 自动评测），人只校准判官。
- **安全与红队**：拒绝训练、越狱鲁棒性（对抗后缀、角色扮演攻击）都在对齐阶段处理；Anthropic 的 Constitutional Classifiers、OpenAI 的 Model Spec（把规范写成可判定的规则喂给 RM/判官）代表 2024–2025 年「规范可编辑对齐」的方向。
- **常见坑**：偏好数据里胜出答案普遍更长 → 模型变话痨（长度偏差要用 SimPO/长度控制修）；SFT 示范与偏好数据来源重叠 → RM 过拟合同源生成风格；上线后用户点赞数据回流再训 RM，形成数据飞轮，但要防「阿谀奉承刷赞」的正反馈。`,
      markdownEn: `- **The factory stage of chat assistants**: ChatGPT, Claude, Gemini, and virtually every open chat model (Llama 3 via the DPO family, Qwen via DPO + GRPO combinations) treat "SFT → preference optimization" as mandatory before release; product-level persona tweaks (be more concise, apologize less) are another light round of DPO on targeted preference data.
- **The RL renaissance in reasoning**: o1 and DeepSeek-R1 proved that RL with **verifiable rewards** (math answers checked, code tests executed) — GRPO or PPO — elicits self-reflection and long chains of thought that SFT distillation cannot; since 2025, "RL post-training" is the main battleground for reasoning models, with rewards extending from human preference to rules and executors.
- **Low-budget enterprise alignment**: teams that cannot house four models align 7B models on consumer GPUs with DPO/KTO; preference labels come straight from GPT-4o/Claude as judges (LLM-as-a-Judge plus Arena-Hard auto-eval), with humans only calibrating the judge.
- **Safety and red-teaming**: refusal training and jailbreak robustness (adversarial suffixes, role-play attacks) are handled at the alignment stage; Anthropic's Constitutional Classifiers and OpenAI's Model Spec (writing norms as judgeable rules fed to RMs/judges) mark the 2024–2025 direction of "editable-norm alignment".
- **Classic traps**: winners systematically longer in preference data → the model turns verbose (fix with SimPO/length control); SFT demonstrations and preference data from the same generator → the RM overfits that house style; user thumbs-up data flowing back to retrain the RM builds a flywheel — guard against sycophancy farming likes in positive feedback.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "al-q1",
          question: "RLHF 中 KL 惩罚项 β·D_KL(π_θ ‖ π_ref) 的主要作用是什么？",
          options: [
            "让训练收敛更快，减少显存占用",
            "把策略拴在参考模型附近，防止为刷奖励分数而跑偏离分布、出现风格坍缩与 reward hacking",
            "让奖励模型打分更准",
            "替代 SFT 阶段的损失",
          ],
          correctIndex: 1,
          explanation:
            "KL 项逐 token 罚策略偏离 π_ref：没有它，策略会利用奖励模型的系统性偏好（更长、更自信）刷分甚至复读刷屏。β 控制罚单单价，是 RLHF 最关键的超参之一。",
        },
        {
          id: "al-q2",
          question: "DPO 能把「训练奖励模型 + PPO」简化成一个分类式损失，关键的代数步骤是？",
          options: [
            "用蒙特卡洛采样近似配分函数 Z(x)",
            "把 KL 约束最优解 r = β·log(π_opt/π_ref) + β·log Z 代入 Bradley–Terry，log Z 只依赖 prompt，在胜出与落败的分差中精确消掉",
            "假设奖励与回答长度成正比，直接回归",
            "用 SFT 损失替代偏好损失",
          ],
          correctIndex: 1,
          explanation:
            "隐式奖励 r̂ = β·log(π_θ/π_ref) 不含任何未知量，且 β·log Z(x) 在同一 prompt 的胜出/落败两项中相减抵消，Bradley–Terry 概率完全由策略与参考模型的对数比表达，于是偏好学习变成端到端二分类。",
        },
        {
          id: "al-q3",
          question: "关于对齐税（alignment tax），下列理解正确的是？",
          options: [
            "对齐训练必然让模型在所有基准上全面变差，无法缓解",
            "SFT/RLHF 后模型在部分知识类基准上退化，因为行为目标挤占容量；可用通用数据回放、混合损失、以及用可验证奖励做 RL 后训练来缓解甚至反超",
            "对齐税指为标注偏好数据支付的人工费用",
            "只有 RLHF 会产生对齐税，DPO 完全没有行为变化",
          ],
          correctIndex: 1,
          explanation:
            "InstructGPT 论文就观察到 SFT/RLHF 让 BoolQ 等基准下降；这是能力分布被对话目标重塑的代价。2025 年推理模型用 RL + 可验证奖励把数学/代码基准推回并超过基座，说明税可以被「更对味的 RL」偿还。",
        },
      ],
      quizEn: [
        {
          id: "al-q1",
          question: "What is the main role of the KL penalty β·D_KL(π_θ ‖ π_ref) in RLHF?",
          options: [
            "It speeds up convergence and reduces memory usage",
            "It pins the policy near the reference model, preventing it from drifting off-distribution to farm reward, collapsing styles, or reward hacking",
            "It makes the reward model score more accurately",
            "It replaces the SFT-stage loss",
          ],
          correctIndex: 1,
          explanation:
            "The KL term fines the policy per token for straying from π_ref: without it the policy exploits the reward model's systematic preferences (longer, more confident), inflating scores or degenerating into repetition. β is the fine rate and one of RLHF's most critical hyperparameters.",
        },
        {
          id: "al-q2",
          question: "What is the key algebraic step that lets DPO replace \"train a reward model + PPO\" with a classification-style loss?",
          options: [
            "Approximating the partition function Z(x) by Monte Carlo sampling",
            "Substituting the KL-constrained optimum r = β·log(π_opt/π_ref) + β·log Z into Bradley–Terry: log Z depends only on the prompt and cancels exactly between winner and loser",
            "Assuming reward is proportional to answer length and regressing directly",
            "Swapping the preference loss for the SFT loss",
          ],
          correctIndex: 1,
          explanation:
            "The implicit reward r̂ = β·log(π_θ/π_ref) contains no unknowns, and β·log Z(x) subtracts out between the winner and loser terms of the same prompt, so the Bradley–Terry probability is fully expressed by policy-vs-reference log-ratios — preference learning becomes end-to-end binary classification.",
        },
        {
          id: "al-q3",
          question: "Which understanding of the alignment tax is correct?",
          options: [
            "Alignment training must degrade the model on all benchmarks, with no remedy",
            "After SFT/RLHF the model regresses on some knowledge benchmarks because behavioral objectives crowd out capacity; mitigations include replaying general data, mixed losses, and RL post-training with verifiable rewards — which can even overtake the base model",
            "It means the labor fees paid for preference annotation",
            "Only RLHF incurs it; DPO changes no behavior at all",
          ],
          correctIndex: 1,
          explanation:
            "The InstructGPT paper itself reported BoolQ-style regressions after SFT/RLHF — the price of reshaping the capability distribution toward dialogue. In 2025, reasoning models using RL with verifiable rewards pushed math/code benchmarks past the base model, showing the tax can be repaid by better-targeted RL.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "指令微调 = 对话数据上的带 mask SFT：行为（怎么答）与知识（答什么）分离，指令多样性决定泛化，chat template 必须训推一致。",
        "InstructGPT 三步：SFT 示范 → Bradley–Terry 奖励模型 $p=\\sigma(r_w-r_l)$ → PPO 最大化 $\\mathbb{E}[r]-\\beta D_{KL}(\\pi_\\theta\\|\\pi_{ref})$；KL 拴住策略，$\\beta$ 是关键旋钮，reward hacking 是头号敌人。",
        "KL 约束最优解 $\\pi^*\\propto\\pi_{ref}\\exp(r/\\beta)$ 反解出隐式奖励代入 Bradley–Terry，配分函数消掉，即得 DPO：$-\\log\\sigma(\\beta\\log\\frac{\\pi_\\theta(y_w)}{\\pi_{ref}(y_w)}-\\beta\\log\\frac{\\pi_\\theta(y_l)}{\\pi_{ref}(y_l)})$，免采样免 RM。",
        "家族分工：IPO 防饱和、KTO 免配对、ORPO 一步到位、SimPO 去参考、GRPO 组内基线砍价值网络；Constitutional AI/RLAIF 用 AI 反馈换可扩展性。",
        "对齐税是真实代价但可偿还：可验证奖励的 RL（o1/DeepSeek-R1）既保对齐又涨推理；安全训练要防过度拒绝，偏好数据要防长度与阿谀偏差。",
      ],
      itemsEn: [
        "Instruction tuning is masked SFT on dialogue: behavior (how to answer) separates from knowledge (what to answer); instruction diversity drives generalization, and the chat template must match between training and serving.",
        "InstructGPT's three stages: SFT demonstrations → a Bradley–Terry reward model $p=\\sigma(r_w-r_l)$ → PPO maximizing $\\mathbb{E}[r]-\\beta D_{KL}(\\pi_\\theta\\|\\pi_{ref})$; KL leashes the policy, $\\beta$ is the master dial, and reward hacking is the public enemy.",
        "Inverting the KL-constrained optimum $\\pi^*\\propto\\pi_{ref}\\exp(r/\\beta)$ into an implicit reward and substituting into Bradley–Terry cancels the partition function, yielding DPO: $-\\log\\sigma(\\beta\\log\\frac{\\pi_\\theta(y_w)}{\\pi_{ref}(y_w)}-\\beta\\log\\frac{\\pi_\\theta(y_l)}{\\pi_{ref}(y_l)})$ — no sampling, no RM.",
        "Family division of labor: IPO anti-saturation, KTO label-free pairing, ORPO one-shot, SimPO reference-free, GRPO group-baseline without a value net; Constitutional AI/RLAIF trades human labels for scalability.",
        "The alignment tax is real but repayable: RL with verifiable rewards (o1, DeepSeek-R1) aligns while boosting reasoning; safety training must police over-refusal, and preference data must be policed for length and sycophancy biases.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "对齐建立在「预训练与微调」之上：SFT、loss mask、chat template 与学习率技巧全部沿用；奖励模型本质上又是一次分类式微调。KL 散度与交叉熵的数学在损失函数课程已有铺垫，策略梯度可视为「按优势加权的交叉熵」。下一课「低秩适配与混合专家」解决对齐的最后一道成本墙：如何用 LoRA 在一块卡上跑完 SFT+DPO，以及 MoE 模型的对齐有何不同。",
      markdownEn:
        "Alignment stands on Pretraining and Fine-tuning: SFT, loss masks, chat templates, and learning-rate tricks carry over wholesale, and a reward model is just another classification-style fine-tune. The KL/cross-entropy mathematics is foreshadowed in the loss-functions course, and a policy gradient reads as \"cross-entropy weighted by advantage\". The next course, LoRA and Mixture of Experts, attacks alignment's last cost wall: running SFT + DPO on a single GPU with LoRA, and what changes when the model is an MoE.",
      relatedCourses: ["pretraining-finetuning", "peft-moe", "loss-functions"],
      relatedNodes: ["ai-instruction-tuning", "ai-rlhf", "ai-finetuning", "dl-loss"],
    },
  ],
};
