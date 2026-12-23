import type { Course } from "@/lib/types";

export const perceptronCourse: Course = {
  slug: "perceptron",
  moduleId: "dl-fundamentals",
  order: 301,
  title: "The Perceptron and Activation Functions",
  titleZh: "感知机与激活函数",
  tagline: "从一枚会出错的神经元，到让网络变非线性的开关",
  taglineEn: "From one error-driven neuron to the switch that makes networks nonlinear",
  description:
    "回到神经网络的最小单元：Rosenblatt 感知机如何用误分类驱动权重更新、为什么单层感知机学不会 XOR，以及激活函数全家福（Sigmoid/tanh/ReLU/Leaky ReLU/GELU/SiLU）的性质对比与选择指南。",
  descriptionEn:
    "Back to the smallest unit of a neural network: how Rosenblatt's perceptron lets misclassification drive weight updates, why a single layer can never learn XOR, and a comparative guide to the activation family (sigmoid/tanh/ReLU/Leaky ReLU/GELU/SiLU).",
  difficulty: "beginner",
  estimatedMinutes: 30,
  nodeIds: ["dl-perceptron", "dl-activations"],
  prerequisites: ["logistic-regression"],
  widgets: ["sigmoid-lab"],
  accent: "#7a3fc4",
  glyph: "①",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能写出感知机的前向计算与「误分类驱动」的更新法则 $w \\leftarrow w + \\eta (y - \\hat{y}) x$，并解释它与逻辑回归梯度下降的关系。",
        "理解感知机收敛定理的条件与代价：只在数据线性可分时收敛，且步数上界取决于间隔 $\\gamma$。",
        "能用 XOR 反例证明「单个线性判定单元」的能力天花板，并说明多层 + 非线性为何能突破它。",
        "对比 Sigmoid、tanh、ReLU、Leaky ReLU、GELU、SiLU 的导数形状、饱和性与死神经元问题，形成选型直觉。",
        "在 sigmoid-lab 实验中亲手观察饱和区梯度消失与激活函数曲线族。",
      ],
      itemsEn: [
        "Write the perceptron's forward computation and its misclassification-driven update $w \\leftarrow w + \\eta (y - \\hat{y}) x$, and explain how it relates to logistic-regression gradient descent.",
        "Understand the conditions and the price of the perceptron convergence theorem: it converges only on linearly separable data, and its step bound depends on the margin $\\gamma$.",
        "Use the XOR counterexample to prove the ceiling of a single linear decision unit, and explain why depth plus nonlinearity breaks through it.",
        "Compare sigmoid, tanh, ReLU, Leaky ReLU, GELU, and SiLU in derivative shape, saturation, and dead-neuron behavior, and build a selection intuition.",
        "Watch vanishing gradients in saturation zones and the whole activation family in the sigmoid-lab experiment.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么从这里开始？",
      markdown: `今天所有深度网络的复杂度，都是把同一个极简单元重复堆叠再堆叠的结果。这个单元就是感知机：**加权求和，加上一个分档判断**。1958 年 Rosenblatt 提出它时，「机器能学习」这个念头正是从这一行更新法则开始的。

理解它有两个不可替代的价值：

- **它是唯一能被完整证明的学习模型**。感知机收敛定理给出了「一定会学会」的充分条件和「最多需要多少步」的定量上界，这种确定性在深度学习里极为罕见，也是理解后续一切收敛性讨论的原点。
- **它的失败定义了深度学习**。Minsky 与 Papert 用 XOR 指出单层感知机的天花板，神经网络研究因此跌入第一个寒冬；而破解方案——多层结构加非线性激活——就是今天每个 Transformer 的骨架。你每天用的 GELU、SiLU，正是为了让这条路走得更稳而被反复改进的产物。

换句话说，激活函数不是一个可选的细节，它是「线性天花板」与「非线性表达力」之间的那道闸门。选错激活函数，网络会安静地死掉：梯度为零，参数不再更新，损失曲线平坦得像一条直线。`,
      markdownEn: `Every bit of complexity in today's deep networks is the result of stacking one ultra-simple unit over and over. That unit is the perceptron: **a weighted sum, followed by a threshold decision**. When Rosenblatt proposed it in 1958, the very idea that "a machine can learn" started from this single update rule.

Studying it has two irreplaceable payoffs:

- **It is the only learning model with a complete proof.** The perceptron convergence theorem gives sufficient conditions for "it will definitely learn" and a quantitative bound on "at most how many steps it takes" — a kind of certainty rarely found in deep learning, and the origin of every later discussion about convergence.
- **Its failure defined deep learning.** Minsky and Papert used XOR to expose the ceiling of a single-layer perceptron, plunging neural-network research into its first winter. The fix — multiple layers plus nonlinear activations — is the skeleton of every Transformer today. The GELU and SiLU you use daily were tuned precisely to make that path more stable.

In other words, the activation function is not an optional detail: it is the gate between "the linear ceiling" and "nonlinear expressiveness". Choose it badly and the network dies quietly — gradients go to zero, parameters stop updating, and the loss curve flattens into a straight line.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把感知机想成一个**只会点头或摇头的评委**。他手里有一份评分表 $w$（每个特征一个权重）和一个底线 $b$。看完样本后他只算一个分数 $z = w \\cdot x + b$：分数超过底线就举手说「是」，否则说「否」。

学习过程极其朴素，甚至有点笨：**只在判错的时候才改评分表**。

- 该说「是」却说成「否」（漏判）：说明给这类样本打的分偏低，于是把它的特征权重统统**加上**一点，$w \\leftarrow w + \\eta x$；
- 该说「否」却说成「是」（误判）：说明打分偏高，于是把权重统统**减去**一点，$w \\leftarrow w - \\eta x$；
- 判对了：什么都不做，绝不多事。

这就是「误分类驱动」。注意它的两个关键性格：**判对时梯度为零**，所以它不关心自己赢得多漂亮，只关心边界上的样本——这一点和 SVM 惊人地相似，而逻辑回归则要求「每个样本都被拉得更远一些」。

那它为什么不会把评分表改来改去却始终学不会？因为每次更新都让权重朝正确样本的方向偏一点。只要两类之间存在一条真正的分界线（哪怕勉强分开），每步更新与真边界的夹角都会缩小，有限步内必然站对。而 XOR 的悲剧在于：这样的分界线根本不存在，评委再怎么改评分表也只是原地打转——他缺的不是努力，是**换一种函数**的能力。`,
      markdownEn: `Think of a perceptron as a **judge who can only nod or shake his head**. He holds a scorecard $w$ (one weight per feature) and a baseline $b$. After looking at a sample he computes just one number, $z = w \\cdot x + b$: above the baseline he raises his hand and says "yes", otherwise "no".

Learning is plain, even a bit dumb: **he only revises the scorecard when he gets it wrong**.

- Should be "yes" but said "no" (a miss): his score for such samples is too low, so he **adds** to the weights of its features, $w \\leftarrow w + \\eta x$;
- Should be "no" but said "yes" (a false alarm): his score is too high, so he **subtracts**, $w \\leftarrow w - \\eta x$;
- Got it right: do nothing, never stir.

That is misclassification-driven learning. Note two decisive traits: **the gradient is zero whenever he is right**, so he does not care how big his margin of victory is, only about the samples on the boundary — strikingly similar to the SVM, whereas logistic regression insists that every sample be pushed a little further away.

Why does he not keep revising forever without learning? Each update tilts the weights a bit toward the correctly-labelled samples. As long as a genuine separating line exists between the classes (however narrow), every step shrinks the angle to the true boundary, so he must get it right within finitely many steps. The tragedy of XOR is that no such line exists at all: the judge can revise forever and only spin in place — what he lacks is not effort but the ability to **use a different kind of function**.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**感知机（Perceptron）**：$\\hat{y} = \\mathbb{1}[w \\cdot x + b > 0]$，输出硬性的 $\\pm1$ 判定，是最早的二分类线性模型。",
        "**误分类驱动更新**：仅当 $\\hat{y} \\neq y$ 时 $w \\leftarrow w + \\eta (y - \\hat{y}) x$，等价于把决策超平面朝误分类样本推一小步。",
        "**感知机收敛定理**：数据线性可分且间隔为 $\\gamma$、样本半径 $R$ 时，错误次数至多 $R^2/\\gamma^2$，与学习率无关。",
        "**线性天花板**：单个感知机只能画出一条直线/超平面，无法表达 XOR 这类「异或」结构；需多层加非线性。",
        "**Sigmoid**：$\\sigma(z)=1/(1+e^{-z})$，输出 $(0,1)$ 可解释为概率，但两端饱和，$\\sigma' = \\sigma(1-\\sigma) \\le 0.25$。",
        "**tanh**：零中心、输出 $(-1,1)$，$\\tanh'(0)=1$，梯度性质优于 Sigmoid，但同样饱和。",
        "**ReLU**：$\\max(0,z)$，正侧导数恒为 1，不饱和、计算极廉，但负侧梯度为 0，会造成**死神经元**。",
        "**Leaky ReLU / GELU / SiLU**：给负侧留一条活路。GELU $= z\\Phi(z)$ 平滑、按「重要性加权」保留信号，是 Transformer 标配；SiLU $= z\\sigma(z)$ 平滑且非单调。",
        "**激活函数选择**：不确定时用 ReLU 或 GELU；深层与 RNN 警惕饱和；出现大面积神经元失活时换 Leaky ReLU / GELU 并检查学习率与初始化。",
      ],
      itemsEn: [
        "**Perceptron**: $\\hat{y} = \\mathbb{1}[w \\cdot x + b > 0]$, a hard $\\pm1$ verdict — the earliest linear binary classifier.",
        "**Misclassification-driven update**: only when $\\hat{y} \\neq y$ do we set $w \\leftarrow w + \\eta (y - \\hat{y}) x$, which nudges the decision hyperplane toward the misclassified point.",
        "**Perceptron convergence theorem**: if the data is linearly separable with margin $\\gamma$ and sample radius $R$, the number of mistakes is at most $R^2/\\gamma^2$, independent of the learning rate.",
        "**Linear ceiling**: one perceptron draws a single line/hyperplane and cannot express XOR-like structure; you need depth plus nonlinearity.",
        "**Sigmoid**: $\\sigma(z)=1/(1+e^{-z})$ outputs $(0,1)$ and reads as a probability, but saturates at both ends: $\\sigma' = \\sigma(1-\\sigma) \\le 0.25$.",
        "**tanh**: zero-centered, output $(-1,1)$, $\\tanh'(0)=1$ — better gradients than sigmoid, yet equally saturating.",
        "**ReLU**: $\\max(0,z)$, derivative exactly 1 on the positive side, never saturating and dirt cheap to compute, but zero gradient on the negative side causes **dead neurons**.",
        "**Leaky ReLU / GELU / SiLU**: each leaves a lifeline on the negative side. GELU $= z\\Phi(z)$ is smooth and keeps signals weighted by importance, the Transformer default; SiLU $= z\\sigma(z)$ is smooth and non-monotonic.",
        "**Choosing an activation**: default to ReLU or GELU; beware saturation in deep stacks and RNNs; if many neurons go inactive, switch to Leaky ReLU / GELU and check learning rate and initialization.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 感知机更新法则与误分类条件

取标签 $y \\in \\{-1,+1\\}$，预测 $\\hat{y} = \\mathbb{1}[w \\cdot x + b \\ge 0]$（同样取 $\\pm1$）。误分类的充要条件是 $y\\,(w \\cdot x) \\le 0$。更新法则写成分段形式：

$$w \\leftarrow \\begin{cases} w + \\eta\\, y\\, x & \\text{if } y\\,(w \\cdot x) \\le 0 \\\\ w & \\text{otherwise} \\end{cases}$$

注意 $\\eta$ 完全可以吸收进 $x$ 的尺度，所以经典分析常取 $\\eta = 1$。它与逻辑回归梯度下降的形式一模一样：

$$\\nabla_w \\big[-\\log p(y|x)\\big] = -\\sigma(y\\,w\\cdot x)\\,y\\,x \\;\\propto\\; -y\\,x$$

差别只在系数：逻辑回归给**每个**样本都一个正比于 $\\sigma(yw\\cdot x)$ 的推力（判对也推，只是推得轻），感知机则把这个系数粗暴地取成「判对为 0、判错为 1」的阶跃。把 hinge loss $\\max(0, 1 - y\\,w\\cdot x)$ 的次梯度拿出来，得到的正是感知机更新——这也是它和 SVM 同源的原因。

### 2. 感知机收敛定理

设存在单位向量 $w^\\ast$ 与间隔 $\\gamma > 0$，使对所有样本 $y_i\\,(w^\\ast \\cdot x_i) \\ge \\gamma$，且 $\\|x_i\\| \\le R$。取 $\\eta = 1$，则任意一轮学习中的错误总数 $M$ 满足

$$M \\;\\le\\; \\frac{R^2}{\\gamma^2}$$

**证明思路（两夹一比）**：令 $w$ 为算法最终权重。

1. 每次错误使 $w \\cdot w^\\ast$ 至少增加 $\\gamma$，故 $w \\cdot w^\\ast \\ge M\\gamma$；
2. 每次错误使 $\\|w\\|^2$ 至多增加 $R^2$，故 $\\|w\\|^2 \\le MR^2$；
3. 由柯西不等式 $M\\gamma \\le w \\cdot w^\\ast \\le \\|w\\|\\,\\|w^\\ast\\| \\le \\sqrt{MR^2}$，两边平方得 $M \\le R^2/\\gamma^2$。

代价藏在 $\\gamma$ 里：数据只是「勉强可分」时 $\\gamma$ 极小，上界爆炸；不可分时则永不收敛（XOR 就是这个情形）。

### 3. 激活函数的公式与导数

$$\\sigma(z)=\\frac{1}{1+e^{-z}},\\quad \\sigma'(z)=\\sigma(z)\\big(1-\\sigma(z)\\big)\\le \\tfrac14$$

$$\\tanh(z)=\\frac{e^{z}-e^{-z}}{e^{z}+e^{-z}},\\quad \\tanh'(z)=1-\\tanh^2(z),\\quad \\tanh'(0)=1$$

$$\\mathrm{ReLU}(z)=\\max(0,z),\\quad \\mathrm{ReLU}'(z)=\\mathbb{1}[z>0]$$

$$\\mathrm{GELU}(z)=z\\,\\Phi(z),\\quad \\mathrm{GELU}'(z)=\\Phi(z)+z\\,\\phi(z)$$

其中 $\\Phi,\\phi$ 是标准正态的分布函数与密度。$z \\to -\\infty$ 时 GELU 单调下探到约 $-0.17$ 的极小值再回升，$z \\to +\\infty$ 时导数趋于 $1$——既保留负侧的梯度通路，又不像 Leaky ReLU 那样给负值固定的斜率。SiLU $= z\\sigma(z)$ 有类似的平滑形状，极小值约 $-0.278$。

### 4. 饱和区为什么致命

深层网络的梯度是逐层导数的乘积。若每层激活的导数上界为 $\\rho$，$L$ 层后梯度量级至多 $\\rho^L$：

$$\\left|\\frac{\\partial L}{\\partial W_1}\\right| \\propto \\prod_{l=1}^{L}\\big|\\phi'(z_l)\\big|$$

Sigmoid 的 $\\rho = 0.25$，代入得 $0.25^{L}$：$L=10$ 时约 $10^{-6}$，前层几乎学不到东西，这就是**梯度消失**。ReLU 在激活时导数恒为 $1$，把乘积中的这一项从 $0.25$ 提到 $1$，一次性缓解了消失问题；代价是负半轴的导数恰为 $0$：若某神经元的 $z = Wx + b$ 因一次过大的更新而长期为负，它对所有样本的输出与梯度都恒为常数，永远无法复活，即**死神经元**。经验上死区比例超过 $60\\%$ 就该怀疑学习率过大或初始化偏移。`,
      markdownEn: `### 1. The update rule and the misclassification condition

Take labels $y \\in \\{-1,+1\\}$ and prediction $\\hat{y} = \\mathbb{1}[w \\cdot x + b \\ge 0]$ (also $\\pm1$). A sample is misclassified exactly when $y\\,(w \\cdot x) \\le 0$. The update rule, written piecewise:

$$w \\leftarrow \\begin{cases} w + \\eta\\, y\\, x & \\text{if } y\\,(w \\cdot x) \\le 0 \\\\ w & \\text{otherwise} \\end{cases}$$

Since $\\eta$ can be absorbed into the scale of $x$, classical analyses simply set $\\eta = 1$. The rule has exactly the shape of logistic-regression gradient descent:

$$\\nabla_w \\big[-\\log p(y|x)\\big] = -\\sigma(y\\,w\\cdot x)\\,y\\,x \\;\\propto\\; -y\\,x$$

Only the coefficient differs: logistic regression gives **every** sample a push proportional to $\\sigma(yw\\cdot x)$ (even correct ones get pushed, just gently), whereas the perceptron crudely replaces that coefficient with a step function — 0 when right, 1 when wrong. Take the subgradient of the hinge loss $\\max(0, 1 - y\\,w\\cdot x)$ and you get precisely the perceptron update, which is why the two models share ancestry with the SVM.

### 2. The perceptron convergence theorem

Assume a unit vector $w^\\ast$ and a margin $\\gamma > 0$ with $y_i\\,(w^\\ast \\cdot x_i) \\ge \\gamma$ for all samples, and $\\|x_i\\| \\le R$. With $\\eta = 1$, the total number of mistakes $M$ in any single pass obeys

$$M \\;\\le\\; \\frac{R^2}{\\gamma^2}$$

**Proof sketch (squeeze from both sides).** Let $w$ be the final weight vector.

1. Each mistake increases $w \\cdot w^\\ast$ by at least $\\gamma$, so $w \\cdot w^\\ast \\ge M\\gamma$;
2. Each mistake increases $\\|w\\|^2$ by at most $R^2$, so $\\|w\\|^2 \\le MR^2$;
3. Cauchy–Schwarz gives $M\\gamma \\le w \\cdot w^\\ast \\le \\|w\\|\\,\\|w^\\ast\\| \\le \\sqrt{MR^2}$; squaring yields $M \\le R^2/\\gamma^2$.

The price hides in $\\gamma$: when the data is only barely separable, $\\gamma$ is tiny and the bound explodes; when it is not separable the algorithm never halts (XOR is exactly this case).

### 3. Activation formulas and derivatives

$$\\sigma(z)=\\frac{1}{1+e^{-z}},\\quad \\sigma'(z)=\\sigma(z)\\big(1-\\sigma(z)\\big)\\le \\tfrac14$$

$$\\tanh(z)=\\frac{e^{z}-e^{-z}}{e^{z}+e^{-z}},\\quad \\tanh'(z)=1-\\tanh^2(z),\\quad \\tanh'(0)=1$$

$$\\mathrm{ReLU}(z)=\\max(0,z),\\quad \\mathrm{ReLU}'(z)=\\mathbb{1}[z>0]$$

$$\\mathrm{GELU}(z)=z\\,\\Phi(z),\\quad \\mathrm{GELU}'(z)=\\Phi(z)+z\\,\\phi(z)$$

where $\\Phi,\\phi$ are the standard normal CDF and PDF. As $z \\to -\\infty$, GELU dips monotonically to a minimum near $-0.17$ and climbs back, and its derivative tends to $1$ as $z \\to +\\infty$ — keeping a gradient path on the negative side without granting negative inputs a fixed slope as Leaky ReLU does. SiLU $= z\\sigma(z)$ has a similar smooth shape with a minimum near $-0.278$.

### 4. Why saturation is fatal

A deep network's gradient is a product of per-layer derivatives. If each activation's derivative is bounded by $\\rho$, after $L$ layers the gradient magnitude is at most $\\rho^L$:

$$\\left|\\frac{\\partial L}{\\partial W_1}\\right| \\propto \\prod_{l=1}^{L}\\big|\\phi'(z_l)\\big|$$

For sigmoid $\\rho = 0.25$, so we get $0.25^{L}$: about $10^{-6}$ at $L=10$, leaving early layers essentially untrained — this is **vanishing gradient**. ReLU's derivative is exactly $1$ whenever active, lifting that factor from $0.25$ to $1$ and curing vanishing in one stroke; the price is a derivative of exactly $0$ on the negative half-axis. If some neuron's $z = Wx + b$ stays negative after one oversized update, its output and gradient are constant for every sample and it can never come back — a **dead neuron**. Empirically, if more than about $60\\%$ of units are dead, suspect a learning rate that is too large or an off-center initialization.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `实验画面里有两幅联动的图，共同讲清「一个神经元能做什么」。

左图是**决策平面**：平面上散布着两类颜色的点，一条直线是感知机当前的分界线，直线两侧的颜色深浅表示 $z = w \\cdot x + b$ 的大小。你可以拖动直线上的一点（改权重）或平移直线（改偏置），也可以逐个投喂样本。观察：

- 投喂一个被误判的点时，直线立即朝它所在的一侧「翻」过来一点；投喂已判对的点，直线纹丝不动——这就是「误分类驱动」的视觉签名；
- 换成 XOR 布局后，无论怎么拖，直线上总留下错色的点；程序演示反复更新却始终在几个状态间循环，这就是不收敛的具体样子。

右图是**激活函数族**：每条曲线是一种激活，下方一条同色的窄带画出它的导数。把鼠标在横轴上滑动，读数和两个高亮区域会一起告诉你：

- 落入 $|z| > 2.5$ 的**饱和区**时，Sigmoid 与 tanh 的导数几乎贴着零轴；
- ReLU 的导数在 $z = 0$ 处从 0 硬跳到 1，左侧一段完全平坦；
- GELU 与 SiLU 的曲线在 $z < 0$ 处先下沉再上抬，导数平滑地接近零但不精确为零——这就是它们「不留死区」的原因。`,
      markdownEn: `The experiment shows two linked panels that together explain "what one neuron can do".

The left panel is the **decision plane**: two colored point clouds, the current decision line of the perceptron, and shading on either side encoding $z = w \\cdot x + b$. Drag a point on the line (change weights), slide the line (change bias), or feed samples one at a time. Watch:

- Feed a misclassified point and the line immediately flips a little toward its side; feed a correctly classified point and nothing moves at all — that is the visual signature of misclassification-driven learning;
- Switch to the XOR layout and, no matter how you drag, the line always leaves wrongly-colored points on both sides. The animated learner loops among a few states forever — that is non-convergence, made concrete.

The right panel is the **activation family**: one curve per activation, with a matching narrow band below drawing its derivative. Sliding the cursor along the x-axis reports values and highlights two zones:

- Inside the **saturation zone** $|z| > 2.5$, the sigmoid and tanh derivatives lie essentially flat on the zero axis;
- ReLU's derivative jumps hard from 0 to 1 at $z = 0$ and is perfectly flat to the left;
- GELU and SiLU dip below zero for $z < 0$ and then climb back; their derivatives approach zero smoothly without ever being exactly zero — which is precisely why they leave no dead zone.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "sigmoid-lab",
      markdown:
        "在 sigmoid-lab 中做两件事。第一，切换激活函数（Sigmoid / tanh / ReLU / Leaky ReLU / GELU / SiLU），并沿横轴拖动输入 $z$：读出当前函数值与导数值，注意导数曲线在饱和区被压平、在 ReLU 处硬跳变的区别。第二，在感知机面板里选择线性可分与 XOR 两组数据，先单步投喂样本，观察每次误分类如何把决策线推近一个样本，再用自动训练看它何时停步——线性可分时几十步内归零，XOR 时错误率始终停在 25% 左右。建议再做一组对照：把学习率 $\\eta$ 从 0.1 提到 0.9，观察决策线从平滑逼近变成来回震荡，理解「误分类驱动」对大学习率为何格外敏感。",
      markdownEn:
        "Do two things in sigmoid-lab. First, switch between activations (sigmoid / tanh / ReLU / Leaky ReLU / GELU / SiLU) and drag the input $z$ along the axis: read off the function value and the derivative, and note how the derivative flattens in saturation zones versus jumping discontinuously for ReLU. Second, pick the linearly separable and the XOR datasets in the perceptron panel, feed samples one step at a time to see how each misclassification pushes the decision line toward that sample, then run auto-training to see when it stalls — errors vanish within a few dozen steps when separable, and stay stuck near 25% for XOR. As a control, raise $\\eta$ from 0.1 to 0.9 and watch the line go from smooth convergence to violent oscillation, to feel why misclassification-driven updates are so sensitive to a large learning rate.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

class Perceptron:
    """Rosenblatt 感知机：只在判错时更新权重。"""
    def __init__(self, n_features, lr=1.0, seed=0):
        rng = np.random.default_rng(seed)
        self.w = rng.normal(0, 0.1, n_features)   # 权重初值
        self.b = 0.0                              # 偏置
        self.lr = lr

    def predict(self, x):
        z = self.w @ x + self.b                   # 加权求和
        return 1 if z >= 0 else -1                # 硬阈值输出 ±1

    def fit(self, X, y, epochs=20, verbose=True):
        for epoch in range(epochs):
            mistakes = 0
            for x, yi in zip(X, y):
                yhat = self.predict(x)
                if yhat != yi:                    # 误分类才更新
                    mistakes += 1
                    grad = -(yi - yhat) * x / 2.0  # 比例于感知机更新
                    self.w -= self.lr * grad
                    self.b -= self.lr * (yi - yhat) / 2.0
                    if verbose:
                        print(f"epoch {epoch} 错判 x={x} y={yi} "
                              f"w={np.round(self.w, 3)} b={self.b:.3f}")
            if mistakes == 0:
                print(f"epoch {epoch}: 无错误，已收敛")
                return
        print(f"epoch {epochs}: 仍有 {mistakes} 个错误 —— 可能非线性可分")

# AND / OR / NAND：线性可分，应当收敛
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
for name, y in [("AND", [1, -1, -1, -1]),
                ("OR",   [1,  1,  1, -1]),
                ("NAND", [-1, -1, -1, 1])]:
    print(f"\\n=== {name} ===")
    Perceptron(2).fit(X, np.array(y), verbose=False)

# XOR：线性不可分，感知机永远学不会
print("\\n=== XOR ===")
Perceptron(2).fit(X, np.array([1, -1, -1, 1]), epochs=20, verbose=False)

# 激活函数全家福与其导数（用于观察饱和与死区）
def gelu(z):                              # tanh 近似版 GELU
    c = np.sqrt(2 / np.pi)
    return 0.5 * z * (1.0 + np.tanh(c * (z + 0.044715 * z ** 3)))

zs = np.linspace(-4, 4, 9)
relu_grad = (zs > 0).astype(float)                 # 0 或 1，硬跳变
sig = 1 / (1 + np.exp(-zs))
sig_grad = sig * (1 - sig)                         # 峰值只有 0.25
h = 1e-5
gelu_grad = (gelu(zs + h) - gelu(zs - h)) / (2 * h)  # GELU 导数平滑趋近 1
for z, r, s, gg in zip(zs, relu_grad, sig_grad, gelu_grad):
    print(f"z={z:+.1f}  ReLU'={r:.2f}  sigma'={s:.3f}  GELU'={gg:.3f}")
\`\`\`

> 实际项目不要手写感知机：\`sklearn.linear_model.Perceptron\` 是同一法则的多分类版本，而真实网络里 \`nn.ReLU(inplace=True)\` / \`nn.GELU()\` / \`nn.SiLU()\` 由框架融合进反向传播与算子内核，性能与数值稳定性都远好于 NumPy 手写版。观察死神经元可以用 \`forward_hook\` 统计每层 ReLU 后等于零的元素占比。`,
      markdownEn: `\`\`\`python
import numpy as np

class Perceptron:
    """Rosenblatt perceptron: update weights only on mistakes."""
    def __init__(self, n_features, lr=1.0, seed=0):
        rng = np.random.default_rng(seed)
        self.w = rng.normal(0, 0.1, n_features)   # initial weights
        self.b = 0.0                              # bias
        self.lr = lr

    def predict(self, x):
        z = self.w @ x + self.b                   # weighted sum
        return 1 if z >= 0 else -1                # hard threshold to ±1

    def fit(self, X, y, epochs=20, verbose=True):
        for epoch in range(epochs):
            mistakes = 0
            for x, yi in zip(X, y):
                yhat = self.predict(x)
                if yhat != yi:                    # update only if wrong
                    mistakes += 1
                    grad = -(yi - yhat) * x / 2.0  # proportional to the perceptron update
                    self.w -= self.lr * grad
                    self.b -= self.lr * (yi - yhat) / 2.0
                    if verbose:
                        print(f"epoch {epoch} miss x={x} y={yi} "
                              f"w={np.round(self.w, 3)} b={self.b:.3f}")
            if mistakes == 0:
                print(f"epoch {epoch}: no mistakes, converged")
                return
        print(f"epoch {epochs}: still {mistakes} mistakes -- likely not linearly separable")

# AND / OR / NAND: linearly separable, should converge
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
for name, y in [("AND", [1, -1, -1, -1]),
                ("OR",   [1,  1,  1, -1]),
                ("NAND", [-1, -1, -1, 1])]:
    print(f"\\n=== {name} ===")
    Perceptron(2).fit(X, np.array(y), verbose=False)

# XOR: not linearly separable, a perceptron can never learn it
print("\\n=== XOR ===")
Perceptron(2).fit(X, np.array([1, -1, -1, 1]), epochs=20, verbose=False)

# The activation family and its derivatives (to inspect saturation and dead zones)
def gelu(z):                              # tanh 近似版 GELU
    c = np.sqrt(2 / np.pi)
    return 0.5 * z * (1.0 + np.tanh(c * (z + 0.044715 * z ** 3)))

zs = np.linspace(-4, 4, 9)
relu_grad = (zs > 0).astype(float)                 # 0 or 1, a hard jump
sig = 1 / (1 + np.exp(-zs))
sig_grad = sig * (1 - sig)                         # peaks at only 0.25
h = 1e-5
gelu_grad = (gelu(zs + h) - gelu(zs - h)) / (2 * h)  # GELU's derivative eases toward 1
for z, r, s, gg in zip(zs, relu_grad, sig_grad, gelu_grad):
    print(f"z={z:+.1f}  ReLU'={r:.2f}  sigma'={s:.3f}  GELU'={gg:.3f}")
\`\`\`

> In real projects do not hand-roll a perceptron: \`sklearn.linear_model.Perceptron\` is the same rule made multiclass, and in real networks \`nn.ReLU(inplace=True)\` / \`nn.GELU()\` / \`nn.SiLU()\` are fused into autograd and kernel code, far outperforming a NumPy version in speed and numerical stability. To watch for dead neurons, register a \`forward_hook\` and measure the fraction of post-ReLU activations that equal zero.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **在线学习与流式场景**：感知机式更新不需要保存全量数据、不需要保存反向图，一条样本一次内存写，至今用于反欺诈初筛、垃圾邮件过滤、推荐系统的实时召回打分等延迟极敏感的位置。
- **大模型的激活选择**：GELU 是 Transformer 与 BERT/GPT 系 FFN 的事实标准，SiLU 变体 SwiGLU 则是 LLaMA、PaLM 等现代 LLM 的默认；它们被选中正是因为在大模型里「激活值巨大、负值不该被硬砍」。
- **CNN 主干**：ResNet 系沿用 ReLU（简单、量化友好、正侧导数为 1 使百层网络仍可训练），而检测/分割任务里 Leaky ReLU 与 GELU 更常见，因为检测头的预激活值常为负。
- **可解释性与风控**：单感知机就是「一份线性评分表」，在需要向监管解释每个特征贡献的场景（信用评分、医疗风险分层）依然直接可用，且权重可读出。
- **注意事项**：务必检查死神经元比例与激活均值/方差；ReLU 输出非零中心会让下一层权重更新带同向偏置，深层网络建议配合 BatchNorm 或改用 GELU；GELU 的 erf 计算比 ReLU 贵数倍，端侧推理常把它近似或直接换成 ReLU；量化部署时非单调的 SiLU 会给定点化带来额外误差。`,
      markdownEn: `- **Online learning and streaming**: a perceptron-style update keeps no full dataset and no backward graph — one sample, one in-memory write. It is still used where latency dominates: fraud screening at the edge, spam filtering, real-time recall scoring in recommenders.
- **Activation choice in large models**: GELU is the de facto standard in the FFN of Transformers and the BERT/GPT family, while the SiLU variant SwiGLU is the default in modern LLMs such as LLaMA and PaLM — chosen precisely because "activations get huge in big models and negative values should not be chopped off hard".
- **CNN backbones**: the ResNet line keeps ReLU (simple, quantization-friendly, derivative 1 when active, so hundred-layer networks still train), while detection and segmentation more often use Leaky ReLU or GELU, since pre-activations in detection heads are frequently negative.
- **Interpretability and risk control**: a single perceptron is "one linear scorecard", still directly usable where regulators demand per-feature attributions (credit scoring, clinical risk stratification), and its weights are readable.
- **Caveats**: always monitor the dead-neuron fraction and the mean/variance of activations; ReLU's non-zero-centered output biases the next layer's weight updates in one direction, so pair it with BatchNorm in deep stacks or switch to GELU; the erf in GELU costs several times a ReLU, so on-device inference often approximates it or reverts to ReLU; and SiLU's non-monotonicity adds extra error under fixed-point quantization.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "pc-q1",
          question: "感知机的权重更新在什么条件下发生？",
          options: [
            "每个样本都更新，权重按预测概率的误差缩放",
            "仅当样本被误分类时更新，判对的样本梯度为零",
            "只在损失超过某个阈值时对全部样本批量更新",
            "仅当偏置 b 为负时更新",
          ],
          correctIndex: 1,
          explanation:
            "感知机是「误分类驱动」：yŷ ≤ 0 才更新 w ← w + η(y − ŷ)x。判对时贡献恰好为零，因此它只关心边界与错分样本，这与 hinge loss / SVM 同源；逻辑回归则每个样本都有非零梯度。",
        },
        {
          id: "pc-q2",
          question: "单层感知机学不会 XOR，最根本的原因是什么？",
          options: [
            "学习率选得太小，收敛太慢",
            "XOR 的四点线性不可分，任何一条直线都无法把两类分开",
            "训练样本太少，只有四个点",
            "权重初始化不为零，导致对称性问题",
          ],
          correctIndex: 1,
          explanation:
            "感知机的判定边界是一个超平面（二维即直线）。XOR 中 (0,0) 与 (1,1) 为一类，任何直线都会把同类点分到两侧，故不存在能全部判对的权重，更新永不终止。加一层隐藏层加非线性激活即可解决。",
        },
        {
          id: "pc-q3",
          question: "关于 ReLU 与 Sigmoid 的梯度性质，下列说法正确的是？",
          options: [
            "Sigmoid 导数最大值为 1，比 ReLU 更适合深层网络",
            "ReLU 在负半轴导数为常数 1，因此完全不存在梯度问题",
            "Sigmoid 导数最大只有 0.25，深层连乘易梯度消失；ReLU 正侧导数为 1，缓解消失但负侧会造成死神经元",
            "两者都会在正半轴饱和，所以深层网络必须用 tanh",
          ],
          correctIndex: 2,
          explanation:
            "σ′ = σ(1−σ) 的上界是 0.25，L 层连乘给出约 0.25^L 的梯度衰减；ReLU 激活时导数恒为 1 避免了这一衰减，但 z < 0 时导数为 0，长期落在负半轴的神经元会彻底停止学习。",
        },
      ],
      quizEn: [
        {
          id: "pc-q1",
          question: "When does a perceptron update its weights?",
          options: [
            "For every sample, with the update scaled by the predicted-probability error",
            "Only when a sample is misclassified; correctly classified samples contribute zero gradient",
            "In batches over all samples, only once the loss exceeds a threshold",
            "Only when the bias b is negative",
          ],
          correctIndex: 1,
          explanation:
            "The perceptron is misclassification-driven: it updates w ← w + η(y − ŷ)x only when yŷ ≤ 0. Correct samples contribute exactly zero, so it attends only to boundary and misclassified points — the same ancestry as hinge loss / SVM. Logistic regression, by contrast, gives every sample a nonzero gradient.",
        },
        {
          id: "pc-q2",
          question: "What is the fundamental reason a single-layer perceptron cannot learn XOR?",
          options: [
            "The learning rate is too small, so convergence is too slow",
            "The four XOR points are not linearly separable: no single line can split the two classes",
            "There are too few training samples — only four points",
            "Non-zero weight initialization causes a symmetry problem",
          ],
          correctIndex: 1,
          explanation:
            "A perceptron's decision boundary is a hyperplane (a line in 2D). In XOR, (0,0) and (1,1) share a class, and any line puts same-class points on opposite sides, so no weights classify everything correctly and the updates never terminate. One hidden layer with a nonlinear activation fixes it.",
        },
        {
          id: "pc-q3",
          question: "Which statement about ReLU vs sigmoid gradients is correct?",
          options: [
            "Sigmoid's derivative peaks at 1, making it better than ReLU for deep networks",
            "ReLU's derivative is the constant 1 on the negative half-axis, so it has no gradient problems at all",
            "Sigmoid's derivative maxes out at 0.25, so deep products tend to vanish; ReLU's derivative is 1 when active, easing vanishing but creating dead neurons on the negative side",
            "Both saturate on the positive half-axis, so deep networks must use tanh",
          ],
          correctIndex: 2,
          explanation:
            "σ′ = σ(1−σ) is bounded by 0.25, so L layers give roughly 0.25^L gradient decay; ReLU's derivative is exactly 1 when active, removing that decay, but it is 0 for z < 0, so neurons stuck in the negative half-axis stop learning entirely.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "感知机 = 加权求和 + 硬阈值：$\\hat{y} = \\mathbb{1}[w \\cdot x + b > 0]$，只在误分类（$y\\,w \\cdot x \\le 0$）时按 $w \\leftarrow w + \\eta(y - \\hat{y})x$ 更新。",
        "感知机收敛定理：线性可分、间隔 $\\gamma$、半径 $R$ 时错误数 $\\le R^2/\\gamma^2$；证明靠「$w \\cdot w^\\ast$ 线性增长」与「$\\|w\\|^2$ 线性增长」的柯西夹逼。",
        "XOR 证明线性天花板真实存在，突破口是多层 + 非线性激活；这正是深度学习的起点。",
        "激活函数看三件事：导数上界（是否饱和）、是否零中心、负半轴是否留梯度通路。Sigmoid/tanh 饱和（$\\sigma'\\le0.25$），ReLU 不饱和但有死神经元，Leaky/GELU/SiLU 用平滑的负侧留活路。",
        "工程默认：普通网络 ReLU 或 GELU，Transformer 用 GELU/SwiGLU，警惕死神经元比例与过大学习率，量化部署注意 erf 成本与非单调性。",
      ],
      itemsEn: [
        "A perceptron is a weighted sum plus a hard threshold: $\\hat{y} = \\mathbb{1}[w \\cdot x + b > 0]$, updated by $w \\leftarrow w + \\eta(y - \\hat{y})x$ only on misclassification ($y\\,w \\cdot x \\le 0$).",
        "Perceptron convergence theorem: with linear separability, margin $\\gamma$ and radius $R$, mistakes $\\le R^2/\\gamma^2$; the proof squeezes linear growth of $w \\cdot w^\\ast$ against linear growth of $\\|w\\|^2$ via Cauchy–Schwarz.",
        "XOR proves the linear ceiling is real; the way through is depth plus nonlinear activations — the very origin of deep learning.",
        "Judge an activation on three things: the derivative bound (saturation), zero-centering, and whether the negative side keeps a gradient path. Sigmoid/tanh saturate ($\\sigma'\\le0.25$); ReLU never saturates but creates dead neurons; Leaky/GELU/SiLU leave a lifeline with a smooth negative side.",
        "Engineering defaults: ReLU or GELU for ordinary nets, GELU/SwiGLU in Transformers; watch the dead-neuron fraction and oversized learning rates; mind erf cost and non-monotonicity when quantizing.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "感知机更新法则把逻辑回归的系数取成阶跃，把 hinge loss 的次梯度原样保留，所以它同时是逻辑回归与 SVM 的「离散化兄弟」；把许多感知机堆成多层并换上可微激活，就得到全连接网络，激活函数的饱和性也随之变成反向传播的核心议题。学习率与梯度消失的关系则在优化器一课继续展开。",
      markdownEn:
        "The perceptron update turns logistic regression's coefficient into a step function and keeps the hinge loss's subgradient verbatim, making it the \"discretized sibling\" of both logistic regression and the SVM; stack many perceptrons into layers and swap in differentiable activations and you have a fully connected network — at which point activation saturation becomes a backpropagation problem. The link between learning rate and vanishing gradients continues in the optimizer lesson.",
      relatedCourses: ["logistic-regression", "neural-network", "backpropagation"],
      relatedNodes: ["dl-perceptron", "dl-activations", "dl-ann", "ml-logistic-regression", "ml-svm"],
    },
  ],
};
