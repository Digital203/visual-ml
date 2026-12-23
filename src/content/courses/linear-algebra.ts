import type { Course } from "@/lib/types";

export const linearAlgebraCourse: Course = {
  slug: "linear-algebra",
  moduleId: "math",
  order: 101,
  title: "Linear Algebra for Machine Learning",
  titleZh: "机器学习中的线性代数",
  tagline: "向量与矩阵是机器学习的第一语言",
  taglineEn: "Vectors and matrices are machine learning's first language",
  description:
    "从几何视角建立向量与矩阵的直觉：线性组合、张成空间、基与秩、零空间，直到正交投影与最小二乘——机器学习里几乎所有模型都建立在这套语言之上。",
  descriptionEn:
    "Build geometric intuition for vectors and matrices: linear combinations, span, basis and rank, null spaces, up through orthogonal projection and least squares — the language nearly every machine learning model is written in.",
  difficulty: "beginner",
  estimatedMinutes: 35,
  nodeIds: ["math-linear-algebra"],
  prerequisites: [],
  widgets: [],
  accent: "#2b46c8",
  glyph: "⎡",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能用几何语言解释向量加法与数乘，并准确写出线性组合 $\\sum_i c_i v_i$ 与张成空间 $\\mathrm{span}(v_1,\\dots,v_k)$ 的定义。",
        "能判断一组向量是否线性无关，理解基、维数与秩 $\\mathrm{rank}(A)$ 的含义，并用零空间 $\\mathcal{N}(A)$ 解释齐次方程组的解结构。",
        "掌握正交投影矩阵 $P = A(A^TA)^{-1}A^T$，并能把最小二乘完整地解读为「把 $b$ 投到 $A$ 的列空间上」。",
        "理解 Gram-Schmidt 正交化过程，说明它与 QR 分解、特征共线性和数值稳定性的关系。",
      ],
      itemsEn: [
        "Explain vector addition and scalar multiplication geometrically, and state precisely what a linear combination $\\sum_i c_i v_i$ and a span $\\mathrm{span}(v_1,\\dots,v_k)$ are.",
        "Decide whether a set of vectors is linearly independent, understand basis, dimension and rank $\\mathrm{rank}(A)$, and use the null space $\\mathcal{N}(A)$ to describe solutions of homogeneous systems.",
        "Master the projection matrix $P = A(A^TA)^{-1}A^T$ and fully read least squares as “project $b$ onto the column space of $A”.",
        "Understand the Gram-Schmidt process and explain its relationship to QR factorization, feature collinearity, and numerical stability.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要线性代数",
      markdown: `一条病人的 40 项化验指标是一个 40 维向量；一张 28×28 的手写数字图是一个 784 维向量；一句被嵌入模型编码的话是一个 768 维向量。**数据即向量，模型即变换**——这是机器学习中无处不在的翻译。

一旦接受了这个翻译，你会立刻发现：机器学习里最要命的问题，全都是线性代数问题。

- **数据有多少真正有用的信息？** 这就是矩阵的秩。40 项化验里若有 10 项是其余项的线性组合，你的特征表观维数是 40，有效维数只有 30——这正是 PCA、特征选择、降维要处理的事。
- **模型能表达哪些输出？** 权重矩阵 $W$ 的列空间划定了模型可达到的预测范围；$b$ 落在这个空间之外，拟合就永远有残差。
- **训练为什么有时数值爆炸？** 特征近似共线时 $A^TA$ 接近奇异，条件数巨大，参数估计的方差被放大，这就是正则化存在的理由。
- **注意力机制到底在做什么？** Transformer 里的 $QK^V$ 本质是一连串内积——内积衡量相似度，softmax 把它变成权重，再加权求和。全是矩阵乘法。

反过来说，不掌握这套语言，公式 $\\hat{\\theta}=(X^TX)^{-1}X^Ty$ 只是七个符号的排列；掌握了，它就是一幅清晰的图画：把目标向量投到特征张成的空间里，取最近的点。线性代数不是机器学习的预备知识，它就是机器学习本身的语法。`,
      markdownEn: `A patient's 40 lab measurements are a 40-dimensional vector; a 28×28 handwritten digit is a 784-dimensional vector; a sentence embedded by a language model is a 768-dimensional vector. **Data are vectors, models are transformations** — this is the translation that pervades machine learning.

Accept the translation and you immediately see that the hardest problems in machine learning are all linear algebra problems.

- **How much real information does the data carry?** That is the rank of a matrix. If 10 of the 40 lab values are linear combinations of the rest, your feature table has apparent dimension 40 but effective dimension 30 — exactly what PCA, feature selection, and dimensionality reduction are for.
- **What outputs can the model express?** The column space of the weight matrix $W$ bounds the reachable predictions; if $b$ lies outside it, the fit always keeps a residual.
- **Why do some trainings blow up numerically?** When features are nearly collinear, $A^TA$ is close to singular, the condition number is huge, and the variance of the parameter estimate is amplified — the very reason regularization exists.
- **What is attention actually doing?** The $QK^V$ stack in a Transformer is a chain of inner products — inner products measure similarity, softmax turns them into weights, and the result is a weighted sum. Nothing but matrix multiplication.

Without this language, $\\hat{\\theta}=(X^TX)^{-1}X^Ty$ is just an arrangement of seven symbols; with it, it is a crisp picture: project the target vector onto the space spanned by the features and take the nearest point. Linear algebra is not a prerequisite for machine learning — it is machine learning's own grammar.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把向量想象成**从原点出发的箭头**，把矩阵想象成**对整台空间的拉伸、旋转与压扁**。这是贯穿全部线性代数的两幅画面，记住它们，公式就不再需要死记。

**向量：箭头，也是坐标。** 一个二维向量 $v=(3,2)$ 既是平面上的点，也是「向右 3、向上 2」的位移。相加就是把第二个箭头的尾巴接到第一个的头上；数乘 $2v$ 就是把箭头拉长两倍，反向就是 $-v$。

**线性组合：允许走多远。** $c_1 v_1 + c_2 v_2$ 是「沿 $v_1$ 走 $c_1$ 步、沿 $v_2$ 走 $c_2$ 步」，系数任意可正可负。所有能走到的位置构成 $\\mathrm{span}(v_1,v_2)$：

- 一个非零向量的张成空间是一条**过原点的直线**；
- 两个不共线向量的张成空间是**整张平面**；
- 若 $v_3$ 已在前两者的平面上，加上它张成空间不变——它就是**冗余**的。

**基：坐标系的选择。** 平面上任何一对不共线的向量都能当坐标轴，同一个点在两组基下有不同的坐标。同一个数据集，用「原始特征」这组基看杂乱无章，换成「主成分」那组基看就层次分明——PCA 没有改变数据，只是换了一组更好用的基。

**矩阵：空间的变形记。** $2\\times 2$ 矩阵作用于平面，就是把两根坐标轴搬到新位置，其余点跟着刚性联动。如果变形后两根轴落在同一条直线上，整个平面被**压扁成一条线**——这就是秩亏。原本不同的无数个点被压到同一处，信息永久丢失，你再也无法从这个输出反推输入：**不可逆**。

**正交投影：最短的捷径。** 假设 $b$ 落在平面外，你想在平面上找一个点最接近它——答案是「沿垂直于平面的方向落下来」。这个落点就是投影 $Pb$，残差 $b - Pb$ 垂直于平面。机器学习里的线性回归做的正是这件事：目标向量 $y$ 通常不在特征空间里，我们只能取它在里面最近的点。**拟合不是找到真相，而是找到可达范围内的最优近似。**`,
      markdownEn: `Picture a vector as an **arrow leaving the origin**, and a matrix as **stretching, rotating, and squashing the whole space**. These two pictures run through all of linear algebra; hold onto them and formulas stop needing memorization.

**Vectors: arrows, and also coordinates.** A 2-D vector $v=(3,2)$ is both a point in the plane and the displacement "right 3, up 2". Addition attaches the second arrow's tail to the first arrow's head; scalar multiplication $2v$ doubles the arrow's length, and $-v$ flips it around.

**Linear combinations: how far are you allowed to walk.** $c_1 v_1 + c_2 v_2$ means "walk $c_1$ steps along $v_1$ and $c_2$ steps along $v_2$", coefficients free in sign. Everything reachable forms $\\mathrm{span}(v_1,v_2)$:

- a nonzero vector spans a **line through the origin**;
- two non-collinear vectors span the **whole plane**;
- if $v_3$ already lies in that plane, adding it changes nothing — it is **redundant**.

**Basis: a choice of coordinates.** Any pair of non-collinear vectors can serve as the axes; the same point gets different coordinates in different bases. Seen through the "raw features" basis a dataset looks messy; through the "principal components" basis it looks neatly layered. PCA did not change the data — it just picked a handier basis.

**Matrices: the space gets deformed.** A $2\\times 2$ matrix acts on the plane by relocating the two axes; every other point follows along rigidly. If the axes land on one line after the deformation, the plane has been **squashed into a line** — that is rank deficiency. Infinitely many distinct points collapse onto one, information is lost forever, and you can no longer recover the input from the output: **not invertible**.

**Orthogonal projection: the shortest shortcut.** Suppose $b$ sits off the plane and you want the closest point that lies in it — the answer is to "drop straight down, perpendicular to the plane". That landing point is the projection $Pb$, and the residual $b - Pb$ is perpendicular to the plane. This is exactly what linear regression does: the target vector $y$ usually is not in the feature space, so we take the nearest point inside it. **Fitting is not finding the truth; it is finding the best approximation within reach.**`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**向量（Vector）**：$\\mathbb{R}^d$ 中的有序数组，既是一个点也是从原点出发的有向箭头。机器学习中一条样本就是一个向量 $x=(x_1,\\dots,x_d)$，数据集就是矩阵的每一行。",
        "**向量空间（Vector Space）**：对加法与数乘都封闭的向量集合；所有 $d$ 维实向量构成 $\\mathbb{R}^d$，矩阵的列空间 $\\mathcal{C}(A)$ 是它的一个子空间，代表模型「够得着」的输出范围。",
        "**线性组合与张成（Span）**：$\\sum_{i=1}^{k} c_i v_i$ 的所有取值构成 $\\mathrm{span}(v_1,\\dots,v_k)$；它是最小的包含这些向量的子空间。特征工程本质上是在扩大可张成的范围。",
        "**线性无关（Linear Independence）**：若 $\\sum_i c_i v_i = 0$ 只有零解 $c_1=\\dots=c_k=0$，则称 $\\{v_i\\}$ 线性无关。相关即冗余：某个特征能被其余特征线性表示，权重在优化中就不可辨识。",
        "**基与维数（Basis & Dimension）**：空间的一组基是「线性无关 + 能张成整个空间」的向量组，其元素个数即维数。基选定后每个向量都有唯一坐标；换基不改变空间本身，只改变描述方式。",
        "**秩（Rank）**：$\\mathrm{rank}(A)$ 等于列向量组的极大无关组大小，也等于行空间维数，还等于非零奇异值的个数。秩亏意味着 $A^TA$ 不可逆、存在共线性、变换把空间压扁。",
        "**零空间（Null Space）**：$\\mathcal{N}(A)=\\{x: Ax=0\\}$ 是一个子空间。它只含零向量当且仅当列向量线性无关；含有非零向量时，$Ax=b$ 若有解就有无穷多解，相差一个零空间中的向量。",
        "**正交投影（Orthogonal Projection）**：把 $b$ 映到子空间 $\\mathcal{C}(A)$ 中最近点的映射 $P = A(A^TA)^{-1}A^T$，满足 $P^2=P$ 与 $P^T=P$，残差 $b-Pb$ 与子空间中一切向量垂直。",
      ],
      itemsEn: [
        "**Vector**: an ordered array in $\\mathbb{R}^d$, both a point and an arrow from the origin. In machine learning one sample is one vector $x=(x_1,\\dots,x_d)$ and a dataset is the rows of a matrix.",
        "**Vector space**: a set of vectors closed under addition and scalar multiplication; all real $d$-dimensional vectors form $\\mathbb{R}^d$. A matrix's column space $\\mathcal{C}(A)$ is a subspace, marking the outputs the model can reach.",
        "**Linear combination & span**: all values of $\\sum_{i=1}^{k} c_i v_i$ form $\\mathrm{span}(v_1,\\dots,v_k)$, the smallest subspace containing those vectors. Feature engineering is essentially widening what can be spanned.",
        "**Linear independence**: $\\{v_i\\}$ is linearly independent if $\\sum_i c_i v_i = 0$ has only the trivial solution $c_1=\\dots=c_k=0$. Dependence means redundancy: a feature expressible as a combination of the others leaves its weight unidentifiable.",
        "**Basis & dimension**: a basis is a set that is both linearly independent and spanning; its size is the dimension. Once a basis is fixed every vector has unique coordinates; changing basis changes the description, not the space.",
        "**Rank**: $\\mathrm{rank}(A)$ is the size of a maximal independent set of columns, equals the row-space dimension, and equals the number of nonzero singular values. Rank deficiency means $A^TA$ is singular, collinearity exists, and the transform squashes the space.",
        "**Null space**: $\\mathcal{N}(A)=\\{x: Ax=0\\}$ is a subspace. It contains only the zero vector exactly when the columns are independent; otherwise $Ax=b$ has infinitely many solutions whenever it has one, differing by a null-space vector.",
        "**Orthogonal projection**: the map sending $b$ to its nearest point in $\\mathcal{C}(A)$, $P = A(A^TA)^{-1}A^T$, satisfying $P^2=P$ and $P^T=P$; the residual $b-Pb$ is perpendicular to everything in the subspace.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 线性组合与张成空间

给定向量 $v_1,\\dots,v_k \\in \\mathbb{R}^n$，**线性组合**指任意 $\\sum_{i=1}^{k} c_i v_i$（系数 $c_i \\in \\mathbb{R}$ 任意），所有线性组合的集合是**张成空间**

$$\\mathrm{span}(v_1,\\dots,v_k) = \\Big\\{ \\textstyle\\sum_{i=1}^{k} c_i v_i \\;:\\; c_i \\in \\mathbb{R} \\Big\\}$$

它是包含这些向量的最小子空间。把系数排成向量 $c=(c_1,\\dots,c_k)$，令 $A=[v_1\\ \\cdots\\ v_k]$，就有

$$\\mathrm{span}(v_1,\\dots,v_k) = \\{Ac : c \\in \\mathbb{R}^k\\} = \\mathcal{C}(A)$$

即**矩阵的列空间就是其列向量的张成空间**。方程组 $Ax=b$ 有解 $\\iff$ $b$ 落在列空间里。

若存在不全为零的 $c$ 使 $\\sum_i c_i v_i = 0$，则称向量组**线性无关**不成立；此时某个 $v_j$ 可被其余向量表示，删去它张成空间不变。极大无关组的元素个数就是秩 $\\mathrm{rank}(A)$，它同时等于行空间的维数与非零奇异值的个数，并满足秩-零化度定理

$$\\mathrm{rank}(A) + \\dim \\mathcal{N}(A) = k$$

左边的「信息保留量」加上右边的「被压扁掉的信息」恒等于未知数个数——这是理解参数可辨识性的核心恒等式。

### 2. 内积、正交与投影矩阵

内积 $\\langle a, b\\rangle = a^Tb = \\sum_i a_i b_i = \\|a\\|\\,\\|b\\|\\cos\\theta$ 度量两个向量的**同向程度**：$\\langle a,b\\rangle = 0$ 即正交。

**一维投影**：要把 $b$ 投到直线 $a$ 的方向上，设落点为 $\\hat{b}=xa$。要求残差与 $a$ 垂直：

$$a^T(b - xa) = 0 \\;\\Rightarrow\\; x = \\frac{a^Tb}{a^Ta} \\;\\Rightarrow\\; \\hat{b} = \\frac{aa^T}{a^Ta}\\, b$$

**子空间投影**：把 $b$ 投到 $A$ 的列空间（设 $A$ 列满秩），最小化残差长度等价于要求残差与所有列垂直，即 $A^T(b - Ax)=0$：

$$\\hat{x} = (A^TA)^{-1}A^Tb, \\qquad P = A(A^TA)^{-1}A^T, \\qquad \\hat{b} = Pb$$

$P$ 有两个可验证的性质：$P^T = P$（对称）与 $P^2 = P$（幂等——已经投过的向量再投一次不变）。当 $A$ 的列已是标准正交基 $Q$ 时公式简化为 $P = QQ^T$，$\\hat{x}=Q^Tb$，这正是傅里叶分析与小波变换中「求系数」的形式。

### 3. 最小二乘：把 $b$ 投到列空间

超定方程组 $Ax \\approx b$（$n$ 条样本、$k$ 个特征，$n>k$）通常无解——目标向量 $b$ 不在特征张成的列空间里。最小二乘把「解方程」改成「最小化残差平方和」：

$$L(x) = \\|Ax - b\\|^2 = (Ax-b)^T(Ax-b)$$

展开并对 $x$ 求梯度（利用 $\\nabla_x \\|Ax-b\\|^2 = 2A^T(Ax-b)$）并置零，得到**正规方程**

$$A^TA\\,\\hat{x} = A^Tb$$

三种等价的看法：① 代数上这是使损失梯度为零的解；② 几何上这是把 $b$ 正交投影到 $\\mathcal{C}(A)$，最优性条件 $A^T r = 0$ 说的是**残差与每一列特征都正交**——若残差还和某个特征相关，就说明还有信息没被吃掉，还可以继续拟合；③ 概率上，若噪声为独立同分布高斯，这就是极大似然估计。

当 $A$ 的列近似共线时 $A^TA$ 接近奇异，条件数 $\\kappa(A^TA)=\\kappa(A)^2$ 被平方放大，$\\hat{x}$ 的方差急剧膨胀。两条出路：**加正则项** $\\hat{x}=(A^TA+\\lambda I)^{-1}A^Tb$（岭回归），或改用 **QR / SVD 分解**避免显式求逆。

### 4. Gram-Schmidt：把斜坐标掰正

给定线性无关的 $v_1,\\dots,v_k$，想造一组标准正交基 $q_1,\\dots,q_k$ 使张成空间不变。做法是**逐个减去已有的分量**：

$$u_j = v_j - \\sum_{i=1}^{j-1} \\langle q_i, v_j\\rangle q_i, \\qquad q_j = \\frac{u_j}{\\|u_j\\|}$$

几何含义：$v_j$ 落在已有基张成空间里的那部分被投影减掉，只剩下垂直的新方向；再归一化。写成矩阵形式即 **QR 分解** $A = QR$，$Q$ 列标准正交、$R$ 上三角（元素 $r_{ij}=\\langle q_i,v_j\\rangle$ 记录「第 $j$ 列里有多少第 $i$ 个方向」）。

Gram-Schmidt 同时给出了秩的**操作性定义**：若某步 $\\|u_j\\|$ 数值上接近零，说明 $v_j$ 几乎已被前面的向量张成，应当丢弃。这也是 QR 列主元分解做稀疏解、以及 PCA 用正交方向重述数据的共同思想。`,
      markdownEn: `### 1. Linear combinations and span

Given vectors $v_1,\\dots,v_k \\in \\mathbb{R}^n$, a **linear combination** is any $\\sum_{i=1}^{k} c_i v_i$ (coefficients $c_i \\in \\mathbb{R}$ free), and the set of all of them is the **span**

$$\\mathrm{span}(v_1,\\dots,v_k) = \\Big\\{ \\textstyle\\sum_{i=1}^{k} c_i v_i \\;:\\; c_i \\in \\mathbb{R} \\Big\\}$$

the smallest subspace containing those vectors. Stacking the coefficients into $c=(c_1,\\dots,c_k)$ and setting $A=[v_1\\ \\cdots\\ v_k]$ gives

$$\\mathrm{span}(v_1,\\dots,v_k) = \\{Ac : c \\in \\mathbb{R}^k\\} = \\mathcal{C}(A)$$

that is, **the column space of a matrix is the span of its columns**, and $Ax=b$ is solvable $\\iff$ $b$ lies in that column space.

If some $c$ not all zero satisfies $\\sum_i c_i v_i = 0$, the set is **not** linearly independent; then some $v_j$ is expressible by the rest and removing it leaves the span unchanged. The size of a maximal independent subset is the rank $\\mathrm{rank}(A)$, which also equals the row-space dimension and the number of nonzero singular values, and obeys the rank–nullity theorem

$$\\mathrm{rank}(A) + \\dim \\mathcal{N}(A) = k$$

"information preserved" plus "information squashed away" always equals the number of unknowns — the key identity for parameter identifiability.

### 2. Inner product, orthogonality, and the projection matrix

The inner product $\\langle a, b\\rangle = a^Tb = \\sum_i a_i b_i = \\|a\\|\\,\\|b\\|\\cos\\theta$ measures **how aligned** two vectors are; $\\langle a,b\\rangle = 0$ means orthogonal.

**Projection onto a line**: to project $b$ onto the direction of $a$, write the landing point as $\\hat{b}=xa$ and demand a residual perpendicular to $a$:

$$a^T(b - xa) = 0 \\;\\Rightarrow\\; x = \\frac{a^Tb}{a^Ta} \\;\\Rightarrow\\; \\hat{b} = \\frac{aa^T}{a^Ta}\\, b$$

**Projection onto a subspace**: projecting $b$ onto the column space of $A$ (assume full column rank) means requiring the residual to be perpendicular to every column, $A^T(b - Ax)=0$:

$$\\hat{x} = (A^TA)^{-1}A^Tb, \\qquad P = A(A^TA)^{-1}A^T, \\qquad \\hat{b} = Pb$$

$P$ has two checkable properties: $P^T = P$ (symmetric) and $P^2 = P$ (idempotent — projecting an already-projected vector changes nothing). When the columns are already orthonormal, call them $Q$, the formula collapses to $P = QQ^T$ and $\\hat{x}=Q^Tb$ — precisely the form of "computing coefficients" in Fourier and wavelet analysis.

### 3. Least squares: project $b$ onto the column space

An overdetermined system $Ax \\approx b$ ($n$ samples, $k$ features, $n>k$) usually has no solution — the target $b$ is not in the space spanned by the features. Least squares replaces "solve" with "minimize the squared residual":

$$L(x) = \\|Ax - b\\|^2 = (Ax-b)^T(Ax-b)$$

Expanding, taking the gradient (using $\\nabla_x \\|Ax-b\\|^2 = 2A^T(Ax-b)$) and setting it to zero yields the **normal equations**

$$A^TA\\,\\hat{x} = A^Tb$$

Three readings of the same fact: ① algebraically, it is where the loss gradient vanishes; ② geometrically, it is the orthogonal projection of $b$ onto $\\mathcal{C}(A)$, and the optimality condition $A^T r = 0$ says **the residual is orthogonal to every feature column** — if a residual still correlates with some feature, information is left on the table and the fit can improve; ③ probabilistically, under i.i.d. Gaussian noise it is the maximum-likelihood estimate.

When the columns of $A$ are nearly collinear, $A^TA$ is near-singular and the condition number $\\kappa(A^TA)=\\kappa(A)^2$ is squared, so the variance of $\\hat{x}$ explodes. Two exits: **add a regularizer** $\\hat{x}=(A^TA+\\lambda I)^{-1}A^Tb$ (ridge regression), or use **QR / SVD** to avoid forming the inverse.

### 4. Gram-Schmidt: straightening skewed coordinates

Given independent $v_1,\\dots,v_k$, build an orthonormal basis $q_1,\\dots,q_k$ spanning the same space by **subtracting the already-covered components** one vector at a time:

$$u_j = v_j - \\sum_{i=1}^{j-1} \\langle q_i, v_j\\rangle q_i, \\qquad q_j = \\frac{u_j}{\\|u_j\\|}$$

Geometrically: the part of $v_j$ lying in the span of the earlier basis vectors is projected away, leaving only the genuinely new direction, which is then normalized. In matrix form this is the **QR factorization** $A = QR$, with $Q$ orthonormal and $R$ upper-triangular (entries $r_{ij}=\\langle q_i,v_j\\rangle$ record "how much of direction $i$ sits inside column $j$").

Gram-Schmidt also supplies an **operational definition of rank**: if $\\|u_j\\|$ comes out numerically near zero, $v_j$ is already spanned by its predecessors and should be dropped. That is the same idea behind column-pivoted QR for sparse solutions and PCA re-expressing data along orthogonal directions.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `画面是一个手绘的三维坐标系，地面代表矩阵 $A$ 的**列空间**——一个过原点的平面，用淡蓝色网格画出。

- 空间里飘着一个红点 $b$，它不在平面上，代表目标向量落在模型可达范围之外；
- 从 $b$ 向平面引一条**垂直的虚线**，垂足就是投影 $\\hat{b}=Ab$，虚线段被标注为残差 $r=b-\\hat{b}$；虚线与平面交角处画一个直角符号，提醒「垂直即最短」；
- 平面上画着两条实线箭头 $a_1, a_2$（$A$ 的两列），从原点到垂足的向量被拆成沿这两条箭头的两步平行四边形，说明 $\\hat{b}$ 确实是列的线性组合；
- 右侧单独一格演示 Gram-Schmidt：第二根箭头先沿第一根方向画出一段投影分量，用一个剪刀图标把这段「剪掉」，剩下的部分旋正为 $q_2$，两根箭头最终互相垂直并都带单位长度刻度；
- 底部一条对比小图：当两根列箭头靠得很近（接近平行，标注「共线」）时，地面塌缩成一条线，红点 $b$ 的投影位置沿着这条线剧烈滑动，旁边标出条件数飙红的读数——这就是共线性导致参数不稳的视觉版本。`,
      markdownEn: `The picture is a hand-drawn 3-D coordinate frame whose floor represents the **column space** of $A$ — a plane through the origin drawn as a pale blue mesh.

- A red point $b$ floats in the air, off the plane, standing for a target vector outside the model's reach;
- A **dashed line** drops from $b$ to the plane, **perpendicular** to it; the foot of that drop is the projection $\\hat{b}=Ab$ and the dashed segment is labeled the residual $r=b-\\hat{b}$; a right-angle mark at the intersection reminds you that "perpendicular means shortest";
- Two solid arrows $a_1, a_2$ (the two columns of $A$) lie in the plane, and the vector from the origin to the foot is decomposed into a two-step parallelogram along them, showing $\\hat{b}$ really is a combination of the columns;
- A separate side panel walks through Gram-Schmidt: along the second arrow its projection onto the first is drawn, a scissors icon "snips" that segment off, and what remains is straightened into $q_2$ — the two arrows end up mutually perpendicular with unit-length tick marks;
- A small comparison strip at the bottom: when the two column arrows are pushed nearly parallel (labeled collinear), the floor collapses into a line, the projection of $b$ slides violently along it, and a red-hot condition-number readout appears next to it — the visual form of collinearity destabilizing parameters.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

rng = np.random.default_rng(0)
# 5 条样本、3 个特征：b 大概率不在 A 的列空间里，Ax=b 无精确解
A = rng.normal(size=(5, 3))
b = rng.normal(size=5)

# 正规方程 x = (A^T A)^-1 A^T b，教学写法，显式构造投影
ATA_inv_AT = np.linalg.inv(A.T @ A) @ A.T
x_hat = ATA_inv_AT @ b

p = A @ x_hat          # b 在列空间上的投影 p = Pb
r = b - p              # 残差 r = (I - P) b

# 1) 最优性条件：残差与每一列特征正交，A^T r ≈ 0
print("A^T r      =", np.round(A.T @ r, 10))
# 2) 残差平方和确实小于任意其他 x 的选择
others = [np.sum((A @ (x_hat + v) - b) ** 2)
          for v in [rng.normal(scale=0.3, size=3) for _ in range(3)]]
print("best loss  =", round(float(r @ r), 6), "others =", np.round(others, 6))

# 3) 投影矩阵的两大性质：对称 P^T = P、幂等 P^2 = P
P = A @ ATA_inv_AT
print("||P - P.T|| =", float(np.round(np.linalg.norm(P - P.T), 10)))
print("||P@P - P|| =", float(np.round(np.linalg.norm(P @ P - P), 10)))

# 4) 秩亏：第二列几乎平行于第一列，条件数被平方放大
A_bad = np.column_stack([A[:, 0], 2 * A[:, 0] + 1e-9, A[:, 1]])
print("rank(A)     =", np.linalg.matrix_rank(A_bad))
print("cond(A^T A) =", f"{np.linalg.cond(A_bad.T @ A_bad):.3e}")
\`\`\`

> 生产环境不要显式求逆：\`np.linalg.lstsq(A, b, rcond=None)\` 或 \`scipy.linalg.solve(A.T @ A, A.T @ b, assume_a="pos")\` 走 QR / LAPACK，数值稳定得多；带正则项时直接 \`sklearn.linear_model.Ridge(alpha=lam)\`。显式算 $A^TA$ 会把条件数平方，共线特征下误差成倍放大。`,
      markdownEn: `\`\`\`python
import numpy as np

rng = np.random.default_rng(0)
# 5 samples, 3 features: b almost surely is not in A's column space, so Ax=b has no exact solution
A = rng.normal(size=(5, 3))
b = rng.normal(size=5)

# normal equations x = (A^T A)^-1 A^T b — the teaching form, building the projection explicitly
ATA_inv_AT = np.linalg.inv(A.T @ A) @ A.T
x_hat = ATA_inv_AT @ b

p = A @ x_hat          # projection of b onto the column space, p = Pb
r = b - p              # residual r = (I - P) b

# 1) optimality condition: the residual is orthogonal to every feature column, A^T r ≈ 0
print("A^T r      =", np.round(A.T @ r, 10))
# 2) the residual sum of squares really beats arbitrary other choices of x
others = [np.sum((A @ (x_hat + v) - b) ** 2)
          for v in [rng.normal(scale=0.3, size=3) for _ in range(3)]]
print("best loss  =", round(float(r @ r), 6), "others =", np.round(others, 6))

# 3) the two signature properties of a projection matrix: symmetric P^T = P, idempotent P^2 = P
P = A @ ATA_inv_AT
print("||P - P.T|| =", float(np.round(np.linalg.norm(P - P.T), 10)))
print("||P@P - P|| =", float(np.round(np.linalg.norm(P @ P - P), 10)))

# 4) rank deficiency: the second column is almost parallel to the first, condition number squared
A_bad = np.column_stack([A[:, 0], 2 * A[:, 0] + 1e-9, A[:, 1]])
print("rank(A)     =", np.linalg.matrix_rank(A_bad))
print("cond(A^T A) =", f"{np.linalg.cond(A_bad.T @ A_bad):.3e}")
\`\`\`

> In production never form the inverse explicitly: \`np.linalg.lstsq(A, b, rcond=None)\` or \`scipy.linalg.solve(A.T @ A, A.T @ b, assume_a="pos")\` route through QR / LAPACK and are far more stable; with a regularizer just use \`sklearn.linear_model.Ridge(alpha=lam)\`. Forming $A^TA$ squares the condition number, so errors multiply under collinear features.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **线性回归与岭回归**：$\\hat\\theta=(X^TX)^{-1}X^Ty$ 是投影，$+\\lambda I$ 是当 $X^TX$ 接近奇异时给分母加的「保底刚度」，等价于允许残差不再严格正交以换取解的稳定。
- **主成分分析 PCA**：对中心化数据做 SVD，取前 $k$ 个右奇异向量作为新基，把数据投到该子空间；保留的方差比例是 $\\sum_{i\\le k}\\sigma_i^2 / \\sum_i \\sigma_i^2$。这就是「换一组更好的基 + 正交投影」的直接应用。
- **推荐系统与低秩补全**：用户—物品评分矩阵近似为低秩 $UV^T$，用观测到的元素补齐未知项，本质是找一个秩受限的子空间来张成所有评分向量（矩阵分解、SVD++、以及部分张量分解方法）。
- **特征诊断**：训练前查 \`np.linalg.matrix_rank(X)\`、条件数与共线性（VIF）。秩低于预期说明有重复列、独热编码未丢弃基准类，或衍生特征是其他特征的线性组合。
- **嵌入与相似度检索**：向量数据库里的余弦相似度就是归一化后的内积；RAG 的召回质量取决于嵌入空间中语义相近的向量是否真的夹角更小。
- **注意事项**：真实数据里列满秩几乎从不成立，用 SVD / QR 而非显式求逆；先做标准化，否则量纲大的特征在最小二乘中权重被高估；$\\mathcal{N}(A)$ 非平凡时参数不可辨识，报告系数前务必确认。`,
      markdownEn: `- **Linear and ridge regression**: $\\hat\\theta=(X^TX)^{-1}X^Ty$ is a projection; the $+\\lambda I$ is "baseline stiffness" added to the denominator when $X^TX$ is near-singular, equivalent to accepting a residual that is no longer strictly orthogonal in exchange for a stable solution.
- **Principal component analysis**: SVD the centered data, keep the top $k$ right singular vectors as a new basis, and project onto that subspace; the variance retained is $\\sum_{i\\le k}\\sigma_i^2 / \\sum_i \\sigma_i^2$. A direct application of "pick a better basis + project orthogonally".
- **Recommender systems and low-rank completion**: approximate the user–item rating matrix as low-rank $UV^T$ and fill unobserved entries from observed ones — really finding a rank-limited subspace that spans the rating vectors (matrix factorization, SVD++, tensor variants).
- **Feature diagnostics**: before training, check \`np.linalg.matrix_rank(X)\`, the condition number, and collinearity (VIF). A rank below expectation means duplicated columns, one-hot encodings without a dropped baseline, or derived features that are linear combinations of others.
- **Embeddings and similarity retrieval**: cosine similarity in a vector database is just the inner product of normalized vectors; RAG retrieval quality hinges on whether semantically similar embeddings actually sit at small angles.
- **Caveats**: full column rank essentially never holds on real data — use SVD / QR rather than an explicit inverse; standardize first, otherwise large-scale features dominate the least-squares fit; and when $\\mathcal{N}(A)$ is nontrivial the parameters are unidentifiable, so verify before reporting coefficients.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "la-q1",
          question: "设 P = A(AᵀA)⁻¹Aᵀ 是把向量正交投影到 A 列空间（A 列满秩）的矩阵，下列哪一项必然成立？",
          options: [
            "P 是对称矩阵且满足 P² = P",
            "P 是正交矩阵，满足 PᵀP = I",
            "P 的行列式一定等于 1",
            "P 把列空间中的向量全部映为零向量",
          ],
          correctIndex: 0,
          explanation:
            "投影具有幂等性：已经在子空间里的向量再投一次仍是自己，故 P² = P；又因残差与子空间垂直，可推出 Pᵀ = P。它在正交补方向上把向量压扁为零，所以只要投影不是恒等映射，行列式就为 0。",
        },
        {
          id: "la-q2",
          question: "为什么设计矩阵 X 中出现完全共线的特征时，最小二乘解不再唯一？",
          options: [
            "因为样本量太少，无法估计参数",
            "因为损失函数不是凸函数",
            "因为存在非零向量 v 使 Xv = 0，最优解加上任意个 v 都不改变残差",
            "因为残差平方和没有下界",
          ],
          correctIndex: 2,
          explanation:
            "共线意味着存在非零 v 属于 X 的零空间。若 x̂ 是最优解，则 x̂ + tv 给出完全相同的预测和残差，因此有无穷多个同样最优的解，XᵀX 也不可逆。岭回归通过加 λI 打破这种对称性，让解唯一。",
        },
        {
          id: "la-q3",
          question: "Gram-Schmidt 正交化在每一个新向量 v 上做的核心操作是什么？",
          options: [
            "减去 v 在已有各正交向量上的全部投影分量，只保留垂直方向",
            "只把 v 除以自身长度变成单位向量",
            "把 v 与已有向量逐一取平均后归一化",
            "把 v 旋转到最接近的坐标轴上",
          ],
          correctIndex: 0,
          explanation:
            "正交化的本质是逐次做正交投影并把投影分量减掉：u = v − Σⱼ ⟨qⱼ, v⟩qⱼ，之后除以 ‖u‖ 归一化只是收尾。整个过程张成空间不变，矩阵形式即 QR 分解；若 ‖u‖ 接近零则说明该列冗余，秩应减一。",
        },
      ],
      quizEn: [
        {
          id: "la-q1",
          question: "Let P = A(AᵀA)⁻¹Aᵀ be the matrix that orthogonally projects vectors onto the column space of A (A of full column rank). Which statement must hold?",
          options: [
            "P is symmetric and satisfies P² = P",
            "P is an orthogonal matrix, satisfying PᵀP = I",
            "The determinant of P is necessarily 1",
            "P maps every vector in the column space to the zero vector",
          ],
          correctIndex: 0,
          explanation:
            "Projection is idempotent: a vector already in the subspace is unchanged by projecting again, so P² = P; and because the residual is perpendicular to the subspace, one can show Pᵀ = P. The map flattens vectors to zero along the orthogonal complement, so its determinant is 0 unless the projection is the identity.",
        },
        {
          id: "la-q2",
          question: "Why does the least-squares solution stop being unique when X contains perfectly collinear features?",
          options: [
            "Because there are too few samples to estimate the parameters",
            "Because the loss function is not convex",
            "Because a nonzero v exists with Xv = 0, so adding any multiple of v to a solution leaves the residual unchanged",
            "Because the residual sum of squares has no lower bound",
          ],
          correctIndex: 2,
          explanation:
            "Collinearity means a nonzero v lies in the null space of X. If x̂ is optimal, then x̂ + tv produces exactly the same predictions and residual, giving infinitely many equally optimal solutions and a singular XᵀX. Ridge regression's λI breaks this symmetry and restores uniqueness.",
        },
        {
          id: "la-q3",
          question: "What is the core operation Gram-Schmidt performs on each new vector v?",
          options: [
            "Subtract all of v's projections onto the existing orthonormal vectors, keeping only the perpendicular part",
            "Simply divide v by its own length to make it a unit vector",
            "Average v with each existing vector and then normalize",
            "Rotate v onto the nearest coordinate axis",
          ],
          correctIndex: 0,
          explanation:
            "Orthogonalization is repeated orthogonal projection with the projected part removed: u = v − Σⱼ ⟨qⱼ, v⟩qⱼ; dividing by ‖u‖ afterward is just normalization. The span never changes, and the matrix form is the QR factorization. If ‖u‖ comes out near zero the column is redundant and the rank drops by one.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "向量是空间中的箭头，矩阵是空间的变形；$Ax$ 是「用 $A$ 的列做坐标轴，按 $x$ 的坐标走一遍」。",
        "$\\mathrm{span}$ 是可达范围的边界：列空间 $\\mathcal{C}(A)$ 决定模型能表达哪些输出，零空间 $\\mathcal{N}(A)$ 决定哪些参数方向不可辨识，两者维数互补（秩-零化度定理）。",
        "秩是有效信息量：$\\mathrm{rank}(A)$ 是极大无关组的大小，秩亏代表冗余、压扁与不可逆；PCA 与特征诊断都在估计这个量。",
        "最小二乘 = 正交投影：$\\hat b = Pb$，$P = A(A^TA)^{-1}A^T$ 对称且幂等，最优性条件是残差与每列特征正交 $A^Tr = 0$。",
        "Gram-Schmidt 通过逐个减去已有分量构造标准正交基（QR 分解），同时给出一套判断冗余的数值准则；近共线时用正则化或 SVD，避免显式求逆。",
      ],
      itemsEn: [
        "Vectors are arrows in space, matrices are deformations of space; $Ax$ means “use the columns of $A$ as axes and walk out the coordinates of $x”.",
        "Span is the boundary of reachability: the column space $\\mathcal{C}(A)$ decides which outputs the model can express, the null space $\\mathcal{N}(A)$ decides which parameter directions are unidentifiable, and their dimensions complement each other (rank–nullity).",
        "Rank is effective information: $\\mathrm{rank}(A)$ is the size of a maximal independent set; rank deficiency means redundancy, squashing, and non-invertibility. PCA and feature diagnostics are both estimates of this quantity.",
        "Least squares equals orthogonal projection: $\\hat b = Pb$ with $P = A(A^TA)^{-1}A^T$ symmetric and idempotent, and the optimality condition is that the residual is orthogonal to every feature column, $A^Tr = 0$.",
        "Gram-Schmidt builds an orthonormal basis by subtracting already-covered components (the QR factorization) and yields a numerical test for redundancy; under near-collinearity use regularization or SVD instead of an explicit inverse.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课程建立「向量—子空间—投影」的几何语言，是后续所有课程的公共底座：线性回归的最小二乘解就是正交投影的实现；矩阵运算与特征分解回答「这个变换的方向与倍率是什么」，是 PCA 与谱方法的入口；微积分课程则把「在可达范围内找最近的点」升级为「在参数空间里找最低的点」。建议接下来依次学习矩阵运算与特征分解、微积分与导数。",
      markdownEn:
        "This course installs the geometric vocabulary of vectors, subspaces, and projection — the shared foundation underneath everything else: the least-squares solution of linear regression is orthogonal projection in action; matrix operations and eigendecomposition answer “which directions does this transform preserve, and by what factor”, opening the door to PCA and spectral methods; the calculus course then upgrades “find the nearest point within reach” to “find the lowest point in parameter space”. Suggested next steps: Matrix Operations & Eigenstuff, then Calculus & Differentiation.",
      relatedNodes: [
        "math-vector-matrix",
        "math-matrix-multiplication",
        "math-eigen",
        "ml-linear-regression",
        "ml-pca",
      ],
      relatedCourses: ["linear-regression", "matrix-operations"],
    },
  ],
};
