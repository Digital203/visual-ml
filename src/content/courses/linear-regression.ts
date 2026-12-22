import type { Course } from "@/lib/types";

export const linearRegressionCourse: Course = {
  slug: "linear-regression",
  moduleId: "classical",
  order: 1,
  title: "Linear Regression",
  titleZh: "线性回归",
  tagline: "用一条直线理解拟合、损失函数与梯度下降",
  taglineEn: "Understand fitting, loss functions, and gradient descent through a single straight line",
  description:
    "从最小二乘到梯度下降，完整理解线性回归的数学原理、几何直觉与优化过程，并亲手拖动参数观察残差与损失如何变化。",
  descriptionEn:
    "From least squares to gradient descent: a complete account of the mathematics, geometric intuition, and optimization of linear regression, with hands-on controls that let you drag the parameters and watch the residuals and loss respond.",
  difficulty: "beginner",
  estimatedMinutes: 35,
  nodeIds: ["ml-linear-regression", "dl-gradient-descent"],
  prerequisites: ["math-vector-matrix", "math-gradient"],
  widgets: ["linear-regression", "gradient-descent"],
  accent: "#2b46c8",
  glyph: "↗",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "理解线性回归模型 $\\hat{y} = wx + b$ 的几何意义：用一条直线（高维中是超平面）拟合数据。",
        "掌握均方误差（MSE）损失函数的定义，并能解释为什么选择平方误差。",
        "能推导 MSE 对斜率 $w$ 与截距 $b$ 的梯度，并说明梯度下降的更新规则。",
        "理解闭式解（正规方程）与梯度下降两种求解方式的关系与各自适用场景。",
        "通过交互实验观察学习率、迭代步数对收敛行为的影响。",
      ],
      itemsEn: [
        "Understand the geometric meaning of the linear model $\\hat{y} = wx + b$: fitting a straight line (a hyperplane in higher dimensions) to data.",
        "Master the definition of the mean squared error (MSE) loss, and explain why squared error is chosen.",
        "Derive the gradients of MSE with respect to the slope $w$ and intercept $b$, and state the gradient descent update rule.",
        "Understand how the closed-form solution (normal equation) and gradient descent relate, and when each is appropriate.",
        "Observe through the interactive experiment how the learning rate and number of iterations affect convergence.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要线性回归？",
      markdown: `假设你收集了一批房屋面积与成交价格的数据，希望**根据面积预测价格**。你不想只记住这几条样本，而是希望得到一个可以推广到新数据的**规则**。

线性回归回答的就是最朴素的问题：

> 如果目标 $y$ 与特征 $x$ 之间大致呈线性关系，那么**哪一条直线是最好的拟合？**「最好」又该如何度量？

它之所以重要，不只因为它简单，更因为它是几乎所有后续内容的地基：

- **损失函数**：均方误差是最常见的损失形式，逻辑回归、神经网络都在沿用它的思想。
- **优化方法**：闭式解展示了「直接求极小值」的思路，而梯度下降展示了「迭代逼近」的思路——后者是深度学习训练引擎的原型。
- **评估与解释**：斜率表示「$x$ 每增加 1 个单位，$y$ 平均变化多少」，这使线性回归至今仍是统计分析、生物医学与经济学中解释性最强的工具之一。`,
      markdownEn: `Suppose you have collected data on house sizes and sale prices, and you want to **predict the price from the size**. Memorising the few samples you have is not enough — you want a **rule** that generalises to new data.

Linear regression answers the most basic question of all:

> If the target $y$ and the feature $x$ are roughly related linearly, then **which straight line is the best fit?** And how should "best" be measured?

It matters not only because it is simple, but because it is the foundation of almost everything that follows:

- **Loss functions**: mean squared error is the most common loss form; logistic regression and neural networks inherit its ideas.
- **Optimization methods**: the closed-form solution shows how to "minimize directly", while gradient descent shows how to "approach iteratively" — the latter is the prototype of the deep learning training engine.
- **Evaluation and interpretation**: the slope says "for each 1-unit increase in $x$, $y$ changes on average by ...", which makes linear regression one of the most interpretable tools in statistics, biomedicine, and economics to this day.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把每个样本画成平面上的一个点 $(x_i, y_i)$。我们要找一条直线，使它「离所有点都尽量近」。

**怎么衡量「近」？** 对每个点，把真实值与预测值之差 $y_i - \\hat{y}_i$ 画成一条竖直的小线段，这就是**残差（residual）**。残差有正有负，直接相加会相互抵消，所以先平方再求和：

- 平方保证每一项都是正的；
- 平方会放大大的误差，让直线更不愿意「忽略」离群点；
- 平方函数处处可导，方便求梯度。

于是问题变成：**移动直线（改变斜率 $w$ 和截距 $b$），使所有残差的平方和（或均值）最小。**

几何上，当直线穿过数据点的「重心」$ (\\bar{x}, \\bar{y}) $ 时截距才最优；而斜率则平衡了「直线上升的速度」与「点的散布方向」。可以把损失函数想象成一个以 $(w, b)$ 为坐标的**碗**，最优参数就在碗底。`,
      markdownEn: `Plot every sample as a point $(x_i, y_i)$ in the plane. We want a straight line that lies "as close as possible" to all of them.

**How do we measure "close"?** For each point, draw the vertical segment between the true value and the prediction, $y_i - \\hat{y}_i$ — this is the **residual**. Residuals can be positive or negative, so summing them directly would let them cancel out. That is why we square first and then sum:

- squaring guarantees every term is positive;
- squaring amplifies large errors, making the line reluctant to "ignore" outliers;
- the square function is differentiable everywhere, which makes gradients easy.

The problem therefore becomes: **move the line (change the slope $w$ and intercept $b$) so that the sum (or mean) of squared residuals is minimized.**

Geometrically, the intercept is optimal only when the line passes through the "center of mass" of the data $ (\\bar{x}, \\bar{y}) $; the slope balances "how fast the line climbs" against "the direction the points scatter". You can picture the loss function as a **bowl** over the coordinates $(w, b)$, with the optimal parameters at the bottom of the bowl.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**假设函数（Hypothesis）**：$\\hat{y} = wx + b$。$w$ 是斜率（权重），$b$ 是截距（偏置）。多元情形为 $\\hat{y} = \\mathbf{w}^\\top \\mathbf{x} + b$。",
        "**残差（Residual）**：$e_i = \\hat{y}_i - y_i$，预测值与真实值之差。",
        "**损失函数（Loss Function）**：用均方误差 $L(w,b) = \\frac{1}{n}\\sum_{i=1}^{n}(\\hat{y}_i - y_i)^2$ 量化整条直线的拟合好坏。",
        "**梯度下降（Gradient Descent）**：沿负梯度方向反复更新参数：$w \\leftarrow w - \\eta \\frac{\\partial L}{\\partial w}$，$\\eta$ 为学习率。",
        "**闭式解（Normal Equation）**：对损失函数求导并令其为零，可直接得到最优参数的解析表达式。",
        "**决定系数 $R^2$**：衡量模型解释了目标变量多大比例的变化，$R^2 = 1 - \\frac{SS_{res}}{SS_{tot}}$。",
      ],
      itemsEn: [
        "**Hypothesis**: $\\hat{y} = wx + b$. $w$ is the slope (weight) and $b$ is the intercept (bias). The multivariate form is $\\hat{y} = \\mathbf{w}^\\top \\mathbf{x} + b$.",
        "**Residual**: $e_i = \\hat{y}_i - y_i$, the difference between prediction and truth.",
        "**Loss Function**: the mean squared error $L(w,b) = \\frac{1}{n}\\sum_{i=1}^{n}(\\hat{y}_i - y_i)^2$ quantifies how well the whole line fits.",
        "**Gradient Descent**: repeatedly update the parameters along the negative gradient: $w \\leftarrow w - \\eta \\frac{\\partial L}{\\partial w}$, where $\\eta$ is the learning rate.",
        "**Closed-form Solution (Normal Equation)**: differentiate the loss and set it to zero to obtain an analytic expression for the optimal parameters.",
        "**Coefficient of Determination $R^2$**: measures what fraction of the variation of the target the model explains, $R^2 = 1 - \\frac{SS_{res}}{SS_{tot}}$.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 模型与损失

给定 $n$ 个样本 $\\{(x_i, y_i)\\}_{i=1}^n$，模型为

$$\\hat{y}_i = w x_i + b$$

均方误差损失定义为

$$L(w, b) = \\frac{1}{n} \\sum_{i=1}^{n} \\big( w x_i + b - y_i \\big)^2$$

> 有些教材把损失写成 $\\frac{1}{2n}\\sum(\\hat{y}_i - y_i)^2$，系数 $\\tfrac{1}{2}$ 只是为了求导后消去 2，不影响最优解。

### 2. 梯度推导

对 $w$ 和 $b$ 分别应用链式法则。记残差 $e_i = w x_i + b - y_i$：

$$\\frac{\\partial L}{\\partial w} = \\frac{2}{n} \\sum_{i=1}^{n} e_i \\, x_i, \\qquad \\frac{\\partial L}{\\partial b} = \\frac{2}{n} \\sum_{i=1}^{n} e_i$$

**直观解释**：若大多数点位于直线上方（$e_i > 0$），梯度为正，更新 $w \\leftarrow w - \\eta \\cdot \\text{正数}$ 会让斜率减小；若 $\\bar{x} > 0$，$e_i$ 的平均为正也让截距减小。梯度会「拉住」参数，直到正负残差恰好抵消。

### 3. 梯度下降更新规则

$$w_{t+1} = w_t - \\eta \\, \\frac{2}{n} \\sum_{i=1}^{n} (w_t x_i + b_t - y_i)\\, x_i$$

$$b_{t+1} = b_t - \\eta \\, \\frac{2}{n} \\sum_{i=1}^{n} (w_t x_i + b_t - y_i)$$

其中 $\\eta > 0$ 是**学习率**：

- $\\eta$ 太小：收敛极慢，需要很多步；
- $\\eta$ 太大：参数在碗底两侧来回振荡，甚至**发散**。

对一元线性回归，可证明只要 $0 < \\eta < \\frac{1}{\\lambda_{\\max}}$（其中 $\\lambda_{\\max}$ 为 Hessian 最大特征值），损失单调下降。

### 4. 闭式解（正规方程）

令梯度为零：

$$\\frac{\\partial L}{\\partial b}=0 \\Rightarrow b = \\bar{y} - w \\bar{x}$$

$$\\frac{\\partial L}{\\partial w}=0 \\Rightarrow w = \\frac{\\sum_i (x_i - \\bar{x})(y_i - \\bar{y})}{\\sum_i (x_i - \\bar{x})^2} = \\frac{\\mathrm{Cov}(x, y)}{\\mathrm{Var}(x)}$$

写成矩阵形式，令 $\\mathbf{X}$ 每行是 $[1, x_i]$，$\\mathbf{y}$ 为标签向量，则

$$\\hat{\\boldsymbol{\\theta}} = (\\mathbf{X}^\\top \\mathbf{X})^{-1} \\mathbf{X}^\\top \\mathbf{y}$$

> **何时用哪个？** 闭式解一步到位，但需要计算 $(\\mathbf{X}^\\top\\mathbf{X})^{-1}$，复杂度约 $O(d^3)$；梯度下降不需要矩阵求逆、天然支持流式/大规模数据，是神经网络里唯一可行的方式。`,
      markdownEn: `### 1. Model and loss

Given $n$ samples $\\{(x_i, y_i)\\}_{i=1}^n$, the model is

$$\\hat{y}_i = w x_i + b$$

The mean squared error loss is defined as

$$L(w, b) = \\frac{1}{n} \\sum_{i=1}^{n} \\big( w x_i + b - y_i \\big)^2$$

> Some textbooks write the loss as $\\frac{1}{2n}\\sum(\\hat{y}_i - y_i)^2$; the factor $\\tfrac{1}{2}$ merely cancels the 2 after differentiation and does not affect the optimum.

### 2. Deriving the gradient

Apply the chain rule to $w$ and $b$ separately. Write the residual as $e_i = w x_i + b - y_i$:

$$\\frac{\\partial L}{\\partial w} = \\frac{2}{n} \\sum_{i=1}^{n} e_i \\, x_i, \\qquad \\frac{\\partial L}{\\partial b} = \\frac{2}{n} \\sum_{i=1}^{n} e_i$$

**Intuition**: if most points sit above the line ($e_i > 0$), the gradient is positive, and the update $w \\leftarrow w - \\eta \\cdot \\text{positive}$ shrinks the slope; if $\\bar{x} > 0$, a positive mean residual also pulls the intercept down. The gradient "tugs" the parameters until positive and negative residuals exactly cancel.

### 3. Gradient descent update rule

$$w_{t+1} = w_t - \\eta \\, \\frac{2}{n} \\sum_{i=1}^{n} (w_t x_i + b_t - y_i)\\, x_i$$

$$b_{t+1} = b_t - \\eta \\, \\frac{2}{n} \\sum_{i=1}^{n} (w_t x_i + b_t - y_i)$$

where $\\eta > 0$ is the **learning rate**:

- $\\eta$ too small: convergence is extremely slow and takes many steps;
- $\\eta$ too large: the parameters oscillate back and forth across the bottom of the bowl and may even **diverge**.

For simple linear regression one can show that as long as $0 < \\eta < \\frac{1}{\\lambda_{\\max}}$ (where $\\lambda_{\\max}$ is the largest eigenvalue of the Hessian), the loss decreases monotonically.

### 4. Closed-form solution (normal equation)

Set the gradient to zero:

$$\\frac{\\partial L}{\\partial b}=0 \\Rightarrow b = \\bar{y} - w \\bar{x}$$

$$\\frac{\\partial L}{\\partial w}=0 \\Rightarrow w = \\frac{\\sum_i (x_i - \\bar{x})(y_i - \\bar{y})}{\\sum_i (x_i - \\bar{x})^2} = \\frac{\\mathrm{Cov}(x, y)}{\\mathrm{Var}(x)}$$

In matrix form, taking each row of $\\mathbf{X}$ to be $[1, x_i]$ and $\\mathbf{y}$ the label vector,

$$\\hat{\\boldsymbol{\\theta}} = (\\mathbf{X}^\\top \\mathbf{X})^{-1} \\mathbf{X}^\\top \\mathbf{y}$$

> **Which one to use?** The closed form gives the answer in one step but requires computing $(\\mathbf{X}^\\top\\mathbf{X})^{-1}$ at a cost of about $O(d^3)$; gradient descent needs no matrix inversion and naturally supports streaming/large-scale data — it is the only viable option for neural networks.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown:
        "下图展示了拟合直线、残差竖线与损失曲面碗底之间的对应关系：左侧平面中每条竖直小线段是一个样本的残差；右侧碗底对应让残差平方和最小的 $(w, b)$。试着在下方交互实验中改变斜率与截距，观察左右两侧如何同步变化。",
      markdownEn:
        "The diagram below connects the fitted line, the residual segments, and the bottom of the loss surface bowl: each vertical segment in the left plane is the residual of one sample; the bottom of the bowl on the right corresponds to the $(w, b)$ that minimizes the sum of squared residuals. In the interactive experiment below, change the slope and intercept and watch both sides update in sync.",
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "linear-regression",
      markdown:
        "拖动斜率 / 截距滑块，或点击按钮让梯度下降自动寻找最优参数；再切换到 Loss Surface 模式，观察参数在碗底曲面上的运动轨迹。",
      markdownEn:
        "Drag the slope / intercept sliders, or press the button to let gradient descent search for the optimal parameters automatically; then switch to Loss Surface mode to watch the trajectory of the parameters as they move across the bowl.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `下面分别用**闭式解**与**梯度下降**实现一元线性回归（仅依赖 NumPy）：

\`\`\`python
import numpy as np

def ols_fit(x, y):
    """闭式解：最小二乘最优参数"""
    x_mean, y_mean = x.mean(), y.mean()
    w = ((x - x_mean) * (y - y_mean)).sum() / ((x - x_mean) ** 2).sum()
    b = y_mean - w * x_mean
    return w, b

def gradient_descent(x, y, lr=0.01, steps=1000):
    """梯度下降：从 (0, 0) 出发迭代逼近最优解"""
    n = len(x)
    w, b = 0.0, 0.0
    history = []
    for step in range(steps):
        y_hat = w * x + b
        err = y_hat - y
        loss = np.mean(err ** 2)
        gw = (2 / n) * np.sum(err * x)   # ∂L/∂w
        gb = (2 / n) * np.sum(err)       # ∂L/∂b
        w -= lr * gw
        b -= lr * gb
        history.append(loss)
    return w, b, history

# 示例数据: y = 2x + 1 + 噪声
rng = np.random.default_rng(0)
x = rng.uniform(0, 10, size=100)
y = 2 * x + 1 + rng.normal(0, 1.0, size=100)

print("OLS :", ols_fit(x, y))
print("GD  :", gradient_descent(x, y, lr=0.01, steps=2000)[:2])
\`\`\`

> 注意：梯度下降对学习率敏感。将特征标准化到均值 0、方差 1 后，收敛会稳定得多——这也是深度学习中批归一化的动机之一。`,
      markdownEn: `Below are two implementations of simple linear regression — one with the **closed-form solution**, one with **gradient descent** (NumPy only):

\`\`\`python
import numpy as np

def ols_fit(x, y):
    """Closed form: least-squares optimal parameters"""
    x_mean, y_mean = x.mean(), y.mean()
    w = ((x - x_mean) * (y - y_mean)).sum() / ((x - x_mean) ** 2).sum()
    b = y_mean - w * x_mean
    return w, b

def gradient_descent(x, y, lr=0.01, steps=1000):
    """Gradient descent: iterate toward the optimum starting from (0, 0)"""
    n = len(x)
    w, b = 0.0, 0.0
    history = []
    for step in range(steps):
        y_hat = w * x + b
        err = y_hat - y
        loss = np.mean(err ** 2)
        gw = (2 / n) * np.sum(err * x)   # ∂L/∂w
        gb = (2 / n) * np.sum(err)       # ∂L/∂b
        w -= lr * gw
        b -= lr * gb
        history.append(loss)
    return w, b, history

# Sample data: y = 2x + 1 + noise
rng = np.random.default_rng(0)
x = rng.uniform(0, 10, size=100)
y = 2 * x + 1 + rng.normal(0, 1.0, size=100)

print("OLS :", ols_fit(x, y))
print("GD  :", gradient_descent(x, y, lr=0.01, steps=2000)[:2])
\`\`\`

> Note: gradient descent is sensitive to the learning rate. Standardizing the features to mean 0 and variance 1 makes convergence far more stable — one of the motivations for batch normalization in deep learning.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **科研数据分析**：在生物信息学中，线性回归用于拟合基因表达量对药物剂量的响应曲线，斜率即表示敏感度。
- **可解释的基线模型**：在表格数据预测中，线性回归是首先要跑通的基线；系数符号和大小直接对应特征的影响方向。
- **时间趋势预测**：销售额、气温、能耗等带趋势的序列，可用线性回归估计长期增长率。
- **更复杂模型的构件**：逻辑回归、神经网络的一个神经元本质上都是「线性变换 + 非线性」；理解加权求和与偏置是理解一切深度模型的第一步。
- **局限性**：若 $x$ 与 $y$ 的关系明显非线性、存在强异常值、或特征共线性严重，单纯线性回归会失效，需要考虑多项式特征、正则化（Ridge/Lasso）或非线性模型。`,
      markdownEn: `- **Scientific data analysis**: in bioinformatics, linear regression fits dose–response curves of gene expression against drug dosage, where the slope measures sensitivity.
- **An interpretable baseline**: for tabular prediction tasks, linear regression is the first baseline to run; the signs and magnitudes of the coefficients map directly to the direction and strength of each feature's influence.
- **Trend forecasting**: for trending series such as sales, temperature, or energy consumption, linear regression estimates the long-term growth rate.
- **A building block for richer models**: a neuron in logistic regression or a neural network is essentially "linear transform + nonlinearity"; understanding the weighted sum and the bias is the first step toward every deep model.
- **Limitations**: plain linear regression fails when the relationship between $x$ and $y$ is clearly nonlinear, when strong outliers are present, or when features are highly collinear. Consider polynomial features, regularization (Ridge/Lasso), or nonlinear models.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "lr-q1",
          question: "在均方误差损失中，为什么对残差取平方而不是直接对残差取绝对值后求和？",
          options: [
            "平方会让残差相互抵消，从而简化计算",
            "平方保证每项非负、放大较大误差，并且处处可导便于求梯度",
            "平方可以保证模型永远精确拟合所有数据点",
            "因为绝对值在数学上不成立",
          ],
          correctIndex: 1,
          explanation:
            "平方非负可避免正负残差抵消；平方对离群点更敏感；且二次函数处处光滑可导，求导得到线性梯度。绝对值虽也可作为损失（MAE），但在零点不可导、优化不如 MSE 方便。",
        },
        {
          id: "lr-q2",
          question: "若学习率设置得过大，梯度下降最可能出现什么现象？",
          options: [
            "收敛速度变慢但一定最终收敛",
            "参数在最优解两侧来回振荡，甚至损失发散到无穷",
            "梯度会恒等于 0，参数不再更新",
            "算法自动把学习率调小",
          ],
          correctIndex: 1,
          explanation:
            "学习率过大时，一步更新跨越了碗底过远的距离，下一次更新反向跨越更多，导致振荡；当 η 超过 2/λmax 时损失会发散。",
        },
        {
          id: "lr-q3",
          question: "对最优拟合直线，以下哪项必然成立？",
          options: [
            "所有残差之和为 0（在含截距项的模型中）",
            "所有残差都相等",
            "直线必须经过原点 (0, 0)",
            "每个残差都等于 0",
          ],
          correctIndex: 0,
          explanation:
            "对截距 b 求导并令其为零得到 Σ(y_hat − y) = 0，即残差之和为零，等价于直线穿过样本重心 (x̄, ȳ)。残差不会都相等，也不必然都为零。",
        },
      ],
      quizEn: [
        {
          id: "lr-q1",
          question: "In the mean squared error loss, why square the residuals instead of summing their absolute values?",
          options: [
            "Squaring makes the residuals cancel out, simplifying the computation",
            "Squaring keeps every term non-negative, amplifies large errors, and is differentiable everywhere so gradients are easy",
            "Squaring guarantees the model fits every data point exactly",
            "Because the absolute value is mathematically invalid",
          ],
          correctIndex: 1,
          explanation:
            "Squares are non-negative, so positive and negative residuals cannot cancel; squares penalize outliers more heavily; and the quadratic is smooth and differentiable everywhere, yielding linear derivatives. The absolute value can also serve as a loss (MAE), but it is not differentiable at zero, making optimization less convenient than with MSE.",
        },
        {
          id: "lr-q2",
          question: "If the learning rate is set too large, what is most likely to happen in gradient descent?",
          options: [
            "Convergence slows down but it is guaranteed to converge eventually",
            "The parameters oscillate back and forth across the optimum and the loss may even diverge to infinity",
            "The gradient becomes identically 0 and the parameters stop updating",
            "The algorithm automatically reduces the learning rate",
          ],
          correctIndex: 1,
          explanation:
            "With a too-large learning rate, one update overshoots the bottom of the bowl by a large distance and the next overshoots back even further, causing oscillation; once η exceeds 2/λmax the loss diverges.",
        },
        {
          id: "lr-q3",
          question: "For the best-fitting line, which of the following must hold?",
          options: [
            "The residuals sum to 0 (in a model with an intercept term)",
            "All residuals are equal",
            "The line must pass through the origin (0, 0)",
            "Every residual equals 0",
          ],
          correctIndex: 0,
          explanation:
            "Differentiating with respect to the intercept b and setting the derivative to zero gives Σ(y_hat − y) = 0: the residuals sum to zero, which is equivalent to the line passing through the sample centroid (x̄, ȳ). Residuals are not all equal, nor are they necessarily all zero.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "线性回归用直线 $\\hat{y}=wx+b$ 拟合数据，损失函数为均方误差 $L=\\frac1n\\sum(\\hat y_i - y_i)^2$。",
        "梯度 $\\frac{\\partial L}{\\partial w}=\\frac2n\\sum e_i x_i$，$\\frac{\\partial L}{\\partial b}=\\frac2n\\sum e_i$；更新方向与梯度相反。",
        "学习率过小收敛慢、过大振荡发散；特征标准化能显著改善收敛性。",
        "闭式解 $\\hat\\theta=(X^\\top X)^{-1}X^\\top y$ 一步得到最优解，但梯度下降更具扩展性，是后续所有神经网络优化的雏形。",
        "最优解处残差之和为零，直线经过样本重心。",
      ],
      itemsEn: [
        "Linear regression fits data with the line $\\hat{y}=wx+b$; the loss is the mean squared error $L=\\frac1n\\sum(\\hat y_i - y_i)^2$.",
        "The gradients are $\\frac{\\partial L}{\\partial w}=\\frac2n\\sum e_i x_i$ and $\\frac{\\partial L}{\\partial b}=\\frac2n\\sum e_i$; updates move opposite to the gradient.",
        "A learning rate that is too small converges slowly; one that is too large causes oscillation and divergence. Standardizing the features markedly improves convergence.",
        "The closed-form solution $\\hat\\theta=(X^\\top X)^{-1}X^\\top y$ yields the optimum in one step, but gradient descent scales better and is the prototype of every optimizer used for neural networks.",
        "At the optimum the residuals sum to zero and the line passes through the sample centroid.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "线性回归的下一步是逻辑回归（线性模型 + Sigmoid 处理分类）与梯度下降的深入实验。前置知识包括向量矩阵运算与梯度、导数的概念。",
      markdownEn:
        "The natural next steps after linear regression are logistic regression (a linear model + Sigmoid for classification) and a deeper experiment on gradient descent. Prerequisites include vector/matrix operations and the concepts of gradients and derivatives.",
      relatedCourses: ["logistic-regression"],
      relatedNodes: [
        "math-vector-matrix",
        "math-gradient",
        "ml-logistic-regression",
        "dl-gradient-descent",
      ],
    },
  ],
};
