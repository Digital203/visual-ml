import type { Course } from "@/lib/types";

export const probabilityCourse: Course = {
  slug: "probability-basics",
  moduleId: "math",
  order: 103,
  title: "Probability Foundations",
  titleZh: "概率论基础与常见分布",
  tagline: "用概率语言描述不确定性，用分布刻画数据",
  taglineEn: "Describe uncertainty in the language of probability, characterize data with distributions",
  description:
    "从条件概率与独立性出发，建立随机变量、期望方差的计算能力，认识伯努利、二项、高斯、指数等核心分布，最后用极大似然估计打通「概率」与「损失函数」之间的桥。",
  descriptionEn:
    "Starting from conditional probability and independence, build fluency with random variables, expectation, and variance; meet the Bernoulli, binomial, Gaussian, and exponential families; and finish by bridging “probability” to “loss function” through maximum likelihood estimation.",
  difficulty: "beginner",
  estimatedMinutes: 35,
  nodeIds: ["math-probability", "math-distributions"],
  prerequisites: [],
  widgets: [],
  accent: "#2b46c8",
  glyph: "℗",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "会用 $P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}$ 做条件概率计算，能区分「互斥」与「独立」这两个常被混淆的概念。",
        "能对离散与连续随机变量计算期望 $\\mathbb{E}[X]$ 与方差 $\\mathrm{Var}(X)$，并使用线性性质 $\\mathbb{E}[aX+b]=a\\mathbb{E}[X]+b$。",
        "说出伯努利、二项、均匀、指数、高斯分布的概率（密度）函数、期望与方差，并能为实际场景选对分布模型。",
        "理解大数定律的经验含义，并能完整推导高斯均值极大似然估计就是样本均值——理解「最小二乘 = 极大似然」。",
      ],
      itemsEn: [
        "Compute conditional probabilities with $P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}$, and keep “mutually exclusive” and “independent” apart — two concepts constantly confused.",
        "Compute the expectation $\\mathbb{E}[X]$ and variance $\\mathrm{Var}(X)$ of discrete and continuous random variables, using linearity such as $\\mathbb{E}[aX+b]=a\\mathbb{E}[X]+b$.",
        "State the pmf/pdf, mean, and variance of the Bernoulli, binomial, uniform, exponential, and Gaussian models, and pick the right distribution for a real scenario.",
        "Grasp the practical meaning of the law of large numbers, and fully derive that the maximum-likelihood estimate of a Gaussian mean is the sample average — the reason “least squares equals maximum likelihood”."
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要概率论",
      markdown: `机器学习从来不输出「是猫」，它输出「是猫的概率是 0.93」。整个领域建立在一条认识论宣言上：**世界是不确定的，而不确定是可以被量化管理的**。

看看概率语言渗透在哪里：

- **模型本身就是概率模型**：逻辑回归输出 $\\sigma(w^Tx)$，解释为 $P(y=1\\mid x)$；朴素贝叶斯直接假设特征条件独立来近似 $P(x\\mid y)$；语言模型预测的是下一个 token 在整个词表上的分布。
- **损失函数是概率推导出来的**：交叉熵损失来自负对数似然，MSE 来自高斯噪声假设下的极大似然。知道这一点，你就知道「换损失函数」等价于「换噪声分布假设」。
- **泛化理论用概率陈述**：训练误差与测试误差的差距以概率 $1-\\delta$ 被 $O(\\sqrt{\\frac{\\log(1/\\delta)}{n}})$ 控制——没有大数定律与集中不等式，就没有学习理论。
- **工程决策依赖分布**：异常检测问「样本落在分布尾部的概率多小」；A/B 实验问「观测到的差异是噪声的概率多大」；不确定性估计决定自动驾驶什么时候该把方向盘交还人类。

不会概率论的人把 0.93 当成「置信度分数」随便用；会概率论的人知道它是频率、是信念度还是似然的归一化，以及什么时候这个解释会失效。概率不是机器学习的装饰，它是模型输出的**语义**。`,
      markdownEn: `Machine learning never outputs "it is a cat"; it outputs "the probability it is a cat is 0.93". The whole field rests on an epistemological declaration: **the world is uncertain, and uncertainty can be quantified and managed**.

See how thoroughly the probabilistic language pervades it:

- **The models themselves are probabilistic**: logistic regression outputs $\\sigma(w^Tx)$, read as $P(y=1\\mid x)$; naive Bayes assumes feature independence to approximate $P(x\\mid y)$; a language model predicts a distribution over the vocabulary for the next token.
- **Loss functions are probability derivations**: cross-entropy comes from negative log-likelihood, and MSE from maximum likelihood under Gaussian noise. Once you know this, "changing the loss" is the same as "changing the noise assumption".
- **Generalization theory speaks in probabilities**: the gap between training and test error is bounded by $O(\\sqrt{\\frac{\\log(1/\\delta)}{n}})$ with probability $1-\\delta$ — without the law of large numbers and concentration inequalities there is no learning theory.
- **Engineering decisions run on distributions**: anomaly detection asks "how much probability sits in the tail where this sample landed"; A/B testing asks "how probable is that observed gap under pure noise"; uncertainty estimation decides when a self-driving car should hand the wheel back to a human.

Without probability, 0.93 is a vibes-based "confidence score"; with it you know whether the number is a frequency, a degree of belief, or a normalized likelihood — and when that interpretation breaks. Probability is not decoration on machine learning; it is the **semantics** of model output.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**概率是「面积」。** 把所有可能的结果铺成一条单位长的数轴（或一片单位面积），事件的概率就是它占的那段长度。条件概率 $P(A\\mid B)$ 是**镜头切换**：不再看全宇宙，只看 $B$ 发生的那个子宇宙，然后数 $A$ 在其中占多大比例。所以 $P(A\\mid B)$ 可以和 $P(B\\mid A)$ 差出十万八千里——「病人中得病的比例」与「得病的人里呈阳性的比例」是两个完全不同的镜头。这就是贝叶斯定理要解决的「逆镜头」问题。

**独立是「信息不带来变化」**。$P(A\\mid B)=P(A)$：知道 $B$ 不改变你对 $A$ 的任何判断。注意独立与互斥相反：互斥是「你活我就不能活」，天然**高度相关**；独立是「你的生死与我无关」。两个事件若能同时发生才谈得上独立。

**期望是杠杆的平衡点。** 把概率分布画成地形，期望 $\\mathbb{E}[X]=\\sum xp(x)$ 是重心位置。方差 $\\mathrm{Var}(X)=\\mathbb{E}[(X-\\mu)^2]$ 是质量绕重心的**转动惯量**：两个均值相同的投资回报分布，方差大意味着大起大落。标准差 $\\sigma$ 的好处是单位与原始数据一致，「±1σ 内约 68%」这类口诀全部源自高斯分布。

**分布是「数据的模具」。** 建模前先问：我的数据像哪个模具倒出来的？
- 一次点击/转化，非 0 即 1 → 伯努利；
- $n$ 次独立尝试成功几次 → 二项；
- 等待下一班地铁还要多久（无记忆）→ 指数；
- 身高、测量误差、大量独立小因素之和 → 高斯（中心极限定理保证）。

**大数定律：波动是短期幻觉。** 抛硬币前 10 次出现 8 次正面毫不稀奇，前 100 万次里正面占比会稳稳锁在 0.5 附近。经验分布随样本量增大而贴紧真实分布——这既给「频率」下了定义，也给「用频率估计一切」的机器学习方法论发了执照。样本少的时候别急着下结论，是这一定理最实用的工程推论。`,
      markdownEn: `**Probability is area.** Spread every possible outcome along a unit interval (or a unit area); an event's probability is the share of length it occupies. Conditional probability $P(A\\mid B)$ is a **camera switch**: stop watching the whole universe, watch only the sub-universe where $B$ happened, and measure what fraction of it contains $A$. That is why $P(A\\mid B)$ and $P(B\\mid A)$ can be worlds apart — "the share of patients who are sick" and "the share of sick people who test positive" are different cameras. The Bayesian theorem exists exactly to run the camera in reverse.

**Independence means "your news changes nothing of mine"**: $P(A\\mid B)=P(A)$ — learning $B$ leaves your judgment of $A$ untouched. Note independence is the opposite of mutual exclusivity: exclusive events "cannot coexist", which is a strong **relation**; independent events say "your outcome is irrelevant to mine". Only events that can happen together can even be independent.

**Expectation is the balance point of a seesaw.** Draw the distribution as terrain and $\\mathbb{E}[X]=\\sum xp(x)$ is its center of mass. The variance $\\mathrm{Var}(X)=\\mathbb{E}[(X-\\mu)^2]$ is the **moment of inertia** around that center: two investment returns with equal means differ wildly if one has larger variance. The standard deviation $\\sigma$ is handy because it shares units with the data, and mnemonics like "about 68% within ±1σ" all come from the Gaussian.

**A distribution is a mold for data.** Before modeling, ask which mold your data was poured from:
- one click/conversion, all-or-nothing → Bernoulli;
- how many successes in $n$ independent trials → binomial;
- how long until the next train (memoryless) → exponential;
- heights, measurement errors, sums of many small independent factors → Gaussian (the central limit theorem guarantees it).

**Law of large numbers: volatility is a short-term illusion.** Eight heads in ten flips is unremarkable; over a million flips the head-share locks onto 0.5 with unnerving stability. The empirical distribution clamps onto the true one as samples accumulate — simultaneously defining "frequency" and licensing the frequency-estimating methodology of machine learning. The most practical corollary: do not rush to conclusions on small samples.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**条件概率（Conditional Probability）**：$P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}$，在 $B$ 已发生的缩小样本空间里重新度量 $A$。乘法定理 $P(A\\cap B)=P(A\\mid B)P(B)$ 与链式法则 $P(x_1,\\dots,x_n)=\\prod_i P(x_i\\mid x_{<i})$ 是语言模型的分解基础。",
        "**独立性（Independence）**：$P(A\\cap B)=P(A)P(B)$ 时称 $A,B$ 独立，即 $P(A\\mid B)=P(A)$。与「互斥」不同：互斥事件（$P(A\\cap B)=0$）只要各自概率为正就必然不独立。",
        "**随机变量（Random Variable）**：把样本点映射为数值的函数 $X:\\Omega\\to\\mathbb{R}$。离散型用概率质量函数 $p(x)$ 描述，连续型用概率密度 $p(x)$——密度本身不是概率，只有区间积分 $\\int_a^b p(x)dx$ 才是。",
        "**期望与方差（Expectation & Variance）**：$\\mathbb{E}[X]=\\sum_x xp(x)$ 或 $\\int xp(x)dx$；$\\mathrm{Var}(X)=\\mathbb{E}[(X-\\mu)^2]=\\mathbb{E}[X^2]-(\\mathbb{E}[X])^2$。期望线性恒成立；方差在独立条件下才可加：$\\mathrm{Var}(X+Y)=\\mathrm{Var}(X)+\\mathrm{Var}(Y)$。",
        "**大数定律（Law of Large Numbers）**：独立同分布样本均值 $\\bar{X}_n=\\frac1n\\sum_i X_i$ 随 $n$ 增大依概率收敛于 $\\mathbb{E}[X]$，偏差量级约 $O(1/\\sqrt{n})$。它是蒙特卡洛估计、经验风险最小化的理论地基。",
        "**伯努利与二项分布（Bernoulli & Binomial）**：单次试验 $P(X=1)=p$，$\\mathbb{E}=p$、$\\mathrm{Var}=p(1-p)$；$n$ 次独立伯努利之和为二项分布 $P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}$，$\\mathbb{E}=np$、$\\mathrm{Var}=np(1-p)$。",
        "**高斯分布（Gaussian）**：$p(x)=\\frac{1}{\\sqrt{2\\pi\\sigma^2}}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}$，由均值 $\\mu$ 与方差 $\\sigma^2$ 完全决定；68-95-99.7 法则；独立高斯之和仍是高斯；中心极限定理说明它为何无处不在。",
        "**指数分布与无记忆性（Exponential）**：$p(x)=\\lambda e^{-\\lambda x}$（$x\\ge 0$），$\\mathbb{E}=1/\\lambda$；$P(X>s+t\\mid X>s)=P(X>t)$——「等了多久」不影响「还要等多久」，是泊松过程等待时间的分布。",
        "**对数似然（Log-Likelihood）**：$\\ell(\\theta)=\\sum_i \\log p(x_i;\\theta)$。取对数把连乘变连加、把下溢变加法，负对数似然（NLL）就是交叉熵等损失的本来面目。",
      ],
      itemsEn: [
        "**Conditional probability**: $P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}$, re-measuring $A$ inside the shrunken sample space where $B$ holds. The product rule $P(A\\cap B)=P(A\\mid B)P(B)$ and the chain rule $P(x_1,\\dots,x_n)=\\prod_i P(x_i\\mid x_{<i})$ are the decomposition underlying language models.",
        "**Independence**: $A,B$ are independent when $P(A\\cap B)=P(A)P(B)$, i.e. $P(A\\mid B)=P(A)$. Unlike mutual exclusivity: exclusive events ($P(A\\cap B)=0$) with positive probabilities are necessarily dependent.",
        "**Random variable**: a function $X:\\Omega\\to\\mathbb{R}$ mapping outcomes to numbers. Discrete ones are described by a probability mass function $p(x)$; continuous ones by a density — the density value is not a probability; only $\\int_a^b p(x)dx$ is.",
        "**Expectation & variance**: $\\mathbb{E}[X]=\\sum_x xp(x)$ or $\\int xp(x)dx$; $\\mathrm{Var}(X)=\\mathbb{E}[(X-\\mu)^2]=\\mathbb{E}[X^2]-(\\mathbb{E}[X])^2$. Linearity of expectation always holds; variance adds only under independence: $\\mathrm{Var}(X+Y)=\\mathrm{Var}(X)+\\mathrm{Var}(Y)$.",
        "**Law of large numbers**: for i.i.d. samples, $\\bar{X}_n=\\frac1n\\sum_i X_i$ converges in probability to $\\mathbb{E}[X]$, with deviations of order $O(1/\\sqrt{n})$. It is the theoretical bedrock of Monte Carlo estimation and empirical risk minimization.",
        "**Bernoulli & binomial**: one trial with $P(X=1)=p$, $\\mathbb{E}=p$, $\\mathrm{Var}=p(1-p)$; the sum of $n$ independent Bernoullis is binomial, $P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}$, with $\\mathbb{E}=np$, $\\mathrm{Var}=np(1-p)$.",
        "**Gaussian**: $p(x)=\\frac{1}{\\sqrt{2\\pi\\sigma^2}}e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}$, fully specified by mean $\\mu$ and variance $\\sigma^2$; the 68-95-99.7 rule; sums of independent Gaussians stay Gaussian; the central limit theorem explains its ubiquity.",
        "**Exponential & memorylessness**: $p(x)=\\lambda e^{-\\lambda x}$ for $x\\ge 0$ with $\\mathbb{E}=1/\\lambda$; $P(X>s+t\\mid X>s)=P(X>t)$ — “how long you already waited” never changes “how much longer”, the waiting-time law of Poisson processes.",
        "**Log-likelihood**: $\\ell(\\theta)=\\sum_i \\log p(x_i;\\theta)$. The logarithm turns products into sums and prevents underflow; negative log-likelihood (NLL) is the true identity of losses like cross-entropy.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 条件概率与链式法则

由定义 $P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}$ 立即得到**乘法定理**

$$P(A\\cap B) = P(A\\mid B)P(B) = P(B\\mid A)P(A)$$

反复使用得到**链式法则**：对任意联合分布

$$P(x_1,x_2,\\dots,x_n) = \\prod_{i=1}^{n} P(x_i \\mid x_1,\\dots,x_{i-1})$$

语言模型正是这个乘积的实现：每个因子 $P(x_i\\mid x_{<i})$ 由网络输出。若进一步假设 $A,B$ 独立（$P(A\\mid B)=P(A)$），联合概率退化为乘积 $P(A\\cap B)=P(A)P(B)$——朴素贝叶斯把「特征相互独立」这条**明显不真**的假设用得很成功，说明近似可用比假设保真更重要。

### 2. 期望与方差：定义与线性性质

离散型 $\\mathbb{E}[X]=\\sum_x x\\,p(x)$，连续型 $\\mathbb{E}[X]=\\int_{-\\infty}^{\\infty} x\\,p(x)\\,dx$。最重要的性质是**线性性**（不要求独立）：

$$\\mathbb{E}[aX+bY+c] = a\\,\\mathbb{E}[X] + b\\,\\mathbb{E}[Y] + c$$

方差度量偏离平方的平均：

$$\\mathrm{Var}(X)=\\mathbb{E}\\big[(X-\\mu)^2\\big]=\\mathbb{E}[X^2]-\\big(\\mathbb{E}[X]\\big)^2$$

展开推导：$\\mathbb{E}[(X-\\mu)^2]=\\mathbb{E}[X^2]-2\\mu\\mathbb{E}[X]+\\mu^2=\\mathbb{E}[X^2]-\\mu^2$。相关时

$$\\mathrm{Var}(X+Y)=\\mathrm{Var}(X)+\\mathrm{Var}(Y)+2\\,\\mathrm{Cov}(X,Y)$$

协方差 $\\mathrm{Cov}(X,Y)=\\mathbb{E}[(X-\\mu_X)(Y-\\mu_Y)]$ 非零时方差**不能**简单相加——这是集成方法方差分解、以及特征相关时线性模型系数方差膨胀的共同来源。

### 3. 伯努利、二项与高斯

**伯努利**（一次试验）：$p(x)=p^x(1-p)^{1-x}$，$x\\in\\{0,1\\}$。直接计算 $\\mathbb{E}[X]=p$，$\\mathrm{Var}(X)=p(1-p)$。注意这条 pmf 可整体写成指数形式——逻辑回归的广义线性模型框架由此展开。

**二项**（$n$ 次独立伯努利之和）：成功 $k$ 次的序列有 $\\binom{n}{k}$ 条，每条概率 $p^k(1-p)^{n-k}$：

$$P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k},\\qquad \\mathbb{E}[X]=np,\\qquad \\mathrm{Var}(X)=np(1-p)$$

期望用 $n$ 个伯努利期望相加（线性性，无需独立）；方差用独立性可加。

**高斯**：

$$p(x)=\\frac{1}{\\sqrt{2\\pi\\sigma^2}}\\exp\\Big(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\Big)$$

$\\mu$ 控制位置、$\\sigma$ 控制胖瘦；对数密度 $\\log p(x)=-\\frac{(x-\\mu)^2}{2\\sigma^2}-\\log\\sqrt{2\\pi\\sigma^2}$ 是**关于 $x$ 的二次函数**——这是「高斯 = 二次损失」的根源。独立高斯之和仍高斯：$X+Y\\sim\\mathcal{N}(\\mu_X+\\mu_Y,\\sigma_X^2+\\sigma_Y^2)$。

**指数**：$p(x)=\\lambda e^{-\\lambda x}$，$x\\ge0$。无记忆性验证：$P(X>t)=e^{-\\lambda t}$，故 $\\frac{P(X>s+t)}{P(X>s)}=e^{-\\lambda t}=P(X>t)$。

### 4. 极大似然估计：高斯均值推导

似然把「给定参数看数据」的函数反过来看：$L(\\theta)=\\prod_i p(x_i;\\theta)$，MLE 选让观测数据最不意外的参数。取对数（单调不改变最优位置，连乘变连加）：

$$\\hat\\theta_{\\mathrm{MLE}}=\\arg\\max_\\theta \\sum_{i=1}^n \\log p(x_i;\\theta)$$

**推导高斯均值**：设 $x_1,\\dots,x_n$ 独立同分布于 $\\mathcal{N}(\\mu,\\sigma^2)$，$\\sigma^2$ 已知：

$$\\ell(\\mu) = \\sum_{i=1}^n \\Big[-\\frac{(x_i-\\mu)^2}{2\\sigma^2}-\\log\\sqrt{2\\pi\\sigma^2}\\Big] = -\\frac{1}{2\\sigma^2}\\sum_{i=1}^n (x_i-\\mu)^2 + \\text{const}$$

对 $\\mu$ 求导置零：

$$\\frac{d\\ell}{d\\mu}=\\frac{1}{\\sigma^2}\\sum_{i=1}^n (x_i-\\mu)=0 \\;\\Rightarrow\\; \\hat\\mu_{\\mathrm{MLE}}=\\frac1n\\sum_{i=1}^n x_i$$

**极大似然 = 最小二乘**：最大化 $\\ell$ 恰好等价于最小化平方和 $\\sum_i(x_i-\\mu)^2$。把 $\\mu$ 换成 $w^Tx$ 就是线性回归。同样的推导在伯努利族进行：最大化 $\\sum_i[x_i\\log p+(1-x_i)\\log(1-p)]$ 得到的正是最小化交叉熵——**损失函数不是设计出来的，是分布假设推出来的**。`,
      markdownEn: `### 1. Conditional probability and the chain rule

From $P(A\\mid B)=\\frac{P(A\\cap B)}{P(B)}$ the **product rule** follows immediately:

$$P(A\\cap B) = P(A\\mid B)P(B) = P(B\\mid A)P(A)$$

Applying it repeatedly gives the **chain rule**: for any joint distribution

$$P(x_1,x_2,\\dots,x_n) = \\prod_{i=1}^{n} P(x_i \\mid x_1,\\dots,x_{i-1})$$

A language model is precisely this product's implementation, each factor $P(x_i\\mid x_{<i})$ produced by the network. If we further assume independence ($P(A\\mid B)=P(A)$), the joint collapses to $P(A\\cap B)=P(A)P(B)$ — naive Bayes exploits this **manifestly false** feature-independence assumption with great success, proof that a useful approximation beats a faithful assumption.

### 2. Expectation and variance: definitions and linearity

Discrete: $\\mathbb{E}[X]=\\sum_x x\\,p(x)$; continuous: $\\mathbb{E}[X]=\\int_{-\\infty}^{\\infty} x\\,p(x)\\,dx$. The key property is **linearity** (no independence needed):

$$\\mathbb{E}[aX+bY+c] = a\\,\\mathbb{E}[X] + b\\,\\mathbb{E}[Y] + c$$

Variance is the mean squared deviation:

$$\\mathrm{Var}(X)=\\mathbb{E}\\big[(X-\\mu)^2\\big]=\\mathbb{E}[X^2]-\\big(\\mathbb{E}[X]\\big)^2$$

Expanding: $\\mathbb{E}[(X-\\mu)^2]=\\mathbb{E}[X^2]-2\\mu\\mathbb{E}[X]+\\mu^2=\\mathbb{E}[X^2]-\\mu^2$. When correlated,

$$\\mathrm{Var}(X+Y)=\\mathrm{Var}(X)+\\mathrm{Var}(Y)+2\\,\\mathrm{Cov}(X,Y)$$

and a nonzero $\\mathrm{Cov}(X,Y)=\\mathbb{E}[(X-\\mu_X)(Y-\\mu_Y)]$ is exactly why variances refuse to simply add — the shared mechanism behind variance decomposition in ensembles and inflated coefficient variance under correlated features.

### 3. Bernoulli, binomial, and Gaussian

**Bernoulli** (one trial): $p(x)=p^x(1-p)^{1-x}$ on $x\\in\\{0,1\\}$. Direct computation gives $\\mathbb{E}[X]=p$, $\\mathrm{Var}(X)=p(1-p)$. Notice the pmf packs into a single exponential form — the doorway to the generalized-linear-model view of logistic regression.

**Binomial** (sum of $n$ independent Bernoullis): there are $\\binom{n}{k}$ sequences with $k$ successes, each of probability $p^k(1-p)^{n-k}$:

$$P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k},\\qquad \\mathbb{E}[X]=np,\\qquad \\mathrm{Var}(X)=np(1-p)$$

The expectation sums $n$ Bernoulli expectations (linearity, no independence required); the variance uses independence.

**Gaussian**:

$$p(x)=\\frac{1}{\\sqrt{2\\pi\\sigma^2}}\\exp\\Big(-\\frac{(x-\\mu)^2}{2\\sigma^2}\\Big)$$

$\\mu$ sets location, $\\sigma$ sets width; the log-density $\\log p(x)=-\\frac{(x-\\mu)^2}{2\\sigma^2}-\\log\\sqrt{2\\pi\\sigma^2}$ is a **quadratic in $x$** — the root of the equation "Gaussian = quadratic loss". Sums of independent Gaussians remain Gaussian: $X+Y\\sim\\mathcal{N}(\\mu_X+\\mu_Y,\\sigma_X^2+\\sigma_Y^2)$.

**Exponential**: $p(x)=\\lambda e^{-\\lambda x}$, $x\\ge0$. Memorylessness check: $P(X>t)=e^{-\\lambda t}$, hence $\\frac{P(X>s+t)}{P(X>s)}=e^{-\\lambda t}=P(X>t)$.

### 4. Maximum likelihood: deriving the Gaussian mean

The likelihood reads the same function backwards — "given data, which parameter makes it least surprising": $L(\\theta)=\\prod_i p(x_i;\\theta)$. Take logs (monotone, so the optimum is unchanged; products become sums):

$$\\hat\\theta_{\\mathrm{MLE}}=\\arg\\max_\\theta \\sum_{i=1}^n \\log p(x_i;\\theta)$$

**Deriving the Gaussian mean**: let $x_1,\\dots,x_n$ be i.i.d. $\\mathcal{N}(\\mu,\\sigma^2)$ with known $\\sigma^2$:

$$\\ell(\\mu) = \\sum_{i=1}^n \\Big[-\\frac{(x_i-\\mu)^2}{2\\sigma^2}-\\log\\sqrt{2\\pi\\sigma^2}\\Big] = -\\frac{1}{2\\sigma^2}\\sum_{i=1}^n (x_i-\\mu)^2 + \\text{const}$$

Differentiate and set to zero:

$$\\frac{d\\ell}{d\\mu}=\\frac{1}{\\sigma^2}\\sum_{i=1}^n (x_i-\\mu)=0 \\;\\Rightarrow\\; \\hat\\mu_{\\mathrm{MLE}}=\\frac1n\\sum_{i=1}^n x_i$$

**Maximum likelihood = least squares**: maximizing $\\ell$ is exactly minimizing $\\sum_i(x_i-\\mu)^2$. Replace $\\mu$ with $w^Tx$ and you have linear regression. Run the same derivation on the Bernoulli family — maximizing $\\sum_i[x_i\\log p+(1-x_i)\\log(1-p)]$ — and you get cross-entropy minimization. **Loss functions are not designed; they are derived from distributional assumptions.**`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `画面像一张手绘的概率标本图鉴，分三块。

**左上：条件概率的镜头。** 一个大圆代表全样本空间，内有两个部分重叠的椭圆 $A$、$B$。第一格镜头对准整圆，标注「$P(A)$：看全局」；第二格镜头**放大推进到 $B$ 内部**，画面变成以 $B$ 为边界的新圆，重叠区域相对变大，标注「$P(A\\mid B)$：只活在 $B$ 的世界里」。旁边用同一张图对比互斥（两椭圆分离，标注「你死我活，绝不独立」）与独立（重叠恰好等于面积乘积，标注「消息零更新」）。

**右上：一族模具。** 四个小坐标系并排：伯努利是两根不等高的柱（$1-p$ 高、$p$ 矮）；二项是随 $p$ 变化的钟形柱状列，配一个滑动的 $p$ 拨钮；指数是一条从高处指数滑落、永远无记忆衰减的曲线，尾部画一个「忘掉过去」的沙漏；高斯是标准钟形曲线，横轴上依次标出 $\\mu-\\sigma$、$\\mu$、$\\mu+\\sigma$，68%、95% 的面积被涂色。

**下方：样本均值收敛动画条。** 横轴是样本量 $n$（对数刻度），纵轴是 $\\bar X_n$。真实均值处一条水平虚线，一条锯齿状随机游走曲线从剧烈摇摆逐渐贴紧虚线，包络线按 $1/\\sqrt n$ 收窄成喇叭口，旁边标注「大数定律：波动以 $O(1/\\sqrt n)$ 退潮」。`,
      markdownEn: `The picture reads like a hand-drawn probability specimen plate in three panels.

**Upper left: the conditional-probability camera.** A large circle is the whole sample space with two partly overlapping ellipses $A$ and $B$. In frame one the camera frames the full circle, labeled "P(A): the whole world". In frame two the camera **zooms inside $B$**, the frame becoming a new circle bounded by $B$, where the overlap now looks proportionally larger, labeled "P(A|B): living only inside B's world". Beside it the same diagram contrasts mutual exclusivity (separated ellipses, "coexistence forbidden — hardly independent") with independence (overlap exactly equal to the area product, "zero news update").

**Upper right: a shelf of molds.** Four small axes side by side: Bernoulli is two unequal bars ($1-p$ tall, $p$ short); binomial is a bell-shaped row of bars that reshapes as a $p$ slider moves; exponential is a curve sliding down from a cliff with memoryless decay, an hourglass in the tail labeled "forgetting the past"; the Gaussian is the classic bell, with $\\mu-\\sigma$, $\\mu$, $\\mu+\\sigma$ ticked on the axis and the 68% and 95% areas shaded.

**Bottom: a sample-mean convergence strip.** The horizontal axis is the sample size $n$ (log scale), the vertical axis $\\bar X_n$. A dashed horizontal line marks the true mean; a jagged random-walk curve starts in violent swings and gradually clamps onto the line, its envelope narrowing like a trumpet mouth at rate $1/\\sqrt n$, annotated "law of large numbers: volatility recedes at $O(1/\\sqrt n)$".`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

rng = np.random.default_rng(42)

# 1) 大数定律：掷硬币频率随样本量收敛到 p = 0.5
p_true = 0.5
flips = rng.random(100_000) < p_true        # 伯努利抽样
freqs = np.cumsum(flips) / np.arange(1, 100_001)
for n in (10, 100, 1_000, 10_000, 100_000):
    print(f"n={n:>6}  正面频率={freqs[n-1]:.4f}")

# 2) 二项分布：理论概率 vs 蒙特卡洛频率（打印对照表）
n, k = 10, 3
coef = np.prod(np.arange(n - k + 1, n + 1)) / np.prod(np.arange(1, k + 1))
p_theory = coef * p_true**k * (1 - p_true)**(n - k)
counts = (rng.random((200_000, n)) < p_true).sum(axis=1)  # 二项样本
print(f"P(X={k}) 理论={p_theory:.4f} 经验={np.mean(counts == k):.4f}")
print(f"均值 理论={n * p_true} 经验={counts.mean():.3f}")

# 3) 高斯：样本矩 vs 理论矩 + 68-95 法则对照表
x = rng.normal(loc=2.0, scale=3.0, size=50_000)
print(f"均值 理论=2.00 经验={x.mean():.3f} | 标准差 理论=3.00 经验={x.std():.3f}")
print("落在 μ±1σ/±2σ 比例（理论 0.683 / 0.954）:")
for z in (1, 2):
    frac = np.mean(np.abs(x - 2.0) <= z * 3.0)
    print(f"  ±{z}σ: {frac:.3f}")

# 4) 高斯均值的 MLE 就是样本均值（对数似然网格搜索验证）
mus = np.linspace(1.5, 2.5, 1001)
lls = -np.sum((x[None, :] - mus[:, None]) ** 2, axis=1) / (2 * 3.0**2)
print(f"MLE μ̂ = {mus[lls.argmax()]:.3f}  样本均值 = {x.mean():.3f}")
\`\`\`

> 实际项目用 \`scipy.stats\`：\`binom.pmf(k, n, p)\`、\`norm.pdf/logpdf\`、\`expon\` 等直接给出密度、分布与分位数；\`rng.binom(n, p)\`、\`rng.normal(mu, sigma, size)\` 是正规采样接口，上面的手写实现只为暴露公式。`,
      markdownEn: `\`\`\`python
import numpy as np

rng = np.random.default_rng(42)

# 1) law of large numbers: coin frequency converges to p = 0.5 as n grows
p_true = 0.5
flips = rng.random(100_000) < p_true        # Bernoulli sampling
freqs = np.cumsum(flips) / np.arange(1, 100_001)
for n in (10, 100, 1_000, 10_000, 100_000):
    print(f"n={n:>6}  head freq={freqs[n-1]:.4f}")

# 2) binomial: theoretical probability vs Monte Carlo frequency (comparison table)
n, k = 10, 3
coef = np.prod(np.arange(n - k + 1, n + 1)) / np.prod(np.arange(1, k + 1))
p_theory = coef * p_true**k * (1 - p_true)**(n - k)
counts = (rng.random((200_000, n)) < p_true).sum(axis=1)  # binomial samples
print(f"P(X={k}) theory={p_theory:.4f} empirical={np.mean(counts == k):.4f}")
print(f"mean theory={n * p_true} empirical={counts.mean():.3f}")

# 3) Gaussian: sample moments vs theoretical moments + 68-95 rule table
x = rng.normal(loc=2.0, scale=3.0, size=50_000)
print(f"mean theory=2.00 empirical={x.mean():.3f} | std theory=3.00 empirical={x.std():.3f}")
print("fraction within μ±1σ / ±2σ (theory 0.683 / 0.954):")
for z in (1, 2):
    frac = np.mean(np.abs(x - 2.0) <= z * 3.0)
    print(f"  ±{z}σ: {frac:.3f}")

# 4) the Gaussian mean's MLE is the sample mean (verified by a log-likelihood grid search)
mus = np.linspace(1.5, 2.5, 1001)
lls = -np.sum((x[None, :] - mus[:, None]) ** 2, axis=1) / (2 * 3.0**2)
print(f"MLE μ̂ = {mus[lls.argmax()]:.3f}  sample mean = {x.mean():.3f}")
\`\`\`

> In real projects use \`scipy.stats\`: \`binom.pmf(k, n, p)\`, \`norm.pdf/logpdf\`, \`expon\`, and friends give densities, distributions, and quantiles directly; \`rng.binom(n, p)\` and \`rng.normal(mu, sigma, size)\` are the proper sampling interfaces — the hand-rolled versions above exist only to expose the formulas.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **分类模型的概率输出**：逻辑回归/神经网络的 softmax 输出经校准后就是 $P(y\\mid x)$，用于风险分级（信贷违约、疾病筛查）。未校准的深度网络常「过度自信」，需要温度缩放或 Platt 缩放做概率校准。
- **交叉熵与 MLE**：分类损失即负对数似然；语言模型的困惑度 $\\mathrm{PPL}=e^{-\\frac1n\\sum_i\\log p(x_i\\mid x_{<i})}$ 直接由对数似然定义——训练 LM 就是在压缩「对下一个 token 的不确定性」。
- **异常检测**：把样本的对数似然或马氏距离 $(x-\\mu)^T\\Sigma^{-1}(x-\\mu)$ 当分数，尾部概率低于阈值即判异常；VAE 的重构误差、孤立森林的「稀有性」都是同一思想。
- **A/B 测试与实验平台**：点击率是伯努利比例，两组差异的判定建立在二项/正态近似与假设检验之上；样本量估算公式来自方差 $p(1-p)$ 与目标精度。
- **排队与生存分析**：服务器请求间隔近似泊松过程（指数等待时间），用户留存衰减、设备寿命常用指数/威布尔族建模；「无记忆」假设是否成立本身就是要检验的问题。
- **注意事项**：连续密度值可以大于 1，别拿密度当概率比较；小样本下频率严重偏离概率，先做功效分析再上实验；分布拟合前先画直方图/QQ 图验证，重尾数据强行套高斯会让均值估计和置信区间双双失真。`,
      markdownEn: `- **Probabilistic outputs of classifiers**: calibrated softmax outputs are usable $P(y\\mid x)$, driving risk tiers (credit default, disease screening). Uncalibrated deep nets are famously overconfident, needing temperature scaling or Platt scaling.
- **Cross-entropy and MLE**: the classification loss is negative log-likelihood; a language model's perplexity $\\mathrm{PPL}=e^{-\\frac1n\\sum_i\\log p(x_i\\mid x_{<i})}$ is defined by log-likelihood outright — training an LM is compressing uncertainty about the next token.
- **Anomaly detection**: score samples by log-likelihood or Mahalanobis distance $(x-\\mu)^T\\Sigma^{-1}(x-\\mu)$ and flag the probability tails; VAE reconstruction error and isolation forests' "rarity" are the same idea.
- **A/B testing and experimentation platforms**: click-through rate is a Bernoulli proportion, and verdicts on two-arm gaps rest on binomial/normal approximations and hypothesis testing; sample-size formulas come straight from the variance $p(1-p)$ and the target precision.
- **Queueing and survival analysis**: request inter-arrival times are roughly Poisson processes (exponential waiting times); user-retention decay and device lifetimes are commonly modeled with exponential/Weibull families — and whether "memoryless" holds is itself a hypothesis to check.
- **Caveats**: continuous densities can exceed 1, so never compare densities as probabilities; frequencies deviate badly from probabilities on small samples — run a power analysis before launching experiments; fit distributions only after inspecting histograms/QQ plots, since forcing a Gaussian onto heavy tails distorts both the mean estimate and any confidence interval.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "pb-q1",
          question: "某疾病患病率 0.1%，检测灵敏度 99%（患者阳性率），假阳性率 1%（健康人阳性率）。某人检测阳性，他真患病的概率最接近下列哪一项？",
          options: [
            "约 99%",
            "约 50%",
            "约 9%",
            "约 0.1%",
          ],
          correctIndex: 2,
          explanation:
            "10 万人中约 100 名患者，其中约 99 人阳性；健康人 99900 名中约 999 人假阳性。阳性总数约 1098，其中真患者 99，占比约 9%。低患病率下假阳性数量碾压真阳性——这就是贝叶斯定理要纠正的直觉盲区。",
        },
        {
          id: "pb-q2",
          question: "设 X 服从二项分布 B(100, 0.3)，则 E[X] 与 Var(X) 分别是？",
          options: [
            "E = 30，Var = 21",
            "E = 30，Var = 30",
            "E = 300，Var = 21",
            "E = 0.3，Var = 0.21",
          ],
          correctIndex: 0,
          explanation:
            "二项分布的期望 E = np = 100 × 0.3 = 30，方差 Var = np(1−p) = 100 × 0.3 × 0.7 = 21。它们来自 n 个独立伯努利的期望线性相加、方差独立可加。",
        },
        {
          id: "pb-q3",
          question: "为什么「最小化均方误差（MSE）」等价于「高斯噪声假设下的极大似然估计」？",
          options: [
            "因为 MSE 就是根据中心极限定理构造出来的",
            "因为高斯对数密度是 −(x−μ)²/2σ² 加常数，最大化对数似然即最小化平方误差和",
            "因为 MSE 的梯度形式比似然函数更好求导",
            "因为两者都要求样本量趋于无穷",
          ],
          correctIndex: 1,
          explanation:
            "对 yᵢ = f(xᵢ) + ε、ε ∼ N(0, σ²) 写出对数似然，唯一含参数的项是 −Σ(yᵢ − f(xᵢ))²/2σ²，与 −MSE 单调对应，因此 argmax 似然 = argmin MSE。换成拉普拉斯噪声，同样的推导会给出绝对误差损失。",
        },
      ],
      quizEn: [
        {
          id: "pb-q1",
          question: "A disease has prevalence 0.1%; a test has sensitivity 99% (true-positive rate) and a 1% false-positive rate. Someone tests positive — which value is closest to the probability they truly have the disease?",
          options: [
            "About 99%",
            "About 50%",
            "About 9%",
            "About 0.1%",
          ],
          correctIndex: 2,
          explanation:
            "Out of 100,000 people, about 100 are patients, roughly 99 of whom test positive; among the 99,900 healthy, about 999 false positives appear. Of roughly 1,098 positives only 99 are real patients — about 9%. At low prevalence false positives swamp the true ones; this is the intuition blind spot Bayes' theorem corrects.",
        },
        {
          id: "pb-q2",
          question: "If X follows the binomial distribution B(100, 0.3), what are E[X] and Var(X)?",
          options: [
            "E = 30, Var = 21",
            "E = 30, Var = 30",
            "E = 300, Var = 21",
            "E = 0.3, Var = 0.21",
          ],
          correctIndex: 0,
          explanation:
            "For a binomial, E = np = 100 × 0.3 = 30 and Var = np(1−p) = 100 × 0.3 × 0.7 = 21, inherited from n independent Bernoullis: expectations add by linearity, variances add by independence.",
        },
        {
          id: "pb-q3",
          question: "Why is “minimizing mean squared error” equivalent to “maximum likelihood under Gaussian noise”?",
          options: [
            "Because MSE was constructed from the central limit theorem",
            "Because the Gaussian log-density is −(x−μ)²/2σ² plus a constant, so maximizing likelihood means minimizing the sum of squared errors",
            "Because MSE happens to be easier to differentiate than the likelihood",
            "Because both require the sample size to go to infinity",
          ],
          correctIndex: 1,
          explanation:
            "Write the log-likelihood for yᵢ = f(xᵢ) + ε with ε ∼ N(0, σ²): the only parameter-dependent term is −Σ(yᵢ − f(xᵢ))²/2σ², a monotone mirror of −MSE, so argmax likelihood = argmin MSE. Swap in Laplace noise and the same derivation yields the absolute-error loss instead.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "条件概率 $P(A\\mid B)$ 是「镜头切换」；链式法则 $P(x_{1:n})=\\prod_i P(x_i\\mid x_{<i})$ 是语言模型的分解骨架。独立 $\\ne$ 互斥：前者是消息零更新，后者是强相关。",
        "期望是重心、方差是绕重心的惯量：$\\mathbb{E}$ 恒线性，$\\mathrm{Var}$ 仅在独立（或零协方差）时可加。",
        "分布模具速记：一次成败→伯努利（$p$，$p(1-p)$）；$n$ 次计数→二项（$np$，$np(1-p)$）；无记忆等待→指数（$1/\\lambda$）；多因素叠加→高斯（$\\mu$，$\\sigma^2$，68-95-99.7）。",
        "大数定律保证经验频率以 $O(1/\\sqrt n)$ 的速率贴紧真实概率：小样本结论天然可疑，一切估计与采样方法都踩在这块地基上。",
        "对数似然把分布假设翻译成损失函数：高斯噪声 → MSE，伯努利 → 交叉熵。学模型先学它假设了什么噪声。",
      ],
      itemsEn: [
        "Conditional probability $P(A\\mid B)$ is a camera switch; the chain rule $P(x_{1:n})=\\prod_i P(x_i\\mid x_{<i})$ is the decomposition skeleton of language models. Independence $\\ne$ exclusivity: one means zero news, the other a strong relation.",
        "Expectation is the center of mass, variance the moment of inertia around it: $\\mathbb{E}$ is always linear, while $\\mathrm{Var}$ adds only under independence (zero covariance).",
        "Mold quick-reference: one trial → Bernoulli ($p$, $p(1-p)$); counting $n$ trials → binomial ($np$, $np(1-p)$); memoryless waiting → exponential ($1/\\lambda$); stacking many small independent factors → Gaussian ($\\mu$, $\\sigma^2$, 68-95-99.7).",
        "The law of large numbers makes empirical frequencies clamp onto true probabilities at rate $O(1/\\sqrt n)$: small-sample conclusions are inherently suspect, and every estimator and sampling method stands on this ground.",
        "The log-likelihood translates distributional assumptions into loss functions: Gaussian noise → MSE, Bernoulli → cross-entropy. To learn a model, first learn the noise it assumes.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "概率是「正向」语言：已知分布，推数据的样子。贝叶斯定理与统计推断把它倒过来：从数据反推分布与参数；朴素贝叶斯分类器是条件独立假设的直接应用，逻辑回归的交叉熵损失是高斯/伯努利 MLE 的直接推论，中心极限定理则把本课的分布知识与假设检验、置信区间衔接起来。建议接着学习贝叶斯定理与统计推断；微积分课的对数求导技巧会让似然推导更顺手。",
      markdownEn:
        "Probability is forward language: from a known distribution, predict what data should look like. Bayes' theorem and statistical inference run it backward — inferring distributions and parameters from data. The naive Bayes classifier directly applies the conditional-independence assumption; logistic regression's cross-entropy loss is a direct corollary of Bernoulli/Gaussian MLE; and the central limit theorem links this course's distribution knowledge to hypothesis testing and confidence intervals. Next: Bayes Theorem & Statistics; the calculus course's logarithmic-differentiation tricks will make likelihood derivations second nature.",
      relatedNodes: [
        "math-bayes",
        "math-statistics",
        "ml-naive-bayes",
        "ml-logistic-regression",
        "ml-model-evaluation",
      ],
      relatedCourses: ["bayes-statistics", "logistic-regression"],
    },
  ],
};
