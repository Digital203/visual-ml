import type { Course } from "@/lib/types";

export const sgdCourse: Course = {
  slug: "stochastic-gradient-descent",
  moduleId: "dl-fundamentals",
  order: 303,
  title: "SGD, Momentum and Adam",
  titleZh: "随机梯度下降、动量与 Adam",
  tagline: "用小批量的嘈杂梯度，走出又大又快的收敛路",
  taglineEn: "Noisy mini-batch gradients, taken fast — with momentum and adaptive steps",
  description:
    "为什么现代深度学习故意用「更差」的梯度：批量/随机/小批量三者的偏差—方差—算力权衡，噪声如何帮助逃离鞍点，动量与 Nesterov 的物理直觉，RMSProp 与 Adam 的自适应步长及偏差修正推导，AdamW、学习率调度与 batch size 缩放经验。",
  descriptionEn:
    "Why deep learning deliberately uses \"worse\" gradients: the bias–variance–compute tradeoff of BGD/SGD/mini-batch, how noise helps escape saddle points, the physics of momentum and Nesterov, derivations of RMSProp/Adam including bias correction, plus AdamW, learning-rate schedules, and batch-size scaling rules of thumb.",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  nodeIds: ["dl-sgd", "dl-adam"],
  prerequisites: ["dl-gradient-descent"],
  widgets: ["gradient-descent"],
  accent: "#7a3fc4",
  glyph: "⇃",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能写出 BGD、SGD、Mini-batch 三者的更新式，并从估计的**偏差、方差、单步算力**三个维度比较取舍。",
        "证明小批量梯度是总体梯度的**无偏估计** $\\mathbb{E}[\\nabla L_B] = \\nabla L$，并说明方差按 $\\sigma^2/B$ 衰减意味着什么。",
        "理解噪声为何不是敌人：它如何把点从鞍点与狭窄峡谷里踢出去，而不是只停在最近的驻点。",
        "掌握动量 $v_t = \\beta v_{t-1} + g_t$ 的重球类比与等效学习率 $\\frac{\\eta}{1-\\beta}$，以及 Nesterov「先看一步再撞」的改进。",
        "能推导 Adam 的一阶/二阶矩更新与偏差修正 $\\hat{m}_t = m_t/(1-\\beta_1^t)$ 的来源，并解释 AdamW 为什么要把权重衰减从梯度里拆出来。",
        "会选用学习率调度（warmup + cosine/linear decay）与 batch size 线性缩放法则。",
      ],
      itemsEn: [
        "Write the updates for BGD, SGD, and mini-batch and compare them along **bias, variance, and per-step compute**.",
        "Prove the mini-batch gradient is an **unbiased estimator**, $\\mathbb{E}[\\nabla L_B] = \\nabla L$, and explain what variance shrinking like $\\sigma^2/B$ implies in practice.",
        "Understand why noise is not the enemy: how it kicks iterates out of saddle points and narrow valleys instead of parking them at the nearest stationary point.",
        "Master the heavy-ball analogy of $v_t = \\beta v_{t-1} + g_t$ and its effective learning rate $\\frac{\\eta}{1-\\beta}$, plus Nesterov's \"look one step ahead\" refinement.",
        "Derive Adam's first/second moment updates and where bias correction $\\hat{m}_t = m_t/(1-\\beta_1^t)$ comes from, and explain why AdamW pulls weight decay out of the gradient.",
        "Choose learning-rate schedules (warmup + cosine/linear decay) and apply the linear batch-size scaling rule.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要 SGD？",
      markdown: `如果梯度下降是「下山」，最聪明的走法似乎是每次看清整座山的形状（全量梯度）再走一步。但深度学习让这条路彻底破产：一个 LLaMA 级模型的训练集有 $10^{13}$ 量级的 token，算一次全量梯度要过完整份数据，而整个训练需要几万次更新——两者相乘是天文数字，永远跑不完。

于是我们做了一个在数学上看起来「降级」、在实践中却碾压一切的决定：**随机抽一小批样本，用它们的平均梯度代替真正的梯度**。这在直觉上是荒谬的——一小批 $512$ 个样本给出的方向，可能和真实方向差得很远，你怎么敢照着它走？

答案是三件事的联合作用。**第一，无偏**：小批量梯度的期望恰好等于全量梯度，所以每次走的「平均方向」是对的，误差只是随机抖动，正负会自行抵消。**第二，算力账压倒一切**：同样算力预算下，SGD 可以走十万步嘈杂的路，BGD 只能走十步精确的路；而下山靠的是「总位移」，不是「单步精度」。**第三，噪声本身有治疗作用**：高维损失面里真正困住点的不是局部极小，而是一大片梯度接近零、某些方向上凸某些方向上凹的**鞍点**；确定性的 BGD 会精确地停在上面，而随机噪声会把它踢下去。这就是为什么大模型训练里没人想用「完美梯度」。

剩下的问题是：既然梯度是吵的，怎么走才能又快又稳？这就是动量（累积历史方向，抑制横抖、放大纵冲）与 Adam（逐参数自适应步长）解决的问题，也是 Adam、AdamW 成为现代默认优化器的原因。`,
      markdownEn: `If gradient descent is "walking downhill", the clever move looks like studying the whole mountain's shape (the full-batch gradient) before each step. Deep learning bankrupts that plan: an LLaMA-scale model has on the order of $10^{13}$ training tokens, so one exact gradient costs a pass over all of it, and training needs tens of thousands of updates — a product far beyond any budget.

So we make a decision that looks like a downgrade on paper yet dominates in practice: **sample a small batch and use its average gradient as the gradient**. Intuitively this is absurd — the direction from $512$ samples may point far from the true one. How dare you walk by it?

Three things answer that. **First, unbiasedness**: the expected mini-batch gradient exactly equals the full gradient, so the average direction of every step is right and the error is mere jitter that cancels. **Second, the compute ledger wins**: for the same budget SGD takes a hundred thousand noisy steps while BGD takes ten precise ones — and downhill progress is measured in total displacement, not per-step accuracy. **Third, noise is therapeutic**: what actually traps iterates in high-dimensional loss surfaces is not local minima but the vast plateau of **saddle points**, flat in some directions and curved in others. Deterministic BGD parks there precisely; random noise kicks it out. That is why nobody training big models wants a "perfect" gradient.

What remains is: given noisy gradients, how do you walk both fast and stable? That is what momentum (accumulate history, damp sideways jitter, amplify consistent descent) and Adam (per-parameter adaptive steps) solve — and why Adam and AdamW became the modern defaults.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**先理解噪声。** 想象你蒙着眼在真正的山上找谷底，脚下的地面就是损失面。全梯度下降像穿冰刀：完全顺着最陡方向滑，遇到一条两侧陡峭的山谷，你会在两侧之间来回横跳（震荡），而沿谷底的推进慢得可怜——因为谷底方向的分量被陡峭方向的震荡吃掉了。SGD 像穿普通登山靴：每一步都有随机误差，反而让你在谷底方向上「蹭」出一点横向位移。更关键的是，遇到一片几乎平坦、只有一个方向微微下凹的台地（鞍点），冰刀会精确地停在原地，靴子却会被抖动一点点推离，随后顺着凹方向滑下去。高维空间里鞍点数量远超真正的局部极小，这个差别是决定性的。

**再理解动量。** 把优化器换成一颗**在山谷里滚下的重铁球**。球有两块冰刀都没有的本事：

- **抵消抖动**：两侧来回弹时，方向每步翻转，累积的速度自然互相抵掉；
- **累积优势**：谷底方向上梯度号不变，速度越滚越大，于是能冲上小土包、冲过平坦区，走直线而不是 zigzag。

这就是动量。学习率 $\\eta$ 相当于坡度，$\\beta$ 相当于球的**质量与惯性**：$\\beta$ 越大球越重，能积累的速度上限越高（约 $\\frac{\\eta}{1-\\beta}$，$\\beta=0.9$ 时等于把步长放大十倍），代价是刹车距离变长，容易冲过头。$\\beta$ 取 $0.99$ 时球重到稍有噪声就一路狂奔到对面山坡，这是实践中最常见的「动量过大」翻车。

Nesterov 的改进只有一句话：**先看一步再撞**。普通动量在当前位置测梯度，然后带着旧速度冲出去；Nesterov 先沿着当前速度探到「将要到达的地方」，在那里测梯度再把方向修正回来。相当于球提前用余光看到前方的上坡，早点开始刹车，因此在陡峭地形里震荡显著减小。

**最后是自适应步长。** 不同参数的「地形尺度」差异巨大：Embedding 层里罕见词的行几乎没有梯度更新，而常见词每步都在动；Transformer 的残差分支与 FFN 的梯度量级也能差几个数量级。用同一个学习率就像要求一个班用同一副眼镜。RMSProp 记住「这个参数最近梯度有多大」，长期大就缩小步长、长期小就放大步长，把各方向的进展速率拉平；Adam = 这个逐参数缩放 + 动量的方向平滑，是两招的合体。`,
      markdownEn: `**First, understand the noise.** Picture yourself blindfolded on a real mountain, the ground being the loss surface. Full-batch descent is wearing ice skates: it slides perfectly along the steepest direction, so in a valley with steep walls it ricochets from wall to wall (oscillation) while crawling along the valley floor — the valley-floor component is swallowed by the sideways bouncing. SGD wears ordinary hiking boots: every step carries random error, and that error actually shuffles you forward along the valley floor. More importantly, on a nearly flat plateau that dips in only one direction (a saddle point), skates stop exactly in place, while boots get jiggled off it and then slide down the concave direction. Saddle points vastly outnumber true local minima in high dimensions, and that difference is decisive.

**Then understand momentum.** Replace the optimizer with a **heavy iron ball rolling down the valley**. The ball has two talents the skates lack:

- **Cancelling jitter**: when it ricochets between the walls, the direction flips every step, so accumulated velocity self-cancels;
- **Compounding advantage**: along the valley floor the gradient keeps its sign, so speed grows, letting the ball climb small humps and cross flat stretches in a straight line instead of zigzagging.

That is momentum. The learning rate $\\eta$ is the slope; $\\beta$ is the ball's **mass and inertia**. Bigger $\\beta$ means a heavier ball with a higher speed ceiling (about $\\frac{\\eta}{1-\\beta}$, i.e. ten-fold steps at $\\beta=0.9$) and a longer braking distance, so overshoot is the price. At $\\beta=0.99$ the ball is so heavy that a hint of noise sends it careening up the far slope — the most common "momentum too high" failure in practice.

Nesterov's improvement is one sentence: **look one step before you bump**. Plain momentum measures the gradient where it stands and then charges off with the old velocity; Nesterov first peeks at where its current velocity is taking it, measures the gradient *there*, and corrects the course. It is the ball catching the uphill ahead in its peripheral vision and starting to brake earlier, which markedly reduces oscillation on steep terrain.

**Finally, adaptive steps.** Parameters differ wildly in "terrain scale": rows of an embedding table for rare tokens almost never update while common tokens move every step, and a Transformer's residual branches can differ from its FFN by orders of magnitude in gradient magnitude. One shared learning rate is like prescribing the same glasses for a whole class. RMSProp remembers "how large this parameter's gradients have been lately", shrinking steps where they are big and enlarging them where they are tiny, leveling progress across directions. Adam is that per-parameter scaling fused with momentum's direction smoothing — both tricks at once.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**BGD / SGD / Mini-batch**：分别用全部、一个、$B$ 个样本的梯度。BGD 无噪声但每步最贵、易停在鞍点；SGD 方差最大、每步最便宜、噪声最有帮助；Mini-batch 是工程折中（$B=32$ 到数千）。",
        "**无偏性**：$\\mathbb{E}[\\nabla L_B] = \\nabla L$，所以期望意义上仍朝正确的最陡下降方向走；代价是方差，且方差按 $\\sigma^2/B$ 随批量衰减——这解释了「加大 batch 后必须相应加大学习率」。",
        "**噪声的作用**：帮助逃离鞍点与尖锐极小、偏向落入平坦极小（经验上泛化更好）；但也意味着 loss 曲线必然毛糙，不能凭单点抖动判断收敛。",
        "**动量（Heavy-ball）**：$v_t = \\beta v_{t-1} + g_t$，$\\theta \\leftarrow \\theta - \\eta v_t$；累积同号梯度、抵消异号抖动，等效学习率约 $\\frac{\\eta}{1-\\beta}$。",
        "**Nesterov（NAG）**：在 $\\theta - \\beta v_{t-1}$ 这个「前瞻点」上求梯度，提前刹车，震荡更小。",
        "**RMSProp**：$s_t = \\rho s_{t-1} + (1-\\rho) g_t^2$，更新 $\\theta \\leftarrow \\theta - \\frac{\\eta}{\\sqrt{s_t}+\\epsilon} g_t$，逐参数把步长归一化到同一量级。",
        "**Adam**：动量 + RMSProp，$m_t = \\beta_1 m_{t-1} + (1-\\beta_1) g_t$，$v_t = \\beta_2 v_{t-1} + (1-\\beta_2) g_t^2$，并用 $\\hat{m}_t = \\frac{m_t}{1-\\beta_1^t}$、$\\hat{v}_t = \\frac{v_t}{1-\\beta_2^t}$ 修正初期偏零的偏差；默认 $\\beta_1=0.9, \\beta_2=0.999$。",
        "**AdamW**：把权重衰减改成 $\\theta \\leftarrow \\theta - \\eta\\big(\\frac{\\hat{\\eta}\\hat{m}_t}{\\sqrt{\\hat{v}_t}+\\epsilon} + \\lambda\\theta\\big)$，即解耦衰减，正则强度不再被自适应分母扭曲；Transformer/LLM 的默认选择。",
        "**学习率调度**：warmup（初期 $\\hat{v}$ 噪声大、步子先小）+ 后段 cosine 或 linear 衰减（末期降噪精修）。",
        "**Batch 缩放经验**：batch 乘 $k$ 倍，学习率约乘 $k$（线性缩放）或 $\\sqrt{k}$（较保守）；大 batch 需配 warmup，过大则进入「临界 batch」以上区域，泛化下降。",
      ],
      itemsEn: [
        "**BGD / SGD / Mini-batch**: gradients from all, one, or $B$ samples. BGD is noise-free, most expensive per step, and parks on saddles; SGD has maximal variance, the cheapest step, and the most useful noise; mini-batch is the engineering compromise ($B$ from 32 to thousands).",
        "**Unbiasedness**: $\\mathbb{E}[\\nabla L_B] = \\nabla L$, so in expectation each step still follows the true steepest-descent direction; the price is variance, which decays like $\\sigma^2/B$ — which is exactly why a bigger batch calls for a bigger learning rate.",
        "**What noise buys**: escape from saddle points and sharp minima, a bias toward flat minima (empirically better generalization); it also means loss curves are inherently jagged, so single-point wiggles do not indicate convergence.",
        "**Momentum (heavy-ball)**: $v_t = \\beta v_{t-1} + g_t$, $\\theta \\leftarrow \\theta - \\eta v_t$; accumulates same-sign gradients, cancels opposite-sign jitter, effective learning rate about $\\frac{\\eta}{1-\\beta}$.",
        "**Nesterov (NAG)**: evaluate the gradient at the lookahead point $\\theta - \\beta v_{t-1}$, brake earlier, oscillate less.",
        "**RMSProp**: $s_t = \\rho s_{t-1} + (1-\\rho) g_t^2$, update $\\theta \\leftarrow \\theta - \\frac{\\eta}{\\sqrt{s_t}+\\epsilon} g_t$, normalizing each parameter's step to a common scale.",
        "**Adam**: momentum + RMSProp with $m_t = \\beta_1 m_{t-1} + (1-\\beta_1) g_t$ and $v_t = \\beta_2 v_{t-1} + (1-\\beta_2) g_t^2$, correcting the early zero-bias via $\\hat{m}_t = \\frac{m_t}{1-\\beta_1^t}$ and $\\hat{v}_t = \\frac{v_t}{1-\\beta_2^t}$; defaults $\\beta_1=0.9, \\beta_2=0.999$.",
        "**AdamW**: decoupled decay, $\\theta \\leftarrow \\theta - \\eta\\big(\\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t}+\\epsilon} + \\lambda\\theta\\big)$, so regularization strength is no longer distorted by the adaptive denominator; the default for Transformers and LLMs.",
        "**LR schedules**: warmup (early $\\hat{v}$ estimates are noisy, so start with small steps) plus cosine or linear decay later (denoise and refine at the end).",
        "**Batch-scaling rules**: multiply the learning rate by about $k$ (linear rule) or $\\sqrt{k}$ (conservative) when the batch grows $k$-fold; large batches need warmup, and beyond the critical batch size generalization degrades.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 三种梯度与它们的统计量

总体损失 $L(\\theta) = \\frac{1}{n}\\sum_{i=1}^{n} \\ell(\\theta; z_i)$。三种估计量：

$$g^{\\text{BGD}} = \\frac{1}{n}\\sum_{i=1}^n \\nabla\\ell(\\theta;z_i), \\qquad g^{\\text{SGD}} = \\nabla\\ell(\\theta; z_i), \\qquad g^{B} = \\frac{1}{B}\\sum_{i\\in \\mathcal{B}} \\nabla\\ell(\\theta; z_i)$$

**无偏性**。设 $G_i = \\nabla\\ell(\\theta;z_i)$ 为随机变量（$z_i$ 从数据分布抽取），批量 $\\mathcal{B}$ 独立同分布地取 $B$ 个：

$$\\mathbb{E}[g^B] = \\frac{1}{B}\\sum_{i\\in\\mathcal{B}} \\mathbb{E}[G_i] = \\frac{1}{B}\\cdot B\\,\\nabla L = \\nabla L$$

**方差**。由独立性，

$$\\mathrm{Var}(g^B) = \\frac{1}{B^2}\\sum_{i\\in\\mathcal{B}}\\mathrm{Var}(G_i) = \\frac{\\sigma^2}{B}$$

标准差按 $1/\\sqrt{B}$ 收缩。要对方差减半，需要把 batch 翻四倍——**这是「batch 增大收益递减」的定量来源**，也是临界 batch size 概念的动机。

**算力对比**。若样本总量为 $n$、batch 为 $B$，则「遍历一遍数据（一个 epoch）」需要 $n/B$ 步。SGD 的每步方差大但步数多 $B$ 倍：在等算力（等样本数）预算下比较，BGD 只走 $1$ 步，SGD 走 $n$ 步。经验结论是：除了凸二次这类简单问题，多数任务的「等算力收敛速度」由步数主导，因此小 batch 通常更快逼近好的解。

### 2. 动量与等效学习率

$$v_t = \\beta v_{t-1} + g_t, \\qquad \\theta_t = \\theta_{t-1} - \\eta v_t$$

展开递推（设 $v_0 = 0$）：

$$v_t = \\sum_{k=0}^{t} \\beta^{k} g_{t-k}$$

即它是历史梯度的**指数加权平均**，权重为 $\\beta^k$，有效记忆窗口约 $\\frac{1}{1-\\beta}$ 步。**若梯度恒定为 $g$**（比如一段坡度不变的斜坡），稳态速度为

$$v^{\\ast} = \\lim_{t\\to\\infty}\\sum_{k=0}^{t}\\beta^k g = \\frac{g}{1-\\beta} \\;\\Rightarrow\\; \\Delta\\theta = -\\frac{\\eta}{1-\\beta}\\, g$$

所以动量的等效学习率是 $\\frac{\\eta}{1-\\beta}$：$\\beta=0.9$ 时步长被放大 $10$ 倍。这提醒我们加动量后常要**调小** $\\eta$，否则等效步长失控。反过来，方向反复翻转的分量（$g$ 与 $-g$ 交替）在求和中互相抵消，这正是抑制震荡的机制。

**Nesterov** 写成先前瞻再修正：

$$\\tilde{\\theta} = \\theta_{t-1} - \\beta v_{t-1}, \\quad v_t = \\beta v_{t-1} + \\nabla L(\\tilde{\\theta}), \\quad \\theta_t = \\theta_{t-1} - \\eta v_t$$

相比普通动量，它把「测量位置」前移一步，等价于在更新中加入 $\\beta(v_{t-1}-v_{t-2})$ 的额外修正，起到阻尼作用；对二次目标可证明 NAG 的收敛半径优于同参数重球法。

### 3. Adam 与偏差修正

$$m_t = \\beta_1 m_{t-1} + (1-\\beta_1) g_t, \\qquad v_t = \\beta_2 v_{t-1} + (1-\\beta_2) g_t^2, \\qquad m_0 = v_0 = 0$$

$m_t, v_t$ 是 $g_t, g_t^2$ 的指数移动平均（EMA）。**为什么要修正**：把递推展开并对真实的 $g$ 取期望，

$$\\mathbb{E}[m_t] = \\mathbb{E}\\Big[(1-\\beta_1)\\sum_{k=1}^{t} \\beta_1^{\\,t-k} g_k\\Big] = \\big(1 - \\beta_1^{\\,t}\\big)\\,\\mathbb{E}[g] = (1-\\beta_1^t)\\,\\mathbb{E}[g_t]$$

（这里假设各步梯度期望近似相等。）也就是说 $m_t$ 天生**偏小**了因子 $(1-\\beta_1^t)$：$t=1$ 时 $\\mathbb{E}[m_1] = (1-\\beta_1)\\mathbb{E}[g]$，只有真值的 $10\\%$。若不修正，起步阶段步长被系统性压低、Adam 表现远差于 SGD——这正是「Adam 前期很慢」的历史原因。除以 $1-\\beta_1^t$ 即得无偏估计：

$$\\hat{m}_t = \\frac{m_t}{1-\\beta_1^{\\,t}}, \\qquad \\hat{v}_t = \\frac{v_t}{1-\\beta_2^{\\,t}}$$

（严格说 $\\mathbb{E}[\\hat{v}_t] = \\mathbb{E}[g^2]$，而 $\\sqrt{\\hat v_t}$ 因 Jensen 不等式对 $\\sqrt{\\mathbb{E}[g^2]}$ 仍有轻微偏差，实践中可忽略。）更新式：

$$\\theta_t = \\theta_{t-1} - \\eta\\,\\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\epsilon}$$

分母把梯度归一化成「多少个标准差」的量纲，因此更新幅度天然约在 $\\eta$ 附近，这也是 Adam 对学习率尺度不敏感、能容忍参数间梯度量级悬殊的原因（同时 $\\epsilon$ 也保证 $g=0$ 的稀疏参数不会炸出巨步）。

### 4. AdamW：为什么解耦权重衰减

若把 L2 直接加进损失，$g_t \\mathrel{+}= \\lambda\\theta$，则这一项同样进入 $m_t, v_t$，自适应分母 $\\sqrt{\\hat v_t}$ 会把它「归一化掉」：梯度本来就大的参数，正则实际被削弱；梯度小的参数则被过度正则。AdamW 改为直接改参数：

$$\\theta_t = \\theta_{t-1} - \\eta\\Big(\\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t}+\\epsilon} + \\lambda \\theta_{t-1}\\Big)$$

使衰减强度恰好是 $\\eta\\lambda$，与梯度尺度无关，正则强度变得可预测。此外，**SGD + 动量** 搭配显式 weight decay 与 AdamW 在 Transformer 上表现接近，但在稀疏梯度、Embedding 场景 AdamW 明显更稳，这也是 LLM 预训练普遍用 AdamW（$\\beta_2=0.95$、$\\epsilon=10^{-8}$、warmup 后 cosine 衰减到峰值的 $10\\%$）的原因。

### 5. 学习率与 batch size 的缩放

批量的方差贡献 $\\sigma^2/B$ 提示：要让「每次更新的信噪比」保持不变，当 $B$ 乘 $k$ 时应让更新幅度乘 $k$，即 $\\eta \\to k\\eta$（**线性缩放**，Goyal 等人 2017）。但线性缩放在 $B$ 超过临界值后失效——此时梯度噪声已小于目标函数本身的曲率限制，再放大学习率只会发散，经验上转用 $\\eta \\propto \\sqrt{k}$ 更稳。大 batch 还需 warmup：前期 $\\hat v_t$ 估计未稳定，直接以大步长起步是发散的常见原因。`,
      markdownEn: `### 1. The three gradient estimators and their statistics

Total loss $L(\\theta) = \\frac{1}{n}\\sum_{i=1}^{n} \\ell(\\theta; z_i)$. The three estimators:

$$g^{\\text{BGD}} = \\frac{1}{n}\\sum_{i=1}^n \\nabla\\ell(\\theta;z_i), \\qquad g^{\\text{SGD}} = \\nabla\\ell(\\theta; z_i), \\qquad g^{B} = \\frac{1}{B}\\sum_{i\\in \\mathcal{B}} \\nabla\\ell(\\theta; z_i)$$

**Unbiasedness.** Let $G_i = \\nabla\\ell(\\theta;z_i)$ be a random variable (with $z_i$ drawn from the data distribution) and let the batch $\\mathcal{B}$ draw $B$ i.i.d. samples:

$$\\mathbb{E}[g^B] = \\frac{1}{B}\\sum_{i\\in\\mathcal{B}} \\mathbb{E}[G_i] = \\frac{1}{B}\\cdot B\\,\\nabla L = \\nabla L$$

**Variance.** By independence,

$$\\mathrm{Var}(g^B) = \\frac{1}{B^2}\\sum_{i\\in\\mathcal{B}}\\mathrm{Var}(G_i) = \\frac{\\sigma^2}{B}$$

so the standard deviation shrinks like $1/\\sqrt{B}$: halving the variance takes a four-fold batch. **This is the quantitative reason batch-size gains saturate**, and the origin of the critical-batch-size notion.

**Compute accounting.** With $n$ samples and batch $B$, one epoch takes $n/B$ steps. SGD has higher per-step variance but $B$ times as many steps. Under an equal-compute (equal-sample) budget, BGD takes a single step while SGD takes $n$. Empirically, except on simple problems such as convex quadratics, convergence at equal compute is dominated by step count, so small batches usually reach a good solution faster.

### 2. Momentum and the effective learning rate

$$v_t = \\beta v_{t-1} + g_t, \\qquad \\theta_t = \\theta_{t-1} - \\eta v_t$$

Unrolling with $v_0 = 0$:

$$v_t = \\sum_{k=0}^{t} \\beta^{k} g_{t-k}$$

i.e. an **exponentially weighted average** of past gradients with weights $\\beta^k$ and an effective memory horizon of about $\\frac{1}{1-\\beta}$ steps. **If the gradient is constant $g$** (a constant-slope ramp), the steady-state velocity is

$$v^{\\ast} = \\lim_{t\\to\\infty}\\sum_{k=0}^{t}\\beta^k g = \\frac{g}{1-\\beta} \\;\\Rightarrow\\; \\Delta\\theta = -\\frac{\\eta}{1-\\beta}\\, g$$

so momentum's effective learning rate is $\\frac{\\eta}{1-\\beta}$: at $\\beta=0.9$ the step is ten times larger. Note the practical corollary — after adding momentum you often need to **lower** $\\eta$, or the effective step runs away. Conversely, components whose sign keeps flipping ($g$ and $-g$ alternating) cancel inside the sum, which is precisely the oscillation-damping mechanism.

**Nesterov** measures one step ahead:

$$\\tilde{\\theta} = \\theta_{t-1} - \\beta v_{t-1}, \\quad v_t = \\beta v_{t-1} + \\nabla L(\\tilde{\\theta}), \\quad \\theta_t = \\theta_{t-1} - \\eta v_t$$

Relative to plain momentum it moves the measurement point forward by one step, equivalent to adding a damping correction $\\beta(v_{t-1}-v_{t-2})$; for quadratic objectives NAG is provably better-conditioned than the heavy-ball method at equal parameters.

### 3. Adam and bias correction

$$m_t = \\beta_1 m_{t-1} + (1-\\beta_1) g_t, \\qquad v_t = \\beta_2 v_{t-1} + (1-\\beta_2) g_t^2, \\qquad m_0 = v_0 = 0$$

$m_t, v_t$ are exponentially weighted moving averages (EMA) of $g_t$ and $g_t^2$. **Why correct them**: unroll the recursion and take expectations against the true gradient,

$$\\mathbb{E}[m_t] = \\mathbb{E}\\Big[(1-\\beta_1)\\sum_{k=1}^{t} \\beta_1^{\\,t-k} g_k\\Big] = \\big(1 - \\beta_1^{\\,t}\\big)\\,\\mathbb{E}[g] = (1-\\beta_1^t)\\,\\mathbb{E}[g_t]$$

(assuming the per-step gradient means are roughly equal). So $m_t$ starts **too small** by the factor $(1-\\beta_1^t)$: at $t=1$, $\\mathbb{E}[m_1] = (1-\\beta_1)\\mathbb{E}[g]$, only $10\\%$ of the truth. Without correction the first steps are systematically undersized and Adam trails SGD badly — the historical reason "Adam is slow at the start". Dividing by $1-\\beta_1^t$ restores unbiasedness:

$$\\hat{m}_t = \\frac{m_t}{1-\\beta_1^{\\,t}}, \\qquad \\hat{v}_t = \\frac{v_t}{1-\\beta_2^{\\,t}}$$

(Strictly, $\\mathbb{E}[\\hat{v}_t] = \\mathbb{E}[g^2]$, and $\\sqrt{\\hat v_t}$ keeps a small Jensen gap against $\\sqrt{\\mathbb{E}[g^2]}$, negligible in practice.) The update is

$$\\theta_t = \\theta_{t-1} - \\eta\\,\\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\epsilon}$$

The denominator puts gradients in units of "how many standard deviations", so updates naturally sit near $\\eta$ in magnitude. That is why Adam is insensitive to the overall gradient scale and tolerant of wildly mismatched per-parameter magnitudes, and why $\\epsilon$ also prevents sparse parameters with $g=0$ from taking giant steps.

### 4. AdamW: why decouple weight decay

If L2 is added to the loss, $g_t \\mathrel{+}= \\lambda\\theta$, that term flows into $m_t$ and $v_t$ too, and the adaptive denominator $\\sqrt{\\hat v_t}$ partly normalizes it away: parameters with large gradients get under-regularized while small-gradient parameters get over-regularized. AdamW instead modifies the parameters directly:

$$\\theta_t = \\theta_{t-1} - \\eta\\Big(\\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t}+\\epsilon} + \\lambda \\theta_{t-1}\\Big)$$

so the decay strength is exactly $\\eta\\lambda$, independent of gradient scale and therefore predictable. Also, **SGD with momentum** plus explicit weight decay can match AdamW on Transformers, but AdamW is markedly more stable with sparse gradients and embeddings — which is why LLM pretraining standardly uses AdamW ($\\beta_2=0.95$, $\\epsilon=10^{-8}$, warmup then cosine decay to $10\\%$ of the peak).

### 5. Scaling learning rate with batch size

Since the variance contribution is $\\sigma^2/B$, keeping the signal-to-noise ratio per update constant suggests scaling the update magnitude by $k$ when $B$ grows $k$-fold, i.e. $\\eta \\to k\\eta$ (**linear scaling**, Goyal et al. 2017). Linear scaling fails beyond the critical batch size, where gradient noise is already smaller than the objective's curvature limit and larger steps only diverge; empirically $\\eta \\propto \\sqrt{k}$ is safer there. Large batches also need warmup: starting at full step size while $\\hat v_t$ is still an unstable estimate is a classic cause of divergence.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `可视化里有一个等高线地形（损失曲面）与一个正在下山的优化器小球，等高线的疏密就是曲率的大小。

在**狭长山谷**里对比不同优化器最直观。纯梯度下降（无动量）的小球几乎垂直于等高线来回穿越谷底，走出一条密集的锯齿轨迹，每步的实际推进只占步长的一小部分；开启动量后，横向分量被累积速度抵消，轨迹立刻变成顺着谷底的一条平滑曲线，同样的步长跑到更远的地方。把动量 $\\beta$ 推得太高，小球会在谷底越摆越大地甩出去，甚至跳到对面更高的等高线上——那是等效学习率 $\\frac{\\eta}{1-\\beta}$ 失控的样子。

在**鞍点 / 平坦台地**上，把梯度噪声调到零，小球会精确停在鞍点不动；引入噪声后它会先原地颤抖，再沿那个唯一凹下去的方向滑走。这正是「噪声帮助逃离鞍点」的直接演示。

切到**病态曲率**地形（某个方向极陡、另一个方向极平）：SGD 小球在陡方向被反复弹回；RMSProp/Adam 的小球因为分母把各方向的步长归一化，轨迹明显更直、更靠近直线指向最优解。最后把学习率拉到发散的临界值附近：小球每一步跳得比上一步更远，损失曲线指数上飞——记得此时先加 warmup 再判断是否是优化器的问题。`,
      markdownEn: `The visualization shows a contour map (the loss surface), where contour density encodes curvature, and a ball rolling under some optimizer.

Contrasting optimizers in a **narrow valley** is the most direct lesson. Plain gradient descent crosses the valley floor perpendicular to the contours again and again, tracing a dense sawtooth in which only a small fraction of each step advances along the valley. Turn on momentum and the sideways component is cancelled by accumulated velocity: the trajectory becomes a smooth curve following the valley floor, reaching much farther per step. Push $\\beta$ too high and the ball swings ever wider across the valley, even hopping onto a higher contour on the far side — that is the effective learning rate $\\frac{\\eta}{1-\\beta}$ running away.

On a **saddle point / flat plateau**, set the gradient noise to zero and the ball stops exactly at the saddle; restore the noise and it trembles in place, then slides off along the single concave direction. That is "noise escapes saddle points", demonstrated directly.

Switch to an **ill-conditioned** surface (one direction extremely steep, another nearly flat): the SGD ball is bounced back and forth along the steep axis, while RMSProp/Adam normalize step sizes per direction, so their path is visibly straighter and closer to the direct line to the optimum. Finally, raise the learning rate toward its divergence threshold: each hop lands farther than the last and the loss curve takes off exponentially — and remember to add warmup before blaming the optimizer.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "gradient-descent",
      markdown:
        "在梯度下降实验台里先切到「狭长山谷」曲面，把学习率从 $0.001$ 逐步加大到发散：记录三个临界点——开始出现明显锯齿、动量把轨迹拉直、以及突然发散的门槛。然后固定学习率，把优化器在 SGD / 动量 / Nesterov / RMSProp / Adam 之间切换，比较它们到达谷底所需的步数与轨迹形状：SGD 抖动最大，动量把锯齿抚平，Adam 的轨迹最直但对学习率最不敏感（这也意味着它不会用「减小步长」来警告你）。接着切到「鞍点」曲面，把噪声强度调到 0 看小球如何精确卡住，再逐步加大噪声，观察它被踢出去的时刻。最后做一组 batch size 对照：把 batch 乘 4、同时把学习率乘 4，观察轨迹几乎重合；只放大 batch 而不放大学习率，则收敛明显变慢——这就是线性缩放法则的实验版本。",
      markdownEn:
        "In the gradient-descent bench, start on the narrow-valley surface and raise the learning rate from $0.001$ upward until it diverges, noting three thresholds: where the sawtooth first appears, where momentum straightens the path, and where it suddenly blows up. Then freeze the learning rate and switch among SGD / momentum / Nesterov / RMSProp / Adam, comparing steps-to-the-bottom and trajectory shape: SGD jitters most, momentum irons out the sawtooth, Adam's path is the straightest and it barely signals mis-tuning (which also means it will not warn you by slowing down). Next pick the saddle-point surface, set the noise to zero to watch the ball stick exactly at the saddle, then raise the noise to catch the moment it gets kicked out. Finally run a batch-size control: multiply the batch by 4 and the learning rate by 4 together and the trajectories nearly coincide; scale only the batch and convergence visibly slows — the linear scaling rule, observed.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

def rosenbrock(w):                                # 病态曲率测试函数
    x, y = w
    return (1 - x) ** 2 + 100 * (y - x ** 2) ** 2

def grad_rosenbrock(w, rng=None, noise=0.0):
    x, y = w
    g = np.array([-2 * (1 - x) - 400 * x * (y - x ** 2), 200 * (y - x ** 2)])
    if noise:                                     # 模拟小批量的梯度噪声
        g = g + rng.normal(0, noise, size=g.shape)
    return g

# ---- 四种优化器：接口统一为 step(params, grad) ----
def sgd(lr):
    def step(p, g):
        return p - lr * g
    return step

def momentum(lr, beta=0.9):
    v = 0
    def step(p, g):
        nonlocal v
        v = beta * v + g                          # 累积历史梯度
        return p - lr * v
    return step

def rmsprop(lr, rho=0.99, eps=1e-8):
    s = 0
    def step(p, g):
        nonlocal s
        s = rho * s + (1 - rho) * g ** 2          # 梯度平方的 EMA
        return p - lr * g / (np.sqrt(s) + eps)    # 逐参数归一化
    return step

def adam(lr, b1=0.9, b2=0.999, eps=1e-8, wd=0.0):
    m = v = 0
    t = 0
    def step(p, g):
        nonlocal m, v, t
        t += 1
        m = b1 * m + (1 - b1) * g                 # 一阶矩
        v = b2 * v + (1 - b2) * g ** 2            # 二阶矩
        m_hat = m / (1 - b1 ** t)                 # 偏差修正，关键
        v_hat = v / (1 - b2 ** t)
        upd = m_hat / (np.sqrt(v_hat) + eps)
        return p - lr * (upd + wd * p)            # wd 项即 AdamW 的解耦衰减
    return step

def run(step_fn, w0, steps=200, noise=0.0, seed=0, every=40):
    rng = np.random.default_rng(seed)
    w, losses = np.array(w0, dtype=float), []
    for t in range(steps):
        w = step_fn(w, grad_rosenbrock(w, rng, noise))
        losses.append(rosenbrock(w))
        if t % every == 0 or t == steps - 1:      # 打印损失轨迹
            print(f"  step {t:4d}  loss={losses[-1]:.3e}")
    return losses[-1]

w0 = [-1.0, 1.0]
for name, fn in [("SGD", sgd(0.0005)),
                 ("Momentum", momentum(0.0005, 0.9)),
                 ("RMSProp", rmsprop(0.01)),
                 ("Adam", adam(0.05)),
                 ("AdamW", adam(0.05, wd=1e-3))]:
    print(f"\\n=== {name} (noise=0) ===")
    run(fn, w0, steps=400, every=100)

print("\\n=== 噪声下的 Adam（模拟 batch=32） ===")
run(adam(0.05), w0, steps=200, noise=0.5, every=50)
print("\\n=== 等效学习率: eta/(1-beta) ===")
for beta in [0.0, 0.5, 0.9, 0.99]:
    print(f"  beta={beta}: 等效步长放大 {1/(1-beta):.1f} 倍")
\`\`\`

> 实际使用 \`torch.optim.AdamW(model.parameters(), lr=3e-4, betas=(0.9, 0.95), weight_decay=0.1)\`，配 \`get_cosine_schedule_with_warmup\`；大模型训练还要用 \`foreach=True\`/\`fused=True\` 或 \`bitsandbytes\` 的 8-bit Adam 省显存，并给 bias/LayerNorm 关掉 weight decay。调参顺序经验：先调 SGD+momentum 找到「学习率—稳定性」的真实边界，再切 AdamW（通常取 SGD 最优学习率的 $1/10$ 左右），比直接盲调 Adam 更快也更少踩坑。`,
      markdownEn: `\`\`\`python
import numpy as np

def rosenbrock(w):                                # ill-conditioned test function
    x, y = w
    return (1 - x) ** 2 + 100 * (y - x ** 2) ** 2

def grad_rosenbrock(w, rng=None, noise=0.0):
    x, y = w
    g = np.array([-2 * (1 - x) - 400 * x * (y - x ** 2), 200 * (y - x ** 2)])
    if noise:                                     # simulate mini-batch gradient noise
        g = g + rng.normal(0, noise, size=g.shape)
    return g

# ---- four optimizers, unified interface step(params, grad) ----
def sgd(lr):
    def step(p, g):
        return p - lr * g
    return step

def momentum(lr, beta=0.9):
    v = 0
    def step(p, g):
        nonlocal v
        v = beta * v + g                          # accumulate past gradients
        return p - lr * v
    return step

def rmsprop(lr, rho=0.99, eps=1e-8):
    s = 0
    def step(p, g):
        nonlocal s
        s = rho * s + (1 - rho) * g ** 2          # EMA of squared gradients
        return p - lr * g / (np.sqrt(s) + eps)    # per-parameter normalization
    return step

def adam(lr, b1=0.9, b2=0.999, eps=1e-8, wd=0.0):
    m = v = 0
    t = 0
    def step(p, g):
        nonlocal m, v, t
        t += 1
        m = b1 * m + (1 - b1) * g                 # first moment
        v = b2 * v + (1 - b2) * g ** 2            # second moment
        m_hat = m / (1 - b1 ** t)                 # bias correction, essential
        v_hat = v / (1 - b2 ** t)
        upd = m_hat / (np.sqrt(v_hat) + eps)
        return p - lr * (upd + wd * p)            # the wd term is AdamW's decoupled decay
    return step

def run(step_fn, w0, steps=200, noise=0.0, seed=0, every=40):
    rng = np.random.default_rng(seed)
    w, losses = np.array(w0, dtype=float), []
    for t in range(steps):
        w = step_fn(w, grad_rosenbrock(w, rng, noise))
        losses.append(rosenbrock(w))
        if t % every == 0 or t == steps - 1:      # print the loss trajectory
            print(f"  step {t:4d}  loss={losses[-1]:.3e}")
    return losses[-1]

w0 = [-1.0, 1.0]
for name, fn in [("SGD", sgd(0.0005)),
                 ("Momentum", momentum(0.0005, 0.9)),
                 ("RMSProp", rmsprop(0.01)),
                 ("Adam", adam(0.05)),
                 ("AdamW", adam(0.05, wd=1e-3))]:
    print(f"\\n=== {name} (noise=0) ===")
    run(fn, w0, steps=400, every=100)

print("\\n=== Adam under noise (simulating batch=32) ===")
run(adam(0.05), w0, steps=200, noise=0.5, every=50)
print("\\n=== effective learning rate: eta/(1-beta) ===")
for beta in [0.0, 0.5, 0.9, 0.99]:
    print(f"  beta={beta}: step size amplified {1/(1-beta):.1f}x")
\`\`\`

> In practice use \`torch.optim.AdamW(model.parameters(), lr=3e-4, betas=(0.9, 0.95), weight_decay=0.1)\` with \`get_cosine_schedule_with_warmup\`; large-scale training also wants \`foreach=True\`/\`fused=True\` or bitsandbytes' 8-bit Adam to save memory, and weight decay switched off for biases and LayerNorm parameters. Tuning order of thumb: first find the real "learning rate versus stability" boundary with SGD+momentum, then switch to AdamW at roughly $1/10$ of that best learning rate — faster and far less painful than blind Adam sweeps.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **LLM 与大模型预训练**：几乎清一色 AdamW + warmup（几百到几千步）+ cosine 衰减到峰值的 $10\\%$，$\\beta_2$ 常从 $0.999$ 降到 $0.95$ 以抑制大 batch 下二阶矩的过度平滑；学习率峰值随模型规模下调（$10^{18}$ token 级常取 $1$–$3\\times10^{-4}$）。优化器状态占两份参数显存，由此催生了 8-bit Adam、Adafactor（丢弃二阶矩的行/列因子分解）、以及把 Adam 状态 offload 到 CPU 的做法。
- **CV 与大规模分类**：ResNet 类主干至今仍常用 SGD+momentum 0.9 + weight decay $10^{-4}$ + 分段常数衰减，因为它在临界 batch 以下的泛化常优于 Adam；ImageNet 大 batch 训练用线性缩放 + warmup（Goyal 法则）把 batch 拉到 $32k$。
- **推荐与稀疏 Embedding**：样本到达顺序极不均匀，Adagrad/AdaGrad 族、FTRL、以及「稠密部分用 AdamW、稀疏部分用专用稀疏优化器」的分域配置是标准做法。
- **强化学习与元学习**：MAML 等双层优化对梯度噪声极敏感，常用一阶近似；RL 的回报噪声大，倾向小学习率 + 大 batch + 强 warmup。
- **注意事项**：loss 曲线的毛刺来自 batch 噪声，判断收敛要看滑动平均或验证集；换 batch size 必须同步改学习率并加 warmup，否则要么发散要么白跑；$\\epsilon$ 在梯度极小的场景（fp16 训练、稀疏梯度）过小会引起步长爆炸，必要时提到 $10^{-6}$；监控 $\\|\\hat m_t\\|/\\sqrt{\\hat v_t}$（约等于更新幅度与学习率之比）是排查「优化器不动」最快的手段。`,
      markdownEn: `- **LLM and large-scale pretraining**: overwhelmingly AdamW with warmup (hundreds to thousands of steps) and cosine decay to $10\\%$ of the peak; $\\beta_2$ is often lowered from $0.999$ to $0.95$ to stop the second moment from over-smoothing at large batch, and the peak LR drops as models grow (typically $1$–$3\\times10^{-4}$ at the $10^{18}$-token scale). Optimizer states cost two parameter-sized buffers, motivating 8-bit Adam, Adafactor (a row/column factorization that discards the full second moment), and CPU offload of Adam states.
- **CV and large-scale classification**: ResNet-class backbones still commonly use SGD + momentum 0.9 + weight decay $10^{-4}$ + step decay, since below the critical batch size its generalization often beats Adam; ImageNet large-batch runs reach $32k$ with the linear scaling rule plus warmup (Goyal et al.).
- **Recommendation and sparse embeddings**: arrival order is highly non-uniform, so Adagrad-family and FTRL are standard, along with split configs — AdamW for dense parameters, a dedicated sparse optimizer for embedding tables.
- **Reinforcement learning and meta-learning**: bilevel methods such as MAML are extremely noise-sensitive and often use first-order approximations; RL's return noise pushes toward small learning rates, large batches, and heavy warmup.
- **Caveats**: loss-curve spikes are batch noise, so judge convergence from a running average or the validation set; changing batch size demands a matching learning-rate change plus warmup or you get either divergence or wasted compute; an $\\epsilon$ that is too small (fp16 training, sparse gradients) can explode step sizes, so raise it toward $10^{-6}$ when needed; and monitoring $\\|\\hat m_t\\|/\\sqrt{\\hat v_t}$ (essentially the update-to-learning-rate ratio) is the fastest way to diagnose "the optimizer isn't moving".`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "sg-q1",
          question: "关于小批量梯度 g_B 的统计性质，下列正确的是？",
          options: [
            "有偏，且方差随 batch 线性增大",
            "无偏：E[g_B] = ∇L，且方差为 σ²/B，随 batch 增大按 1/B 缩小",
            "无偏，且方差与 batch 无关",
            "有偏，但方差比全量梯度更小",
          ],
          correctIndex: 1,
          explanation:
            "由样本独立同分布，E[g_B] = (1/B)·B·∇L = ∇L，方向期望正确；Var(g_B) = σ²/B，故标准差按 1/√B 收缩，方差减半需要 batch 翻四倍，这正是加大 batch 收益递减的原因。",
        },
        {
          id: "sg-q2",
          question: "使用动量系数 β 的动量法，在梯度恒定时等效学习率约为多少？",
          options: [
            "η，与 β 无关",
            "η·β",
            "η/(1 − β)，β=0.9 时相当于把步长放大 10 倍",
            "η·(1 − β)",
          ],
          correctIndex: 2,
          explanation:
            "把 v_t = βv_{t−1} + g 展开成指数加权和，稳态速度 = g/(1−β)，故 Δθ = −η/(1−β)·g。加动量后通常需要把 η 调小，否则会因等效步长过大而震荡发散。",
        },
        {
          id: "sg-q3",
          question: "Adam 中的偏差修正 m̂ = m/(1 − β₁ᵗ) 为什么必需？",
          options: [
            "因为 m 初值为零，导致前期 E[m_t] = (1 − β₁ᵗ)·E[g] 系统性偏小，不修正会让起步阶段步长被压低",
            "为了让梯度方差为零",
            "为了消除对权重衰减的影响",
            "因为学习率必须随训练步数单调递增",
          ],
          correctIndex: 0,
          explanation:
            "对递推展开取期望得 E[m_t] = (1 − β₁ᵗ)E[g]，t=1 时只有真值的 (1−β₁)。除以 (1−β₁ᵗ) 才恢复无偏，v 同理；这正是早期 Adam 起步极慢的历史问题的解法。",
        },
      ],
      quizEn: [
        {
          id: "sg-q1",
          question: "Which statement about the mini-batch gradient g_B is correct?",
          options: [
            "It is biased, and its variance grows linearly with the batch size",
            "It is unbiased: E[g_B] = ∇L, and its variance is σ²/B, shrinking like 1/B as the batch grows",
            "It is unbiased, and its variance is independent of the batch size",
            "It is biased, but its variance is smaller than the full-batch gradient's",
          ],
          correctIndex: 1,
          explanation:
            "With i.i.d. samples, E[g_B] = (1/B)·B·∇L = ∇L, so the expected direction is right; Var(g_B) = σ²/B, so the standard deviation shrinks like 1/√B and halving the variance takes a four-fold batch — the reason larger batches saturate in value.",
        },
        {
          id: "sg-q2",
          question: "With momentum coefficient β, what is the effective learning rate when the gradient is constant?",
          options: [
            "η, independent of β",
            "η·β",
            "η/(1 − β), which at β=0.9 amplifies the step 10-fold",
            "η·(1 − β)",
          ],
          correctIndex: 2,
          explanation:
            "Unrolling v_t = βv_{t−1} + g gives an exponentially weighted sum with steady-state velocity g/(1−β), hence Δθ = −η/(1−β)·g. After adding momentum you usually need to lower η or face oscillation and divergence from an oversized effective step.",
        },
        {
          id: "sg-q3",
          question: "Why is Adam's bias correction m̂ = m/(1 − β₁ᵗ) necessary?",
          options: [
            "Because m starts at zero, making E[m_t] = (1 − β₁ᵗ)·E[g] systematically too small early on, which would suppress the first steps",
            "To make the gradient variance zero",
            "To cancel the effect of weight decay",
            "Because the learning rate must increase monotonically with the step count",
          ],
          correctIndex: 0,
          explanation:
            "Unrolling the recursion gives E[m_t] = (1 − β₁ᵗ)E[g]; at t=1 it is only (1−β₁) of the truth. Dividing by (1−β₁ᵗ) restores unbiasedness, and likewise for v — this is the fix for Adam's historically slow start.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "小批量梯度是**无偏**估计：$\\mathbb{E}[\\nabla L_B] = \\nabla L$，方差 $\\sigma^2/B$。方向期望正确、单步精度差，但等算力下步数碾压全量，这正是 SGD 系胜出的根本原因。",
        "噪声有治疗作用：高维损失面的主要陷阱是鞍点，确定性梯度会精确停住，噪声把点踢出去；同时噪声偏向平坦极小。所以不要用「完美梯度」换心安。",
        "动量 $v_t=\\beta v_{t-1}+g_t$ 是历史梯度的指数加权平均，抵消异号抖动、累积同号方向，等效学习率 $\\frac{\\eta}{1-\\beta}$（$\\beta=0.9$ 放大十倍，加动量后常需调小 $\\eta$）；Nesterov 在前瞻点测梯度以提前刹车。",
        "Adam = 动量 + RMSProp + 偏差修正：$m_t,v_t$ 初值为零使 $\\mathbb{E}[m_t]=(1-\\beta_1^t)\\mathbb{E}[g]$，故必须除以 $1-\\beta_i^t$；分母使更新幅度天然约等于 $\\eta$。",
        "AdamW 把 weight decay 从梯度移到参数更新里，使正则强度为 $\\eta\\lambda$ 且不被自适应分母扭曲；配 warmup + cosine 衰减、batch 缩放（线性或 $\\sqrt{k}$）与 $\\beta_2$ 下调，是当代大模型的默认配方。",
      ],
      itemsEn: [
        "The mini-batch gradient is an **unbiased** estimator: $\\mathbb{E}[\\nabla L_B] = \\nabla L$ with variance $\\sigma^2/B$. Each step is imprecise but the expected direction is right, and at equal compute it wins on step count — the real reason SGD-family methods prevail.",
        "Noise is therapeutic: the dominant trap in high-dimensional surfaces is the saddle point, where deterministic gradients park exactly and noise kicks iterates free, while also biasing toward flat minima. Do not trade noise away for peace of mind.",
        "Momentum $v_t=\\beta v_{t-1}+g_t$ is an exponentially weighted average of past gradients: it cancels sign-flipping jitter, compounds consistent descent, and has effective learning rate $\\frac{\\eta}{1-\\beta}$ (10x at $\\beta=0.9$, so lower $\\eta$ afterwards); Nesterov measures at the lookahead point to brake earlier.",
        "Adam = momentum + RMSProp + bias correction: since $m_t,v_t$ start at zero, $\\mathbb{E}[m_t]=(1-\\beta_1^t)\\mathbb{E}[g]$, so dividing by $1-\\beta_i^t$ is mandatory; the denominator makes update magnitude naturally about $\\eta$.",
        "AdamW moves weight decay from the gradient into the parameter update, giving strength $\\eta\\lambda$ immune to the adaptive denominator; with warmup + cosine decay, batch/LR scaling, and a lowered $\\beta_2$ it is today's default recipe for large models.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课是梯度下降一课的「工程化续集」：那里推导了梯度方向与学习率的稳定性条件 $\\eta < 2/L$，这里把它搬到噪声环境并加上动量与自适应缩放。优化器只是决定沿损失面怎么走，而损失面的形状由损失函数、归一化层与正则化共同塑造——BatchNorm 常常能显著改善曲率的病态条件，这也是它早年「让训练更快」的一个更可信解释；Dropout 与权重衰减则与优化器交互，需要分别调整。学习率调度与 batch 缩放的经验则来自大规模训练的集体实践，属于「稳定知识层」中的工程共识。",
      markdownEn:
        "This lesson is the engineering sequel to gradient descent: there we derived the gradient direction and the stability condition $\\eta < 2/L$; here we move it into a noisy world and bolt on momentum and adaptive scaling. The optimizer only decides how you traverse the loss surface, while the surface's shape is co-authored by the loss function, normalization layers, and regularization — BatchNorm markedly improves ill conditioning, which is the more credible explanation for its early reputation as a speedup. Dropout and weight decay interact with the optimizer and must be tuned jointly. The scheduling and batch-scaling rules come from collective large-scale practice and count as engineering consensus in the stable layer.",
      relatedCourses: ["neural-network", "backpropagation", "regularization-dropout", "normalization-techniques"],
      relatedNodes: ["dl-sgd", "dl-adam", "dl-gradient-descent", "math-optimization", "dl-loss"],
    },
  ],
};
