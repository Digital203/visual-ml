import type { Course } from "@/lib/types";

export const neuralNetworkCourse: Course = {
  slug: "neural-network",
  moduleId: "dl-fundamentals",
  order: 5,
  title: "Neural Network",
  titleZh: "神经网络",
  tagline: "从单个神经元到多层感知机：用非线性堆叠逼近复杂函数",
  taglineEn:
    "From a single neuron to the MLP: approximating complex functions by stacking nonlinearity",
  description:
    "从神经元、激活函数到前向传播与损失函数，理解多层感知机如何表示复杂的非线性边界，并在 Neural Network Playground 中亲手训练网络。",
  descriptionEn:
    "From neurons and activation functions to forward propagation and loss functions, understand how an MLP represents complex nonlinear boundaries — then train a network yourself in the Neural Network Playground.",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  nodeIds: ["dl-ann", "dl-forward-prop", "dl-activations"],
  prerequisites: ["logistic-regression", "math-matrix-multiplication"],
  widgets: ["nn-playground", "overfit-playground"],
  accent: "#7a3fc4",
  glyph: "✦",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "理解人工神经元「加权求和 + 激活函数」的计算过程，以及它与逻辑回归、感知机的关系。",
        "解释激活函数为什么必不可少（非线性能力），并比较 ReLU、Tanh、Sigmoid 的性质。",
        "能够用矩阵形式写出多层感知机（MLP）的前向传播公式。",
        "理解输出层 sigmoid 与二元交叉熵的搭配，以及为什么网络可以学习非线性决策边界。",
      ],
      itemsEn: [
        "Understand the artificial neuron's computation — weighted sum plus activation function — and its relation to logistic regression and the perceptron.",
        "Explain why activation functions are indispensable (nonlinear capacity), and compare the properties of ReLU, Tanh, and Sigmoid.",
        "Write the forward propagation formulas of a multi-layer perceptron (MLP) in matrix form.",
        "Understand the pairing of an output-layer sigmoid with binary cross-entropy, and why the network can learn nonlinear decision boundaries.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要神经网络？",
      markdown: `逻辑回归、线性 SVM 的决策边界都是**直线**。但现实问题常常是非线性的：

- 二维平面上，**异或（XOR）**两类点呈对角分布，**不存在任何一条直线**能分开它们——这是早期的「感知机之困」；
- 同心圆、双月、螺旋等经典数据集同样需要弯曲的决策边界；
- 图像中的物体、语音、分子结构，其输入到输出的映射高度复杂，难以手工设计特征。

神经网络的答案是：**把许多简单非线性单元堆叠起来，就能拼出任意复杂的函数。**

单层网络学一条直线，两层网络可以把直线组合成凸多边形区域，更深的网络可以表示越来越精细的形状。这就是为什么说「深度」学习：**深度带来表达的层级性**。

> 理论上，一个足够宽的单隐藏层网络就能逼近任意连续函数（万能逼近定理）；但实践中深而窄的结构通常更高效地学习特征层级。`,
      markdownEn: `Logistic regression and linear SVMs have **straight lines** as decision boundaries. Real problems are often nonlinear:

- On a 2-D plane, in **XOR** the two classes sit on a diagonal, and **no single straight line** can separate them — the classic "perceptron dilemma" of the early days;
- Classic datasets such as concentric circles, two moons, and spirals likewise require curved decision boundaries;
- For objects in images, speech, and molecular structures, the input-to-output mapping is highly complex, and hand-designing features is hard.

The neural network's answer: **stack many simple nonlinear units and you can assemble arbitrarily complex functions.**

A single layer learns one straight line; two layers can combine lines into convex polygonal regions; deeper networks can represent ever more intricate shapes. That is why we say "*deep*" learning: **depth gives representation its hierarchy**.

> In theory, a single hidden layer that is wide enough can approximate any continuous function (universal approximation theorem); in practice, deep and narrow structures usually learn feature hierarchies more efficiently.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**一个神经元**做的事情可以分两步：

1. 看输入：把特征按权重加权求和再加上偏置，得到 $z = \\sum_i w_i x_i + b$。这衡量了输入「落在某一侧的程度」。
2. 做反应：把 $z$ 送进**激活函数** $\\sigma$。ReLU 的回答像「如果 $z>0$ 就原样通过，否则闭嘴」；Sigmoid 的回答像「在 0 附近平滑地切换从 0 到 1」。

**为什么需要非线性激活？** 如果没有它，两层线性变换叠在一起 $W_2(W_1 x) = (W_2 W_1)x$ 仍然只是一个线性变换——叠多少层都白费。非线性激活让网络能「弯折」空间。

**一个隐藏层做的事情**：假设每个隐藏神经元都学到一个「区域检测器」——比如「$x_1$ 大于某个阈值且 $x_2$ 小于某个阈值时激活」——输出神经元再把这些区域加权求和，就得到一个由多个直线拼成的边界。在 Playground 中：**宽度越大、层数越多，能拼出的形状越复杂**。

训练过程则是：前向计算预测 → 损失函数衡量误差 → 反向传播求梯度 → 梯度下降更新权重（下一课详细讲）。`,
      markdownEn: `**A single neuron** does its job in two steps:

1. Look at the inputs: take a weighted sum of the features and add a bias, giving $z = \\sum_i w_i x_i + b$. This measures "how far the input falls to one side".
2. React: feed $z$ into an **activation function** $\\sigma$. ReLU answers "if $z>0$ pass it through unchanged, otherwise stay silent"; Sigmoid answers "switch smoothly from 0 to 1 near 0".

**Why nonlinear activations?** Without them, two stacked linear maps $W_2(W_1 x) = (W_2 W_1)x$ are still just one linear map — stacking any number of layers is wasted. Nonlinear activations let the network "bend" space.

**What one hidden layer does**: suppose each hidden neuron learns a "region detector" — e.g. "activate when $x_1$ exceeds some threshold and $x_2$ is below some threshold" — and the output neuron takes a weighted sum of these regions, producing a boundary assembled from several straight lines. In the Playground: **the wider the layers and the more layers, the more complex the shapes you can assemble**.

Training then proceeds: forward pass produces a prediction → the loss function measures the error → backpropagation computes gradients → gradient descent updates the weights (detailed in the next lesson).`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**人工神经元**：$a = \\phi\\big(\\sum_{j=1}^{d} w_j x_j + b\\big)$，其中 $\\phi$ 是激活函数。",
        "**多层感知机（MLP）**：输入层 → 若干隐藏层 → 输出层；每层都是「线性变换 + 非线性激活」。",
        "**激活函数**：ReLU $\\max(0,z)$（最常用、缓解梯度消失）、Tanh（输出 $(-1,1)$、零中心）、Sigmoid（$ (0,1) $，输出层用于概率）、Linear（无激活）。",
        "**前向传播（Forward Propagation）**：逐层计算激活值，$a^{(l)} = \\phi(W^{(l)} a^{(l-1)} + b^{(l)})$，最终得到预测输出。",
        "**参数**：每层权重矩阵 $W^{(l)}$ 与偏置向量 $b^{(l)}$；第 $l$ 层参数量为 $d_{l-1} d_l + d_l$。",
        "**损失函数**：二分类用二元交叉熵 $L = -[y\\log\\hat y + (1-y)\\log(1-\\hat y)]$；回归用 MSE；多分类用 softmax + 交叉熵。",
        "**决策边界**：隐藏层越多、越宽，边界可以越弯曲细碎；但过强也会过拟合。",
      ],
      itemsEn: [
        "**Artificial neuron**: $a = \\phi\\big(\\sum_{j=1}^{d} w_j x_j + b\\big)$, where $\\phi$ is the activation function.",
        "**Multi-layer perceptron (MLP)**: input layer → several hidden layers → output layer; each layer is a “linear map + nonlinear activation”.",
        "**Activation functions**: ReLU $\\max(0,z)$ (most common, mitigates vanishing gradients), Tanh (outputs $(-1,1)$, zero-centered), Sigmoid ($ (0,1) $, used on the output layer for probabilities), Linear (no activation).",
        "**Forward Propagation**: compute activations layer by layer, $a^{(l)} = \\phi(W^{(l)} a^{(l-1)} + b^{(l)})$, until the final prediction.",
        "**Parameters**: the weight matrix $W^{(l)}$ and bias vector $b^{(l)}$ of each layer; layer $l$ has $d_{l-1} d_l + d_l$ parameters.",
        "**Loss functions**: binary cross-entropy $L = -[y\\log\\hat y + (1-y)\\log(1-\\hat y)]$ for binary classification; MSE for regression; softmax + cross-entropy for multi-class.",
        "**Decision boundary**: more and wider hidden layers allow more curved, finer boundaries; too much capacity also overfits.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 单层与多层的前向传播

将一层中的神经元视为一个向量，记第 $l$ 层的权重矩阵 $W^{(l)}$（形状 $n_l \\times n_{l-1}$）、偏置 $b^{(l)} \\in \\mathbb{R}^{n_l}$，输入激活 $a^{(l-1)}$：

$$z^{(l)} = W^{(l)} a^{(l-1)} + b^{(l)}, \\qquad a^{(l)} = \\phi\\big(z^{(l)}\\big)$$

对二元分类网络（输入 2 维，隐藏层 $[h_1, h_2]$，输出 1 维）：

$$a^{(1)} = \\phi\\big(W^{(1)} x + b^{(1)}\\big) \\in \\mathbb{R}^{h_1}$$

$$a^{(2)} = \\phi\\big(W^{(2)} a^{(1)} + b^{(2)}\\big) \\in \\mathbb{R}^{h_2}$$

$$\\hat{y} = \\sigma\\big(W^{(3)} a^{(2)} + b^{(3)}\\big) \\in (0, 1)$$

最后用 $\\hat{y} \\ge 0.5$ 判断类别。注意**输出层使用 Sigmoid** 而非 ReLU，因为需要输出概率。

### 2. 参数量

| 层 | 权重形状 | 参数量 |
|---|---|---|
| 输入 → 隐藏层 1 | $h_1 \\times 2$ | $2h_1 + h_1$ |
| 隐藏层 1 → 隐藏层 2 | $h_2 \\times h_1$ | $h_1 h_2 + h_2$ |
| 隐藏层 2 → 输出 | $1 \\times h_2$ | $h_2 + 1$ |

例如隐藏层 $[6, 4]$：$(12+6) + (24+4) + (4+1) = 51$ 个参数。Playground 中显示的参数量即由此而来。

### 3. 常用激活函数及其导数

- **ReLU**：$\\phi(z) = \\max(0, z)$，导数 $\\mathbb{1}[z > 0]$。优点：正区间梯度恒为 1，缓解梯度消失，计算极快；缺点：负区间梯度为 0（「死亡神经元」）。
- **Tanh**：$\\phi(z)=\\tanh z$，导数 $1 - \\tanh^2 z$。输出零中心，适合隐藏层，但仍会饱和。
- **Sigmoid**：$\\phi(z)=\\sigma(z)$，导数 $\\sigma(z)(1-\\sigma(z))$，最大 $0.25$，深层易梯度消失，多用于输出层。
- **Linear**：$\\phi(z)=z$，导数为 1。

### 4. 损失函数

对单个二分类样本，网络的输出 $\\hat{y} = p(y=1\\mid x)$，损失为二元交叉熵：

$$L_i = -\\big[y_i \\log \\hat{y}_i + (1-y_i)\\log(1-\\hat{y}_i)\\big]$$

整个数据集取平均。结合 Sigmoid 后，输出层的误差梯度有一个优美的形式：

$$\\frac{\\partial L_i}{\\partial z^{(L)}} = \\hat{y}_i - y_i$$

这一性质是下一课反向传播推导的起点。

### 5. 为什么能表示非线性边界

隐藏层的每个神经元 $\\phi(w^\\top x + b)$ 把平面分为两个半平面：ReLU 神经元像一道「折线」，Sigmoid 像一个平滑的阶跃。输出层线性组合这些「折线」，可以拼出任意复杂的折线边界（分段线性函数）。增加宽度 = 增加可用的折线段；增加深度 = 允许折线进一步组合出更精细的形状。`,
      markdownEn: `### 1. Forward propagation, single and multi-layer

Treat the neurons of one layer as a vector. Let layer $l$ have weight matrix $W^{(l)}$ (shape $n_l \\times n_{l-1}$), bias $b^{(l)} \\in \\mathbb{R}^{n_l}$, and input activation $a^{(l-1)}$:

$$z^{(l)} = W^{(l)} a^{(l-1)} + b^{(l)}, \\qquad a^{(l)} = \\phi\\big(z^{(l)}\\big)$$

For a binary classification network (2-D input, hidden layers $[h_1, h_2]$, 1-D output):

$$a^{(1)} = \\phi\\big(W^{(1)} x + b^{(1)}\\big) \\in \\mathbb{R}^{h_1}$$

$$a^{(2)} = \\phi\\big(W^{(2)} a^{(1)} + b^{(2)}\\big) \\in \\mathbb{R}^{h_2}$$

$$\\hat{y} = \\sigma\\big(W^{(3)} a^{(2)} + b^{(3)}\\big) \\in (0, 1)$$

Finally classify with $\\hat{y} \\ge 0.5$. Note that **the output layer uses Sigmoid**, not ReLU, because it must output a probability.

### 2. Parameter count

| Layer | Weight shape | Parameters |
|---|---|---|
| Input → hidden 1 | $h_1 \\times 2$ | $2h_1 + h_1$ |
| Hidden 1 → hidden 2 | $h_2 \\times h_1$ | $h_1 h_2 + h_2$ |
| Hidden 2 → output | $1 \\times h_2$ | $h_2 + 1$ |

For example, hidden layers $[6, 4]$: $(12+6) + (24+4) + (4+1) = 51$ parameters. This is where the parameter count shown in the Playground comes from.

### 3. Common activation functions and their derivatives

- **ReLU**: $\\phi(z) = \\max(0, z)$, derivative $\\mathbb{1}[z > 0]$. Pros: the gradient is exactly 1 on the positive side, mitigating vanishing gradients, and it is extremely fast to compute; cons: the gradient is 0 on the negative side ("dying neurons").
- **Tanh**: $\\phi(z)=\\tanh z$, derivative $1 - \\tanh^2 z$. Zero-centered output, suitable for hidden layers, but still saturates.
- **Sigmoid**: $\\phi(z)=\\sigma(z)$, derivative $\\sigma(z)(1-\\sigma(z))$, maximum $0.25$; deep stacks easily suffer vanishing gradients, so it is mostly used on the output layer.
- **Linear**: $\\phi(z)=z$, derivative 1.

### 4. Loss function

For a single binary-classification sample, the network outputs $\\hat{y} = p(y=1\\mid x)$ and the loss is binary cross-entropy:

$$L_i = -\\big[y_i \\log \\hat{y}_i + (1-y_i)\\log(1-\\hat{y}_i)\\big]$$

Averaged over the whole dataset. Combined with Sigmoid, the output-layer error gradient takes a beautiful form:

$$\\frac{\\partial L_i}{\\partial z^{(L)}} = \\hat{y}_i - y_i$$

This property is the starting point of the backpropagation derivation in the next lesson.

### 5. Why nonlinear boundaries are representable

Each hidden-layer neuron $\\phi(w^\\top x + b)$ splits the plane into two half-planes: a ReLU neuron is like a "crease", a Sigmoid like a smooth step. The output layer combines these creases linearly, assembling arbitrarily complex polyline boundaries (piecewise-linear functions). More width = more crease segments available; more depth = creases can be composed further into finer shapes.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `在二维平面上理解神经网络：

- **单层（线性）**：决策边界是一条直线（逻辑回归）。
- **隐藏层有 1~2 个神经元**：只能形成少量线性折线组合，形状有限。
- **隐藏层更宽**：多个「半平面检测器」拼合，能逼近 XOR、同心圆、甚至螺旋。
- **激活函数的选择**：Sigmoid/Tanh 产生平滑的弯曲边界；ReLU 产生锋利的折线边界。

下图（在下方交互实验中实时呈现）将展示：随着你调整隐藏层宽度、激活函数与训练轮数，**背景颜色**代表模型在平面每个位置的预测概率——从整块单色（没学会）逐渐分化出弯曲的那条蓝/橙分界带。`,
      markdownEn: `Understanding neural networks on a 2-D plane:

- **One layer (linear)**: the decision boundary is a straight line (logistic regression).
- **1–2 neurons in the hidden layer**: only a few combinations of linear creases, so the shapes are limited.
- **A wider hidden layer**: several "half-plane detectors" combine, approximating XOR, concentric circles, even spirals.
- **Choice of activation function**: Sigmoid/Tanh produce smoothly curved boundaries; ReLU produces sharp polyline boundaries.

The figure below (rendered live in the interactive experiment underneath) shows: as you adjust hidden-layer width, activation function, and training epochs, the **background color** encodes the model's predicted probability at each point of the plane — from a single uniform block (nothing learned) a curved blue/orange band gradually emerges.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "nn-playground",
      markdown:
        "Neural Network Playground：选择数据集（建议先试 XOR）、增加隐藏层与神经元、切换激活函数、调整学习率与训练轮数，实时观察决策边界与损失曲线变化。试着思考：**为什么 1 个隐藏层神经元永远学不会 XOR？**",
      markdownEn:
        "Neural Network Playground: pick a dataset (start with XOR), add hidden layers and neurons, switch activation functions, and tune the learning rate and training epochs while watching the decision boundary and loss curve update live. As you go, ask yourself: **why can a single hidden-layer neuron never learn XOR?**",
    },
    {
      id: "experiment-overfit",
      kind: "experiment",
      title: "Extension · 延伸实验：过拟合与泛化",
      widget: "overfit-playground",
      markdown:
        "过拟合实验场：把「模型容量」换成多项式阶数，直接观察训练/验证误差的 U 形风险曲线与泛化间隙。调大样本量看间隙收窄——这是理解「为什么大模型需要大数据」的最小实验。",
      markdownEn:
        "Overfitting playground: model capacity is now the polynomial degree, so you can directly watch the U-shaped risk curves of training/validation error and the generalization gap. Increase the sample size and see the gap shrink — the smallest possible experiment for understanding why big models need big data.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `下面用纯 NumPy 实现一个两层 MLP 的前向传播（反向传播见下一课）：

\`\`\`python
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

class MLP:
    def __init__(self, sizes, seed=0):
        """sizes: 例如 [2, 6, 4, 1] 表示输入2维、两个隐藏层、输出1维"""
        rng = np.random.default_rng(seed)
        self.W = [rng.normal(0, np.sqrt(2 / sizes[i]),
                             (sizes[i+1], sizes[i]))
                  for i in range(len(sizes) - 1)]
        self.b = [np.zeros(sizes[i+1]) for i in range(len(sizes) - 1)]

    def forward(self, X):
        """X: (n, d) 返回每层激活值（用于反向传播）"""
        acts = [X]
        for l in range(len(self.W) - 1):
            z = acts[-1] @ self.W[l].T + self.b[l]
            acts.append(np.maximum(0, z))          # ReLU 隐藏层
        z = acts[-1] @ self.W[-1].T + self.b[-1]
        acts.append(sigmoid(z))                    # Sigmoid 输出层
        return acts

net = MLP([2, 6, 4, 1])
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
probs = net.forward(X)[-1].ravel()
print("initial probabilities for XOR inputs:", np.round(probs, 3))
\`\`\`

> 使用 PyTorch 时，一个等价的网络只需 \`nn.Sequential(nn.Linear(2, 6), nn.ReLU(), nn.Linear(6, 4), nn.ReLU(), nn.Linear(4, 1))\`，损失函数为 \`nn.BCEWithLogitsLoss()\`。`,
      markdownEn: `A two-layer MLP forward pass in pure NumPy (backpropagation is covered in the next lesson):

\`\`\`python
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

class MLP:
    def __init__(self, sizes, seed=0):
        """sizes: e.g. [2, 6, 4, 1] = 2-D input, two hidden layers, 1-D output"""
        rng = np.random.default_rng(seed)
        self.W = [rng.normal(0, np.sqrt(2 / sizes[i]),
                             (sizes[i+1], sizes[i]))
                  for i in range(len(sizes) - 1)]
        self.b = [np.zeros(sizes[i+1]) for i in range(len(sizes) - 1)]

    def forward(self, X):
        """X: (n, d). Returns the activations of every layer (for backprop)"""
        acts = [X]
        for l in range(len(self.W) - 1):
            z = acts[-1] @ self.W[l].T + self.b[l]
            acts.append(np.maximum(0, z))          # ReLU hidden layers
        z = acts[-1] @ self.W[-1].T + self.b[-1]
        acts.append(sigmoid(z))                    # Sigmoid output layer
        return acts

net = MLP([2, 6, 4, 1])
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
probs = net.forward(X)[-1].ravel()
print("initial probabilities for XOR inputs:", np.round(probs, 3))
\`\`\`

> In PyTorch, an equivalent network is just \`nn.Sequential(nn.Linear(2, 6), nn.ReLU(), nn.Linear(6, 4), nn.ReLU(), nn.Linear(4, 1))\` with loss function \`nn.BCEWithLogitsLoss()\`.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **通用函数逼近器**：MLP 可以拟合复杂的非线性关系，如物理代理模型（surrogate model）、实验数据拟合。
- **表格数据分类 / 回归**：MLP 在结构化数据上仍是有竞争力的基线，尤其与嵌入结合后。
- **表示学习与嵌入**：神经网络的隐藏层输出可作为特征向量，用于检索、聚类与下游任务。
- **科学计算（AI4Science）**：在计算生物学中，MLP 用于从分子描述符预测活性、从序列特征预测功能；也常作为更大架构（图网络、Transformer）的头部或模块。
- **作为深度模型的砖块**：CNN、Transformer 的输出分类头都是多层感知机；理解神经元与激活是理解一切现代架构的基础。`,
      markdownEn: `- **General function approximators**: MLPs fit complex nonlinear relations, e.g. physics surrogate models and experimental-data fitting.
- **Tabular classification / regression**: MLPs remain a competitive baseline on structured data, especially combined with embeddings.
- **Representation learning and embeddings**: hidden-layer outputs of a neural network serve as feature vectors for retrieval, clustering, and downstream tasks.
- **Scientific computing (AI4Science)**: in computational biology, MLPs predict activity from molecular descriptors and function from sequence features; they also commonly serve as the head or a module inside larger architectures (graph networks, Transformers).
- **Building blocks of deep models**: the output classification heads of CNNs and Transformers are multi-layer perceptrons; understanding neurons and activations is the foundation for every modern architecture.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "nn-q1",
          question: "如果去掉所有隐藏层的激活函数（即纯线性网络），多层堆叠会发生什么？",
          options: [
            "网络变成更强的非线性模型",
            "多个线性变换的复合仍是线性变换，表达能力等同于单层线性模型",
            "网络无法进行前向传播",
            "每次训练会自动变为非线性",
          ],
          correctIndex: 1,
          explanation:
            "W₂(W₁x + b₁) + b₂ = (W₂W₁)x + 常数，仍是线性映射。激活函数提供的非线性是网络表达复杂边界的关键。",
        },
        {
          id: "nn-q2",
          question: "ReLU 激活函数的定义与导数分别是？",
          options: [
            "φ(z)=max(0,z)，z>0 时导数为 1，否则为 0",
            "φ(z)=1/(1+e⁻ᶻ)，导数为 φ(z)(1−φ(z))",
            "φ(z)=tanh(z)，导数为 1−tanh²(z)",
            "φ(z)=z²，导数为 2z",
          ],
          correctIndex: 0,
          explanation:
            "ReLU(z)=max(0,z)；正区间是恒等映射所以导数为 1，负区间是 0 所以导数为 0（在 z=0 处不可导，实践取 0）。",
        },
        {
          id: "nn-q3",
          question: "对于一个隐藏层宽度为 h、输入维度为 2、输出为 1 的二分类 MLP，总参数量（权重 + 偏置）约是？",
          options: ["2h", "3h + 1", "2h + 2", "h² + 1"],
          correctIndex: 1,
          explanation:
            "输入→隐藏：2h 个权重 + h 个偏置；隐藏→输出：h 个权重 + 1 个偏置。总计 3h + 1。例如 h=4 时为 13。",
        },
        {
          id: "nn-q4",
          question: "为什么输出层用 Sigmoid 而不是 ReLU？",
          options: [
            "Sigmoid 计算更快",
            "Sigmoid 把实数映射到 (0,1)，可解释为二分类概率，并能与交叉熵损失良好配合",
            "ReLU 无法求导",
            "因为 Sigmoid 输出范围是 (−∞,+∞)",
          ],
          correctIndex: 1,
          explanation:
            "Sigmoid 输出在 (0,1) 区间，符合概率定义，且与 BCE 搭配有简洁梯度。ReLU 输出非负无上界，无法表示概率。",
        },
      ],
      quizEn: [
        {
          id: "nn-q1",
          question:
            "What happens when you stack multiple layers if all hidden-layer activation functions are removed (a purely linear network)?",
          options: [
            "The network becomes a more powerful nonlinear model",
            "A composition of linear maps is still a linear map, so the expressiveness equals that of a single linear layer",
            "The network can no longer perform forward propagation",
            "Training automatically makes it nonlinear every time",
          ],
          correctIndex: 1,
          explanation:
            "W₂(W₁x + b₁) + b₂ = (W₂W₁)x + constant, which is still a linear map. The nonlinearity supplied by activation functions is what lets the network express complex boundaries.",
        },
        {
          id: "nn-q2",
          question: "What are the definition and derivative of the ReLU activation function?",
          options: [
            "φ(z)=max(0,z); derivative is 1 when z>0 and 0 otherwise",
            "φ(z)=1/(1+e⁻ᶻ); derivative is φ(z)(1−φ(z))",
            "φ(z)=tanh(z); derivative is 1−tanh²(z)",
            "φ(z)=z²; derivative is 2z",
          ],
          correctIndex: 0,
          explanation:
            "ReLU(z)=max(0,z); the positive side is the identity map so the derivative is 1, the negative side is 0 so the derivative is 0 (undefined at z=0; in practice take 0).",
        },
        {
          id: "nn-q3",
          question:
            "For a binary-classification MLP with hidden-layer width h, 2-dimensional input, and 1-dimensional output, roughly how many parameters (weights + biases) are there?",
          options: ["2h", "3h + 1", "2h + 2", "h² + 1"],
          correctIndex: 1,
          explanation:
            "Input→hidden: 2h weights + h biases; hidden→output: h weights + 1 bias. Total: 3h + 1. For example, h=4 gives 13.",
        },
        {
          id: "nn-q4",
          question: "Why does the output layer use Sigmoid instead of ReLU?",
          options: [
            "Sigmoid is faster to compute",
            "Sigmoid maps reals to (0,1), interpretable as a binary-classification probability, and pairs well with the cross-entropy loss",
            "ReLU cannot be differentiated",
            "Because Sigmoid's output range is (−∞,+∞)",
          ],
          correctIndex: 1,
          explanation:
            "Sigmoid outputs lie in (0,1), matching the definition of a probability, and with BCE the gradient is simple. ReLU outputs are nonnegative and unbounded above, so they cannot represent a probability.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "神经元 = 线性加权求和 + 激活函数；多层堆叠并通过非线性激活获得复杂函数表达能力。",
        "前向传播：$a^{(l)} = \\phi(W^{(l)}a^{(l-1)} + b^{(l)})$，输出层 sigmoid 输出概率。",
        "ReLU 最常用（快、缓解梯度消失），Tanh 零中心，Sigmoid 用于输出层。",
        "二元交叉熵 + Sigmoid 输出层的误差梯度 $\\hat y - y$ 极为简洁，是下一课反向传播的起点。",
        "宽度与深度决定决策边界的复杂度；过多参数也会过拟合。",
      ],
      itemsEn: [
        "A neuron = weighted linear sum + activation function; stacking layers with nonlinear activations yields the capacity to express complex functions.",
        "Forward propagation: $a^{(l)} = \\phi(W^{(l)}a^{(l-1)} + b^{(l)})$; the output-layer sigmoid emits a probability.",
        "ReLU is the most common choice (fast, mitigates vanishing gradients); Tanh is zero-centered; Sigmoid is used on the output layer.",
        "With binary cross-entropy, the output-layer error gradient $\\hat y - y$ is strikingly simple — the starting point of backpropagation in the next lesson.",
        "Width and depth determine the complexity of the decision boundary; too many parameters also overfit.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "神经网络的前向传播是理解反向传播（下一课）的前提；决策边界的直观理解可以参考逻辑回归的线性边界，并对比决策树的矩形划分。",
      markdownEn:
        "Forward propagation in a neural network is the prerequisite for understanding backpropagation (next lesson); for intuition about decision boundaries, revisit the linear boundary of logistic regression and contrast it with the rectangular partitions of a decision tree.",
      relatedCourses: ["logistic-regression", "backpropagation"],
      relatedNodes: [
        "ml-logistic-regression",
        "dl-backprop",
        "dl-activations",
        "dl-forward-prop",
      ],
    },
  ],
};
