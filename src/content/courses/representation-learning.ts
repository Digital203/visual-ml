import type { Course } from "@/lib/types";

export const representationLearningCourse: Course = {
  slug: "representation-learning",
  moduleId: "frontier",
  order: 601,
  title: "Representation & Self-Supervised Learning",
  titleZh: "表示学习与自监督学习",
  tagline: "好的表示让下游任务近乎线性可分",
  taglineEn: "A good representation makes downstream tasks nearly linear",
  description:
    "从特征工程到表示学习的范式转移：理解自监督学习如何不靠人工标签学出通用表示，掌握对比学习（SimCLR/MoCo/InfoNCE）、免负样本方法（BYOL/DINO/VICReg）与掩码建模（MAE）的核心机制与评估方式。",
  descriptionEn:
    "The paradigm shift from feature engineering to representation learning: how self-supervised learning learns general representations without human labels, and the core mechanisms and evaluation of contrastive learning (SimCLR/MoCo/InfoNCE), negative-free methods (BYOL/DINO/VICReg), and masked modeling (MAE).",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  nodeIds: ["frontier-representation", "frontier-ssl", "frontier-contrastive"],
  prerequisites: ["neural-network", "backpropagation"],
  widgets: ["nn-playground"],
  accent: "#c78a12",
  glyph: "⧉",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "理解「特征工程 → 表示学习」的范式转移，以及为什么下游任务上的线性探测（linear probing）是评估表示质量的标准手段。",
        "掌握对比学习的基本构造：数据增强定义正样本、batch 内其他样本作负样本、温度 $\\tau$ 控制难度分布。",
        "能写出 InfoNCE 损失并解释其互信息下界含义，理解 alignment 与 uniformity 的分解。",
        "理解 BYOL/DINO/VICReg 为什么可以不用负样本，以及 MAE 等掩码建模路线与对比路线的区别。",
        "了解冻结表示 + 线性头与微调（fine-tuning）两种下游适配方式的取舍。",
      ],
      itemsEn: [
        "Understand the shift from feature engineering to representation learning, and why linear probing on downstream tasks is the standard way to judge representation quality.",
        "Master the construction of contrastive learning: augmentations define positives, other samples in the batch serve as negatives, and the temperature $\\tau$ controls difficulty.",
        "Write out the InfoNCE loss, explain its mutual-information-lower-bound interpretation, and understand the alignment/uniformity decomposition.",
        "Understand why BYOL/DINO/VICReg need no negatives, and how masked modeling (MAE) differs from the contrastive route.",
        "Weigh freezing the representation with a linear head against fine-tuning when adapting to downstream tasks.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要表示学习？",
      markdown: `在经典机器学习里，大量精力花在**特征工程**上：图像用 SIFT、HOG，语音用 MFCC，文本用 TF-IDF。这些手工特征在每个领域都要专家重新设计一遍，而且 transfer 不了——你不能拿语音特征去做医学影像。

深度学习改变了这一点：我们不再手工设计特征，而是让网络**自己学习表示**。 Yann LeCun 那句名言说得最直白：「如果你需要一个会飞的动物，别指望进化从羽毛开始——大部分有用的信息都能从原始数据中自监督地学到。」

问题随之而来：没有标签，监督信号从哪来？答案是**自监督学习（Self-Supervised Learning, SSL）**——从数据自身构造监督任务：图像裁剪两个视角应该相似、句子里被遮住的词可以预测、视频的下一帧可以外推。2020 年代的大模型正是这条路线的极致：GPT 用「预测下一个 token」这一自监督目标，从几乎无限的文本里学出了通用表示。

衡量表示好坏的客观标尺也早已确立：**冻结编码器，只训练一个线性分类头**（linear probe）。线性头都能分好的任务，说明类别信息在表示中本来就是「摆出来的」，而不是被非线性电路勉强绕出来的。这正是本课程标题的含义：好的表示让下游任务近乎线性可分。`,
      markdownEn: `In classical machine learning, most effort went into **feature engineering**: SIFT and HOG for images, MFCC for speech, TF-IDF for text. Every domain required experts to redesign features from scratch, and none of it transferred — you cannot feed speech features into a medical imaging model.

Deep learning changed that: instead of hand-crafting features, we let the network **learn the representation itself**. Yann LeCun put it bluntly: if you need an animal that flies, don't expect evolution to start from feathers — most of the useful information can be learned from raw data, self-supervised.

The obvious question: without labels, where does supervision come from? Enter **self-supervised learning (SSL)** — supervisory tasks manufactured from the data itself: two crops of an image should be similar, masked words in a sentence can be predicted, the next frame of a video can be extrapolated. The large models of the 2020s are this route taken to its extreme: GPT's self-supervised objective of "predict the next token" learned general representations from nearly unlimited text.

The objective yardstick for representation quality is also long settled: **freeze the encoder and train only a linear head** (linear probing). If even a linear head separates the classes, the class information lies "out in the open" in the representation, rather than being coaxed out by a tangle of nonlinear circuitry. That is exactly what this course's tagline means: a good representation makes downstream tasks nearly linear.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `回到多层感知机那个经典例子：XOR 在原始输入平面上**线性不可分**，任何一条直线都会分错。但只要经过一层隐藏层，平面被**弯曲**成新的坐标系，在这个新坐标里四类点变得一条直线就能分开。

这就是表示学习的全部秘密：**学习不是直接分类，而是变换坐标系**。原始像素空间里，「金毛犬」和「拉布拉多」的像素差异可能比「金毛犬」和「一张草地照片」还大——因为背景、姿态、光照全混在坐标里。一个好的表示应该把这些 nuisance（无关变化因素）压掉，把「是什么」这个语义方向凸显出来，使得同类样本在表示空间里自然聚拢。

对比学习的直觉是一个「找朋友游戏」：给同一张图做两次随机裁剪、颜色扰动，得到两个视角，告诉网络「这俩是一对，给我拉近」；同时把 batch 里其他所有图当作路人，「跟他们保持距离」。反复玩这个游戏，网络被迫学会**忽略裁剪框和色调、只保留语义**——因为它别无选择，语义是区分图像对的唯一线索。

免负样本方法（BYOL/DINO）的直觉更巧妙：不再推远负样本，而是要求「一个视角经过预测头之后，匹配另一个视角的停止梯度表示」，再用 BatchNorm 或协方差正则防止所有表示塌缩到同一个点。`,
      markdownEn: `Return to the classic multilayer perceptron example: XOR is **not linearly separable** in the raw input plane — any straight line misclassifies something. But pass the points through one hidden layer and the plane is **bent** into a new coordinate system where a single line separates the classes.

That is the whole secret of representation learning: **learning is not classifying directly, it is transforming the coordinate system**. In raw pixel space, a golden retriever and a Labrador may differ more in pixels than a golden retriever and a photo of grass — background, pose, and lighting are all mixed into the coordinates. A good representation suppresses these nuisance factors of variation and makes the "what it is" semantic direction stand out, so that same-class samples naturally cluster in representation space.

The intuition behind contrastive learning is a "find-your-friend" game: randomly crop and color-jitter the same image twice, tell the network "these two views are a pair — pull them together", while treating every other image in the batch as strangers to "keep your distance from". Play the game long enough and the network is forced to **ignore the crop window and the hue and keep only the semantics** — it has no choice, since semantics is the only clue left for telling image pairs apart.

Negative-free methods (BYOL/DINO) are even subtler: instead of pushing negatives away, require that "one view, after passing through a predictor head, matches the stop-gradient representation of the other view", then use BatchNorm or covariance regularization to stop all representations from collapsing to a single point.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**表示（Representation）**：编码器 $f_\\theta$ 把原始输入映射成的向量 $z=f_\\theta(x)$，下游只需在其上接简单头即可完成任务。",
        "**线性探测（Linear Probing）**：冻结编码器只训线性分类头，用其准确率度量表示中信息的「线性可提取性」。",
        "**自监督学习（SSL）**：从数据自身构造监督信号的三大范式——对比式、自蒸馏式、掩码重建式。",
        "**对比学习（Contrastive Learning）**：用数据增强构造正样本对 $ (x_i, x_j) $，把 batch 内其余样本当负样本，拉近正对、推远负对，代表工作 SimCLR、MoCo v3。",
        "**InfoNCE 损失**：$\\ell=-\\log\\frac{\\exp(\\mathrm{sim}(z_i,z_j)/\\tau)}{\\sum_{k}\\exp(\\mathrm{sim}(z_i,z_k)/\\tau)}$，本质是「在 $N-1$ 个负样本中认出正样本」的 N 路分类。",
        "**温度 $\\tau$**：越小分布越尖锐，loss 越聚焦于**难负样本**；SimCLR 常用 $\\tau\\approx 0.1$，CLIP 用可学习温度。",
        "**负样本队列（MoCo）**：用动量更新的 key encoder + FIFO 队列维护上万负样本，解除 batch 大小对对比学习的绑定。",
        "**免负样本方法**：BYOL 用 predictor + 停止梯度避免塌缩；DINO/DINOv2 用多视图蒸馏 + centering，ViT 上成为通用视觉表示主力；VICReg 显式加方差与协方差正则。",
        "**掩码自编码器（MAE）**：遮住 75% 图像块只让可见块过 encoder、轻量 decoder 重建像素，靠「不对称 + 高掩码率」在 ViT 上高效预训练；对应 NLP 里的 BERT/MLM。",
        "**冻结 vs 微调**：冻结表示 + 线性头省算力、抗过拟合、适合大模型多任务共享；端到端微调上限更高但更贵、小数据上易过拟合。",
      ],
      itemsEn: [
        "**Representation**: the vector $z=f_\\theta(x)$ produced by an encoder $f_\\theta$ from raw input, on which even a trivial head suffices for downstream tasks.",
        "**Linear probing**: freeze the encoder and train only a linear classifier, using its accuracy to measure how linearly extractable the information in a representation is.",
        "**Self-supervised learning (SSL)**: supervisory signals manufactured from the data itself, in three paradigms — contrastive, self-distillation, and masked reconstruction.",
        "**Contrastive learning**: build positive pairs $(x_i, x_j)$ via augmentation, treat the rest of the batch as negatives, pull positives together and push negatives apart; exemplars include SimCLR and MoCo v3.",
        "**InfoNCE loss**: $\\ell=-\\log\\frac{\\exp(\\mathrm{sim}(z_i,z_j)/\\tau)}{\\sum_{k}\\exp(\\mathrm{sim}(z_i,z_k)/\\tau)}$ — essentially an N-way classification of \"recognize the positive among $N-1$ negatives\".",
        "**Temperature $\\tau$**: smaller values sharpen the distribution so the loss concentrates on **hard negatives**; SimCLR uses $\\tau\\approx 0.1$, CLIP learns the temperature.",
        "**Negative queue (MoCo)**: a momentum-updated key encoder plus a FIFO queue maintains tens of thousands of negatives, decoupling contrastive learning from batch size.",
        "**Negative-free methods**: BYOL avoids collapse with a predictor plus stop-gradient; DINO/DINOv2 use multi-view distillation with centering and are the workhorse of general visual features on ViTs; VICReg adds explicit variance and covariance regularization.",
        "**Masked autoencoder (MAE)**: mask 75% of image patches, run only visible patches through the encoder, and reconstruct pixels with a light decoder — \"asymmetry + high masking ratio\" makes ViT pretraining efficient; the vision analogue of BERT/MLM in NLP.",
        "**Frozen vs fine-tuned**: a frozen representation plus linear head is cheap, resists overfitting, and can be shared across many tasks; end-to-end fine-tuning achieves a higher ceiling but costs more and overfits small datasets.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. InfoNCE：把对比变成 N 路分类

设编码器输出 $z=f_\\theta(x)$，相似度取余弦 $\\mathrm{sim}(u,v)=u^{\\top}v/(\\|u\\|\\|v\\|)$。对样本 $i$，正样本为增强视角 $j$，负样本为 batch/队列中其余 $N-1$ 个：

$$\\ell_i=-\\log\\frac{\\exp(\\mathrm{sim}(z_i,z_j)/\\tau)}{\\exp(\\mathrm{sim}(z_i,z_j)/\\tau)+\\sum_{k\\ne i}\\exp(\\mathrm{sim}(z_i,z_k)/\\tau)}$$

这正是「正样本索引是 $j$」的交叉熵：模型要在 $N$ 个候选中把概率质量压到正确的那个上。

### 2. 温度与难负样本

令 $s_k=\\mathrm{sim}(z_i,z_k)$。Softmax 对负样本 $k$ 的权重正比于 $\\exp(s_k/\\tau)$。当 $\\tau\\to 0$，最相似的负样本（难负样本）垄断梯度；当 $\\tau\\to\\infty$，所有负样本均匀受罚。因此 $\\tau$ 是「课程难度旋钮」：小 $\\tau$ 逼模型区分语义近邻（猫 vs 狗），代价是对增强误判的假负样本更脆弱——CLIP 中 batch 内出现同类样本时的「假负样本问题」正源于此。

### 3. 互信息下界

InfoNCE 名字里的 NCE 来自 noise-contrastive estimation。可以证明（van den Oord et al., 2018）：

$$I(x;y)\\ \\ge\\ \\log N-L_{NCE}$$

其中 $L_{NCE}$ 是期望 InfoNCE 损失。最大化 InfoNCE 就是在最大化增强视角间互信息 $I(x;y)$ 的下界——$N$ 越大界越松但可优化目标越强，这就是 MoCo 堆负样本的理论动机。注意该界也解释了过度推远负样本的问题：$I(x;y)$ 有限，损失却可以一直降，多出的部分是在压掉与任务无关的信息（信息泄露/information leak）。

### 4. Alignment 与 Uniformity（Wang & Isola, 2020）

对单位归一化的表示，InfoNCE 在 $\\tau\\to 0$ 时近似可分解为两项：

$$L_{align}=\\mathbb{E}_{(x,y)}\\|f(x)-f(y)\\|^2,\\qquad L_{uniform}=\\log\\ \\mathbb{E}_{x,y}\\ e^{-t\\|f(x)-f(y)\\|^2}$$

- **alignment**：正样本对要紧挨着（第一、二项合并后等价于拉近正对）；
- **uniformity**：表示在单位超球面上尽量均匀铺开，不塌缩。

对比学习之所以有效，是因为它同时优化这两项；而纯重建式方法（如 MAE）uniformity 较弱，但保留更多细粒度语义信息。这个分解给了工程实践直接的诊断工具：分别测量两个指标即可判断表示塌缩在哪一侧。

### 5. 免负样本为什么不自欺

BYOL 的 loss 是 $\\|q_\\theta(z_1)-\\mathrm{sg}(z_2')\\|^2$（两塔不对称 + 停止梯度）。若两塔相同且无 predictor，最小化解就是常数解（完全塌缩）。predictor 迫使主干不能只输出常数还得分视图，BatchNorm/centering 则在 batch 维度强制各维度的均值与方差健康。VICReg 把反塌缩写得更明白：

$$L=L_{align}+\\lambda\\sum_k\\max(0,\\gamma-\\sqrt{V_k(z)})+\\mu\\sum_{k\\ne l}[C(z)]_{kl}^2$$

方差项逼每个维度有足够 spread，协方差项逼不同维度去相关——这与 PCA/ whitening 的目标如出一辙。`,
      markdownEn: `### 1. InfoNCE: contrast as N-way classification

Let the encoder output be $z=f_\\theta(x)$ with cosine similarity $\\mathrm{sim}(u,v)=u^{\\top}v/(\\|u\\|\\|v\\|)$. For sample $i$, the positive is its augmented view $j$ and the negatives are the other $N-1$ samples from the batch/queue:

$$\\ell_i=-\\log\\frac{\\exp(\\mathrm{sim}(z_i,z_j)/\\tau)}{\\exp(\\mathrm{sim}(z_i,z_j)/\\tau)+\\sum_{k\\ne i}\\exp(\\mathrm{sim}(z_i,z_k)/\\tau)}$$

This is exactly the cross-entropy for "the positive's index is $j$": the model must concentrate probability mass on the right candidate out of $N$.

### 2. Temperature and hard negatives

Write $s_k=\\mathrm{sim}(z_i,z_k)$. The softmax weight on negative $k$ is proportional to $\\exp(s_k/\\tau)$. As $\\tau\\to 0$, the most similar negatives (hard negatives) monopolize the gradient; as $\\tau\\to\\infty$, every negative is penalized uniformly. So $\\tau$ is a "difficulty dial": small $\\tau$ forces the model to separate semantic near-neighbors (cat vs dog), at the cost of fragility to false negatives mislabeled by augmentation — the false-negative problem that plagues CLIP when two same-class samples share a batch stems from exactly this.

### 3. The mutual-information bound

The NCE in InfoNCE comes from noise-contrastive estimation. One can show (van den Oord et al., 2018) that

$$I(x;y)\\ \\ge\\ \\log N-L_{NCE}$$

where $L_{NCE}$ is the expected InfoNCE loss. Maximizing InfoNCE maximizes a lower bound on the mutual information $I(x;y)$ between augmented views — the larger $N$, the looser the bound but the stronger the trainable objective, which is the theoretical motivation for MoCo piling up negatives. The bound also explains why pushing negatives too far hurts: $I(x;y)$ is finite while the loss keeps falling, so the surplus is spent discarding task-relevant information (the so-called information leak).

### 4. Alignment and uniformity (Wang & Isola, 2020)

For unit-normalized representations, InfoNCE as $\\tau\\to 0$ approximately decomposes into two terms:

$$L_{align}=\\mathbb{E}_{(x,y)}\\|f(x)-f(y)\\|^2,\\qquad L_{uniform}=\\log\\ \\mathbb{E}_{x,y}\\ e^{-t\\|f(x)-f(y)\\|^2}$$

- **alignment**: positive pairs should sit close together (the merged first two terms are equivalent to pulling positives together);
- **uniformity**: representations should spread as uniformly as possible over the unit hypersphere, never collapsing.

Contrastive learning works because it optimizes both terms at once; pure reconstruction methods (e.g. MAE) have weaker uniformity but preserve more fine-grained semantic detail. The decomposition hands practitioners a concrete diagnostic: measure the two metrics separately to see which side of the collapse your representation is failing on.

### 5. Why negative-free methods don't fool themselves

BYOL's loss is $\\|q_\\theta(z_1)-\\mathrm{sg}(z_2')\\|^2$ (asymmetric twin towers + stop-gradient). With identical towers and no predictor, the minimizer is the constant solution (total collapse). The predictor forces the backbone to do more than emit a constant — it must disambiguate views — while BatchNorm/centering keep per-dimension means and variances healthy across the batch. VICReg states the anti-collapse terms explicitly:

$$L=L_{align}+\\lambda\\sum_k\\max(0,\\gamma-\\sqrt{V_k(z)})+\\mu\\sum_{k\\ne l}[C(z)]_{kl}^2$$

The variance term forces each dimension to keep enough spread; the covariance term decorrelates dimensions — a goal nearly identical in spirit to PCA/whitening.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `在单位圆（超球面示意）上有若干彩色样本点，每种颜色代表一个类别，同色的两个形状是同一张图的两个增强视角（正样本对）。

- **训练初期**：点在圆上随机散布，正样本对彼此远离——alignment 很差；
- **对比过程中**：可以看见同色点对被弹簧般拉近，同时所有点像被斥力推开一样均匀铺满整个圆——alignment 与 uniformity 同时改善；
- **塌缩对照**：若关掉负样本或正则项，所有点会挤成一个小团（uniformity 崩塌），此时虽然 alignment 完美（零距离），线性探测准确率却掉到随机水平；
- 切到线性探测视图：一条直线（线性头）就能把颜色分开时，说明类别信息已经是表示空间里的「几何事实」。
- 对比不同方法：SimCLR 的球面上同时能看到弹簧（拉近）与斥力（推开）；BYOL/DINO 只有弹簧与「体积保持」约束，点云铺开的方式更蓬松；MAE 的点云则按像素细节展开——同一片数据，三种「形状」对应三种下游脾气。`,
      markdownEn: `On the unit circle (a sketch of the hypersphere) sit colored sample points; each color is a class, and the two same-colored shapes are two augmented views of the same image (a positive pair).

- **Early in training**: points scatter randomly around the circle and positive pairs sit far apart — alignment is poor;
- **During contrast**: same-colored pairs get reeled in like springs, while all points spread evenly around the whole circle as if repelled — alignment and uniformity improve together;
- **Collapse control**: disable the negatives or the regularizer and every point squeezes into one small blob (uniformity collapses). Alignment is now perfect (distance zero), yet linear-probe accuracy falls to chance;
- Switch to the linear-probe view: when a single straight line (a linear head) separates the colors, the class information has become a "geometric fact" in representation space.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "nn-playground",
      markdown:
        "在神经网络实验场中选择 XOR 数据集，用 1 个隐藏神经元的网络观察损失卡死、决策边界无法分开两类；再换成 2–4 个隐藏神经元重新训练，观察隐藏层如何把平面弯曲成线性可分的新坐标——这正是表示学习的最小标本：下游的「一条直线」之所以能分开数据，全靠隐藏层完成了坐标系变换。试着对比不同隐藏层宽度下边界所需「弯曲程度」的变化。",
      markdownEn:
        "In the Neural Network Playground, pick the XOR dataset: with a single hidden neuron the loss stalls and no decision boundary can separate the classes. Switch to 2–4 hidden neurons and retrain, watching the hidden layer bend the plane into a new coordinate system where the data is linearly separable — the smallest possible specimen of representation learning: the downstream \"single line\" works only because the hidden layer performed the coordinate transformation. Compare how much bending the boundary needs at different hidden widths.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

def info_nce(z, pos_idx, tau=0.1):
    """z: (N, d) 单位归一化嵌入; pos_idx[i] 是样本 i 的正样本下标"""
    z = z / np.linalg.norm(z, axis=1, keepdims=True)
    sim = z @ z.T / tau                    # N x N 相似度矩阵
    np.fill_diagonal(sim, -1e9)            # 自己不能当自己的负样本
    N = len(z)
    labels = np.array([pos_idx[i] if pos_idx[i] != -1 else i
                       for i in range(N)])
    logits_max = sim.max(axis=1, keepdims=True)
    exp = np.exp(sim - logits_max)
    loss = -(sim[np.arange(N), labels]
             - (logits_max.squeeze(1)
                + np.log(exp.sum(axis=1)))).mean()
    return loss, sim

rng = np.random.default_rng(0)
# 4 个样本，两两互为增强视角: (0,1) 一对, (2,3) 一对
N, d = 4, 8
base = rng.normal(size=(2, d))
z = base.repeat(2, axis=0) + rng.normal(0, 0.3, (N, d))  # 同对相近
pos = {0: 1, 1: 0, 2: 3, 3: 2}

loss, _ = info_nce(z, pos)
print("InfoNCE loss:", round(loss, 4))

# 手算样本 0 的梯度: softmax(p_0k) - onehot(pos)
z0 = z[0] / np.linalg.norm(z[0])
sims = np.array([z0 @ (z[k] / np.linalg.norm(z[k]))
                 for k in range(N)])
sims[0] = -1e9
p = np.exp(sims / 0.1); p /= p.sum()
grad_row = p.copy(); grad_row[pos[0]] -= 1.0
print("样本0对相似度的梯度:", np.round(grad_row, 3))
# 观察: 负样本中相似度越高(越难), 得到的正梯度越大 → 被推得越狠
\`\`\`

> 实战中 InfoNCE 就是 \`F.cross_entropy(sim / tau, labels)\`（SimCLR/MoCo 的标准实现）；记得先 L2 归一化、排除对角线，并留意 batch 内假负样本（可用 SupCon 或去偏项处理）。`,
      markdownEn: `\`\`\`python
import numpy as np

def info_nce(z, pos_idx, tau=0.1):
    """z: (N, d) L2-normalized embeddings; pos_idx[i] is i's positive index"""
    z = z / np.linalg.norm(z, axis=1, keepdims=True)
    sim = z @ z.T / tau                    # N x N similarity matrix
    np.fill_diagonal(sim, -1e9)            # a sample is not its own negative
    N = len(z)
    labels = np.array([pos_idx[i] if pos_idx[i] != -1 else i
                       for i in range(N)])
    logits_max = sim.max(axis=1, keepdims=True)
    exp = np.exp(sim - logits_max)
    loss = -(sim[np.arange(N), labels]
             - (logits_max.squeeze(1)
                + np.log(exp.sum(axis=1)))).mean()
    return loss, sim

rng = np.random.default_rng(0)
# 4 samples forming two augmented-view pairs: (0,1) and (2,3)
N, d = 4, 8
base = rng.normal(size=(2, d))
z = base.repeat(2, axis=0) + rng.normal(0, 0.3, (N, d))  # pairs are close
pos = {0: 1, 1: 0, 2: 3, 3: 2}

loss, _ = info_nce(z, pos)
print("InfoNCE loss:", round(loss, 4))

# Hand-compute the gradient of sample 0: softmax(p_0k) - onehot(pos)
z0 = z[0] / np.linalg.norm(z[0])
sims = np.array([z0 @ (z[k] / np.linalg.norm(z[k]))
                 for k in range(N)])
sims[0] = -1e9
p = np.exp(sims / 0.1); p /= p.sum()
grad_row = p.copy(); grad_row[pos[0]] -= 1.0
print("sample-0 gradient w.r.t. similarities:", np.round(grad_row, 3))
# Notice: the more similar (harder) a negative, the larger its positive
# gradient — it gets pushed away the hardest.
\`\`\`

> In production, InfoNCE is just \`F.cross_entropy(sim / tau, labels)\` (the standard SimCLR/MoCo implementation); remember to L2-normalize first, exclude the diagonal, and watch for in-batch false negatives (handled by SupCon or debiasing terms).`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **CLIP 与图文对比**：4 亿图文对上做对比学习，零样本分类即「把类别名嵌入后找最近邻」；CLIP 系表示是当代文生图模型（Stable Diffusion 的文本侧）与多模态评测的地基。
- **DINOv2 / 通用视觉特征**：在 1.42 亿精选图像上自蒸馏训练，冻结直接使用即可覆盖分割、深度估计、检索等数十个视觉任务，2024–2025 年大量具身智能与遥感工作直接以其为视觉主干。
- **MAE 式视频/音频预训练**：VideoMAE、Data2Vec 系列把「高掩码率 + 不对称 decoder」推广到视频与语音，是 Whisper、视频理解模型的训练范式来源之一。
- **检索与推荐**：搜索/推荐系统的向量召回几乎全部由对比式（双塔）嵌入驱动，负样本采样策略（batch 内负采样、难负例挖掘）直接决定线上效果。
- **生物与科学表示**：蛋白质语言模型（ESM-2）、分子指纹、单细胞基础模型都沿用「自监督预训练 + 冻结探测」的同一配方。
- **注意**：线性探测好不等于一切下游都好——稠密预测、生成、精细时空任务往往仍需微调或换掩码式预训练。`,
      markdownEn: `- **CLIP and image-text contrast**: contrastive training on 400M image-text pairs turns zero-shot classification into "embed the class names and take a nearest neighbor". CLIP-style representations underpin modern text-to-image models (the text side of Stable Diffusion) and multimodal evaluation.
- **DINOv2 / general visual features**: self-distilled on 142M curated images; used frozen, it covers dozens of vision tasks from segmentation and depth estimation to retrieval — much 2024–2025 embodied-AI and remote-sensing work adopts it directly as the visual backbone.
- **MAE-style video/audio pretraining**: VideoMAE and the Data2Vec family generalize "high masking ratio + asymmetric decoder" to video and speech, a training paradigm behind Whisper and video understanding models.
- **Retrieval and recommendation**: vector recall in search and recommender systems is almost entirely driven by contrastive (two-tower) embeddings, where the negative-sampling strategy (in-batch negatives, hard-negative mining) directly determines production quality.
- **Representations for biology and science**: protein language models (ESM-2), molecular fingerprints, and single-cell foundation models all reuse the same recipe of "self-supervised pretraining + frozen probing".
- **Caveat**: a strong linear probe does not mean the representation rules every downstream task — dense prediction, generation, and fine-grained spatiotemporal work often still need fine-tuning or a masked-modeling pretraining instead.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "rp-q1",
          question: "对比学习中温度参数 τ 调小会带来什么效果？",
          options: [
            "相似度分布更尖锐，损失更集中于最难区分的负样本",
            "所有负样本被同等惩罚，训练更平滑",
            "正样本对被拉得更远",
            "自动增加负样本数量",
          ],
          correctIndex: 0,
          explanation:
            "负样本权重正比于 exp(sim/τ)。τ 越小，越相似的负样本在 Softmax 中占比越大、梯度越大，模型被迫区分语义近邻；同时 batch 内假负样本的伤害也被放大。",
        },
        {
          id: "rp-q2",
          question: "BYOL、DINO 这类方法不需要负样本，靠什么避免所有输出塌缩到同一个向量？",
          options: [
            "更大的 batch size",
            "预测头 + 停止梯度的非对称结构，加上 BatchNorm / centering 等统计约束",
            "把输入分辨率提高到 4K",
            "改用欧氏距离代替余弦相似度",
          ],
          correctIndex: 1,
          explanation:
            "对称的「拉近两个视角」目标常数解最优，必然塌缩。BYOL 用 predictor 打破对称、停止梯度阻断「互相迎合」；DINO 再加 centering 防止少数维度垄断；VICReg 则显式做方差-协方差正则。",
        },
        {
          id: "rp-q3",
          question: "为什么用「冻结编码器 + 线性探测」评估表示质量？",
          options: [
            "因为线性模型训练最准",
            "为了度量类别信息是否以线性可提取的形式显式存在于表示中，排除下游头容量与调参的干扰",
            "因为不需要 GPU",
            "为了保证微调时不会过拟合",
          ],
          correctIndex: 1,
          explanation:
            "固定编码器、只给线性头的容量后，准确率差异只能来自表示本身：好的表示把语义组织成线性可分的几何结构。若允许强非线性头，则无法区分是表示好还是头在硬拟合。",
        },
      ],
      quizEn: [
        {
          id: "rp-q1",
          question: "In contrastive learning, what happens when the temperature τ is made smaller?",
          options: [
            "The similarity distribution sharpens and the loss concentrates on the hardest negatives",
            "All negatives are penalized equally, making training smoother",
            "Positive pairs get pushed farther apart",
            "The number of negatives increases automatically",
          ],
          correctIndex: 0,
          explanation:
            "Negative weights scale as exp(sim/τ). Smaller τ gives the most similar negatives a larger share of the Softmax and hence larger gradients, forcing the model to separate semantic near-neighbors — while also amplifying the damage of in-batch false negatives.",
        },
        {
          id: "rp-q2",
          question: "Methods like BYOL and DINO use no negatives. What stops all outputs from collapsing to the same vector?",
          options: [
            "A larger batch size",
            "The asymmetric predictor head plus stop-gradient, together with statistical constraints such as BatchNorm / centering",
            "Raising the input resolution to 4K",
            "Switching from cosine similarity to Euclidean distance",
          ],
          correctIndex: 1,
          explanation:
            "A symmetric \"pull the two views together\" objective is minimized by any constant output, so collapse is inevitable. BYOL breaks the symmetry with a predictor and blocks \"mutual chasing\" via stop-gradient; DINO adds centering so a few dimensions cannot dominate; VICReg regularizes variance and covariance explicitly.",
        },
        {
          id: "rp-q3",
          question: "Why evaluate representation quality with a frozen encoder plus a linear probe?",
          options: [
            "Because linear models train the most accurately",
            "To measure whether class information exists explicitly in a linearly extractable form in the representation, removing confounds from downstream head capacity and tuning",
            "Because it needs no GPU",
            "To guarantee that fine-tuning will not overfit",
          ],
          correctIndex: 1,
          explanation:
            "With the encoder fixed and head capacity capped at linear, accuracy differences can only come from the representation itself: a good one organizes semantics into linearly separable geometry. A strong nonlinear head would blur the line between a good representation and a head brute-forcing the fit.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "表示学习=学坐标系而非直接分类；线性探测是衡量「信息是否线性可提取」的标准尺子。",
        "对比学习用增强定义正样本、batch/队列提供负样本，InfoNCE 本质是 N 路分类，并有互信息下界 $I(x;y)\\ge\\log N-L_{NCE}$。",
        "温度 $\\tau$ 调节难负样本权重；Wang & Isola 把 loss 分解为 alignment（正对拉近）与 uniformity（球面均匀），是诊断表示塌缩的实用工具。",
        "BYOL/DINO/VICReg 用非对称结构或方差-协方差正则免掉负样本；MAE 用高掩码率重建走另一条路线，保留更多细粒度信息。",
        "下游适配二选一：冻结表示+线性头（便宜、通用、抗过拟合）与端到端微调（上限高、更贵）。",
      ],
      itemsEn: [
        "Representation learning = learning a coordinate system, not classifying directly; linear probing is the standard yardstick for \"is the information linearly extractable\".",
        "Contrastive learning defines positives by augmentation and takes negatives from the batch/queue; InfoNCE is N-way classification at heart, with the bound $I(x;y)\\ge\\log N-L_{NCE}$.",
        "The temperature $\\tau$ weights hard negatives; the alignment/uniformity decomposition of Wang & Isola is a practical tool for diagnosing representation collapse.",
        "BYOL/DINO/VICReg remove negatives via asymmetric architectures or variance-covariance regularization; MAE takes the masked-reconstruction route and preserves more fine-grained detail.",
        "Downstream adaptation is a binary choice: frozen representation plus linear head (cheap, general, overfitting-resistant) vs end-to-end fine-tuning (higher ceiling, higher cost).",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "表示学习建立在神经网络与反向传播之上；对比学习与 CLIP 是通往多模态的桥梁，掩码建模与 BERT 式预训练一脉相承，「自监督预训练 + 缩放」则是理解大语言模型与基础模型的入口。想看清各向异性与均匀性，可用 PCA 投影实验场把嵌入空间降维观察。",
      markdownEn:
        "Representation learning builds on neural networks and backpropagation; contrastive learning and CLIP bridge into multimodality, masked modeling descends from BERT-style pretraining, and \"self-supervised pretraining + scaling\" is the doorway to large language models and foundation models. To inspect anisotropy and uniformity directly, project your embeddings with the PCA lab.",
      relatedCourses: ["neural-network", "backpropagation"],
      relatedNodes: ["frontier-contrastive", "frontier-ssl", "frontier-representation", "ai-multimodal", "ml-pca"],
    },
  ],
};
