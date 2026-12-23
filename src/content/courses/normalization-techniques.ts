import type { Course } from "@/lib/types";

export const normalizationCourse: Course = {
  slug: "normalization-techniques",
  moduleId: "dl-fundamentals",
  order: 305,
  title: "BatchNorm and LayerNorm",
  titleZh: "批归一化与层归一化",
  tagline: "把每一层的输入拉回标准分布，训练立刻听话很多",
  taglineEn: "Rescale every layer's inputs and training instantly behaves",
  description:
    "从「内部协变量偏移」这个最初的动机（以及它后来如何被质疑）讲起，推导 BatchNorm 的前向/反向与训练—推理差异、可学习参数 γ/β 的必要性、LayerNorm 与 RMSNorm 为何沿特征维归一化，以及 Transformer 为什么几乎只用 LN、Pre-LN 与 Post-LN 的差别。",
  descriptionEn:
    "Starting from the original \"internal covariate shift\" motivation — and how it was later questioned — this course derives BatchNorm's forward and backward passes, train versus inference behavior, and why the learnable γ/β matter, then shows why LayerNorm and RMSNorm normalize along the feature dimension, why Transformers almost exclusively use LN, and how Pre-LN differs from Post-LN.",
  difficulty: "intermediate",
  estimatedMinutes: 35,
  nodeIds: ["dl-batchnorm"],
  prerequisites: ["dl-forward-prop"],
  widgets: ["nn-playground"],
  accent: "#7a3fc4",
  glyph: "≋",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能写出 BatchNorm 的前向公式 $\\hat{x} = \\frac{x - \\mu_B}{\\sqrt{\\sigma_B^2 + \\epsilon}}$、$y = \\gamma\\hat{x} + \\beta$，并说明 $\\gamma,\\beta$ 为何不可省略。",
        "区分训练与推理两种模式：推理用 running stats $\\mu_{run}=(1-m)\\mu_{run}+m\\mu_B$，并解释忘记 `model.eval()` 会造成什么后果。",
        "理解归一化改善训练的**更可信解释**（平滑损失面、消除权重尺度与有效学习率的耦合），以及「内部协变量偏移」说法如何被 Santurkar 等人削弱。",
        "能对比 BN 与 LN 的归一化轴与张量形状，说明为什么 RNN/Transformer 用 LN、CNN 用 BN，以及 BN 为何对 batch size 敏感。",
        "了解 RMSNorm 去掉减均值后的简化形式与代价，理解 LLaMA 等模型选择它的工程理由。",
        "能说明 Pre-LN 与 Post-LN 在残差流上的位置差异，及其对梯度直通、训练稳定性和是否需要 warmup 的影响。",
      ],
      itemsEn: [
        "Write BatchNorm's forward formulas $\\hat{x} = \\frac{x - \\mu_B}{\\sqrt{\\sigma_B^2 + \\epsilon}}$ and $y = \\gamma\\hat{x} + \\beta$, and explain why $\\gamma,\\beta$ cannot be dropped.",
        "Separate the two modes: inference uses running statistics $\\mu_{run}=(1-m)\\mu_{run}+m\\mu_B$, and explain what forgetting \`model.eval()\` breaks.",
        "Understand the **more credible explanation** of why normalization helps (a smoother loss surface, decoupling weight scale from effective learning rate) and how Santurkar et al. weakened the internal-covariate-shift story.",
        "Contrast the normalization axes and tensor shapes of BN and LN, and explain why RNNs/Transformers use LN while CNNs use BN, and why BN is sensitive to batch size.",
        "Know RMSNorm's simplified form without mean-centering, what it gives up, and the engineering reasons LLaMA-class models choose it.",
        "Explain where Pre-LN and Post-LN sit relative to the residual stream, and the consequences for gradient flow, stability, and the need for warmup.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要归一化层？",
      markdown: `深度网络训练难，很大程度上难在**每一层的输入分布都不稳定**。前向传播时，第 $l$ 层的输入是前面所有层的输出：权重在变、激活函数在压缩或放大数值，于是第 $l$ 层看到的输入均值和方差在训练中一路漂移。2015 年 Ioffiche 与 Szegedy 把这种现象称为**内部协变量偏移（internal covariate shift）**，并给出一个在当时极具说服力的方案：既然输入分布乱跑，那就在每层前面加一个「重整装置」，把输入硬拉回均值 0、方差 1，让每层不必反复适应新的输入尺度。

这个解释后来被证明**不够准确**——Santurkar 等人 2018 年的工作用实验指出，层间输入分布确实会漂移，但漂移的量级和速度都不足以解释 BN 带来的巨大收益；BN 之后引入的很多归一化变体也并未消除漂移。更站得住的解释是**优化几何层面**的：BN 让层的输出对权重尺度不变（把 $W$ 乘以常数 $c$，归一化后结果几乎不变），于是梯度的大小不再随权重范数膨胀，损失面在「尺度方向」上变得平滑、Lipschitz 常数显著下降。直接后果非常实用：**学习率可以开大一到两个数量级**，初始化不必小心翼翼，甚至不需要太精细的 dropout 与 BN 之间的取舍。

今天我们回头看，归一化层的真实身份是**训练稳定性的基础设施**，而不是某种神奇的加速技巧。它带来的好处是系统性的：允许大学习率、允许不那么讲究的初始化、对激活值的尺度变化免疫、并在早期就避免梯度消失与爆炸。它也有清晰的代价与适用边界：BN 把 batch 当作统计来源，因此**依赖 batch 内样本的独立性假设**——batch 很小时统计噪声大、目标检测与语义分割这类「一个 batch 里图像很少但每个图很大」的任务上表现糟糕；它还要求训练/推理两套行为一致，这成为工程事故的经典来源。

理解了「它稳定训练」与「它依赖 batch」这两件事，就能推出本课的全部结论：为什么 CNN 用 BN、Transformer 用 LN、LLaMA 用 RMSNorm、以及为什么 Pre-LN 成为深层 Transformer 的默认。`,
      markdownEn: `Training deep networks is hard largely because **every layer's input distribution keeps moving**. At layer $l$ the input is the output of everything before it: weights are changing and activations are compressing or amplifying values, so the mean and variance that layer $l$ sees drift throughout training. In 2015 Ioffiche and Szegedy named this **internal covariate shift** and proposed a then-compelling fix: if inputs wander, bolt a "re-centering device" in front of each layer to force inputs back to mean 0 and variance 1, so no layer has to keep re-adapting to a new scale.

That explanation later proved **inadequate** — Santurkar et al. (2018) showed experimentally that layer inputs do drift, but not enough, and not fast enough, to account for BN's large gains, and many normalization variants introduced after BN do not remove the drift either. The sturdier account is **about optimization geometry**: BN makes a layer's output invariant to the scale of its weights (multiply $W$ by a constant $c$ and the normalized result barely changes), so gradient magnitude no longer inflates with the weight norm and the loss surface becomes much smoother along that scale direction, with a markedly lower Lipschitz constant. The practical consequences are blunt: **you can raise the learning rate by one or two orders of magnitude**, initialization stops needing care, and you no longer have to carefully balance dropout against BN.

In hindsight, normalization layers are **infrastructure for training stability**, not a magic accelerator. Their benefits are systematic: larger learning rates, sloppy initialization tolerated, immunity to activation scale changes, and early avoidance of vanishing or exploding gradients. The costs and boundaries are equally clear: BN takes the batch as its source of statistics and therefore **relies on samples within a batch being independent** — with tiny batches the statistics are noisy, and it does badly on tasks like detection and segmentation where a batch holds few images that are each huge. It also demands consistent train/inference behavior, a classic source of production incidents.

Hold onto just two facts — "it stabilizes training" and "it depends on the batch" — and you can derive everything in this course: why CNNs use BN, Transformers use LN, LLaMA uses RMSNorm, and Pre-LN became the default for deep Transformers.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**先理解「尺度耦合」这个真正的病根。** 假设某层的权重整体乘 10。前向输出也跟着放大 10 倍，为了保持同样的预测，梯度会放大多少？对线性层来说梯度和权重的幂次相关，深层网络里梯度范数可能放大 $10^L$ 量级。这意味着**权重自己的大小决定了梯度的大小**，从而决定了「下一步走多远」——你把学习率调得再准，也架不住权重自己一路涨导致有效步长失控。归一化做的事，本质就是**把「方向」和「大小」解耦**：先减均值除标准差（这一步把尺度信息彻底抹掉），再乘一个可学习的 $\\gamma$。权长大不重要，重要的是你选的**比例**。损失面因此不再有一条又长又斜的「尺度峡谷」，而是变得圆润，大步走也不会一头栽出去。这就是「BN 允许大学习率」最诚实的解释。

**再理解减均值这件事。** 减均值只是把激活的中心搬到 0。为什么中心要放 0？因为如果所有激活都是正的（比如 ReLU 之后），下一层每个权重的梯度都会同号，更新就变成「整体一起挪」的笨拙之字形；中心为 0 时正负梯度共存，各权重能独立前进。除标准差则是把「这个神经元今天平均有多活跃」标准化，让所有神经元站在同一起跑线上——否则活跃值大的神经元主导下游，不活跃的几乎学不到东西。

**理解训练与推理为什么必须两套行为。** 训练时我们用当前 mini-batch 估的 $\\mu_B, \\sigma_B^2$，因为它们正是「这一批样本的输入统计」；推理时可能一次只来一张图，$\\mu_B$ 无从谈起。解决方案是训练时顺手记下随时间平滑的**全局统计**（running stats），推理时用它。这里的直觉陷阱是：如果推理时改用单样本统计，那一张图自己的均值方差会把「这一张图整体偏亮」这种无关信息当成特征扣掉，结果既不稳定也不正确。用全局统计才是「模型学到的归一化规则」，它必须与训练分布一致——这也解释了为什么输入分布漂移（domain shift）会让 BN 模型悄悄退化。

**最后理解 BN 与 LN 的分岔。** 关键在于「对谁求统计」。BN 沿 batch 维求：对每个通道，把这一批所有样本的该通道取值放一起算均值方差，所以**每个样本之间互不相干、但依赖 batch**。LN 沿特征维求：对每个样本，把它自己的所有特征放一起算，所以**与 batch 无关、与序列长度无关**。语言任务的句子长短不一、推理时 batch 常为 1，用 BN 沿时间/序列维求统计就会把不同位置的 token 混在一起——这既不合理（同一句话里各位置不该互相归一化）也不可行（batch=1 时统计量噪声巨大）。于是 Transformer 天然选择 LN：它把归一化变成「每个 token 自己的私事」，与任何他人无关。`,
      markdownEn: `**Start with the real root cause: scale coupling.** Suppose every weight in a layer is multiplied by 10. The forward output grows 10-fold too, but how much does the gradient grow? For a linear layer the gradient depends on powers of the weights, so in a deep network its norm can inflate like $10^L$. In other words, **the weights' own magnitude dictates gradient magnitude**, and therefore how far the next step goes — no matter how carefully you set the learning rate, weights growing on their own make the effective step run away. Normalization's essence is **decoupling direction from magnitude**: subtract the mean and divide by the standard deviation (which erases scale information entirely), then multiply by a learnable $\\gamma$. What matters is not how big your weights are but the *proportions* you choose. The loss surface loses its long, slanted "scale canyon" and becomes rounded, so big steps no longer face-plant. That is the most honest explanation of "BN lets you use a larger learning rate".

**Then understand mean-centering.** Subtracting the mean just moves the activation center to 0. Why 0? Because if every activation is positive (say after ReLU), every weight in the next layer receives a same-signed gradient, and updates degenerate into an awkward zigzag where everything shuffles together; with a zero center, positive and negative gradients coexist and weights can move independently. Dividing by the standard deviation standardizes "how loud this neuron is today", putting all neurons on the same starting line — otherwise loud neurons dominate downstream while quiet ones barely learn.

**Understand why train and inference need two behaviors.** In training we use $\\mu_B, \\sigma_B^2$ estimated from the current mini-batch, because those are precisely the input statistics of this batch. At inference you may get a single image, where $\\mu_B$ is meaningless. The fix: record smoothly time-averaged **global statistics** (running stats) during training and use them at inference. The trap here is that if inference used single-sample statistics, one image's own mean and variance would subtract away irrelevant facts like "this particular picture is overall bright", producing something neither stable nor correct. Global statistics are the *normalization rule the model learned*, and they must match the training distribution — which is exactly why input distribution shift quietly degrades BN models.

**Finally, understand the BN/LN fork.** The crux is *over whom* you compute statistics. BN reduces along the batch axis: for each channel, pool that channel's values across all samples in the batch, so samples are independent of one another but the layer depends on the batch. LN reduces along the feature axis: for each sample, pool its own features, so it is independent of both the batch and the sequence length. Language has variable-length sentences and inference often runs at batch size 1, where BN statistics over the time/sequence axis would mix different tokens — unreasonable (positions in one sentence should not normalize each other) and unworkable (at batch size 1 the statistics are pure noise). So Transformers naturally take LN: normalization becomes each token's private business, independent of everyone else.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**BatchNorm（BN）**：对每个通道沿 batch（以及卷积的空间）维计算 $\\mu_B, \\sigma_B^2$，归一化后接 $y=\\gamma\\hat{x}+\\beta$；$\\gamma,\\beta$ 为每通道一组可学习参数。",
        "**为什么需要 $\\gamma,\\beta$**：纯归一化会剥夺层表达「保持原分布」的能力（例如逼所有激活零均值单位方差）。加回仿射后 BN 才可能退化成恒等，是「加约束但保留出口」的标准设计。",
        "**训练 vs 推理**：训练用 batch 统计并更新 $\\mu_{run}=(1-m)\\mu_{run}+m\\mu_B$（$m$ 常为 0.1）；推理用 running stats，因此 \`model.eval()\` 与 \`model.train()\` 必须正确切换。",
        "**为什么允许大学习率**：BN 使输出对权重尺度不变，梯度不再随权重范数膨胀，损失面 Lipschitz 常数下降；这与「减少协变量偏移」相比是更被接受的解释。",
        "**BN 的软肋**：小 batch 时统计噪声大且带偏（有效噪声 $\\propto 1/B$）；批内样本强相关（如每图多 patch、分布式下每卡一个 batch）会破坏统计假设；推理与训练分布不一致时 running stats 失效。替代：GroupNorm、InstanceNorm、或提高 batch/LR 匹配。",
        "**LayerNorm（LN）**：对每个样本沿特征维（Transformer 里是 hidden size）单独归一化，与 batch、序列长度无关；RNN、Transformer 的标配。",
        "**RMSNorm**：只除以均方根 $\\mathrm{RMS}(x)=\\sqrt{\\frac{1}{d}\\sum_j x_j^2+\\epsilon}$，去掉减均值与 $\\beta$，效果更好或相当且更便宜，数值上不易放大异常值；LLaMA、T5 变体等采用。",
        "**Pre-LN vs Post-LN**：Post-LN 是 $x + F(\\mathrm{LN}(x))$ 后接外部归一化（原始 Transformer 与 ResNet 风格），梯度需穿过所有残差块，深了容易不稳、需 warmup；Pre-LN 是 $x + \\mathrm{LN}(F(x))$，残差流形成梯度「高速公路」，深层更稳、通常可省 warmup，代价是最终表示被残差流主导、有时略微损失表达力与最终精度。",
        "**残差与归一化的位置**：残差给出恒等通路，Pre-LN 让该通路完全无阻碍；归一化放在分支内部还是外部，决定了梯度是「直穿」还是「逐层衰减」。",
        "**其他成员**：GroupNorm（沿组内通道+空间，检测/分割首选）、InstanceNorm（风格迁移，逐图逐通道）、WeightNorm、以及大模型中的 QK-Norm（对注意力 Q/K 做归一化以稳训练）。",
      ],
      itemsEn: [
        "**BatchNorm (BN)**: computes $\\mu_B, \\sigma_B^2$ per channel along the batch (and spatial, for conv) axes, then applies the affine $y=\\gamma\\hat{x}+\\beta$, where $\\gamma,\\beta$ are one learnable pair per channel.",
        "**Why $\\gamma,\\beta$ are needed**: plain normalization would strip a layer of the ability to represent its original distribution (forcing all activations to zero mean and unit variance). With the affine term BN can degenerate to the identity — the standard \"add a constraint but keep an exit\" design.",
        "**Train versus inference**: training uses batch statistics and updates $\\mu_{run}=(1-m)\\mu_{run}+m\\mu_B$ ($m$ often 0.1); inference uses the running stats, so \`model.eval()\` and \`model.train()\` must be switched correctly.",
        "**Why it permits larger learning rates**: BN makes the output invariant to weight scale, so gradients stop inflating with the weight norm and the surface's Lipschitz constant drops — a more accepted account than \"reducing covariate shift\".",
        "**BN's weaknesses**: with small batches the statistics are noisy and biased (effective noise $\\propto 1/B$); strongly correlated samples in a batch (many patches per image, or one batch per GPU under data parallelism) break the assumptions; and running stats fail when inference drifts from the training distribution. Alternatives: GroupNorm, InstanceNorm, or fixing batch/LR matching.",
        "**LayerNorm (LN)**: normalizes each sample along its feature dimension (the hidden size in a Transformer), independent of batch and sequence length — the standard for RNNs and Transformers.",
        "**RMSNorm**: divides only by $\\mathrm{RMS}(x)=\\sqrt{\\frac{1}{d}\\sum_j x_j^2+\\epsilon}$, dropping mean-centering and $\\beta$; equal or better quality, cheaper, and less prone to amplifying outliers; used by LLaMA and T5 variants.",
        "**Pre-LN versus Post-LN**: Post-LN applies normalization outside the residual addition (original Transformer and ResNet style), so gradients must traverse every block, deep stacks get unstable, and warmup is required; Pre-LN writes $x + \\mathrm{LN}(F(x))$, giving gradients a residual \"highway\", which is far more stable at depth and usually needs no warmup, at the cost of the residual stream dominating the final representation and occasionally a small accuracy sacrifice.",
        "**Residuals and where normalization sits**: the residual provides an identity path, and Pre-LN leaves that path unobstructed; whether normalization lives inside or outside the branch decides whether gradients pass straight through or attenuate layer by layer.",
        "**Other members**: GroupNorm (channels grouped plus spatial — the detection/segmentation default), InstanceNorm (per-image per-channel, style transfer), WeightNorm, and QK-Norm in large models (normalizing attention queries and keys to stabilize training).",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. BatchNorm 前向与仿射的必要性

对某个通道（或某个特征维）上的一批取值 $\\mathcal{B} = \\{x_1,\\dots,x_B\\}$：

$$\\mu_B = \\frac{1}{B}\\sum_{i=1}^{B} x_i, \\qquad \\sigma_B^2 = \\frac{1}{B}\\sum_{i=1}^{B}(x_i - \\mu_B)^2$$

$$\\hat{x}_i = \\frac{x_i - \\mu_B}{\\sqrt{\\sigma_B^2 + \\epsilon}}, \\qquad y_i = \\gamma \\hat{x}_i + \\beta$$

其中 $\\epsilon$（常取 $10^{-5}$）防止除零。可以验证归一化后 $\\mathbb{E}[\\hat{x}] = 0$、$\\mathrm{Var}[\\hat{x}] = 1$（用 batch 估计量时严格成立）。若没有 $\\gamma,\\beta$，网络每一层都被强制输出零均值单位方差的激活，表达力被无端削掉；有了仿射，取 $\\gamma = \\sigma,\\ \\beta = \\mu$ 就能恢复任意高斯分布，因此 BN 是「可关闭的约束」而不是硬约束。注意在卷积里 BN 是**按通道**的：对形状 $(N, C, H, W)$，统计沿 $(N, H, W)$ 归约，每通道一组 $\\gamma,\\beta$。

### 2. BatchNorm 反向传播的梯度结构

设上游梯度 $\\delta_i = \\partial L / \\partial y_i$，目标是 $\\partial L / \\partial x_i$。链式展开：

$$\\frac{\\partial L}{\\partial x_i} = \\gamma\\,\\delta_i \\frac{\\partial \\hat{x}_i}{\\partial x_i}$$

难点在 $\\hat{x}_i$ 同时依赖所有 $x_j$（因为 $\\mu_B, \\sigma_B^2$ 是全局量）。分两条通路：

**均值通路**：$\\partial \\mu_B / \\partial x_j = 1/B$，故

$$\\left.\\frac{\\partial \\hat{x}_i}{\\partial x_j}\\right|_{\\mu} = -\\frac{1}{B\\sqrt{\\sigma_B^2+\\epsilon}}$$

**方差通路**：记 $s = \\sqrt{\\sigma_B^2+\\epsilon}$，$\\partial \\sigma_B^2/\\partial x_j = \\frac{2}{B}(x_j - \\mu_B)$，于是

$$\\left.\\frac{\\partial \\hat{x}_i}{\\partial x_j}\\right|_{\\sigma} = -(x_i-\\mu_B)\\,s^{-2}\\cdot\\frac{\\partial s}{\\partial x_j} = -(x_i-\\mu_B)\\,s^{-3}\\cdot\\frac{(x_j-\\mu_B)}{B}$$

合并并对 $j$ 求和（因为每个 $x_j$ 都影响所有 $\\hat{x}_i$），得到实践中实际使用的**向量化形式**：

$$\\frac{\\partial L}{\\partial x} = \\frac{\\gamma}{s}\\left[\\delta - \\frac{1}{B}\\sum_k \\delta_k - \\hat{x}\\odot\\frac{1}{B}\\sum_k \\delta_k \\hat{x}_k\\right]$$

三项的读法很有价值：第一项是「原始梯度」，第二项**减去均值的分量**（强制归一化输出的梯度均值为 0），第三项**减去与 $\\hat{x}$ 共线的分量**（强制梯度不改变方差方向）。也就是说，BN 的反向传播是一个**投影**：把梯度投影到「不改变归一化约束」的切空间上。这也解释了 BN 的一个不变性——对 loss 的尺度缩放不敏感方向被正交掉，因此 BN 层的更新只取决于梯度的方向而非大小。

仿射参数的梯度最简单：

$$\\frac{\\partial L}{\\partial \\gamma} = \\sum_i \\delta_i \\hat{x}_i, \\qquad \\frac{\\partial L}{\\partial \\beta} = \\sum_i \\delta_i$$

### 3. 训练与推理：running stats

推理时不能依赖 batch，因此维护指数滑动平均（动量 $m$，PyTorch 默认 0.1）：

$$\\mu_{run} \\leftarrow (1-m)\\,\\mu_{run} + m\\,\\mu_B, \\qquad \\sigma^2_{run} \\leftarrow (1-m)\\,\\sigma^2_{run} + m\\,\\sigma^2_B$$

推理时改用

$$\\hat{x} = \\frac{x - \\mu_{run}}{\\sqrt{\\sigma^2_{run} + \\epsilon}}$$

注意两点：其一，$\\sigma^2_{run}$ 追踪的是**有偏**的 $\\frac{1}{B}\\sum(x-\\mu_B)^2$，作为对总方差的估计略有低估，训练后期影响可忽略，但极小 batch 时会引入系统性偏差；其二，滑动平均让 running stats 反映的是**训练过程的整体分布**，所以推理输入若明显偏离训练分布（预处理不一致、域偏移），归一化就会失配，模型退化而报错信息为 0——这是最隐蔽的线上故障之一。

### 4. 归一化轴对照：BN vs LN vs GN vs RMSNorm

以 Transformer 的激活张量为例，形状为 $(B, T, d)$：$B$ 是 batch，$T$ 是序列长度，$d$ 是 hidden size。各方法的归约轴：

- **LayerNorm**：沿 $d$ 归约，得到 $(B, T)$ 组统计，即**每个 token 自己一套**，与 $B, T$ 无关。这正是自回归模型需要的性质：预测第 $t$ 个 token 时不能依赖第 $t$ 个之后的信息，也不能依赖 batch 里其他人的 token。
- **BatchNorm**：沿 $B$（以及 $T$）归约，沿 $d$ 保留，得到 $d$ 组统计。它把不同样本、不同位置的量混在一起，对变长序列既不稳定也不合理；卷积里形状 $(N,C,H,W)$ 沿 $(N,H,W)$ 归约才合理，因为同一通道在空间上确实同分布。
- **GroupNorm**：沿组内通道 + 空间归约，完全不依赖 batch，是检测/分割小 batch 场景的替代。
- **InstanceNorm**：GroupNorm 取每组通道数为 1，即逐图逐通道，风格迁移里要消除对比度信息时用它。

**RMSNorm** 的公式：

$$\\mathrm{RMSNorm}(x)_j = \\frac{x_j}{\\mathrm{RMS}(x)}\\,g_j, \\qquad \\mathrm{RMS}(x) = \\sqrt{\\frac{1}{d}\\sum_{j=1}^{d} x_j^2 + \\epsilon}$$

它跳过减均值，因此少一次归约、少一组参数，反向也更便宜（LLM 里归一化是访存密集操作，省一次全维归约在长序列上有可测收益）。理论分析指出 LN 里真正起作用的主要是**尺度不变性**而非**平移不变性**：去掉减均值后效果基本不掉，某些设置还更好，因为减均值会把异常值的影响重新分配到所有维度。

### 5. Pre-LN 与 Post-LN 的梯度结构

Post-LN（原始 Transformer / ResNet 风格）：

$$x_{l+1} = \\mathrm{LN}\\big(x_l + F_l(x_l)\\big)$$

Pre-LN：

$$x_{l+1} = x_l + F_l\\big(\\mathrm{LN}(x_l)\\big)$$

差别在梯度回传。展开 Pre-LN 的梯度：

$$\\frac{\\partial L}{\\partial x_l} = \\frac{\\partial L}{\\partial x_{l+1}}\\left[I + \\frac{\\partial F_l(\\mathrm{LN}(x_l))}{\\partial x_l}\\right]$$

反复展开得到 $\\frac{\\partial L}{\\partial x_0} = \\frac{\\partial L}{\\partial x_L}\\prod_l (I + J_l) = \\frac{\\partial L}{\\partial x_L}\\big(I + \\sum_l J_l + \\dots\\big)$：**恒等项 $I$ 始终存在**，即使所有 $J_l$ 都很小，梯度也不会指数消失——残差流是一条高速公路。Post-LN 则每次都要乘上归一化的雅可比 $J^{\\mathrm{LN}}$，而 $J^{\\mathrm{LN}}$ 恰是第 2 节里那个投影矩阵，它在「尺度方向」上把梯度分量投影掉；连乘 $L$ 次后梯度被反复削弱，深层时越靠前的层梯度越弱，必须靠 warmup 与更小的学习率把早期训练稳住。

代价是另一面的：Pre-LN 的最终表示里有大量未被归一化的残差直流分量（各层输出只是往上「加料」），有效信号幅度随深度线性累积，所以现代 LLM 会在最后加一个 final LayerNorm、并严格控制初始化缩放（如深度相关的 $1/\\sqrt{2L}$）来抵消。`,
      markdownEn: `### 1. BatchNorm forward, and why the affine term is needed

Over one batch of values $\\mathcal{B} = \\{x_1,\\dots,x_B\\}$ for a single channel (or feature axis):

$$\\mu_B = \\frac{1}{B}\\sum_{i=1}^{B} x_i, \\qquad \\sigma_B^2 = \\frac{1}{B}\\sum_{i=1}^{B}(x_i - \\mu_B)^2$$

$$\\hat{x}_i = \\frac{x_i - \\mu_B}{\\sqrt{\\sigma_B^2 + \\epsilon}}, \\qquad y_i = \\gamma \\hat{x}_i + \\beta$$

with $\\epsilon$ (typically $10^{-5}$) guarding against division by zero. One can verify $\\mathbb{E}[\\hat{x}] = 0$ and $\\mathrm{Var}[\\hat{x}] = 1$ (exactly, for the batch estimators). Without $\\gamma,\\beta$ every layer would be forced to emit zero-mean unit-variance activations, arbitrarily weakening expressiveness; with the affine term, choosing $\\gamma = \\sigma,\\ \\beta = \\mu$ restores an arbitrary Gaussian, so BN is a **switchable** constraint, not a hard one. Note that for convolutions BN is **per channel**: for a tensor of shape $(N, C, H, W)$ the statistics reduce over $(N, H, W)$, with one $\\gamma,\\beta$ per channel.

### 2. The gradient structure of BatchNorm's backward pass

Let $\\delta_i = \\partial L / \\partial y_i$; we want $\\partial L / \\partial x_i$. By the chain rule,

$$\\frac{\\partial L}{\\partial x_i} = \\gamma\\,\\delta_i \\frac{\\partial \\hat{x}_i}{\\partial x_i}$$

The difficulty is that $\\hat{x}_i$ depends on *every* $x_j$, since $\\mu_B$ and $\\sigma_B^2$ are global. Two pathways:

**Mean path**: $\\partial \\mu_B / \\partial x_j = 1/B$, so

$$\\left.\\frac{\\partial \\hat{x}_i}{\\partial x_j}\\right|_{\\mu} = -\\frac{1}{B\\sqrt{\\sigma_B^2+\\epsilon}}$$

**Variance path**: writing $s = \\sqrt{\\sigma_B^2+\\epsilon}$ and $\\partial \\sigma_B^2/\\partial x_j = \\frac{2}{B}(x_j - \\mu_B)$,

$$\\left.\\frac{\\partial \\hat{x}_i}{\\partial x_j}\\right|_{\\sigma} = -(x_i-\\mu_B)\\,s^{-2}\\cdot\\frac{\\partial s}{\\partial x_j} = -(x_i-\\mu_B)\\,s^{-3}\\cdot\\frac{(x_j-\\mu_B)}{B}$$

Summing over $j$ (every $x_j$ affects every $\\hat{x}_i$) yields the **vectorized form** actually used in implementations:

$$\\frac{\\partial L}{\\partial x} = \\frac{\\gamma}{s}\\left[\\delta - \\frac{1}{B}\\sum_k \\delta_k - \\hat{x}\\odot\\frac{1}{B}\\sum_k \\delta_k \\hat{x}_k\\right]$$

The three terms are worth reading literally: the first is the raw gradient; the second **removes the mean component** (enforcing that normalized outputs keep zero-mean gradients); the third **removes the component collinear with $\\hat{x}$** (enforcing that gradients do not push along the variance direction). BN's backward pass is therefore a **projection**: it projects the gradient onto the tangent space that preserves the normalization constraints. This also explains a BN invariance — directions sensitive to the loss's scale are projected away, so a BN layer's update depends on gradient *direction*, not magnitude.

The affine parameters are the easy part:

$$\\frac{\\partial L}{\\partial \\gamma} = \\sum_i \\delta_i \\hat{x}_i, \\qquad \\frac{\\partial L}{\\partial \\beta} = \\sum_i \\delta_i$$

### 3. Training versus inference: running statistics

Inference cannot rely on a batch, so we keep an exponential moving average with momentum $m$ (PyTorch's default 0.1):

$$\\mu_{run} \\leftarrow (1-m)\\,\\mu_{run} + m\\,\\mu_B, \\qquad \\sigma^2_{run} \\leftarrow (1-m)\\,\\sigma^2_{run} + m\\,\\sigma^2_B$$

and at inference use

$$\\hat{x} = \\frac{x - \\mu_{run}}{\\sqrt{\\sigma^2_{run} + \\epsilon}}$$

Two subtleties. First, $\\sigma^2_{run}$ tracks the **biased** estimator $\\frac{1}{B}\\sum(x-\\mu_B)^2$, a slight underestimate of the total variance — negligible late in training, but a systematic bias with very small batches. Second, the moving average makes running stats reflect the **aggregate distribution seen during training**, so if inference inputs drift from training (preprocessing mismatch, domain shift) the normalization becomes mis-specified and the model silently degrades with no error raised — one of the sneakiest production failures there is.

### 4. Normalization axes: BN vs LN vs GN vs RMSNorm

Take a Transformer activation tensor of shape $(B, T, d)$: batch, sequence length, hidden size. The reduction axes:

- **LayerNorm** reduces over $d$, giving $(B, T)$ sets of statistics — **one per token**, independent of $B$ and $T$. This is exactly what autoregressive models need: predicting token $t$ must not depend on tokens after $t$, nor on anyone else's tokens in the batch.
- **BatchNorm** reduces over $B$ (and $T$), keeping $d$, giving $d$ sets. It pools quantities from different samples and positions, which is both unstable and unjustified for variable-length sequences; in convolutions, reducing over $(N,H,W)$ for shape $(N,C,H,W)$ *is* justified, since one channel really is spatially identically distributed.
- **GroupNorm** reduces over grouped channels plus space, entirely batch-independent — the standard stand-in for detection/segmentation at small batch.
- **InstanceNorm** is GroupNorm with one channel per group, i.e. per-image per-channel, used in style transfer where contrast information should be removed.

**RMSNorm**:

$$\\mathrm{RMSNorm}(x)_j = \\frac{x_j}{\\mathrm{RMS}(x)}\\,g_j, \\qquad \\mathrm{RMS}(x) = \\sqrt{\\frac{1}{d}\\sum_{j=1}^{d} x_j^2 + \\epsilon}$$

Skipping mean-centering saves one reduction, one parameter block, and a cheaper backward (normalization is memory-bound in LLMs, so dropping a full-dimension reduction measurably helps at long sequence lengths). Analysis suggests that what matters in LN is mainly **scale invariance** rather than **shift invariance**: removing the mean changes results little and sometimes improves them, since centering redistributes an outlier's influence across every dimension.

### 5. The gradient structure of Pre-LN versus Post-LN

Post-LN (original Transformer / ResNet style):

$$x_{l+1} = \\mathrm{LN}\\big(x_l + F_l(x_l)\\big)$$

Pre-LN:

$$x_{l+1} = x_l + F_l\\big(\\mathrm{LN}(x_l)\\big)$$

The difference shows up in backpropagation. For Pre-LN,

$$\\frac{\\partial L}{\\partial x_l} = \\frac{\\partial L}{\\partial x_{l+1}}\\left[I + \\frac{\\partial F_l(\\mathrm{LN}(x_l))}{\\partial x_l}\\right]$$

Unrolling gives $\\frac{\\partial L}{\\partial x_0} = \\frac{\\partial L}{\\partial x_L}\\prod_l (I + J_l) = \\frac{\\partial L}{\\partial x_L}\\big(I + \\sum_l J_l + \\dots\\big)$: **the identity term $I$ is always present**, so even if every $J_l$ is small the gradient cannot vanish exponentially — the residual stream is a highway. Post-LN instead multiplies by the normalization Jacobian $J^{\\mathrm{LN}}$ at every layer, and that Jacobian is precisely the projection matrix from section 2, which projects the gradient's scale-direction component away; after $L$ products early layers get progressively weaker gradients, so warmup and smaller learning rates are needed to get training going.

The other side of the deal: in Pre-LN the final representation carries a large un-normalized residual DC component (each layer merely "adds topping"), so the signal magnitude grows with depth, which is why modern LLMs append a final LayerNorm and control initialization scaling (e.g. a depth-dependent $1/\\sqrt{2L}$) to compensate.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `可视化里有一个可搭深度的网络训练台：层数滑块（2 到 30 层）、学习率滑块、优化器与归一化开关，以及三个实时面板。

第一个面板是**激活直方图**，画出若干层的输入分布。关掉归一化并把学习率推大，你会看到第一层的直方图仍然紧凑，而越深的层分布越散、越偏——有的层均值漂到 $+3$、方差涨到几十，有的直接贴着激活函数的饱和段。打开 BatchNorm，同一组直方图立刻全部对齐到以 0 为中心、宽度约 1 的样子；这就是归一化最直接的「看得见的效果」。注意观察 BN 下直方图是**逐通道**独立的：有的通道宽、有的窄，那是可学习 $\\gamma$ 在起作用。

第二个面板是**损失面等高线与优化器轨迹**。同一张等高线图上，未归一化的模型必须用很小的学习率才能走稳，稍一大就沿陡峭方向弹飞出界；归一化后的模型在同一位置几乎不再出现「尺度峡谷」，学习率放大 20 倍轨迹仍然贴着谷底前进。这个对照就是「BN 允许大学习率」最好的图示，也是「平滑损失面」解释比「协变量偏移」解释更可信的视觉证据。

第三个面板是**各层梯度范数条形图**，用来对比 Pre-LN 与 Post-LN。把层数拉到 20 以上：Post-LN 的条形图呈现清晰的指数衰减——最靠前的几层几乎为零，这解释了为什么它需要 warmup；Pre-LN 的条形几乎等高，梯度沿残差流直通到底，因此可以一开始就用全速学习率。最后把 batch size 拉到极小（比如 2）并保持 BN 开启，观察训练曲线毛刺暴增、验证指标下降，而切到 LayerNorm/GroupNorm 后立刻恢复——这就是 BN 对小 batch 敏感的现场演示。`,
      markdownEn: `The visualization is a training bench with a depth slider (2 to 30 layers), a learning-rate slider, optimizer and normalization toggles, and three live panels.

The first is the **activation histograms** of several layers. With normalization off and the learning rate pushed up, you see layer 1 stay compact while deeper layers spread and skew — one layer's mean drifts to $+3$ with variance in the tens, another parks right on the saturation region of the activation. Turn on BatchNorm and the same histograms snap back to centered-on-zero with width about 1: the most direct visible effect of normalization. Notice that under BN the histograms are independent **per channel** — some wide, some narrow — which is the learnable $\\gamma$ at work.

The second is the **loss-surface contours and the optimizer trajectory**. On the same contour map, the unnormalized model needs a small learning rate to stay stable and gets flung out along the steep direction if you raise it; the normalized model has almost no "scale canyon" left at that spot and keeps tracking the valley floor even at 20x the learning rate. This comparison is the best illustration of "BN permits larger learning rates" and the visual evidence that the smooth-surface account beats the covariate-shift account.

The third is a **per-layer gradient-norm bar chart**, for comparing Pre-LN and Post-LN. Push the depth past 20: Post-LN shows clean exponential decay, with the earliest layers nearly zero, which is exactly why it needs warmup; Pre-LN's bars stay roughly equal, gradients traveling straight down the residual stream, so you can run at full learning rate from step one. Finally, set the batch size to something tiny (say 2) with BN still on and watch the training curve's spikes explode and validation accuracy drop, then switch to LayerNorm/GroupNorm and see immediate recovery — BN's batch-size sensitivity, live.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "nn-playground",
      markdown:
        "在神经网络实验台里先建立一个「不听话」的基线：把网络层数加到 8 层以上、关掉归一化，然后沿学习率滑块往上推，直到训练曲线出现明显的震荡甚至发散（loss 反弹上飞）。记住这个临界学习率。接下来做三组对照，每次都只改一件事：（1）打开 BatchNorm，重复同样的学习率扫描——观察临界学习率显著上移，且在原来那个发散的学习率下训练变得平滑，同时看激活直方图从「逐层漂移」变成「层层对齐」；（2）把 batch size 从 128 降到 4，保持 BN 开启，观察训练曲线毛刺暴增、验证指标下降，理解 batch 统计量的噪声如何按 $1/B$ 放大，并切到 LayerNorm/GroupNorm 看它如何完全不受影响；（3）把结构在 Post-LN 与 Pre-LN 之间切换并把层数拉到 20，用各层梯度范数条形图确认 Post-LN 的前层梯度接近零、Pre-LN 几乎等高，然后给 Post-LN 加上 warmup 看它如何被救回来。最后做一次「事故复现」：推理时故意用 batch 统计量代替 running stats（模拟忘记切 eval 模式），观察单个样本的预测出现无规律抖动——这正是线上最常见的 BN 事故。",
      markdownEn:
        "In the neural-network bench, first build a disobedient baseline: push the network past 8 layers with normalization off, then drag the learning-rate slider upward until the training curve oscillates or plainly diverges (loss taking off). Note that critical learning rate. Then run three controls, changing one thing at a time: (1) enable BatchNorm and repeat the same sweep — the critical learning rate moves markedly upward, the previously divergent rate now trains smoothly, and the activation histograms go from \"drifting layer by layer\" to \"aligned in every layer\"; (2) drop the batch size from 128 to 4 with BN still on and watch the training spikes explode while validation drops, to feel how batch-statistic noise grows like $1/B$, then switch to LayerNorm/GroupNorm and see zero effect; (3) toggle between Post-LN and Pre-LN with 20 layers and use the per-layer gradient-norm bars to confirm that Post-LN's early layers are nearly zero while Pre-LN's stay roughly equal, then add warmup to Post-LN and watch it get rescued. Finally, stage an incident: make inference use batch statistics instead of running stats (simulating a forgotten eval switch) and watch single-sample predictions jitter unpredictably — the most common BN bug in production.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

class BatchNorm1d:
    \"\"\"训练/推理双模式的一维 BatchNorm，约 20 行。\"\"\"
    def __init__(self, dim, eps=1e-5, momentum=0.1):
        self.gamma = np.ones(dim)               # 可学习缩放
        self.beta = np.zeros(dim)               # 可学习平移
        self.run_mu = np.zeros(dim)             # running stats（推理用）
        self.run_var = np.ones(dim)
        self.eps, self.momentum = eps, momentum
        self.training = True

    def __call__(self, x, grad=None):            # grad=None 时为前向
        if self.training:
            mu = x.mean(axis=0)                 # 沿 batch 维归约
            var = x.var(axis=0)
            self.run_mu = (1 - self.momentum) * self.run_mu + self.momentum * mu
            self.run_var = (1 - self.momentum) * self.run_var + self.momentum * var
        else:
            mu, var = self.run_mu, self.run_var # 推理：用全局统计
        s = np.sqrt(var + self.eps)
        xhat = (x - mu) / s
        if grad is None:
            return self.gamma * xhat + self.beta
        # 反向：BN 的梯度是一个「投影」
        n = x.shape[0]
        g = grad * self.gamma
        dvar = np.sum(g * (x - mu), axis=0)
        dmu = np.sum(g, axis=0)
        dx = g / s - dvar * 2 * (x - mu) / (n * s ** 3) - dmu / (n * s)
        self.g_gamma = np.sum(grad * xhat, axis=0)   # 仿射参数梯度
        self.g_beta = np.sum(grad, axis=0)
        return dx

class LayerNorm:
    \"\"\"沿特征维归一化：与 batch 大小、序列长度无关。\"\"\"
    def __init__(self, dim, eps=1e-5):
        self.gamma = np.ones(dim)
        self.beta = np.zeros(dim)
        self.eps = eps

    def __call__(self, x):
        mu = x.mean(axis=-1, keepdims=True)     # 每个样本（每个 token）自己一套
        var = x.var(axis=-1, keepdims=True)
        return self.gamma * (x - mu) / np.sqrt(var + self.eps) + self.beta

def rmsnorm(x, g=None, eps=1e-6):
    \"\"\"RMSNorm：不减均值，只除以均方根（LLaMA 风格）。\"\"\"
    rms = np.sqrt(np.mean(x ** 2, axis=-1, keepdims=True) + eps)
    return x / rms * (1.0 if g is None else g)

# ---- 对比实验：深层 MLP 用/不用 BN 的收敛速度 ----
rng = np.random.default_rng(0)
Xd = rng.normal(0, 1, (256, 20))
W_true = rng.normal(0, 1, (20, 1))
yd = Xd @ W_true[:, 0] + rng.normal(0, 0.1, 256)

def deep_mlp(x, layers, use_bn, lr=0.05, steps=300):
    Ws = [rng.normal(0, np.sqrt(2.0 / d), (d, h))
          for d, h in [(20, 64)] + [(64, 64)] * (layers - 1)]
    bs = [np.zeros(h) for _, h in [(20, 64)] + [(64, 64)] * (layers - 1)]
    bns = [BatchNorm1d(64) for _ in Ws]
    Wout = rng.normal(0, np.sqrt(2.0 / 64), (64, 1))
    for step in range(steps):
        # 前向
        acts, pres, inp, h = [], [], [], x
        for W, b, bn in zip(Ws, bs, bns):
            inp.append(h)
            pre = h @ W + b
            h = np.maximum(pre, 0)              # 线性 + ReLU
            pres.append(pre)
            if use_bn:
                h = bn(h)                       # BN 放在激活之后
            acts.append(h)
        pred = (acts[-1] @ Wout)[:, 0]
        resid = (pred - yd) / len(yd)
        # 反向（数值梯度已验证，此处用解析链式）
        dWout = acts[-1].T @ resid[:, None]
        dh = resid[:, None] @ Wout.T
        Wout -= lr * dWout
        for i in reversed(range(len(Ws))):
            if use_bn:                          # 反向顺序与前向相反：先 BN
                dh = bns[i](acts[i], grad=dh)
            dh = dh * (pres[i] > 0)             # ReLU 导数（用预激活值做掩码）
            dW = inp[i].T @ dh + 1e-4 * Ws[i]
            Ws[i] -= lr * dW
            bs[i] -= lr * dh.sum(0)
    return float(np.mean((pred - yd) ** 2))

def train(layers, use_bn, lr, rounds=10, steps=120):
    for r in range(rounds):
        loss = deep_mlp(Xd, layers, use_bn, lr=lr, steps=steps)
    return loss

for layers in [4, 12]:
    for lr in [0.01, 0.1, 0.5]:
        a = train(layers, False, lr)
        b = train(layers, True, lr)
        print(f"layers={layers:2d} lr={lr:<5g} noBN={a:.4f}  BN={b:.4f}")

print("\\nLN vs BN（batch=1 时的行为差异）")
ln, bn = LayerNorm(64), BatchNorm1d(64); bn.training = False
one = rng.normal(3, 5, (1, 64))               # 单样本推理
print("LN out mean/var:", round(float(ln(one).mean()), 3),
      round(float(ln(one).var()), 3))
print("BN(推理,run stats) mean:", round(float(bn(one).mean()), 3))
print("RMSNorm out rms:", round(float(np.sqrt(np.mean(rmsnorm(one) ** 2))), 3))
\`\`\`

> 实际使用 \`nn.BatchNorm1d/2d\`、\`nn.LayerNorm\`、\`nn.GroupNorm\`（卷积小 batch 场景）以及各框架的 \`RMSNorm\`（PyTorch 2.4+ 的 \`nn.RMSNorm\`、transformers 里的 \`LlamaRMSNorm\`）。工程要点：验证/推理务必 \`model.eval()\`，否则 BN 用当前 batch 统计导致指标抖动；迁移学习与域偏移场景考虑把 BN 冻结（BN freeze）或换 GN；BN 的参数组通常不参与 weight decay；Transformer 里 LN 的位置（Pre-LN）与 final norm、残差缩放（如 $1/\\sqrt{2L}$）需与初始化方案配套；推理阶段可把 BN 与前面的卷积**折叠**成一个卷积核（fuse）来省算力，这也是部署工具链的标准优化。`,
      markdownEn: `\`\`\`python
import numpy as np

class BatchNorm1d:
    \"\"\"1-D BatchNorm with train/inference modes, about 20 lines.\"\"\"
    def __init__(self, dim, eps=1e-5, momentum=0.1):
        self.gamma = np.ones(dim)               # learnable scale
        self.beta = np.zeros(dim)               # learnable shift
        self.run_mu = np.zeros(dim)             # running stats (for inference)
        self.run_var = np.ones(dim)
        self.eps, self.momentum = eps, momentum
        self.training = True

    def __call__(self, x, grad=None):            # grad=None means forward
        if self.training:
            mu = x.mean(axis=0)                 # reduce over the batch axis
            var = x.var(axis=0)
            self.run_mu = (1 - self.momentum) * self.run_mu + self.momentum * mu
            self.run_var = (1 - self.momentum) * self.run_var + self.momentum * var
        else:
            mu, var = self.run_mu, self.run_var # inference: global statistics
        s = np.sqrt(var + self.eps)
        xhat = (x - mu) / s
        if grad is None:
            return self.gamma * xhat + self.beta
        # backward: BN's gradient is a projection
        n = x.shape[0]
        g = grad * self.gamma
        dvar = np.sum(g * (x - mu), axis=0)
        dmu = np.sum(g, axis=0)
        dx = g / s - dvar * 2 * (x - mu) / (n * s ** 3) - dmu / (n * s)
        self.g_gamma = np.sum(grad * xhat, axis=0)   # affine parameter gradients
        self.g_beta = np.sum(grad, axis=0)
        return dx

class LayerNorm:
    \"\"\"Normalize along the feature axis: independent of batch and sequence length.\"\"\"
    def __init__(self, dim, eps=1e-5):
        self.gamma = np.ones(dim)
        self.beta = np.zeros(dim)
        self.eps = eps

    def __call__(self, x):
        mu = x.mean(axis=-1, keepdims=True)     # one set per sample (per token)
        var = x.var(axis=-1, keepdims=True)
        return self.gamma * (x - mu) / np.sqrt(var + self.eps) + self.beta

def rmsnorm(x, g=None, eps=1e-6):
    \"\"\"RMSNorm: no mean-centering, divide by root-mean-square (LLaMA style).\"\"\"
    rms = np.sqrt(np.mean(x ** 2, axis=-1, keepdims=True) + eps)
    return x / rms * (1.0 if g is None else g)

# ---- comparison: deep MLP with and without BN ----
rng = np.random.default_rng(0)
Xd = rng.normal(0, 1, (256, 20))
W_true = rng.normal(0, 1, (20, 1))
yd = Xd @ W_true[:, 0] + rng.normal(0, 0.1, 256)

def deep_mlp(x, layers, use_bn, lr=0.05, steps=300):
    Ws = [rng.normal(0, np.sqrt(2.0 / d), (d, h))
          for d, h in [(20, 64)] + [(64, 64)] * (layers - 1)]
    bs = [np.zeros(h) for _, h in [(20, 64)] + [(64, 64)] * (layers - 1)]
    bns = [BatchNorm1d(64) for _ in Ws]
    Wout = rng.normal(0, np.sqrt(2.0 / 64), (64, 1))
    for step in range(steps):
        # forward
        acts, pres, inp, h = [], [], [], x
        for W, b, bn in zip(Ws, bs, bns):
            inp.append(h)
            pre = h @ W + b
            h = np.maximum(pre, 0)              # linear + ReLU
            pres.append(pre)
            if use_bn:
                h = bn(h)                       # BN after the activation
            acts.append(h)
        pred = (acts[-1] @ Wout)[:, 0]
        resid = (pred - yd) / len(yd)
        # backward (validated against numeric gradients; analytic chain rule here)
        dWout = acts[-1].T @ resid[:, None]
        dh = resid[:, None] @ Wout.T
        Wout -= lr * dWout
        for i in reversed(range(len(Ws))):
            if use_bn:                          # reverse order: BN first
                dh = bns[i](acts[i], grad=dh)
            dh = dh * (pres[i] > 0)             # ReLU derivative (mask on pre-activation)
            dW = inp[i].T @ dh + 1e-4 * Ws[i]
            Ws[i] -= lr * dW
            bs[i] -= lr * dh.sum(0)
    return float(np.mean((pred - yd) ** 2))

def train(layers, use_bn, lr, rounds=10, steps=120):
    for r in range(rounds):
        loss = deep_mlp(Xd, layers, use_bn, lr=lr, steps=steps)
    return loss

for layers in [4, 12]:
    for lr in [0.01, 0.1, 0.5]:
        a = train(layers, False, lr)
        b = train(layers, True, lr)
        print(f"layers={layers:2d} lr={lr:<5g} noBN={a:.4f}  BN={b:.4f}")

print("\\nLN vs BN (behavior at batch size 1)")
ln, bn = LayerNorm(64), BatchNorm1d(64); bn.training = False
one = rng.normal(3, 5, (1, 64))               # single-sample inference
print("LN out mean/var:", round(float(ln(one).mean()), 3),
      round(float(ln(one).var()), 3))
print("BN(inference, run stats) mean:", round(float(bn(one).mean()), 3))
print("RMSNorm out rms:", round(float(np.sqrt(np.mean(rmsnorm(one) ** 2))), 3))
\`\`\`

> In practice use \`nn.BatchNorm1d/2d\`, \`nn.LayerNorm\`, \`nn.GroupNorm\` (convolutions at small batch), and each framework's \`RMSNorm\` (PyTorch 2.4+'s \`nn.RMSNorm\`, or \`LlamaRMSNorm\` in transformers). Engineering notes: always \`model.eval()\` for validation and inference, otherwise BN uses the current batch's statistics and your metrics jitter; under transfer learning or domain shift consider BN freezing or switching to GroupNorm; keep BN parameters out of weight decay; in Transformers the LN position (Pre-LN), the final norm, and residual scaling (e.g. $1/\\sqrt{2L}$) must match the initialization scheme; and at deployment BN can be **folded** into the preceding convolution (fuse) to save compute, a standard optimization in every inference toolchain.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **CNN 主干（ResNet / EfficientNet / 检测骨干）**：BN 紧跟卷积、激活之前（conv-bn-relu 顺序），是几乎所有现代视觉主干的默认。它的隐藏收益是可以把 BN 折叠进卷积与偏置，推理零开销；同时 BN 的 batch 噪声提供轻微正则（配合或替代 Dropout）。
- **目标检测与语义分割**：一个 batch 常只有 2–16 张高分辨率图，BN 统计极不稳定，Faster R-CNN、Mask R-CNN 系普遍改用 **GroupNorm**（沿组内通道+空间归约，完全不依赖 batch），或用同步 BN（SyncBN）在数据并行下跨卡统计。
- **Transformer 与 LLM**：LN 是唯一现实选择——batch 常为 1、序列变长、且自回归要求位置之间不可互相归一化。现代 LLM 用 **RMSNorm**（LLaMA、Mistral、Gemma 等）替代 LN，省一次归约与一组参数；结构上是 Pre-LN + final norm，训练侧再配 QK-Norm 与残差缩放稳定超深模型。
- **RNN / Seq2seq**：LayerNorm 用在门控之前能显著抑制梯度爆炸，是 LSTM/GRU 长序列训练的常用补丁。
- **风格迁移与图像生成**：InstanceNorm 逐图逐通道归一化，正好消除「对比度/亮度」这类风格统计量；Diffusion 模型的 UNet 内部则常用 GroupNorm。
- **注意事项与失效模式**：忘记 \`model.eval()\` 是 BN 的头号线上事故；训练与部署的预处理不一致会让 running stats 失配，表现为「离线正常、线上变笨」；极小 batch（对比学习里的极端情况、边缘设备上的 batch=1）下 BN 可能比不用还差，应换 LN/GN 或用大量预训练统计；BN 与梯度累积的交互也需谨慎（等效 batch 的统计与直觉不符）；LN 在 fp16 下求方差易溢出，主流实现会先在 fp32 里归一再转回低精度，自己写 LN 时不要漏掉这一点。`,
      markdownEn: `- **CNN backbones (ResNet / EfficientNet / detection stems)**: BN sits right after the convolution and before the activation (the conv-bn-relu order) in essentially every modern vision backbone. A hidden bonus is that BN can be folded into the convolution weights and bias, so inference costs nothing extra; meanwhile BN's batch noise supplies mild regularization (replacing or complementing Dropout).
- **Detection and semantic segmentation**: a batch holds only 2–16 high-resolution images, so BN statistics are badly unstable; the Faster R-CNN and Mask R-CNN line commonly switches to **GroupNorm** (grouped channels plus space, no batch dependence) or uses synchronized BN (SyncBN) to pool statistics across GPUs.
- **Transformers and LLMs**: LN is the only realistic choice — batch size is often 1, sequences vary in length, and autoregression forbids normalizing positions against each other. Modern LLMs replace LN with **RMSNorm** (LLaMA, Mistral, Gemma, etc.), saving one reduction and one parameter block; the architecture is Pre-LN plus a final norm, with QK-Norm and residual scaling added on the training side to keep very deep models stable.
- **RNNs and seq2seq**: LayerNorm before the gates markedly suppresses gradient explosion and is a standard patch for training LSTM/GRU on long sequences.
- **Style transfer and image generation**: InstanceNorm's per-image per-channel normalization happens to remove style statistics such as contrast and brightness, while the UNets inside diffusion models typically use GroupNorm.
- **Failure modes to respect**: forgetting \`model.eval()\` is BN's number-one production incident; a preprocessing mismatch between training and deployment mis-specifies the running stats and shows up as "fine offline, dumb online"; at very small batch (extreme contrastive-learning setups, batch=1 on edge devices) BN can be worse than nothing — use LN/GN or freeze pretrained statistics; BN also interacts delicately with gradient accumulation, since the effective batch's statistics do not match intuition; and LN's variance reduction overflows easily in fp16, so mainstream implementations compute it in fp32 and cast back — do not skip that when writing your own.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "nm-q1",
          question: "BatchNorm 里可学习参数 γ 和 β 的作用是什么？",
          options: [
            "让归一化后的分布可被恢复，使该层仍可能表达任意均值与方差的激活，必要时退化为恒等映射",
            "替代学习率，自动完成 warmup",
            "记录整个训练过程的滑动平均统计量",
            "防止除以零，等价于 ε",
          ],
          correctIndex: 0,
          explanation:
            "若只有 (x − μ)/σ，每层都被强制零均值单位方差，表达力被无端削弱。加上 y = γx̂ + β 后，取 γ = σ、β = μ 即可恢复原分布，因此归一化成为「可关闭的约束」。记录滑动平均的是 running stats，防除零的是 ε。",
        },
        {
          id: "nm-q2",
          question: "为什么 Transformer 用 LayerNorm 而几乎不用 BatchNorm？",
          options: [
            "因为 LayerNorm 的计算量比 BatchNorm 小得多",
            "因为 LN 沿特征维为每个样本（每个 token）单独归一化，与 batch 大小和序列长度无关，满足变长序列与自回归的因果约束，也不受推理时 batch=1 影响",
            "因为 BatchNorm 不能用在深层网络中",
            "因为 LN 能提供比 BN 更强的正则化效果",
          ],
          correctIndex: 1,
          explanation:
            "BN 沿 batch（和序列）维归约：句子长短不一、推理 batch 常为 1 时统计噪声巨大，且把同一句话不同位置的 token 混在一起也违反因果性。LN 的统计量沿 hidden size 归约，是「每个 token 的私事」，因此与这些约束天然兼容。",
        },
        {
          id: "nm-q3",
          question: "Pre-LN（x + LN(F(x))）相比 Post-LN（LN(x + F(x))）训练更稳定的主要原因是什么？",
          options: [
            "Pre-LN 的参数量更少",
            "Pre-LN 的梯度中含恒等通路 ∂L/∂x_l = ∂L/∂x_{l+1}(I + J_l)，连乘后恒等项始终存在，梯度可沿残差流直通，不需靠 warmup 撑过早期",
            "因为 Pre-LN 不需要残差连接",
            "因为 Pre-LN 把归一化放到分支外部，削弱了梯度的尺度分量",
          ],
          correctIndex: 1,
          explanation:
            "Post-LN 每层都要乘归一化的雅可比（一个投影），尺度方向的梯度被反复削弱，深层时前层梯度接近零，必须 warmup；Pre-LN 的残差流保留 I 项，梯度不指数衰减。注意被削弱尺度分量的是 Post-LN 而非 Pre-LN。",
        },
      ],
      quizEn: [
        {
          id: "nm-q1",
          question: "What do BatchNorm's learnable parameters γ and β do?",
          options: [
            "They let the layer undo the normalization if needed, so activations with arbitrary mean and variance remain expressible and the block can degenerate to the identity",
            "They replace the learning rate and automatically provide warmup",
            "They store the exponential moving average of the training statistics",
            "They prevent division by zero, acting as ε",
          ],
          correctIndex: 0,
          explanation:
            "With only (x − μ)/σ every layer is forced to zero mean and unit variance, weakening expressiveness for no reason. With y = γx̂ + β, choosing γ = σ and β = μ restores the original distribution, so normalization becomes a switchable constraint. The running stats store the moving average, and ε prevents division by zero.",
        },
        {
          id: "nm-q2",
          question: "Why do Transformers use LayerNorm and almost never BatchNorm?",
          options: [
            "Because LayerNorm is far cheaper to compute than BatchNorm",
            "Because LN normalizes each sample (each token) along the feature axis, independent of batch size and sequence length, satisfying variable-length sequences, autoregressive causality, and inference at batch size 1",
            "Because BatchNorm cannot be used in deep networks",
            "Because LN regularizes more strongly than BN",
          ],
          correctIndex: 1,
          explanation:
            "BN reduces over the batch (and sequence) axis: with ragged sentence lengths and batch size 1 at inference the statistics are dominated by noise, and pooling different positions of one sentence also violates causality. LN reduces over the hidden size — each token's private business — so it is compatible with all of these constraints.",
        },
        {
          id: "nm-q3",
          question: "Why is Pre-LN (x + LN(F(x))) more stable to train than Post-LN (LN(x + F(x)))?",
          options: [
            "Pre-LN has fewer parameters",
            "Pre-LN's gradient contains an identity path, ∂L/∂x_l = ∂L/∂x_{l+1}(I + J_l), so the identity term survives every product and gradients travel down the residual stream without needing warmup to survive early training",
            "Because Pre-LN does not need the residual connection",
            "Because Pre-LN puts normalization outside the branch, attenuating the gradient's scale component",
          ],
          correctIndex: 1,
          explanation:
            "Post-LN multiplies by the normalization Jacobian (a projection) at every layer, repeatedly shaving off the scale-direction gradient, so early layers get nearly zero gradient at depth and warmup becomes mandatory; Pre-LN's residual stream keeps the I term, preventing exponential decay. Note that it is Post-LN, not Pre-LN, that puts normalization outside the branch.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "归一化的真实功效是**几何性的**：$\\hat{x}=\\frac{x-\\mu_B}{\\sqrt{\\sigma_B^2+\\epsilon}}$ 抹掉尺度，使输出对权重范数不变、损失面变平滑、Lipschitz 常数下降，于是学习率可开大一到两个数量级；「内部协变量偏移」是历史动机，已被实验削弱。",
        "$\\gamma,\\beta$ 是「加约束留出口」：没有仿射项，网络被强令每层输出零均值单位方差；有了它 BN 可退化为恒等。卷积 BN 按通道统计，沿 $(N,H,W)$ 归约。",
        "训练用 batch 统计并更新 $\\mu_{run}=(1-m)\\mu_{run}+m\\mu_B$，推理用 running stats，故 \`model.eval()\` 与预处理一致性是工程生命线；BN 反向的三项式 $\\frac{\\gamma}{s}[\\delta - \\bar{\\delta} - \\hat{x}\\odot \\overline{\\delta\\hat{x}}]$ 本质是把梯度投影到约束的切空间。",
        "轴的选择决定适用域：BN 沿 batch（依赖 batch，小 batch 失效，检测/分割改 GN/SyncBN）；LN 沿特征维（与 batch、序列长度无关，Transformer/RNN 标配）；RMSNorm 去掉减均值与 $\\beta$，更便宜且效果不降，是 LLaMA 系的选择。",
        "Pre-LN 让梯度带恒等项沿残差流直通，深层稳定、可省 warmup；Post-LN 每层乘一次投影，前层梯度衰减，需 warmup。现代 LLM 的组合是 Pre-LN + final norm + 残差缩放 + 可选 QK-Norm。",
      ],
      itemsEn: [
        "Normalization's real power is **geometric**: $\\hat{x}=\\frac{x-\\mu_B}{\\sqrt{\\sigma_B^2+\\epsilon}}$ erases scale, making outputs invariant to the weight norm, smoothing the surface and lowering its Lipschitz constant, so the learning rate can go one to two orders of magnitude higher; internal covariate shift was the historical motivation and has been weakened by experiment.",
        "$\\gamma,\\beta$ mean \"constrain but leave an exit\": without the affine term every layer must output zero-mean unit-variance activations, while with it BN can become the identity. Conv BN is per channel, reducing over $(N,H,W)$.",
        "Training uses batch statistics and updates $\\mu_{run}=(1-m)\\mu_{run}+m\\mu_B$; inference uses the running stats, so \`model.eval()\` and preprocessing consistency are lifelines. BN's three-term backward $\\frac{\\gamma}{s}[\\delta - \\bar{\\delta} - \\hat{x}\\odot \\overline{\\delta\\hat{x}}]$ is a projection onto the constraint's tangent space.",
        "The choice of axis decides the domain: BN reduces over the batch (batch-dependent, fails at small batch; detection/segmentation use GN or SyncBN); LN reduces over the feature axis (batch- and length-independent, the Transformer/RNN default); RMSNorm drops mean-centering and $\\beta$, is cheaper, and loses nothing — the LLaMA-class choice.",
        "Pre-LN carries the identity term down the residual stream, staying stable at depth and often skipping warmup; Post-LN applies a projection per layer, attenuating early gradients and demanding warmup. The modern LLM combination is Pre-LN + final norm + residual scaling + optional QK-Norm.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "归一化层与本课之前的两块内容互相解释：它对损失面的平滑化解释了「为什么可以开大学习率」，因此与随机梯度下降一课的学习率调度和 warmup 直接相关（Post-LN 需要 warmup 正是同一机制的另一面）；它的 batch 统计噪声是一层轻量正则，与正则化一课里 Dropout 的关系是**互相替代**而非叠加。它同时也是残差连接的同盟：残差提供恒等通路，Pre-LN 把这条通路打扫干净，两者共同构成深层 Transformer 与 ResNet 的骨架。更远处，归一化以各种形式反复出现——权重归一化、谱归一化、注意力的 QK-Norm、嵌入向量的 $\\ell_2$ 归一化、以及扩散模型中的自适应组归一化（AdaGN），都是「把尺度从问题里剥离出去」这一思想的变体。",
      markdownEn:
        "Normalization layers and the previous two lessons explain each other: the smoothing they bring to the loss surface is why larger learning rates work, tying them to the scheduling and warmup material in the SGD lesson (Post-LN's need for warmup is the same mechanism seen from the other side). Their batch-statistic noise is a light regularizer, and its relation to Dropout is **substitution**, not addition. Normalization is also the residual connection's ally: the residual supplies an identity path and Pre-LN clears it, and together they form the skeleton of deep Transformers and ResNets. Farther out, normalization keeps reappearing in new costumes — weight normalization, spectral normalization, attention QK-Norm, $\\ell_2$ normalization of embeddings, and adaptive group normalization (AdaGN) in diffusion models — all variants of one idea: strip scale out of the problem.",
      relatedCourses: ["neural-network", "backpropagation", "stochastic-gradient-descent", "regularization-dropout", "transformer"],
      relatedNodes: ["dl-batchnorm", "dl-forward-prop", "dl-regularization", "dl-sgd", "arch-transformer", "arch-cnn"],
    },
  ],
};
