import type { Course } from "@/lib/types";

export const bayesStatisticsCourse: Course = {
  slug: "bayes-statistics",
  moduleId: "math",
  order: 104,
  title: "Bayes Theorem & Statistics",
  titleZh: "贝叶斯定理与统计推断",
  tagline: "先验 + 证据 → 后验：不断修正的信念更新法",
  taglineEn: "Prior + evidence → posterior: belief updating done right",
  description:
    "从贝叶斯定理出发学会正确地「用证据更新信念」：疾病检测悖论、Beta-二项共轭更新、频率派与贝叶斯派的方法论之争，再用中心极限定理与假设检验补齐统计推断的实用工具箱。",
  descriptionEn:
    "Learn to update beliefs with evidence, starting from Bayes' theorem: the disease-testing paradox, Beta–binomial conjugate updates, the frequentist-versus-Bayesian debate, and a practical inference toolkit built on the central limit theorem and hypothesis testing.",
  difficulty: "beginner",
  estimatedMinutes: 35,
  nodeIds: ["math-bayes", "math-statistics"],
  prerequisites: ["probability-basics"],
  widgets: [],
  accent: "#2b46c8",
  glyph: "⟲",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能从乘法定理推出贝叶斯定理 $P(\\theta\\mid x)=\\frac{P(x\\mid \\theta)P(\\theta)}{P(x)}$，并用它完整算出疾病检测悖论中的后验概率。",
        "能解释先验、似然、后验、证据四个角色的含义，并说明共轭先验为什么能让后验保持同一分布族。",
        "能手写 Beta-二项共轭更新公式 $\\mathrm{Beta}(\\alpha+k,\\ \\beta+n-k)$，并预测观测如何逐步收窄后验。",
        "理解中心极限定理与标准误 $\\sigma/\\sqrt{n}$，能读懂置信区间与 p 值，并说出「p 值不是原假设为真的概率」这类常见误读。",
        "能对比频率派与贝叶斯派对「参数」和「概率」的不同立场，以及 MLE、MAP 与贝叶斯后验之间的关系。",
      ],
      itemsEn: [
        "Derive Bayes' theorem $P(\\theta\\mid x)=\\frac{P(x\\mid \\theta)P(\\theta)}{P(x)}$ from the product rule and fully compute the posterior in the disease-testing paradox.",
        "Explain the roles of prior, likelihood, posterior, and evidence, and explain why conjugate priors keep the posterior inside the same family.",
        "Write the Beta–binomial conjugate update $\\mathrm{Beta}(\\alpha+k,\\ \\beta+n-k)$ by hand and predict how observations progressively sharpen the posterior.",
        "Understand the central limit theorem and the standard error $\\sigma/\\sqrt{n}$, read confidence intervals and p-values correctly, and name misconceptions such as “the p-value is the probability the null is true”.",
        "Contrast the frequentist and Bayesian stances on “parameters” and “probability”, and relate MLE, MAP, and the Bayesian posterior.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要贝叶斯与统计推断",
      markdown: `机器学习的全部工作可以压缩成一句话：**从有限的、带噪声的样本，推断关于总体的结论**。样本 1000 条，总体无限多；这一步跨越只能靠统计推断来「合法化」。而贝叶斯定理是其中最优雅的一环：它给出了「看到新证据后，信念应该如何更新」的**唯一算术规则**。

它纠正的直觉错误代价高昂：

- **检测悖论**：99% 灵敏度的检测测出阳性，患病概率真有 99% 吗？在患病率 0.1% 时其实只有约 9%。法庭上的检察官谬误、体检报告的恐慌、垃圾邮件的判定，全都栽在忽略先验上。
- **A/B 测试的误用**：p 值被当成「原假设为真的概率」，被当成「效应大小」，被 p-hacking 榨干。理解「p 值 = 若原假设为真，观测到如此极端或更极端数据的概率」，是数据分析岗最低限度的自卫能力。
- **小样本决策**：新产品上线 20 个用户点了 5 个，点击率是 25% 还是 5%？贝叶斯语言能坦率回答「我现在的信念分布是这样这样」，而不是给出一个假装精确的点估计。

机器学习处处是它的变形：朴素贝叶斯分类器直接是 $P(y\\mid x)\\propto P(x\\mid y)P(y)$；正则化 = 给参数加先验（L2 是高斯先验，L1 是拉普拉斯先验）；贝叶斯优化替 AutoML 智能调参；扩散模型学的是去噪转移核；LLM 的多轮对话在某种意义上就是随上下文不断更新的条件分布。

学会贝叶斯，你不只是多了一个公式，而是获得一种**元认知习惯**：任何结论都带着「我原来的信念 + 证据有多强」的标签，永远准备被下一个数据点修正。`,
      markdownEn: `All of machine learning compresses into one sentence: **infer conclusions about a population from finite, noisy samples**. One thousand rows observed, a population unbounded — only statistical inference can legitimize that leap. Bayes' theorem is its most elegant move: the **one arithmetic rule for how beliefs should update when new evidence arrives**.

The intuition errors it fixes are expensive:

- **The testing paradox**: does a 99%-sensitive positive result mean a 99% chance of disease? At 0.1% prevalence it is about 9%. The prosecutor's fallacy in courtrooms, check-up panic, and spam filters all fall to the same ignored prior.
- **Abused A/B tests**: p-values get read as "the probability the null is true", as "the effect size", and are squeezed dry by p-hacking. Knowing that "a p-value is the probability, assuming the null is true, of seeing data this extreme or more" is the minimum self-defense for any data role.
- **Small-sample decisions**: 5 clicks out of 20 new users — is the rate 25% or 5%? Bayesian language answers candidly with a belief distribution instead of a point estimate pretending to precision.

Machine learning wears its variations everywhere: naive Bayes is literally $P(y\\mid x)\\propto P(x\\mid y)P(y)$; regularization is putting a prior on parameters (L2 = Gaussian, L1 = Laplace); Bayesian optimization tunes AutoML intelligently; diffusion models learn denoising transition kernels; and a dialogue LLM is, in a sense, a condition distribution refreshed every turn.

Learning Bayes hands you more than a formula — it installs a **metacognitive habit**: every conclusion carries the label "my prior belief + how strong the evidence was", always ready to be revised by the next data point.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**贝叶斯定理 = 重新分配面积。** 想象参数空间被切成一排房间，每个房间的面积是你对它的先验信念 $P(\\theta)$。数据 $x$ 到来后，每个房间的「宜居度」是似然 $P(x\\mid\\theta)$——该参数下数据出现的可能性。把每个房间的面积乘以宜居度，再整体归一化，就得到后验。**贝叶斯不是计算，是缩放与重归一**：证据只是把信念的质量从「不太可能产生这些数据」的区域搬运到「很可能产生」的区域。

**为什么先验权重这么大？** 因为似然可以「买通」小概率。检测悖论里，假阳性率虽然只有 1%，但健康人群比患者多一千倍——庞大的基数乘小小的错误率，照样淹没真阳性。任何「罕见事物 + 不完美检测」的组合都会翻车：安检门对恐怖分子的告警几乎全是误报，不是因为门不准，而是因为过门的人里恐怖分子太罕见。

**共轭先验：自带更新公式的信念。** 选对了先验族，更新就只是改几个参数：Beta 先验看完「$n$ 次中成功 $k$ 次」变成 $\\mathrm{Beta}(\\alpha+k,\\beta+n-k)$——$\\alpha,\\beta$ 可读作「虚拟的先前成功/失败次数」。先验是虚拟样本，真实数据慢慢把它稀释；$\\alpha+\\beta$ 就是「你原来有多固执」的度量。这个「旧信念折现 + 新证据入账」的记账结构，就是人类学习与卡尔曼滤波共享的骨架。

**中心极限定理：混乱的合唱终成和声。** 任何有限方差的分布——骰子、收入、点击——抽 $n$ 个求平均，当 $n$ 够大，平均值的分布都呈同一个钟形，宽度以 $\\sigma/\\sqrt n$ 收窄。这意味着**无需认识总体分布也能给出不确定度**：钟形的形状定理免费发，标准误拿样本方差一估即可。置信区间、假设检验、A/B 测试平台全部建在这条免费高速公路上。

**p 值的正确打开方式**：先假装「两组毫无差别」（原假设），然后问「在这假话之下，像我观测到的这种差异，有多常见？」p 值就是那个「常见度」。「不常见」（如 p < 0.05）让你怀疑假话本身——但它从没说假话是假的概率是 1−p，更没说你观察到的效应有多大。`,
      markdownEn: `**Bayes' theorem = redistributing area.** Imagine the parameter space sliced into a row of rooms, each room's floor area being your prior belief $P(\\theta)$. When data $x$ arrive, each room's "livability" is the likelihood $P(x\\mid\\theta)$ — how plausibly that parameter could have produced the data. Multiply every room's area by its livability, renormalize the total, and you hold the posterior. **Bayes is not computation; it is scaling and renormalization**: evidence merely shuttles the mass of belief from regions that could hardly produce the data toward regions that easily could.

**Why does the prior weigh so heavily?** Because likelihoods can be "bought off" by small probabilities. In the testing paradox the false-positive rate is only 1%, but healthy people outnumber patients a thousand to one — a huge base times a small error rate still drowns the true positives. Any combo of "rare thing + imperfect detector" fails this way: airport metal-detector alarms are almost all false, not because the gate is bad but because terrorists are so rare among the passing.

**Conjugate priors: beliefs with a built-in update rule.** Pick the right prior family and updating just edits a few numbers: a Beta prior, after seeing "$k$ successes in $n$", becomes $\\mathrm{Beta}(\\alpha+k,\\beta+n-k)$ — read $\\alpha,\\beta$ as "virtual past successes/failures". The prior is virtual data that real data slowly dilutes, and $\\alpha+\\beta$ measures how stubborn you started. This bookkeeping of "discount old belief + deposit new evidence" is the shared skeleton of human learning and the Kalman filter.

**Central limit theorem: chaotic choruses end as harmony.** Take any finite-variance distribution — dice, incomes, clicks — sample $n$ and average. For large $n$ the average's distribution is the same bell curve, narrowing at rate $\\sigma/\\sqrt n$. So you can **quantify uncertainty without knowing the population distribution**: the theorem gifts the shape, and the standard error only needs the sample variance. Confidence intervals, hypothesis tests, and entire A/B platforms are built on this free highway.

**The correct way to hold a p-value**: first pretend "the two groups are identical" (the null), then ask "under that lie, how common is a gap like the one I observed?" The p-value is that commonness. "Uncommon" (say p < 0.05) makes you doubt the lie itself — but it never says the lie is false with probability 1−p, nor tells you how large your observed effect is.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**贝叶斯定理（Bayes' Theorem）**：$P(\\theta\\mid x)=\\frac{P(x\\mid\\theta)\\,P(\\theta)}{P(x)}$，其中证据 $P(x)=\\sum_{\\theta'}P(x\\mid\\theta')P(\\theta')$ 只起归一化作用。口诀：后验 ∝ 似然 × 先验。",
        "**先验 / 似然 / 后验 / 证据（Prior / Likelihood / Posterior / Evidence）**：先验 $P(\\theta)$ 是见数据前的信念；似然 $P(x\\mid\\theta)$ 是「参数解释数据的能力」，不是参数的概率；后验是更新后的信念；证据是所有参数下数据的平均出现率。",
        "**共轭先验（Conjugate Prior）**：先验与后验同族的搭配。二项似然配 Beta 先验：$\\mathrm{Beta}(\\alpha,\\beta)\\to\\mathrm{Beta}(\\alpha+k,\\ \\beta+n-k)$。好处是解析可控与可解释（$\\alpha,\\beta$ = 虚拟计数），代价是模型表达受限。",
        "**频率派 vs 贝叶斯派（Frequentist vs Bayesian）**：频率派认为概率是长期频率、参数是固定的未知数，不确定性存在于「样本统计量的抽样分布」；贝叶斯派把参数也看成随机变量，用后验直接陈述信念。两者对同一数据给出不同对象：置信区间 vs 可信区间。",
        "**抽样分布与标准误（Sampling Distribution & Standard Error）**：统计量（如 $\\bar X$）本身是随机变量，其分布称抽样分布，标准差即标准误 $\\mathrm{SE}=\\sigma/\\sqrt n$。想减半不确定度，需要四倍数据——$\\sqrt n$ 是统计世界的第一定价律。",
        "**置信区间（Confidence Interval）**：$\\bar x\\pm z_{1-\\alpha/2}\\,\\frac{s}{\\sqrt n}$ 的频率派含义：该构造法重复使用 100 次约 95 次覆盖真值——针对「方法」而非「本次区间」的频率陈述。贝叶斯可信区间才是「参数落在此区间的概率为 95%」。",
        "**假设检验与 p 值（Hypothesis Test & p-value）**：先立原假设 $H_0$，p 值 $=P(\\text{统计量}\\ge\\text{观测值}\\mid H_0)$。p 小 → 数据与 $H_0$ 不相容，进而怀疑 $H_0$；p 不小 ≠ 证明 $H_0$ 为真。多重比较会成倍制造假阳性，需 Bonferroni / FDR 校正。",
        "**中心极限定理（CLT）**：i.i.d. 样本均值满足 $\\frac{\\bar X-\\mu}{\\sigma/\\sqrt n}\\xrightarrow{d}\\mathcal{N}(0,1)$。它让「不知道总体形状」不再是拒绝量化的理由，是置信区间与两样本检验的引擎。",
        "**MAP 与正则化**：最大化 $\\log P(\\theta\\mid x)\\propto\\log P(x\\mid\\theta)+\\log P(\\theta)$ 即极大后验；对高斯先验取 $\\log$ 恰好得到 L2 罚项，拉普拉斯先验给出 L1——正则化系数 $\\lambda$ 就是先验方差的倒数。",
      ],
      itemsEn: [
        "**Bayes' theorem**: $P(\\theta\\mid x)=\\frac{P(x\\mid\\theta)\\,P(\\theta)}{P(x)}$, where the evidence $P(x)=\\sum_{\\theta'}P(x\\mid\\theta')P(\\theta')$ only normalizes. Slogan: posterior ∝ likelihood × prior.",
        "**Prior / likelihood / posterior / evidence**: the prior $P(\\theta)$ is belief before data; the likelihood $P(x\\mid\\theta)$ is “how well a parameter explains the data” and is not a probability over parameters; the posterior is the updated belief; the evidence is the data's average chance over all parameters.",
        "**Conjugate prior**: a prior–likelihood pair whose posterior stays in the same family. Binomial likelihood with a Beta prior: $\\mathrm{Beta}(\\alpha,\\beta)\\to\\mathrm{Beta}(\\alpha+k,\\ \\beta+n-k)$. The payoff is analytic tractability and interpretability ($\\alpha,\\beta$ = virtual counts); the price is limited expressiveness.",
        "**Frequentist vs Bayesian**: frequentists take probability to be long-run frequency and parameters to be fixed unknowns, locating uncertainty in the sampling distribution of statistics; Bayesians treat parameters as random variables and state belief via the posterior. The two output different objects from the same data: confidence interval versus credible interval.",
        "**Sampling distribution & standard error**: a statistic like $\\bar X$ is itself random; its distribution is the sampling distribution, with standard deviation $\\mathrm{SE}=\\sigma/\\sqrt n$. Halving uncertainty costs four times the data — $\\sqrt n$ is the first pricing law of the statistical world.",
        "**Confidence interval**: $\\bar x\\pm z_{1-\\alpha/2}\\,\\frac{s}{\\sqrt n}$ carries the frequentist meaning “repeat this construction 100 times and about 95 cover the truth” — a frequency statement about the method, not about this particular interval. The Bayesian credible interval is the one that says “the parameter is inside with probability 95%”.",
        "**Hypothesis test & p-value**: fix a null $H_0$; the p-value is $P(\\text{statistic}\\ge\\text{observed}\\mid H_0)$. A small p means the data are incompatible with $H_0$, casting doubt on it; a large p never proves $H_0$. Multiple comparisons manufacture false positives in proportion to their number — Bonferroni / FDR correction is mandatory.",
        "**Central limit theorem**: for i.i.d. samples, $\\frac{\\bar X-\\mu}{\\sigma/\\sqrt n}\\xrightarrow{d}\\mathcal{N}(0,1)$. It removes “unknown population shape” as an excuse not to quantify, powering confidence intervals and two-sample tests.",
        "**MAP and regularization**: maximizing $\\log P(\\theta\\mid x)\\propto\\log P(x\\mid\\theta)+\\log P(\\theta)$ is maximum a posteriori; taking $\\log$ of a Gaussian prior yields exactly the L2 penalty, and a Laplace prior yields L1 — the regularization strength $\\lambda$ is the reciprocal of the prior variance.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 贝叶斯定理的推导

由乘法定理，两种方式拆解同一联合概率：

$$P(\\theta\\cap x)=P(x\\mid\\theta)P(\\theta)=P(\\theta\\mid x)P(x)$$

解出 $P(\\theta\\mid x)$ 并对 $P(x)$ 用全概率公式 $P(x)=\\sum_{\\theta'}P(x\\mid\\theta')P(\\theta')$：

$$P(\\theta\\mid x)=\\frac{P(x\\mid\\theta)\\,P(\\theta)}{\\sum_{\\theta'}P(x\\mid\\theta')\\,P(\\theta')}$$

分子里 $P(x\\mid\\theta)$ 是「证据对假设的支持度」，分母与 $\\theta$ 无关，所以实践中只记 $P(\\theta\\mid x)\\propto P(x\\mid\\theta)P(\\theta)$，最后归一化。

### 2. 疾病检测悖论：完整数字

设患病率 $P(D)=0.001$，灵敏度 $P(+\\mid D)=0.99$，假阳性率 $P(+\\mid \\neg D)=0.01$。用 10 万人的自然频率表算账：

- 患者 $100000\\times 0.001=100$ 人，其中真阳性 $100\\times 0.99=99$ 人；
- 健康人 $99900$ 人，假阳性 $99900\\times 0.01\\approx 999$ 人；
- 阳性总数 $99+999=1098$，于是

$$P(D\\mid +)=\\frac{P(+\\mid D)P(D)}{P(+)}=\\frac{0.99\\times 0.001}{0.99\\times 0.001+0.01\\times 0.999}\\approx\\frac{99}{1098}\\approx 9\\%$$

「阳性 = 大概率患病」被先验打脸：假阳性人数约为真阳性 10 倍。推论：**罕见事件检测必须极低的假阳性率**，或者做二次复检（此时第一次的后验变成第二次的先验，信念连乘两次修正）。

### 3. Beta-二项共轭更新

设参数 $\\theta=P(\\text{正})$，先验 $\\theta\\sim\\mathrm{Beta}(\\alpha,\\beta)$，密度正比于 $\\theta^{\\alpha-1}(1-\\theta)^{\\beta-1}$。观测 $n$ 次得 $k$ 次正面，似然是二项核 $\\theta^k(1-\\theta)^{n-k}$（忽略与 $\\theta$ 无关的组合系数）：

$$P(\\theta\\mid k,n)\\propto \\underbrace{\\theta^{k}(1-\\theta)^{n-k}}_{\\text{似然}}\\times\\underbrace{\\theta^{\\alpha-1}(1-\\theta)^{\\beta-1}}_{\\text{先验}} = \\theta^{\\alpha+k-1}(1-\\theta)^{\\beta+n-k-1}$$

识别出这仍是 Beta 族：$\\mathrm{Beta}(\\alpha+k,\\ \\beta+n-k)$。指数的相加就是「计数的相加」——先验贡献 $\\alpha,\\beta$ 个虚拟观测。后验均值

$$\\mathbb{E}[\\theta\\mid k,n]=\\frac{\\alpha+k}{\\alpha+\\beta+n}$$

是「先验均值 $\\frac{\\alpha}{\\alpha+\\beta}$」与「经验频率 $\\frac{k}{n}$」以「虚拟样本量 $\\alpha+\\beta$ vs 真实样本量 $n$」为权重的凸组合；$n\\to\\infty$ 时先验被彻底稀释，任何合理先验殊途同归（后验一致性）。

### 4. 中心极限定理与两样本比较

i.i.d. 样本 $X_1,\\dots,X_n$，均值 $\\mu$、方差 $\\sigma^2<\\infty$，则

$$\\frac{\\bar X_n-\\mu}{\\sigma/\\sqrt n}\\xrightarrow{\\;d\\;}\\mathcal{N}(0,1)$$

用样本标准差 $s$ 替换 $\\sigma$ 得到近似可行的 **95% 置信区间** $\\bar x\\pm 1.96\\,\\frac{s}{\\sqrt n}$。

**两样本比较**：两组各自 $n_1,n_2$ 人，点击率差 $\\hat p_1-\\hat p_2$ 的标准误（原假设下合并方差）

$$\\mathrm{SE}=\\sqrt{\\hat p(1-\\hat p)\\Big(\\frac{1}{n_1}+\\frac{1}{n_2}\\Big)}$$

检验统计量 $z=\\frac{\\hat p_1-\\hat p_2}{\\mathrm{SE}}$，$|z|>1.96$ 对应 p < 0.05。**样本量定价**：要检测出大小 $\\Delta$ 的差异，需 $n\\propto\\sigma^2/\\Delta^2$——效应减半，数据四倍；噪声加倍，数据四倍。这就是 A/B 平台报「需要跑两周」的由来。`,
      markdownEn: `### 1. Deriving Bayes' theorem

The product rule splits the same joint probability two ways:

$$P(\\theta\\cap x)=P(x\\mid\\theta)P(\\theta)=P(\\theta\\mid x)P(x)$$

Solve for $P(\\theta\\mid x)$ and expand $P(x)$ by total probability, $P(x)=\\sum_{\\theta'}P(x\\mid\\theta')P(\\theta')$:

$$P(\\theta\\mid x)=\\frac{P(x\\mid\\theta)\\,P(\\theta)}{\\sum_{\\theta'}P(x\\mid\\theta')\\,P(\\theta')}$$

In the numerator, $P(x\\mid\\theta)$ is "how strongly the evidence supports the hypothesis"; the denominator does not depend on $\\theta$, so practitioners simply remember $P(\\theta\\mid x)\\propto P(x\\mid\\theta)P(\\theta)$ and normalize at the end.

### 2. The disease-testing paradox, with real numbers

Let prevalence be $P(D)=0.001$, sensitivity $P(+\\mid D)=0.99$, and false-positive rate $P(+\\mid \\neg D)=0.01$. Do the accounting on a natural-frequency table of 100,000 people:

- patients: $100000\\times 0.001=100$, of whom $100\\times 0.99=99$ test truly positive;
- healthy: $99900$, of whom $99900\\times 0.01\\approx 999$ are false positives;
- total positives $99+999=1098$, hence

$$P(D\\mid +)=\\frac{P(+\\mid D)P(D)}{P(+)}=\\frac{0.99\\times 0.001}{0.99\\times 0.001+0.01\\times 0.999}\\approx\\frac{99}{1098}\\approx 9\\%$$

"Positive means probably sick" gets overruled by the prior: false positives outnumber true ones about ten to one. Corollary: **detecting rare events demands an extremely low false-positive rate**, or a second confirmatory test (where the first posterior becomes the second prior, compounding the revision).

### 3. Beta–binomial conjugate updating

Let $\\theta=P(\\text{heads})$ with prior $\\theta\\sim\\mathrm{Beta}(\\alpha,\\beta)$, density proportional to $\\theta^{\\alpha-1}(1-\\theta)^{\\beta-1}$. Observing $k$ heads in $n$ tosses gives the binomial kernel $\\theta^k(1-\\theta)^{n-k}$ (dropping the $\\theta$-free binomial coefficient):

$$P(\\theta\\mid k,n)\\propto \\underbrace{\\theta^{k}(1-\\theta)^{n-k}}_{\\text{likelihood}}\\times\\underbrace{\\theta^{\\alpha-1}(1-\\theta)^{\\beta-1}}_{\\text{prior}} = \\theta^{\\alpha+k-1}(1-\\theta)^{\\beta+n-k-1}$$

Recognize the Beta family again: $\\mathrm{Beta}(\\alpha+k,\\ \\beta+n-k)$. Adding exponents is adding counts — the prior contributed $\\alpha,\\beta$ virtual observations. The posterior mean

$$\\mathbb{E}[\\theta\\mid k,n]=\\frac{\\alpha+k}{\\alpha+\\beta+n}$$

is a convex blend of the prior mean $\\frac{\\alpha}{\\alpha+\\beta}$ and the empirical frequency $\\frac{k}{n}$, weighted by virtual sample size $\\alpha+\\beta$ against real sample size $n$; as $n\\to\\infty$ the prior dilutes away and any sane prior converges (posterior consistency).

### 4. Central limit theorem and two-sample comparison

For i.i.d. $X_1,\\dots,X_n$ with mean $\\mu$ and variance $\\sigma^2<\\infty$,

$$\\frac{\\bar X_n-\\mu}{\\sigma/\\sqrt n}\\xrightarrow{\\;d\\;}\\mathcal{N}(0,1)$$

Replacing $\\sigma$ by the sample standard deviation $s$ gives the practical **95% confidence interval** $\\bar x\\pm 1.96\\,\\frac{s}{\\sqrt n}$.

**Two-sample comparison**: with $n_1,n_2$ users per arm, the standard error of the click-rate gap $\\hat p_1-\\hat p_2$ (pooled variance under the null) is

$$\\mathrm{SE}=\\sqrt{\\hat p(1-\\hat p)\\Big(\\frac{1}{n_1}+\\frac{1}{n_2}\\Big)}$$

with test statistic $z=\\frac{\\hat p_1-\\hat p_2}{\\mathrm{SE}}$; $|z|>1.96$ corresponds to p < 0.05. **Sample-size pricing**: detecting a gap of size $\\Delta$ requires $n\\propto\\sigma^2/\\Delta^2$ — halving the effect quadruples the data, doubling the noise quadruples the data. That is exactly why A/B platforms say "run it for two weeks".`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `画面分三层，像一本翻开的贝叶斯账本。

**第一层：10 万人自然频率树。** 根部标「100000 人」，向右分出两根粗细极不均的树枝：细枝（0.1%，100 人）标「患者」，粗枝（99900 人）标「健康」。患者枝再分出 99 个实心绿点（真阳性）与 1 个空心点；健康枝分出 999 个红色空心点（假阳性）与一片淡灰海洋。右侧一个天平：左盘 99 个绿点，右盘 999 个红点明显下沉，上方大字标注 $P(D\\mid +)\\approx 9\\%$，旁注「直觉说的 99%，是只看见左盘」。

**第二层：Beta 分布的三次演化。** 三个并排小坐标系画同一条曲线族的连续剧：第一格 $\\mathrm{Beta}(1,1)$ 是平线（无知），第二格观测 5 正 5 负后变成中间隆起的驼峰，第三格 140 正 60 负后收窄成偏向 0.58 的尖峰。每格下方记一行账：「虚拟 +2 次，真实 +10 / +200 次」，尖峰的宽度目测缩小为 $1/\\sqrt{n+2}$。

**第三层：CLT 与检测线。** 左边一个歪斜的指数形总体，从其上抽样的三个小样本框各拖出一条箭头汇入「样本均值分布」的钟形曲线，钟形下方标注宽度 $\\sigma/\\sqrt n$ 并画三把逐渐变窄的尺（$n=5,25,100$）。右边一条数轴：原假设的抽样分布钟形居中，观测统计量落在右尾被涂红，涂红尾巴上方标注 p 值，旁边虚线立着 1.96 的警戒桩，注释写「p 小 = 你站在了原假设世界里很少发生的位置」。`,
      markdownEn: `The picture has three layers, like an open Bayesian ledger.

**Layer one: a natural-frequency tree of 100,000 people.** The root is labeled "100,000 people" and branches into two wildly unequal limbs: a thin twig (0.1%, 100 people) labeled "patients" and a thick bough (99,900) labeled "healthy". The patient branch splits into 99 solid green dots (true positives) and one hollow dot; the healthy branch splits into 999 hollow red dots (false positives) and a pale gray sea. At the right, a balance scale: its left pan holds 99 green dots, its right pan holds 999 red dots and clearly sinks, with a large caption $P(D\\mid +)\\approx 9\\%$ and a note: "the gut's '99%' only ever saw the left pan."

**Layer two: three acts of an evolving Beta curve.** Three small axes star the same curve family: frame one, $\\mathrm{Beta}(1,1)$, is a flat line (pure ignorance); frame two, after 5 heads and 5 tails, a modest hump; frame three, after 140 heads and 60 tails, a sharp peak leaning toward 0.58. Each frame carries a ledger line: "virtual +2, real +10 / +200", and the peak's width visibly shrinks like $1/\\sqrt{n+2}$.

**Layer three: CLT and the detection line.** On the left, a lopsided exponential-shaped population; three little sampling windows each trail an arrow into a bell-curve "sampling distribution of the mean", whose width is labeled $\\sigma/\\sqrt n$ beneath three rulers of decreasing length ($n=5,25,100$). On the right, a number line: the null's sampling bell sits centered, the observed statistic falls in the right tail and is painted red, the p-value floats above the red tail, and a dashed guard post stands at 1.96 with the caption: "small p = you landed where the null's world almost never goes."`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

rng = np.random.default_rng(7)

# 1) 疾病检测悖论：直接按自然频率模拟 10 万人
pop = rng.random(100_000) < 0.001                 # 患病率 0.1%
sens, fpr = 0.99, 0.01
pos = rng.random(100_000) < np.where(pop, sens, fpr)
pp = pop[pos].mean()                              # 阳性中的患病比例
print(f"阳性总数={pos.sum()}  P(病|阳性)={pp:.3f}")  # ≈ 0.09

# 2) Beta-二项共轭更新：先验 Beta(1,1) 随观测演化
alpha, beta = 1.0, 1.0                            # 均匀先验（虚拟 1 正 1 负）
bias = 0.6                                        # 硬币真实正面率
flips = (rng.random(2000) < bias).astype(int)
k = 0
for n in (10, 50, 200, 1000, 2000):
    k = flips[:n].sum()
    a, b = alpha + k, beta + n - k                # 共轭更新：计数相加
    mean = a / (a + b)
    sd = np.sqrt(a * b / ((a + b) ** 2 * (a + b + 1)))
    print(f"n={n:>4} 后验均值={mean:.3f} 后验sd={sd:.3f} (真值 {bias})")

# 3) 中心极限定理：指数总体（强偏斜）的均值分布变钟形
for n in (2, 30, 500):
    means = rng.exponential(1.0, size=(5000, n)).mean(axis=1)
    print(f"n={n:>3} mean={means.mean():.3f} sd={means.std():.3f} "
          f"理论 sd=1/sqrt(n)={1 / np.sqrt(n):.3f}")

# 4) 两比例 z 检验：A/B 各 5000 人，p1=0.10 vs p2=0.115
c1, c2 = rng.binomial(5000, 0.10), rng.binomial(5000, 0.115)
p1, p2 = c1 / 5000, c2 / 5000
p_pool = (c1 + c2) / 10000
se = np.sqrt(p_pool * (1 - p_pool) * (1 / 5000 + 1 / 5000))
z = (p2 - p1) / se
print(f"z={z:.2f} 显著(|z|>1.96): {abs(z) > 1.96}")
\`\`\`

> 正式项目用 \`scipy.stats.beta\`、\`scipy.stats.binomtest\` / \`chi2_contingency\`、\`statsmodels.stats.proportion.proportions_ztest\`；模型复杂后走 MCMC（\`pymc\`、\`numpyro\`）直接对后验采样，不再受共轭限制。模拟验证永远值得做：它能在你误读公式时当面对质。`,
      markdownEn: `\`\`\`python
import numpy as np

rng = np.random.default_rng(7)

# 1) disease-testing paradox: simulate 100,000 people by natural frequencies
pop = rng.random(100_000) < 0.001                 # prevalence 0.1%
sens, fpr = 0.99, 0.01
pos = rng.random(100_000) < np.where(pop, sens, fpr)
pp = pop[pos].mean()                              # share of patients among positives
print(f"positives={pos.sum()}  P(disease|positive)={pp:.3f}")  # ≈ 0.09

# 2) Beta–binomial conjugate updating: a Beta(1,1) prior evolving with data
alpha, beta = 1.0, 1.0                            # uniform prior (1 virtual head, 1 tail)
bias = 0.6                                        # the coin's true head rate
flips = (rng.random(2000) < bias).astype(int)
k = 0
for n in (10, 50, 200, 1000, 2000):
    k = flips[:n].sum()
    a, b = alpha + k, beta + n - k                # conjugate update: counts just add
    mean = a / (a + b)
    sd = np.sqrt(a * b / ((a + b) ** 2 * (a + b + 1)))
    print(f"n={n:>4} post mean={mean:.3f} post sd={sd:.3f} (truth {bias})")

# 3) CLT: the mean of a heavily skewed exponential population turns bell-shaped
for n in (2, 30, 500):
    means = rng.exponential(1.0, size=(5000, n)).mean(axis=1)
    print(f"n={n:>3} mean={means.mean():.3f} sd={means.std():.3f} "
          f"theory sd=1/sqrt(n)={1 / np.sqrt(n):.3f}")

# 4) two-proportion z-test: arms of 5000 users, p1=0.10 vs p2=0.115
c1, c2 = rng.binomial(5000, 0.10), rng.binomial(5000, 0.115)
p1, p2 = c1 / 5000, c2 / 5000
p_pool = (c1 + c2) / 10000
se = np.sqrt(p_pool * (1 - p_pool) * (1 / 5000 + 1 / 5000))
z = (p2 - p1) / se
print(f"z={z:.2f} significant(|z|>1.96): {abs(z) > 1.96}")
\`\`\`

> For real work use \`scipy.stats.beta\`, \`scipy.stats.binomtest\` / \`chi2_contingency\`, and \`statsmodels.stats.proportion.proportions_ztest\`; once models get complicated, sample the posterior directly with MCMC (\`pymc\`, \`numpyro\`) and leave conjugacy behind. Simulation checks are always worth it — they confront you face to face whenever a formula is misread.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **医学与筛查**：任何低患病率场景（癌症筛查、新冠核酸早期、HIV 初筛）都必须报告阳性预测值并安排复检；「二次检测把上次后验当先验」是标准临床流程。
- **A/B 测试与增长实验**：两比例 z 检验是标配；现代平台越来越多地用 Beta 后验直接回答「B 胜过 A 的概率」，并按序贯检验或贝叶斯决策停止实验，避免窥视导致的假阳性膨胀。
- **垃圾邮件与朴素贝叶斯**：$P(\\text{spam}\\mid \\text{words})\\propto P(\\text{words}\\mid\\text{spam})P(\\text{spam})$，词条件独立假设朴素但极能打，配合拉普拉斯平滑防零概率。
- **正则化即先验**：权重衰减 L2 等价于零均值高斯先验的 MAP；L1/弹性网对应拉普拉斯先验，倾向产生稀疏解；早停也常被解释为对训练时长的先验。
- **贝叶斯优化与 AutoML**：以高斯过程为代理模型，把「在昂贵黑盒上选下一组超参」写成采集函数（期望提升）下的信息价值最大化——用后验不确定性平衡探索与利用。
- **多臂老虎机与 Thompson 采样**：为每个臂维护 Beta 后验，采样后选最大的臂——天然实现「不确定处多试、确定处少试」，是推荐与广告分配的主流算法。
- **注意事项**：p-hacking 与多重比较让 0.05 的门槛名存实亡，实验前注册、校正后再下结论；p 值不衡量效应大小，务必同时报告效应量与区间；贝叶斯派先验不「随便选」，做敏感性分析比较不同先验下的后验差异。`,
      markdownEn: `- **Medicine and screening**: every low-prevalence setting (cancer screening, early PCR testing, initial HIV screens) must report positive predictive value and arrange confirmatory retests; "the previous posterior becomes the next prior" is standard clinical procedure.
- **A/B testing and growth experiments**: the two-proportion z-test is table stakes; modern platforms increasingly use Beta posteriors to answer "the probability B beats A" directly, and stop experiments with sequential tests or Bayesian decision rules to avoid peeking-inflated false positives.
- **Spam filtering and naive Bayes**: $P(\\text{spam}\\mid \\text{words})\\propto P(\\text{words}\\mid\\text{spam})P(\\text{spam})$ — the word-independence assumption is naive yet battle-tested, with Laplace smoothing keeping probabilities off zero.
- **Regularization as prior**: L2 weight decay equals MAP under a zero-mean Gaussian prior; L1/elastic-net matches a Laplace prior and favors sparse solutions; early stopping is likewise read as a prior on training duration.
- **Bayesian optimization and AutoML**: with a Gaussian-process surrogate, picking the next hyperparameters on an expensive black box becomes maximizing an acquisition function (expected improvement) — balancing exploration and exploitation through posterior uncertainty.
- **Multi-armed bandits and Thompson sampling**: keep a Beta posterior per arm, sample, and play the largest — automatically trying more where uncertainty is high, the mainstream algorithm for recommendation and ad allocation.
- **Caveats**: p-hacking and multiple comparisons hollow out the 0.05 threshold — register experiments and correct before concluding; p-values do not measure effect size, so always report effect sizes with intervals; Bayesians should not pick priors casually — run sensitivity analyses comparing posteriors under different priors.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "bs-q1",
          question: "灵敏度 99%、假阳性率 5% 的检测用于患病率 1% 的人群。某人阳性，其真实患病概率最接近：",
          options: [
            "约 99%",
            "约 17%",
            "约 50%",
            "约 5%",
          ],
          correctIndex: 1,
          explanation:
            "1 万人中患者 100 人、真阳性约 99；健康人 9900 中假阳性约 495。阳性共约 594，患病比例 99 ÷ 594 ≈ 17%。假阳性率哪怕只有 5%，在患病率 1% 下仍足以淹没真阳性。",
        },
        {
          id: "bs-q2",
          question: "先验 Beta(2, 2)，观测到 10 次抛硬币中 8 次正面，后验分布是？",
          options: [
            "Beta(8, 2)，丢弃先验只信数据",
            "Beta(10, 4)，先验与数据各计一次",
            "Beta(10, 4) 再除以样本量归一化",
            "Beta(2, 2)，先验不受数据影响",
          ],
          correctIndex: 1,
          explanation:
            "共轭更新即指数相加：α′ = 2 + 8 = 10，β′ = 2 + (10 − 8) = 4，后验 Beta(10, 4)。Beta 族自身积分为 1，无需额外归一化步骤；先验等效于 2 正 2 负的虚拟样本，随真实数据增多而稀释。",
        },
        {
          id: "bs-q3",
          question: "A/B 测试得到 p = 0.03，下列哪种解读是正确的？",
          options: [
            "原假设为真的概率是 3%",
            "新方案比旧方案好 97%",
            "若两组其实无差异，出现这样或更极端差异的概率是 3%",
            "效应量一定很有业务价值",
          ],
          correctIndex: 2,
          explanation:
            "p 值是「假定原假设为真，数据至少如此极端」的概率，是对数据惊讶度而非假设概率的陈述。A 是最经典的误读；p 小与效应大小、业务价值毫无必然联系，显著的小差异可能毫无意义。",
        },
      ],
      quizEn: [
        {
          id: "bs-q1",
          question: "A test with 99% sensitivity and a 5% false-positive rate is applied to a population with 1% prevalence. Someone tests positive; their true probability of disease is closest to:",
          options: [
            "About 99%",
            "About 17%",
            "About 50%",
            "About 5%",
          ],
          correctIndex: 1,
          explanation:
            "In 10,000 people there are 100 patients, about 99 true positives; of 9,900 healthy people about 495 are false positives. Of roughly 594 positives, 99 ÷ 594 ≈ 17% are patients. Even a 5% false-positive rate swamps the true ones when prevalence is 1%.",
        },
        {
          id: "bs-q2",
          question: "With a Beta(2, 2) prior, you observe 8 heads in 10 coin tosses. What is the posterior?",
          options: [
            "Beta(8, 2) — discard the prior and trust only the data",
            "Beta(10, 4) — add the prior counts and the data counts",
            "Beta(10, 4), then divide by the sample size to normalize",
            "Beta(2, 2) — the prior is unaffected by data",
          ],
          correctIndex: 1,
          explanation:
            "Conjugacy means adding exponents: α′ = 2 + 8 = 10 and β′ = 2 + (10 − 8) = 4, giving Beta(10, 4). Beta densities already integrate to 1, so no extra normalization step exists; the prior acts as 2 virtual heads and 2 virtual tails, diluted as real data accumulate.",
        },
        {
          id: "bs-q3",
          question: "An A/B test yields p = 0.03. Which interpretation is correct?",
          options: [
            "The probability the null hypothesis is true is 3%",
            "The new variant is 97% better than the old one",
            "If the two groups truly did not differ, data this extreme or more would occur with probability 3%",
            "The effect size must be of great business value",
          ],
          correctIndex: 2,
          explanation:
            "A p-value is the probability of data at least this extreme assuming the null is true — a statement about surprise in the data, not about the probability of hypotheses. Option A is the canonical misreading; small p says nothing about effect size or business value, and tiny significant differences can be utterly pointless.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "贝叶斯定理 $P(\\theta\\mid x)\\propto P(x\\mid\\theta)P(\\theta)$：后验 = 先验被似然缩放后归一化，是唯一自洽的信念更新规则。",
        "低先验 + 不完美证据 = 直觉翻车：检测悖论中 99% 灵敏度的阳性只对应约 9% 的后验；罕见事件的判定必须控假阳性率或复检。",
        "Beta-二项共轭：$\\mathrm{Beta}(\\alpha+k,\\beta+n-k)$，先验是可折现的虚拟样本，后验均值是先验均值与经验频率的加权平均，数据够多则先验被稀释。",
        "CLT 给平均值的钟形与 $\\sigma/\\sqrt n$ 的标准误定价；置信区间与 z 检验由此落地。p 值是「原假设为真时数据的惊讶度」，不是假设的概率，也不衡量效应大小。",
        "频率派与贝叶斯派是两种记账法：MLE/MAP/全后验构成一条谱带；正则化 = 先验这一等式，是两派在深度学习中握手的地方。",
      ],
      itemsEn: [
        "Bayes' theorem $P(\\theta\\mid x)\\propto P(x\\mid\\theta)P(\\theta)$: the posterior is the prior rescaled by the likelihood and renormalized — the only self-consistent belief-update rule.",
        "Low prior + imperfect evidence = intuition disaster: in the testing paradox a 99%-sensitive positive still means about a 9% posterior; rare-event calls demand controlled false-positive rates or confirmatory retests.",
        "Beta–binomial conjugacy: $\\mathrm{Beta}(\\alpha+k,\\beta+n-k)$ — the prior is discountable virtual data, the posterior mean blends prior mean with empirical frequency, and enough data dilutes any sane prior.",
        "The CLT gifts the bell shape for averages and prices uncertainty at $\\sigma/\\sqrt n$, grounding confidence intervals and z-tests. A p-value is “surprise in the data assuming the null” — not the probability of a hypothesis, not an effect size.",
        "Frequentism and Bayesianism are two bookkeeping systems: MLE / MAP / the full posterior form a continuum, and the identity “regularization = prior” is where the two schools shake hands inside deep learning.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课把概率课的正向语言反转成「从数据反推参数」的推断语言：似然与 MLE 直接衔接逻辑回归的交叉熵训练与线性回归的最小二乘；「正则化即先验」是理解深度学习权重衰减的桥梁；朴素贝叶斯是分类课程的开胃菜，贝叶斯优化则服务于模型调参。想量化「模型好坏的差距是否真实」，模型评估与统计检验会反复用到这里的标准误与置信区间。建议接下来学习微积分与导数，为极大似然与 MAP 的求导最优化做准备。",
      markdownEn:
        "This course flips probability's forward language into inference — reasoning backward from data to parameters. Likelihood and MLE connect straight into logistic regression's cross-entropy training and linear regression's least squares; “regularization is a prior” is the bridge to understanding weight decay in deep learning; naive Bayes is the appetizer of the classification module, and Bayesian optimization serves hyperparameter tuning. Any time you ask “is this model really better?”, the standard errors and confidence intervals developed here carry the verdict. Next up: Calculus & Differentiation, the toolchain for optimizing likelihoods and MAP objectives.",
      relatedNodes: [
        "math-probability",
        "math-distributions",
        "ml-naive-bayes",
        "ml-logistic-regression",
        "ml-model-evaluation",
      ],
      relatedCourses: ["probability-basics", "logistic-regression", "calculus-differentiation"],
    },
  ],
};
