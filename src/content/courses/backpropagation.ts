import type { Course } from "@/lib/types";

export const backpropagationCourse: Course = {
  slug: "backpropagation",
  moduleId: "dl-fundamentals",
  order: 6,
  title: "Backpropagation",
  titleZh: "反向传播",
  tagline: "用链式法则把误差信号从输出层逐层传回去",
  description:
    "从计算图出发，一步步推导反向传播的四个方程，理解为什么梯度能沿网络高效回流，并亲手完成一个小网络的完整反向传播计算。",
  difficulty: "intermediate",
  estimatedMinutes: 45,
  nodeIds: ["dl-backprop"],
  prerequisites: ["neural-network", "math-chain-rule"],
  widgets: ["backprop-stepper", "nn-playground"],
  accent: "#7a3fc4",
  glyph: "↩",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "理解反向传播本质上是链式法则在计算图上的高效应用。",
        "掌握输出层误差 $\\delta^{(L)}$ 与隐藏层误差递推 $\\delta^{(l)} = (W^{(l+1)T}\\delta^{(l+1)}) \\odot \\phi'(z^{(l)})$。",
        "能写出权重梯度 $\\partial L/\\partial W^{(l)} = \\delta^{(l)} (a^{(l-1)})^\\top$ 并解释其含义。",
        "能对一个 2-2-1 的小网络手工完成一次完整的前向与反向计算。",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要反向传播？",
      markdown: `神经网络可能有数百万甚至数十亿参数。要训练它，我们需要计算损失对**每一个参数**的偏导数 $\\partial L/\\partial \\theta$。

最直接的办法是**数值微分**：对每个参数微调 $\\epsilon$ 再重新算一遍损失，用 $\\frac{L(\\theta+\\epsilon) - L(\\theta-\\epsilon)}{2\\epsilon}$ 估计。对有 $P$ 个参数的网络，这意味着每个训练步要做 $2P$ 次前向传播——对百万参数完全不可行。

**反向传播**（backpropagation，backprop）的洞见是：

- 前向传播时把中间激活值存下来；
- 从输出层的误差开始，**从后往前**用链式法则逐层传播误差信号；
- 只需**一次前向 + 一次反向**，就能得到**所有**参数的梯度，复杂度与前向传播同阶。

正是这一算法让深层网络的训练在计算上变得可行（1986 年 Rumelhart、Hinton、Williams 的著名工作），也是今天所有深度学习框架（PyTorch、TensorFlow、JAX）自动微分引擎的核心思想。`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把网络画成**计算图**：每个变量（激活值 $z$、$a$，权重 $w$）是节点，每个运算（乘、加、激活函数）是边。链式法则告诉我们：**损失对某个中间量的影响 = 它对下游每个量的影响的加权和**。

把「误差信号」想象成责任分配：

- **输出层**：$\\hat y$ 与目标 $y$ 的差 $\\hat y - y$ 就是初始的「责任」。
- **反向经过一层权重**：每个隐藏神经元 $a_j$ 收到的责任，等于所有下游神经元责任的加权和，权重正是连接它们的 $W_{kj}$——也就是说，**连接越强，责任传得越多**。
- **再经过激活函数**：责任还要乘以激活函数的斜率 $\\phi'(z)$。如果神经元处于饱和区（斜率近乎 0），它几乎「不背锅」，梯度也几乎为 0。

一个常见的类比：**反向传播像「怪罪游戏」**——最终错误由哪些内部组件按什么比例造成？答案逐层向后传递。

计算效率来自**重用**：一条子路径的误差信号只算一次、被多条路径共享，所有梯度都是矩阵乘，正好可以使用 GPU 并行。`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**计算图（Computation Graph）**：把复合函数拆成基本运算的图，链式法则沿图反向传播。",
        "**误差项 $\\delta^{(l)}$**：第 $l$ 层激活前向量 $z^{(l)}$ 对损失的「贡献」，即 $\\delta^{(l)} = \\partial L / \\partial z^{(l)}$。",
        "**输出层误差**：对 sigmoid + BCE，$\\delta^{(L)} = \\hat{y} - y$（对 softmax + CE，$\\delta^{(L)} = \\hat y - \\mathbf{1}_y$）。",
        "**反向递推**：$\\delta^{(l)} = \\big((W^{(l+1)})^\\top \\delta^{(l+1)}\\big) \\odot \\phi'(z^{(l)})$，其中 $\\odot$ 是逐元素乘。",
        "**参数梯度**：$\\frac{\\partial L}{\\partial W^{(l)}} = \\delta^{(l)} (a^{(l-1)})^\\top$，$\\frac{\\partial L}{\\partial b^{(l)}} = \\delta^{(l)}$——梯度就是「误差 × 输入激活」。",
        "**梯度检查（Gradient Check）**：用数值差分验证解析梯度，是检验实现正确性的重要手段。",
        "**梯度消失/爆炸**：$\\phi'$ 小于 1 或权重过大导致远层梯度指数衰减或增长，催生了 ReLU、残差连接、归一化等技术。",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 记号与网络设定

考虑 $L$ 层网络，第 $l$ 层：

$$z^{(l)} = W^{(l)} a^{(l-1)} + b^{(l)}, \\qquad a^{(l)} = \\phi(z^{(l)}), \\qquad a^{(0)} = x$$

损失函数标量 $\\mathcal{L}$（例如二元交叉熵）。目标是求所有 $\\partial \\mathcal{L} / \\partial W^{(l)}$ 与 $\\partial \\mathcal{L} / \\partial b^{(l)}$。

定义**第 $l$ 层的误差项**

$$\\delta^{(l)} \\equiv \\frac{\\partial \\mathcal{L}}{\\partial z^{(l)}} \\in \\mathbb{R}^{n_l}$$

### 2. 四个基本方程

**(1) 输出层误差。** 对 sigmoid + BCE：

$$a^{(L)} = \\hat y = \\sigma(z^{(L)}), \\qquad \\mathcal{L} = -\\big[y\\log\\hat y + (1-y)\\log(1-\\hat y)\\big]$$

用链式法则（BCE 的导数与 sigmoid 的导数相互抵消，结果与线性回归一致）：

$$\\delta^{(L)} = \\frac{\\partial \\mathcal{L}}{\\partial \\hat y}\\cdot\\sigma'(z^{(L)}) = \\frac{\\partial \\mathcal{L}}{\\partial z^{(L)}} = \\hat y - y$$

**(2) 隐藏层误差的反向递推。** 对 $l < L$，$z^{(l)}$ 影响 $z^{(l+1)} = W^{(l+1)}\\phi(z^{(l)}) + b^{(l+1)}$ 的每一个分量，所以：

$$\\delta^{(l)} = \\frac{\\partial z^{(l+1)}}{\\partial z^{(l)}}^\\top \\delta^{(l+1)} \\odot \\phi'(z^{(l)})
= \\big((W^{(l+1)})^\\top \\delta^{(l+1)}\\big) \\odot \\phi'(z^{(l)})$$

逐分量写法（$j$ 为第 $l$ 层神经元索引）：

$$\\delta^{(l)}_j = \\phi'(z^{(l)}_j) \\sum_{k} W^{(l+1)}_{kj}\\, \\delta^{(l+1)}_k$$

> 这一步就是「把下游误差用**转置后的权重**加权回来，再乘本层激活斜率」。

**(3) 权重梯度。** $z^{(l)}_j$ 中 $W^{(l)}_{jk}$ 的系数是 $a^{(l-1)}_k$，因此：

$$\\frac{\\partial \\mathcal{L}}{\\partial W^{(l)}_{jk}} = \\delta^{(l)}_j \\, a^{(l-1)}_k \\quad\\Longleftrightarrow\\quad \\frac{\\partial \\mathcal{L}}{\\partial W^{(l)}} = \\delta^{(l)} \\big(a^{(l-1)}\\big)^\\top$$

**(4) 偏置梯度。** $\\partial z^{(l)}_j/\\partial b^{(l)}_j = 1$，故：

$$\\frac{\\partial \\mathcal{L}}{\\partial b^{(l)}} = \\delta^{(l)}$$

### 3. 完整算法（单样本）

1. **前向**：依次计算并保存每层 $z^{(l)}, a^{(l)}$。
2. **输出误差**：$\\delta^{(L)} = \\hat y - y$。
3. **反向**：对 $l = L-1, \\dots, 1$，计算 $\\delta^{(l)} = (W^{(l+1)T}\\delta^{(l+1)}) \\odot \\phi'(z^{(l)})$。
4. **取梯度**：每层用 $\\delta^{(l)}$ 与 $a^{(l-1)}$ 累加得到 $\\partial\\mathcal{L}/\\partial W^{(l)}$、$\\partial\\mathcal{L}/\\partial b^{(l)}$。
5. **更新**（对 mini-batch 平均后）：$W \\leftarrow W - \\eta\\,\\nabla_W \\mathcal{L}$。

### 4. 手算示例：2-2-1 网络

设输入 $x = (1, 2)$，标签 $y = 1$。隐藏层用 ReLU，输出层用 sigmoid；权重：

$$W^{(1)} = \\begin{bmatrix}0.5 & -0.5\\\\ -0.2 & 0.3\\end{bmatrix},\\; b^{(1)}=\\begin{bmatrix}0\\\\0\\end{bmatrix},\\quad W^{(2)}=\\begin{bmatrix}0.1 & -0.4\\end{bmatrix},\\; b^{(2)}=0$$

**前向：**

- $z^{(1)} = (0.5\\cdot1 - 0.5\\cdot2,\\; -0.2\\cdot1 + 0.3\\cdot2) = (-0.5,\\; 0.4)$
- $a^{(1)} = \\mathrm{ReLU}(z^{(1)}) = (0,\\; 0.4)$
- $z^{(2)} = 0.1\\cdot0 - 0.4\\cdot0.4 = -0.16$，$\\hat y = \\sigma(-0.16) \\approx 0.4601$
- 损失 $\\mathcal{L} = -\\log(0.4601) \\approx 0.7763$（预测 46%，与目标 1 有差距）

**反向：**

- 输出误差：$\\delta^{(2)} = \\hat y - y \\approx 0.4601 - 1 = -0.5399$
- 隐藏误差（转置权重 + ReLU 导数）：$\\big(W^{(2)T}\\delta^{(2)}\\big) = 0.1\\cdot(-0.5399),\\; -0.4\\cdot(-0.5399) = (-0.0540,\\; 0.2160)$。ReLU 导数：神经元 1 的 $z=-0.5<0$ ⇒ 0；神经元 2 的 $z=0.4>0$ ⇒ 1。故 $\\delta^{(1)} = (0,\\; 0.2160)$
- 梯度：$\\partial\\mathcal{L}/\\partial W^{(2)} = \\delta^{(2)} (a^{(1)})^\\top = (-0.5399)\\cdot(0,\\,0.4) = (0,\\; -0.2160)$；$\\partial\\mathcal{L}/\\partial W^{(1)}_{jk} = \\delta^{(1)}_j x_k = \\begin{bmatrix}0 & 0\\\\ 0.2160 & 0.4320\\end{bmatrix}$

**检查一个数**：$W^{(1)}_{21}$ 增加 $\\epsilon$ 会让 $z^{(1)}_2$ 增加 $\\epsilon\\cdot x_1$，进而 $\\hat y$ 减小，损失增大，故梯度应使 $W^{(1)}_{21}$ 减小 → 梯度为正 $0.2160$。与直觉一致！更新时 $W \\leftarrow W - \\eta\\,\\text{梯度}$ 就会把权重往正确方向推。`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `把反向传播画成信息流：

\`\`\`text
前向 →   x ──W¹,b¹──▶ z¹ ──φ──▶ a¹ ──W²,b²──▶ z² ──σ──▶ ŷ ──▶ L(y, ŷ)
                                            ▲
反向 ←   ∂L/∂W¹ ◀── δ¹ ◀── (W²)ᵀδ² ⊙ φ' ◀── δ² = ŷ − y ◀────────┘
         梯度 = δ¹ (a⁰)ᵀ            梯度 = δ² (a¹)ᵀ
\`\`\`

关键观察：

1. **每层的梯度 = 本层的误差项 × 上一层的激活**（$\\delta^{(l)} (a^{(l-1)})^\\top$）——这和你在梯度下降实验里看到的「误差 × 输入」完全同构，只是这里每个神经元都有自己的误差项。
2. **误差信号沿转置权重回流**：$(W^{(l+1)})^\\top\\delta^{(l+1)}$。因此前向和反向的复杂度同阶。
3. **激活的导数像阀门**：饱和（斜率≈0）的神经元几乎不传递梯度，这是梯度消失的微观机制。

在下方的 Playground 中，当你改变激活函数、隐藏层宽度时，你其实是在改变这些「阀门」与误差回流的路径。`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "backprop-stepper",
      markdown:
        "反向传播拆解器：在固定的 2→2→1 小网络上点击「下一步」逐步执行前向与反向传播——每个节点的数值、局部导数、链式乘积逐项显示，最后解析梯度与数值梯度自动对照校验。走完 10 步后点「用梯度更新一次」，再走一遍感受损失下降。",
    },
    {
      id: "experiment-playground",
      kind: "experiment",
      title: "Extension · 延伸实验：梯度消失",
      widget: "nn-playground",
      markdown:
        "在 Neural Network Playground 中设置不同隐藏层结构，对比**激活函数对训练效果的影响**（Sigmoid vs Tanh vs ReLU），并查看损失曲线：如果某层全用 Sigmoid 且层数较多，可以观察它学得更慢——这正是梯度消失的直观体现。",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `纯 NumPy 实现完整的前向 + 反向传播，并用**数值梯度**验证每个梯度：

\`\`\`python
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

# 2-2-1 小网络
W1 = np.array([[0.5, -0.5], [-0.2, 0.3]])
b1 = np.zeros(2)
W2 = np.array([[0.1, -0.4]])
b2 = np.zeros(1)

x = np.array([1.0, 2.0])
y = 1.0

def forward(W1, b1, W2, b2):
    z1 = W1 @ x + b1
    a1 = np.maximum(0, z1)          # ReLU
    z2 = W2 @ a1 + b2
    y_hat = sigmoid(z2)[0]
    loss = -(y * np.log(y_hat) + (1 - y) * np.log(1 - y_hat))
    return z1, a1, z2, y_hat, loss

z1, a1, z2, y_hat, loss = forward(W1, b1, W2, b2)
print("y_hat =", round(y_hat, 4), "loss =", round(loss, 4))

# ---- 反向 ----
delta2 = y_hat - y                            # (1,)
delta1 = (W2.T @ delta2) * (z1 > 0)           # ReLU 导数

grad_W2 = delta2 * a1                         # shape (2,)
grad_b2 = delta2
grad_W1 = delta1[:, None] * x[None, :]
grad_b1 = delta1

print("grad_W2 =", np.round(grad_W2, 4))      # 期望 [0., -0.216]
print("grad_W1 =", np.round(grad_W1, 4))      # 期望 [[0,0],[0.216,0.432]]

# ---- 数值梯度检查 ----
def loss_fn(W1_, W2_):
    return forward(W1_, b1, W2_, b2)[4]

eps = 1e-6
for i in range(2):
    for j in range(2):
        W1_p, W1_m = W1.copy(), W1.copy()
        W1_p[i, j] += eps
        W1_m[i, j] -= eps
        num = (loss_fn(W1_p, W2) - loss_fn(W1_m, W2)) / (2 * eps)
        assert np.isclose(num, grad_W1[i, j], atol=1e-4)
print("gradient check passed ✓")
\`\`\`

> 真实训练时，一次处理一个 mini-batch：把 $x$ 换成矩阵 $X$（形状 $B\\times d$）、把外积换成矩阵乘 $\\delta^{(l)} (a^{(l-1)})^\\top$ 后对 batch 取平均即可。PyTorch 只需 \`loss.backward()\`。`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **所有深度学习的训练引擎**：CNN、RNN、Transformer、扩散模型的训练都依赖反向传播 + 自动微分；PyTorch 的 autograd、JAX 的 grad 都实现了它的通用版本。
- **计算图级优化**：理解反向传播有助于理解梯度检查点（gradient checkpointing，以计算换显存）、梯度累积、混合精度训练。
- **调试与诊断**：梯度消失/爆炸（NaN 损失、某层梯度范数异常）、死亡 ReLU 等都通过观察各层梯度发现。
- **科学计算的伴随方法**：从物理模拟到优化设计，「伴随方法（adjoint method）」与反向传播是同源的数学思想。
- **算法微分（Algorithmic Differentiation）**：前向模式 vs 反向模式的取舍——输出多于输入时反向模式（即 backprop）最快。`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "bp-q1",
          question: "反向传播本质上是什么数学工具在网络计算图上的应用？",
          options: [
            "贝叶斯定理",
            "链式法则（结合动态规划式的中间结果重用）",
            "泰勒展开",
            "傅里叶变换",
          ],
          correctIndex: 1,
          explanation:
            "反向传播就是对复合函数反复应用链式法则，并缓存前向激活、复用误差信号，从而一次反向扫描得到所有参数的梯度。",
        },
        {
          id: "bp-q2",
          question: "在隐藏层误差递推公式 δ⁽ˡ⁾ = ((W⁽ˡ⁺¹⁾)ᵀδ⁽ˡ⁺¹⁾) ⊙ φ′(z⁽ˡ⁾) 中，为什么要对 W 取转置？",
          options: [
            "仅仅为了计算方便，没有数学含义",
            "因为前向时 z⁽ˡ⁾ 对下一层的影响通过 W 正向传递，反向传播误差时需要沿相反方向乘以转置权重来「汇合」所有下游影响",
            "因为 W 一定是对称矩阵",
            "为了让梯度保持为正",
          ],
          correctIndex: 1,
          explanation:
            "δ⁽ˡ⁾ⱼ = φ′(zⱼ) Σₖ W⁽ˡ⁺¹⁾ₖⱼ δ⁽ˡ⁺¹⁾ₖ，正是 (Wᵀδ) 的分量形式：第 j 个神经元接收所有下游 k 通过 Wₖⱼ 传来的误差。它来自链式法则对向量求导的雅可比转置。",
        },
        {
          id: "bp-q3",
          question: "为什么一次前向 + 一次反向就能得到所有参数的梯度？",
          options: [
            "因为每个参数只影响一个输出",
            "因为误差信号 δ⁽ˡ⁾ 在每层被计算并复用，所有梯度只是 δ 与激活的外积，不需要为每个参数重新做一次完整前向",
            "因为网络规模很小",
            "因为激活函数都是线性的",
          ],
          correctIndex: 1,
          explanation:
            "数值差分需要对每个参数做两次前向（O(P) 倍开销）；反向传播通过缓存 activations 与逐层递推 δ，使总开销约为前向传播的常数倍。",
        },
        {
          id: "bp-q4",
          question: "如果某隐藏层的神经元长时间处于 ReLU 的负区间，会发生什么？",
          options: [
            "梯度可能为 0，该神经元不再更新（「死亡 ReLU」）",
            "网络会产生 NaN",
            "输出会变为 0 概率",
            "权重会自动重置为 1",
          ],
          correctIndex: 0,
          explanation:
            "ReLU 负区间导数为 0，反向传播到该神经元的 δ 为 0，其权重与偏置收不到梯度信号，永远不更新，即「死亡」。可用 LeakyReLU、ELU 或更好的初始化缓解。",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "反向传播 = 链式法则 + 中间量重用：一次前向、一次反向得到全部梯度。",
        "核心关系：输出误差 $\\delta^{(L)} = \\hat y - y$；隐藏误差 $\\delta^{(l)} = (W^{(l+1)T}\\delta^{(l+1)}) \\odot \\phi'(z^{(l)})$。",
        "梯度 = 本层误差 × 上一层激活：$\\partial L/\\partial W^{(l)} = \\delta^{(l)}(a^{(l-1)})^\\top$，$\\partial L/\\partial b^{(l)} = \\delta^{(l)}$。",
        "激活函数导数（如饱和区的 Sigmoid）会导致梯度衰减/爆炸；梯度检查（数值差分）是验证实现的标准做法。",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "反向传播依赖链式法则与神经网络的前向传播；更新参数使用梯度下降与 SGD/Adam。下一步可以进入 CNN（参数共享）与 Transformer（注意力层的反向传播仍同理）。",
      relatedCourses: ["neural-network"],
      relatedNodes: [
        "math-chain-rule",
        "dl-forward-prop",
        "dl-gradient-descent",
        "dl-sgd",
        "dl-adam",
      ],
    },
  ],
};
