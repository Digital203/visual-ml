import type { Course } from "@/lib/types";

export const reinforcementLearningCourse: Course = {
  slug: "reinforcement-learning",
  moduleId: "frontier",
  order: 603,
  title: "Reinforcement Learning",
  titleZh: "强化学习",
  tagline: "在试错中学会长期回报最大化",
  taglineEn: "Learning long-horizon returns through trial and error",
  description:
    "以马尔可夫决策过程为舞台，理解价值函数与 Bellman 方程这条主线：从动态规划、时序差分到 Q-learning 与策略梯度，再到 PPO 及其在大模型对齐（RLHF）与推理训练（RLVR/GRPO）中的新角色。",
  descriptionEn:
    "With the Markov decision process as the stage, follow the through-line of value functions and the Bellman equation: dynamic programming and temporal-difference learning, Q-learning and policy gradients, up to PPO and its new roles in LLM alignment (RLHF) and reasoning training (RLVR/GRPO).",
  difficulty: "advanced",
  estimatedMinutes: 50,
  nodeIds: ["frontier-rl"],
  prerequisites: ["math-optimization", "probability-basics"],
  widgets: [],
  accent: "#c78a12",
  glyph: "🎯",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能用五元组 $\\langle S,A,P,R,\\gamma\\rangle$ 形式化一个强化学习问题，并解释折扣因子 $\\gamma$ 的作用。",
        "写出状态价值 $V^\\pi$ 与动作价值 $Q^\\pi$ 的 Bellman 期望方程，理解「价值 = 即时奖励 + 折扣后继价值」的自洽结构。",
        "区分动态规划（知道模型）、蒙特卡洛（完整回合）、时序差分（单步自举）三类估计方法，推导 Q-learning 与 SARSA 的差别。",
        "理解策略梯度定理、REINFORCE 的高方差问题与 Actor-Critic/基线/优势函数的解法，能写出 PPO 的截断替代目标。",
        "了解 DQN 两大稳定器（经验回放、目标网络）、探索-利用权衡（$\\varepsilon$-greedy/UCB），以及 RL 在 RLHF、RLVR、GRPO 中驱动大模型的新范式。",
      ],
      itemsEn: [
        "Formalize a reinforcement-learning problem as the tuple $\\langle S,A,P,R,\\gamma\\rangle$ and explain the role of the discount factor $\\gamma$.",
        "Write the Bellman expectation equations for the state value $V^\\pi$ and action value $Q^\\pi$, and appreciate the self-consistent structure \"value = immediate reward + discounted continuation\".",
        "Contrast dynamic programming (model known), Monte Carlo (full episodes), and temporal-difference (single-step bootstrapping); derive how Q-learning and SARSA differ.",
        "Understand the policy-gradient theorem, REINFORCE's high variance, and the Actor-Critic/baseline/advantage remedies; write out PPO's clipped surrogate objective.",
        "Know DQN's two stabilizers (experience replay, target network), the exploration-exploitation trade-off ($\\varepsilon$-greedy/UCB), and how RLHF, RLVR, and GRPO now drive large models.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要强化学习？",
      markdown: `监督学习假设每条样本配一个「标准答案」。但很多问题上**没有标准答案，只有分数**：下棋赢没赢、机器人有没有摔倒、模型的回答用户点不点赞。数据不是 i.i.d. 抽样，而是**你的行为改变了你看到的数据**；反馈不是逐 token 的标签，而是**延迟且稀疏**的回报。强化学习（Reinforcement Learning, RL）正是为「序贯决策 + 试错 + 延迟奖励」这一设定准备的数学与算法框架。

它的历史名片足够耀眼：TD-Gammon（时序差分自我对弈）、Atari DQN（像素直接学玩 49 款游戏）、AlphaGo/AlphaZero（自我对弈超越人类围棋）、OpenAI Five 与 AlphaStar（电竞）、机器人操控与四足运动控制。2017 年的近端策略优化（PPO）则意外地「休眠」了五年，等来了它最好的用武之地——**大模型**：2022 年 InstructGPT 用人类反馈强化学习（RLHF）把预训练模型调成「听话、有用、诚实」的助手；2024 年 OpenAI o1 展示了带可验证奖励的强化学习（RLVR）如何让模型在数学与代码上「想得更久、答得更准」；2024–2025 年的 DeepSeek-R1 用开源复现证明 GRPO（组相对策略优化）这类去 critic 的简化算法足以催生推理能力。

今天说「强化学习是 LLM 的后训练引擎」并不夸张：监督微调只教会模型模仿，RL 才让它为**结果**负责。而理解这一切的地基，是同一个朴素问题——**如何为一个不会立即揭晓答案的动作估价？**`,
      markdownEn: `Supervised learning assumes every sample ships with a "gold label". But some problems offer **no gold label, only a score**: did the chess game end in a win, did the robot fall over, did the user thumbs-up the reply? Data is not drawn i.i.d. — **your behavior changes the data you see** — and feedback is **delayed and sparse**, not a per-token label. Reinforcement learning (RL) is the mathematical and algorithmic framework purpose-built for "sequential decisions + trial and error + delayed rewards".

Its business card dazzles: TD-Gammon learned backgammon by temporal-difference self-play; Atari DQN played 49 games from raw pixels; AlphaGo/AlphaZero surpassed human Go through self-play; OpenAI Five and AlphaStar conquered esports; robots learn manipulation and legged locomotion. Proximal Policy Optimization (2017) then slept for five years before meeting its best stage yet — **large models**: InstructGPT (2022) used RL from human feedback (RLHF) to bend a pretrained model into a helpful, honest assistant; OpenAI's o1 (2024) showed RL with verifiable rewards (RLVR) makes models "think longer, answer better" on math and code; DeepSeek-R1's open reproduction (2024–2025) proved that critic-free simplifications like GRPO (group relative policy optimization) suffice to elicit reasoning.

Calling RL "the post-training engine of LLMs" is no exaggeration: supervised fine-tuning only teaches imitation; RL is what makes a model accountable for **outcomes**. The foundation of it all is one humble question — **how do you price an action whose answer arrives late?**`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把 RL 想成一个**在迷宫里学走路的孩子**：状态是他所在的位置，动作是东南西北，走到出口 +10 分、每步 −0.01、踩到陷阱 −10。奖励只在终点揭晓——他必须学会给「三步之前那个右转」记功或记过。这就是**信用分配（credit assignment）**，RL 的核心难题。

孩子的脑子里其实装了两样东西：

1. **地图上的估值**：站在每个格子，他心里大概知道「从这个位置出发，未来一共能拿多少分」——这就是**价值函数 $V(s)$**；若他还想比较「在门口先向左还是先向右」，就需要**动作价值 $Q(s,a)$**。估值有个自洽性质：一个格子的好，等于这一步的即时奖励，加上下一个格子的好打个折扣。这就是 **Bellman 方程**，也是动态规划、TD、Q-learning 共享的根。
2. **一套习惯**：不必算尽所有可能，遇到岔路凭习惯选——这就是**策略 $\\pi(a\\mid s)$**。策略梯度法干脆放弃估值精确性，直接调参数：哪个动作后来拿了高分，就加大它的概率；拿了低分就减小。朴素得像「幸存者偏差的逆运算」，代价是噪声巨大，于是要引入基线（价值估计）当参照物：只看「比平时好多少」。

**探索-利用**则来自生活常识：天天去同一家餐厅（利用）永远不会发现更好吃的店（探索）。$\\varepsilon$-greedy 是掷硬币决定「今天随机试试新店」；UCB 给「没去过的店」加一个乐观加成——「不确定本身就有探索价值」。

大模型把这套框架搬进了语言空间：一条 prompt 是初始状态，逐 token 生成是动作序列，最后对答案打分是回报。差别只在函数逼近器从表格变成了千亿参数网络，于是 PPO 的「别改太狠」（截断比率）成了训练不崩溃的保命绳。`,
      markdownEn: `Picture RL as **a child learning to walk a maze**: the state is where he stands, actions are north/south/east/west, the exit pays +10, each step costs −0.01, and traps pay −10. The reward lands only at the end — he must learn to credit or blame "that right turn three steps ago". That is **credit assignment**, RL's core difficulty.

Two things live in the child's head:

1. **Ratings on the map**: standing on any tile, he has a gut sense of "how many points from here on out" — the **value function $V(s)$**; and to compare "turn left or right at the doorway", he needs an **action value $Q(s,a)$**. The ratings are self-consistent: a tile's worth equals its immediate reward plus a discounted measure of the next tile's worth. That is the **Bellman equation**, the shared root of dynamic programming, TD, and Q-learning.
2. **A set of habits**: rather than exhausting all possibilities, at a fork he chooses by habit — that is the **policy $\\pi(a\\mid s)$**. Policy-gradient methods forgo exact values entirely and nudge parameters directly: raise the probability of actions that ended up scoring, lower those that did not. Crude as reverse survivorship bias, but noisy — hence the baseline (a value estimate) as reference: count only "how much better than usual".

**Exploration versus exploitation** comes from everyday sense: eat at the same restaurant forever (exploit) and you never discover a tastier one (explore). $\\varepsilon$-greedy flips a coin on "try something random today"; UCB adds an optimism bonus to places you've never visited — uncertainty itself has exploratory value.

Large models port this framework into language space: a prompt is the initial state, token-by-token generation is the action sequence, grading the final answer is the return. The only difference: the function approximator is a hundred-billion-parameter network, so PPO's "don't change too fast" (clipped ratios) becomes the lifeline that keeps training from crashing.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**MDP 五元组**：$\\langle S,A,P,R,\\gamma\\rangle$——状态集、动作集、转移核 $P(s'\\mid s,a)$、奖励函数 $R(s,a)$、折扣因子 $\\gamma\\in[0,1)$；「状态只依赖上一刻」即马尔可夫性。",
        "**回报与折扣**：$G_t=\\sum_{k\\ge 0}\\gamma^k r_{t+k}$。$\\gamma$ 越小越短视，也保证无限期回报收敛，并给「不确定的未来」打折。",
        "**价值函数与策略**：$V^\\pi(s)=\\mathbb{E}_\\pi[G_t\\mid s_t=s]$，$Q^\\pi(s,a)=\\mathbb{E}_\\pi[G_t\\mid s_t=s,a_t=a]$；策略 $\\pi(a\\mid s)$ 是条件概率分布，最优策略 $\\pi^*$ 使所有状态价值最大。",
        "**Bellman 期望方程**：价值函数的自洽递归（见 math 一节），是策略评估的方程基础；Bellman 最优方程则把 $\\max$ 塞进递归，给出值迭代。",
        "**三类学习方法**：动态规划已知模型 $P,R$ 做迭代；蒙特卡洛用完整回合回报（无偏、高方差）；时序差分 TD 用一步自举 $r+\\gamma V(s')$（有偏、低方差、可在线学习）。",
        "**SARSA vs Q-learning**：前者 on-policy，用实际执行的动作更新 $Q\\leftarrow Q+\\alpha[r+\\gamma Q(s',a')-Q]$；后者 off-policy，用 $\\max_{a'}Q(s',a')$ 更新，朝贪婪目标学习、可用任意行为策略的数据。",
        "**策略梯度与 REINFORCE**：直接参数化 $\\pi_\\theta$，按 $\\nabla\\log\\pi_\\theta(a\\mid s)$ 乘回报更新；无偏但方差爆炸，需基线/优势/归一化。",
        "**Actor-Critic**：actor 出动作、critic 估值，TD 误差 $\\delta=r+\\gamma V(s')-V(s)$ 充当当「比预期好多少」的低方差优势信号；A2C/A3C/TRPO 是其工程化，GAE 进一步在偏差-方差间插值。",
        "**DQN 与深度 RL**：用 CNN 逼近 $Q$ 处理高维输入；**经验回放**打破样本相关性、**目标网络**冻结靶子防止自举震荡，二者是深度 RL 稳定的两块基石（Dueling/Double DQN 再加成）。",
        "**探索-利用**：$\\varepsilon$-greedy 简单有效；UCB 与玻尔兹曼探索给不确定动作加成；参数化噪声与熵正则（SAC/PPO 里的 entropy bonus）鼓励持续随机性。",
        "**PPO**：截断比率 $\\min(\\rho_t \\hat A_t,\\ \\mathrm{clip}(\\rho_t,1\\pm\\epsilon)\\hat A_t)$，$\\rho_t=\\pi_\\theta/\\pi_{\\theta_{old}}$，一个一阶方法近似信赖域，稳定到能训大模型。",
        "**RLHF / RLVR / GRPO**：RLHF 用奖励模型代替真实环境奖励、PPO 优化（InstructGPT/T-RLHF）；RLVR 用可验证信号（答案对错、编译器测试）当奖励（o1/R1 推理路线）；GRPO 用组内相对得分替代 critic，省一半显存。",
      ],
      itemsEn: [
        "**MDP tuple**: $\\langle S,A,P,R,\\gamma\\rangle$ — states, actions, transition kernel $P(s'\\mid s,a)$, reward function $R(s,a)$, discount $\\gamma\\in[0,1)$; the Markov property says the next state depends only on the present.",
        "**Return and discounting**: $G_t=\\sum_{k\\ge 0}\\gamma^k r_{t+k}$. A smaller $\\gamma$ means myopia; discounting also guarantees the infinite-horizon return converges and marks down an uncertain future.",
        "**Value functions and policies**: $V^\\pi(s)=\\mathbb{E}_\\pi[G_t\\mid s_t=s]$ and $Q^\\pi(s,a)=\\mathbb{E}_\\pi[G_t\\mid s_t=s,a_t=a]$; a policy $\\pi(a\\mid s)$ is a conditional distribution, and the optimal $\\pi^*$ maximizes value everywhere.",
        "**Bellman expectation equations**: the self-consistent recursion for values (see the math section), foundation of policy evaluation; the Bellman optimality equation inserts a $\\max$ into the recursion and yields value iteration.",
        "**Three learning families**: dynamic programming assumes $P,R$ and iterates; Monte Carlo uses whole-episode returns (unbiased, high variance); temporal difference bootstraps one step with $r+\\gamma V(s')$ (biased, low variance, online).",
        "**SARSA vs Q-learning**: SARSA is on-policy, updating with the action actually taken, $Q\\leftarrow Q+\\alpha[r+\\gamma Q(s',a')-Q]$; Q-learning is off-policy, updating toward $\\max_{a'}Q(s',a')$ and learnable from any behavior policy's data.",
        "**Policy gradients and REINFORCE**: parameterize $\\pi_\\theta$ directly and update along $\\nabla\\log\\pi_\\theta(a\\mid s)$ times the return; unbiased but wildly variable — needs baselines, advantages, normalization.",
        "**Actor-Critic**: the actor acts, the critic evaluates, and the TD error $\\delta=r+\\gamma V(s')-V(s)$ serves as a low-variance \"better than expected\" advantage; A2C/A3C/TRPO are its engineering forms, and GAE interpolates further along the bias-variance frontier.",
        "**DQN and deep RL**: approximate $Q$ with a CNN to handle high-dimensional inputs; **experience replay** breaks sample correlation and a **target network** freezes the bootstrap target, the two cornerstones of stable deep RL (Dueling/Double DQN build on them).",
        "**Exploration-exploitation**: $\\varepsilon$-greedy is simple and effective; UCB and Boltzmann exploration bonus uncertain actions; parameterized noise and entropy regularization (the entropy bonus in SAC/PPO) keep randomness alive.",
        "**PPO**: the clipped ratio objective $\\min(\\rho_t \\hat A_t,\\ \\mathrm{clip}(\\rho_t,1\\pm\\epsilon)\\hat A_t)$ with $\\rho_t=\\pi_\\theta/\\pi_{\\theta_{old}}$ — a first-order method approximating a trust region, stable enough to train large models.",
        "**RLHF / RLVR / GRPO**: RLHF substitutes a learned reward model for real rewards and optimizes with PPO (InstructGPT/T-RLHF); RLVR uses verifiable signals (correct answer, passing tests) as reward (the o1/R1 reasoning route); GRPO replaces the critic with group-relative scores, halving memory.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 回报与 Bellman 期望方程

折扣回报及其递归：

$$G_t=\\sum_{k=0}^{\\infty}\\gamma^k r_{t+k}=r_t+\\gamma G_{t+1}$$

对两边取条件期望即得价值函数的 Bellman 期望方程：

$$V^\\pi(s)=\\sum_a \\pi(a\\mid s)\\sum_{s',r}P(s',r\\mid s,a)\\big[r+\\gamma V^\\pi(s')\\big]$$

$Q$ 版本同理：$Q^\\pi(s,a)=\\mathbb{E}\\big[r+\\gamma\\sum_{a'}\\pi(a'\\mid s')Q^\\pi(s',a')\\big]$。这个方程对给定 $\\pi$ 是**线性**的（表格情形可解线性方程组），值迭代/策略迭代就是它的定点迭代解法。

### 2. 最优 Bellman 方程与 Q-learning

最优价值满足 $V^*(s)=\\max_a\\mathbb{E}[r+\\gamma V^*(s')]$。若有了 $Q^*$，最优策略直接取 argmax：$\\pi^*(s)=\\arg\\max_a Q^*(s,a)$——这正是「学 $Q$ 免学模型」的价值。**Q-learning 更新**（$\\alpha$ 为步长）：

$$Q(s,a)\\leftarrow Q(s,a)+\\alpha\\big[r+\\gamma\\max_{a'}Q(s',a')-Q(s,a)\\big]$$

方括号是 TD 误差 $\\delta$。可以看作对目标 $r+\\gamma\\max Q'$ 做随机逼近；在表格条件（充分探索、Robbins-Monro 步长）下收敛到 $Q^*$。用 $\\max$ 而非实际动作是 off-policy 的根源：更新目标是贪婪的，行为策略却可以带探索。SARSA 把 $\\max$ 换成实际 $Q(s',a')$，收敛到当前行为策略的 $Q^\\pi$。

### 3. 策略梯度定理

目标 $J(\\theta)=\\mathbb{E}_{\\tau\\sim\\pi_\\theta}[R(\\tau)]$，$R(\\tau)=\\sum_t r_t$。利用 $\\nabla p=p\\nabla\\log p$（log-derivative trick）：

$$\\nabla_\\theta J=\\mathbb{E}_{\\tau\\sim\\pi_\\theta}\\Big[\\sum_{t}\\nabla_\\theta\\log\\pi_\\theta(a_t\\mid s_t)\\,G_t\\Big]$$

（完整形式里 $G_t$ 换为 $Q^{\\pi_\\theta}(s_t,a_t)$，且可对 $G_t$ 加不依赖动作的基线 $b(s_t)$ 而期望不变——这是方差削减的理论许可。）REINFORCE 用采样回报代入；Actor-Critic 用 $\\hat A_t\\approx\\delta_t=r_t+\\gamma V(s_{t+1})-V(s_t)$，GAE 把多步 TD 误差指数加权：$\\hat A_t^{GAE}=\\sum_{l\\ge0}(\\gamma\\lambda)^l\\delta_{t+l}$，$\\lambda$ 在偏差-方差间滑动。

### 4. PPO 的截断目标

定义新旧策略概率比 $\\rho_t(\\theta)=\\frac{\\pi_\\theta(a_t\\mid s_t)}{\\pi_{\\theta_{old}}(a_t\\mid s_t)}$，PPO-Clip 目标：

$$L^{CLIP}(\\theta)=\\mathbb{E}_t\\Big[\\min\\big(\\rho_t \\hat A_t,\\ \\mathrm{clip}(\\rho_t,1-\\epsilon,1+\\epsilon)\\hat A_t\\big)\\Big]$$

$\\hat A_t>0$ 时比率超过 $1+\\epsilon$ 不再奖励（防止一步跳太远把优势动作调过头），$\\hat A_t<0$ 时低于 $1-\\epsilon$ 不再惩罚。配合 KL 惩罚、价值函数裁剪与熵正则，PPO 成为 RLHF 的默认算法。GRPO 的改动：同一 prompt 采一组 $\\{o_1..o_G\\}$ 回答，用组内均值/标准差归一化验证奖励当优势，扔掉 critic：$\\hat A_i=(R_i-\\mu_G)/\\sigma_G$。

### 5. 探索的形式化：UCB

对每个动作维护经验均值 $\\hat Q_a$ 与尝试次数 $n_a$，UCB1 选 $\\arg\\max_a \\hat Q_a+c\\sqrt{\\frac{\\ln t}{n_a}}$。置信半径来自 Hoeffding 不等式：以高概率真实均值落在 $\\hat Q_a\\pm\\sqrt{\\ln t/(2n_a)}$ 内，「对不确定性保持乐观」在有限回合下有 $O(\\sqrt{T})$ 遗憾界（bandit 情形）。深度 RL 里它常化为噪声注入与熵正则的直觉来源。`,
      markdownEn: `### 1. Returns and the Bellman expectation equation

The discounted return and its recursion:

$$G_t=\\sum_{k=0}^{\\infty}\\gamma^k r_{t+k}=r_t+\\gamma G_{t+1}$$

Taking conditional expectations on both sides gives the Bellman expectation equation for the value function:

$$V^\\pi(s)=\\sum_a \\pi(a\\mid s)\\sum_{s',r}P(s',r\\mid s,a)\\big[r+\\gamma V^\\pi(s')\\big]$$

The $Q$ version is analogous: $Q^\\pi(s,a)=\\mathbb{E}\\big[r+\\gamma\\sum_{a'}\\pi(a'\\mid s')Q^\\pi(s',a')\\big]$. For a fixed $\\pi$ this equation is **linear** (a linear system in the tabular case); value and policy iteration are precisely its fixed-point solvers.

### 2. Bellman optimality and Q-learning

Optimal values satisfy $V^*(s)=\\max_a\\mathbb{E}[r+\\gamma V^*(s')]$. With $Q^*$ in hand, the optimal policy is an argmax: $\\pi^*(s)=\\arg\\max_a Q^*(s,a)$ — exactly why "learn $Q$, skip the model" pays off. **The Q-learning update** ($\\alpha$ is the step size):

$$Q(s,a)\\leftarrow Q(s,a)+\\alpha\\big[r+\\gamma\\max_{a'}Q(s',a')-Q(s,a)\\big]$$

The bracket is the TD error $\\delta$. Read it as stochastic approximation against the target $r+\\gamma\\max Q'$; under tabular conditions (sufficient exploration, Robbins-Monro step sizes) it converges to $Q^*$. Using $\\max$ rather than the executed action is the root of off-policy learning: the update chases the greedy target while the behavior policy may explore. SARSA swaps $\\max$ for the actual $Q(s',a')$ and converges to the $Q^\\pi$ of the behavior policy.

### 3. The policy gradient theorem

Maximize $J(\\theta)=\\mathbb{E}_{\\tau\\sim\\pi_\\theta}[R(\\tau)]$ with $R(\\tau)=\\sum_t r_t$. Using $\\nabla p=p\\nabla\\log p$ (the log-derivative trick):

$$\\nabla_\\theta J=\\mathbb{E}_{\\tau\\sim\\pi_\\theta}\\Big[\\sum_{t}\\nabla_\\theta\\log\\pi_\\theta(a_t\\mid s_t)\\,G_t\\Big]$$

(In full form $G_t$ is $Q^{\\pi_\\theta}(s_t,a_t)$, and any action-independent baseline $b(s_t)$ may be subtracted without changing the expectation — the theoretical license for variance reduction.) REINFORCE plugs in sampled returns; Actor-Critic uses $\\hat A_t\\approx\\delta_t=r_t+\\gamma V(s_{t+1})-V(s_t)$, and GAE exponentially weights multi-step TD errors: $\\hat A_t^{GAE}=\\sum_{l\\ge0}(\\gamma\\lambda)^l\\delta_{t+l}$, with $\\lambda$ sliding along bias versus variance.

### 4. PPO's clipped objective

Define the new/old probability ratio $\\rho_t(\\theta)=\\frac{\\pi_\\theta(a_t\\mid s_t)}{\\pi_{\\theta_{old}}(a_t\\mid s_t)}$; the PPO-Clip objective is

$$L^{CLIP}(\\theta)=\\mathbb{E}_t\\Big[\\min\\big(\\rho_t \\hat A_t,\\ \\mathrm{clip}(\\rho_t,1-\\epsilon,1+\\epsilon)\\hat A_t\\big)\\Big]$$

When $\\hat A_t>0$ there is no further gain once the ratio exceeds $1+\\epsilon$ (don't over-credit an advantageous action in one leap); when $\\hat A_t<0$ no further gain below $1-\\epsilon$. With KL penalties, value clipping, and an entropy bonus, PPO became the default RLHF algorithm. GRPO's change of the guard: sample a group $\\{o_1..o_G\\}$ of answers per prompt, normalize verifiable rewards by the group's mean/standard deviation to get the advantage, and drop the critic entirely: $\\hat A_i=(R_i-\\mu_G)/\\sigma_G$.

### 5. Formalizing exploration: UCB

Maintain a sample mean $\\hat Q_a$ and pull count $n_a$ per action; UCB1 picks $\\arg\\max_a \\hat Q_a+c\\sqrt{\\frac{\\ln t}{n_a}}$. The confidence radius follows from Hoeffding's inequality: with high probability the true mean lies within $\\hat Q_a\\pm\\sqrt{\\ln t/(2n_a)}$. "Optimism in the face of uncertainty" admits an $O(\\sqrt{T})$ regret bound over finitely many rounds (bandit setting); in deep RL it usually degrades gracefully into the intuition behind noise injection and entropy bonuses.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `把网格世界画成一张热力图：每个格子按当前价值估计 $V(s)$ 着色，越接近终点越暖。

- **策略评估**：固定随机策略反复采样，观察价值估计如何从全零「波纹式」地从终点向外扩散——奖励信息只能逐格传播，这正是 Bellman 递归的可视化：$V^{new}(s)=r+\\gamma V^{old}(s')$。
- **Q-learning vs 随机游走**：开启 $\\varepsilon$-greedy 后，智能体先乱走（状态访问图均匀铺开），$Q$ 表逐渐在最短路径上刻出「沟槽」；把 $\\varepsilon$ 设为 0 立刻利用，能看到过早收敛到次优路径的现象。
- **TD vs MC**：同一回合下，MC 回报画出一条锯齿剧烈的曲线（一个采样点），TD 目标 $r+\\gamma V(s')$ 则贴近当前价值面小幅修正——直观呈现「方差换偏差」。
- **策略梯度**：把 $\\pi_\\theta(a\\mid s)$ 画成柱状图，正优势把对应柱子再抬高一截、负优势压低；基线的引入让所有柱子围绕零线抖动，抬升噪声显著减小。
- **折扣因子旋钮**：拖动 $\\gamma$ 从 0.1 到 0.99，价值热力图的影响半径随之收缩或扩张——短视的价值只在终点附近发亮，远视的价值能照亮整张地图。`,
      markdownEn: `Draw the gridworld as a heatmap: each tile colored by its current value estimate $V(s)$, warmer nearer the goal.

- **Policy evaluation**: fix a random policy and sample repeatedly; watch value estimates ripple outward from the goal, starting from all zeros — reward information propagates one tile at a time, a live rendering of the Bellman recursion $V^{new}(s)=r+\\gamma V^{old}(s')$.
- **Q-learning vs random walk**: with $\\varepsilon$-greedy on, the agent wanders first (the state-visitation map spreads evenly), and the $Q$ table gradually carves "gutters" along shortest paths; set $\\varepsilon=0$ to exploit immediately and you can see premature convergence to a suboptimal route.
- **TD vs MC**: on the same episode, the MC return plots a violently jagged curve (one sampled point) while the TD target $r+\\gamma V(s')$ nudges the current value surface with small corrections — variance traded for bias, made visible.
- **Policy gradients**: render $\\pi_\\theta(a\\mid s)$ as bars; a positive advantage lifts the corresponding bar, a negative one presses it down. Adding the baseline makes all bars jitter around the zero line and the lifts are visibly less noisy.
- **The discount dial**: drag $\\gamma$ from 0.1 to 0.99 and the heat map's radius of influence shrinks or expands — a myopic value glows only near the goal; a farsighted one lights up the whole map.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

# 网格世界: 4x4, (3,3) 是终点(+1); (1,1)(2,2) 是陷阱(-1, 终止)
# 动作 0/1/2/3 = 上下左右; 撞墙原地不动
G, A = 4, 4
goal, traps = (3, 3), {(1, 1), (2, 2)}
def step(s, a):
    ds = [(-1, 0), (1, 0), (0, -1), (0, 1)][a]
    s2 = (s[0] + ds[0], s[1] + ds[1])
    if not (0 <= s2[0] < G and 0 <= s2[1] < G):
        s2 = s                       # 撞墙
    r = 1.0 if s2 == goal else (-1.0 if s2 in traps else -0.04)
    done = s2 == goal or s2 in traps
    return s2, r, done

gamma, alpha, eps = 0.95, 0.2, 0.15
Q = np.zeros((G, G, A))
rng = np.random.default_rng(0)
S = [(i, j) for i in range(G) for j in range(G) if (i, j) not in traps | {goal}]

for ep in range(3000):                # 表格 Q-learning (off-policy)
    s = S[rng.integers(len(S))]       # 每回合随机起点
    while True:
        a = rng.integers(A) if rng.random() < eps else Q[s].argmax()
        s2, r, done = step(s, a)
        target = r + gamma * Q[s2].max() * (not done)   # max: 学贪婪策略
        Q[s][a] += alpha * (target - Q[s][a])           # TD 误差更新
        if done:
            break
        s = s2

print("学到的策略 (↑↓←→, G=终点, X=陷阱):")
mark = {0: "↑", 1: "↓", 2: "←", 3: "→"}
for i in range(G):
    row = ""
    for j in range(G):
        if (i, j) == goal:
            row += "G "
        elif (i, j) in traps:
            row += "X "
        else:
            row += mark[Q[i, j].argmax()] + " "
    print(row)
# 期望: 除陷阱格外, 所有格子都指向避开 (1,1)/(2,2) 的最短路径
\`\`\`

> 表格 Q-learning 到深度 RL 之间只差三件套：神经网络逼近 $Q$、经验回放、目标网络（DQN）；连续动作换 Actor-Critic/SAC，大模型后训练则把 $\\arg\\max$ 采样与序列级奖励接进 PPO/GRPO。生产级库选 CleanRL、Stable-Baselines3 或 trl。`,
      markdownEn: `\`\`\`python
import numpy as np

# Gridworld: 4x4, (3,3) is the goal (+1); (1,1)(2,2) are traps (-1, terminal)
# actions 0/1/2/3 = up/down/left/right; bumping a wall keeps you in place
G, A = 4, 4
goal, traps = (3, 3), {(1, 1), (2, 2)}
def step(s, a):
    ds = [(-1, 0), (1, 0), (0, -1), (0, 1)][a]
    s2 = (s[0] + ds[0], s[1] + ds[1])
    if not (0 <= s2[0] < G and 0 <= s2[1] < G):
        s2 = s                       # wall: stay put
    r = 1.0 if s2 == goal else (-1.0 if s2 in traps else -0.04)
    done = s2 == goal or s2 in traps
    return s2, r, done

gamma, alpha, eps = 0.95, 0.2, 0.15
Q = np.zeros((G, G, A))
rng = np.random.default_rng(0)
S = [(i, j) for i in range(G) for j in range(G) if (i, j) not in traps | {goal}]

for ep in range(3000):                # tabular Q-learning (off-policy)
    s = S[rng.integers(len(S))]       # random start each episode
    while True:
        a = rng.integers(A) if rng.random() < eps else Q[s].argmax()
        s2, r, done = step(s, a)
        target = r + gamma * Q[s2].max() * (not done)   # max: learn the greedy policy
        Q[s][a] += alpha * (target - Q[s][a])           # TD-error update
        if done:
            break
        s = s2

print("learned policy (up/down/left/right, G=goal, X=trap):")
mark = {0: "↑", 1: "↓", 2: "←", 3: "→"}
for i in range(G):
    row = ""
    for j in range(G):
        if (i, j) == goal:
            row += "G "
        elif (i, j) in traps:
            row += "X "
        else:
            row += mark[Q[i, j].argmax()] + " "
    print(row)
# Expect: every non-trap tile points along the shortest path avoiding (1,1)/(2,2)
\`\`\`

> Between tabular Q-learning and deep RL sit exactly three ingredients: a neural $Q$, experience replay, and a target network (DQN); for continuous actions switch to Actor-Critic/SAC, and LLM post-training wires $\\arg\\max$-free sampling with sequence-level rewards into PPO/GRPO. For production pick CleanRL, Stable-Baselines3, or trl.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **大模型后训练**：InstructGPT/ChatGPT 的 RLHF 三件套（SFT → 奖励模型 → PPO），Llama、Qwen、DeepSeek 等开源模型普遍采用 DPO/GRPO/PPO 变体做偏好对齐；RLVR 用数学答案、单元测试当奖励催生了 o1/R1 的「推理模型」范式，测试时扩展（test-time scaling）让「想得久」直接换「答得对」。
- **游戏与自我对弈**：AlphaZero 用 MCTS+价值网络在棋类自我对弈到超人水平；OpenAI Five、AlphaStar、Voyager 展示了高维观测与长时域信用分配的解决方案谱系。
- **机器人**：四足/人形运动控制（ETH ANYmal、Unitree 的 sim-to-real 策略）、机械臂灵巧操作、无人机穿越机竞速，主流配方是大规模仿真 + PPO + 域随机化。
- **自动驾驶与规划**：端到端驾驶策略（早期 Waymo/Tesla 实验、Comma.ai）、变道与汇入决策常用离线 RL + 安全约束；世界模型与 RL 结合是 2025 年具身智能热点。
- **系统与推荐**：Google 数据中心冷却（省 40% 电费）、芯片布局（AlphaChip 流片多代）、芯片光刻调度；推荐系统的长期用户价值优化本质是 off-policy 学习。
- **注意**：真实环境里 RL 样本昂贵、离线数据分布偏移大（CQL/IQL 等离线 RL 处理）、奖励设计不当会「钻空子」（reward hacking）——对齐场景里即「谄媚」。`,
      markdownEn: `- **LLM post-training**: InstructGPT/ChatGPT's RLHF pipeline (SFT → reward model → PPO); open models from Llama and Qwen to DeepSeek align with DPO/GRPO/PPO variants. RLVR — rewards from math answers and unit tests — birthed the o1/R1 "reasoning model" paradigm, where test-time scaling buys accuracy with longer thinking.
- **Games and self-play**: AlphaZero drives MCTS plus a value network to superhuman play through self-play; OpenAI Five, AlphaStar, and Voyager map the solution space for high-dimensional observations and long-horizon credit assignment.
- **Robotics**: quadruped and humanoid locomotion (ETH's ANYmal, Unitree's sim-to-real policies), dexterous manipulation, drone racing — the standard recipe is large-scale simulation + PPO + domain randomization.
- **Autonomous driving and planning**: end-to-end driving (early Waymo/Tesla experiments, Comma.ai), lane-change and merge decisions via offline RL with safety constraints; world models fused with RL are a hot 2025 embodied-AI direction.
- **Systems and recommendation**: Google data-center cooling (40% energy saved), chip floorplanning (AlphaChip has taped out multiple generations), lithography scheduling; optimizing long-run user value in recommenders is off-policy learning at heart.
- **Caveats**: real environments make samples expensive, offline data brings distribution shift (handled by offline RL methods such as CQL/IQL), and poorly specified rewards get gamed (reward hacking) — in alignment, that means sycophancy.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "rl2-q1",
          question: "Q-learning 被称为 off-policy 算法，根本原因是？",
          options: [
            "它使用经验回放缓冲区",
            "它的更新目标用 max Q(s′, a′) 指向贪婪策略，而行为策略可以是带探索的任意策略",
            "它不需要奖励信号",
            "它总是离线收集完数据再训练",
          ],
          correctIndex: 1,
          explanation:
            "off-policy 指「评估/改进的目标策略（贪婪）≠ 产生数据的策略（ε-greedy）」。TD 目标里对下一状态取 max 正是在向贪婪策略自举；回放缓冲区只是配套工程手段，SARSA 同样可以配回放但仍是 on-policy 目标。",
        },
        {
          id: "rl2-q2",
          question: "在策略梯度中给回报减去基线 b(s)（例如价值估计 V(s)），为什么不会引入偏差？",
          options: [
            "因为基线数值都很小，可以忽略",
            "因为对任意不依赖动作的 b(s)，E[∇log π(a|s)·b(s)] 在动作空间上恒为零",
            "因为基线会自动等于真实优势",
            "因为梯度会被 clip 截断",
          ],
          correctIndex: 1,
          explanation:
            "∑_a π(a|s)∇log π(a|s)·b(s) = b(s)·∑_a ∇π(a|s) = b(s)·∇∑_a π(a|s) = b(s)·∇1 = 0。期望不变、方差下降，这就是基线只许「不依赖动作」的原因；若 b 依赖 a（如用 Q(s,a)）就不再是无偏操作。",
        },
        {
          id: "rl2-q3",
          question: "PPO 的 clip 机制（把新旧策略比率限制在 1±ε）主要解决什么问题？",
          options: [
            "探索不足",
            "单次更新步幅过大导致策略突变、旧数据失效甚至训练崩溃",
            "奖励噪声",
            "显存占用过高",
          ],
          correctIndex: 1,
          explanation:
            "策略梯度用旧策略采的数据更新新策略，比率失控意味着在「过期分布」上做了过远外推。clip 用一阶方法近似信赖域：优势再大，比率越界后梯度归零，从而稳定多轮复用同批数据。GRPO 组内归一化解决的是优势估计，不是这个问题。",
        },
      ],
      quizEn: [
        {
          id: "rl2-q1",
          question: "Why is Q-learning called an off-policy algorithm?",
          options: [
            "Because it uses an experience replay buffer",
            "Its update target max Q(s′, a′) chases the greedy policy while the behavior policy may be any exploratory policy",
            "Because it needs no reward signal",
            "Because it always collects all data offline before training",
          ],
          correctIndex: 1,
          explanation:
            "Off-policy means the target being evaluated/improved (greedy) differs from the policy generating data (ε-greedy). Taking the max over next states bootstraps toward the greedy policy; replay is only supporting engineering — SARSA with the same buffer still carries an on-policy target.",
        },
        {
          id: "rl2-q2",
          question: "Why does subtracting a baseline b(s), such as V(s), from the return in policy gradients not introduce bias?",
          options: [
            "Because baselines are numerically negligible",
            "For any b(s) independent of the action, E[∇log π(a|s)·b(s)] is identically zero over the action space",
            "Because the baseline automatically equals the true advantage",
            "Because gradients get clipped anyway",
          ],
          correctIndex: 1,
          explanation:
            "∑_a π(a|s)∇log π(a|s)·b(s) = b(s)·∑_a ∇π(a|s) = b(s)·∇∑_a π(a|s) = b(s)·∇1 = 0. The expectation is unchanged while variance drops — hence the baseline must not depend on the action; a term like Q(s,a) would no longer be a bias-free shift.",
        },
        {
          id: "rl2-q3",
          question: "What problem does PPO's clipping of the new/old policy ratio to 1±ε mainly solve?",
          options: [
            "Insufficient exploration",
            "Update steps so large that the policy shifts abruptly, stale data misleads, and training collapses",
            "Reward noise",
            "Excessive memory usage",
          ],
          correctIndex: 1,
          explanation:
            "Policy gradients update a new policy using data from the old one; an uncontrolled ratio means extrapolating too far off an expired distribution. Clip approximates a trust region with a first-order method: however large the advantage, gradients vanish once the ratio exits the band, letting the same batch be reused safely for several epochs. GRPO's group normalization addresses advantage estimation, not this.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "RL 用 MDP $\\langle S,A,P,R,\\gamma\\rangle$ 描述序贯决策，学习目标是最大化折扣回报 $G_t=\\sum\\gamma^k r_{t+k}$；核心难点是延迟奖励下的信用分配。",
        "价值函数满足 Bellman 自洽方程；已知模型用动态规划，无模型时蒙特卡洛（无偏）与时序差分（自举）互补，Q-learning 用 $\\max$ 目标做到 off-policy。",
        "策略梯度定理 $\\nabla J=\\mathbb{E}[\\nabla\\log\\pi_\\theta(a\\mid s)\\,Q^{\\pi}]$ 直接优化参数化策略；基线与优势函数控方差，Actor-Critic 用 TD 误差 $\\delta$ 当优势。",
        "DQN 靠经验回放 + 目标网络稳定深度 $Q$ 学习；探索靠 $\\varepsilon$-greedy、UCB、熵正则。",
        "PPO 截断比率近似信赖域，是 RLHF 的引擎；RLVR/GRPO 让可验证奖励催生推理模型——RL 已成为大模型能力解锁的关键一环。",
      ],
      itemsEn: [
        "RL frames sequential decisions as an MDP $\\langle S,A,P,R,\\gamma\\rangle$ and maximizes the discounted return $G_t=\\sum\\gamma^k r_{t+k}$; delayed-reward credit assignment is the core difficulty.",
        "Value functions obey self-consistent Bellman equations; with a model use dynamic programming, and without one Monte Carlo (unbiased) and temporal difference (bootstrapped) complement each other, while Q-learning's $\\max$ target makes it off-policy.",
        "The policy gradient theorem $\\nabla J=\\mathbb{E}[\\nabla\\log\\pi_\\theta(a\\mid s)\\,Q^{\\pi}]$ optimizes parameterized policies directly; baselines and advantages tame variance, and Actor-Critic uses the TD error $\\delta$ as the advantage.",
        "DQN stabilizes deep $Q$-learning with experience replay plus a target network; exploration runs on $\\varepsilon$-greedy, UCB, and entropy regularization.",
        "PPO's clipped ratio approximates a trust region and powers RLHF; RLVR/GRPO turn verifiable rewards into reasoning models — RL is now a key lever for unlocking large-model capability.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "强化学习站在优化与概率两块地基上：策略梯度是随机梯度下降在期望上的推广，TD 误差是回归目标的时序版。它与大模型的交汇处是 RLHF 与预训练-微调范式；世界模型则试图给 RL 装上「想象力」以减少真实交互——两者在 Dreamer 系与 2025 年具身智能浪潮中正加速融合。",
      markdownEn:
        "Reinforcement learning stands on optimization and probability: policy gradients generalize stochastic gradient descent to expectations, and TD errors are regression targets with a time index. Its meeting point with large models is RLHF and the pretraining–fine-tuning paradigm; world models try to give RL an \"imagination\" that cuts real-world interaction — the two are merging fast through the Dreamer line and the 2025 embodied-AI wave.",
      relatedNodes: ["frontier-rl", "ai-rlhf", "frontier-world-models", "math-optimization", "math-probability"],
    },
  ],
};
