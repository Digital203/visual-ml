import type { Course } from "@/lib/types";

export const vitEquivariantCourse: Course = {
  slug: "vit-equivariant",
  moduleId: "dl-architectures",
  order: 404,
  title: "ViT and Equivariant Networks",
  titleZh: "视觉 Transformer 与等变网络",
  tagline: "对称性写进架构，比喂更多数据更便宜",
  taglineEn: "Symmetry built into the architecture beats brute-forcing data",
  description:
    "理解 ViT 如何把图像切块、展平、投影成 token 序列并用 [CLS] 与位置嵌入驱动 Transformer；看清它放弃卷积归纳偏置后为何依赖大数据与 DeiT 数据配方。再建立等变性/不变性的统一视角：平移、旋转、置换、规范对称如何形式化为 f(T_g x)=T_g f(x)，CNN、GNN 如何作为「满足等变约束的线性层」被同一框架收编，以及科学场景（分子力场、FCN）中等变架构为何比 Transformer 更省数据。",
  descriptionEn:
    "Understand how ViT cuts an image into patches, flattens and projects them into a token sequence, and drives a Transformer with [CLS] and positional embeddings — and why dropping convolution's inductive biases forces reliance on massive data and DeIT-style recipes. Then build a unified view of equivariance and invariance: how translation, rotation, permutation, and gauge symmetries formalize as f(T_g x)=T_g f(x), how CNNs and GNNs are reabsorbed by one framework as “linear layers obeying equivariance constraints”, and why equivariant architectures beat Transformers on data efficiency in the sciences (molecular force fields, FCNs).",
  difficulty: "advanced",
  estimatedMinutes: 45,
  nodeIds: ["arch-vit", "arch-equivariant"],
  prerequisites: ["transformer", "cnn"],
  widgets: ["attention"],
  accent: "#e0662a",
  glyph: "◑",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能写出 ViT 的输入序列化 $x_i=\\mathrm{flatten}(P_i)W_e+e_{pos}^{(i)}$，解释 [CLS] token、可学习位置嵌入与 RoPE/2D 位置编码的取舍。",
        "理解卷积的平移等变、GNN 的置换等变、池化的平移不变是什么，并能用 $f(T_g x)=T_g f(x)$ 与 $f(T_g x)=f(x)$ 严格区分等变与不变。",
        "能陈述「群、表示、等变线性层」的最小定义，并说明卷积核为什么是平移等变线性层的唯一解，从而把 CNN/GNN 视为等变网络的特例。",
        "会算 ViT 的 $O(N^2D)$ 与 CNN 的 $O(HWC^2K^2)$ 复杂度账，理解 ViT 缺归纳偏置需大数据、以及等变网络在科学任务上的数据效率优势。",
      ],
      itemsEn: [
        "Write ViT's input serialization $x_i=\\mathrm{flatten}(P_i)W_e+e_{pos}^{(i)}$ and weigh [CLS] tokens, learned positional embeddings, and RoPE/2D position encodings.",
        "Explain convolution's translation equivariance, GNNs' permutation equivariance, and pooling's translation invariance, distinguishing equivariance from invariance rigorously via $f(T_g x)=T_g f(x)$ versus $f(T_g x)=f(x)$.",
        "State the minimal definitions of group, representation, and equivariant linear layer, and show why convolution kernels are the unique translation-equivariant linear maps — making CNNs and GNNs special cases of one framework.",
        "Compare ViT's $O(N^2D)$ cost against CNN's $O(HWC^2K^2)$, understand why ViT's missing inductive biases demand large data, and why equivariant networks win on data efficiency in scientific tasks.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么把对称性写进架构？",
      markdown: `NLP 里的 Transformer 面对 token 序列，本就假设「没有内在空间结构」；视觉任务恰恰相反：猫在照片左上角还是右下角，仍是猫——这是**平移对称**；分子整体旋转，能量不变——这是**旋转不变**。CNN 用卷积核滑动天然编码了平移对称，NLP 界却想把同一套 Transformer 通吃所有模态。ViT 的赌注是：把图像切成 16×16 的方块当作「视觉 word」，结构信息完全交给注意力从数据里自己学——结果在小数据集上输给 ResNet，直到 JFT-17M 这类亿级语料才反超，证明「归纳偏置换规模化」成立但代价高昂。

另一条路线不做这个交换，而是把对称性**直接写进层的定义**：先声明数据上作用的变换群（平移、旋转、置换、规范变换），再要求每一层与群作用交换。奇迹在于，这个约束几乎不损失表达力，却把假设空间缩小几个数量级：平移等变的线性层只剩卷积一种，旋转等变的线性层是球谐卷积/群卷积（e3nn 的实现基础），置换等变的线性层张成 GNN 消息传递的空间。分子力场（NequIP/Allegro）用等变架构比同规模不变基线省一到两个数量级的数据；全卷积网络（FCN）则靠平移等变把「任意分辨率分类」变成可能。

一言以蔽之：**数据能学会的对称性，架构可以免费送**。数据便宜时赌 ViT，数据昂贵（实验测量、罕见病、新材料）时赌等变。`,
      markdownEn: `The Transformer in NLP faces token sequences and assumes no built-in spatial structure; vision is the opposite: a cat in the top-left or bottom-right of a photo is still a cat — **translation symmetry** — and rotating a molecule leaves its energy unchanged — **rotation invariance**. CNNs encode translation symmetry for free by sliding kernels, yet the NLP world wanted one Transformer for every modality. ViT's wager: slice images into 16×16 squares as "visual words" and let attention learn all structure from data. It loses to ResNet on small datasets and only overtakes it on billion-scale corpora like JFT-17M — "inductive biases traded for scale" works, but the bill is large.

The other route refuses that trade and writes symmetry **into the definition of every layer**: declare the transformation group acting on the data (translations, rotations, permutations, gauge transformations), then require each layer to commute with the group action. Miraculously, the constraint costs almost no expressivity yet shrinks the hypothesis space by orders of magnitude: the only translation-equivariant linear maps are convolutions; rotation-equivariant linear maps are spherical/group convolutions (the basis of e3nn); permutation-equivariant linear maps span message passing. Molecular force fields (NequIP/Allegro) hit given accuracy with one to two orders of magnitude less data than non-equivariant baselines of equal size; fully convolutional networks (FCNs) lean on translation equivariance to make "classification at arbitrary resolution" routine.

In one line: **a symmetry the data would have to teach you, the architecture can hand you free**. Bet on ViT when data is cheap; bet on equivariance when data is expensive — lab measurements, rare diseases, novel materials.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**ViT 是一台「先拆积木再拼故事」的机器**。一张 224×224 的图切成 $14\\times14=196$ 块 16×16 的 patch，每块拉平成 768 维向量、过一层线性投影变成「视觉 token」，再排上队首的 [CLS]——Transformer 从此分不清也懒得管这是图像还是句子。麻烦在于：注意力本身**对所有输入完全置换等变**（打乱 token 顺序，输出同样打乱），等于天生脸盲、不分先后，必须靠位置嵌入把二维网格的坐标「口述」给模型。这就是 ViT 的第一课：你把卷积的局部性和平移对称扔掉，就得用位置编码和海量数据把它们赎回来。

**等变性的直觉是一句「先动后算 = 先算后动」**。把图像平移再送进卷积，和先送进卷积再把特征图平移同样的量，结果一致——卷积核「一视同仁」地扫描每个位置，这正是权值共享的另一面。池化则是把等变「降级」成不变：平移输入，最大值的位置变了（特征图等变），但全图的最大值本身不变（表示不变）。GNN 把同一逻辑用在置换上：重排节点编号，各节点嵌入跟着同样重排，图级 READOUT 读数不变。

**为什么等变省数据**：普通网络要见遍「猫在 224×224 每个位置」的样本才肯承认位置无关；等变网络在数学层面就**不可能**对位置产生偏好——对称性不是从数据学来的统计倾向，而是架构保证的逻辑必然。省下的是成倍的数据、算力与部署风险，这也是 AlphaFold 的 Evoformer（等变注意力）、分子力场与气象大模型偏爱等变设计的根本原因。`,
      markdownEn: `**ViT is a "dismantle the blocks, then tell the story" machine.** A 224×224 image is cut into $14\\times14=196$ patches of 16×16; each patch is flattened to a 768-dim vector, passed through one linear projection to become a "visual token", and lined up behind a [CLS] at the head of the queue — from then on the Transformer cannot tell, and does not care, whether it is looking at an image or a sentence. The catch: attention itself is **fully permutation-equivariant in its inputs** (shuffle the tokens and the outputs shuffle likewise), so it is constitutionally position-blind and needs positional embeddings to "dictate" the 2-D grid coordinates. That is ViT's first lesson: throw away convolution's locality and translation symmetry, and you must buy them back with position encodings and oceans of data.

**The equivariance intuition is one sentence: "move-then-compute = compute-then-move."** Translating an image before convolving, or convolving first and translating the feature map by the same shift, gives identical results — the kernel scans every position impartially, which is weight sharing seen from the other side. Pooling **downgrades** equivariance to invariance: translate the input and the location of the maximum moves (feature maps are equivariant) while the global maximum itself is unchanged (the representation is invariant). GNNs run the same logic on permutations: renumber the nodes and every embedding renumbers with it; a graph-level READOUT reads the same value.

**Why equivariance saves data**: an ordinary net must see "the cat at every one of 224×224 positions" before it concedes position does not matter; an equivariant net **cannot** prefer a position even in principle — the symmetry is not a statistical tendency learned from data but a logical necessity guaranteed by architecture. What you save is multiplicative data, compute, and deployment risk, which is why AlphaFold's Evoformer (equivariant attention), molecular force fields, and weather foundation models favor equivariant designs.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**Patch 序列化（Patch Embedding）**：$x_i=\\mathrm{flatten}(P_i)W_e+b_e$，把 $P\\times P$ 像素块线性投影为 token；等价于步幅为 $P$ 的卷积，是最常用实现。",
        "**[CLS] Token**：队首可学习向量，经全部注意力层聚合全图信息，其最终输出接分类头；替代方案是对 patch 输出做均值池化。",
        "**位置嵌入（Positional Embedding）**：可学习的一维向量加到 patch token 上（ViT 原版）；改进含 2D 分解嵌入、相对位置偏置（DeiT 的 RoPE 类做法）——不加则完全丧失空间分辨。",
        "**归纳偏置缺失（Missing Inductive Biases）**：注意力无局部性、无平移等变、无层级组合，小数据下劣于 CNN，需 JFT-17M 级语料或 DeiT 的蒸馏/增广配方（RandAugment、Mixup、随机擦除）弥补。",
        "**等变与不变（Equivariance / Invariance）**：$f(T_g x)=T_g f(x)$ 为等变（输随输入同变换），$f(T_g x)=f(x)$ 为不变；分类头是最后的「等变→不变」塌缩点。",
        "**群与表示（Group / Representation）**：群 $G$ 配作用 $T_g$（如平移、旋转矩阵、置换矩阵）；网络的每层若满足 $\\varphi\\circ T_g=\\tilde T_g\\circ\\varphi$ 即等变，否则只要求末层不变。",
        "**等变线性层（Equivariant Linear Layer）**：满足交换图约束的线性映射；平移等变唯一解 = 卷积，$G$ 上等变 = 群卷积，旋转等变 = 球谐/张量积（e3nn 自动求解约束基）。",
        "**全卷积与尺度（FCN）**：去掉全连接后平移等变贯穿全网络，支持任意分辨率输入与逐像素预测（分割）；尺度等变需小波/特征金字塔近似处理。",
      ],
      itemsEn: [
        "**Patch embedding**: $x_i=\\mathrm{flatten}(P_i)W_e+b_e$, projecting each $P\\times P$ pixel block into a token; equivalent to a stride-$P$ convolution, which is the standard implementation.",
        "**[CLS] token**: a learned vector prepended to the sequence that gathers whole-image information through every attention layer, its final state feeding the classifier; mean-pooling the patch outputs is a common alternative.",
        "**Positional embedding**: learned 1-D vectors added to patch tokens (original ViT); improvements include 2-D factorized embeddings and relative position biases (RoPE-style in DeiT successors) — without them, spatial resolution is entirely lost.",
        "**Missing inductive biases**: attention has no locality, no translation equivariance, no hierarchical composition; it trails CNNs on small data and needs JFT-17M-scale corpora or DeiT's distillation/augmentation recipe (RandAugment, Mixup, random erasing).",
        "**Equivariance / invariance**: $f(T_g x)=T_g f(x)$ is equivariant (the output transforms with the input), $f(T_g x)=f(x)$ is invariant; the classification head is the final equivariant-to-invariant collapse point.",
        "**Group / representation**: a group $G$ with an action $T_g$ (translations, rotation matrices, permutation matrices); a layer is equivariant when $\\varphi\\circ T_g=\\tilde T_g\\circ\\varphi$, and for classification only the final read-out must be invariant.",
        "**Equivariant linear layer**: a linear map obeying the commuting-square constraint; translation-equivariant forces uniqueness = convolution, equivariance on a group $G$ = group convolution, rotation equivariance = spherical harmonics/tensor products (e3nn solves the constraint basis automatically).",
        "**Fully convolutional nets and scale (FCN)**: dropping the dense head lets translation equivariance span the whole network, enabling arbitrary-resolution inputs and pixel-wise prediction (segmentation); scale equivariance needs wavelet/feature-pyramid approximations.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. ViT 的输入序列化

把图像 $X\\in\\mathbb{R}^{H\\times W\\times C}$ 切成 $N=HW/P^2$ 个 patch $P_i$，展平后线性投影并加位置嵌入：

$$z_0=\\big[\\,x_{cls};\\ x_1;\\dots;x_N\\,\\big],\\qquad x_i=\\mathrm{flatten}(P_i)\\in\\mathbb{R}^{P^2C},\\qquad x_i\\leftarrow x_iW_e+e_{pos}^{(i)}$$

其后接 $L$ 层标准 Transformer 编码器（LayerNorm—MSA—MLP，残差），$x_{cls}^{(L)}$ 接 MLP 分类头。$W_e\\in\\mathbb{R}^{P^2C\\times D}$ 参数量 $P^2CD$，patch 越小、序列越长、$O(N^2)$ 越贵。

### 2. 复杂度账：ViT vs CNN

ViT 每层注意力 $O(N^2D)$ + MLP $O(ND^2)$，$N=HW/P^2$；卷积层输出 $HWC$、每像素 $C$ 通道感受 $K^2C$ 个输入，故

$$\\text{ViT}:\\ O\\big(N^2D+ND^2\\big),\\qquad \\text{Conv}:\\ O\\big(HWC^2K^2\\big)$$

高分辨率下 $N\\propto HW$ 使 ViT 的二次项爆炸，CNN 对面积线性、对通道二次。这解释了 ViT 偏爱低分辨率 + 大 patch，以及各类线性注意力/窗口化（Swin）修改的动机。

### 3. 等变与不变的形式化

设群 $G$ 通过表示 $T_g$ 作用于输入空间，网络 $f=\\varphi_L\\circ\\cdots\\circ\\varphi_1$。称 $f$ **$G$-等变**（关于 $T_g,\\tilde T_g$）若对一切 $g\\in G$：

$$f(T_g x)=\\tilde T_g f(x)$$

称 **$G$-不变** 若 $\\tilde T_g=\\mathrm{Id}$，即 $f(T_g x)=f(x)$。平移例子：$T_\\tau x=x(\\cdot-\\tau)$，卷积 $\\varphi$ 满足 $\\varphi\\circ T_\\tau=T_\\tau\\circ\\varphi$（等变）；再接全局最大池化 $\\rho$ 则 $\\rho\\circ T_\\tau=\\rho$（不变）。分类任务只需「各层等变 + 末层不变」，中间保留几何信息往往更省数据。

### 4. 卷积作为平移等变线性层的唯一解

**定理**（简单情形，离散 1-D）：线性映射 $\\varphi:\\mathbb{R}^{n}\\to\\mathbb{R}^{n}$ 与所有循环平移交换，即 $\\varphi(T_\\tau x)=T_\\tau\\varphi(x)$ 对所有 $\\tau$ 成立，当且仅当其矩阵与所有循环移位矩阵可交换，即 $\\varphi$ 是**循环卷积**。

证明梗概：等变约束写成矩阵方程 $\\varphi T_\\tau=T_\\tau\\varphi$，对生成元 $\\tau=1$ 即 $\\varphi S=S\\varphi$（$S$ 为循环移位阵），解出矩阵每行是上一行的循环移位——恰为 Toeplitz 循环阵，作用在向量上就是卷积。推广到 2-D 与连续群：平移群上的等变线性层 = 群卷积 $ (\\varphi f)(g)=\\int_G k(g^{-1}h)f(h)\\,dh $；CNN、GNN（置换群）、射电干涉/晶体（平移 × 点群）都是同一张「等变线性层分类表」的条目，这正是 e3nn、Se(3)-Transformers 等库的出发点。`,
      markdownEn: `### 1. ViT's input serialization

Cut the image $X\\in\\mathbb{R}^{H\\times W\\times C}$ into $N=HW/P^2$ patches $P_i$, flatten each, project linearly, and add positional embeddings:

$$z_0=\\big[\\,x_{cls};\\ x_1;\\dots;x_N\\,\\big],\\qquad x_i=\\mathrm{flatten}(P_i)\\in\\mathbb{R}^{P^2C},\\qquad x_i\\leftarrow x_iW_e+e_{pos}^{(i)}$$

followed by $L$ standard Transformer encoder blocks (LayerNorm—MSA—MLP with residuals), with the classifier on $x_{cls}^{(L)}$. The projection $W_e\\in\\mathbb{R}^{P^2C\\times D}$ costs $P^2CD$ parameters; smaller patches mean longer sequences and a more punishing $O(N^2)$.

### 2. The complexity ledger: ViT vs CNN

ViT pays $O(N^2D)$ for attention plus $O(ND^2)$ for MLPs per layer, with $N=HW/P^2$; a convolution outputs $HWC$ values each mixing $K^2C$ inputs, so

$$\\text{ViT}:\\ O\\big(N^2D+ND^2\\big),\\qquad \\text{Conv}:\\ O\\big(HWC^2K^2\\big)$$

At high resolution $N\\propto HW$ makes ViT's quadratic term explode while convolution stays linear in area and quadratic in channels — hence ViT's taste for low resolution with large patches, and the motivation behind windowed (Swin) and linear-attention remedies.

### 3. Formalizing equivariance and invariance

Let a group $G$ act on the input through a representation $T_g$, and let $f=\\varphi_L\\circ\\cdots\\circ\\varphi_1$. Call $f$ **$G$-equivariant** (w.r.t. $T_g,\\tilde T_g$) if for all $g\\in G$:

$$f(T_g x)=\\tilde T_g f(x)$$

and **$G$-invariant** when $\\tilde T_g=\\mathrm{Id}$, i.e. $f(T_g x)=f(x)$. Translation example: with $T_\\tau x=x(\\cdot-\\tau)$, a convolution $\\varphi$ satisfies $\\varphi\\circ T_\\tau=T_\\tau\\circ\\varphi$ (equivariant); composing with global max-pooling $\\rho$ gives $\\rho\\circ T_\\tau=\\rho$ (invariant). Classification needs only "equivariant layers + an invariant read-out", and keeping geometry in between typically costs less data.

### 4. Convolution as the unique translation-equivariant linear map

**Theorem** (discrete 1-D case): a linear map $\\varphi:\\mathbb{R}^{n}\\to\\mathbb{R}^{n}$ commutes with every cyclic translation, $\\varphi(T_\\tau x)=T_\\tau\\varphi(x)$ for all $\\tau$, if and only if its matrix commutes with the cyclic-shift generator — i.e. $\\varphi$ is a **circular convolution**.

Proof sketch: equivariance is the matrix equation $\\varphi T_\\tau=T_\\tau\\varphi$; for the generator $\\tau=1$ this is $\\varphi S=S\\varphi$ with $S$ the shift matrix, forcing every row to be the cyclic shift of the previous one — a circulant matrix, which acting on a vector is exactly convolution. The general recipe: equivariant linear layers for a group $G$ are group convolutions $(\\varphi f)(g)=\\int_G k(g^{-1}h)f(h)\\,dh$; CNNs (translations), GNNs (permutations), and crystal/interferometry nets (translations × point groups) are all entries of one classification table of equivariant linear layers — the starting point of libraries like e3nn and Se(3)-Transformers.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `实验场里把图像切成网格状的 patch，它们立刻变成一排方块「token」排进序列——你可以亲手拖动切块大小，感受 patch 数与序列长度的平方关系。

- 点开注意力矩阵：行是 query patch、列是 key patch，颜色是注意力权重。[CLS] 行常呈全局弥散（在收集证据），而某些 patch 行会把重量投向纹理互补的远处区域——注意力确实在学长程关系，但**没有任何一项权重天生偏好局部**；
- 把两张平移后的图喂进去对比注意力矩阵：没有位置嵌入时矩阵完全同形（等变到「看不见平移」），加回位置嵌入后才出现可区分的空间签名——直观演示「置换等变 + 位置编码补坐标」；
- 旁边并排的卷积小窗演示对偶性质：同一核滑过平移前后的图像，特征图输出严格平移复现（等变），接一个全局最大池立即变成恒定读数（不变）；切换 90° 旋转，普通卷积与 CNN 立刻对不上号，为等变网络的旋转群卷积埋下对照。`,
      markdownEn: `In the lab an image is sliced into a grid of patches that instantly become a row of blocks — "tokens" — queued into a sequence; drag the patch size and feel the square relation between patch count and sequence length.

- Open the attention matrix: rows are query patches, columns key patches, color the weights. The [CLS] row is typically diffuse (collecting evidence), while some patch rows dump mass onto faraway regions with complementary texture — attention does learn long-range relations, but **not one weight prefers locality by birth**;
- Feed two translated copies of the image and diff the attention matrices: without positional embeddings they are identical in shape (equivariant to the point of "not seeing" the shift), and only after restoring the embeddings do distinguishable spatial signatures appear — a live demo of "permutation equivariance plus position encodings supplying coordinates";
- A convolution mini-pane beside it shows the dual property: the same kernel sweeping an image and its translate produces feature maps that reproduce the shift exactly (equivariance), and one global max-pool turns that into a constant read-out (invariance); rotate by 90° and ordinary convolution breaks immediately — the foil that motivates rotation-group convolutions.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "attention",
      markdown:
        "在注意力可视化器里把「token」想象成图像的 patch：输入一串 token（如「蓝 天 白 云 草 地」或直接用示例序列），观察 Q·K 打分与 Softmax 后的注意力矩阵。重点做三件事：① 交换输入中任意两个 token 的顺序，确认注意力得分矩阵随之同行同列重排而数值不变——这就是注意力的置换等变性，也是 ViT 必须外加位置嵌入的原因；② 观察每一行权重和恒为 1，找出哪些 query 把注意力集中到少数 key（类似高注意力头捕捉局部结构），再对比不同 head 之间的分布差异；③ 想象 patch 二维网格被展平成序列后，空间邻近信息只能靠位置嵌入重建——思考哪种注意力模式对应「看局部边缘」、哪种对应「看全局语义」，并留意温度/维度改变时注意力从弥散到尖锐的过渡，它决定了 patch token 究竟更像一个像素还是一个语义块。",
      markdownEn:
        "In the Attention Visualizer, treat the tokens as image patches: type a token string (e.g. sky, cloud, grass, horizon, …) or use the example sequence and inspect the Q·K scores and the Softmax attention matrix. Do three things: ① swap any two tokens in the input and confirm the score matrix is permuted in matching rows and columns while its values stay identical — this is attention's permutation equivariance, and precisely why ViT must bolt on positional embeddings; ② verify each row sums to 1 and find which queries concentrate attention on few keys (the analogue of heads capturing local structure); ③ imagine the 2-D patch grid flattened into a sequence, so spatial proximity survives only through position embeddings — reason about which attention patterns would amount to “watching local edges” and which to “watching global semantics”.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np
from scipy.signal import convolve2d

rng = np.random.default_rng(0)
X = rng.normal(0, 1, (16, 16))          # 玩具「图像」
K = rng.normal(0, 1, (3, 3))            # 3x3 卷积核
SHIFT = (2, 3)                          # 平移量 (行, 列)

def translate(A, s):
    """循环平移：np.roll 模拟平移算子 T_g"""
    return np.roll(A, shift=s, axis=(0, 1))

# 卷积核（valid + 循环边界近似，与 np.roll 配套保证严格等变）
conv = lambda A: convolve2d(A, K, mode="same", boundary="wrap", flip=True)

# 路径 A：先卷积，再平移
outA = translate(conv(X), SHIFT)
# 路径 B：先平移，再卷积
outB = conv(translate(X, SHIFT))
err_conv = np.linalg.norm(outA - outB) / np.linalg.norm(outA)

# 对照组：全连接层（与平移不对易）
Wfc = rng.normal(0, 1, (16 * 16, 16 * 16))
fc = lambda A: (A.reshape(-1) @ Wfc).reshape(16, 16)
outA2 = translate(fc(X), SHIFT)
outB2 = fc(translate(X, SHIFT))
err_fc = np.linalg.norm(outA2 - outB2) / np.linalg.norm(outA2)

print(f"卷积的平移等变误差:   {err_conv:.2e}  (≈0 → f(T x) == T f(x))")
print(f"全连接的等变误差:     {err_fc:.2e}  (≫0 → 不等变)")

# 不变性：全局最大池化把「等变」降级为「不变」
feat = conv(X)
v1 = feat.max()                      # 原图的全图最大值
v2 = translate(feat, SHIFT).max()    # 平移后再池化
v3 = conv(translate(X, SHIFT)).max() # 先平移图像再卷积再池化
print(f"池化不变误差: {abs(v1 - v2):.2e}（特征图等变，池化读数不变）")
print(f"跨路径不变误差: {abs(v1 - v3):.2e}（先平移再卷积，池化读数仍不变）")

# ViT 视角：把 patch 拉平投影成 token，注意力对 token 顺序置换等变
P = 4
patches = np.stack([X[i:i+P, j:j+P].reshape(-1)
                    for i in range(0, 16, P) for j in range(0, 16, P)])
We = rng.normal(0, .2, (P * P, 8))     # patch 线性投影 W_e
tokens = patches @ We                  # (16, 8)：每个 patch 一个 token
perm = rng.permutation(len(tokens))    # 打乱 token 顺序（无位置嵌入）
print("ViT token 数:", len(tokens), "| 打乱顺序后:", perm[:4], "...")
print("展平后 2D 邻接关系丢失，需 e_pos 补回")
\`\`\`

> 实际项目：ViT 直接用 \`timm.create_model("vit_base_patch16_224")\` 或 HuggingFace \`ViTForImageClassification\`；等变侧用 \`e3nn\`（球谐基自动求解旋转等变约束）、\`se3-transformer\`、\`mace\`/\`nequip\`（分子力场），群卷积框架 \`escnn\` 可把平移/旋转/置换统一进同一套等变张量引擎。`,
      markdownEn: `\`\`\`python
import numpy as np
from scipy.signal import convolve2d

rng = np.random.default_rng(0)
X = rng.normal(0, 1, (16, 16))          # toy "image"
K = rng.normal(0, 1, (3, 3))            # 3x3 convolution kernel
SHIFT = (2, 3)                          # translation (rows, cols)

def translate(A, s):
    """circular shift: np.roll simulates the translation operator T_g"""
    return np.roll(A, shift=s, axis=(0, 1))

# convolution (same + circular boundary so it pairs exactly with np.roll)
conv = lambda A: convolve2d(A, K, mode="same", boundary="wrap", flip=True)

# Path A: convolve first, then translate
outA = translate(conv(X), SHIFT)
# Path B: translate first, then convolve
outB = conv(translate(X, SHIFT))
err_conv = np.linalg.norm(outA - outB) / np.linalg.norm(outA)

# Control: a fully connected layer (does not commute with translation)
Wfc = rng.normal(0, 1, (16 * 16, 16 * 16))
fc = lambda A: (A.reshape(-1) @ Wfc).reshape(16, 16)
outA2 = translate(fc(X), SHIFT)
outB2 = fc(translate(X, SHIFT))
err_fc = np.linalg.norm(outA2 - outB2) / np.linalg.norm(outA2)

print(f"conv translation-equivariance error: {err_conv:.2e}  (~0 -> f(T x) == T f(x))")
print(f"fully-connected equivariance error:  {err_fc:.2e}  (>>0 -> not equivariant)")

# Invariance: global max-pool downgrades "equivariant" to "invariant"
feat = conv(X)
v1 = feat.max()                      # global max of the original
v2 = translate(feat, SHIFT).max()    # pool after translating the feature map
v3 = conv(translate(X, SHIFT)).max() # translate image, convolve, then pool
print(f"pooling-invariance error: {abs(v1 - v2):.2e} (maps equivary, the pooled read-out is fixed)")
print(f"cross-path invariance error: {abs(v1 - v3):.2e} (translate-then-convolve gives the same read-out)")

# ViT view: flatten patches, project to tokens; attention is permutation-equivariant over tokens
P = 4
patches = np.stack([X[i:i+P, j:j+P].reshape(-1)
                    for i in range(0, 16, P) for j in range(0, 16, P)])
We = rng.normal(0, .2, (P * P, 8))     # patch linear projection W_e
tokens = patches @ We                  # (16, 8): one token per patch
perm = rng.permutation(len(tokens))    # shuffle tokens (no position embedding)
print("ViT token count:", len(tokens), "| shuffled order:", perm[:4], "...")
print("2D adjacency is lost when flattened; e_pos restores it")
\`\`\`

> In practice: for ViT use \`timm.create_model("vit_base_patch16_224")\` or HuggingFace \`ViTForImageClassification\`; on the equivariant side use \`e3nn\` (spherical-harmonic bases that solve rotation-equivariance constraints automatically), \`se3-transformer\`, \`mace\`/\`nequip\` for molecular force fields, or the \`escnn\` group-convolution framework, which unifies translations, rotations, and permutations in one equivariant-tensor engine.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **视觉基础模型**：ViT 是 CLIP、DINOv2、SigLIP 等多模态与自监督视觉基座的骨干——它们拥有亿级图文对，恰好站在「归纳偏置换数据」划算的那一侧；Swin、MaxViT 用窗口注意力把二次复杂度拉回近似线性，支撑密集预测。
- **科学计算与分子模拟**：NequIP/Allegro/MACE 用旋转等变（球谐张量积）拟合势能面，数据效率比不变基线高 1–2 个数量级，让从头算精度走向生产级材料筛选；AlphaFold 的 Evoformer 与结构模块同样依赖等变几何。
- **气象与 PDE**：GraphCast/风乌类模型把等变/对称先验嵌入球面图网络与 U-Net，短临预报超过传统数值模式，靠的正是「物理对称性不靠数据学」。
- **医学影像与工业检测**：数据只有几百例时，CNN 或其等变扩展（旋转等变网络用于病理旋转不变识别）几乎总是比 ViT 划算；FCN 架构支撑任意分辨率的逐像素分割。
- **选型要点**：数据 ≥ 千万级且任务通用 → ViT 家族；数据昂贵、对称性明确（平移/旋转/置换/规范）→ 等变架构；混合方案（卷积 stem + ViT 骨干、Hybrid）是工程上常见的折中起点。`,
      markdownEn: `- **Vision foundation models**: ViT is the backbone of CLIP, DINOv2, and SigLIP — with billion-scale image–text pairs, they sit exactly on the side of the bargain where "inductive biases traded for data" pays; Swin and MaxViT pull quadratic attention back toward linear with windowing, enabling dense prediction.
- **Scientific computing and molecular simulation**: NequIP, Allegro, and MACE fit potential-energy surfaces with rotation-equivariant (spherical-harmonic tensor-product) layers, gaining 1–2 orders of magnitude in data efficiency over invariant baselines and bringing ab-initio accuracy to production materials screening; AlphaFold's Evoformer and structure module likewise lean on equivariant geometry.
- **Weather and PDEs**: GraphCast-class models embed symmetry priors into spherical graph networks and U-Nets, beating numerical baselines on medium-range forecasting precisely because physical symmetries are not left for the data to teach.
- **Medical imaging and industrial inspection**: with only hundreds of cases, CNNs or their equivariant extensions (rotation-equivariant nets for pose-invariant pathology reading) almost always beat ViT; FCN architectures underpin pixel-wise segmentation at arbitrary resolution.
- **Selection guide**: tens of millions of samples and a general task → the ViT family; expensive data and crisp symmetries (translation/rotation/permutation/gauge) → equivariant architectures; hybrids (convolutional stems under ViT backs) are the common engineering compromise.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "ve-q1",
          question: "ViT 为什么必须给 patch token 加位置嵌入？",
          options: [
            "因为 patch 像素值范围太大需要缩放",
            "因为自注意力对 token 顺序置换等变，不加位置信息模型完全无法区分空间布局",
            "因为 Softmax 需要位置参数才能归一化",
            "因为 [CLS] token 会抢占空间信息",
          ],
          correctIndex: 1,
          explanation:
            "打乱输入顺序，注意力的输出以同样方式重排而数值不变——它本身看不见顺序与空间坐标。卷积的局部性与平移对称在 ViT 里不存在，只能靠位置嵌入补回，这也是 ViT 缺乏归纳偏置的直接体现。",
        },
        {
          id: "ve-q2",
          question: "设 f 为卷积层、T 为平移，等变性 f(Tx) = T f(x) 的含义是？",
          options: [
            "先平移输入再计算，与先计算再平移输出，结果完全相同",
            "f 的输出对平移取最大值后不变",
            "f 的权重在训练结束时等于平移算子",
            "平移后的图像预测标签一定相同",
          ],
          correctIndex: 0,
          explanation:
            "等变 = 「先动后算」与「先算后动」可交换，输出随输入一起平移（特征图跟着移动）。若再接全局池化，移动量被抹掉，才升级为不变性；标签相同只是不变性成立后的推论，不是等变的定义。",
        },
        {
          id: "ve-q3",
          question: "「等变网络比通用网络省数据」的根本原因是？",
          options: [
            "等变网络的参数量总是更少",
            "对称性作为架构层面的硬约束，网络在数学上无法违反它，不必从数据中统计学习",
            "等变网络不需要反向传播",
            "等变网络自动做数据增广",
          ],
          correctIndex: 1,
          explanation:
            "普通网络要靠成倍样本（或等变增广）逼近「对变换不敏感」，解空间里仍充满违反对称性的候选；等变约束直接把假设空间切到对称子空间内，泛化界与样本需求同时受益。参数不一定更少（等变基往往更贵），但每一比特的数据都用在自由度上。",
        },
      ],
      quizEn: [
        {
          id: "ve-q1",
          question: "Why must ViT add positional embeddings to patch tokens?",
          options: [
            "Because patch pixel values are too large and need rescaling",
            "Because self-attention is permutation-equivariant over tokens, so without positional information the model cannot distinguish spatial layouts at all",
            "Because Softmax needs a position parameter to normalize",
            "Because the [CLS] token would otherwise absorb spatial information",
          ],
          correctIndex: 1,
          explanation:
            "Shuffle the input and attention's outputs shuffle identically with unchanged values — it is blind to order and coordinates by construction. Convolution's locality and translation symmetry are absent in ViT and must be restored through position embeddings, a direct symptom of its missing inductive biases.",
        },
        {
          id: "ve-q2",
          question: "For a convolution layer f and a translation T, what does the equivariance equation f(Tx) = T f(x) mean?",
          options: [
            "Translating the input then computing gives exactly the same result as computing then translating the output",
            "f's output becomes invariant after taking a maximum over translations",
            "f's weights equal the translation operator at convergence",
            "A translated image is guaranteed to get the same predicted label",
          ],
          correctIndex: 0,
          explanation:
            "Equivariance means \"move-then-compute = compute-then-move\": the output shifts along with the input (feature maps follow the shift). Only after global pooling does the shift get erased and invariance emerge; equal labels are a downstream consequence of invariance, not the definition of equivariance.",
        },
        {
          id: "ve-q3",
          question: "What is the fundamental reason equivariant networks need less data than generic networks?",
          options: [
            "Equivariant networks always have fewer parameters",
            "Symmetry is a hard architectural constraint the network cannot violate mathematically, so it never has to be learned statistically from data",
            "Equivariant networks skip backpropagation",
            "Equivariant networks perform data augmentation automatically",
          ],
          correctIndex: 1,
          explanation:
            "A generic net needs abundant samples (or equivariant augmentation) to approach transformation-insensitivity, and its hypothesis space stays full of symmetry-violating candidates; the equivariant constraint cuts the space down to the symmetric subspace, improving both sample needs and generalization. Parameters are not necessarily fewer (equivariant bases can cost more) — but every bit of data is spent on genuine degrees of freedom.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "ViT 把图像变成 token 序列：$x_i=\\mathrm{flatten}(P_i)W_e+e_{pos}^{(i)}$ 加 [CLS]，后接标准 Transformer；注意力置换等变，位置全靠嵌入补回。",
        "放弃局部性与平移等变后需大数据回本：小数据输给 ResNet，JFT-17M 级才反超；DeiT 用增广/蒸馏配方缓解，复杂度 $O(N^2D)$ 对比 CNN 的 $O(HWC^2K^2)$。",
        "等变 $f(T_gx)=\\tilde T_gf(x)$ / 不变 $f(T_gx)=f(x)$ 一张定义；卷积平移等变、全局池化转不变、GNN 置换等变、e3nn 旋转等变，全是同一交换图约束的实例。",
        "等变线性层定理：与群作用可交换的线性映射 = 群卷积；CNN/GNN/球谐网络是一张分类表上的条目。对称性写进架构是逻辑必然，写进数据是统计倾向——科学数据昂贵处，等变以数据效率胜出（力场、FCN、AlphaFold、气象）。",
      ],
      itemsEn: [
        "ViT turns images into token sequences — $x_i=\\mathrm{flatten}(P_i)W_e+e_{pos}^{(i)}$ plus [CLS] — and runs a standard Transformer; attention is permutation-equivariant, so position exists only through embeddings.",
        "Trading away locality and translation equivariance must be repaid with scale: it loses to ResNet on small data and only overtakes it at JFT-17M scale; DeiT mitigates with augmentation/distillation recipes; complexity $O(N^2D)$ versus the CNN's $O(HWC^2K^2)$.",
        "One-line definitions: equivariant $f(T_gx)=\\tilde T_gf(x)$, invariant $f(T_gx)=f(x)$; convolution is translation-equivariant, global pooling turns it invariant, GNNs are permutation-equivariant, e3nn nets are rotation-equivariant — all instances of one commuting-square constraint.",
        "The equivariant-linear-layer theorem: linear maps commuting with a group action are group convolutions, so CNNs, GNNs, and spherical nets are entries of a single classification table. Symmetry in the architecture is a logical necessity; in the data only a statistical tendency — and where scientific data is precious (force fields, FCNs, AlphaFold, weather), equivariance wins on data efficiency.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课建立在 CNN 的权值共享（平移等变的工程表述）与 Transformer 的注意力（置换等变的序列机器）之上；图神经网络一课的置换等变聚合是等变理论最易读的入口，其过平滑与 READOUT 概念与 ViT 的 [CLS]/池化对照阅读；矩阵特征值与线性代数提供群表示的语言（表示即「群元素到可逆线性变换的同态」）。位置编码的演进（正弦 → 可学习 → RoPE/2D）在多模态与 LLM 课程继续出现。",
      markdownEn:
        "The course builds on CNN weight sharing (translation equivariance in engineering dress) and Transformer attention (permutation equivariance over sequences); the GNN lesson's permutation-equivariant aggregation is the most approachable door into equivariance theory, and its over-smoothing/READOUT concepts pair well with ViT's [CLS]/pooling; eigenvalues and linear algebra supply the language of representations (a representation is a homomorphism from group elements to invertible linear maps). The evolution of position encodings (sinusoidal → learned → RoPE/2D) continues in the multimodal and LLM courses.",
      relatedCourses: ["cnn", "transformer", "gnn-mpnn"],
      relatedNodes: ["arch-cnn", "arch-transformer", "arch-gnn", "arch-attention", "math-linear-algebra", "ai-positional-encoding", "ai-multimodal"],
    },
  ],
};
