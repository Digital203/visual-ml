import type { Course } from "@/lib/types";

export const transformerCourse: Course = {
  slug: "transformer",
  moduleId: "dl-architectures",
  order: 8,
  title: "Transformer & Self-Attention",
  titleZh: "Transformer 与自注意力",
  tagline: "Attention is all you need：让每个 token 直接看见所有其他 token",
  description:
    "从 Q/K/V 与缩放点积注意力出发，理解 Transformer 如何用注意力矩阵聚合信息，多头机制如何并行学习多种关系，以及位置编码、残差连接与层归一化如何组成完整模块。",
  difficulty: "advanced",
  estimatedMinutes: 50,
  nodeIds: ["arch-attention", "arch-transformer", "ai-self-attention", "ai-positional-encoding", "ai-embeddings"],
  prerequisites: ["math-matrix-multiplication", "neural-network"],
  widgets: ["attention"],
  accent: "#e0662a",
  glyph: "◈",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "理解 Query、Key、Value 三个矩阵的角色：Query 提问、Key 索引、Value 内容。",
        "能逐步计算缩放点积注意力：$\\mathrm{softmax}(QK^\\top/\\sqrt{d_k})V$。",
        "解释为什么要除以 $\\sqrt{d_k}$、为什么要 Softmax、多头注意力为什么有用。",
        "说明位置编码为何必要，以及 Transformer 编码器块（注意力 + FFN + 残差 + LayerNorm）的数据流。",
        "在 Attention Visualizer 中观察 Q/K/V、注意力分数、权重与多头差异。",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要 Transformer？",
      markdown: `在 Transformer 之前，序列建模主要靠 **RNN / LSTM**：按顺序一个词一个词地处理，把历史信息压缩进隐藏状态。这带来两个根本限制：

1. **串行依赖**：计算第 $t$ 步必须等第 $t-1$ 步完成，难以并行，训练慢。
2. **长程依赖衰减**：信息要经过很多步才能传到后面，相距很远的两个词之间的关联容易丢失。

**Transformer**（Vaswani 等，2017，*Attention Is All You Need*）提出了激进的方案：**完全抛弃循环结构**，让序列中的每个位置直接与所有其他位置交互——这就是**自注意力（Self-Attention）**。

- 任意两个位置之间的「距离」都是 **1 步**（直接计算注意力），长程依赖不再衰减；
- 整条序列的注意力并行计算（一次矩阵乘法），可充分利用 GPU；
- 注意力的权重**可解释**：你可以直接看到「它」这个词关注了哪些词。

它在机器翻译上率先超越 RNN，随后成为 BERT、GPT、ViT、多模态模型的共同底座——**整个现代大语言模型时代都建立在这一机制之上**。

例如，当模型看到「The animal didn't cross the street because **it** was too tired」时，自注意力让「it」这个位置的表示直接聚合「animal」的信息（而不是「street」）。`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `### 从检索类比理解 Q / K / V

想象一个图书馆：

- 你带着一个**查询（Query）**来问：「关于机器学习入门的书在哪？」
- 每本书的书脊上有**索引标签（Key）**：「深度学习」「烹饪」「机器学习入门」……
- 用你的 Query 与每个 Key 逐一比对**匹配程度**（点积），越相似得分越高；
- 把匹配度经 softmax 归一化为「拿每本书的比例」；
- 最后按这些比例把各本书**内容（Value）**的摘要混合在一起——得到你这次查询的结果。

在自注意力中，序列里的**每个 token 同时扮演这三个角色**：

- 它的 Query 向所有 token 发问；
- 每个 token 的 Key 回答「我与你相关吗」；
- 每个 token 的 Value 提供可被聚合的内容。

### 一个具体的例子：指代消解

句子「The **cat** sat on the **mat**. It was warm.」中，「It」的 Query 与「cat」「mat」的 Key 分别做点积，若与「mat」更匹配，则 softmax 后「It」的注意力权重大量落在「mat」上，于是「It」的新表示就主要包含了「mat」的信息。

### 为什么点积能衡量相关性？

点积 $q\\cdot k = \\|q\\|\\|k\\|\\cos\\theta$ 在方向一致时最大。可以把 Key 理解为「这个 token 能回答什么问题」的模板，Query 是「我现在需要什么」的向量——方向对齐意味着「匹配」。

### 为什么是「缩放」点积？

当维度 $d_k$ 较大时，点积的方差随维度增长（若各分量独立、均值 0 方差 1，则 $q\\cdot k$ 方差为 $d_k$），大数值进去 softmax 会导致**梯度消失**（一个位置权重接近 1，其余接近 0）。除以 $\\sqrt{d_k}$ 把方差拉回 1 附近，使 softmax 保持在导数良好的区域。

### 为什么要多头？

一组注意力只能学一种「关系模式」（例如语法主谓关系）。**多头注意力**用多组独立的 $W_Q, W_K, W_V$ 并行计算多个注意力，让不同的头关注不同方面：一个头学指代、一个头学句法、一个头学位置邻近……最后拼接起来。`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**自注意力（Self-Attention）**：序列中每个位置对序列所有位置的注意力。",
        "**Q / K / V**：输入嵌入 $X$ 经三个线性投影得到：$Q = XW_Q$，$K = XW_K$，$V = XW_V$。",
        "**缩放点积注意力**：$\\mathrm{Attention}(Q,K,V) = \\mathrm{softmax}\\big(QK^\\top/\\sqrt{d_k}\\big) V$。",
        "**注意力权重矩阵**：$A_{ij}$ 表示位置 $i$ 从位置 $j$ 聚合多少信息；每行和为 1。",
        "**多头注意力（Multi-Head）**：$h$ 组并行注意力，各自独立的投影，输出拼接后再线性变换 $W_O$。",
        "**位置编码（Positional Encoding）**：自注意力对输入顺序不敏感（置换等变），需要用正弦编码、可学习的嵌入或 RoPE 注入位置信息。",
        "**Transformer 块**：多头注意力 → 残差 + LayerNorm → 前馈网络（FFN，逐位置 MLP）→ 残差 + LayerNorm。",
        "**掩码（Masked Attention）**：解码器 / 语言模型中用因果掩码禁止看未来 token，保证自回归生成。",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 输入表示

输入 token 序列 $x_1, \\dots, x_n$。每个 token 先通过 Token Embedding 查表得到向量，再叠加位置编码：

$$h_i^{(0)} = E_{\\text{tok}}(x_i) + P_i \\in \\mathbb{R}^{d_{model}}$$

把序列排成矩阵 $X \\in \\mathbb{R}^{n \\times d_{model}}$（每行一个 token）。

### 2. Q、K、V 投影

$$Q = X W_Q, \\qquad K = X W_K, \\qquad V = X W_V$$

其中 $W_Q, W_K \\in \\mathbb{R}^{d_{model}\\times d_k}$，$W_V \\in \\mathbb{R}^{d_{model}\\times d_v}$。对单头通常取 $d_k = d_v = d_{model}/h$。

**直觉**：$W_Q, W_K, W_V$ 都是**学出来的**，它们决定「什么问题值得问」「怎么回答」「什么内容值得传递」。

### 3. 缩放点积注意力

$$\\mathrm{Attention}(Q, K, V) = \\mathrm{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right) V$$

**逐项拆解**：

1. $S = QK^\\top \\in \\mathbb{R}^{n\\times n}$，$S_{ij} = q_i \\cdot k_j$ 是位置 $i$ 的 Query 与位置 $j$ 的 Key 的相似度；
2. 缩放：$S_{ij} \\leftarrow S_{ij}/\\sqrt{d_k}$；
3. 按**行**做 softmax：$A_{ij} = \\frac{\\exp(S_{ij})}{\\sum_{l}\\exp(S_{il})}$，每一行和为 1，理解为「位置 $i$ 把多少注意力分给每个 $j$」；
4. 聚合：$O = AV$，$o_i = \\sum_j A_{ij} v_j$，位置 $i$ 的输出是所有 Value 的加权平均。

### 4. 为什么要除以 $\\sqrt{d_k}$

设 $q, k$ 各分量独立、均值 0、方差 1，则

$$\\mathrm{Var}(q\\cdot k) = \\sum_{i=1}^{d_k} \\mathrm{Var}(q_i k_i) = d_k$$

点积的标准差为 $\\sqrt{d_k}$。当 $d_k = 64$ 时，得分常在 $\\pm 8$ 量级，softmax 会高度饱和（近似 one-hot），梯度 $\\propto p(1-p) \\approx 0$，训练受阻。除以 $\\sqrt{d_k}$ 后方差归一为 1，保持 softmax 的平滑与可训练性。

> 也有些实现变体（如「点积注意力」原始论文的对照实验、Linformer 等）讨论其他缩放/近似方式，但 $\\sqrt{d_k}$ 是标准做法。

### 5. 多头注意力

$$\\mathrm{head}_i = \\mathrm{Attention}(XW_Q^{(i)},\\; XW_K^{(i)},\\; XW_V^{(i)})$$

$$\\mathrm{MultiHead}(X) = \\mathrm{Concat}(\\mathrm{head}_1, \\dots, \\mathrm{head}_h)\\, W_O$$

每个头在 $d_k = d_v = d_{model}/h$ 维子空间上独立计算；多个头捕获不同关系模式，总计算量与单头相同（维度被分摊）。$W_O$ 将所有头的结果混合并投影回 $d_{model}$。

### 6. 掩码（因果注意力）

语言模型在预测第 $i$ 个 token 时不能看到 $j > i$ 的 token（否则是作弊）。做法是在 softmax 之前把上三角的得分设为 $-\\infty$，使其权重变为 0：

$$\\tilde S_{ij} = \\begin{cases} S_{ij}/\\sqrt{d_k}, & j \\le i \\\\ -\\infty, & j > i \\end{cases}$$

### 7. 位置编码

自注意力对输入行的**置换是等变的**：交换两个 token 的位置，输出也只是相应交换——模型本身不知道顺序。必须显式注入位置信息：

- **正弦位置编码**（原论文）：$PE_{(pos, 2i)} = \\sin(pos/10000^{2i/d})$，$PE_{(pos, 2i+1)} = \\cos(pos/10000^{2i/d})$，允许外推到更长序列；
- **可学习位置嵌入**：每个位置一个可训练向量（BERT 使用）；
- **RoPE（旋转位置编码）**：把位置作为旋转角度作用到 Q/K 上，是现代大语言模型的主流选择（把相对位置编码进内积）。

### 8. Transformer 块的数据流

一个编码器层（Pre-LN 版本）：

$$U = \\mathrm{LN}(X)$$
$$X' = X + \\mathrm{MultiHead}(U)$$
$$X'' = X' + \\mathrm{FFN}(\\mathrm{LN}(X'))$$

其中 $\\mathrm{FFN}(x) = \\mathrm{GELU}(xW_1 + b_1)W_2 + b_2$（逐 token 独立作用，通常先升维到 $4d$ 再降回）。**残差连接**提供梯度直通路径并让每层只需学习「修正量」；**LayerNorm** 对每个 token 的向量沿特征维归一化，稳定训练。堆叠 $N$ 层即得 Transformer 编码器/解码器。

### 9. 复杂度

注意力矩阵是 $n\\times n$：

- 计算与显存：$O(n^2 d)$，$n$ 为序列长度。这是长上下文模型的核心瓶颈，催生了 FlashAttention（IO 优化）、稀疏/线性注意力、状态空间模型（Mamba）等研究；
- 参数量：每个头 $3 d_{model} d_k + d_{model} d_v \\approx 3 d^2/h$，多头合计约 $3d^2$（再乘层数）。`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `下方的 **Attention Visualizer** 把整个计算过程可视化。建议按这个顺序观察：

1. **Embeddings → Q / K / V**：每个 token 先变成向量（带位置信息的正弦波）；三个投影矩阵（在可视化中为确定性随机权重）得到 Q、K、V 三张矩阵。
2. **Scores 热力图**：$QK^\\top/\\sqrt{d_k}$ 的每一行是「某个 token 对全句的原始打分」；看哪一列最亮。
3. **Weights 热力图**：对每一行做 Softmax 后的结果——每行颜色深浅加起来为 1，读法是「这一行（Query token）把注意力的百分之几给了这一列（Key token）」。
4. **输出聚合**：$O = AV$，即每个 token 的新向量是 V 各行的加权平均。
5. **多头对比**：切换 head 1 / head 2 / mean，同一句子不同 head 的注意力分布截然不同——这正是多头的意义。

**关键模式**：
- 权重矩阵的**每一行和为 1**（Softmax 的作用）；
- 如果某个 token 的注意力分散在整句，说明它需要全局上下文；若集中在自己或邻近 token，说明它主要在「看局部」；
- 方向别搞反：**第 i 行 = 谁在看；第 j 列 = 被看的人**。`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "attention",
      markdown:
        "在 Attention Visualizer 中输入或选择 token 序列，调整维度和头数，逐层查看 Q/K/V、scores、softmax 权重、输出与多头对比；点击某个 token 查看它的注意力分布条形图。",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `用 NumPy 从零实现缩放点积注意力与多头注意力：

\`\`\`python
import numpy as np

def softmax(x, axis=-1):
    x = x - x.max(axis=axis, keepdims=True)
    e = np.exp(x)
    return e / e.sum(axis=axis, keepdims=True)

def scaled_dot_product_attention(Q, K, V, mask=None):
    """
    Q: (n, dk)  K: (n, dk)  V: (n, dv)
    返回: output (n, dv), 权重矩阵 weights (n, n)
    """
    dk = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(dk)            # (n, n)
    if mask is not None:
        scores = np.where(mask, scores, -np.inf)   # 因果掩码
    weights = softmax(scores, axis=-1)        # 每行和为 1
    output = weights @ V                      # 加权聚合
    return output, weights

class MultiHeadAttention:
    def __init__(self, d_model, n_heads, seed=0):
        rng = np.random.default_rng(seed)
        assert d_model % n_heads == 0
        self.d_model, self.h = d_model, n_heads
        self.dk = d_model // n_heads
        scale = 1 / np.sqrt(d_model)
        self.Wq = rng.normal(0, scale, (d_model, d_model))
        self.Wk = rng.normal(0, scale, (d_model, d_model))
        self.Wv = rng.normal(0, scale, (d_model, d_model))
        self.Wo = rng.normal(0, scale, (d_model, d_model))

    def __call__(self, X):
        """X: (n, d_model)"""
        n = X.shape[0]
        Q, K, V = X @ self.Wq, X @ self.Wk, X @ self.Wv
        # 拆分多头: (n, h, dk) -> (h, n, dk)
        Q = Q.reshape(n, self.h, self.dk).transpose(1, 0, 2)
        K = K.reshape(n, self.h, self.dk).transpose(1, 0, 2)
        V = V.reshape(n, self.h, self.dk).transpose(1, 0, 2)
        heads = []
        for i in range(self.h):
            out, _ = scaled_dot_product_attention(Q[i], K[i], V[i])
            heads.append(out)
        concat = np.concatenate(heads, axis=-1)   # (n, d_model)
        return concat @ self.Wo

# 示例
X = np.array([
    [1.0, 0.5, 0.2, 0.1],   # token "The"
    [0.2, 0.9, 0.8, 0.1],   # token "cat"
    [0.1, 0.3, 0.7, 0.9],   # token "sat"
], dtype=float)
mha = MultiHeadAttention(d_model=4, n_heads=2)
print(mha(X).round(3))
\`\`\`

> PyTorch 中对应 \`nn.MultiheadAttention(d_model, n_heads)\` 或 \`torch.nn.functional.scaled_dot_product_attention\`（内置 FlashAttention 加速）。`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **大语言模型**：GPT 系列（仅解码器 + 因果掩码）、BERT（仅编码器 + 双向注意力）、T5（编解码器）等全部基于 Transformer。
- **蛋白质语言模型**：ESM-2、ProtBERT 等把氨基酸序列当作 token 序列做自注意力，用于结构预测与功能注释；AlphaFold 的表示模块同样基于注意力。
- **分子与材料**：分子图可线性化为 SMILES 序列输入 Transformer；也有图注意力网络（GAT）处理分子图。
- **视觉 Transformer（ViT）**：把图像切成 patch 序列 + 位置编码，注意力在 patch 之间建模全局关系。
- **多模态**：CLIP 用双塔 Transformer 对齐图文嵌入；视觉语言模型把图像 token 与文本 token 拼接后统一处理。
- **长上下文与效率**：FlashAttention、稀疏注意力、状态空间模型（Mamba）等前沿方向都围绕注意力的 $O(n^2)$ 瓶颈展开，属于「前沿研究」模块内容。`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "tf-q1",
          question: "在自注意力中，Query、Key、Value 分别扮演什么角色？",
          options: [
            "Query 提问、Key 提供索引/匹配、Value 提供被聚合的内容",
            "Query 是输入、Key 是输出、Value 是标签",
            "三者是同一个矩阵的不同列",
            "Query 用于编码位置、Key 用于归一化、Value 用于激活",
          ],
          correctIndex: 0,
          explanation:
            "用点积衡量 Query 与每个 Key 的匹配度，经 softmax 得到权重，再对 Value 加权求和。三者都是输入 X 经可学习线性投影得到。",
        },
        {
          id: "tf-q2",
          question: "为什么缩放点积注意力要除以 √d_k？",
          options: [
            "为了让输出向量的长度为 1",
            "点积方差随维度 d_k 线性增长，缩放可防止 softmax 过度饱和、梯度消失",
            "为了减少参数量",
            "因为这样可以让注意力权重之和不为 1",
          ],
          correctIndex: 1,
          explanation:
            "q·k 的方差约等于 d_k。除以 √d_k 后方差归一为 ~1，softmax 输入不会过大，避免近似 one-hot 导致梯度接近 0，训练更稳定。",
        },
        {
          id: "tf-q3",
          question: "自注意力机制本身对序列顺序的处理方式是？",
          options: [
            "天然知道每个 token 的位置",
            "对输入置换是等变的——不包含位置信息，必须额外加入位置编码（如正弦编码、可学习位置嵌入或 RoPE）",
            "只处理排在第一位和最后一位的 token",
            "顺序完全由 softmax 决定",
          ],
          correctIndex: 1,
          explanation:
            "交换输入的两行，输出也只是相应交换，所以单靠自注意力无法区分「猫追狗」和「狗追猫」。位置编码显式注入顺序信息。",
        },
        {
          id: "tf-q4",
          question: "多头注意力相比单头注意力的主要优势是？",
          options: [
            "计算量比单头大 h 倍，所以更准确",
            "多组独立的 Q/K/V 投影让不同头在不同子空间学习不同类型的关系模式",
            "能够完全替代位置编码",
            "保证注意力权重矩阵是对称的",
          ],
          correctIndex: 1,
          explanation:
            "每个头在 d/h 维子空间独立计算注意力，可分别关注指代、句法、邻接等不同模式；拼接后经 W_O 混合。总维度与计算量和单头基本相当。",
        },
        {
          id: "tf-q5",
          question: "在解码器/语言模型中，因果掩码（causal mask）的作用是？",
          options: [
            "让每个 token 只能关注自己和之前的 token，防止看到未来信息",
            "把注意力权重全部置为相等",
            "屏蔽输入中的标点符号",
            "提升 O(n²) 到 O(n)",
          ],
          correctIndex: 0,
          explanation:
            "自回归生成时预测第 i 个 token 不能依赖 j>i 的 token。实现上在 softmax 前把上三角得分设为 −∞，softmax 后权重为 0。",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "自注意力让每个 token 直接与所有 token 交互：$Q=XW_Q, K=XW_K, V=XW_V$。",
        "缩放点积注意力：$\\mathrm{softmax}(QK^\\top/\\sqrt{d_k})V$；行归一化权重矩阵，每行和为 1。",
        "除以 $\\sqrt{d_k}$ 归一化点积方差防止 softmax 饱和；多头在不同子空间并行学习多种关系。",
        "位置编码（正弦/可学习/RoPE）注入顺序信息；Transformer 块 = 多头注意力 + FFN + 残差 + LayerNorm。",
        "注意力的 $O(n^2)$ 复杂度是研究热点（FlashAttention、稀疏注意力、Mamba 等）。",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "Transformer 依赖矩阵乘法与神经网络基础；它的自然延伸是大语言模型、词嵌入、位置编码与视觉 Transformer。反向传播在注意力层上同样适用。",
      relatedCourses: ["neural-network", "backpropagation"],
      relatedNodes: [
        "math-matrix-multiplication",
        "ai-embeddings",
        "ai-positional-encoding",
        "ai-llm",
        "arch-vit",
      ],
    },
  ],
};
