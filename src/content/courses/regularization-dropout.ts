import type { Course } from "@/lib/types";

export const regularizationCourse: Course = {
  slug: "regularization-dropout",
  moduleId: "dl-fundamentals",
  order: 304,
  title: "Regularization & Dropout",
  titleZh: "正则化与 Dropout",
  tagline: "限制模型的胃口，才能换来泛化的能力",
  taglineEn: "Constrain the model's appetite and generalization follows",
  description:
    "泛化间隙从哪来、如何把它压小：L2 是高斯先验的 MAP、L1 是拉普拉斯先验并产生稀疏解的几何解释、早停是隐式 L2、Dropout 的训练/推理尺度与「隐式集成」视角，以及数据增强、标签平滑等一整套现代正则工具箱。",
  descriptionEn:
    "Where the generalization gap comes from and how to shrink it: L2 as Gaussian-prior MAP, L1 as a Laplace prior with the geometric story of sparsity, early stopping as implicit L2, Dropout's train/inference scaling and its implicit-ensemble view, plus augmentation, label smoothing, and the rest of the modern regularization toolbox.",
  difficulty: "intermediate",
  estimatedMinutes: 35,
  nodeIds: ["dl-regularization", "dl-dropout"],
  prerequisites: ["dl-loss", "logistic-regression"],
  widgets: ["overfit-playground"],
  accent: "#7a3fc4",
  glyph: "⛓",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能用偏差—方差与泛化间隙 $R_{\\text{gen}} = L_{\\text{train}} - L_{\\text{val}}$ 描述过拟合/欠拟合，并说出各自的诊断信号。",
        "能推导带 L2 的正规方程 $w = (X^TX + \\lambda I)^{-1}X^Ty$，并证明 L2 等价于给权重加高斯先验的 MAP 估计。",
        "能用约束区域的几何（菱形顶点 vs 圆形切点）解释为什么 L1 产生稀疏解。",
        "掌握 inverted dropout 的尺度设计，证明推理时不需要缩放：$\\mathbb{E}[\\tilde{x}] = x$；并解释「Dropout ≈ 深度集成的噪声近似」。",
        "知道早停为什么是隐式 L2，以及数据增强、标签平滑、噪声注入各自适合的场景与失效条件。",
        "会按「先加数据/增强 → 再调容量 → 然后权重衰减与 Dropout → 最后早停」的顺序系统性地处理过拟合。",
      ],
      itemsEn: [
        "Describe overfitting and underfitting via bias–variance and the generalization gap $R_{\\text{gen}} = L_{\\text{train}} - L_{\\text{val}}$, and name the diagnostic signal for each.",
        "Derive the ridge normal equation $w = (X^TX + \\lambda I)^{-1}X^Ty$ and prove L2 equals MAP with a Gaussian prior on the weights.",
        "Explain via the geometry of the constraint region (diamond corners vs circle tangency) why L1 yields sparse solutions.",
        "Master inverted dropout's scaling and prove no test-time rescaling is needed: $\\mathbb{E}[\\tilde{x}] = x$; and explain \"Dropout ≈ a noise-based approximation to deep ensembles\".",
        "Understand why early stopping is implicit L2, and know the settings and failure modes of augmentation, label smoothing, and noise injection.",
        "Attack overfitting in the order: more data / augmentation → capacity → weight decay and Dropout → early stopping.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要正则化？",
      markdown: `训练误差低不等于有用。机器学习真正的承诺是**在没见过的数据上依然准**，而这两件事之间的距离就是泛化间隙。现代神经网络的可训练参数常常比训练样本还多，理论上它有能力把每个样本都背下来（Zhang 等人 2017 的著名实验证明：随机打乱标签，ResNet 依然能把训练误差压到零——它背的就是噪声）。背下噪声的模型在测试集上必然崩溃。

正则化的第一层意义是**统计意义上的**：有限样本下，许多组参数都能在训练集上表现一样好（病态问题），此时「选哪一组」必须由训练损失之外的信息决定。L2 选择「离原点近的那组」，L1 选择「只依赖少数特征的那组」，早停选择「还没开始拟合噪声的那一组」。它们都在做同一件事：**用先验知识打破平局**，用一点偏差换大量方差。

第二层意义是**计算意义上的**，而且这一层常被误解。今天的实践反复发现：足够大的网络 + 恰当的优化器往往能自动找到泛化不错的解（隐式正则），而显式正则化（Dropout、权重衰减、增强）的作用更像是**给优化过程塑形**——把解推向平坦极小、防止某些神经元垄断特征、切断神经元之间「合谋式的共适应」。Dropout 就是一个纯粹的随机化装置：训练时随机让一部分神经元消失，逼着网络把知识冗余地分布在多条通路上。它带来的不仅是不用过拟合，还有对分布偏移更稳健的表征。

一个必须建立的观念：**正则化不是免费的午餐，而是一种交换**。每一种正则都在用「训练集上的拟合能力」买「测试集上的稳定性」。买多买少完全由超参 $\\lambda$、Dropout 率 $p$、增强强度决定，而这些强度都必须用验证集说话，不能凭感觉。`,
      markdownEn: `Low training error does not mean useful. What machine learning actually promises is **staying accurate on data you have never seen**, and the distance between the two is the generalization gap. Modern networks routinely have more trainable parameters than training samples, so in principle they can memorize every example — Zhang et al. (2017) showed that with randomly shuffled labels a ResNet still drives training error to zero, meaning it memorized noise. A model that memorized noise must collapse on test data.

The first role of regularization is **statistical**: with finite samples many parameter settings fit the training set equally well (an ill-posed problem), and which one you pick must be decided by information beyond the training loss. L2 picks "the one closest to the origin", L1 picks "the one using few features", early stopping picks "the iterate from before noise fitting began". All of them do the same thing: **use prior knowledge to break ties**, trading a little bias for a lot of variance.

The second role is **computational**, and this one is widely misunderstood. Practice keeps showing that a large enough network with a sane optimizer often finds a decently generalizing solution on its own (implicit regularization), so explicit regularization (Dropout, weight decay, augmentation) works more like **shaping the optimization** — steering toward flat minima, stopping a few units from monopolizing features, and breaking the "co-adaptation conspiracy" between neurons. Dropout is a pure randomization device: randomly switch off units during training, forcing knowledge to be spread redundantly across many pathways. What it buys is not merely less overfitting but representations that are more robust to distribution shift.

One idea must land: **regularization is never free lunch, it is an exchange**. Every regularizer buys test-set stability with training-set fitting capacity, and the exchange rate is set by the hyperparameters — $\\lambda$, dropout rate $p$, augmentation strength — which must always be settled on the validation set, never by feel.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**先想象过拟合长什么样。** 让一个学生只背题库不学规律，他能考满分，但换一套卷子就不会了。模型「背题」的方式是让某些权重变得**特别大**：要把训练集里的一个异常点硬塞进模型，往往需要某条通路输出一个极端的值，代价就是某个权重飙升。所以「权重大」是一个非常实用的过拟合警报器——这正是 L2 惩罚 $\\lambda\\sum w^2$ 的直觉：不许有任何一个权重独占话语权，让所有特征分摊解释任务，任何单一特征就无法为所欲为。

**再看 L1 的稀疏性。** 把正则化看成一道「戴着手镣的最优化」：在损失尽量小的前提下，参数的总体积不能超过一个预算。L2 的手镣是**圆（球）**，L1 的手镣是**菱形（有尖角）**。损失的最优解通常在手镣外，你要把手镣撑大到刚好碰到等值线。关键在接触位置：圆在任何方向上都是光滑的，等值线几乎总是切在某条边的**中间**，于是所有分量都非零但被压缩；菱形的尖角正好落在坐标轴上，等值线**极大概率先碰到某个顶点**——顶点意味着「有些分量恰好是 0」。所以稀疏不是 L1 的巧合，而是它几何形状的直接后果，也解释了为什么 L1 天然做特征选择。

**Dropout 的直觉是「考试随机抽人」。** 一个小组做项目，如果每次汇报都固定让最强的那个人上，其他人会摸鱼，最后全组只会那一套；但如果每次随机抽一个人汇报，每个人都必须真的理解整个项目，还得上课记笔记（这就是「推理时全体上场，因此训练时要把激活除以 $1-p$ 保持尺度一致」的原因）。网络里同理：Dropout 每步随机屏蔽一部分神经元，任何神经元都不敢依赖「隔壁那位一定会在」，于是特征被冗余编码、通路彼此独立，共适应被强行打断。

它还有个等价说法：**每一步训练都在一个随机抽样子网络上做训练，整个训练过程近似于同时训练 $2^n$ 个共享权重的网络并取平均**——这就是深度集成（deep ensemble）这个公认的强正则的廉价近似。它给的不只是泛化，还有「不确定性」的免费赠品：多次随机屏蔽下的预测方差，是一个可用的置信度信号。`,
      markdownEn: `**First picture overfitting.** A student who only memorizes the question bank scores 100% but fails a new exam. Models "memorize" by making some weights **very large**: shoving one outlier into the model usually requires some pathway to emit an extreme value, and the price is a spiking weight. So "large weights" is a very practical overfitting alarm — which is exactly the intuition behind the L2 penalty $\\lambda\\sum w^2$: no single weight may hold a monopoly, all features must share the explaining, so no one feature can run wild.

**Then see why L1 is sparse.** Read regularization as constrained optimization in handcuffs: minimize the loss subject to the parameter "volume" staying under budget. L2's handcuffs are a **circle (ball)**; L1's are a **diamond with corners**. The loss optimum lies outside the cuffs, and you inflate them until they just touch a contour. The contact point is everything: a circle is smooth everywhere, so the contour almost always touches the **middle of an edge** — every coordinate stays nonzero, just shrunken. A diamond's corners sit exactly on the axes, so the contour **very probably hits a vertex first**, and a vertex means "some coordinates are exactly 0". Sparsity is therefore not a lucky property of L1 but a direct consequence of its shape, which is also why L1 performs feature selection natively.

**The intuition for Dropout is "randomly draft one team member to present".** If the strongest person always presents, everyone else coasts and the team can only do that one thing. If the presenter is drawn at random each time, everyone must genuinely understand the whole project — and must take notes (which is why at test time everyone shows up, so training scales activations by $\\frac{1}{1-p}$ to keep the scale consistent). The same holds in a network: masking units at every step means no unit can rely on "my neighbor will definitely be there", so features get redundantly encoded, pathways become more independent, and co-adaptation is forcibly broken.

An equivalent phrasing: **each training step trains a randomly sampled subnetwork, so the whole run approximates training $2^n$ weight-sharing networks and averaging them** — a cheap approximation of deep ensembles, one of the strongest regularizers known. It also throws in uncertainty for free: prediction variance across random masks is a usable confidence signal.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**泛化间隙**：$R_{\\text{gen}} = L_{\\text{val}} - L_{\\text{train}}$。欠拟合是两条曲线都高且接近；过拟合是训练低、验证高且间隙持续扩大；理想状态是两条曲线同步下降后在接近处趋于平坦。",
        "**L2 / 权重衰减**：损失加 $\\frac{\\lambda}{2}\\|w\\|_2^2$，梯度 $w \\leftarrow w - \\eta(\\nabla L + \\lambda w)$，把权重持续朝零收缩；等价于高斯先验的 MAP，几何上压缩各方向的自由度（对曲率小的方向压缩最狠）。",
        "**L1**：损失加 $\\lambda\\|w\\|_1$，梯度是固定符号的 $\\lambda\\,\\mathrm{sign}(w)$，能把小权重直接推到零 → **稀疏**；等价于拉普拉斯先验的 MAP，常用于可解释性与模型压缩。",
        "**早停**：按验证集挑选最优快照即隐式 L2——早期迭代本就停留在「接近初始值」的邻域内，等价于限制了离初始点的距离，效果类似但可调维度更弱。",
        "**Dropout（inverted）**：训练时 $\\tilde{x} = m \\odot x /(1-p)$，$m \\sim \\mathrm{Bernoulli}(1-p)$；推理时直接原值前向，无需缩放。$p$ 常取 $0.1$–$0.5$，全连接层收益最大，CNN 卷积与深层 ResNet 中作用减弱（被 BN 与残差部分吸收）。",
        "**Dropout 的两种视角**：随机子网络的隐式集成；对激活的乘性噪声正则（增大有效方差、平滑损失面）。二者都指向「打破共适应、逼出冗余编码」。",
        "**数据增强**：从任务先验出发构造不变性（图像的翻转/裁剪/色彩抖动、文本的同义替换与回译、音频的时间/音高扰动、科学计算的旋转/平移等变），是**性价比最高的正则**，因为它注入的是知识而不是约束。",
        "**标签平滑**：把 one-hot 换成 $(1-\\alpha)y + \\alpha/K$，防止 logits 无限膨胀、改善校准，代价是轻微降低可分性与熵下界，蒸馏场景需要小心。",
        "**其他常用手段**：高斯噪声注入、输入归一化、Mixup/CutMix（线性插值样本与标签，逼出线性行为）、DropConnect、Stochastic Depth（随机丢掉整个残差块）、谱归一化（GAN 判别器）。",
        "**BN 的副作用**：BatchNorm 用 batch 统计引入了样本级噪声，有轻微正则效果；但把它当主要正则手段常常误事，关掉 BN 加回适当权重衰减往往更好。",
      ],
      itemsEn: [
        "**Generalization gap**: $R_{\\text{gen}} = L_{\\text{val}} - L_{\\text{train}}$. Underfitting: both curves high and close together. Overfitting: training low, validation high, gap widening. The ideal shape is both curves descending together then flattening near each other.",
        "**L2 / weight decay**: add $\\frac{\\lambda}{2}\\|w\\|_2^2$, gradient $w \\leftarrow w - \\eta(\\nabla L + \\lambda w)$, continuously shrinking weights toward zero; equals MAP with a Gaussian prior and geometrically shrinks degrees of freedom, hardest along low-curvature directions.",
        "**L1**: add $\\lambda\\|w\\|_1$, whose gradient is the constant-signed $\\lambda\\,\\mathrm{sign}(w)$, driving small weights exactly to zero → **sparsity**; equals MAP with a Laplace prior and serves interpretability and compression.",
        "**Early stopping**: taking the best validation checkpoint is implicit L2 — early iterates live near the initialization, so it effectively bounds the distance from the start point, with fewer tunable knobs.",
        "**Dropout (inverted)**: train with $\\tilde{x} = m \\odot x /(1-p)$, $m \\sim \\mathrm{Bernoulli}(1-p)$; at inference forward the raw values, no rescaling. Typical $p$ is $0.1$–$0.5$; largest gains in fully connected layers, weaker in convolutions and deep ResNets where BN and residuals absorb much of it.",
        "**Two views of Dropout**: an implicit ensemble of random subnetworks, and multiplicative activation noise that raises effective variance and smooths the surface. Both mean \"break co-adaptation, force redundant coding\".",
        "**Augmentation**: build invariances from task priors (flips/crops/color jitter for images, paraphrase and back-translation for text, time/pitch perturbation for audio, rotation/translation equivariance in scientific computing) — the **best value-per-effort regularizer** because it injects knowledge rather than constraint.",
        "**Label smoothing**: replace one-hot with $(1-\\alpha)y + \\alpha/K$ to stop logits from inflating without bound and to improve calibration, at the cost of slightly reduced separability and an entropy floor — be careful with distillation.",
        "**Other tools**: Gaussian noise injection, input normalization, Mixup/CutMix (linearly interpolating inputs and labels to force linear behavior), DropConnect, Stochastic Depth (randomly dropping residual blocks), spectral normalization (GAN discriminators).",
        "**BN's side effect**: BatchNorm injects sample-level noise through batch statistics, giving mild regularization, but relying on it as your main regularizer usually backfires; removing BN and restoring a sane weight decay often works better.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 泛化间隙的偏差—方差分解

对固定输入 $x$，在训练集随机性下考察期望预测误差：

$$\\mathbb{E}\\big[(y - \\hat{f}(x))^2\\big] = \\underbrace{\\big(\\mathbb{E}[\\hat{f}(x)] - f^\\ast(x)\\big)^2}_{\\text{bias}^2} + \\underbrace{\\mathbb{E}\\big[(\\hat{f}(x) - \\mathbb{E}[\\hat{f}(x)])^2\\big]}_{\\text{variance}} + \\underbrace{\\sigma^2}_{\\text{noise}}$$

正则化的作用点非常明确：**几乎不碰偏差与噪声，主要砍方差**。Dropout 甚至通过引入额外的随机性增加了「自身方差」，却通过集成效应降低了模型对方差来源的敏感度——这说明偏差—方差只是解释框架，不是超参调节手册。

### 2. L2 的正规方程与高斯先验解释

岭回归目标：

$$L(w) = \\|Xw - y\\|_2^2 + \\lambda \\|w\\|_2^2$$

展开求梯度并置零：

$$\\nabla_w L = 2X^T(Xw - y) + 2\\lambda w = 0 \\;\\Rightarrow\\; (X^TX + \\lambda I)\\, w = X^Ty \\;\\Rightarrow\\; w = (X^TX + \\lambda I)^{-1}X^Ty$$

**为什么可逆性也改善了**：$X^TX$ 的特征值是 $\\sigma_i^2$，加上 $\\lambda I$ 后变成 $\\sigma_i^2 + \\lambda$，小特征值方向被抬离零，条件数从 $\\sigma_{\\max}^2/\\sigma_{\\min}^2$ 降到 $(\\sigma_{\\max}^2+\\lambda)/(\\sigma_{\\min}^2+\\lambda)$，共线性不再造成数值爆炸。在 SVD 基底下解写成

$$w = \\sum_i \\frac{\\sigma_i}{\\sigma_i^2 + \\lambda}\\, u_i^T y \\; v_i$$

每个主方向的收缩因子是 $\\frac{\\sigma_i^2}{\\sigma_i^2+\\lambda}$：**曲率越小（数据支撑越弱）的方向收缩越厉害**——正则化优先砍掉「数据本来就没说清楚」的方向，这正是它的统计逻辑。

**MAP 推导**。设先验 $w \\sim \\mathcal{N}(0, \\tau^2 I)$，似然 $y|x \\sim \\mathcal{N}(Xw, \\sigma^2 I)$：

$$\\log p(w|X,y) = \\text{const} - \\frac{\\|y - Xw\\|^2}{2\\sigma^2} - \\frac{\\|w\\|^2}{2\\tau^2}$$

最大化后验等价于最小化

$$\\frac{\\sigma^2}{2\\tau^2}\\cdot\\text{即}\\;\\; \\|y - Xw\\|^2 + \\frac{\\sigma^2}{\\tau^2}\\|w\\|^2 \\quad\\Rightarrow\\quad \\lambda = \\frac{\\sigma^2}{2\\tau^2}$$

所以「权重衰减」从来不是一个任意的技巧，它就是「我相信参数应该不大」这句先验话的数学翻译。把先验换成拉普拉斯 $p(w) \\propto e^{-|w|/b}$，负对数先验变成 $\\frac{1}{b}|w|$，得到 L1。

### 3. L1 稀疏性的几何解释

等价的约束形式：$\\min_w L_0(w)$ s.t. $\\|w\\|_1 \\le t$（L2 则 $\\|w\\|_2 \\le t$）。等值线 $L_0(w) = c$ 是围绕无约束最优的椭圆族，逐渐放大 $t$，直到约束区域首次与某条等值线相切，切点即解。

- **L2 的圆**处处光滑，切点几乎必然落在象限内部，故各分量都被压缩到接近但非零；
- **L1 的菱形**顶点在坐标轴上，二维里四个顶点、$d$ 维里有 $2d$ 个顶点，等值线最先碰到顶点的概率高得多。顶点处某些坐标恰为 $0$，这就是稀疏。

梯度视角同样清楚：L1 的次梯度是 $\\lambda\\,\\mathrm{sign}(w_j)$，与 $w_j$ 的大小无关，所以只要损失在某方向的梯度小于 $\\lambda$，该分量就会被**有限步内直接推到零**并被限制在零处（次梯度包含 0）。L2 的梯度 $\\lambda w_j$ 随 $w_j \\to 0$ 一起消失，只能渐近地靠近零，永远不到达——这就是「L1 稀疏、L2 只缩小」的动力学版本。

### 4. Dropout 的期望尺度证明（inverted dropout）

训练时对每个激活做 $\\tilde{x} = \\frac{m}{1-p}\\,x$，$m \\sim \\mathrm{Bernoulli}(1-p)$。

**期望一致**：

$$\\mathbb{E}[\\tilde{x}] = \\frac{\\mathbb{E}[m]}{1-p}\\,x = \\frac{1-p}{1-p}\\,x = x$$

所以在训练阶段就把尺度校正做掉，推理阶段可用全部神经元而**无需任何缩放**——这就是 inverted dropout 取代原始「训练时屏蔽、推理时乘 $1-p$」的原因：训练循环里没有分支，且验证/监控指标直接可比。

**方差代价**：

$$\\mathrm{Var}(\\tilde{x}) = \\frac{x^2\\,\\mathrm{Var}(m)}{(1-p)^2} = \\frac{x^2\\,p(1-p)}{(1-p)^2} = x^2\\,\\frac{p}{1-p}$$

这解释了 $p$ 不能太大：$p=0.5$ 时噪声标准差与信号同量级，深层堆叠会让信噪比迅速恶化，所以现代实践用小 $p$，并把随机性交给增强与 BN 噪声。

**线性层的期望行为**：对 $\\tilde{h} = W\\tilde{x}$ 取期望，$\\mathbb{E}[W\\tilde{x}] = Wx$（把 $W$ 的期望吸收后），因此网络整体近似于一个「隐式几何平均集成」：对 $2^n$ 个子网络共享权重、以几何平均组合预测（Wan 等人的分析指出它是几何平均而非算术平均，这也是 Dropout 略逊于显式集成的理论原因）。

### 5. 标签平滑与集成视角

标签平滑把目标 $y$ 换成 $y' = (1-\\alpha)y + \\alpha\\mathbf{1}/K$，交叉熵对 logits 的梯度变为 $p - y'$。当模型已经完美分对且很自信（$p \\to 1$）时梯度不再为零，而是停在 $p_k \\approx 1 - \\alpha + \\alpha/K$ 处，从而**给置信度封顶**，抑制 logits 无限膨胀。对 Transformer 这类容易过度自信、且在知识蒸馏里会把暗知识压扁的模型，$\\alpha$ 常取 $0.1$。`,
      markdownEn: `### 1. The bias–variance decomposition of the generalization gap

For a fixed input $x$, examine the expected prediction error over training-set randomness:

$$\\mathbb{E}\\big[(y - \\hat{f}(x))^2\\big] = \\underbrace{\\big(\\mathbb{E}[\\hat{f}(x)] - f^\\ast(x)\\big)^2}_{\\text{bias}^2} + \\underbrace{\\mathbb{E}\\big[(\\hat{f}(x) - \\mathbb{E}[\\hat{f}(x)])^2\\big]}_{\\text{variance}} + \\underbrace{\\sigma^2}_{\\text{noise}}$$

Regularization has an obvious target: it **barely touches bias and noise and mainly cuts variance**. Dropout even adds randomness of its own, yet reduces the model's sensitivity to variance sources through ensembling — a reminder that bias–variance is an interpretive frame, not a hyperparameter manual.

### 2. The ridge normal equation and the Gaussian-prior view

Ridge objective:

$$L(w) = \\|Xw - y\\|_2^2 + \\lambda \\|w\\|_2^2$$

Expand, set the gradient to zero:

$$\\nabla_w L = 2X^T(Xw - y) + 2\\lambda w = 0 \\;\\Rightarrow\\; (X^TX + \\lambda I)\\, w = X^Ty \\;\\Rightarrow\\; w = (X^TX + \\lambda I)^{-1}X^Ty$$

**Invertibility improves too**: the eigenvalues of $X^TX$ are $\\sigma_i^2$ and become $\\sigma_i^2 + \\lambda$, lifting near-zero directions off the floor, so the condition number drops from $\\sigma_{\\max}^2/\\sigma_{\\min}^2$ to $(\\sigma_{\\max}^2+\\lambda)/(\\sigma_{\\min}^2+\\lambda)$ and collinearity stops blowing up numbers. In the SVD basis the solution reads

$$w = \\sum_i \\frac{\\sigma_i}{\\sigma_i^2 + \\lambda}\\, u_i^T y \\; v_i$$

with shrinkage factor $\\frac{\\sigma_i^2}{\\sigma_i^2+\\lambda}$ per principal direction: **the lower the curvature (the weaker the data support), the harder the shrinkage**. Regularization preferentially removes directions the data never really specified — that is its statistical logic.

**MAP derivation.** With prior $w \\sim \\mathcal{N}(0, \\tau^2 I)$ and likelihood $y|x \\sim \\mathcal{N}(Xw, \\sigma^2 I)$:

$$\\log p(w|X,y) = \\text{const} - \\frac{\\|y - Xw\\|^2}{2\\sigma^2} - \\frac{\\|w\\|^2}{2\\tau^2}$$

Maximizing the posterior equals minimizing

$$\\|y - Xw\\|^2 + \\frac{\\sigma^2}{\\tau^2}\\|w\\|^2 \\quad\\Rightarrow\\quad \\lambda = \\frac{\\sigma^2}{2\\tau^2}$$

so "weight decay" was never an arbitrary trick; it is the mathematical translation of the prior statement "I believe parameters should not be large". Swap the prior for a Laplace $p(w) \\propto e^{-|w|/b}$ and the negative log-prior becomes $\\frac{1}{b}|w|$, yielding L1.

### 3. The geometry of L1 sparsity

Equivalent constrained form: $\\min_w L_0(w)$ s.t. $\\|w\\|_1 \\le t$ (for L2, $\\|w\\|_2 \\le t$). The contours $L_0(w) = c$ are ellipses around the unconstrained optimum; inflate $t$ until the constraint region first touches a contour, and the contact point is the solution.

- **The L2 circle** is smooth everywhere, so contact almost surely lands in a quadrant's interior: every coordinate shrinks toward but not to zero.
- **The L1 diamond** has vertices on the coordinate axes — four in 2D, $2d$ in $d$D — so the contour is far more likely to meet a vertex first, and a vertex means some coordinates are exactly $0$. That is sparsity.

The gradient view says the same thing: L1's subgradient is $\\lambda\\,\\mathrm{sign}(w_j)$, independent of $|w_j|$, so whenever the loss's gradient along a direction is smaller than $\\lambda$, that coordinate is pushed **to zero in finitely many steps** and pinned there (zero lies in the subdifferential). L2's gradient $\\lambda w_j$ vanishes with $w_j$, so it can only approach zero asymptotically — the dynamical version of "L1 is sparse, L2 merely shrinks".

### 4. The expected-scaling proof for inverted dropout

During training each activation becomes $\\tilde{x} = \\frac{m}{1-p}\\,x$ with $m \\sim \\mathrm{Bernoulli}(1-p)$.

**Expectation matches**:

$$\\mathbb{E}[\\tilde{x}] = \\frac{\\mathbb{E}[m]}{1-p}\\,x = \\frac{1-p}{1-p}\\,x = x$$

Because the correction is already applied in training, inference uses all units with **no rescaling at all** — the reason inverted dropout replaced the original "mask in training, multiply by $1-p$ at test": no branch in the training loop, and validation metrics stay directly comparable.

**Variance cost**:

$$\\mathrm{Var}(\\tilde{x}) = \\frac{x^2\\,\\mathrm{Var}(m)}{(1-p)^2} = \\frac{x^2\\,p(1-p)}{(1-p)^2} = x^2\\,\\frac{p}{1-p}$$

which is why $p$ cannot be large: at $p=0.5$ the noise standard deviation matches the signal, and stacking layers wrecks the signal-to-noise ratio, so modern practice uses small $p$ and leaves the rest of the randomness to augmentation and BN noise.

**Expected behavior of a linear layer**: taking expectations of $\\tilde{h} = W\\tilde{x}$ gives $\\mathbb{E}[W\\tilde{x}] = Wx$ (after absorbing the expectation into $W$), so the network as a whole approximates an "implicit geometric-mean ensemble": $2^n$ weight-sharing subnetworks combined by geometric mean (Wan et al. showed it is geometric rather than arithmetic averaging, which is the theoretical reason Dropout falls slightly short of explicit ensembles).

### 5. Label smoothing and the ensemble view

Label smoothing replaces the target with $y' = (1-\\alpha)y + \\alpha\\mathbf{1}/K$, so the cross-entropy gradient against logits becomes $p - y'$. Even when the model is perfectly and confidently correct ($p \\to 1$) the gradient is no longer zero; it settles around $p_k \\approx 1 - \\alpha + \\alpha/K$, thereby **capping confidence** and stopping logits from inflating indefinitely. For Transformers, which tend to overconfidence and which squash dark knowledge in distillation, $\\alpha$ is commonly $0.1$.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `实验台的主视图是一张「多项式拟合曲线 + 风险曲线」的联动画。

上半部分：一维数据点上散布着噪声，彩色曲线是当前模型。把**多项式阶数**从 1 拉到 12，你会先看到欠拟合（直线追不上弯曲的数据），然后是贴合，接着曲线开始出现夸张的摆动——它开始绕着每一个离群点鞠躬，训练误差继续下降而验证误差掉头向上。这条**U 形验证风险曲线**的最低点，就是「容量刚好」的位置，也是本课所有工具想要瞄准的目标。

下半部分是三条曲线的实时对照：训练误差、验证误差、泛化间隙。开启动能最强的两件事分别观察：

- 加大**样本量**：整条 U 形曲线下降且最低点右移，间隙收窄——数据的威力比任何正则项都直接；
- 加大**权重衰减 $\\lambda$**：拟合曲线的摆动幅度被明显压平（对比 $\\lambda=0$ 与 $\\lambda=1$ 的同阶数曲线，差异一目了然），验证误差的最低点变浅，但 $\\lambda$ 过大时两条曲线一起抬头，说明模型被限制到欠拟合。

右侧的**约束区域小图**用来解释 L1 稀疏性：损失等值线（椭圆）随预算膨胀，与圆形（L2）相切于边的中部、与菱形（L1）相切于坐标轴上的顶点，权重向量的某个分量在切到顶点的瞬间被精确清零。

再打开 **Dropout 面板**：网络图上每步随机熄灭一部分节点，观察训练时的损失曲线明显更毛糙、更高（这是「更难的任务」，不是坏事），而验证曲线却更低更平。同时右侧画出一个输出神经元在多轮随机屏蔽下的预测分布——分布越窄说明该样本的预测越稳健，这个方差就是免费的置信度信号。`,
      markdownEn: `The bench's main view pairs a polynomial fit with a risk curve.

Top: noisy one-dimensional points and the current model as a colored curve. Drag the **polynomial degree** from 1 to 12 and you pass through underfitting (a straight line cannot follow the bend), then a good fit, then wild swings — the curve starts bowing to every outlier, training error keeps falling while validation error turns upward. The bottom of this **U-shaped validation-risk curve** is the "capacity just right" point that every tool in this course aims at.

Bottom: training error, validation error, and the generalization gap update side by side. Toggle the two most powerful levers separately:

- Add **data**: the whole U curve sinks and its minimum shifts right, the gap narrows — data beats any penalty term in directness.
- Raise **weight decay $\\lambda$**: the fitted curve's swings are visibly flattened (compare degree-matched curves at $\\lambda=0$ and $\\lambda=1$), the validation minimum gets shallower, and past a point both curves rise together as the model is squeezed into underfitting.

The small **constraint-region panel** explains L1 sparsity: the elliptical loss contours inflate with the budget, touching a circle (L2) at the middle of an edge but a diamond (L1) at a vertex on a coordinate axis — at that instant one weight coordinate is set precisely to zero.

Open the **Dropout panel**: units wink out at random each step, the training loss curve becomes noticeably jagged and higher (that is a harder task, not a problem), while the validation curve drops and flattens. Beside it, the prediction distribution of one output unit across many random masks is drawn — the tighter the distribution, the more robust that prediction, and this variance is a confidence signal you get for free.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "overfit-playground",
      markdown:
        "在过拟合实验台里先做基准：把样本量设为很小（例如 12 个点）、多项式阶数设为 8、权重衰减关掉，你会看到训练误差接近 0 而验证误差很高，拟合曲线在每个点附近疯狂摆动——这是过拟合的标准画像。然后**只做一件事地**依次做四组消融，每次都记下验证误差最低点的阶数与高度：（1）把样本量从 12 逐步加到 200，观察 U 形最低点如何下降并向右移动，理解「数据是最强的正则」；（2）把权重衰减 $\\lambda$ 从 0 加到 1，观察同阶数下曲线被压平、最低点变浅，并找到「再大就欠拟合」的临界值；（3）打开 Dropout（$p$ 取 0.3 到 0.5），注意训练误差升高、验证误差下降这个标志性组合，同时看训练曲线的毛刺变大是正常现象；（4）开标签平滑 $\\alpha=0.1$，观察它并不改变最优容量点，而是让置信度和校准更合理。最后回到 U 形曲线上，把三个工具同时开启，确认最低点更低、更宽、对阶数更不敏感——这正是正则化的真正收益：**不是让最优值更低一点，而是让整个超参区域变得宽容**。",
      markdownEn:
        "In the overfitting bench, set a baseline first: very few samples (say 12 points), polynomial degree 8, weight decay off. Training error approaches 0 while validation error stays high and the fitted curve whips around each point — the standard portrait of overfitting. Then run four ablations **changing one thing at a time**, recording the degree and height of the validation-risk minimum each time: (1) raise the sample count from 12 to 200 and watch the U minimum drop and slide right, to feel that data is the strongest regularizer; (2) raise weight decay $\\lambda$ from 0 to 1 and watch the same-degree curve flatten, its minimum shallow, then find the threshold beyond which you are underfitting; (3) turn on Dropout ($p$ between 0.3 and 0.5) and note the signature combination of higher training error with lower validation error, plus the larger training-curve spikes, which are expected; (4) try label smoothing $\\alpha=0.1$ and observe that it barely moves the optimal capacity point but makes confidence and calibration sensible. Finally return to the U curve with all three on and confirm the minimum is lower, wider, and less sensitive to degree — the real payoff of regularization: **not a slightly lower optimum, but a much more forgiving hyperparameter region**.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

rng = np.random.default_rng(0)
# 一维回归数据：sin 真值 + 噪声（训练集小、容易过拟合）
Xtr = rng.uniform(-3, 3, 24)
ytr = np.sin(Xtr) + rng.normal(0, 0.25, 24)
Xva = rng.uniform(-3, 3, 400)
yva = np.sin(Xva) + rng.normal(0, 0.25, 400)

def features(x, deg=8):
    # 多项式特征 + 标准化，避免高阶项尺度爆炸
    F = np.stack([x ** k for k in range(deg + 1)], axis=1)
    mu, sd = F.mean(0), F.std(0) + 1e-12
    return (F - mu) / sd

Ftr, Fva = features(Xtr), features(Xva)

def fit_ridge(F, y, lam):
    \"\"\"带 L2 的正规方程：w = (FᵀF + λI)⁻¹ Fᵀy（偏置列已标准化，故一并惩罚）\"\"\"
    d = F.shape[1]
    A = F.T @ F + lam * np.eye(d)
    return np.linalg.solve(A, F.T @ y)

def err(F, y, w):
    return float(np.mean((F @ w - y) ** 2))

print("lam   deg=8 train  deg=8 val")
for lam in [0.0, 1e-4, 1e-2, 1.0, 10.0]:
    w = fit_ridge(Ftr, ytr, lam)
    print(f"{lam:<6g} {err(Ftr, ytr, w):.4f}      {err(Fva, yva, w):.4f}")

# ---- 极简 MLP：L2 权重衰减 + inverted dropout ----
def relu(z):
    return np.maximum(z, 0.0)

def inverted_dropout(h, p, training, rng):
    if not training or p == 0:
        return h
    m = (rng.random(h.shape) > p).astype(float)   # Bernoulli(1-p) 掩码
    return h * m / (1.0 - p)                      # 训练时即校正尺度，推理无需缩放

def train_mlp(hidden=32, p=0.1, lam=1e-3, steps=1000, lr=0.05, seed=0):
    r = np.random.default_rng(seed)
    d = Ftr.shape[1]
    W1 = r.normal(0, np.sqrt(2.0 / d), (d, hidden))   # He 初始化
    b1 = np.zeros(hidden)
    W2 = r.normal(0, np.sqrt(2.0 / hidden), (hidden, 1))
    b2 = np.zeros(1)
    for step in range(steps):
        h0 = Ftr
        h1 = inverted_dropout(relu(h0 @ W1 + b1), p, True, r)
        yhat = h1 @ W2 + b2
        resid = (yhat[:, 0] - ytr) / len(ytr)          # MSE 梯度
        # 反向传播（dropout 掩码在训练时已含在 h1 里）
        dW2 = h1.T @ resid[:, None] + lam * W2         # L2 权重衰减
        db2 = resid.sum(keepdims=True)
        dh1 = (resid[:, None]) @ W2.T
        dh1 *= (h1 > 0)                                 # ReLU 导数
        dW1 = h0.T @ dh1 + lam * W1
        db1 = dh1.sum(0)
        W1 -= lr * dW1; b1 -= lr * db1
        W2 -= lr * dW2; b2 -= lr * db2
        if step % 50 == 0 or step == steps - 1:         # 每 50 轮对比 train/val
            Fv1 = inverted_dropout(relu(Fva @ W1 + b1), p, False, r)
            print(f"step {step:4d}"
                  f" trainMSE={np.mean((inverted_dropout(relu(Ftr@W1+b1),p,False,r)@W2+b2)[:,0]-ytr)**2:.4f}"
                  f"  valMSE={np.mean((Fv1@W2+b2)[:,0]-yva)**2:.4f}")
    return W1, b1, W2, b2

print("\\n--- Dropout p=0.1, L2 lam=1e-3 ---")
train_mlp(p=0.1, lam=1e-3)
print("\\n--- 无正则 p=0, lam=0（看 val 何时反弹） ---")
train_mlp(p=0.0, lam=0.0)

# 标签平滑：one-hot -> (1-a)*y + a/K
K, alpha, y1hot = 3, 0.1, np.eye(3)[np.array([0, 1, 2, 0])]
print("\\nsmoothed:", np.round((1 - alpha) * y1hot + alpha / K, 3))
\`\`\`

> 实际使用 \`torch.optim.AdamW(params, lr=..., weight_decay=0.01)\`（注意 AdamW 的衰减与梯度解耦，$\\lambda$ 量级与 SGD 时代不同）、\`nn.Dropout(p)\`（自动是 inverted 版本，别自己再乘 $1-p$）、\`torch.nn.CrossEntropyLoss(label_smoothing=0.1)\`、以及 \`torchvision.transforms\` / \`albumentations\` / \`timm.data\` 的增强流水线。工程要点：验证/测试时务必 \`model.eval()\` 关闭 Dropout（否则评估指标随机抖动）；增强强度要做课程式调度（训练后期可加强）；权重衰减通常不给 bias 与归一化层参数；若上 BatchNorm，Dropout 的收益会明显下降，可只保留其一。`,
      markdownEn: `\`\`\`python
import numpy as np

rng = np.random.default_rng(0)
# 1-D regression data: sin truth + noise (small train set, easy to overfit)
Xtr = rng.uniform(-3, 3, 24)
ytr = np.sin(Xtr) + rng.normal(0, 0.25, 24)
Xva = rng.uniform(-3, 3, 400)
yva = np.sin(Xva) + rng.normal(0, 0.25, 400)

def features(x, deg=8):
    # polynomial features + standardization so high powers do not explode
    F = np.stack([x ** k for k in range(deg + 1)], axis=1)
    mu, sd = F.mean(0), F.std(0) + 1e-12
    return (F - mu) / sd

Ftr, Fva = features(Xtr), features(Xva)

def fit_ridge(F, y, lam):
    \"\"\"Ridge normal equation: w = (F^T F + lam I)^-1 F^T y (all columns standardized, so all penalized)\"\"\"
    d = F.shape[1]
    A = F.T @ F + lam * np.eye(d)
    return np.linalg.solve(A, F.T @ y)

def err(F, y, w):
    return float(np.mean((F @ w - y) ** 2))

print("lam   deg=8 train  deg=8 val")
for lam in [0.0, 1e-4, 1e-2, 1.0, 10.0]:
    w = fit_ridge(Ftr, ytr, lam)
    print(f"{lam:<6g} {err(Ftr, ytr, w):.4f}      {err(Fva, yva, w):.4f}")

# ---- minimal MLP: L2 weight decay + inverted dropout ----
def relu(z):
    return np.maximum(z, 0.0)

def inverted_dropout(h, p, training, rng):
    if not training or p == 0:
        return h
    m = (rng.random(h.shape) > p).astype(float)   # Bernoulli(1-p) mask
    return h * m / (1.0 - p)                      # scale during training; no test-time rescale

def train_mlp(hidden=32, p=0.1, lam=1e-3, steps=1000, lr=0.05, seed=0):
    r = np.random.default_rng(seed)
    d = Ftr.shape[1]
    W1 = r.normal(0, np.sqrt(2.0 / d), (d, hidden))   # He init
    b1 = np.zeros(hidden)
    W2 = r.normal(0, np.sqrt(2.0 / hidden), (hidden, 1))
    b2 = np.zeros(1)
    for step in range(steps):
        h0 = Ftr
        h1 = inverted_dropout(relu(h0 @ W1 + b1), p, True, r)
        yhat = h1 @ W2 + b2
        resid = (yhat[:, 0] - ytr) / len(ytr)          # MSE gradient
        # backprop (the dropout mask is already baked into h1 during training)
        dW2 = h1.T @ resid[:, None] + lam * W2         # L2 weight decay
        db2 = resid.sum(keepdims=True)
        dh1 = (resid[:, None]) @ W2.T
        dh1 *= (h1 > 0)                                 # ReLU derivative
        dW1 = h0.T @ dh1 + lam * W1
        db1 = dh1.sum(0)
        W1 -= lr * dW1; b1 -= lr * db1
        W2 -= lr * dW2; b2 -= lr * db2
        if step % 200 == 0 or step == steps - 1:        # compare train/val periodically
            Fv1 = inverted_dropout(relu(Fva @ W1 + b1), p, False, r)
            print(f"step {step:4d}"
                  f" trainMSE={np.mean((inverted_dropout(relu(Ftr@W1+b1),p,False,r)@W2+b2)[:,0]-ytr)**2:.4f}"
                  f"  valMSE={np.mean((Fv1@W2+b2)[:,0]-yva)**2:.4f}")
    return W1, b1, W2, b2

print("\\n--- Dropout p=0.1, L2 lam=1e-3 ---")
train_mlp(p=0.1, lam=1e-3)
print("\\n--- no regularization p=0, lam=0 (watch val rebound) ---")
train_mlp(p=0.0, lam=0.0)

# label smoothing: one-hot -> (1-a)*y + a/K
K, alpha, y1hot = 3, 0.1, np.eye(3)[np.array([0, 1, 2, 0])]
print("\\nsmoothed:", np.round((1 - alpha) * y1hot + alpha / K, 3))
\`\`\`

> In practice use \`torch.optim.AdamW(params, lr=..., weight_decay=0.01)\` (its decay is decoupled from the gradient, so $\\lambda$ lives at a different scale than in the SGD era), \`nn.Dropout(p)\` (already inverted — do not multiply by $1-p$ again), \`torch.nn.CrossEntropyLoss(label_smoothing=0.1)\`, and augmentation pipelines from \`torchvision.transforms\` / \`albumentations\` / \`timm.data\`. Engineering notes: always \`model.eval()\` for validation and testing so Dropout is off (otherwise metrics jitter randomly); schedule augmentation strength (ramp it up late in training); usually exclude biases and normalization parameters from weight decay; and if you use BatchNorm, Dropout's benefit shrinks noticeably — keeping one of them is often the better choice.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **小样本领域（医疗影像、科学数据、工业质检）**：数据获取昂贵，正则化是主力而非配角。标准配方是强增强（配准、弹性形变、强度扰动、Mixup）+ 预训练权重迁移 + 中小 $p$ 的 Dropout + 权重衰减，并配早停防止过拟合到小验证集。
- **大模型预训练**：现代 LLM 的显式正则其实很克制——权重衰减 $0.01$、标签平滑 $0.1$、几乎不用 Dropout（大 batch + 海量数据下它反而拖慢收敛），只在部分结构（如原始 Transformer 的注意力 dropout、部分 MoE 的专家 dropout）保留。真正起作用的是数据规模与多样性、序列打包与去重，这从侧面印证了「数据 > 约束」的顺序。
- **微调与适配（LoRA、prompt tuning）**：小数据微调极易过拟合，此时 Dropout（LoRA dropout 常取 $0.05$–$0.1$）、更早的早停、更小的 $r$/更多训练步的权衡，以及标签平滑，是提升下游稳定性的常规手段。
- **GAN 与生成模型**：判别器常用谱归一化与轻量 Dropout 抑制过强判别；生成器的「正则」更多来自增强与噪声注入。
- **结构化/图数据**：图神经网络极易过平滑与过拟合，DropEdge/DropNode、特征掩码（GraphMAE 风格）是标准做法；表格数据里 XGBoost 的 $\\gamma,\\lambda,\\alpha$ 就是 L1/L2 与树剪枝，实践上「列采样 + 早停」常常已经足够。
- **注意事项与失效模式**：数据本身有分布偏移时，在训练集上表现良好的增强可能对测试分布有害；Dropout 与 BatchNorm 同时使用收益递减，检测/分割等密集预测任务里 Dropout 甚至降低性能（空间信息被随机丢弃）；验证集很小时，早停与超参选择会把验证集「用过拟合」，需要交叉验证或留出更大验证集；标签平滑会削弱蒸馏与 OOD 检测所需的置信度差异，需按任务取舍。`,
      markdownEn: `- **Low-data domains (medical imaging, scientific data, industrial inspection)**: data is expensive, so regularization is the main act, not a support role. The standard recipe is strong augmentation (registration, elastic deformation, intensity jitter, Mixup) + pretrained initialization + moderate Dropout + weight decay + early stopping to protect a small validation set.
- **LLM pretraining**: explicit regularization is remarkably restrained — weight decay $0.01$, label smoothing $0.1$, and essentially no Dropout (with huge data and batches it mainly slows convergence), surviving only in a few places such as attention dropout and expert dropout in some MoE designs. What really works is data scale, diversity, sequence packing, and deduplication, which vindicates the "data over constraint" ordering.
- **Fine-tuning and adaptation (LoRA, prompt tuning)**: small-data fine-tuning overfits easily, so Dropout (LoRA dropout often $0.05$–$0.1$), earlier stopping, smaller rank versus more steps, and label smoothing are the routine ways to buy downstream stability.
- **GANs and generative models**: discriminators use spectral normalization and light Dropout to stay from becoming too strong; the generator's "regularization" comes mostly from augmentation and noise injection.
- **Structured and graph data**: GNNs over-smooth and overfit readily, so DropEdge/DropNode and feature masking (GraphMAE-style) are standard; in tabular work XGBoost's $\\gamma,\\lambda,\\alpha$ are exactly L1/L2 plus tree pruning, and in practice column subsampling plus early stopping is often enough.
- **Failure modes to respect**: augmentation tuned on the training distribution can hurt a shifted test distribution; Dropout and BatchNorm have diminishing joint returns, and in dense prediction (detection, segmentation) Dropout can even cost accuracy by randomly discarding spatial detail; with a small validation set, early stopping and hyperparameter search overfit the validation set itself, so use cross-validation or a bigger holdout; and label smoothing flattens the confidence differences that distillation and OOD detection depend on, so weigh it per task.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "rg-q1",
          question: "L2 正则化（权重衰减）在贝叶斯视角下等价于什么？",
          options: [
            "给权重加均值为零的高斯先验后求最大后验（MAP）",
            "给权重加拉普拉斯先验后求 MAP",
            "给数据加均匀分布的噪声",
            "给损失函数加 KL 散度项",
          ],
          correctIndex: 0,
          explanation:
            "对数后验 = −‖y−Xw‖²/(2σ²) − ‖w‖²/(2τ²)，去掉常数即最小化 MSE + λ‖w‖²，λ = σ²/(2τ²)。拉普拉斯先验给出的是 L1，其负对数先验正比于 ‖w‖₁。",
        },
        {
          id: "rg-q2",
          question: "为什么 L1 正则会产生稀疏解而 L2 通常不会？",
          options: [
            "因为 L1 的计算更便宜",
            "约束区域是带顶点的菱形，等值线常在坐标轴上的顶点相切（某些分量恰好为 0）；而 L2 的梯度 λw 随 w→0 消失，只能渐近接近零",
            "因为 L1 的梯度总是比 L2 大",
            "因为 L2 会改变损失函数的极小值位置，L1 不会",
          ],
          correctIndex: 1,
          explanation:
            "几何上菱形的尖角落在坐标轴上，最优点大概率落在顶点，即某些权重恰为零；动力学上 L1 次梯度 λ·sign(w) 与权重大小无关，能在有限步把小权重推到零，而 λw 会随权重变小而消失。",
        },
        {
          id: "rg-q3",
          question: "inverted dropout 为什么在推理时不需要再做尺度缩放？",
          options: [
            "因为推理时不关闭 Dropout，掩码依然生效",
            "因为训练时已除以 (1−p)，而 E[m]=1−p，故 E[m·x/(1−p)] = x，激活期望与推理时全网络前向一致",
            "因为 Dropout 只作用于权重，不作用于激活",
            "因为推理时把 p 自动改成 0.5",
          ],
          correctIndex: 1,
          explanation:
            "掩码 m ∼ Bernoulli(1−p)，训练时输出 m⊙x/(1−p) 的期望恰为 x，因此推理时用完整网络即可，训练与推理的激活尺度一致，代码里也无需分支。代价是激活方差变为 x²·p/(1−p)，故 p 不宜过大。",
        },
      ],
      quizEn: [
        {
          id: "rg-q1",
          question: "In a Bayesian view, what is L2 regularization (weight decay) equivalent to?",
          options: [
            "Maximum a posteriori estimation with a zero-mean Gaussian prior on the weights",
            "MAP with a Laplace prior on the weights",
            "Adding uniformly distributed noise to the data",
            "Adding a KL divergence term to the loss",
          ],
          correctIndex: 0,
          explanation:
            "The log posterior is −‖y−Xw‖²/(2σ²) − ‖w‖²/(2τ²); dropping constants gives MSE + λ‖w‖² with λ = σ²/(2τ²). A Laplace prior is what yields L1, whose negative log-prior is proportional to ‖w‖₁.",
        },
        {
          id: "rg-q2",
          question: "Why does L1 regularization produce sparse solutions while L2 generally does not?",
          options: [
            "Because L1 is cheaper to compute",
            "Its constraint region is a diamond with vertices on the axes, so contours often touch at a vertex (some coordinates exactly 0); meanwhile L2's gradient λw vanishes as w→0, so it can only approach zero asymptotically",
            "Because L1's gradient is always larger than L2's",
            "Because L2 moves the loss's minima while L1 does not",
          ],
          correctIndex: 1,
          explanation:
            "Geometrically the diamond's corners lie on the coordinate axes, so the optimum lands on a vertex with some weights exactly zero. Dynamically, L1's subgradient λ·sign(w) is independent of |w| and drives small weights to zero in finitely many steps, whereas λw fades away with the weight.",
        },
        {
          id: "rg-q3",
          question: "Why does inverted dropout need no rescaling at inference time?",
          options: [
            "Because Dropout stays active at inference and the mask still applies",
            "Because training already divides by (1−p), and E[m] = 1−p, so E[m·x/(1−p)] = x — the activation expectation matches a full-network forward pass",
            "Because Dropout applies to weights, not activations",
            "Because p is automatically set to 0.5 at inference",
          ],
          correctIndex: 1,
          explanation:
            "With m ∼ Bernoulli(1−p), the training output m⊙x/(1−p) has expectation exactly x, so inference can use the full network with matching scales and no branch in the code. The cost is activation variance x²·p/(1−p), which is why p should stay moderate.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "正则化是一场**交换**：用训练集拟合能力换测试集稳定性，主要通过砍方差起效；诊断信号是泛化间隙 $R_{\\text{gen}} = L_{\\text{val}} - L_{\\text{train}}$ 的变化方向。",
        "L2 的解 $w=(X^TX+\\lambda I)^{-1}X^Ty$ 显示它沿 SVD 方向按 $\\frac{\\sigma_i^2}{\\sigma_i^2+\\lambda}$ 收缩，优先砍掉数据支撑弱的方向；统计身份是高斯先验的 MAP（$\\lambda=\\frac{\\sigma^2}{2\\tau^2}$），L1 是拉普拉斯先验的 MAP。",
        "L1 稀疏源于几何与动力学：菱形顶点在坐标轴上、次梯度 $\\lambda\\,\\mathrm{sign}(w)$ 与权重规模无关；L2 的 $\\lambda w$ 只能让权重渐近趋零。",
        "Dropout 训练时 $\\tilde{x}=m\\odot x/(1-p)$ 且 $\\mathbb{E}[\\tilde{x}]=x$，故推理不需缩放；它等价于随机子网络的隐式（几何平均）集成，作用是打破共适应、逼出冗余编码，并附赠不确定性估计。",
        "早停是隐式 L2；数据增强注入的是知识而非约束，性价比最高；标签平滑给置信度封顶、改善校准；BN 的噪声正则是附带效应，不宜作为主力。",
        "实操顺序：先加数据与增强 → 再调容量 → 然后权重衰减与 Dropout（注意与 BN 互斥）→ 最后早停；所有强度都由验证集决定，并警惕验证集本身被用过拟合。",
      ],
      itemsEn: [
        "Regularization is an **exchange**: test-set stability bought with training-set capacity, delivered mainly by cutting variance; the diagnostic is the direction in which $R_{\\text{gen}} = L_{\\text{val}} - L_{\\text{train}}$ moves.",
        "The L2 solution $w=(X^TX+\\lambda I)^{-1}X^Ty$ shows per-SVD-direction shrinkage by $\\frac{\\sigma_i^2}{\\sigma_i^2+\\lambda}$, cutting weakly-supported directions first; statistically it is Gaussian-prior MAP ($\\lambda=\\frac{\\sigma^2}{2\\tau^2}$), and L1 is Laplace-prior MAP.",
        "L1 sparsity comes from geometry and dynamics: the diamond's vertices lie on the axes, and its subgradient $\\lambda\\,\\mathrm{sign}(w)$ is independent of scale, while L2's $\\lambda w$ only lets weights approach zero asymptotically.",
        "Dropout uses $\\tilde{x}=m\\odot x/(1-p)$ during training with $\\mathbb{E}[\\tilde{x}]=x$, so inference needs no rescaling; it equals an implicit (geometric-mean) ensemble of random subnetworks, breaks co-adaptation, forces redundant coding, and throws in uncertainty for free.",
        "Early stopping is implicit L2; augmentation injects knowledge rather than constraint and is the best value-per-effort tool; label smoothing caps confidence and improves calibration; BN's noise regularization is a side effect, not a primary tool.",
        "Operating order: data and augmentation first → capacity → weight decay and Dropout (mind the BN interaction) → early stopping; set every strength from the validation set, and watch for overfitting the validation set itself.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "正则化把「损失函数」与「泛化」连成一条线：损失描述训练集上的目标，正则项描述训练之外的偏好，两者相加才是你真正在优化的目标。它与优化器深度耦合——权重衰减在 Adam 里被自适应分母扭曲，于是有了 AdamW；早停的效果依赖学习率与 batch size；Dropout 引入的噪声与 SGD 的小批量噪声叠加，二者对噪声的敏感度此消彼长。它还与归一化技术相互替代：BatchNorm 自带的统计噪声会吃掉 Dropout 的大部分收益。更广义的「用先验打破平局」在贝叶斯方法、稀疏编码与结构先验（卷积、等变网络）中反复出现——那些是把偏好写进架构而非损失。",
      markdownEn:
        "Regularization connects the loss function to generalization: the loss states what you want on the training set, the penalty states what you want beyond it, and only their sum is what you actually optimize. It is tightly coupled to the optimizer — weight decay gets distorted by Adam's adaptive denominator, hence AdamW; early stopping's effect depends on learning rate and batch size; and Dropout's injected noise stacks with mini-batch noise, so their tolerances trade off. It also substitutes for normalization: the statistical noise BatchNorm brings absorbs much of Dropout's benefit. The broader idea of \"using priors to break ties\" recurs in Bayesian methods, sparse coding, and architectural priors (convolutions, equivariant networks) — cases where the preference is written into the architecture instead of the loss.",
      relatedCourses: ["loss-functions", "neural-network", "stochastic-gradient-descent", "normalization-techniques"],
      relatedNodes: ["dl-regularization", "dl-dropout", "dl-loss", "math-probability", "math-bayes", "ml-model-evaluation"],
    },
  ],
};
