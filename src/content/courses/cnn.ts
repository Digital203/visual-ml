import type { Course } from "@/lib/types";

export const cnnCourse: Course = {
  slug: "cnn",
  moduleId: "dl-architectures",
  order: 7,
  title: "Convolutional Neural Network",
  titleZh: "卷积神经网络",
  tagline: "用局部感受野与权值共享提取图像的空间特征",
  taglineEn: "Extract spatial features from images with local receptive fields and weight sharing",
  description:
    "理解卷积如何用一个小窗口扫描整张图像提取特征，感受野、步幅、填充、池化如何塑造特征图，以及为什么这种结构特别适合图像。",
  descriptionEn:
    "Understand how convolution slides a small window over an image to extract features, how receptive fields, stride, padding and pooling shape the feature maps, and why this architecture suits images so well.",
  difficulty: "intermediate",
  estimatedMinutes: 35,
  nodeIds: ["arch-cnn"],
  prerequisites: ["backpropagation", "math-matrix-multiplication"],
  widgets: ["cnn-explorer"],
  accent: "#e0662a",
  glyph: "▦",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "理解卷积运算的数学定义，并能计算给定卷积核在一小块输入上的输出。",
        "解释「局部连接」与「权值共享」为何比全连接更适合图像。",
        "掌握输出特征图尺寸公式 $H_{out} = \\lfloor (H - K + 2P)/S \\rfloor + 1$。",
        "理解池化、感受野与多层堆叠如何逐级提取从边缘到语义的层级特征。",
      ],
      itemsEn: [
        "Understand the mathematical definition of the convolution operation and compute the output of a given kernel on a small input patch.",
        "Explain why local connectivity and weight sharing fit images better than fully connected layers.",
        "Master the output feature-map size formula $H_{out} = \\lfloor (H - K + 2P)/S \\rfloor + 1$.",
        "Understand how pooling, receptive fields and stacked layers progressively extract hierarchical features, from edges to semantics.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要 CNN？",
      markdown: `如果把一张 $224 \\times 224 \\times 3$ 的彩色图像展平成向量输入全连接网络，输入层就有 15 万个神经元；仅第一层 1000 个隐藏单元就需要 **1.5 亿参数**——不仅计算爆炸，而且完全丢失了像素的空间排列信息。

图像有两个强先验，CNN 恰好把它们编码进结构：

1. **局部性（locality）**：相邻像素关系紧密，边缘、纹理等特征只依赖一小块区域，不需要每个神经元看整张图。
2. **平移不变性 / 权值共享（weight sharing）**：同一个卷积核（例如「竖直边缘检测器」）扫过整张图像，左上角的边缘和右下角的边缘用**同一组参数**检测。同一个特征无论出现在哪里都应被识别。

结果：参数量大幅减少（一个 $3\\times3$ 卷积核只有 9 个权重加 1 个偏置，不受图像尺寸影响），且对平移更鲁棒。自 2012 年 AlexNet 在 ImageNet 上一战成名以来，CNN 成为计算机视觉的基石，也被广泛用于生物医学成像、蛋白质结构图、分子性质预测等领域。`,
      markdownEn: `Flatten a $224 \\times 224 \\times 3$ color image into a vector and feed a fully connected network, and the input layer alone has 150,000 neurons; just **150 million parameters** are needed for a first hidden layer of 1000 units — the compute explodes, and the spatial layout of the pixels is thrown away entirely.

Images carry two strong priors, and CNNs encode both directly into their structure:

1. **Locality**: neighbouring pixels are tightly related. Features such as edges and textures depend only on a small patch, so no neuron needs to see the whole image.
2. **Translation invariance / weight sharing**: one kernel (say, a "vertical edge detector") slides over the whole image; an edge in the top-left and an edge in the bottom-right are detected with **the same parameters**. A feature should be recognised wherever it appears.

The result: far fewer parameters (a $3\\times3$ kernel has just 9 weights plus 1 bias, independent of image size) and much greater robustness to translation. Since AlexNet's breakthrough on ImageNet in 2012, CNNs have been the cornerstone of computer vision, and they are widely used in biomedical imaging, protein structure maps, molecular property prediction, and more.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把卷积想成拿一个**小放大镜（卷积核）**在图像上从左上到右下滑动：

- 每到一处，把放大镜覆盖的小窗口与核**逐元素相乘再求和**，得到输出特征图上的一个数；
- 核的权重是学出来的：检测竖直边缘的核、检测水平边缘的核、检测特定颜色的核……都在训练中自动形成；
- 同一张图经过多个不同的核，就得到多张特征图，每张刻画某种模式出现在哪些位置。

**直觉类比**：卷积核像一个「用特定纹理盖章的印章」——它会在每个局部位置回答「这里和我的图案有多像？」。得到的特征图就是这个印章在整张图上的响应热力图。

**层级结构**：第一层卷积核学到的是边缘、角点、色块；第二层能在边缘的基础上组合出纹理与简单形状；更深层组合成物体部件乃至整个物体。**局部感受野逐层叠加 → 全局理解**。

**池化的作用**：在一个小范围内取最大值或平均值，让特征图变小、保留最强的响应，从而获得轻微的平移不变性并减少计算量。`,
      markdownEn: `Think of convolution as sliding a **small magnifying glass (the kernel)** over the image, from top-left to bottom-right:

- At each position, the window under the glass is multiplied **elementwise with the kernel and summed**, producing one number in the output feature map;
- The kernel weights are learned: a kernel that detects vertical edges, one that detects horizontal edges, one that responds to a particular colour... all emerge automatically during training;
- Running many different kernels over the same image yields many feature maps, each describing where a certain pattern occurs.

**Intuitive analogy**: a kernel is like a "stamp imprinted with a specific texture" — at every local position it answers "how much does this patch look like my pattern?". The resulting feature map is a response heatmap of that stamp over the whole image.

**Hierarchical structure**: first-layer kernels learn edges, corners, and colour blobs; the second layer composes textures and simple shapes out of edges; deeper layers assemble object parts and eventually whole objects. **Local receptive fields stack up layer by layer → global understanding**.

**What pooling does**: take the maximum or average over a small region, shrinking the feature map while keeping the strongest responses — this yields mild translation invariance and cuts computation.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**卷积核（Kernel / Filter）**：大小为 $K_h \\times K_w$ 的小权重矩阵，在输入上滑动并做加权求和 + 偏置。",
        "**步幅（Stride）**：每次滑动的像素数；步幅越大，输出特征图越小。",
        "**填充（Padding）**：在输入边界补零（same padding）或边缘镜像，以控制输出尺寸，避免边缘信息过快丢失。",
        "**感受野（Receptive Field）**：输出特征图上一个单元「看到」的输入区域；堆叠卷积层层增大。",
        "**通道（Channel）**：每个卷积核输出一个通道的特征图；多个核并行产生多通道。",
        "**池化（Pooling）**：最大池化 / 平均池化，在局部窗口内聚合，降采样并提供平移不变性。",
        "**现代变体**：$1\\times1$ 卷积（信道混合与升降维）、深度可分离卷积（MobileNet 高效结构）、残差连接（ResNet 训练很深的网络）。",
      ],
      itemsEn: [
        "**Kernel / Filter**: a small weight matrix of size $K_h \\times K_w$ that slides over the input, computing a weighted sum plus a bias.",
        "**Stride**: the number of pixels the kernel moves per step; a larger stride gives a smaller feature map.",
        "**Padding**: zero-padding (same padding) or mirroring the border to control the output size and stop edge information from vanishing too fast.",
        "**Receptive Field**: the input region that a single unit in the output feature map can see; it grows as convolution layers stack up.",
        "**Channel**: each kernel produces one feature map channel; many kernels in parallel produce many channels.",
        "**Pooling**: max pooling / average pooling aggregates within a local window, downsampling and providing translation invariance.",
        "**Modern variants**: $1\\times1$ convolution (channel mixing, up/down-projection), depthwise separable convolution (the efficient MobileNet design), residual connections (ResNet, for training very deep networks).",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 互相关与卷积

在深度学习框架中「卷积」实际实现的是**互相关（cross-correlation）**：对输入 $X$ 与核 $W$，输出

$$(X * W)[i, j] = \\sum_{m=0}^{K_h-1} \\sum_{n=0}^{K_w-1} X[i\\cdot S + m,\\; j\\cdot S + n] \\cdot W[m, n] + b$$

（信号处理中的严格卷积还要先翻转核，但对学习到的权重而言两者等价，因此框架间通用互相关。）

多通道输入 $X \\in \\mathbb{R}^{C_{in} \\times H \\times W}$，核 $W \\in \\mathbb{R}^{C_{in} \\times K_h \\times K_w}$，输出是对 $C_{in}$ 求和的二维特征图；用 $C_{out}$ 个核就得到 $C_{out}$ 张特征图。

### 2. 输出尺寸公式

设输入高 $H$、核大小 $K$、填充 $P$、步幅 $S$，则输出高为：

$$H_{out} = \\left\\lfloor \\frac{H + 2P - K}{S} \\right\\rfloor + 1$$

**例**：$H = 5, K = 3, P = 1, S = 1$ ⇒ $H_{out} = \\lfloor (5+2-3)/1\\rfloor + 1 = 5$，即「same padding」保持尺寸不变。若 $S = 2$，则 $H_{out} = 3$（向下取整）。

### 3. 参数量对比

- **卷积层**（$C_{in} \\to C_{out}$，核 $K\\times K$）：$C_{out} \\cdot (C_{in} \\cdot K^2 + 1)$ 个参数，**与特征图尺寸无关**。
- **全连接层**（输入 $N$ 到输出 $M$）：$N \\cdot M + M$ 个参数，随 $N$ 线性爆炸。

例如 $3\\times3$ 卷积将 3 通道变为 64 通道：$64\\times(3\\times9+1) = 1792$ 个参数——相比全连接少几个数量级。

### 4. 反向传播仍适用

卷积层只是线性运算（卷积）加逐元素激活，可写成稀疏的 Toeplitz 矩阵乘法。梯度：

- 对核 $W$ 的梯度：$\\frac{\\partial L}{\\partial W[m,n]} = \\sum_{i,j} \\frac{\\partial L}{\\partial Y[i,j]}\\cdot X[iC+m, jC+n]$（即输入与输出梯度的卷积）；
- 对输入 $X$ 的梯度：$\\frac{\\partial L}{\\partial X}$ 由输出梯度与**翻转的核**做「转置卷积」得到。

所有梯度都能用矩阵运算高效实现（转置卷积 / 矩阵乘），沿用上一课的反向传播框架。

### 5. 感受野递推

第 $l$ 层感受野大小 $r_l$ 与跳跃步长 $j_l$：

$$r_l = r_{l-1} + (K_l - 1)\\cdot j_{l-1}, \\qquad j_l = j_{l-1} \\cdot S_l$$

因此多层小核（如连续 $3\\times3$）可以以更少参数达到与大核相同的感受野（两次 $3\\times3$ 的感受野是 $5\\times5$，但参数 $18C^2$ 对 $25C^2$，且多了一次非线性）。这是 VGG 等网络的核心观测。`,
      markdownEn: `### 1. Cross-correlation vs convolution

What deep learning frameworks call "convolution" is actually **cross-correlation**: for input $X$ and kernel $W$, the output is

$$(X * W)[i, j] = \\sum_{m=0}^{K_h-1} \\sum_{n=0}^{K_w-1} X[i\\cdot S + m,\\; j\\cdot S + n] \\cdot W[m, n] + b$$

(Signal processing's strict convolution flips the kernel first, but the two are equivalent for learned weights, so frameworks universally use cross-correlation.)

For multi-channel input $X \\in \\mathbb{R}^{C_{in} \\times H \\times W}$ and kernel $W \\in \\mathbb{R}^{C_{in} \\times K_h \\times K_w}$, the output is a 2D feature map summed over $C_{in}$; using $C_{out}$ kernels gives $C_{out}$ feature maps.

### 2. Output size formula

With input height $H$, kernel size $K$, padding $P$ and stride $S$, the output height is:

$$H_{out} = \\left\\lfloor \\frac{H + 2P - K}{S} \\right\\rfloor + 1$$

**Example**: $H = 5, K = 3, P = 1, S = 1$ ⇒ $H_{out} = \\lfloor (5+2-3)/1\\rfloor + 1 = 5$ — "same padding" keeps the size unchanged. With $S = 2$, $H_{out} = 3$ (floor division).

### 3. Parameter count comparison

- **Convolution layer** ($C_{in} \\to C_{out}$, kernel $K\\times K$): $C_{out} \\cdot (C_{in} \\cdot K^2 + 1)$ parameters — **independent of feature-map size**.
- **Fully connected layer** ($N$ inputs to $M$ outputs): $N \\cdot M + M$ parameters, exploding linearly with $N$.

For example, a $3\\times3$ convolution taking 3 channels to 64 channels: $64\\times(3\\times9+1) = 1792$ parameters — orders of magnitude fewer than a fully connected layer.

### 4. Backpropagation still applies

A convolution layer is just a linear operation (convolution) plus an elementwise activation, and can be written as a sparse Toeplitz matrix multiplication. Gradients:

- Gradient w.r.t. the kernel $W$: $\\frac{\\partial L}{\\partial W[m,n]} = \\sum_{i,j} \\frac{\\partial L}{\\partial Y[i,j]}\\cdot X[iC+m, jC+n]$ (a convolution of the input with the output gradients);
- Gradient w.r.t. the input $X$: $\\frac{\\partial L}{\\partial X}$ comes from a "transposed convolution" of the output gradients with the **flipped kernel**.

All gradients are implemented efficiently with matrix operations (transposed convolution / matmul), reusing the backpropagation framework from the previous course.

### 5. Receptive-field recursion

For layer $l$ with receptive field size $r_l$ and jump stride $j_l$:

$$r_l = r_{l-1} + (K_l - 1)\\cdot j_{l-1}, \\qquad j_l = j_{l-1} \\cdot S_l$$

So stacks of small kernels (e.g. consecutive $3\\times3$) reach the same receptive field as one big kernel with fewer parameters (two $3\\times3$ layers give a $5\\times5$ receptive field, with $18C^2$ parameters vs $25C^2$, plus an extra nonlinearity). This is the core observation behind networks like VGG.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `下方的 CNN Convolution Explorer 把卷积过程可视化：

- **左侧输入网格**：一张手工构造的灰度小图像（如边缘、角、棋盘、圆点等图案）。
- **卷积核**：你可以切换预设核（竖直/水平/对角边缘、拉普拉斯等）或直接编辑每个权重，观察响应如何变化。
- **右侧特征图**：每个格子的颜色表示该位置窗口与核的响应强度——亮色代表「匹配度」高。
- 调整步幅与填充，看看输出尺寸如何遵循 $H_{out} = \\lfloor(H + 2P - K)/S\\rfloor + 1$ 的公式变化。

**要特别留意**：
- 竖直边缘核（左右差分）对竖直方向的明暗分界线响应最强；
- 核是**同一个**权重扫过所有位置——这正是「权值共享」的含义；
- 把窗口逐格移动，特征图就一格一格被「算出来」。`,
      markdownEn: `The CNN Convolution Explorer below visualises the convolution process:

- **Left input grid**: a hand-built small grayscale image (patterns such as edges, corners, checkerboards, dots).
- **Kernel**: switch between preset kernels (vertical/horizontal/diagonal edges, Laplacian, etc.) or edit each weight directly and watch the response change.
- **Right feature map**: each cell's colour encodes the response strength between the window at that position and the kernel — brighter means a better "match".
- Change stride and padding and see how the output size follows the formula $H_{out} = \\lfloor(H + 2P - K)/S\\rfloor + 1$.

**Pay special attention to**:
- The vertical-edge kernel (a left-right difference) responds most strongly to vertical light/dark boundaries;
- The kernel is **one single set** of weights sweeping every position — that is exactly what "weight sharing" means;
- Move the window cell by cell and the feature map is "computed" cell by cell.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "cnn-explorer",
      markdown:
        "打开 CNN Convolution Explorer：选择不同图案与卷积核，观察特征图的变化；尝试编辑核权重，预测输出后再验证；最后切换「最大池化」视图体验降采样效果。",
      markdownEn:
        "Open the CNN Convolution Explorer: pick different patterns and kernels and watch the feature map change; try editing the kernel weights, predict the output, then check yourself; finally switch to the max-pooling view to feel what downsampling does.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `用 NumPy 实现一个简单二维卷积（互相关），再展示 PyTorch 的等价写法：

\`\`\`python
import numpy as np

def conv2d(image, kernel, padding=0, stride=1):
    """image: (H, W)  二维单通道；kernel: (K, K)"""
    if padding > 0:
        image = np.pad(image, padding, mode="constant")
    H, W = image.shape
    K = kernel.shape[0]
    out_h = (H - K) // stride + 1
    out_w = (W - K) // stride + 1
    out = np.zeros((out_h, out_w))
    for i in range(out_h):
        for j in range(out_w):
            window = image[i*stride:i*stride+K, j*stride:j*stride+K]
            out[i, j] = np.sum(window * kernel)   # 逐元素乘再求和
    return out

# 5x5 图像中的一条竖直边缘
img = np.array([
    [0, 0, 1, 1, 1],
    [0, 0, 1, 1, 1],
    [0, 0, 1, 1, 1],
    [0, 0, 1, 1, 1],
    [0, 0, 1, 1, 1],
], dtype=float)

# 竖直边缘检测核 (Sobel)
kx = np.array([[-1, 0, 1],
               [-2, 0, 2],
               [-1, 0, 1]], dtype=float)

feature = conv2d(img, kx, padding=1)
print(np.round(feature, 1))
# 在竖直分界所在列附近响应最强

# PyTorch 等价: conv = nn.Conv2d(1, 1, kernel_size=3, padding=1)
# 卷积核权重是 nn.Parameter，训练时自动学习
\`\`\`

> 实际网络常用 $3\\times3$ 小核 + ReLU + 最大池化 的重复单元（VGG 风格），并用残差连接（ResNet）训练很深的网络。`,
      markdownEn: `A simple 2D convolution (cross-correlation) in NumPy, followed by the equivalent PyTorch formulation:

\`\`\`python
import numpy as np

def conv2d(image, kernel, padding=0, stride=1):
    """image: (H, W)  a 2D single-channel image; kernel: (K, K)"""
    if padding > 0:
        image = np.pad(image, padding, mode="constant")
    H, W = image.shape
    K = kernel.shape[0]
    out_h = (H - K) // stride + 1
    out_w = (W - K) // stride + 1
    out = np.zeros((out_h, out_w))
    for i in range(out_h):
        for j in range(out_w):
            window = image[i*stride:i*stride+K, j*stride:j*stride+K]
            out[i, j] = np.sum(window * kernel)   # elementwise multiply, then sum
    return out

# A vertical edge in a 5x5 image
img = np.array([
    [0, 0, 1, 1, 1],
    [0, 0, 1, 1, 1],
    [0, 0, 1, 1, 1],
    [0, 0, 1, 1, 1],
    [0, 0, 1, 1, 1],
], dtype=float)

# Vertical edge detection kernel (Sobel)
kx = np.array([[-1, 0, 1],
               [-2, 0, 2],
               [-1, 0, 1]], dtype=float)

feature = conv2d(img, kx, padding=1)
print(np.round(feature, 1))
# Strongest response near the column where the vertical boundary lies

# PyTorch equivalent: conv = nn.Conv2d(1, 1, kernel_size=3, padding=1)
# The kernel weights are nn.Parameter, learned automatically during training
\`\`\`

> Real networks often repeat the unit $3\\times3$ small kernel + ReLU + max pooling (VGG style), and use residual connections (ResNet) to train very deep networks.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **医学影像分析**：CT/MRI/病理切片的病灶检测与分割（U-Net 等），是临床 AI 最成熟的落地场景之一。
- **生物信息学**：一维卷积用于 DNA 序列的基序（motif）识别、蛋白质序列特征提取。
- **分子与材料**：等变卷积 / SchNet 等图卷积网络从原子坐标预测性质，服务于分子设计与药物发现。
- **工业视觉**：缺陷检测、OCR、安防监控、自动驾驶感知中的目标检测与语义分割。
- **科学图像**：天文图像分类、显微镜图像中的细胞计数与表型分类、冷冻电镜密度图分析。
- **效率演进**：深度可分离卷积（MobileNet）、神经架构搜索（NAS）使 CNN 能运行在移动设备上。`,
      markdownEn: `- **Medical imaging**: lesion detection and segmentation in CT/MRI/pathology slides (U-Net and friends) — one of the most mature clinical AI deployments.
- **Bioinformatics**: 1D convolutions for motif recognition in DNA sequences and feature extraction from protein sequences.
- **Molecules and materials**: equivariant convolution / SchNet and other graph convolutional networks predict properties from atomic coordinates, serving molecular design and drug discovery.
- **Industrial vision**: defect detection, OCR, surveillance, and the object detection and semantic segmentation behind autonomous driving perception.
- **Scientific imagery**: astronomical image classification, cell counting and phenotyping in microscopy images, cryo-EM density map analysis.
- **Efficiency advances**: depthwise separable convolution (MobileNet) and neural architecture search (NAS) let CNNs run on mobile devices.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "cnn-q1",
          question: "输入特征图尺寸为 32×32，使用 5×5 卷积核、步幅 1、填充 0，输出尺寸是多少？",
          options: ["32×32", "28×28", "27×27", "16×16"],
          correctIndex: 1,
          explanation:
            "H_out = (32 − 5 + 2·0)/1 + 1 = 28。若 padding=2，则输出 32×32（same padding）。",
        },
        {
          id: "cnn-q2",
          question: "相比全连接层，卷积层在图像上最核心的两大优势是？",
          options: [
            "局部连接与权值共享",
            "卷积层可以自动降低学习率",
            "卷积层一定是线性的且无需激活函数",
            "卷积层不需要反向传播",
          ],
          correctIndex: 0,
          explanation:
            "每个输出只连接局部感受野（局部连接），同一个核在整张图上共享（权值共享）——参数量与图像尺寸无关且具备平移等变/不变的归纳偏置。",
        },
        {
          id: "cnn-q3",
          question: "最大池化（Max Pooling）层的主要作用不包括？",
          options: [
            "降低特征图的空间尺寸，减少计算量",
            "保留局部最强响应，带来一定的平移不变性",
            "拥有大量需要训练的参数",
            "参与反向传播（梯度只流向最大值位置）",
          ],
          correctIndex: 2,
          explanation:
            "池化没有可训练参数；它按固定规则聚合（最大值或均值）。反向传播时，梯度只流向最大池化窗口中取得最大值的那个位置。",
        },
        {
          id: "cnn-q4",
          question: "为什么不同卷积核会产生不同的特征图？",
          options: [
            "因为每个核有权重不同的参数，对同一局部窗口做加权求和的模式不同",
            "因为卷积核会在不同图像上随机改变",
            "因为特征图的颜色代表图像原色",
            "因为卷积核的位置决定了输入通道数量",
          ],
          correctIndex: 0,
          explanation:
            "核的权重模式（学出来的）决定它响应什么模式：边缘方向、纹理、色块等；多个核并行 → 多张特征图，各刻画一种模式的出现位置与强度。",
        },
      ],
      quizEn: [
        {
          id: "cnn-q1",
          question:
            "The input feature map is 32×32, the kernel is 5×5, stride 1, padding 0. What is the output size?",
          options: ["32×32", "28×28", "27×27", "16×16"],
          correctIndex: 1,
          explanation:
            "H_out = (32 − 5 + 2·0)/1 + 1 = 28. With padding=2 the output would be 32×32 (same padding).",
        },
        {
          id: "cnn-q2",
          question:
            "Compared with a fully connected layer, what are the two core advantages of a convolution layer on images?",
          options: [
            "Local connectivity and weight sharing",
            "Convolution layers automatically lower the learning rate",
            "Convolution layers are necessarily linear and need no activation function",
            "Convolution layers need no backpropagation",
          ],
          correctIndex: 0,
          explanation:
            "Each output connects only to its local receptive field (local connectivity), and one kernel is shared across the whole image (weight sharing) — the parameter count is independent of image size, and the layer carries a translation-equivariant/invariant inductive bias.",
        },
        {
          id: "cnn-q3",
          question: "Which of the following is NOT a primary role of a max pooling layer?",
          options: [
            "Shrink the spatial size of the feature map and cut computation",
            "Keep the strongest local response, giving some translation invariance",
            "Own a large number of parameters that must be trained",
            "Take part in backpropagation (gradient flows only to the maximum position)",
          ],
          correctIndex: 2,
          explanation:
            "Pooling has no trainable parameters; it aggregates by a fixed rule (max or mean). During backpropagation the gradient flows only to the position that achieved the maximum inside each pooling window.",
        },
        {
          id: "cnn-q4",
          question: "Why do different kernels produce different feature maps?",
          options: [
            "Each kernel has its own learned weights, so the weighted-sum pattern it applies to the same local window differs",
            "Kernels randomly change from image to image",
            "The colours in a feature map represent the original image colours",
            "The kernel position determines the number of input channels",
          ],
          correctIndex: 0,
          explanation:
            "A kernel's (learned) weight pattern decides which pattern it responds to: edge orientation, texture, colour blobs, and so on. Many kernels in parallel → many feature maps, each recording where and how strongly one pattern occurs.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "卷积层用局部窗口（核）在输入上滑动做加权求和，实现局部连接与权值共享。",
        "输出尺寸 $H_{out}=\\lfloor(H+2P-K)/S\\rfloor+1$；参数量 $C_{out}(C_{in}K^2+1)$，与特征图尺寸无关。",
        "池化降采样并提供轻微平移不变性；堆叠卷积与池化逐层扩大感受野，形成从边缘到部件的层级特征。",
        "反向传播对卷积同样成立：核梯度 = 输入与输出梯度的卷积；转置卷积可用于上采样。",
      ],
      itemsEn: [
        "A convolution layer slides a local window (the kernel) over the input computing weighted sums — local connectivity and weight sharing.",
        "Output size $H_{out}=\\lfloor(H+2P-K)/S\\rfloor+1$; parameter count $C_{out}(C_{in}K^2+1)$, independent of feature-map size.",
        "Pooling downsamples and gives mild translation invariance; stacking convolutions and pools enlarges the receptive field layer by layer, building hierarchical features from edges to parts.",
        "Backpropagation holds for convolution too: the kernel gradient is the convolution of input with output gradients; transposed convolution can be used for upsampling.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "CNN 的反向传播沿用已学的链式法则框架；将图像切块并用注意力替代卷积的思路引出 Vision Transformer；图卷积 / 等变网络把卷积思想推广到非欧数据。",
      markdownEn:
        "Backpropagation for CNNs reuses the chain-rule framework you already know; cutting images into patches and replacing convolution with attention leads to the Vision Transformer; graph convolution / equivariant networks generalise the convolution idea to non-Euclidean data.",
      relatedCourses: ["transformer"],
      relatedNodes: ["arch-vit", "arch-gnn", "arch-equivariant"],
    },
  ],
};
