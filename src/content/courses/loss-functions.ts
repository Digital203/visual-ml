import type { Course } from "@/lib/types";

export const lossFunctionsCourse: Course = {
  slug: "loss-functions",
  moduleId: "dl-fundamentals",
  order: 302,
  title: "Loss Functions",
  titleZh: "损失函数",
  tagline: "损失函数是你真正写给机器的需求说明书",
  taglineEn: "The loss function is the spec you actually write for the machine",
  description:
    "从极大似然出发统一理解损失函数：MSE 是高斯噪声下的 MLE、BCE 是伯努利下的 MLE、交叉熵等于熵加 KL 散度，并推导 softmax 交叉熵那个漂亮到不像话的梯度 ∂L/∂z = p − y，再看 Focal、Huber、Hinge 各解决什么真实痛点。",
  descriptionEn:
    "One principle explains them all: maximum likelihood. MSE is MLE under Gaussian noise, BCE is MLE under Bernoulli, cross-entropy equals entropy plus KL divergence — plus a full derivation of the softmax cross-entropy gradient ∂L/∂z = p − y, and the real pain points Focal, Huber, and Hinge each remove.",
  difficulty: "beginner",
  estimatedMinutes: 35,
  nodeIds: ["dl-loss"],
  prerequisites: ["math-probability", "linear-regression"],
  widgets: ["sigmoid-lab"],
  accent: "#7a3fc4",
  glyph: "⚖",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能从「最大化观测数据的似然」推出通用损失 $L = -\\log p(y|x)$，并说明 MSE、BCE 各对应哪种噪声分布假设。",
        "会证明交叉熵与 KL 散度的关系 $H(p,q) = H(p) + D_{KL}(p\\,\\|\\,q)$，并解释为什么优化时可以把熵项丢掉。",
        "能完整推导多分类 softmax 交叉熵的梯度 $\\partial L/\\partial z_k = p_k - y_k$，说清它为什么与「预测减真值」如此简单。",
        "能针对具体场景选型：异常值用 Huber、类别极不平衡用 Focal 或加权、SVM 式间隔用 Hinge、多标签用 BCE 而非 softmax CE。",
        "理解 MAE 梯度幅值恒定导致的收敛问题，以及用 SmoothL1 折中的做法。",
      ],
      itemsEn: [
        "Derive the generic loss $L = -\\log p(y|x)$ from \"maximize the likelihood of the observed data\", and state which noise assumption yields MSE and which yields BCE.",
        "Prove $H(p,q) = H(p) + D_{KL}(p\\,\\|\\,q)$ and explain why the entropy term may be dropped when optimizing.",
        "Fully derive the multiclass softmax cross-entropy gradient $\\partial L/\\partial z_k = p_k - y_k$ and explain why \"prediction minus target\" comes out so clean.",
        "Match losses to situations: Huber for outliers, focal or class weights for severe imbalance, hinge for SVM-style margins, BCE rather than softmax CE for multilabel.",
        "Understand why MAE's constant gradient magnitude hurts convergence and how SmoothL1 splits the difference.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么损失函数如此重要？",
      markdown: `很多人以为模型的能力上限由架构决定，实际上**能力上限常常先由损失函数封顶**。架构决定「能不能表达」，损失决定「往哪个方向学」。表达力再强的网络，如果损失指错了方向，也只是在一台昂贵机器上精确地学一个错的东西。

一个真实教训：图像分类里把交叉熵换成 MSE，同样架构准确率能掉好几个点——因为 MSE 配上 Sigmoid 的梯度里多出 $\\sigma'(z)$ 这一项，在饱和区几乎把梯度压扁，训练慢到像卡住。另一个更隐蔽的：目标检测里正负样本比例 $1:1000$，普通交叉熵被海量「简单负样本」的 loss 淹没，模型只学会说「都是背景」，这就是 Focal Loss 诞生的原因。

损失函数还有一层常被忽略的身份：**它是你与机器之间唯一的接口**。业务上说的「宁可漏报也别误报」「误差大一点没关系但绝不能出现离群的大错」「排序比绝对值重要」，都要被压缩成某个标量函数及其梯度形状。写不出这个函数，就等于没写需求。

也因此，损失函数不是从菜单里点一道菜，而是一次**建模**：你先假设数据是怎样生成的（高斯？伯努利？多项分布？），似然函数替你算出对应的损失。这条「极大似然 → 负对数似然」的路，把 MSE、BCE、交叉熵统一成同一件事的三副面孔——这正是本课的主线。`,
      markdownEn: `Many believe the architecture sets a model's ceiling. In practice **the loss function often caps it first**. The architecture decides what can be expressed; the loss decides which direction to learn. However expressive the network, a loss pointing the wrong way just learns the wrong thing with exquisite precision on expensive hardware.

A real lesson: swapping cross-entropy for MSE in image classification costs several accuracy points with the same architecture — because MSE with a sigmoid tacks an extra $\\sigma'(z)$ onto the gradient, flattening it in the saturation zone until training looks stuck. A subtler one: in object detection the positive-to-negative ratio reaches $1:1000$, ordinary cross-entropy is drowned by masses of "easy negatives", and the model learns only to say "background" — which is exactly why Focal Loss exists.

There is an identity people also overlook: **the loss is the only interface between you and the machine**. "Prefer misses over false alarms", "moderate error is fine but a wild outlier is not", "ranking matters more than absolute value" must all be compressed into one scalar function and the shape of its gradient. If you cannot write that function, you have not written the spec.

So choosing a loss is not ordering from a menu but doing **modeling**: you assume how the data was generated (Gaussian? Bernoulli? multinomial?), and the likelihood hands you the matching loss. The road "maximum likelihood → negative log-likelihood" turns MSE, BCE, and cross-entropy into three faces of one thing — the main thread of this course.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把训练想成**让学生预测天气预报**。损失函数就是评分规则，而评分规则的性格决定了学生的行为：

- 若规则是「报的概率越接近真实频率，扣分越少」，学生会老实估计频率，最终说出「这座城夏天降水概率 30%」——这是交叉熵/BCE 的性格：它要求**校准**，输出真的能当概率用。
- 若规则是「和实际降雨量的差值平方」，学生只求平均意义上准，可能报一个永远 $15$ 毫米的常数——这是 MSE 的性格：它对均值敏感、对分布形状无感。

对数从哪里来？来自「**独立事件的概率要相乘，而乘法太难处理**」。一万个样本的联合似然是 $p_1 \\times p_2 \\times \\dots \\times p_n$，取对数变成加法，便于求导和数值计算。但取对数还带来一个深刻的副作用：当某个样本的真实事件被模型判给极低的概率（比如 $p = 10^{-6}$），$-\\log p$ 会飙到 $13.8$；而一个本来「报得太自信」的样本，罚分是**无上限**的。这意味着交叉熵是一名**苛刻的考官**：它允许你不确定，但绝不容忍你把正确答案的概率押到接近零。MSE 就没这么狠，$y=1,\\hat{y}=0$ 的扣分永远只有 $1$。

这也解释了为什么 Sigmoid + BCE 是天生一对，而 Sigmoid + MSE 别扭：BCE 的梯度恰好把 Sigmoid 的导数项抵消掉，留下干净的 $\\hat{y} - y$（多分类版本同理，$p - y$）；用 MSE 则保留 $\\sigma'(z)$，在饱和区把梯度乘上一个接近 0 的数，学习近乎停滞。**损失函数与输出层是一对设计，不能拆开乱配。**`,
      markdownEn: `Picture training as **making a student forecast the weather**. The loss is the grading rule, and the rule's personality dictates the student's behavior:

- Grade by "the closer your stated probability is to the real frequency, the fewer points you lose" and the student honestly estimates frequencies, eventually saying "this city rains 30% of summer days". That is the character of cross-entropy/BCE: it demands **calibration**, so the output really works as a probability.
- Grade by "square the difference from actual rainfall" and the student only chases the mean, happily emitting a constant 15 mm forever. That is MSE: sensitive to the mean, indifferent to the shape of the distribution.

Where does the logarithm come from? From **independent events whose probabilities multiply, and multiplication being unmanageable**. The joint likelihood of ten thousand samples is $p_1 \\times p_2 \\times \\dots \\times p_n$; a logarithm turns it into a sum that differentiates and computes cleanly. But the log has a profound side effect: when the true outcome gets a tiny predicted probability (say $p = 10^{-6}$), $-\\log p$ rockets to $13.8$, and the penalty for being confidently wrong is **unbounded**. Cross-entropy is thus a **harsh examiner**: it tolerates uncertainty but refuses to let you put near-zero mass on the right answer. MSE is gentler — with $y=1,\\hat{y}=0$ it always docks exactly 1.

This is also why sigmoid + BCE are a natural pair while sigmoid + MSE is awkward: the BCE gradient cancels the sigmoid's derivative, leaving the clean $\\hat{y} - y$ (the multiclass version gives $p - y$), whereas MSE keeps $\\sigma'(z)$ and multiplies the gradient by a near-zero number in the saturation zone, stalling learning. **Loss and output layer are one design decision; never mix them freely.**`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**一般原则（MLE → 损失）**：最小化 $L = -\\log p(y|x;\\theta)$ 就是极大化似然；损失的选择等价于对噪声/标签分布的假设。",
        "**MSE**：$\\frac{1}{n}\\sum (\\hat{y}-y)^2$，即高斯噪声假设下的 MLE；对离群点平方放大，梯度 $2(\\hat{y}-y)$ 随误差线性增长。",
        "**BCE**：$-\\frac{1}{n}\\sum [y\\log\\hat{y} + (1-y)\\log(1-\\hat{y})]$，伯努利假设下的 MLE；配 Sigmoid 时梯度为干净的 $\\hat{y}-y$。",
        "**交叉熵与 KL**：$H(p,q) = H(p) + D_{KL}(p\\,\\|\\,q)$，$p$ 固定时最小化交叉熵等价于最小化 KL，即「让模型分布逼近真实分布」。",
        "**Softmax 交叉熵**：多分类标准损失，配 Softmax 的梯度是 $p - y$；`CrossEntropyLoss` 内部做 log-sum-exp 稳定化，输入应传 logits。",
        "**MAE 的梯度问题**：$|\\hat{y}-y|$ 的导数只有 $\\pm 1$（零点不可导），误差再小梯度也不衰减，导致末期在最优解附近来回跳动，需靠学习率退火或换 SmoothL1。",
        "**Huber / SmoothL1**：小误差用二次（平滑、梯度随误差缩小），大误差用线性（离群点罚分线性增长），一个 $\\delta$ 控制转折。",
        "**Focal Loss**：$(1-p_t)^{\\gamma}\\mathrm{CE}$，压低「已经分对且很有信心」样本的权重，把注意力挪给难样本，专治极端类别不平衡。",
        "**Hinge**：$\\max(0, 1 - y f(x))$，间隔内才罚、分对且够远就完全零梯度，是 SVM 与度量学习三元组损失的基础。",
        "**类别不平衡工具箱**：类别加权 CE、Focal、重采样、或改用 PR-AUC 等指标监督；先确认「不平衡」是否真的伤害了你关心的指标。",
      ],
      itemsEn: [
        "**General principle (MLE → loss)**: minimizing $L = -\\log p(y|x;\\theta)$ is maximizing likelihood; picking a loss is picking an assumption about the noise/label distribution.",
        "**MSE**: $\\frac{1}{n}\\sum (\\hat{y}-y)^2$, the MLE under Gaussian noise; squares amplify outliers, and the gradient $2(\\hat{y}-y)$ grows linearly with the error.",
        "**BCE**: $-\\frac{1}{n}\\sum [y\\log\\hat{y} + (1-y)\\log(1-\\hat{y})]$, the MLE under Bernoulli; combined with sigmoid the gradient is the clean $\\hat{y}-y$.",
        "**Cross-entropy and KL**: $H(p,q) = H(p) + D_{KL}(p\\,\\|\\,q)$; with $p$ fixed, minimizing cross-entropy equals minimizing KL, i.e. \"make the model distribution approach the true one\".",
        "**Softmax cross-entropy**: the multiclass standard; with softmax its gradient is $p - y$. \`CrossEntropyLoss\` stabilizes internally with log-sum-exp, so feed it logits.",
        "**MAE's gradient issue**: the derivative of $|\\hat{y}-y|$ is only $\\pm1$ (undefined at zero), so it never shrinks near the optimum and the iterate bounces around it — needs learning-rate decay or SmoothL1.",
        "**Huber / SmoothL1**: quadratic for small errors (smooth, gradient shrinking with error), linear for large ones (outliers penalized only linearly), with $\\delta$ at the hinge.",
        "**Focal Loss**: $(1-p_t)^{\\gamma}\\mathrm{CE}$ down-weights samples already classified correctly with confidence, redirecting attention to hard examples — the cure for extreme imbalance.",
        "**Hinge**: $\\max(0, 1 - y f(x))$ penalizes only inside the margin and gives exactly zero gradient once correct and far enough; the basis of the SVM and triplet losses.",
        "**Imbalance toolbox**: class-weighted CE, focal, resampling, or supervising a metric like PR-AUC; first check whether imbalance actually harms the metric you care about.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 从极大似然到一般损失

模型给出条件分布 $p(y|x;\\theta)$。看到数据集 $\\{(x_i,y_i)\\}$ 后，似然是

$$\\mathcal{L}(\\theta) = \\prod_{i=1}^{n} p(y_i \\mid x_i; \\theta)$$

极大化它，取单调的负对数把连乘变连加，再除以 $n$（不影响最优解）：

$$L(\\theta) = -\\frac{1}{n}\\sum_{i=1}^{n} \\log p(y_i \\mid x_i; \\theta) = -\\frac{1}{n}\\sum_i \\log p(y_i \\mid x_i;\\theta)$$

这就是**负对数似然（NLL）**。所有常见损失都是它换上不同分布外壳的结果——所以「选损失」本质是「选分布假设」。

### 2. MSE：高斯噪声的 MLE

设 $y = f(x;\\theta) + \\epsilon$，$\\epsilon \\sim \\mathcal{N}(0, \\sigma^2)$，则

$$p(y|x) = \\frac{1}{\\sqrt{2\\pi}\\sigma}\\exp\\!\\left(-\\frac{(y - f(x))^2}{2\\sigma^2}\\right)$$

$$-\\log p(y|x) = \\underbrace{\\log(\\sqrt{2\\pi}\\sigma) + \\tfrac{1}{2}}_{\\text{与 } \\theta \\text{ 无关}} + \\frac{(y - f(x))^2}{2\\sigma^2}$$

丢掉与参数无关的常数项，正是 $\\propto (y - f(x))^2$。**MSE 不是「显然的选择」**：它隐含了「误差高斯分布」，而高斯尾部薄，所以离群点会被平方放大主导整个损失——这就是它怕离群点的根源。若把噪声换成拉普拉斯分布，同一套推导给出 MAE。

### 3. BCE：伯努利似然

二分类里 $y \\in \\{0,1\\}$，模型输出 $p = \\sigma(z)$，则 $p(y|x) = p^{y}(1-p)^{1-y}$。取负对数：

$$-\\log p(y|x) = -\\big[y \\log p + (1 - y)\\log(1 - p)\\big]$$

对 $z$ 求导，先记住 $\\sigma'(z) = \\sigma(z)(1 - \\sigma(z))$：

$$\\frac{\\partial L}{\\partial z} = \\frac{p - y}{p(1 - p)} \\cdot p(1 - p) = p - y$$

**Sigmoid 的导数与分母精确对消**，这就是「Sigmoid 配 BCE」的数学理由。换成 MSE，梯度里残留 $\\sigma'(z)$，饱和区被压扁。

### 4. 交叉熵 = 熵 + KL 散度

$$H(p, q) = -\\sum_k p_k \\log q_k, \\qquad D_{KL}(p\\,\\|\\,q) = \\sum_k p_k \\log \\frac{p_k}{q_k}$$

展开 KL：

$$D_{KL}(p\\,\\|\\,q) = \\sum_k p_k \\log p_k - \\sum_k p_k \\log q_k = -H(p) + H(p, q)$$

即 $H(p,q) = H(p) + D_{KL}(p\\,\\|\\,q)$。训练时 $p$ 是数据（常为 one-hot，此时 $H(p)=0$），与 $\\theta$ 无关，所以

$$\\arg\\min_\\theta H(p, q_\\theta) = \\arg\\min_\\theta D_{KL}(p \\| q_\\theta)$$

**交叉熵优化的其实就是分布之间的距离**，且 KL 恒非零、仅在两分布重合时为零，故损失为零意味着完美匹配。这也是「模型输出应视为分布、评估要看校准」的理论依据。

### 5. Softmax 交叉熵梯度：$\\partial L/\\partial z = p - y$

设 logits $z_1..z_K$，$p_k = \\frac{e^{z_k}}{\\sum_j e^{z_j}}$，真值 one-hot $y$，损失 $L = -\\sum_k y_k \\log p_k$。先化简 $\\log p_k$：

$$\\log p_k = z_k - \\log \\sum_j e^{z_j} \\;\\Rightarrow\\; L = \\log \\sum_j e^{z_j} - \\sum_k y_k z_k$$

对某个 $z_m$ 求导，两项分别处理。第一项：

$$\\frac{\\partial}{\\partial z_m} \\log \\sum_j e^{z_j} = \\frac{e^{z_m}}{\\sum_j e^{z_j}} = p_m$$

第二项通过 $\\log p_k$ 对 $z_m$ 求导（注意 softmax 相互耦合）：

$$\\frac{\\partial \\log p_k}{\\partial z_m} = \\mathbb{1}[k = m] - p_m$$

于是

$$\\frac{\\partial L}{\\partial z_m} = p_m - \\sum_k y_k\\big(\\mathbb{1}[k=m] - p_m\\big) = p_m - y_m + p_m\\underbrace{\\Big(1 - \\sum_k y_k\\Big)}_{=0} = p_m - y_m$$

用到了 $\\sum_k y_k = 1$。结果惊人地简单：**梯度 = 预测概率 $-$ 真实标签**。它同时说明：正确类的梯度只取决于「还差多少概率」，而所有错误类被按各自概率分摊惩罚——与感知机的「误分类驱动」在形状上一脉相承，只是从阶跃换成了连续。

### 6. 特殊损失的形状

Focal Loss 在 CE 上乘一个调制因子（$p_t$ 为真值类的概率）：

$$L_{\\text{focal}} = -(1 - p_t)^{\\gamma} \\log p_t, \\quad \\gamma = 2 \\text{ 常用}$$

$p_t = 0.9$ 时因子只有 $0.01$，易分样本几乎被静音；$p_t = 0.1$ 时因子 $0.81$，几乎保留原值。Huber 损失（$d = \\hat{y} - y$）：

$$L_\\delta = \\begin{cases} \\tfrac{1}{2} d^2 & |d| \\le \\delta \\\\ \\delta\\big(|d| - \\tfrac{1}{2}\\delta\\big) & \\text{otherwise} \\end{cases}$$

小误差处保留 MSE 的光滑与「梯度随误差缩小」，大误差处只按线性罚，离群点的梯度被 $\\delta$ 夹住不再爆炸。`,
      markdownEn: `### 1. From maximum likelihood to a general loss

The model defines a conditional distribution $p(y|x;\\theta)$. After observing $\\{(x_i,y_i)\\}$ the likelihood is

$$\\mathcal{L}(\\theta) = \\prod_{i=1}^{n} p(y_i \\mid x_i; \\theta)$$

Maximize it; the monotone negative log turns the product into a sum, then divide by $n$ (which does not move the optimum):

$$L(\\theta) = -\\frac{1}{n}\\sum_{i=1}^{n} \\log p(y_i \\mid x_i; \\theta)$$

This is the **negative log-likelihood (NLL)**. Every common loss is this formula wearing a different distributional shell — so "choosing a loss" is really "choosing a distributional assumption".

### 2. MSE: MLE under Gaussian noise

Let $y = f(x;\\theta) + \\epsilon$ with $\\epsilon \\sim \\mathcal{N}(0, \\sigma^2)$, so

$$p(y|x) = \\frac{1}{\\sqrt{2\\pi}\\sigma}\\exp\\!\\left(-\\frac{(y - f(x))^2}{2\\sigma^2}\\right)$$

$$-\\log p(y|x) = \\underbrace{\\log(\\sqrt{2\\pi}\\sigma) + \\tfrac{1}{2}}_{\\text{independent of } \\theta} + \\frac{(y - f(x))^2}{2\\sigma^2}$$

Drop the parameter-free constants and you get $\\propto (y - f(x))^2$. **MSE is not "obviously right"**: it encodes Gaussian errors, and Gaussians have thin tails, so squaring lets an outlier dominate the whole loss — the root of its outlier sensitivity. Swap in Laplace noise and the same derivation hands you MAE.

### 3. BCE: the Bernoulli likelihood

For $y \\in \\{0,1\\}$ and $p = \\sigma(z)$ we have $p(y|x) = p^{y}(1-p)^{1-y}$, so

$$-\\log p(y|x) = -\\big[y \\log p + (1 - y)\\log(1 - p)\\big]$$

Differentiate w.r.t. $z$, using $\\sigma'(z) = \\sigma(z)(1 - \\sigma(z))$:

$$\\frac{\\partial L}{\\partial z} = \\frac{p - y}{p(1 - p)} \\cdot p(1 - p) = p - y$$

**The sigmoid derivative cancels the denominator exactly** — the mathematical reason sigmoid pairs with BCE. With MSE that $\\sigma'(z)$ survives and flattens the gradient in saturation.

### 4. Cross-entropy = entropy + KL divergence

$$H(p, q) = -\\sum_k p_k \\log q_k, \\qquad D_{KL}(p\\,\\|\\,q) = \\sum_k p_k \\log \\frac{p_k}{q_k}$$

Expand the KL:

$$D_{KL}(p\\,\\|\\,q) = \\sum_k p_k \\log p_k - \\sum_k p_k \\log q_k = -H(p) + H(p, q)$$

so $H(p,q) = H(p) + D_{KL}(p\\,\\|\\,q)$. During training $p$ is the data (often one-hot, where $H(p)=0$) and independent of $\\theta$, hence

$$\\arg\\min_\\theta H(p, q_\\theta) = \\arg\\min_\\theta D_{KL}(p \\| q_\\theta)$$

**Cross-entropy really optimizes a distance between distributions**, and KL is non-negative and vanishes only when the two coincide, so zero loss means perfect match. This is also why model outputs should be treated as distributions and evaluated for calibration.

### 5. The softmax cross-entropy gradient: $\\partial L/\\partial z = p - y$

Let logits $z_1..z_K$, $p_k = \\frac{e^{z_k}}{\\sum_j e^{z_j}}$, one-hot target $y$, and $L = -\\sum_k y_k \\log p_k$. Simplify $\\log p_k$ first:

$$\\log p_k = z_k - \\log \\sum_j e^{z_j} \\;\\Rightarrow\\; L = \\log \\sum_j e^{z_j} - \\sum_k y_k z_k$$

Differentiate w.r.t. one $z_m$, treating the two terms separately. The first:

$$\\frac{\\partial}{\\partial z_m} \\log \\sum_j e^{z_j} = \\frac{e^{z_m}}{\\sum_j e^{z_j}} = p_m$$

The second, via $\\partial \\log p_k / \\partial z_m$ (softmax entries are coupled):

$$\\frac{\\partial \\log p_k}{\\partial z_m} = \\mathbb{1}[k = m] - p_m$$

Therefore

$$\\frac{\\partial L}{\\partial z_m} = p_m - \\sum_k y_k\\big(\\mathbb{1}[k=m] - p_m\\big) = p_m - y_m + p_m\\underbrace{\\Big(1 - \\sum_k y_k\\Big)}_{=0} = p_m - y_m$$

where we used $\\sum_k y_k = 1$. The result is startlingly simple: **the gradient is predicted probability minus target**. It also shows that the correct class's gradient depends only on how much probability is still missing, while every wrong class is penalized in proportion to its own probability — the same shape as the perceptron's misclassification-driven update, with the step function replaced by a continuous one.

### 6. Shapes of the special-purpose losses

Focal multiplies CE by a modulating factor ($p_t$ is the probability of the true class):

$$L_{\\text{focal}} = -(1 - p_t)^{\\gamma} \\log p_t, \\quad \\gamma = 2 \\text{ in practice}$$

At $p_t = 0.9$ the factor is a mere $0.01$, silencing easy examples; at $p_t = 0.1$ it is $0.81$, keeping nearly all of the original loss. Huber loss (with $d = \\hat{y} - y$):

$$L_\\delta = \\begin{cases} \\tfrac{1}{2} d^2 & |d| \\le \\delta \\\\ \\delta\\big(|d| - \\tfrac{1}{2}\\delta\\big) & \\text{otherwise} \\end{cases}$$

It keeps MSE's smoothness and shrinking gradient for small errors while penalizing large ones only linearly, so an outlier's gradient is clamped by $\\delta$ instead of exploding.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `把不同损失画在同一张图上，横轴是「预测值与真值的偏差」，纵轴是损失与梯度，差异一目了然。

- MSE 是一条开口向上的抛物线，梯度是一条过原点、斜率恒定的直线——偏差越大推力越强，这也是离群点能把整批梯度「拽飞」的原因；
- MAE 是一个 V 形，损失线性增长，但梯度只在 $-1$ 与 $+1$ 之间跳，远离最优时不加速、贴近最优时不减速；
- Huber 在小偏差区贴着抛物线，越过 $\\delta$ 后改成直线，梯度被 $\\delta$ 封顶；
- BCE 在 $p \\to 0$（真值为 1）时向上冲出画面，说明「把正确答案的概率押到零」的罚分没有上界，而在 $p$ 接近 1 时平缓收敛到 0。

再看 softmax 交叉熵的**梯度条**：三分类的真值是 $[1,0,0]$，若预测 $[0.7, 0.2, 0.1]$，梯度条显示 $[-0.3, +0.2, +0.1]$，总长很短，学习温和；换成 $[0.02, 0.97, 0.01]$ 后梯度变成 $[+0.98, -0.97, -0.01]$，条子几乎拉满——**损失与梯度都由「错得多自信」驱动**，这正是它对自信错误极其敏感、因而校准性好的视觉原因。`,
      markdownEn: `Plot several losses on one canvas — deviation from the truth on the x-axis, loss and gradient on the y-axis — and the differences speak for themselves.

- MSE is an upward parabola whose gradient is a straight line through the origin with constant slope: bigger deviation means a harder push, which is exactly how one outlier can yank an entire batch's gradient away;
- MAE is a V: the loss grows linearly, but the gradient only jumps between $-1$ and $+1$, so it never accelerates far from the optimum and never eases off near it;
- Huber hugs the parabola for small deviations, then bends into a straight line past $\\delta$, capping the gradient at $\\delta$;
- BCE shoots off the top of the chart as $p \\to 0$ when the truth is 1, showing that betting near-zero probability on the right answer has no penalty ceiling, while flattening smoothly to 0 as $p \\to 1$.

Then look at the softmax cross-entropy **gradient bars**. With true label $[1,0,0]$: a prediction of $[0.7, 0.2, 0.1]$ yields bars $[-0.3, +0.2, +0.1]$, short and gentle; a prediction of $[0.02, 0.97, 0.01]$ yields $[+0.98, -0.97, -0.01]$, nearly saturated. **Both loss and gradient are driven by how confidently you are wrong** — the visual reason cross-entropy punishes confident errors so hard and produces such well-calibrated outputs.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "sigmoid-lab",
      markdown:
        "在 sigmoid-lab 中固定真值为正类（$y = 1$），沿横轴拖动模型的预测概率 $p$，同时读出三个量：BCE 损失 $-\\log p$、MSE 损失 $(p-1)^2$、以及两者对 logit $z$ 的梯度。重点观察三件事：其一，$p$ 从 $0.9$ 挪到 $0.5$ 时 BCE 只涨约 $0.7$，但从 $0.1$ 挪到 $0.01$ 时暴涨 $2.3$——损失的**凹凸形状**决定了「越接近犯错越贵」；其二，在 $p$ 很小（对应 $z$ 高度饱和）处，BCE 的梯度依然清晰有力，而 MSE 的梯度几乎贴在零线上，这就是 Sigmoid + MSE 训练缓慢的直接原因；其三，把真值切到负类（$y=0$）重复一遍，确认曲线完全镜像。最后试着找出「梯度绝对值最大」的位置，与公式 $\\partial L/\\partial z = p - y$ 的预测对照。",
      markdownEn:
        "In sigmoid-lab, pin the true label to the positive class ($y = 1$) and drag the predicted probability $p$ along the axis, reading off three quantities at once: the BCE loss $-\\log p$, the MSE loss $(p-1)^2$, and each one's gradient with respect to the logit $z$. Focus on three things. First, moving $p$ from $0.9$ to $0.5$ raises BCE by only about $0.7$, while moving it from $0.1$ to $0.01$ raises it by $2.3$ — the **curvature** is what makes approaching a mistake ever more expensive. Second, at small $p$ (deep sigmoid saturation) the BCE gradient stays crisp and strong while the MSE gradient lies nearly flat on zero, which is exactly why sigmoid + MSE trains so slowly. Third, flip the target to the negative class ($y=0$) and repeat, confirming the curves mirror exactly. Finally, locate where the absolute gradient is largest and compare it with what $\\partial L/\\partial z = p - y$ predicts.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)     # 数值稳定：减去最大值
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)

# ---- 损失函数（前向） ----
def mse(yhat, y):
    return np.mean((yhat - y) ** 2)

def mae(yhat, y):
    return np.mean(np.abs(yhat - y))

def huber(yhat, y, delta=1.0):
    d = yhat - y
    quad = np.abs(d) <= delta
    return np.mean(np.where(quad, 0.5 * d ** 2,
                            delta * (np.abs(d) - 0.5 * delta)))

def bce(p, y, eps=1e-12):
    p = np.clip(p, eps, 1 - eps)              # 防止 log(0)
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))

def ce_from_logits(z, y):
    """多分类交叉熵：输入 logits 与整数标签。"""
    p = softmax(z)
    return -np.mean(np.log(p[np.arange(len(y)), y] + 1e-12))

def focal(z, y, gamma=2.0):
    p_t = softmax(z)[np.arange(len(y)), y]
    return -np.mean((1 - p_t) ** gamma * np.log(p_t + 1e-12))

# ---- 对应的解析梯度（对 logits / 预测值） ----
def bce_grad(p, y):
    return p - y                              # sigmoid 导数被抵消

def ce_grad(z, y):
    p = softmax(z)
    g = p.copy()
    g[np.arange(len(y)), y] -= 1.0            # 漂亮结果：p - y
    return g / len(y)

# ---- 数值梯度校验：中心差分 vs 解析梯度 ----
def check(name, f, grad, x, i=0, h=1e-5):
    xp, xm = x.copy(), x.copy()
    xp[i] += h; xm[i] -= h
    num = (f(xp) - f(xm)) / (2 * h)
    ana = grad(x)[i] if grad(x).shape else grad(x)
    print(f"{name:6s} numeric={num:+.6f}  analytic={ana:+.6f}  "
          f"diff={abs(num - ana):.2e}")

rng = np.random.default_rng(0)
z = rng.normal(0, 2, 4)                       # 4 类的 logits
y_int = 2
check("CE", lambda v: ce_from_logits(v[None], np.array([y_int]))[0],
      lambda v: ce_grad(v[None], np.array([y_int]))[0], z)

p = 0.3
y_bin = np.array([1.0, 0.0, 1.0])
p_vec = np.full(3, p)
check("BCE", lambda v: bce(v, y_bin), lambda v: bce_grad(v, y_bin), p_vec)

d = np.array([0.3, -2.0])
check("Huber", lambda v: huber(v, np.zeros(2)),
      lambda v: np.where(np.abs(v) <= 1.0, v, np.sign(v)), d)

print("\\nce_grad:", np.round(ce_grad(z[None], np.array([y_int]))[0], 4))
print("p - y  :", np.round(softmax(z) - np.eye(4)[y_int], 4))
\`\`\`

> 实际使用 \`torch.nn.CrossEntropyLoss\`（输入 logits，内部做 log-sum-exp，勿先套 Softmax）、\`BCEWithLogitsLoss\`（同理，别自己写 Sigmoid）、\`SmoothL1Loss\`/\`HuberLoss\`；Focal 常见于 \`torchvision/segmentation_models\` 或检测框架（RT-DETR、mmdet）。数值梯度校验（gradcheck）在实现自定义损失后一定要做一次——大部分「训练不收敛」最后查出来是梯度写错了一个符号。`,
      markdownEn: `\`\`\`python
import numpy as np

def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)     # stability: subtract the max
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)

# ---- losses (forward) ----
def mse(yhat, y):
    return np.mean((yhat - y) ** 2)

def mae(yhat, y):
    return np.mean(np.abs(yhat - y))

def huber(yhat, y, delta=1.0):
    d = yhat - y
    quad = np.abs(d) <= delta
    return np.mean(np.where(quad, 0.5 * d ** 2,
                            delta * (np.abs(d) - 0.5 * delta)))

def bce(p, y, eps=1e-12):
    p = np.clip(p, eps, 1 - eps)              # guard against log(0)
    return -np.mean(y * np.log(p) + (1 - y) * np.log(1 - p))

def ce_from_logits(z, y):
    """Multiclass cross-entropy: takes raw logits and integer labels."""
    p = softmax(z)
    return -np.mean(np.log(p[np.arange(len(y)), y] + 1e-12))

def focal(z, y, gamma=2.0):
    p_t = softmax(z)[np.arange(len(y)), y]
    return -np.mean((1 - p_t) ** gamma * np.log(p_t + 1e-12))

# ---- matching analytic gradients (w.r.t. logits / predictions) ----
def bce_grad(p, y):
    return p - y                              # the sigmoid derivative cancels

def ce_grad(z, y):
    p = softmax(z)
    g = p.copy()
    g[np.arange(len(y)), y] -= 1.0            # the beautiful result: p - y
    return g / len(y)

# ---- numeric gradient check: central difference vs analytic ----
def check(name, f, grad, x, i=0, h=1e-5):
    xp, xm = x.copy(), x.copy()
    xp[i] += h; xm[i] -= h
    num = (f(xp) - f(xm)) / (2 * h)
    ana = grad(x)[i] if grad(x).shape else grad(x)
    print(f"{name:6s} numeric={num:+.6f}  analytic={ana:+.6f}  "
          f"diff={abs(num - ana):.2e}")

rng = np.random.default_rng(0)
z = rng.normal(0, 2, 4)                       # logits over 4 classes
y_int = 2
check("CE", lambda v: ce_from_logits(v[None], np.array([y_int]))[0],
      lambda v: ce_grad(v[None], np.array([y_int]))[0], z)

p = 0.3
y_bin = np.array([1.0, 0.0, 1.0])
p_vec = np.full(3, p)
check("BCE", lambda v: bce(v, y_bin), lambda v: bce_grad(v, y_bin), p_vec)

d = np.array([0.3, -2.0])
check("Huber", lambda v: huber(v, np.zeros(2)),
      lambda v: np.where(np.abs(v) <= 1.0, v, np.sign(v)), d)

print("\\nce_grad:", np.round(ce_grad(z[None], np.array([y_int]))[0], 4))
print("p - y  :", np.round(softmax(z) - np.eye(4)[y_int], 4))
\`\`\`

> In practice use \`torch.nn.CrossEntropyLoss\` (takes logits, does log-sum-exp internally — do not apply softmax first), \`BCEWithLogitsLoss\` (likewise, skip your own sigmoid), and \`SmoothL1Loss\`/\`HuberLoss\`; focal loss ships with \`torchvision/segmentation_models\` and detection frameworks (RT-DETR, mmdet). Always run a numeric gradcheck after implementing a custom loss — most "it won't converge" investigations end with a sign error in the gradient.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **分类与语言模型**：Softmax 交叉熵是绝对主流，LLM 预训练用的就是「逐 token 交叉熵」，困惑度 $\\mathrm{PPL} = e^{L}$ 就是它的指数形式；标签平滑与 $z$-loss 常与它搭配提升校准。
- **回归与物理量预测**：误差近似高斯时用 MSE；数据里混有测量坏点或长尾（房价、载荷、力场能量）时改 Huber/SmoothL1，或用 log 变换把乘法误差变成加法误差。目标检测的框回归几乎都用 SmoothL1/GIoU 一类，因为大偏差的梯度必须被夹住。
- **极端类别不平衡**：欺诈检测、罕见病筛查、目标检测的背景类。首选「先确认指标」：若关注召回，用类别加权 CE 或 Focal 并把阈值当作可调超参；也可对负样本降采样。Focal 的 $\\gamma$ 一般取 2，过大会连难学的真样本一起静音。
- **多标签任务**：图像多属性、文档多主题——每个标签独立 Sigmoid + BCE，而不是 Softmax CE，因为后者强制「概率和为 1」的互斥假设。
- **度量学习与排序**：Triplet、InfoNCE、hinge 类损失直接优化相似度结构（人脸验证、检索、推荐），此时绝对分值无意义，只有相对次序重要。
- **注意事项**：不要同时用 Softmax 与 \`CrossEntropyLoss\` 造成双重归一化；不要对 Sigmoid 输出再调 \`BCELoss\` 而不做 clamp；类别标签有噪声时（众包标注）考虑对称交叉熵或 GCE；比较模型时保证损失口径一致（求平均还是求和、是否按 token 数归一化），否则 loss 曲线不可比。`,
      markdownEn: `- **Classification and language models**: softmax cross-entropy dominates; LLM pretraining is exactly "per-token cross-entropy", and perplexity $\\mathrm{PPL} = e^{L}$ is its exponential form. Label smoothing and $z$-loss are common companions for calibration.
- **Regression and physical quantities**: MSE when errors look Gaussian; Huber/SmoothL1 when bad measurements or heavy tails show up (housing prices, payloads, force-field energies), or a log transform to turn multiplicative error into additive. Box regression in detection is nearly always SmoothL1/GIoU-class, because gradients from large offsets must be clamped.
- **Extreme class imbalance**: fraud detection, rare-disease screening, background in detection. Confirm the metric first: if recall matters, use class-weighted CE or focal and treat the decision threshold as a hyperparameter; downsampling negatives also works. Focal's $\\gamma$ is usually 2 — larger starts silencing genuinely hard positives too.
- **Multilabel tasks**: multi-attribute images, multi-topic documents — one independent sigmoid + BCE per label, not softmax CE, which imposes a mutually-exclusive "probabilities sum to 1" assumption.
- **Metric learning and ranking**: triplet, InfoNCE, and hinge-family losses optimize similarity structure directly (face verification, retrieval, recommendation), where absolute scores are meaningless and only relative order counts.
- **Caveats**: do not apply softmax *and* \`CrossEntropyLoss\` (double normalization); do not feed \`BCELoss\` unclamped sigmoid outputs; with noisy labels (crowdsourcing) consider symmetric CE or GCE; and keep the loss convention identical when comparing models (mean vs sum, per-token normalization or not), otherwise loss curves are not comparable.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "ls-q1",
          question: "最小二乘（MSE）损失等价于下面哪一个假设下的极大似然估计？",
          options: [
            "观测误差服从均值为零的高斯分布",
            "标签服从伯努利分布",
            "误差服从拉普拉斯分布",
            "样本服从均匀分布",
          ],
          correctIndex: 0,
          explanation:
            "把 y = f(x) + ε、ε ∼ N(0, σ²) 代入 −log p(y|x)，与参数无关的项丢掉后只剩 (y − f(x))² 项，即 MSE。拉普拉斯噪声推出 MAE，伯努利推出 BCE。",
        },
        {
          id: "ls-q2",
          question: "Softmax + 交叉熵对 logits 的梯度等于什么？",
          options: [
            "p − y，预测概率减真实标签",
            "p(1 − p)(p − y)，含 sigmoid 导数",
            "2(p − y)，误差的两倍",
            "−log p，真实类的负对数概率",
          ],
          correctIndex: 0,
          explanation:
            "推导中 softmax 的雅可比项与交叉熵的 1/p 恰好抵消，并用到 ∑y_k = 1，最终 ∂L/∂z_k = p_k − y_k。含 p(1−p) 的是 sigmoid + MSE 的情形。",
        },
        {
          id: "ls-q3",
          question: "Focal Loss 缓解极端类别不平衡的机制是什么？",
          options: [
            "给多数类整体乘一个小于 1 的固定权重",
            "在交叉熵上乘 (1 − p_t)^γ，把已分对且有信心的易样本权重压到近零，聚焦难样本",
            "对少数类样本做数据增强",
            "把交叉熵换成 MSE 以减小离群点影响",
          ],
          correctIndex: 1,
          explanation:
            "调制因子依赖每个样本自身的置信度：p_t = 0.9 时因子仅 0.01，p_t = 0.1 时约 0.81，因此海量简单负样本被静音，梯度让位给难样本。固定权重是类别加权 CE 的做法。",
        },
      ],
      quizEn: [
        {
          id: "ls-q1",
          question: "Least-squares (MSE) loss is equivalent to maximum likelihood under which assumption?",
          options: [
            "Observation errors are Gaussian with zero mean",
            "Labels follow a Bernoulli distribution",
            "Errors follow a Laplace distribution",
            "Samples follow a uniform distribution",
          ],
          correctIndex: 0,
          explanation:
            "Plug y = f(x) + ε with ε ∼ N(0, σ²) into −log p(y|x); after dropping parameter-free constants only the (y − f(x))² term remains, i.e. MSE. Laplace noise yields MAE, Bernoulli yields BCE.",
        },
        {
          id: "ls-q2",
          question: "What is the gradient of softmax + cross-entropy with respect to the logits?",
          options: [
            "p − y: predicted probability minus the true label",
            "p(1 − p)(p − y), including the sigmoid derivative",
            "2(p − y): twice the error",
            "−log p: the negative log-probability of the true class",
          ],
          correctIndex: 0,
          explanation:
            "In the derivation the softmax Jacobian term cancels the 1/p from cross-entropy, and ∑y_k = 1 is used, leaving ∂L/∂z_k = p_k − y_k. The version with p(1−p) is sigmoid + MSE.",
        },
        {
          id: "ls-q3",
          question: "By what mechanism does Focal Loss ease extreme class imbalance?",
          options: [
            "It multiplies the majority class by a fixed weight below 1",
            "It scales cross-entropy by (1 − p_t)^γ, pushing confidently correct easy examples near zero weight so attention goes to hard examples",
            "It augments data for the minority class",
            "It replaces cross-entropy with MSE to reduce outlier influence",
          ],
          correctIndex: 1,
          explanation:
            "The modulating factor depends on each sample's own confidence: at p_t = 0.9 it is only 0.01, at p_t = 0.1 about 0.81, so masses of easy negatives are silenced and gradients go to hard examples. Fixed weights are what class-weighted CE does.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "一条主线：$L = -\\log p(y|x)$。MSE = 高斯噪声 MLE，MAE = 拉普拉斯 MLE，BCE = 伯努利 MLE，交叉熵 = 多项分布 MLE。选损失就是选分布假设。",
        "$H(p,q) = H(p) + D_{KL}(p\\|q)$，$p$ 固定时最小化交叉熵就是最小化 KL —— 本质在逼近真实分布，因此输出天然应被当作分布、要看校准。",
        "Softmax 交叉熵的梯度是 $p - y$（Sigmoid+BCE 是 $\\hat y - y$）：对数抵消了 softmax 的雅可比，这是「输出层与损失配对设计」的数学根据。",
        "交叉熵对自信错误罚分无上界（$-\\log p \\to \\infty$），MSE 罚分有界；MSE 因高斯薄尾而怕离群点，MAE 因梯度恒为 $\\pm1$ 而在最优解附近跳动，Huber 用 $\\delta$ 折中。",
        "场景清单：不平衡 → 加权 CE / Focal $(1-p_t)^\\gamma\\log p_t$；有离群点 → Huber/SmoothL1；要间隔 → Hinge；多标签 → 独立 Sigmoid+BCE；写自定义损失后必做数值梯度校验。",
      ],
      itemsEn: [
        "One thread: $L = -\\log p(y|x)$. MSE = Gaussian MLE, MAE = Laplace MLE, BCE = Bernoulli MLE, cross-entropy = multinomial MLE. Choosing a loss means choosing a distribution.",
        "$H(p,q) = H(p) + D_{KL}(p\\|q)$, so with $p$ fixed minimizing cross-entropy minimizes KL — you are approximating the true distribution, which is why outputs deserve to be treated as distributions and checked for calibration.",
        "The softmax cross-entropy gradient is $p - y$ (sigmoid + BCE gives $\\hat y - y$): the logarithm cancels the softmax Jacobian, which is the mathematical basis for co-designing output layer and loss.",
        "Cross-entropy's penalty for a confident error is unbounded ($-\\log p \\to \\infty$); MSE's is bounded. MSE fears outliers because Gaussians have thin tails; MAE jitters near the optimum because its gradient stays $\\pm1$; Huber mediates with $\\delta$.",
        "Scene list: imbalance → weighted CE or focal $(1-p_t)^\\gamma\\log p_t$; outliers → Huber/SmoothL1; margins → hinge; multilabel → independent sigmoid + BCE; and always gradcheck a custom loss numerically.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "损失函数把「概率模型」与「优化」接在一起：先有分布假设才有损失，有了损失才有梯度。逻辑回归是 BCE + 线性模型的特例，感知机可视为 hinge/阶跃损失的极端离散版本；而交叉熵与 KL 的关系在生成模型（VAE 的 ELBO、扩散模型的去噪目标）里会以同一种手法反复出现。梯度如何被这些损失驱动着走完参数空间，是随机梯度下降一课的主题。",
      markdownEn:
        "The loss is where a probabilistic model meets optimization: a distributional assumption yields a loss, and a loss yields gradients. Logistic regression is BCE with a linear model, and the perceptron can be read as an extreme, discretized hinge/step loss. The cross-entropy–KL identity reappears with the same move inside generative models (the VAE's ELBO, diffusion denoising objectives). How these losses drive gradients through parameter space is the next lesson's subject.",
      relatedCourses: ["linear-regression", "logistic-regression", "perceptron", "stochastic-gradient-descent"],
      relatedNodes: ["dl-loss", "math-probability", "math-distributions", "ml-logistic-regression", "math-optimization"],
    },
  ],
};
