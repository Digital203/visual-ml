import type { Course } from "@/lib/types";

export const matrixOperationsCourse: Course = {
  slug: "matrix-operations",
  moduleId: "math",
  order: 102,
  title: "Matrix Operations & Eigenstuff",
  titleZh: "矩阵运算与特征分解",
  tagline: "矩阵乘法是变换的复合，特征向量是它的不动方向",
  taglineEn: "Matrix multiplication composes transforms; eigenvectors are the directions that survive them",
  description:
    "从四种视角看懂矩阵乘法，掌握转置、逆与行列式的计算与含义，最终落到特征值与特征向量：理解对称矩阵的谱分解与幂迭代，看懂 PCA、谱聚类和 PageRank 的共同引擎。",
  descriptionEn:
    "See matrix multiplication from four angles, master transpose, inverse, and determinant, and land on eigenvalues and eigenvectors: understand the spectral decomposition of symmetric matrices and power iteration — the shared engine behind PCA, spectral clustering, and PageRank.",
  difficulty: "beginner",
  estimatedMinutes: 40,
  nodeIds: ["math-matrix-multiplication", "math-eigen"],
  prerequisites: ["linear-algebra"],
  widgets: [],
  accent: "#2b46c8",
  glyph: "⊗",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能用至少四种等价视角计算并解释矩阵乘法 $C=AB$：行×列、列组合、变换复合、分块运算，并说明结合律为何对应「先做哪个变换」。",
        "熟练掌握转置、逆、行列式的运算律，能用 $\\det(AB)=\\det A\\det B$ 解释可逆性与体积缩放的关系。",
        "能从 $\\det(A-\\lambda I)=0$ 出发求特征值与特征向量，并解释特征值是「该方向的伸缩倍率」这一几何含义。",
        "掌握实对称矩阵的谱分解 $A=Q\\Lambda Q^T$，能说清它为什么保证特征向量正交、特征值为实数。",
        "能手写幂迭代并解释它为什么收敛到主特征向量，及其与主成分分析、PageRank 的联系。",
      ],
      itemsEn: [
        "Compute and explain $C=AB$ from at least four equivalent viewpoints — row×column, column combinations, composition of transforms, block arithmetic — and explain why associativity encodes “which transform runs first”.",
        "Fluently use the laws of transpose, inverse, and determinant, and use $\\det(AB)=\\det A\\det B$ to connect invertibility with volume scaling.",
        "Derive eigenvalues and eigenvectors from $\\det(A-\\lambda I)=0$ and explain the geometric meaning: an eigenvalue is the stretch factor along its eigenvector's direction.",
        "Master the spectral decomposition $A=Q\\Lambda Q^T$ of real symmetric matrices and explain why it guarantees orthogonal eigenvectors and real eigenvalues.",
        "Implement power iteration by hand and explain why it converges to the dominant eigenvector, and how it connects to PCA and PageRank.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要矩阵运算与特征分解",
      markdown: `打开任何一个深度学习框架，训练一步的本质是一大海量矩阵乘法。GPU 的全部设计都在回答一个问题：怎样把矩阵乘法做得更快。但矩阵乘法的意义远不止「算得快」。

**乘法即复合**。神经网络把 $y = W_3\\,\\sigma(W_2\\,\\sigma(W_1 x))$ 写成层层相乘，是因为矩阵乘法恰好就是「变换接变换」：先旋转、再拉伸、最后投影，合成起来仍是一个矩阵。结合律让你自由选择先算哪两个——这正是注意力机制里选择先算 $QK^T$ 还是 $K^TV$ 的依据，也是反向传播能「逐层传递」的代数根基。

**特征分解即「找到变换的骨架」**。任何方向经过矩阵变换一般都会改变方向；特征向量是**变换后仍留在原直线上的特殊方向**，特征值是它被拉伸的倍率。一旦找到这组骨架，复杂的变换就被拆成「沿几个独立方向各自缩放」的简单动作：

- PCA 找的是数据协方差矩阵特征向量——数据「伸展最开」的方向；
- 谱聚类在图拉普拉斯矩阵的特征向量上做聚类；
- PageRank 是随机转移矩阵主特征向量的幂迭代；
- 训练动力学里，损失曲面沿不同方向的弯曲程度由 Hessian 的特征值给出，最大特征值直接限制学习率上限。

不学特征分解，这些算法看起来是四个不相干的名词；学了，它们是同一句话的四种翻译：**沿最重要的方向，看世界**。`,
      markdownEn: `Open any deep learning framework: one training step is, at bottom, an ocean of matrix multiplications. A GPU's entire design answers one question — how to do matrix multiplication faster. But the meaning of matrix multiplication goes far beyond speed.

**Multiplication is composition.** Neural networks write $y = W_3\\,\\sigma(W_2\\,\\sigma(W_1 x))$ as a chain of products because matrix multiplication is exactly "one transform after another": rotate, then stretch, then project — stitched together it is still a single matrix. Associativity lets you choose which pair to multiply first — the very reason attention implementations pick between $QK^T$ first or $K^TV$ first, and the algebraic root that lets backpropagation pass information layer by layer.

**Eigendecomposition finds the skeleton of a transform.** Almost every direction changes direction under a matrix; eigenvectors are the **special directions that stay on their own line after the transform**, and eigenvalues are their stretch factors. Once you have this skeleton, a complicated transform splits into "scale along several independent directions":

- PCA finds the eigenvectors of the data covariance matrix — the directions in which the data stretches furthest;
- spectral clustering groups points in the eigenvectors of the graph Laplacian;
- PageRank is power iteration on the dominant eigenvector of a stochastic transition matrix;
- in training dynamics, the curvature of the loss surface along different directions is given by the eigenvalues of the Hessian, and the largest one directly caps the learning rate.

Without eigendecomposition these look like four unrelated buzzwords; with them they are four translations of one sentence: **look at the world along its most important directions**.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**矩阵乘法：四种看法，一个答案。** 设 $C = AB$。

1. **行×列（课本定义）**：$C_{ij}$ 是 $A$ 的第 $i$ 行与 $B$ 的第 $j$ 列的内积——「匹配分数」的看法，也是 GPU 核函数的看法。
2. **列组合（最有用的看法）**：$C$ 的每一列是 $A$ 的列向量的线性组合，组合系数来自 $B$ 的对应列；$C$ 的列空间永远不超过 $A$ 的列空间——乘法只会缩小可达范围，不会扩大。
3. **变换复合（几何看法）**：先对空间施加 $B$ 的变形，再施加 $A$ 的变形。注意顺序不可交换：「先旋转 90° 再水平压扁」和「先压扁再旋转」得到完全不同的结果，正如「先穿袜子再穿鞋」不可逆。
4. **整体映射**：$AB$ 作用在任何向量上，效果与「先 $B$ 后 $A$」完全一致。

**行列式：面积放大镜。** $\\det A$ 是单位面积（体积）经 $A$ 变形后的缩放倍数。$|\\det A|>1$ 撑开，$<1$ 压缩，等于 0 意味着空间被压扁到低维——信息丢了，所以不可逆。两个变换接力，面积倍率相乘：$\\det(AB)=\\det A\\,\\det B$。

**逆矩阵：撤销键。** $A^{-1}A=I$，先变形再撤销，回到原状。只有没压扁（$\\det\\ne 0$）的变换才撤销得干净。求解 $Ax=b$ 就是「执行变换 $A$ 得到 $b$，现在反推原来在哪」：$x=A^{-1}b$。

**特征向量：旋涡中心的风眼。** 想象把一张画在橡皮膜上的图案做扭曲变形。绝大多数箭头转了方向，但存在某些特殊方向——被拉得更长或更短，却**不肯转头**。这就是 $Av=\\lambda v$。为什么它重要？因为沿特征方向看，复杂的耦合变换退化成一个个独立的一维缩放：把 $A$ 在特征基下重写，它就是对角矩阵 $\\Lambda$。多变量纠缠的问题被拆成几个互不干扰的单变量问题——这正是 PCA 去相关、谱方法解微分方程、以及「训练初期梯度沿主曲率方向占主导」等现象的共同机制。`,
      markdownEn: `**Matrix multiplication: four views, one answer.** Let $C = AB$.

1. **Row×column (the textbook definition)**: $C_{ij}$ is the inner product of row $i$ of $A$ with column $j$ of $B$ — the "matching score" view, and what GPU kernels actually compute.
2. **Column combinations (the most useful view)**: each column of $C$ is a linear combination of the columns of $A$, with coefficients taken from the corresponding column of $B$; the column space of $C$ never exceeds that of $A$ — multiplication can only shrink what is reachable, never enlarge it.
3. **Composition of transforms (the geometric view)**: apply $B$'s deformation to the space first, then $A$'s. Order cannot be swapped: "rotate 90°, then squash horizontally" differs wildly from "squash first, then rotate" — like "socks then shoes", it does not go backwards.
4. **The total map**: applying $AB$ to any vector gives exactly the same result as "run $B$, then run $A$".

**Determinant: a magnifier on area.** $\\det A$ is how much a unit area (volume) is scaled by $A$. $|\\det A|>1$ expands, $<1$ compresses, and 0 means the space was crushed to lower dimension — information is destroyed, so there is no inverse. Two transforms in relay multiply their area factors: $\\det(AB)=\\det A\\,\\det B$.

**Inverse: the undo key.** $A^{-1}A=I$: deform, then undeform, back to where you started. Only a transform that never crushed anything ($\\det\\ne 0$) undoes cleanly. Solving $Ax=b$ is "running transform $A$ produced $b$; now infer where we started": $x=A^{-1}b$.

**Eigenvectors: the calm eye inside the swirl.** Imagine warping a picture drawn on a rubber sheet. Almost every arrow changes heading, yet some special directions grow longer or shorter while **refusing to turn**. That is $Av=\\lambda v$. Why does it matter? Because viewed along eigen-directions, an entangled transform degenerates into independent one-dimensional scalings: rewrite $A$ in the eigenbasis and it becomes the diagonal matrix $\\Lambda$. A multivariate mess splits into several non-interacting scalar problems — the shared mechanism behind PCA decorrelating features, spectral methods solving differential equations, and gradients being dominated by principal curvature directions early in training.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**矩阵乘法（Matrix Multiplication）**：$(AB)_{ij}=\\sum_k A_{ik}B_{kj}$，要求 $A$ 的列数等于 $B$ 的行数。满足结合律与分配律但**不满足交换律**；$AB$ 的列是 $A$ 各列的组合，$AB$ 的行是 $B$ 各行的组合。",
        "**转置（Transpose）**：$(A^T)_{ij}=A_{ji}$，交换行列。运算律 $(AB)^T=B^TA^T$（顺序反转）；对称矩阵满足 $A^T=A$，协方差矩阵、Hessian、拉普拉斯矩阵都是对称的。",
        "**逆矩阵（Inverse）**：$A^{-1}A=I$，当且仅当 $\\det A\\ne 0$（等价于满秩、列线性无关）时存在。$(AB)^{-1}=B^{-1}A^{-1}$。逆不存在说明变换压扁了空间，$Ax=b$ 或无解或有无穷解。",
        "**行列式（Determinant）**：$\\det(AB)=\\det A\\det B$；几何上是单位体积的缩放倍数，符号表示是否翻转朝向。$\\det A=0$ 是「奇异/不可逆」的判据，也是特征方程的原料。",
        "**特征值与特征向量（Eigenvalue / Eigenvector）**：满足 $Av=\\lambda v$（$v\\ne 0$）的 $\\lambda$ 与 $v$。$\\lambda$ 是该方向的伸缩倍率：$|\\lambda|>1$ 拉伸、$0<|\\lambda|<1$ 压缩、$\\lambda<0$ 反向。求法：解 $\\det(A-\\lambda I)=0$ 得 $\\lambda$，再解 $(A-\\lambda I)v=0$ 得 $v$。",
        "**谱分解（Spectral Decomposition）**：实对称矩阵可分解 $A=Q\\Lambda Q^T$，$Q$ 的列是一组**标准正交**特征向量，$\\Lambda=\\mathrm{diag}(\\lambda_1,\\dots,\\lambda_n)$ 全为实数。推论：$A^k=Q\\Lambda^kQ^T$，$A$ 的秩等于非零特征值个数，$\\det A=\\prod_i\\lambda_i$，$\\mathrm{tr}(A)=\\sum_i\\lambda_i$。",
        "**幂迭代（Power Iteration）**：反复 $v\\leftarrow Av$ 并归一化。任意初始向量按特征基展开后，分量按 $\\lambda_i^k$ 几何速率分化，$k\\to\\infty$ 时主特征向量（$|\\lambda|$ 最大者）胜出——只需矩阵-向量乘法即可求主方向。",
      ],
      itemsEn: [
        "**Matrix multiplication**: $(AB)_{ij}=\\sum_k A_{ik}B_{kj}$, requiring A's column count to equal B's row count. Associative and distributive but **not commutative**; columns of $AB$ are combinations of A's columns, rows of $AB$ are combinations of B's rows.",
        "**Transpose**: $(A^T)_{ij}=A_{ji}$, swapping rows and columns. Law: $(AB)^T=B^TA^T$ (order flips). A symmetric matrix satisfies $A^T=A$; covariance matrices, Hessians, and Laplacians are all symmetric.",
        "**Inverse**: $A^{-1}A=I$, existing exactly when $\\det A\\ne 0$ (equivalently full rank, independent columns). $(AB)^{-1}=B^{-1}A^{-1}$. No inverse means the transform crushed the space, and $Ax=b$ either fails or has infinitely many solutions.",
        "**Determinant**: $\\det(AB)=\\det A\\det B$; geometrically the scaling factor on unit volume, its sign recording whether orientation flips. $\\det A=0$ is the test for singularity and the raw material of the characteristic equation.",
        "**Eigenvalue / eigenvector**: $\\lambda$ and $v\\ne 0$ with $Av=\\lambda v$. The eigenvalue is the stretch factor along that direction: $|\\lambda|>1$ stretches, $0<|\\lambda|<1$ shrinks, $\\lambda<0$ reverses. Method: solve $\\det(A-\\lambda I)=0$ for $\\lambda$, then $(A-\\lambda I)v=0$ for $v$.",
        "**Spectral decomposition**: any real symmetric matrix factors as $A=Q\\Lambda Q^T$ where the columns of $Q$ are **orthonormal** eigenvectors and $\\Lambda=\\mathrm{diag}(\\lambda_1,\\dots,\\lambda_n)$ is entirely real. Corollaries: $A^k=Q\\Lambda^kQ^T$, rank equals the number of nonzero eigenvalues, $\\det A=\\prod_i\\lambda_i$, $\\mathrm{tr}(A)=\\sum_i\\lambda_i$.",
        "**Power iteration**: repeatedly set $v\\leftarrow Av$ and renormalize. Expanding any starting vector in the eigenbasis, components separate at geometric rates $\\lambda_i^k$, and the dominant eigenvector (largest $|\\lambda|$) wins as $k\\to\\infty$ — the principal direction from matrix–vector products alone.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 矩阵乘法 = 复合变换

设 $A\\in\\mathbb{R}^{m\\times n}$、$B\\in\\mathbb{R}^{n\\times p}$，定义 $(AB)_{ij}=\\sum_{k=1}^{n}A_{ik}B_{kj}$。它的三条 algebraic 身份证：

$$(AB)^T = B^TA^T, \\qquad (AB)C = A(BC), \\qquad \\det(AB)=\\det A\\,\\det B$$

**列组合视角**把 $B=[b_1\\ \\cdots\\ b_p]$ 按列分块：

$$AB = \\big[\\,A b_1 \\;\\; \\cdots \\;\\; A b_p\\,\\big], \\qquad Ab_j = \\sum_{k=1}^{n} (b_j)_k\\, a_k$$

即 $AB$ 的第 $j$ 列是 $A$ 的列 $a_k$ 以 $b_j$ 的分量为系数的组合。由此立刻得到两个对机器学习极重要的不等式：

$$\\mathrm{rank}(AB)\\le\\min(\\mathrm{rank}\\,A,\\ \\mathrm{rank}\\,B), \\qquad \\mathcal{C}(AB)\\subseteq\\mathcal{C}(A)$$

**复合视角**：把矩阵看作线性映射，$AB$ 就是「先做 $B$ 再做 $A$」。矩阵乘法不交换，因为变换一般不交换。逐层网络 $W_L\\cdots W_2W_1$ 正是复合的记号；而「矩阵函数」$f(A)=Qf(\\Lambda)Q^T$ 之所以容易计算，是因为在特征基下每个方向独立缩放。

### 2. 特征方程

$Av=\\lambda v$ 移项得 $(A-\\lambda I)v=0$。它要有**非零**解，$A-\\lambda I$ 必须把某个非零向量压到零，即奇异：

$$\\det(A-\\lambda I)=0$$

这是关于 $\\lambda$ 的 $n$ 次多项式（特征多项式），最多 $n$ 个根。求出 $\\lambda$ 后，特征向量是零空间 $\\mathcal{N}(A-\\lambda I)$ 中的非零向量。两个恒等式来自特征多项式的系数对比：

$$\\sum_i \\lambda_i = \\mathrm{tr}(A), \\qquad \\prod_i \\lambda_i = \\det(A)$$

例：$A=\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix}$，$\\det(A-\\lambda I)=(2-\\lambda)^2-1=0$ 得 $\\lambda_{1,2}=3,1$，对应 $v_1=(1,1)/\\sqrt2$、$v_2=(1,-1)/\\sqrt2$——对称矩阵的特征向量自动正交，下一小节证明一般情形。

### 3. 对称矩阵的谱分解

**定理**：$A$ 为实对称矩阵，则存在正交矩阵 $Q$（$Q^TQ=I$）与实对角阵 $\\Lambda$ 使

$$A = Q\\Lambda Q^T$$

证明思路：① 对称矩阵的特征值全为实数（对 $Av=\\lambda v$ 取共轭转置并与原式对比可得 $\\lambda=\\bar\\lambda$）；② 不同特征值的特征向量自动正交：$\\lambda_1 v_1^Tv_2=(Av_1)^Tv_2=v_1^T(Av_2)=\\lambda_2 v_1^Tv_2$，若 $\\lambda_1\\ne\\lambda_2$ 则 $v_1^Tv_2=0$；③ 重特征值内部可用 Gram-Schmidt 挑出正交基。

谱分解把 $A$ 解释成三步：$Q^T$ 把坐标旋到特征基、$\\Lambda$ 沿各轴独立缩放、$Q$ 旋转回来。推论（机器学习中反复使用）：

$$A^k = Q\\Lambda^kQ^T, \\qquad \\|A^k\\|\\ \\text{的增长率由}\\ \\max_i|\\lambda_i|\\ \\text{决定}$$

$$A\\ \\text{半正定} \\iff \\text{所有}\\ \\lambda_i\\ge 0 \\iff x^TAx\\ge 0\\ \\text{对所有}\\ x$$

协方差矩阵 $\\Sigma=\\frac1n X^TX$ 半正定，特征分解即 PCA；损失函数在极小点附近二阶展开用 Hessian 特征值刻画每个方向的弯曲。

### 4. 幂迭代与收敛速率

想求 $|\\lambda|$ 最大的特征对。任取单位向量 $v_0$，迭代

$$v_{k+1} = \\frac{Av_k}{\\|Av_k\\|}$$

把 $v_0=\\sum_i c_i q_i$ 按正交特征基展开（设 $|\\lambda_1|>|\\lambda_2|\\ge\\dots$，$c_1\\ne 0$），则 $A^kv_0=\\sum_i \\lambda_i^k c_iq_i$，提出主项：

$$\\frac{A^kv_0}{\\|\\cdot\\|} = \\frac{\\lambda_1^k c_1}{\\|\\cdot\\|}\\left(q_1 + \\sum_{i\\ge 2}\\frac{c_i}{c_1}\\Big(\\frac{\\lambda_i}{\\lambda_1}\\Big)^k q_i\\right) \\longrightarrow \\pm q_1$$

**误差以 $\\left|\\frac{\\lambda_2}{\\lambda_1}\\right|^k$ 几何衰减**——主特征值越独占，收敛越快；两个特征值接近时慢得令人发指，这是 PCA 用随机化 SVD、特征值问题用 QR 算法加速的动机。PageRank 是对随机矩阵（$|\\lambda_1|=1$ 且其余 $|\\lambda_i|<1$，Perron 定理保证）做幂迭代；sklearn 的 \`TruncatedSVD\` 也用随机重启幂迭代求稀疏矩阵的主奇异向量。`,
      markdownEn: `### 1. Matrix multiplication = composition

Let $A\\in\\mathbb{R}^{m\\times n}$ and $B\\in\\mathbb{R}^{n\\times p}$ with $(AB)_{ij}=\\sum_{k=1}^{n}A_{ik}B_{kj}$. Three algebraic fingerprints:

$$(AB)^T = B^TA^T, \\qquad (AB)C = A(BC), \\qquad \\det(AB)=\\det A\\,\\det B$$

The **column-combination view** blocks $B=[b_1\\ \\cdots\\ b_p]$ by columns:

$$AB = \\big[\\,A b_1 \\;\\; \\cdots \\;\\; A b_p\\,\\big], \\qquad Ab_j = \\sum_{k=1}^{n} (b_j)_k\\, a_k$$

so column $j$ of $AB$ combines the columns $a_k$ of $A$ with the entries of $b_j$ as coefficients. Two inequalities that matter enormously in machine learning follow at once:

$$\\mathrm{rank}(AB)\\le\\min(\\mathrm{rank}\\,A,\\ \\mathrm{rank}\\,B), \\qquad \\mathcal{C}(AB)\\subseteq\\mathcal{C}(A)$$

The **composition view** treats matrices as linear maps: $AB$ means "run $B$, then run $A$". Multiplication is non-commutative because transforms generally are. A layered network $W_L\\cdots W_2W_1$ is precisely composition in notation; and matrix functions $f(A)=Qf(\\Lambda)Q^T$ are cheap because each direction scales independently in the eigenbasis.

### 2. The characteristic equation

Rewrite $Av=\\lambda v$ as $(A-\\lambda I)v=0$. A **nonzero** solution requires $A-\\lambda I$ to crush some nonzero vector to zero, i.e. to be singular:

$$\\det(A-\\lambda I)=0$$

This degree-$n$ polynomial in $\\lambda$ (the characteristic polynomial) has at most $n$ roots. For each $\\lambda$, the eigenvectors are the nonzero vectors in $\\mathcal{N}(A-\\lambda I)$. Comparing polynomial coefficients gives two identities:

$$\\sum_i \\lambda_i = \\mathrm{tr}(A), \\qquad \\prod_i \\lambda_i = \\det(A)$$

Example: for $A=\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix}$, $\\det(A-\\lambda I)=(2-\\lambda)^2-1=0$ yields $\\lambda_{1,2}=3,1$ with $v_1=(1,1)/\\sqrt2$, $v_2=(1,-1)/\\sqrt2$ — eigenvectors of a symmetric matrix come out orthogonal automatically; the general case follows.

### 3. Spectral decomposition of symmetric matrices

**Theorem**: if $A$ is real symmetric, there exist an orthogonal matrix $Q$ ($Q^TQ=I$) and a real diagonal $\\Lambda$ with

$$A = Q\\Lambda Q^T$$

Proof sketch: ① all eigenvalues are real (conjugate-transpose $Av=\\lambda v$ and compare with the original to get $\\lambda=\\bar\\lambda$); ② eigenvectors of distinct eigenvalues are automatically orthogonal: $\\lambda_1 v_1^Tv_2=(Av_1)^Tv_2=v_1^T(Av_2)=\\lambda_2 v_1^Tv_2$, so $\\lambda_1\\ne\\lambda_2$ forces $v_1^Tv_2=0$; ③ inside a repeated eigenvalue, Gram-Schmidt picks an orthogonal basis.

Spectral decomposition reads $A$ as three moves: $Q^T$ rotates into the eigenbasis, $\\Lambda$ scales along each axis independently, $Q$ rotates back. Corollaries used constantly in machine learning:

$$A^k = Q\\Lambda^kQ^T, \\qquad \\text{the growth rate of }\\ \\|A^k\\|\\ \\text{is governed by }\\ \\max_i|\\lambda_i|$$

$$A\\ \\text{is PSD} \\iff \\text{all }\\ \\lambda_i\\ge 0 \\iff x^TAx\\ge 0\\ \\text{for all }\\ x$$

The covariance matrix $\\Sigma=\\frac1n X^TX$ is PSD, and its eigendecomposition is PCA; the second-order Taylor expansion of a loss around a minimum uses Hessian eigenvalues to describe curvature in every direction.

### 4. Power iteration and its convergence rate

Want the eigenpair with the largest $|\\lambda|$. Start from any unit vector $v_0$ and iterate

$$v_{k+1} = \\frac{Av_k}{\\|Av_k\\|}$$

Expand $v_0=\\sum_i c_i q_i$ in the orthonormal eigenbasis (assume $|\\lambda_1|>|\\lambda_2|\\ge\\dots$ and $c_1\\ne 0$); then $A^kv_0=\\sum_i \\lambda_i^k c_iq_i$, and factoring out the dominant term,

$$\\frac{A^kv_0}{\\|\\cdot\\|} = \\frac{\\lambda_1^k c_1}{\\|\\cdot\\|}\\left(q_1 + \\sum_{i\\ge 2}\\frac{c_i}{c_1}\\Big(\\frac{\\lambda_i}{\\lambda_1}\\Big)^k q_i\\right) \\longrightarrow \\pm q_1$$

**The error decays geometrically like $\\left|\\frac{\\lambda_2}{\\lambda_1}\\right|^k$** — the more the dominant eigenvalue stands alone, the faster it converges; when two eigenvalues are close it crawls, which is exactly why PCA uses randomized SVD and eigenproblems use the QR algorithm for speed. PageRank is power iteration on a stochastic matrix (with $|\\lambda_1|=1$ and all other $|\\lambda_i|<1$, guaranteed by Perron's theorem); sklearn's \`TruncatedSVD\` likewise uses randomly restarted power iteration for the top singular vectors of sparse matrices.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `画面分上下两栏。

**上栏：变换复合。** 左侧一个浅灰网格方块（单位正方形 + 网格线），中间画两个小矩阵图标 $B$、$A$，右侧是最终形状。用虚影依次叠放三个状态：原始网格 → 施加 $B$（整体逆时针倾斜，像被推歪的书堆）→ 再施加 $A$（沿水平方向拉伸并压扁）。旁边配一面小镜子画「交换顺序」的失败尝试：先 $A$ 后 $B$ 得到明显不同的平行四边形，中间打一个大大的「$\\ne$」。

**下栏：特征向量的风眼。** 一个圆形橡皮膜图案上均匀画着 12 支从圆心出发的箭头。施加对称矩阵 $A$ 后，10 支灰色箭头明显偏转了角度，唯有 2 支红色箭头（沿 $(1,1)/\\sqrt2$ 与 $(1,-1)/\\sqrt2$ 两条互相垂直的虚线轴）保持方向不变——一支被拉长标注 $\\lambda_1=3$，一支被压短标注 $\\lambda_2=1$。两条虚线轴构成直角坐标十字，配文「沿骨架方向，旋转消失，只剩缩放」。右下角小图是幂迭代的收敛曲线：纵轴为与 $q_1$ 的夹角对数值，一条直线俯冲而下，斜率标注为 $\\log|\\lambda_2/\\lambda_1|$。`,
      markdownEn: `The picture has two panels, top and bottom.

**Top panel: composition of transforms.** A pale-gray mesh square (unit square plus grid lines) on the left, two small matrix icons $B$ and $A$ in the middle, the final shape on the right. Three ghosted states stack in sequence: the original mesh → after applying $B$ (the whole thing tilts counterclockwise, like a book stack shoved askew) → then applying $A$ (stretched horizontally and squashed). Beside it a small mirror shows the failed "swap the order" attempt: $A$ first then $B$ gives a visibly different parallelogram, with a large "$\\ne$" stamped between them.

**Bottom panel: the eye at the center of the swirl.** Twelve arrows radiate evenly from the center of a circular rubber-sheet pattern. After applying the symmetric matrix $A$, ten gray arrows have clearly changed heading, while two red arrows — lying on the mutually perpendicular dashed axes $(1,1)/\\sqrt2$ and $(1,-1)/\\sqrt2$ — keep their directions exactly: one stretches longer, labeled $\\lambda_1=3$, the other shrinks, labeled $\\lambda_2=1$. The two dashed axes form a right-angled cross, captioned "along the skeleton, rotation vanishes and only scaling remains". In the lower-right corner, a small inset plots power iteration's convergence: the log angle to $q_1$ plunges in a straight line whose slope is labeled $\\log|\\lambda_2/\\lambda_1|$.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

A = np.array([[2.0, 1.0],
              [1.0, 2.0]])          # 实对称矩阵
B = np.array([[1.0, 2.0],
              [0.0, 1.0]])          # 剪切变换

# 视角 1：行×列 —— 逐元素用内积拼出 C = AB
C = np.array([[A[i] @ B[:, j] for j in range(B.shape[1])]
              for i in range(A.shape[0])])
print("行×列      =", C.ravel(), "一致:", np.allclose(C, A @ B))

# 视角 2：列组合 —— C 的第 j 列 = A 各列以 B 第 j 列为系数
c0 = B[0, 0] * A[:, 0] + B[1, 0] * A[:, 1]
print("列组合     =", c0, "一致:", np.allclose(c0, (A @ B)[:, 0]))

# 视角 3：复合 —— 对同一向量先做 B 再做 A（矩阵乘法不交换！）
x = np.array([1.0, 0.0])
print("AB x       =", A @ (B @ x), " BA x =", B @ (A @ x))

# 对称矩阵谱分解：A = Q Λ Qᵀ，特征向量正交、特征值为实数
w, Q = np.linalg.eigh(A)
print("特征值     =", np.round(w, 6), "重构误差:",
      float(np.round(np.linalg.norm(Q @ np.diag(w) @ Q.T - A), 10)))
print("QᵀQ=I？    ", np.allclose(Q.T @ Q, np.eye(2)))

# 幂迭代求主特征向量：与 eigh 的 largest 特征向量对照
v = np.array([0.3, -0.7])
for k in range(30):
    v = A @ v
    v = v / np.linalg.norm(v)
lam = float(v @ A @ v)              # Rayleigh 商给出对应特征值
print("幂迭代 v    =", np.round(np.abs(v), 6), "λ ≈", round(lam, 6))
# 收敛速率 ≈ |λ2/λ1|^k = (1/3)^k
\`\`\`

> 生产环境用 \`scipy.linalg.eigh\`（对称，稳定）或 \`scipy.sparse.linalg.eigsh / svds\`（稀疏大矩阵的少数几个特征对）；对非对称矩阵 \`np.linalg.eig\` 的特征值与特征向量可能为复数，一般矩阵未必能对角化（ defective 情形要用 Jordan 或 SVD）。`,
      markdownEn: `\`\`\`python
import numpy as np

A = np.array([[2.0, 1.0],
              [1.0, 2.0]])          # a real symmetric matrix
B = np.array([[1.0, 2.0],
              [0.0, 1.0]])          # a shear transform

# View 1: row×column — build C = AB entry by entry with inner products
C = np.array([[A[i] @ B[:, j] for j in range(B.shape[1])]
              for i in range(A.shape[0])])
print("row×col    =", C.ravel(), "match:", np.allclose(C, A @ B))

# View 2: column combinations — column j of C = A's columns weighted by column j of B
c0 = B[0, 0] * A[:, 0] + B[1, 0] * A[:, 1]
print("col-combo  =", c0, "match:", np.allclose(c0, (A @ B)[:, 0]))

# View 3: composition — apply B then A to the same vector (order does not commute!)
x = np.array([1.0, 0.0])
print("AB x       =", A @ (B @ x), " BA x =", B @ (A @ x))

# Spectral decomposition of the symmetric matrix: A = Q Λ Qᵀ, orthogonal eigenvectors, real eigenvalues
w, Q = np.linalg.eigh(A)
print("eigenvalues=", np.round(w, 6), "recon error:",
      float(np.round(np.linalg.norm(Q @ np.diag(w) @ Q.T - A), 10)))
print("QᵀQ=I?     ", np.allclose(Q.T @ Q, np.eye(2)))

# Power iteration for the dominant eigenvector, cross-checked against eigh's largest
v = np.array([0.3, -0.7])
for k in range(30):
    v = A @ v
    v = v / np.linalg.norm(v)
lam = float(v @ A @ v)              # Rayleigh quotient gives the matching eigenvalue
print("power iter v=", np.round(np.abs(v), 6), "λ ≈", round(lam, 6))
# convergence rate ≈ |λ2/λ1|^k = (1/3)^k
\`\`\`

> In production use \`scipy.linalg.eigh\` (symmetric, stable) or \`scipy.sparse.linalg.eigsh / svds\` (a few eigenpairs of a large sparse matrix); for nonsymmetric matrices \`np.linalg.eig\` may return complex eigenvalues and eigenvectors, and general matrices need not be diagonalizable at all (defective cases call for Jordan forms or the SVD).`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **主成分分析 PCA**：对中心化数据求协方差矩阵 $\\Sigma=\\frac1n X^TX$ 的特征分解，前 $k$ 个特征向量给出保留方差最多的 $k$ 维子空间；「数据总往方差大的方向跑」正是幂迭代把数据推向主方向的写照。
- **谱聚类**：以相似度图拉普拉斯矩阵 $L=D-W$ 的最小非零特征向量嵌入节点（Fiedler 向量直接给出最优二分），再在低维嵌入上跑 K-means。
- **PageRank 与图算法**：网页转移矩阵的主特征向量是幂迭代的教科书应用；神经网络消息传递的扩散算子、GNN 里的图滤波器同样建立在拉普拉斯特征基上。
- **训练动力学与优化**：学习率上限由 Hessian 最大特征值决定（$\\eta<2/\\lambda_{\\max}$）；Adam、预条件、BatchNorm 都可理解为「把病态曲率的特征值谱压平」。幂法/兰乔斯法还被用来**监测**训练过程中 $\\lambda_{\\max}$ 是否爆炸。
- **马尔可夫链与排序学习**：随机矩阵平稳分布 = 主特征向量；推荐系统里 item-to-item 转移矩阵的谱刻画了「刷了又刷」的收敛速度。
- **注意事项**：数值上几乎从不显式解特征方程（多项式求根不稳）；大规模稀疏场景用 \`eigsh\`/随机化 SVD 只求头部特征对；非对称矩阵的特征向量未必正交，条件数可能巨大，结论要谨慎。`,
      markdownEn: `- **Principal component analysis**: eigendecompose the covariance $\\Sigma=\\frac1n X^TX$ of centered data; the top $k$ eigenvectors give the $k$-dimensional subspace retaining the most variance. "Data drifts toward high-variance directions" is exactly power iteration pushing data onto the principal direction.
- **Spectral clustering**: embed nodes with the smallest nonzero eigenvectors of the similarity-graph Laplacian $L=D-W$ (the Fiedler vector directly yields an optimal bipartition), then run K-means on the low-dimensional embedding.
- **PageRank and graph algorithms**: the dominant eigenvector of the web transition matrix is the textbook power-iteration application; diffusion operators in message-passing networks and GNN graph filters are likewise built on the Laplacian eigenbasis.
- **Training dynamics and optimization**: the learning-rate ceiling is set by the Hessian's largest eigenvalue ($\\eta<2/\\lambda_{\\max}$); Adam, preconditioning, and BatchNorm can all be read as flattening the eigenvalue spectrum of ill-conditioned curvature, and power/Lanczos methods are used to **monitor** whether $\\lambda_{\\max}$ explodes during training.
- **Markov chains and ranking**: a stochastic matrix's stationary distribution is its dominant eigenvector; in recommender systems the spectrum of an item-to-item transition matrix governs how fast "people who watched this also watched…" converges.
- **Caveats**: numerically one almost never solves the characteristic equation directly (polynomial root-finding is unstable); for large sparse problems use \`eigsh\`/randomized SVD to get only the leading eigenpairs; eigenvectors of nonsymmetric matrices need not be orthogonal and their conditioning can be terrible — apply conclusions cautiously.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "mo-q1",
          question: "A、B 都是 2×2 矩阵，一般情况下关于 AB 与 BA 下列哪项正确？",
          options: [
            "AB = BA 恒成立，矩阵乘法可交换",
            "一般 AB ≠ BA，但 det(AB) = det(A)·det(B) 恒成立",
            "rank(AB) 一定等于 rank(A)",
            "AB 的列空间一定等于 A 的列空间",
          ],
          correctIndex: 1,
          explanation:
            "矩阵乘法对应变换的复合，复合顺序影响结果，故一般不可交换（先旋转再压扁 ≠ 先压扁再旋转）。行列式则满足乘法公式；rank(AB) ≤ min(rank A, rank B)，列空间只可能缩小为子集。",
        },
        {
          id: "mo-q2",
          question: "矩阵 A = [[4, 1], [2, 3]] 的特征值是多少？（提示：det(A − λI) = 0，且特征值之和等于迹 7）",
          options: [
            "2 和 5",
            "3 和 3",
            "1 和 6",
            "−2 和 9",
          ],
          correctIndex: 0,
          explanation:
            "det(A−λI) = (4−λ)(3−λ) − 2 = λ² − 7λ + 10 = (λ−2)(λ−5)，特征值为 2 与 5。可用两条不变量快速验算：和 = 7 = tr(A)，积 = 10 = det(A)。",
        },
        {
          id: "mo-q3",
          question: "对实对称矩阵做幂迭代 v ← Av 并归一化，误差衰减速度主要由什么决定？",
          options: [
            "|λ₂/λ₁| 的幂次，即主、次特征值之比的模",
            "初始向量的长度",
            "矩阵的迹的大小",
            "特征向量的个数",
          ],
          correctIndex: 0,
          explanation:
            "初始向量按特征基展开后各分量按 λᵢᵏ 增长，除以主项后剩余分量以 |λ₂/λ₁|ᵏ 几何衰减。比值越接近 1（谱间隙越小）收敛越慢；初始向量长度会被归一化消掉，但只要它与主特征向量不正交就不影响收敛方向。",
        },
      ],
      quizEn: [
        {
          id: "mo-q1",
          question: "For general 2×2 matrices A and B, which statement about AB and BA is true?",
          options: [
            "AB = BA always holds; matrix multiplication commutes",
            "In general AB ≠ BA, but det(AB) = det(A)·det(B) always holds",
            "rank(AB) always equals rank(A)",
            "The column space of AB always equals the column space of A",
          ],
          correctIndex: 1,
          explanation:
            "Matrix multiplication is composition of transforms, and order affects the result, so it generally does not commute (rotate-then-squash ≠ squash-then-rotate). The determinant does obey the product rule; meanwhile rank(AB) ≤ min(rank A, rank B) and the column space can only shrink to a subset.",
        },
        {
          id: "mo-q2",
          question: "What are the eigenvalues of A = [[4, 1], [2, 3]]? (Hint: det(A − λI) = 0, and the eigenvalues sum to the trace, 7.)",
          options: [
            "2 and 5",
            "3 and 3",
            "1 and 6",
            "−2 and 9",
          ],
          correctIndex: 0,
          explanation:
            "det(A−λI) = (4−λ)(3−λ) − 2 = λ² − 7λ + 10 = (λ−2)(λ−5), giving eigenvalues 2 and 5. Two invariants verify this instantly: the sum is 7 = tr(A), and the product is 10 = det(A).",
        },
        {
          id: "mo-q3",
          question: "In power iteration v ← Av (renormalized) on a real symmetric matrix, the error's decay rate is mainly governed by what?",
          options: [
            "The powers of |λ₂/λ₁|, the modulus of the ratio of the two largest eigenvalues",
            "The length of the initial vector",
            "The size of the matrix trace",
            "The number of eigenvectors",
          ],
          correctIndex: 0,
          explanation:
            "Expanding the initial vector in the eigenbasis, components grow like λᵢᵏ; after dividing out the dominant term, the rest decays geometrically as |λ₂/λ₁|ᵏ. The closer the ratio is to 1 (the smaller the spectral gap), the slower the convergence. The initial vector's length is removed by normalization, and any choice not orthogonal to the dominant eigenvector converges to the same direction.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "矩阵乘法 $(AB)_{ij}=\\sum_k A_{ik}B_{kj}$ 有四种等价视角：行×列、列组合、变换复合、整体映射；它不可交换，因为「先做哪个变换」有区别，且 $\\mathcal{C}(AB)\\subseteq\\mathcal{C}(A)$。",
        "转置满足 $(AB)^T=B^TA^T$；$A^{-1}$ 存在当且仅当 $\\det A\\ne 0$；$\\det$ 是体积缩放倍数且 $\\det(AB)=\\det A\\det B$。",
        "特征对由 $\\det(A-\\lambda I)=0$ 求出，$Av=\\lambda v$ 意为「该方向只被缩放不被转走」；$\\sum\\lambda_i=\\mathrm{tr}(A)$，$\\prod\\lambda_i=\\det(A)$。",
        "实对称矩阵谱分解 $A=Q\\Lambda Q^T$：特征值全实、特征向量正交；$A^k=Q\\Lambda^kQ^T$，半正定等价于所有特征值非负。PCA、谱聚类、曲率分析都靠它。",
        "幂迭代只需矩阵-向量乘法就能逼近主特征向量，误差按 $|\\lambda_2/\\lambda_1|^k$ 几何衰减；PageRank 与随机化 SVD 是其规模化形态。",
      ],
      itemsEn: [
        "Matrix multiplication $(AB)_{ij}=\\sum_k A_{ik}B_{kj}$ has four equivalent views: row×column, column combinations, composition of transforms, and the total map; it is non-commutative because “which transform runs first” matters, and $\\mathcal{C}(AB)\\subseteq\\mathcal{C}(A)$.",
        "Transpose obeys $(AB)^T=B^TA^T$; $A^{-1}$ exists exactly when $\\det A\\ne 0$; the determinant is a volume-scaling factor with $\\det(AB)=\\det A\\det B$.",
        "Eigenpairs come from $\\det(A-\\lambda I)=0$; $Av=\\lambda v$ means “that direction is only scaled, never turned”; $\\sum\\lambda_i=\\mathrm{tr}(A)$ and $\\prod\\lambda_i=\\det(A)$.",
        "Spectral decomposition of real symmetric matrices: $A=Q\\Lambda Q^T$ with all-real eigenvalues and orthogonal eigenvectors; $A^k=Q\\Lambda^kQ^T$, and positive semidefiniteness equals nonnegativity of all eigenvalues. PCA, spectral clustering, and curvature analysis all lean on it.",
        "Power iteration approximates the dominant eigenvector using only matrix–vector products, with error decaying geometrically as $|\\lambda_2/\\lambda_1|^k$; PageRank and randomized SVD are its scaled-up forms.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "矩阵运算是「变换的语言」，特征分解是「变换的骨架」：学完本课，PCA 里的协方差矩阵对角化、PageRank 里的主特征向量、Transformer 里的成串矩阵乘法都变成了同一个故事的章节。下一步建议：微积分与导数——把「沿特征方向看变换」升级为「沿梯度方向看函数曲面」，那里的曲率正是 Hessian 的特征值；再往后是链式法则与优化，反向传播本质是逐层矩阵乘法的导数接力。",
      markdownEn:
        "Matrix multiplication is the language of transforms; eigendecomposition is their skeleton. After this course, diagonalizing covariances in PCA, dominant eigenvectors in PageRank, and the cascades of matrix products in a Transformer all become chapters of one story. Next, take Calculus & Differentiation — upgrading “inspect the transform along its eigen-directions” to “inspect the function surface along its gradient”, where curvature is precisely the Hessian's eigenvalues — followed by Chain Rule & Optimization, since backpropagation is a relay of matrix-product derivatives passed layer by layer.",
      relatedNodes: [
        "math-linear-algebra",
        "math-vector-matrix",
        "ml-pca",
        "ml-clustering",
        "ai-self-attention",
      ],
      relatedCourses: ["linear-algebra", "calculus-differentiation"],
    },
  ],
};
