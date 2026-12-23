import type { Course } from "@/lib/types";

export const svmKernelCourse: Course = {
  slug: "svm-kernel",
  moduleId: "classical",
  order: 206,
  title: "SVM and the Kernel Trick",
  titleZh: "支持向量机与核技巧",
  tagline: "找最宽的马路，再用核函数把数据抬到高维",
  taglineEn: "Find the widest margin, then lift data to higher dimensions with kernels",
  description:
    "从几何间隔到拉格朗日对偶，理解支持向量机为什么只依赖少数支持向量；掌握软间隔 C、核技巧与 RBF 核如何以低价完成高维映射，并从损失函数视角与逻辑回归、感知机对比定位。",
  descriptionEn:
    "From geometric margins to the Lagrangian dual, understand why the SVM depends on only a handful of support vectors; master how the soft-margin C, the kernel trick, and the RBF kernel buy high-dimensional mappings at bargain prices, and locate the SVM against logistic regression and the perceptron through the lens of loss functions.",
  difficulty: "advanced",
  estimatedMinutes: 45,
  nodeIds: ["ml-svm"],
  prerequisites: ["math-optimization", "linear-regression"],
  widgets: [],
  accent: "#0e8a7d",
  glyph: "⟊",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能推导几何间隔 $\\gamma = 2/\\|w\\|$ 与标准形原问题 $\\min \\frac{1}{2}\\|w\\|^2$ s.t. $y_i(w^Tx_i+b)\\ge 1$，说清函数间隔与几何间隔的换算。",
        "理解拉格朗日对偶与 KKT 条件如何自然推出「只有支持向量的 $\\alpha>0$」这一稀疏性，以及它对存储与预测的意义。",
        "掌握核技巧 $k(x,z)=\\langle\\phi(x),\\phi(z)\\rangle$：不显式高维映射即可内积，理解 RBF 核的相似度直觉与 $\\gamma$ 的作用。",
        "会用 hinge 损失视角对比 SVM、逻辑回归与感知机：三者只差在「对错误怎么罚」。",
        "知道软间隔 $C$ 的调节逻辑、核方法 $O(n^2)$–$O(n^3)$ 的规模瓶颈，以及它在深度学习时代的准确定位。",
      ],
      itemsEn: [
        "Derive the geometric margin $\\gamma = 2/\\|w\\|$ and the standard primal $\\min \\frac{1}{2}\\|w\\|^2$ s.t. $y_i(w^Tx_i+b)\\ge 1$, and convert between functional and geometric margins.",
        "Understand how the Lagrangian dual and KKT conditions force sparsity — only support vectors carry $\\alpha>0$ — and what that means for storage and prediction.",
        "Master the kernel trick $k(x,z)=\\langle\\phi(x),\\phi(z)\\rangle$: inner products with no explicit high-dimensional mapping, plus the similarity intuition of the RBF kernel and the role of $\\gamma$.",
        "Contrast SVM, logistic regression, and the perceptron through hinge loss: they differ only in how they punish mistakes.",
        "Know how the soft-margin $C$ works, the $O(n^2)$–$O(n^3)$ scale wall of kernel methods, and where the SVM honestly stands in the deep-learning era.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要支持向量机？",
      markdown: `线性可分的数据上，能把两类分开的超平面有无穷多个。感知机随训练顺序收敛到其中任意一个——换一个随机种子，边界就可能歪几度。这种「都行但都不讲究」的解埋着隐患：**边界贴着样本走，测试时来一点新数据就越界翻车**。

支持向量机给分类加了一条工程伦理：**要把分界线画在两类的正中央，离两边都尽可能远**。这不只是美学——间隔越大，对扰动与噪声的容错越厚，泛化界（VC 维理论给出间隔越大、期望误差上界越小）也越紧。「最大间隔」让 SVM 在二十世纪末成为统计学习理论的皇冠：它是最早把「模型容量、几何结构、泛化保证」拧成一体的方法。

但线性边界终归太直。真正的魔法是**核技巧**：多项式核、RBF 核让算法在不显式计算高维坐标的前提下，等于在几千维甚至无穷维空间里找线性边界——香蕉和苹果在二维里怎么切都粘连，抬到高维往往一刀两断。

即便深度学习统治了感知任务，SVM 依然值得每一位从业者精通：它是理解对偶优化、稀疏性、正则化几何（$\\|w\\|^2$ 即 L2 罚）的最佳教材；中小样本、高维表格、生物信息（基因表达分类至今常用 SVM）里它仍是可靠选择；而 hinge 损失与间隔概念，直接通到现代机器学习的安全资产——从对抗鲁棒性到度量学习。`,
      markdownEn: `On linearly separable data, infinitely many hyperplanes separate the two classes. The perceptron converges to whichever one its training order happens to favor — change the random seed and the boundary tilts a few degrees. Such "anything goes, nothing chosen" solutions hide a hazard: **a boundary that walks flush against the samples trips the moment new data arrives**.

The SVM adds one piece of engineering ethics to classification: **draw the line dead center between the classes, as far from both as possible**. This is more than aesthetics — a wider margin is a thicker cushion against perturbation and noise, and the generalization bound is tighter (VC theory: larger margin, smaller expected-error upper bound). The maximum margin made the SVM the crown jewel of statistical learning theory at the century's end: the first method to twist model capacity, geometric structure, and generalization guarantees into one cable.

Linear boundaries remain straightjackets, though. The real magic is the **kernel trick**: polynomial and RBF kernels let the algorithm find a linear boundary in a space of thousands or even infinitely many dimensions without ever computing the lifted coordinates — bananas and apples glued together in 2-D often fall apart under a single cut after lifting.

Even with deep learning ruling perception, the SVM still repays every practitioner's mastery: it is the finest textbook for dual optimization, sparsity, and the geometry of regularization ($\\|w\\|^2$ is an L2 penalty in disguise); on small-to-medium, high-dimensional data — bioinformatics still classifies gene expression with SVMs daily — it remains a dependable choice. And hinge loss and margins feed directly into modern safety assets, from adversarial robustness to metric learning.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**修马路的几何**。两村之间要修一条笔直的分界公路，路面要尽量宽，才不压到任何村的房子（样本）。公路的宽度就是**间隔**：它只由两村各自最靠路边的几户人家决定——这些「钉子户」就是**支持向量**。远处的房子拆了建、建了拆，公路纹丝不动；一旦钉子户搬走，路才可能挪。

这个图景给出 SVM 最惊人的性质——**稀疏性**。数学上，对偶问题里每个样本配一个拉格朗日乘子 $\\alpha_i$，KKT 互补条件 $\\alpha_i\\,[y_i f(x_i) - 1 + \\xi_i] = 0$ 规定：离公路够远、没有顶到约束的样本，乘子严格为零，对模型毫无贡献。**最终模型只是少数支持向量的加权和**——训练十万点，可能只有两千个点真正进入模型；预测时也只查这几个点。数据库删掉其余样本，模型不变。

**核技巧：只交换内积，不搬运坐标**。想在高维找线性边界，贵的是显式把每个点搬到几千维再算内积。核函数提供后门：只要给一个函数 $k(x, z)$，它能恰好等于某个高维空间里的内积 $\\langle\\phi(x),\\phi(z)\\rangle$，算法就「以为」自己在高维工作，实际成本只花在算 $k$ 上。RBF 核 $k(x,z)=\\exp(-\\gamma\\|x-z\\|^2)$ 就是「距离越近越相似」的高斯钟形打分——它对应的特征空间是无穷维的，却只需一次减法、一次平方、一次指数。$\\gamma$ 控制钟形宽度：$\\gamma$ 大，每个支持向量只照亮身边一小圈，边界弯扭多刺（高方差）；$\\gamma$ 小，影响力弥散，边界趋近线性（高偏差）——又一个偏差-方差旋钮，与 KNN 的距离衰减、树的深度是同一族。`,
      markdownEn: `**Road-building geometry**. A straight boundary highway must run between two villages, and the pavement should be wide enough to spare every house (sample) in both. Pavement width is the **margin**, and it is dictated solely by a handful of houses closest to each road edge — those holdouts are the **support vectors**. Houses far from the road may be demolished and rebuilt; the highway never budges. Only a holdout moving changes the route.

This picture yields the SVM's most striking property — **sparsity**. Mathematically, the dual attaches a Lagrange multiplier $\\alpha_i$ to every sample, and the KKT complementarity condition $\\alpha_i\\,[y_i f(x_i) - 1 + \\xi_i] = 0$ rules that any sample far enough from the road, not pressing against any constraint, keeps a multiplier of exactly zero and contributes nothing. **The final model is a weighted sum of just a few support vectors** — train on a hundred thousand points and perhaps two thousand truly enter it; prediction, too, consults only those. Delete every other sample from the database and the model is identical.

**The kernel trick: trade inner products, don't ship coordinates.** Hunting a linear boundary in a high-dimensional space is expensive only because of explicitly lifting each point thousands of dimensions and computing inner products there. The kernel function offers a back door: give it any function $k(x, z)$ that happens to equal an inner product $\\langle\\phi(x),\\phi(z)\\rangle$ in some feature space, and the algorithm "believes" it works up there while paying only to evaluate $k$. The RBF kernel $k(x,z)=\\exp(-\\gamma\\|x-z\\|^2)$ is a Gaussian bell-shaped "the nearer, the more similar" score — its feature space is infinite-dimensional, yet it costs one subtraction, one square, one exponential. The parameter $\\gamma$ sets the bell's width: large $\\gamma$ makes each support vector light up only its immediate circle, yielding a gnarled, prickly boundary (high variance); small $\\gamma$ diffuses influence until the boundary approaches linear (high bias) — another bias-variance knob, kin to KNN's distance decay and a tree's depth.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**函数间隔与几何间隔**：函数间隔 $\\hat{\\gamma}_i = y_i(w^Tx_i + b)$ 随 $\\|w\\|$ 缩放而虚涨；几何间隔 $\\gamma_i = y_i(w^Tx_i+b)/\\|w\\|$ 才是真实距离，最大化的目标是 $\\gamma = 2/\\|w\\|$。",
        "**硬间隔与标准形**：线性可分时解 $\\min_{w,b} \\frac{1}{2}\\|w\\|^2$ s.t. $y_i(w^Tx_i + b) \\ge 1$——最大化间隔等价于最小化权重范数，正则化的几何原型。",
        "**软间隔与 $C$**：允许顶线样本交罚金 $\\xi_i$：$\\min \\frac{1}{2}\\|w\\|^2 + C\\sum_i \\xi_i$。$C$ 是「每个违例点值多少钱」：$C\\to\\infty$ 退回硬间隔（易过拟合），$C\\to 0$ 边界过柔（欠拟合）。",
        "**支持向量与稀疏性**：KKT 条件使 $\\alpha_i > 0$ 只出现在间隔边界上或被违例的样本；预测 $f(x)=\\sum_{i\\in SV}\\alpha_i y_i k(x_i, x) + b$ 只依赖它们。",
        "**核函数与 Mercer 条件**：对称半正定的 $k$ 对应某个再生核希尔伯特空间的内积。常用：线性核、多项式核 $(\\langle x,z\\rangle + c)^p$、RBF 核 $\\exp(-\\gamma\\|x-z\\|^2)$、Sigmoid 核。",
        "**hinge 损失**：$\\max(0, 1 - yf(x))$——间隔内线性罚金、间隔外零成本，正是软间隔 SVM 的无约束重写，也是与逻辑回归（logistic 损失）、感知机（0-1 型）分野的所在。",
        "**规模瓶颈**：对偶解需存并运算 $n\\times n$ 核矩阵，训练 $O(n^2)$–$O(n^3)$、支持向量可达 $O(n)$ 个导致预测变慢；大数据上线性 SVM（如 SGD 求解的 LinearSVC）或近似核方法替代。",
      ],
      itemsEn: [
        "**Functional vs geometric margin**: the functional margin $\\hat{\\gamma}_i = y_i(w^Tx_i + b)$ inflates with $\\|w\\|$; only the geometric margin $\\gamma_i = y_i(w^Tx_i+b)/\\|w\\|$ is true distance, and the target is to maximize $\\gamma = 2/\\|w\\|$.",
        "**Hard margin, standard form**: when separable, solve $\\min_{w,b} \\frac{1}{2}\\|w\\|^2$ s.t. $y_i(w^Tx_i + b) \\ge 1$ — maximizing margin equals minimizing the weight norm, the geometric archetype of regularization.",
        "**Soft margin and $C$**: let line-crossing samples pay fines $\\xi_i$: $\\min \\frac{1}{2}\\|w\\|^2 + C\\sum_i \\xi_i$. $C$ is \"what one violation costs\": $C\\to\\infty$ recovers the hard margin (overfits), $C\\to 0$ goes mushy (underfits).",
        "**Support vectors and sparsity**: KKT conditions make $\\alpha_i > 0$ occur only on the margin boundary or among violators; prediction $f(x)=\\sum_{i\\in SV}\\alpha_i y_i k(x_i, x) + b$ depends on nothing else.",
        "**Kernel functions and Mercer's condition**: a symmetric positive-semidefinite $k$ is the inner product of some reproducing-kernel Hilbert space. Usual suspects: linear, polynomial $(\\langle x,z\\rangle + c)^p$, RBF $\\exp(-\\gamma\\|x-z\\|^2)$, sigmoid.",
        "**Hinge loss**: $\\max(0, 1 - yf(x))$ — a linear fine inside the margin, zero cost outside; exactly the unconstrained rewrite of the soft-margin SVM, and the seam separating it from logistic regression (logistic loss) and the perceptron (0-1 style).",
        "**Scale wall**: the dual stores and multiplies an $n\\times n$ kernel matrix, training runs $O(n^2)$–$O(n^3)$, and support vectors can number $O(n)$, slowing prediction; on big data use linear SVMs (e.g. SGD-solved LinearSVC) or kernel approximations.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 从间隔到标准形

超平面 $w^Tx + b = 0$ 到点 $x_i$ 的几何距离为 $\\frac{|w^Tx_i + b|}{\\|w\\|}$。对正确分类的样本，函数间隔 $y_i(w^Tx_i+b)>0$ 但随 $(w,b)$ 整体缩放任意膨胀；固定函数间隔为 1（缩放不变性：任何分界面都能缩放 $w,b$ 做到）后，两类样本到边界的最近距离为 $\\frac{1}{\\|w\\|}$，总间隔

$$\\gamma = \\frac{2}{\\|w\\|}$$

最大化 $\\gamma$ 等价于最小化 $\\frac{1}{2}\\|w\\|^2$，约束写成 $y_i(w^Tx_i + b) \\ge 1\\ (\\forall i)$：一个凸二次规划（QP），全局最优唯一。

### 2. 软间隔与 hinge 重写

现实数据少有干净可分。引入松弛变量 $\\xi_i \\ge 0$，允许违例但按件计罚：

$$\\min_{w, b, \\xi}\\ \\frac{1}{2}\\|w\\|^2 + C\\sum_{i=1}^{n} \\xi_i \\quad \\text{s.t.}\\quad y_i(w^Tx_i + b) \\ge 1 - \\xi_i$$

把最优 $\\xi_i^* = \\max(0, 1 - y_i(w^Tx_i+b))$ 代回，得到无约束等价形式

$$\\min_{w,b}\\ \\frac{1}{2}\\|w\\|^2 + C\\sum_{i=1}^{n} \\max\\big(0,\\; 1 - y_i f(x_i)\\big)$$

这正是「L2 正则 + hinge 损失」。三种线性分类器在此同框：**感知机**用 0-1 型罚（错了才罚，不可导，无间隔意识）、**逻辑回归**用 logistic 损失（处处有梯度、对远离边界的正确样本仍施加小罚）、**SVM** 用 hinge（间隔内线性罚、间隔外彻底躺平——天然稀疏）。

### 3. 拉格朗日对偶与 KKT

对约束引入乘子 $\\alpha_i \\ge 0, \\mu_i \\ge 0$，写拉格朗日量并对 $w, b, \\xi$ 求偏导置零（$w = \\sum_i \\alpha_i y_i x_i$，$\\sum_i \\alpha_i y_i = 0$，$C = \\alpha_i + \\mu_i$），消元得对偶：

$$\\max_{\\alpha}\\ \\sum_{i=1}^{n} \\alpha_i - \\frac{1}{2}\\sum_{i=1}^{n}\\sum_{j=1}^{n} \\alpha_i \\alpha_j y_i y_j\\, \\langle x_i, x_j \\rangle \\quad \\text{s.t.}\\quad 0 \\le \\alpha_i \\le C,\\ \\sum_i \\alpha_i y_i = 0$$

KKT 互补条件给出稀疏性的来源：

$$\\alpha_i = 0 \\;\\text{或}\\; y_i f(x_i) = 1 - \\xi_i; \\qquad \\mu_i > 0 \\Rightarrow \\xi_i = 0 \\Rightarrow \\alpha_i = C$$

即：间隔外正确侧的样本 $\\alpha_i = 0$（不进模型）；恰在间隔边界上的 $0 < \\alpha_i < C$；违例侧的 $\\alpha_i = C$。模型 $f(x) = \\sum_i \\alpha_i y_i \\langle x_i, x \\rangle + b$ 只跑支持向量。

### 4. 核技巧与 RBF 核

对偶的目标函数与预测函数里，数据只以内积 $\\langle x_i, x_j \\rangle$ 出现。把每个 $\\langle\\cdot,\\cdot\\rangle$ 替换成核 $k(x_i, x_j) = \\langle\\phi(x_i), \\phi(x_j)\\rangle$，训练与预测就「免费」搬到 $\\phi$ 所在的高维（甚至无穷维）空间。合法性由 Mercer 定理背书：$k$ 对称且核矩阵半正定，则存在这样的 $\\phi$。例：多项式核 $(\\langle x,z\\rangle + c)^2$ 显式对应所有两两乘积坐标的拼接。RBF 核经泰勒展开

$$\\exp(-\\gamma\\|x - z\\|^2) = \\exp(-\\gamma\\|x\\|^2)\\exp(-\\gamma\\|z\\|^2)\\sum_{k=0}^{\\infty}\\frac{(2\\gamma\\,\\langle x, z\\rangle)^k}{k!}$$

每一项都是一个齐次多项式空间的直和——无穷维映射，计算却只 $O(d)$。RBF 的相似度直觉：$k(x,z)$ 是峰值为 1 的钟形函数，$\\gamma$ 决定钟宽；它让「支持向量附近的局部扰动」成为模型的全部自由度，$\\gamma$ 与 $C$ 两个旋钮共同在偏差-方差平面上选址。`,
      markdownEn: `### 1. From margin to standard form

The geometric distance from hyperplane $w^Tx + b = 0$ to point $x_i$ is $\\frac{|w^Tx_i + b|}{\\|w\\|}$. For correctly classified samples the functional margin $y_i(w^Tx_i+b)>0$ inflates freely under rescaling of $(w,b)$; pin the functional margin to 1 (always achievable by scaling) and the closest approach of either class is $\\frac{1}{\\|w\\|}$, so the total margin is

$$\\gamma = \\frac{2}{\\|w\\|}$$

Maximizing $\\gamma$ equals minimizing $\\frac{1}{2}\\|w\\|^2$ with constraints $y_i(w^Tx_i + b) \\ge 1\\ (\\forall i)$: a convex quadratic program (QP) with a unique global optimum.

### 2. Soft margin and the hinge rewrite

Cleanly separable data is a myth. Add slack variables $\\xi_i \\ge 0$ that let violations pass for a per-piece fine:

$$\\min_{w, b, \\xi}\\ \\frac{1}{2}\\|w\\|^2 + C\\sum_{i=1}^{n} \\xi_i \\quad \\text{s.t.}\\quad y_i(w^Tx_i + b) \\ge 1 - \\xi_i$$

Substituting the optimal $\\xi_i^* = \\max(0, 1 - y_i(w^Tx_i+b))$ back yields the unconstrained equivalent

$$\\min_{w,b}\\ \\frac{1}{2}\\|w\\|^2 + C\\sum_{i=1}^{n} \\max\\big(0,\\; 1 - y_i f(x_i)\\big)$$

which is exactly "L2 regularization + hinge loss". Three linear classifiers share the stage here: the **perceptron** uses a 0-1-style fine (penalize only mistakes — non-differentiable, margin-blind), **logistic regression** uses logistic loss (gradient everywhere, still fining confidently-correct points far from the line), and the **SVM** uses hinge (a linear fine inside the margin, total indifference outside — sparsity by construction).

### 3. Lagrangian dual and KKT

Attach multipliers $\\alpha_i \\ge 0, \\mu_i \\ge 0$ to the constraints, form the Lagrangian, and set the partial derivatives in $w, b, \\xi$ to zero ($w = \\sum_i \\alpha_i y_i x_i$, $\\sum_i \\alpha_i y_i = 0$, $C = \\alpha_i + \\mu_i$). Eliminating variables gives the dual:

$$\\max_{\\alpha}\\ \\sum_{i=1}^{n} \\alpha_i - \\frac{1}{2}\\sum_{i=1}^{n}\\sum_{j=1}^{n} \\alpha_i \\alpha_j y_i y_j\\, \\langle x_i, x_j \\rangle \\quad \\text{s.t.}\\quad 0 \\le \\alpha_i \\le C,\\ \\sum_i \\alpha_i y_i = 0$$

KKT complementarity is where sparsity is born:

$$\\alpha_i = 0 \\;\\text{or}\\; y_i f(x_i) = 1 - \\xi_i; \\qquad \\mu_i > 0 \\Rightarrow \\xi_i = 0 \\Rightarrow \\alpha_i = C$$

Read it: correctly classified points outside the margin get $\\alpha_i = 0$ (never enter the model); points exactly on the margin boundary carry $0 < \\alpha_i < C$; violators sit at $\\alpha_i = C$. The model $f(x) = \\sum_i \\alpha_i y_i \\langle x_i, x \\rangle + b$ runs on support vectors alone.

### 4. The kernel trick and the RBF kernel

In both the dual objective and the predictor, data appear only through inner products $\\langle x_i, x_j \\rangle$. Replace every $\\langle\\cdot,\\cdot\\rangle$ with a kernel $k(x_i, x_j) = \\langle\\phi(x_i), \\phi(x_j)\\rangle$ and training plus prediction are "lifted for free" into $\\phi$'s high- (even infinite-) dimensional space. Mercer's theorem vouches for legality: a symmetric $k$ whose kernel matrix is positive semidefinite admits such a $\\phi$. Example: the polynomial kernel $(\\langle x,z\\rangle + c)^2$ explicitly corresponds to concatenating all pairwise product coordinates. Taylor-expanding the RBF kernel,

$$\\exp(-\\gamma\\|x - z\\|^2) = \\exp(-\\gamma\\|x\\|^2)\\exp(-\\gamma\\|z\\|^2)\\sum_{k=0}^{\\infty}\\frac{(2\\gamma\\,\\langle x, z\\rangle)^k}{k!}$$

each term is a homogeneous polynomial space — an infinite direct sum — while evaluation costs $O(d)$. The RBF similarity intuition: $k(x,z)$ is a bell of height 1, and $\\gamma$ sets its width; the model's entire degrees of freedom become local bumps around support vectors, with $\\gamma$ and $C$ jointly choosing a coordinate on the bias-variance plane.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `平面上两类彩色样本、一条分界线与它两侧的虚线间隔带：

- **间隔带只被顶住它的点决定**：落在带外（正确侧远处）的点无论怎样拖动，边界与带子纹丝不动；一旦把某个点拖进带内，它立刻「转正」成支持向量（高亮描边），边界应声重画。
- **支持向量计数器**：当前模型的有效组成（$\\alpha > 0$ 的点）数量实时显示，通常只占样本的一小撮——稀疏性的现场直播。
- **拖 $C$**：$C$ 小，带子宽而软，个别异类点被「罚款放行」、边界平滑；$C$ 大，边界为容纳每个点扭出细腰，支持向量数量飙升——欠拟合与过拟合的连续演示。
- **切核函数**：线性核下香蕉形数据永远切不开；换 RBF 核，边界化成环绕的闭合曲线，$\\gamma$ 调大时曲线围绕单个点长出「瘤状突起」（过拟合信号），调小则塌回近似直线。`,
      markdownEn: `A plane of two colored classes, a boundary line, and the dashed margin band flanking it:

- **The band is defined only by the points leaning on it**: drag any point outside the band (far on the correct side) and neither line nor band budges; drag one inside and it instantly "enlists" as a support vector (highlighted outline) while the boundary redraws on cue.
- **Support-vector counter**: the current count of model constituents ($\\alpha > 0$) is displayed live — usually a small fraction of the samples, sparsity broadcast in real time.
- **Drag $C$**: small $C$ means a wide, soft band that lets stray points "pay the fine and pass", keeping the boundary smooth; large $C$ forces the line to contort around every point, and the support-vector count spikes — a continuous demo of underfitting versus overfitting.
- **Swap kernels**: banana-shaped data never splits under a linear kernel; switch to RBF and the boundary blooms into wrapping closed curves. Crank $\\gamma$ and the curve sprouts bulb-like bulges around individual points (overfitting in plain sight); shrink it and the boundary collapses toward a straight line.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np
from sklearn.svm import SVC
from sklearn.datasets import make_moons

def rbf_kernel(A, B, gamma=1.0):
    # k(x, z) = exp(-γ‖x−z‖²): 手写核函数
    d2 = ((A[:, None, :] - B[None, :, :]) ** 2).sum(axis=-1)
    return np.exp(-gamma * d2)

X, y = make_moons(n_samples=300, noise=0.2, random_state=0)
print("线性核 SVC:")
for C in (0.1, 1.0, 100.0):
    clf = SVC(kernel="linear", C=C).fit(X, y)
    print(f"  C={C:>6}: acc={clf.score(X, y):.3f}, "
          f"支持向量数={len(clf.support_)}")

print("RBF 核 SVC:")
for gamma in (0.1, 1.0, 10.0):
    clf = SVC(kernel="rbf", C=1.0, gamma=gamma).fit(X, y)
    print(f"  γ={gamma:>5}: acc={clf.score(X, y):.3f}, "
          f"支持向量数={len(clf.support_)}")

# 验证核函数与 sklearn RBF 的一致性:
# 模型预测 = Σ α_i y_i k(x_i, x) + b (只遍历支持向量)
clf = SVC(kernel="rbf", C=1.0, gamma=1.0).fit(X, y)
xq = X[:5]
manual = (clf.dual_coef_ @ rbf_kernel(clf.support_vectors_, xq, 1.0)
          + clf.intercept_[:, None]).argmax(axis=0)
print("手写核矩阵手算预测 == sklearn 预测:",
      np.array_equal(manual, clf.predict(xq)))
\`\`\`

> 实际使用时按数据规模分诊：十万行以上表格先试 \`LinearSVC\`/\`SGDClassifier(loss="hinge")\`；中小样本用 \`SVC(kernel="rbf")\` 并以对数网格联合搜索 \`C\` 与 \`gamma\`（或 \`gamma="scale"\` 起手）；核矩阵装不下内存时考虑 \`Nystroem\`/\`RBFSampler\` 近似核 + 线性求解器的组合。`,
      markdownEn: `\`\`\`python
import numpy as np
from sklearn.svm import SVC
from sklearn.datasets import make_moons

def rbf_kernel(A, B, gamma=1.0):
    # k(x, z) = exp(-γ‖x−z‖²): a hand-written kernel
    d2 = ((A[:, None, :] - B[None, :, :]) ** 2).sum(axis=-1)
    return np.exp(-gamma * d2)

X, y = make_moons(n_samples=300, noise=0.2, random_state=0)
print("Linear-kernel SVC:")
for C in (0.1, 1.0, 100.0):
    clf = SVC(kernel="linear", C=C).fit(X, y)
    print(f"  C={C:>6}: acc={clf.score(X, y):.3f}, "
          f"n_support={len(clf.support_)}")

print("RBF-kernel SVC:")
for gamma in (0.1, 1.0, 10.0):
    clf = SVC(kernel="rbf", C=1.0, gamma=gamma).fit(X, y)
    print(f"  γ={gamma:>5}: acc={clf.score(X, y):.3f}, "
          f"n_support={len(clf.support_)}")

# Verify the hand-written kernel reproduces sklearn's model exactly:
# prediction = Σ α_i y_i k(x_i, x) + b, iterating support vectors only
clf = SVC(kernel="rbf", C=1.0, gamma=1.0).fit(X, y)
xq = X[:5]
manual = (clf.dual_coef_ @ rbf_kernel(clf.support_vectors_, xq, 1.0)
          + clf.intercept_[:, None]).argmax(axis=0)
print("manual kernel prediction == sklearn prediction:",
      np.array_equal(manual, clf.predict(xq)))
\`\`\`

> In practice triage by scale: past a hundred thousand rows, try \`LinearSVC\`/\`SGDClassifier(loss="hinge")\` first; on small-to-medium samples use \`SVC(kernel="rbf")\` with a log-grid search over \`C\` and \`gamma\` (start at \`gamma="scale"\`); when the kernel matrix outgrows RAM, combine \`Nystroem\`/\`RBFSampler\` approximations with a linear solver.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **生物信息学与医学**：基因表达谱「样本少、维度高」，SVM（尤其线性核）至今仍是肿瘤分型、疾病标志物筛选的常用武器；手写数字识别（MNIST 上的经典 98%+ 成绩）曾是它的招牌。
- **文本分类与 NLP 前史**：TF-IDF 高维稀疏向量 + 线性 SVM 在神经网络接管前是文本分类冠军方案，其「高维稀疏 + 稀疏解」的匹配逻辑至今成立。
- **结构化预测**：核方法延伸到结构化输出（SVMstruct），用于 NER、图像分割、蛋白质二级结构预测——生物信息学教材里的常客。
- **小样本高价值场景**：工业质检、光谱分析、材料性质预测等「标注昂贵、样本数百到数千」的任务，SVM 与深度模型相比常常性价比更高。
- **注意事项**：核 SVM 输出不是概率，需要 Platt 缩放/内部交叉校准才能当置信度用；$n$ 超过数万时核矩阵与预测速度双双爆炸，改线性 SVM 或近似核；深度嵌入 + 浅层头（embedding + SVM/线性头）是现代系统的常见折中；特征尺度必须标准化，否则 RBF 的距离度量被大尺度特征绑架——与 KNN 同款教训。`,
      markdownEn: `- **Bioinformatics and medicine**: gene-expression data are "few samples, huge dimensions", where SVMs (linear especially) remain a standard weapon for tumor subtyping and biomarker screening; handwriting recognition (its classic 98%+ on MNIST) was once its calling card.
- **Text classification and prehistory of NLP**: TF-IDF sparse vectors + linear SVM was the reigning text-classification recipe before neural takeover, and the "high-dimensional sparse data meets sparse solutions" logic still holds.
- **Structured prediction**: kernels extend to structured outputs (SVMstruct) for NER, image segmentation, and protein secondary-structure prediction — a fixture of bioinformatics curricula.
- **Small-data, high-value regimes**: industrial inspection, spectroscopy, and materials-property prediction — "labels are expensive, samples number in the hundreds or thousands" — often reward SVMs over deep models on pure cost-performance.
- **Caveats**: kernel SVM outputs are not probabilities; Platt scaling / internal cross-calibration is needed before trusting them as confidences; past tens of thousands of rows the kernel matrix and prediction latency both explode — switch to linear SVM or kernel approximations; deep-embedding + shallow-head (embeddings with an SVM/linear head) is the common modern compromise; features must be standardized or RBF's distance metric gets hijacked by large-scale features — the same lesson KNN teaches.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "svm-q1",
          question: "为什么说最终 SVM 模型只由支持向量决定？",
          options: [
            "因为其余样本在预处理时被删除",
            "因为 KKT 互补条件使间隔外正确样本的乘子 α=0，预测式只含 α>0 的支持向量项",
            "因为支持向量的标签更可靠",
            "因为核函数只在支持向量处有定义",
          ],
          correctIndex: 1,
          explanation:
            "对偶解中，位于间隔边界正确一侧且未顶约束的样本 α_i=0，对 w 与预测都无贡献；只有边界上（0<α<C）与违例侧（α=C）的点留在模型里。删掉其余全部样本，模型不变。",
        },
        {
          id: "svm-q2",
          question: "核技巧 k(x,z)=⟨φ(x),φ(z)⟩ 之所以「免费」，关键在于？",
          options: [
            "φ 是线性映射所以便宜",
            "训练与预测中数据只以内积形式出现，用 k 直接替换内积即可隐式完成高维映射",
            "核函数把维度自动降到一维",
            "它只在训练时加速，预测时仍需显式高维坐标",
          ],
          correctIndex: 1,
          explanation:
            "对偶目标与预测函数 f(x)=Σα_i y_i k(x_i,x)+b 里数据只通过内积出场。把每个内积换成满足 Mercer 条件的 k，就等价于在高维（甚至无穷维，如 RBF）特征空间计算，而成本只是算一次 k。",
        },
        {
          id: "svm-q3",
          question: "从损失函数视角，线性 SVM（软间隔）、逻辑回归、感知机的共同框架是「正则项 + 逐样本损失」，三者的差别在于？",
          options: [
            "正则项完全不同",
            "逐样本损失不同：hinge 损失、logistic 损失、0-1 型损失——对「离边界多近算错」的罚法不同",
            "只有 SVM 需要梯度下降",
            "只有感知机是线性模型",
          ],
          correctIndex: 1,
          explanation:
            "软间隔 SVM 可写成 ½‖w‖² + CΣmax(0, 1−yf)，与 L2 逻辑回归、感知机更新式只差损失：hinge 对间隔外正确样本零罚（稀疏）、logistic 对小罚且永远有梯度、感知机只罚错分且无间隔概念。正则与线性框架同构，罚函数是分水岭。",
        },
      ],
      quizEn: [
        {
          id: "svm-q1",
          question: "Why is the final SVM model determined only by the support vectors?",
          options: [
            "Because the other samples are deleted during preprocessing",
            "Because KKT complementarity forces α=0 for correctly classified points outside the margin, leaving only α>0 support-vector terms in the predictor",
            "Because support vectors carry more reliable labels",
            "Because the kernel is only defined at support vectors",
          ],
          correctIndex: 1,
          explanation:
            "In the dual solution, samples on the correct side of the margin that press no constraint keep α_i=0 and contribute nothing to w or to prediction; only boundary points (0<α<C) and violators (α=C) survive. Delete every other sample and the model is unchanged.",
        },
        {
          id: "svm-q2",
          question: "The kernel trick k(x,z)=⟨φ(x),φ(z)⟩ is \"free\" because:",
          options: [
            "φ is a linear map, hence cheap",
            "Data appear in training and prediction only via inner products, so replacing each inner product with k performs the high-dimensional mapping implicitly",
            "The kernel automatically reduces dimensionality to one",
            "It only speeds up training; prediction still needs explicit high-dimensional coordinates",
          ],
          correctIndex: 1,
          explanation:
            "Both the dual objective and the predictor f(x)=Σα_i y_i k(x_i,x)+b touch data solely through inner products. Swapping every inner product for a kernel satisfying Mercer's condition equals computing in a high- (even infinite-, as with RBF) dimensional feature space, at the cost of one kernel evaluation.",
        },
        {
          id: "svm-q3",
          question: "Through the loss-function lens, linear SVM (soft margin), logistic regression, and the perceptron share the framework \"regularizer + per-sample loss.\" Where do they differ?",
          options: [
            "Their regularizers are completely different",
            "Their per-sample losses differ — hinge, logistic, and 0-1 style — i.e., how close to the boundary counts as a mistake",
            "Only the SVM needs gradient descent",
            "Only the perceptron is a linear model",
          ],
          correctIndex: 1,
          explanation:
            "The soft-margin SVM rewrites as ½‖w‖² + CΣmax(0, 1−yf); it differs from L2 logistic regression and perceptron updates only in the loss: hinge imposes zero penalty on points correctly outside the margin (sparsity), logistic imposes a small penalty and a gradient everywhere, the perceptron fines only outright errors and knows no margin. Same linear regularized skeleton, different loss is the watershed.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "SVM 最大化几何间隔 $\\gamma=2/\\|w\\|$，标准形为凸 QP $\\min\\frac{1}{2}\\|w\\|^2$ s.t. $y_i(w^Tx_i+b)\\ge1$；最大间隔 = L2 正则的几何原型。",
        "软间隔以罚金 $C$ 换鲁棒，等价于 L2 正则 + hinge 损失；与逻辑回归、感知机仅在损失罚法上一线之隔。",
        "对偶 + KKT 给出稀疏性：$\\alpha>0$ 只在支持向量处出现，模型与预测都只依赖支持向量。",
        "核技巧 $k(x,z)=\\langle\\phi(x),\\phi(z)\\rangle$ 用 Mercer 条件背书，零显式映射完成高维（RBF 为无穷维）；$\\gamma$ 与 $C$ 共同调节偏差-方差。",
        "优势在中小样本、高维、需理论保证的场景；核矩阵 $O(n^2)$ 内存与 $O(n^3)$ 求解是规模死穴——大数改线性 SVM/近似核；深度学习时代它是理解间隔、稀疏与对偶的必修内功。",
      ],
      itemsEn: [
        "SVM maximizes the geometric margin $\\gamma=2/\\|w\\|$; its standard form is the convex QP $\\min\\frac{1}{2}\\|w\\|^2$ s.t. $y_i(w^Tx_i+b)\\ge1$ — max margin is the geometric archetype of L2 regularization.",
        "The soft margin trades a fine $C$ for robustness, equivalent to L2 regularization + hinge loss, separated from logistic regression and the perceptron by nothing more than their per-sample penalties.",
        "Dual + KKT deliver sparsity: $\\alpha>0$ appears only on support vectors, and both the model and prediction depend on them alone.",
        "The kernel trick $k(x,z)=\\langle\\phi(x),\\phi(z)\\rangle$, backed by Mercer's condition, achieves high-dimensional (RBF: infinite-dimensional) mappings with zero explicit lifting; $\\gamma$ and $C$ jointly steer the bias-variance trade-off.",
        "It shines on small-to-medium, high-dimensional, theory-backed regimes; the $O(n^2)$ kernel matrix and $O(n^3)$ solve are the scale Achilles' heel — go linear SVM or approximations at volume; in the deep era it remains the compulsory inner training for margins, sparsity, and duality.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "SVM 与逻辑回归共享「线性打分函数 + 正则化」的骨架，只在损失形状上分道：logistic 损失处处有感化的小梯度，hinge 损失在间隔外彻底沉默——这直接决定了逻辑回归输出概率、SVM 输出间隔分数。$\\frac{1}{2}\\|w\\|^2$ 与神经网络权重衰减是同一枚硬币；「约束优化 → 对偶 → 稀疏」的套路在 Lasso、最大间隔聚类乃至 SVM 对偶启发的现代鲁棒训练中反复重演。高维嵌入 + 浅层分类头的现代做法（例如 CLIP 嵌入 + 线性头）本质是「先学会 φ，再学一个 SVM」的分工。",
      markdownEn:
        "The SVM and logistic regression share the \"linear score + regularization\" skeleton and part ways only in loss shape: logistic loss keeps a gentle gradient everywhere, hinge goes completely mute beyond the margin — which is precisely why logistic regression emits probabilities while the SVM emits margin scores. $\\frac{1}{2}\\|w\\|^2$ and neural weight decay are two faces of one coin; the ritual \"constrained optimization → dual → sparsity\" re-enacts itself in Lasso, max-margin clustering, and even modern robust training inspired by SVM duality. The modern habit of high-dimensional embeddings + a shallow head (CLIP embeddings with a linear head, say) is really the division of labor \"learn φ first, then fit an SVM on top\".",
      relatedNodes: ["ml-svm", "ml-logistic-regression", "math-optimization", "ml-linear-regression", "dl-regularization"],
      relatedCourses: ["linear-regression", "logistic-regression", "knn"],
    },
  ],
};
