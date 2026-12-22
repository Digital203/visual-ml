import type { Course } from "@/lib/types";

export const logisticRegressionCourse: Course = {
  slug: "logistic-regression",
  moduleId: "classical",
  order: 2,
  title: "Logistic Regression",
  titleZh: "逻辑回归",
  tagline: "用 Sigmoid 把线性输出变成概率",
  taglineEn: "Turning linear outputs into probabilities with the Sigmoid",
  description:
    "理解逻辑回归如何把线性模型改造成概率分类器：Sigmoid、交叉熵损失、决策边界以及梯度为何与线性回归惊人地一致。",
  descriptionEn:
    "See how logistic regression turns a linear model into a probabilistic classifier: the Sigmoid, the cross-entropy loss, decision boundaries, and why the gradient ends up strikingly similar to that of linear regression.",
  difficulty: "beginner",
  estimatedMinutes: 30,
  nodeIds: ["ml-logistic-regression"],
  prerequisites: ["linear-regression", "math-probability"],
  widgets: ["sigmoid-lab", "nn-playground"],
  accent: "#0e8a7d",
  glyph: "σ",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "理解为什么线性回归不能直接用于分类，以及「输出概率」的需求从何而来。",
        "掌握 Sigmoid 函数的定义、形状与导数性质 $\\sigma'(z)=\\sigma(z)(1-\\sigma(z))$。",
        "推导二元交叉熵损失，并解释它为何等价于伯努利分布的负对数似然。",
        "说明逻辑回归决策边界为何是线性的，以及如何升至非线性边界。",
      ],
      itemsEn: [
        "Understand why linear regression cannot be used for classification directly, and where the need for \"outputting a probability\" comes from.",
        "Master the definition, shape, and derivative property of the Sigmoid function, $\\sigma'(z)=\\sigma(z)(1-\\sigma(z))$.",
        "Derive the binary cross-entropy loss and explain why it is the negative log-likelihood of a Bernoulli distribution.",
        "Explain why the decision boundary of logistic regression is linear, and how to obtain nonlinear boundaries.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要逻辑回归？",
      markdown: `在二分类问题（邮件是否为垃圾邮件、肿瘤是否为恶性、分子是否具有活性）中，目标是输出属于某一类的**概率**，而不只是一个实数。

如果直接把线性回归 $w x + b$ 的输出当作概率，会遇到两个问题：

1. 输出范围是 $(-\\infty, +\\infty)$，而概率必须在 $[0, 1]$ 之间；
2. 远离决策边界的样本会得到极大的更新力度，对离群点过于敏感。

**逻辑回归**的解决方案很优雅：保留线性打分 $z = w^\\top x + b$，但通过一个**压缩函数**把打分映射到 $(0, 1)$ 区间，从而可以解释为「属于正类的概率」。

可以说：**线性回归提供给模型一个分数，逻辑回归把这个分数翻译成概率。**`,
      markdownEn: `In binary classification problems (is this email spam, is this tumor malignant, is this molecule active), the goal is to output the **probability** of belonging to a class, not merely a real number.

Using the output of linear regression $w x + b$ directly as a probability runs into two problems:

1. its range is $(-\\infty, +\\infty)$, while a probability must lie in $[0, 1]$;
2. samples far from the decision boundary receive huge update pressure, making the model overly sensitive to outliers.

**Logistic regression** offers an elegant fix: keep the linear score $z = w^\\top x + b$, but pass it through a **squashing function** that maps the score into the $(0, 1)$ interval, so it can be read as "the probability of belonging to the positive class".

In short: **linear regression hands the model a score; logistic regression translates that score into a probability.**`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**Sigmoid 函数** $\\sigma(z) = \\frac{1}{1+e^{-z}}$ 是一条平滑的 S 形曲线：

- 当 $z = 0$ 时，$\\sigma(0) = 0.5$；
- $z$ 越大，$\\sigma(z)$ 越接近 1（倾向于正类）；
- $z$ 越小，$\\sigma(z)$ 越接近 0（倾向于负类）；
- 在 $z = 0$ 附近斜率最大，两侧逐渐饱和。

把 $z = w x + b$ 代入：**决策边界就是 $z = 0$ 这条线**，即 $w x + b = 0$；在一维是一点，二维是一直线，高维是一超平面。参数 $w$ 的**方向**决定边界朝向，**大小**决定 Sigmoid 过渡的陡峭程度。

训练时，逻辑回归的直觉是：让正类样本的预测概率趋近于 1，负类样本的预测概率趋近于 0；交叉熵损失恰好惩罚「自信地预测错误」的样本。`,
      markdownEn: `The **Sigmoid function** $\\sigma(z) = \\frac{1}{1+e^{-z}}$ is a smooth S-shaped curve:

- at $z = 0$, $\\sigma(0) = 0.5$;
- the larger $z$ is, the closer $\\sigma(z)$ gets to 1 (leaning toward the positive class);
- the smaller $z$ is, the closer $\\sigma(z)$ gets to 0 (leaning toward the negative class);
- the slope is steepest near $z = 0$ and the curve saturates on both sides.

Substituting $z = w x + b$: **the decision boundary is exactly the line $z = 0$**, i.e. $w x + b = 0$ — a single point in one dimension, a line in two, a hyperplane in higher dimensions. The **direction** of $w$ sets the orientation of the boundary; its **magnitude** sets how steep the Sigmoid transition is.

During training, the intuition behind logistic regression is: push the predicted probability of positive samples toward 1 and that of negative samples toward 0; the cross-entropy loss punishes exactly those samples that are "confidently wrong".`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**Sigmoid 函数**：$\\sigma(z)=\\frac{1}{1+e^{-z}}$，把实数映射到 $(0,1)$。",
        "**对数几率（Log-odds）**：$\\log\\frac{p}{1-p} = w^\\top x + b$，说明逻辑回归对几率取了对数后是线性的。",
        "**交叉熵损失（Cross-Entropy）**：$L = -\\frac1n\\sum_i [y_i\\log\\hat y_i + (1-y_i)\\log(1-\\hat y_i)]$。",
        "**决策边界**：$w^\\top x + b = 0$，线性超平面；阈值为 0.5 时即在此处。",
        "**梯度**：$\\frac{\\partial L}{\\partial w} = \\frac1n\\sum_i (\\hat y_i - y_i) x_i$，形式与线性回归一致（但 $\\hat y_i$ 经过了 Sigmoid）。",
      ],
      itemsEn: [
        "**Sigmoid function**: $\\sigma(z)=\\frac{1}{1+e^{-z}}$, mapping real numbers into $(0,1)$.",
        "**Log-odds**: $\\log\\frac{p}{1-p} = w^\\top x + b$ — logistic regression is linear once you take the log of the odds.",
        "**Cross-Entropy loss**: $L = -\\frac1n\\sum_i [y_i\\log\\hat y_i + (1-y_i)\\log(1-\\hat y_i)]$.",
        "**Decision boundary**: $w^\\top x + b = 0$, a linear hyperplane; with a threshold of 0.5 this is exactly where the class flips.",
        "**Gradient**: $\\frac{\\partial L}{\\partial w} = \\frac1n\\sum_i (\\hat y_i - y_i) x_i$, the same form as in linear regression (except that $\\hat y_i$ has passed through the Sigmoid).",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 模型定义

对输入 $x \\in \\mathbb{R}^d$，模型输出正类概率：

$$z = w^\\top x + b, \\qquad \\hat{y} = \\sigma(z) = \\frac{1}{1 + e^{-z}}$$

**Sigmoid 的导数**（后面推导梯度时要用）：

$$\\sigma'(z) = \\sigma(z)\\big(1 - \\sigma(z)\\big) = \\hat{y}(1-\\hat{y})$$

验证：$\\sigma'(z) = \\frac{e^{-z}}{(1+e^{-z})^2} = \\frac{1}{1+e^{-z}} \\cdot \\frac{e^{-z}}{1+e^{-z}} = \\sigma(z)(1-\\sigma(z))$。

### 2. 从极大似然到交叉熵

把标签 $y \\in \\{0, 1\\}$ 看作伯努利随机变量，其概率为 $\\hat{y}$：

$$P(y \\mid x) = \\hat{y}^{\\,y} (1 - \\hat{y})^{\\,1-y}$$

对 $n$ 个独立样本取负对数似然（NLL）：

$$L(w, b) = -\\frac{1}{n}\\sum_{i=1}^{n} \\Big[ y_i \\log \\hat{y}_i + (1 - y_i) \\log(1 - \\hat{y}_i) \\Big]$$

这正是**二元交叉熵损失**。它对「预测概率与真实标签的差异」给出凸的上界，且当预测正确且自信时损失趋于 0，当预测错误且自信时损失趋于 $+\\infty$。

### 3. 梯度推导

对单个样本 $L_i = -[y\\log\\hat y + (1-y)\\log(1-\\hat y)]$，链式法则：

$$\\frac{\\partial L_i}{\\partial z} = \\frac{\\partial L_i}{\\partial \\hat y} \\cdot \\frac{\\partial \\hat y}{\\partial z} = \\left( -\\frac{y}{\\hat y} + \\frac{1-y}{1-\\hat y} \\right)\\hat y(1-\\hat y) = \\hat y - y$$

中间项被 Sigmoid 导数完美抵消，得到极其简洁的结果：

$$\\frac{\\partial L}{\\partial w} = \\frac{1}{n}\\sum_{i=1}^{n} (\\hat y_i - y_i)\\, x_i, \\qquad \\frac{\\partial L}{\\partial b} = \\frac{1}{n}\\sum_{i=1}^{n} (\\hat y_i - y_i)$$

> 注意与线性回归对比：线性回归的梯度多一个因子 $2$ 和不同损失形式，但结构上都是「**预测误差 × 输入**」。这也是广义线性模型（GLM）统一框架的体现。

### 4. 多分类推广：Softmax 回归

对于 $K$ 类，输出与权重为：

$$\\hat y_k = \\frac{e^{z_k}}{\\sum_{j=1}^{K} e^{z_j}}, \\qquad z_k = w_k^\\top x + b_k$$

损失为 $L = -\\frac1n\\sum_i \\log \\hat y_{i, y_i}$。softmax + 交叉熵的梯度同样是 $\\hat y - y$ 的向量形式。`,
      markdownEn: `### 1. Model definition

For an input $x \\in \\mathbb{R}^d$, the model outputs the probability of the positive class:

$$z = w^\\top x + b, \\qquad \\hat{y} = \\sigma(z) = \\frac{1}{1 + e^{-z}}$$

**The derivative of the Sigmoid** (we will need it when deriving the gradient):

$$\\sigma'(z) = \\sigma(z)\\big(1 - \\sigma(z)\\big) = \\hat{y}(1-\\hat{y})$$

Check: $\\sigma'(z) = \\frac{e^{-z}}{(1+e^{-z})^2} = \\frac{1}{1+e^{-z}} \\cdot \\frac{e^{-z}}{1+e^{-z}} = \\sigma(z)(1-\\sigma(z))$.

### 2. From maximum likelihood to cross-entropy

Treat the label $y \\in \\{0, 1\\}$ as a Bernoulli random variable with probability $\\hat{y}$:

$$P(y \\mid x) = \\hat{y}^{\\,y} (1 - \\hat{y})^{\\,1-y}$$

Taking the negative log-likelihood (NLL) over $n$ independent samples:

$$L(w, b) = -\\frac{1}{n}\\sum_{i=1}^{n} \\Big[ y_i \\log \\hat{y}_i + (1 - y_i) \\log(1 - \\hat{y}_i) \\Big]$$

This is exactly the **binary cross-entropy loss**. It gives a convex upper bound on "the gap between the predicted probability and the true label": the loss tends to 0 when the prediction is correct and confident, and to $+\\infty$ when it is wrong and confident.

### 3. Deriving the gradient

For a single sample $L_i = -[y\\log\\hat y + (1-y)\\log(1-\\hat y)]$, the chain rule gives:

$$\\frac{\\partial L_i}{\\partial z} = \\frac{\\partial L_i}{\\partial \\hat y} \\cdot \\frac{\\partial \\hat y}{\\partial z} = \\left( -\\frac{y}{\\hat y} + \\frac{1-y}{1-\\hat y} \\right)\\hat y(1-\\hat y) = \\hat y - y$$

The middle terms cancel perfectly against the Sigmoid derivative, leaving a remarkably clean result:

$$\\frac{\\partial L}{\\partial w} = \\frac{1}{n}\\sum_{i=1}^{n} (\\hat y_i - y_i)\\, x_i, \\qquad \\frac{\\partial L}{\\partial b} = \\frac{1}{n}\\sum_{i=1}^{n} (\\hat y_i - y_i)$$

> Compare with linear regression: its gradient carries an extra factor of $2$ and a different loss form, but structurally both are "**prediction error × input**". This is a manifestation of the unified generalized linear model (GLM) framework.

### 4. The multiclass extension: Softmax regression

For $K$ classes, the outputs and weights are:

$$\\hat y_k = \\frac{e^{z_k}}{\\sum_{j=1}^{K} e^{z_j}}, \\qquad z_k = w_k^\\top x + b_k$$

The loss is $L = -\\frac1n\\sum_i \\log \\hat y_{i, y_i}$. The gradient of softmax + cross-entropy is again the vector form of $\\hat y - y$.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `想象一条一维特征轴上的二分类问题：正负样本分别聚集在两侧。逻辑回归学到的就是：
- 一个**线性打分函数** $z = wx + b$（一条直线）；
- 把直线上的每个点通过 **Sigmoid** 映射为概率曲线：在 $z=0$ 处概率恰为 0.5，远离边界时趋于 0 或 1。

如果特征扩展到二维，半透明的概率等高图就会呈现一个「S 形过渡带」：决策边界是中间 probability = 0.5 的那条直线，越靠近两侧颜色越饱和（置信度越高）。

下方的 Neural Network Playground 中的「1 个神经元 + sigmoid 激活」其实就是一个逻辑回归模型，你可以在那里观察它形成的线性决策边界。`,
      markdownEn: `Picture a binary classification problem on a one-dimensional feature axis: positive and negative samples cluster on opposite sides. What logistic regression learns is:
- a **linear scoring function** $z = wx + b$ (a straight line);
- every point on that line mapped through the **Sigmoid** into a probability curve: the probability is exactly 0.5 where $z=0$, and tends to 0 or 1 far from the boundary.

Extend the features to two dimensions and the translucent probability contour plot shows an "S-shaped transition band": the decision boundary is the central line where probability = 0.5, and the colours get more saturated toward the two sides (higher confidence).

In the Neural Network Playground below, "1 neuron + sigmoid activation" is precisely a logistic regression model — you can watch the linear decision boundary it forms there.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "sigmoid-lab",
      markdown:
        "拖动蓝色「斜率」与橙色「截距」手柄改变决策直线：散点按预测概率 P(y=1) 重新着色，悬停任一样本可在右下两张图上看到它的 z 如何经过 σ(z) 变成概率、该概率在当前标签下产生多大 BCE 损失。目标：把「平均 BCE」拖到最小，再对比「准确率」——感受为什么训练要优化平滑的损失而不是离散的准确率。",
      markdownEn:
        "Drag the blue \"slope\" and orange \"intercept\" handles to move the decision line: the scatter points are recolored by their predicted probability P(y=1). Hover over any sample to see, in the two panels at the bottom right, how its z becomes a probability through σ(z), and how much BCE loss that probability incurs under its label. Goal: drag the \"mean BCE\" to its minimum, then compare it with \"accuracy\" — and feel why training optimizes a smooth loss rather than a discrete accuracy.",
    },
    {
      id: "experiment-playground",
      kind: "experiment",
      title: "Extension · 延伸实验：单神经元就是逻辑回归",
      widget: "nn-playground",
      markdown:
        "在 Neural Network Playground 里选择只有一个隐藏层且宽度为 1、激活函数为 sigmoid 的网络，观察它如何在 Gaussian 数据集上学到一条直线决策边界——这就是逻辑回归的几何图像。",
      markdownEn:
        "In the Neural Network Playground, choose a network with a single hidden layer of width 1 and a sigmoid activation, and watch it learn a straight-line decision boundary on the Gaussian dataset — this is the geometric picture of logistic regression.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def fit_logistic(X, y, lr=0.1, steps=2000):
    """X: (n, d) 特征，y: (n,) 标签 0/1"""
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0
    for _ in range(steps):
        p = sigmoid(X @ w + b)          # 预测概率
        grad_w = (1 / n) * (X.T @ (p - y))   # 梯度: (预测 - 真实) × 特征
        grad_b = (1 / n) * np.sum(p - y)
        w -= lr * grad_w
        b -= lr * grad_b
    return w, b

def predict_proba(X, w, b):
    return sigmoid(X @ w + b)

# 示例：两个高斯簇
rng = np.random.default_rng(0)
X0 = rng.normal(loc=[-1.5, -1.0], scale=0.5, size=(200, 2))
X1 = rng.normal(loc=[ 1.5,  1.0], scale=0.5, size=(200, 2))
X = np.vstack([X0, X1])
y = np.hstack([np.zeros(200), np.ones(200)])

w, b = fit_logistic(X, y, lr=0.5, steps=1000)
print("weights:", w, "bias:", b)
print("accuracy:", np.mean((predict_proba(X, w, b) > 0.5) == y))
\`\`\`

> 工程实现中建议直接使用 \`sklearn.linear_model.LogisticRegression\`，它内部使用 L-BFGS 等更高效的优化器，并默认带 L2 正则化。`,
      markdownEn: `\`\`\`python
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def fit_logistic(X, y, lr=0.1, steps=2000):
    """X: (n, d) features, y: (n,) labels 0/1"""
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0
    for _ in range(steps):
        p = sigmoid(X @ w + b)          # predicted probabilities
        grad_w = (1 / n) * (X.T @ (p - y))   # gradient: (predicted - true) × features
        grad_b = (1 / n) * np.sum(p - y)
        w -= lr * grad_w
        b -= lr * grad_b
    return w, b

def predict_proba(X, w, b):
    return sigmoid(X @ w + b)

# Example: two Gaussian clusters
rng = np.random.default_rng(0)
X0 = rng.normal(loc=[-1.5, -1.0], scale=0.5, size=(200, 2))
X1 = rng.normal(loc=[ 1.5,  1.0], scale=0.5, size=(200, 2))
X = np.vstack([X0, X1])
y = np.hstack([np.zeros(200), np.ones(200)])

w, b = fit_logistic(X, y, lr=0.5, steps=1000)
print("weights:", w, "bias:", b)
print("accuracy:", np.mean((predict_proba(X, w, b) > 0.5) == y))
\`\`\`

> In production code, prefer \`sklearn.linear_model.LogisticRegression\`: it uses more efficient optimizers such as L-BFGS internally and applies L2 regularization by default.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **医学诊断**：根据生化指标预测患病概率，输出可解释为风险分数，是临床风险模型（如 Logistic EuroSCORE）的基础。
- **生物信息学**：预测突变是否有害（致病性）、分子是否有活性；系数的符号常被解释为特征的重要性方向。
- **文本分类基线与 CTR 预估**：垃圾邮件过滤、广告点击率预测中，逻辑回归因速度快、可解释、易于在线更新而长期被使用。
- **概率输出**：相比 SVM 只给出分类分数，逻辑回归直接输出校准较佳的概率，便于阈值调节和风险评估。
- **多分类**：Softmax 回归用于手写数字等中等规模分类任务；它也是理解神经网络中分类头（最后 softmax 层）的直接原型。`,
      markdownEn: `- **Medical diagnosis**: predict disease probability from biochemical markers; the output reads as a risk score, and it underlies clinical risk models such as Logistic EuroSCORE.
- **Bioinformatics**: predict whether a mutation is deleterious (pathogenic) or a molecule is active; the signs of the coefficients are often interpreted as the direction of each feature's importance.
- **Text-classification baseline and CTR prediction**: spam filtering and ad click-through-rate prediction have long relied on logistic regression for its speed, interpretability, and ease of online updates.
- **Probability outputs**: unlike an SVM, which only gives a classification score, logistic regression directly outputs reasonably calibrated probabilities, which makes threshold tuning and risk assessment easy.
- **Multiclass problems**: Softmax regression handles medium-scale tasks such as handwritten-digit classification; it is also the direct prototype for the classification head (the final softmax layer) of a neural network.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "logreg-q1",
          question: "逻辑回归中 Sigmoid 函数的作用是什么？",
          options: [
            "让损失函数变为凸函数",
            "把线性打分从实数域压缩到 (0, 1)，从而解释为概率",
            "直接计算准确率",
            "把输入特征标准化",
          ],
          correctIndex: 1,
          explanation:
            "σ(z) 将 z ∈ ℝ 映射到 (0,1)。它把线性模型的输出变成可解释的概率。注意使交叉熵损失为凸函数的是损失形式与线性参数化，而不是 Sigmoid 本身。",
        },
        {
          id: "logreg-q2",
          question: "在二元交叉熵 + Sigmoid 的设定下，梯度 ∂L/∂w 等于？",
          options: [
            "1/n · Σ (ŷᵢ − yᵢ) xᵢ，其中 ŷᵢ = σ(wᵀxᵢ + b)",
            "1/n · Σ (yᵢ − ŷᵢ)² xᵢ",
            "1/n · Σ (wᵀxᵢ + b − yᵢ) xᵢ，与线性回归完全一致",
            "无法写出解析式，只能用数值差分",
          ],
          correctIndex: 0,
          explanation:
            "链式法则中 σ'(z) 恰好与交叉熵求导产生的分母抵消，最终梯度是 (ŷ − y)x 的平均。注意与线性回归不同，此时 ŷ 经过了 Sigmoid，所以丢失函数是凸的、有解析梯度。",
        },
        {
          id: "logreg-q3",
          question: "标准逻辑回归（无特征工程）的决策边界是什么形状？",
          options: [
            "一定是圆形",
            "特征空间中的线性超平面 wᵀx + b = 0",
            "无法描述",
            "一定是过原点的直线",
          ],
          correctIndex: 1,
          explanation:
            "决策边界由 p = 0.5 ⇔ σ(z) = 0.5 ⇔ z = 0 ⇔ wᵀx + b = 0 决定，是线性超平面。要获得非线性边界需引入特征变换（如多项式特征）或叠加非线性模型。",
        },
      ],
      quizEn: [
        {
          id: "logreg-q1",
          question: "What is the role of the Sigmoid function in logistic regression?",
          options: [
            "It makes the loss function convex",
            "It compresses the linear score from the real line into (0, 1), so it can be interpreted as a probability",
            "It computes the accuracy directly",
            "It standardizes the input features",
          ],
          correctIndex: 1,
          explanation:
            "σ(z) maps z ∈ ℝ into (0,1), turning the output of the linear model into an interpretable probability. Note that what makes the cross-entropy loss convex is the form of the loss together with the linear parameterization, not the Sigmoid itself.",
        },
        {
          id: "logreg-q2",
          question: "Under binary cross-entropy + Sigmoid, what is the gradient ∂L/∂w?",
          options: [
            "1/n · Σ (ŷᵢ − yᵢ) xᵢ, where ŷᵢ = σ(wᵀxᵢ + b)",
            "1/n · Σ (yᵢ − ŷᵢ)² xᵢ",
            "1/n · Σ (wᵀxᵢ + b − yᵢ) xᵢ, exactly the same as linear regression",
            "No closed form exists; only numerical differences can be used",
          ],
          correctIndex: 0,
          explanation:
            "In the chain rule, σ'(z) exactly cancels the denominator produced by differentiating the cross-entropy, so the final gradient is the mean of (ŷ − y)x. Note that, unlike in linear regression, ŷ here has passed through the Sigmoid, which is what makes the loss convex with an analytic gradient.",
        },
        {
          id: "logreg-q3",
          question: "What shape does the decision boundary of standard logistic regression (no feature engineering) have?",
          options: [
            "Always a circle",
            "A linear hyperplane wᵀx + b = 0 in feature space",
            "It cannot be described",
            "Always a straight line through the origin",
          ],
          correctIndex: 1,
          explanation:
            "The decision boundary is determined by p = 0.5 ⇔ σ(z) = 0.5 ⇔ z = 0 ⇔ wᵀx + b = 0, a linear hyperplane. Nonlinear boundaries require feature transforms (e.g. polynomial features) or stacking nonlinear models on top.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "逻辑回归 = 线性打分 $z=w^\\top x+b$ + Sigmoid 输出概率，是对数几率的线性模型。",
        "训练目标（交叉熵）来自伯努利分布的负对数似然；梯度为 $\\frac1n\\sum(\\hat y_i - y_i)x_i$。",
        "决策边界是线性的；非线性的关键是特征变换或多层网络。",
        "多分类由 Softmax 回归推广：输出各类概率，梯度仍是「预测概率 − one-hot 标签」。",
      ],
      itemsEn: [
        "Logistic regression = linear score $z=w^\\top x+b$ + Sigmoid output probability; it is a linear model of the log-odds.",
        "The training objective (cross-entropy) is the negative log-likelihood of a Bernoulli distribution; the gradient is $\\frac1n\\sum(\\hat y_i - y_i)x_i$.",
        "The decision boundary is linear; the key to nonlinearity is feature transforms or deeper networks.",
        "Multiclass problems extend via Softmax regression: it outputs the probability of each class, and the gradient is still \"predicted probability − one-hot label\".",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "逻辑回归是线性回归的「概率化」表亲，也是单个感知机和神经网络输出层的基础。建议继续学习感知机与神经网络的基础课程。",
      markdownEn:
        "Logistic regression is the \"probabilistic\" cousin of linear regression, and the foundation of the single perceptron and of neural-network output layers. The natural next step is the introductory course on perceptrons and neural networks.",
      relatedCourses: ["linear-regression", "neural-network"],
      relatedNodes: ["ml-linear-regression", "dl-perceptron", "dl-loss"],
    },
  ],
};
