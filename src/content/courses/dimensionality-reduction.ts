import type { Course } from "@/lib/types";

export const dimensionalityReductionCourse: Course = {
  slug: "dimensionality-reduction",
  moduleId: "classical",
  order: 207,
  title: "PCA, SVD & Clustering Methods",
  titleZh: "降维与聚类方法：PCA、SVD 与层次聚类",
  tagline: "把高维数据压进少数主方向，把样本聚成少数群",
  taglineEn: "Squeeze high-dimensional data into a few principal directions; group samples into a few clusters",
  description:
    "从高维数据的可视化、去噪与压缩需求出发，用方差最大化与协方差矩阵特征分解推导 PCA，说明它与 SVD 的等价关系与解释方差比的用法；并系统梳理 K-means 之外的聚类族——层次聚类、GMM 与 EM、DBSCAN——以及聚类评估与选方法的决策依据。",
  descriptionEn:
    "Starting from the need to visualize, denoise, and compress high-dimensional data, we derive PCA via variance maximization and eigendecomposition of the covariance matrix, spell out its equivalence to SVD and the use of explained variance ratios, and then survey the clustering family beyond K-means — hierarchical clustering, GMMs with EM, and DBSCAN — plus cluster validation and how to choose a method.",
  difficulty: "intermediate",
  estimatedMinutes: 45,
  nodeIds: ["ml-pca", "ml-clustering"],
  prerequisites: ["matrix-operations", "k-means"],
  widgets: ["pca-projector"],
  accent: "#0e8a7d",
  glyph: "⊕",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能从方差最大化出发，用拉格朗日乘子推导出 PCA 就是协方差矩阵 $\\Sigma$ 的特征分解，并说明「保留方差最大」与「重建误差最小」的等价性。",
        "能写出 SVD $X = U\\Sigma V^T$ 与 PCA 的对应关系：$V$ 的列是主方向，$\\sigma_i^2/(n-1)$ 是特征值。",
        "会用解释方差比选择降维维度，并知道核 PCA 等非线性扩展的一句话原理。",
        "掌握 K-means 之外的聚类族：层次聚类（单链接/全链接/Ward 与树状图）、GMM 与 EM 的软分配、DBSCAN 的密度聚类与噪声点。",
        "会用轮廓系数与 CH 指数评估聚类，并按数据形态选择合适的降维/聚类方法。",
      ],
      itemsEn: [
        "Derive PCA as the eigendecomposition of the covariance matrix $\\Sigma$ from variance maximization with Lagrange multipliers, and explain why \"maximize retained variance\" and \"minimize reconstruction error\" are equivalent.",
        "State the correspondence between the SVD $X = U\\Sigma V^T$ and PCA: the columns of $V$ are the principal directions and $\\sigma_i^2/(n-1)$ are the eigenvalues.",
        "Use explained variance ratios to choose the reduced dimensionality, and know kernel PCA and other nonlinear extensions in one sentence.",
        "Master the clustering family beyond K-means: hierarchical clustering (single/complete/Ward linkage and dendrograms), GMMs with EM for soft assignment, and DBSCAN's density clustering with noise points.",
        "Evaluate clusters with the silhouette score and the CH index, and pick the right reduction/clustering method for the data's shape.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要降维？",
      markdown: `现代数据动辄成千上万维：一张人脸图像是数万维向量，一条用户记录有上千个统计特征，一份基因表达谱横跨 2 万个基因。高维带来四个麻烦：

- **看不见**：人只能直观理解 2–3 维，高维数据的结构必须先投影到低维才能用肉眼检查；
- **噪声与冗余**：许多特征是线性相关的——同一座山既量了厘米又量了米——真正独立的信息维度远少于表面维度；
- **维度灾难**：维度越高样本越稀疏，欧氏距离趋于集中，K-means 这类基于距离的方法性能急剧退化，模型也需要多得多的样本才能泛化；
- **计算与存储**：把数据压进低维子空间能大幅节省成本，如图像缩略图、特征脸表示、向量检索的降维索引。

降维（dimensionality reduction）就是在尽量保留信息的前提下，把 $\\mathbb{R}^d$ 中的数据映射到 $\\mathbb{R}^k$（$k \\ll d$）。PCA 是这条路上数学最干净、应用最经典的方法。而聚类——把样本自动分成少数几群——几乎总是和降维搭档出现：「先降维、再聚类」是标准工作流。因此本课程把两者放在一起：上篇讲 PCA 与 SVD，下篇讲 K-means 之外的聚类族——层次聚类、GMM 与 EM、DBSCAN——最后给出聚类评估方法与选方法的决策依据。`,
      markdownEn: `Modern data routinely has thousands or millions of dimensions: a face image is a tens-of-thousands-dimensional vector, a user record carries a thousand statistical features, a gene-expression profile spans 20,000 genes. High dimensionality creates four problems:

- **Invisible**: humans only intuit 2–3 dimensions, so high-dimensional structure must be projected down before we can inspect it by eye;
- **Noise and redundancy**: many features are linearly correlated — the same mountain measured in both centimeters and meters — so the truly independent information spans far fewer dimensions than it appears;
- **Curse of dimensionality**: as dimensions grow, samples become sparse and Euclidean distances concentrate, so distance-based methods like K-means degrade sharply, and models need vastly more data to generalize;
- **Compute and storage**: squeezing data into a low-dimensional subspace saves a fortune — image thumbnails, eigenface representations, reduced-dimension indexes for vector search.

Dimensionality reduction maps data from $\\mathbb{R}^d$ to $\\mathbb{R}^k$ (with $k \\ll d$) while preserving as much information as possible. PCA is the cleanest and most classic road here. And clustering — automatically sorting samples into a few groups — almost always appears paired with reduction: "reduce first, then cluster" is the standard workflow. This course therefore covers both: PCA and SVD in the first half; the clustering family beyond K-means — hierarchical clustering, GMMs with EM, DBSCAN — plus cluster validation and a decision guide in the second.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `先想一个问题：桌上的茶杯在灯光下会在地面投下影子。影子就是一次「降维」——从三维压到二维；但灯的角度不同，影子包含的信息天差地别：从正上方打灯，影子只是圆圆的杯口，你几乎猜不出杯子多高；斜着打灯，影子保留完整轮廓，你能大致重建原物。

PCA 要找的就是那盏「最好的灯」：**在所有可能的投影方向中，选一个让影子（投影点）摊得最开的方向**。投影摊得越开，样本之间的差别越大、信息越多，这个方向称为第一主成分 PC1；再找一个与它垂直、且能保留剩余信息最多的方向，即 PC2，依次类推。

三个关键直觉：

- **方差 = 信息**：若所有点在某方向上挤成一团，这个方向几乎没有区分度，扔掉不心疼。「解释方差比」就是保留了多少信息的度量；
- **协方差矩阵是地图**：$\\Sigma$ 记录了每一对维度的相关性，它的特征向量恰好指出「互相去相关」的新坐标轴——也就是主方向；
- **方差最大化 ⟺ 重建误差最小化**：在正交投影下，投影保留的方差加上丢弃的重建误差恰好等于总方差，两者是同一枚硬币的两面。

至于聚类：降维回答「数据住在哪个低维子空间里」，聚类回答「数据分成哪几堆」。它们共享同一个几何直觉——在正确的坐标系里，群体会变得更清楚。K-means 已经学过，本课再补上它三位性格迥异的同伴：会画家族树的层次聚类、给出软归属概率的高斯混合模型、以及不需要提前数群的 DBSCAN。`,
      markdownEn: `Start with a question: a teacup on the table casts a shadow under a lamp. The shadow is a dimensionality reduction — three dimensions squashed into two — but how much information the shadow keeps depends entirely on the angle of the light: shine straight down and the shadow is just a round rim, telling you almost nothing about the cup's height; tilt the lamp and the shadow keeps the full silhouette, enough to roughly rebuild the cup.

PCA hunts for that "best lamp": **among all possible projection directions, pick the one that spreads the shadow (the projected points) out the most**. The more spread out the projection, the larger the differences between samples and the more information it carries — that direction is the first principal component, PC1; then find a direction perpendicular to it that preserves the most of what remains — PC2 — and so on.

Three key intuitions:

- **Variance = information**: if all points huddle together along some direction, that direction has almost no discriminating power and is safe to discard. The "explained variance ratio" measures exactly how much information is kept;
- **The covariance matrix is a map**: $\\Sigma$ records the correlation of every pair of dimensions, and its eigenvectors happen to point along a new set of axes that are mutually decorrelated — the principal directions;
- **Maximizing variance ⟺ minimizing reconstruction error**: under an orthogonal projection, retained variance plus discarded reconstruction error equals total variance — two sides of the same coin.

As for clustering: reduction asks "which low-dimensional subspace does the data live in", clustering asks "which piles does the data form". Both share one geometric intuition — in the right coordinate system, groups become clearer. You already know K-means; this course adds its three very different companions: hierarchical clustering with its family tree, Gaussian mixture models with soft probabilities, and DBSCAN, which finds groups without being told how many.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**协方差矩阵（Covariance Matrix）**：对中心化数据 $X$ 有 $\\Sigma = \\frac{1}{n-1}X^T X$，对角线是各维方差，非对角元是维度两两协方差，完整刻画数据的二阶统计结构。",
        "**主成分（Principal Component）**：满足 $\\Sigma v = \\lambda v$ 的单位特征向量；PC1 取最大特征值 $\\lambda_1$ 的方向，后续主成分与前面的正交并依次继承剩余最大方差。",
        "**解释方差比（Explained Variance Ratio）**：$\\lambda_i / \\sum_j \\lambda_j$，即第 $i$ 个主成分保留的总方差份额；累计到 90%–95% 所需的最小 $k$ 常被选作降维维度。",
        "**SVD 与 PCA**：对中心化数据做 $X = U\\Sigma V^T$，则 $V$ 的列就是主方向，$\\sigma_i^2/(n-1)$ 就是特征值；数值上比先组协方差再特征分解更稳定，sklearn 的 PCA 内部即用 SVD。",
        "**层次聚类（Hierarchical Clustering）**：自底向上逐步合并最近的两个簇，链接准则有单链接（易链式效应）、全链接（偏球形）与 Ward（合并使总组内平方和增量最小的两簇）；产物树状图（dendrogram）可在任意高度切出不同粒度的簇。",
        "**GMM 与 EM**：假设数据由 $K$ 个高斯混合生成，EM 算法交替计算责任数 $r_{ik}$（E 步）与加权更新参数（M 步），给出软分配；K-means 正是它「硬分配 + 各向同性等方差」的特例。",
        "**DBSCAN**：基于密度的聚类：以半径 $\\varepsilon$ 内邻居数是否达到 $\\mathit{minPts}$ 判定核心点，沿密度可达逐步扩张成簇，始终未被认领的点标为噪声；无需事先指定 $K$，能发现任意形状的簇。",
        "**轮廓系数（Silhouette Score）**：$s = (b - a) / \\max(a, b)$，$a$ 为样本到同簇其他点的平均距离，$b$ 为到最近邻簇的平均距离，越接近 1 聚类越好；它与 CH 指数一起用于比较算法与选择 $K$。",
      ],
      itemsEn: [
        "**Covariance matrix**: for centered data $X$, $\\Sigma = \\frac{1}{n-1}X^T X$; the diagonal holds per-dimension variances and off-diagonal entries the pairwise covariances, fully capturing the data's second-order statistics.",
        "**Principal component**: a unit eigenvector satisfying $\\Sigma v = \\lambda v$; PC1 is the direction of the largest eigenvalue $\\lambda_1$, and each later component is orthogonal to the previous ones while capturing the most remaining variance.",
        "**Explained variance ratio**: $\\lambda_i / \\sum_j \\lambda_j$, the share of total variance kept by the $i$-th component; the smallest $k$ reaching a 90%–95% cumulative share is a common choice of reduced dimensionality.",
        "**SVD and PCA**: for the SVD $X = U\\Sigma V^T$ of centered data, the columns of $V$ are exactly the principal directions and $\\sigma_i^2/(n-1)$ are the eigenvalues; numerically stabler than forming the covariance first, which is why sklearn's PCA uses SVD internally.",
        "**Hierarchical clustering**: repeatedly merge the two closest clusters bottom-up, with linkage criteria single (prone to chaining), complete (biased toward balls), and Ward (merge the pair minimizing the increase in total within-cluster sum of squares); the resulting dendrogram can be cut at any height for any granularity.",
        "**GMM and EM**: assume the data comes from a mixture of $K$ Gaussians; EM alternates between computing responsibilities $r_{ik}$ (E-step) and weighted parameter updates (M-step), yielding soft assignment; K-means is exactly its \"hard assignment + isotropic equal covariance\" special case.",
        "**DBSCAN**: density-based clustering: a point is a core point if its $\\varepsilon$-neighborhood holds at least $\\mathit{minPts}$ samples; clusters grow through density-reachable points and anything never claimed becomes noise; needs no preset $K$ and finds arbitrarily shaped clusters.",
        "**Silhouette score**: $s = (b - a) / \\max(a, b)$, where $a$ is a sample's mean distance to its own cluster and $b$ its mean distance to the nearest other cluster; closer to 1 is better, and together with the CH index it is used to compare algorithms and choose $K$.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. PCA = 单位球上的方差最大化

对中心化样本 $\\{x_i\\}$ 取单位方向 $v$ 投影，得标量 $t_i = v^T x_i$，其样本方差恰为

$$\\frac{1}{n-1}\\sum_{i=1}^n t_i^2 = v^T \\Sigma v .$$

要让投影「摊得最开」又要避免用拉长 $v$ 作弊，施加约束 $\\|v\\| = 1$，用拉格朗日乘子求解：

$$\\mathcal{L}(v, \\lambda) = v^T \\Sigma v - \\lambda\\,(v^T v - 1), \\qquad \\frac{\\partial \\mathcal{L}}{\\partial v} = 2\\Sigma v - 2\\lambda v = 0 ,$$

得到的正是特征方程 $\\Sigma v = \\lambda v$，且驻点处的目标值 $v^T \\Sigma v = \\lambda$。因此 PC1 就是最大特征值对应的特征向量，其投影方差等于 $\\lambda_1$；后续主成分在「与前面各方向正交」的约束下继续最大化方差，依次取第二、第三大的特征值。整个特征分解同时给出新坐标系：在新坐标下协方差矩阵变成对角阵，即各维互不相关。

保留前 $k$ 个主方向组成 $W$（$d \\times k$），投影为 $t = W^T x$，最优线性重建是 $\\hat{x} = W W^T x$，平均重建误差为

$$\\frac{1}{n}\\sum_i \\|x_i - W W^T x_i\\|^2 = \\sum_{j > k} \\lambda_j ,$$

恰好等于被丢掉的那些特征值之和——「保留方差最大」与「重建误差最小」由此严格等价。

### 2. SVD 一步给出主方向

对中心化矩阵 $X \\in \\mathbb{R}^{n \\times d}$ 做瘦 SVD：$X = U \\Sigma V^T$，奇异值 $\\sigma_1 \\ge \\sigma_2 \\ge \\cdots$。则

$$\\Sigma_{cov} = \\frac{1}{n-1} X^T X = V \\Big( \\frac{\\Sigma^2}{n-1} \\Big) V^T ,$$

这恰好是协方差矩阵的特征分解：$V$ 的列即主方向，$\\lambda_i = \\sigma_i^2 / (n-1)$ 即特征值，低维表示为 $Z = U_k \\Sigma_k = X V_k$。先组协方差再特征分解会把条件数平方，损失数值精度；SVD 直接在 $X$ 上操作，更稳，$d \\gg n$ 时也更省。同一套截断 SVD 还能直接作用于非中心化矩阵得到低秩近似 $X \\approx U_k \\Sigma_k V_k^T$，文本挖掘中的 LSA 正是这样用的。

### 3. GMM 的 EM 两步

GMM 假设 $p(x) = \\sum_{k=1}^K \\pi_k \\, \\mathcal{N}(x \\mid \\mu_k, \\Sigma_k)$。混合模型的直接极大似然没有闭式解（$\\log$ 里有求和），EM 把它拆成两个可解的子步。E 步计算样本 $i$ 属于成分 $k$ 的后验「责任数」：

$$r_{ik} = \\frac{\\pi_k \\, \\mathcal{N}(x_i \\mid \\mu_k, \\Sigma_k)}{\\sum_{j=1}^K \\pi_j \\, \\mathcal{N}(x_i \\mid \\mu_j, \\Sigma_j)} .$$

M 步用软计数 $N_k = \\sum_i r_{ik}$ 加权更新全部参数：

$$\\mu_k = \\frac{\\sum_i r_{ik} x_i}{N_k}, \\qquad \\Sigma_k = \\frac{\\sum_i r_{ik} (x_i - \\mu_k)(x_i - \\mu_k)^T}{N_k}, \\qquad \\pi_k = \\frac{N_k}{n} .$$

若强制 $r_{ik} \\in \\{0, 1\\}$ 并令 $\\Sigma_k = \\sigma^2 I$，就退回 K-means。EM 每轮单调提升对数似然，但和 Lloyd 一样只保证局部最优。

### 4. DBSCAN 核心点与轮廓系数

DBSCAN 称点 $o$ 为**核心点**，当且仅当其 $\\varepsilon$-邻域 $\\{x : \\|x - o\\| \\le \\varepsilon\\}$ 内至少含 $\\mathit{minPts}$ 个样本；从核心点出发，被直接密度可达的点入簇，新晋核心点继续扩张；始终不属于任何簇的点标为**噪声**。簇数由密度结构自动发现，非凸形状（月牙、同心圆）不成问题。

聚类分群好坏的量化评估常用轮廓系数：对样本 $i$，记 $a$ 为它到同簇其余点的平均距离、$b$ 为它到最近异簇全体点的平均距离，

$$s(i) = \\frac{b - a}{\\max(a, b)} \\in [-1, 1] ,$$

全数据集取平均即为该次聚类的轮廓分数：接近 1 表示簇内紧凑、簇间分离；接近 0 表示簇边界黏连；为负多半是分配错了。另一种快速指标是 CH（Calinski–Harabasz）指数 $\\frac{\\mathrm{tr}(B_k)/(k-1)}{\\mathrm{tr}(W_k)/(n-k)}$，即「簇间方差除以簇内方差」的方差分析式比值，越大越好。`,
      markdownEn: `### 1. PCA = variance maximization on the unit sphere

Project centered samples $\\{x_i\\}$ onto a unit direction $v$, giving scalars $t_i = v^T x_i$ whose sample variance is exactly

$$\\frac{1}{n-1}\\sum_{i=1}^n t_i^2 = v^T \\Sigma v .$$

To make the projection "spread widest" without cheating by inflating $v$, impose $\\|v\\| = 1$ and solve with a Lagrange multiplier:

$$\\mathcal{L}(v, \\lambda) = v^T \\Sigma v - \\lambda\\,(v^T v - 1), \\qquad \\frac{\\partial \\mathcal{L}}{\\partial v} = 2\\Sigma v - 2\\lambda v = 0 ,$$

which is precisely the eigen-equation $\\Sigma v = \\lambda v$, and at a stationary point the objective value is $v^T \\Sigma v = \\lambda$. Hence PC1 is the eigenvector of the largest eigenvalue, with projection variance $\\lambda_1$; later components keep maximizing variance subject to orthogonality to the earlier ones, picking up the second- and third-largest eigenvalues in turn. The full eigendecomposition also hands us a new coordinate system in which the covariance matrix becomes diagonal — the new dimensions are mutually uncorrelated.

Keep the top $k$ directions as $W$ (a $d \\times k$ matrix), project as $t = W^T x$; the optimal linear reconstruction is $\\hat{x} = W W^T x$ and the mean reconstruction error is

$$\\frac{1}{n}\\sum_i \\|x_i - W W^T x_i\\|^2 = \\sum_{j > k} \\lambda_j ,$$

exactly the sum of the discarded eigenvalues — the strict equivalence of "maximize retained variance" and "minimize reconstruction error".

### 2. SVD hands you the principal directions in one shot

Take the thin SVD of the centered matrix $X \\in \\mathbb{R}^{n \\times d}$: $X = U \\Sigma V^T$ with singular values $\\sigma_1 \\ge \\sigma_2 \\ge \\cdots$. Then

$$\\Sigma_{cov} = \\frac{1}{n-1} X^T X = V \\Big( \\frac{\\Sigma^2}{n-1} \\Big) V^T ,$$

which is exactly the eigendecomposition of the covariance matrix: the columns of $V$ are the principal directions and $\\lambda_i = \\sigma_i^2 / (n-1)$ are the eigenvalues; the low-dimensional representation is $Z = U_k \\Sigma_k = X V_k$. Forming the covariance first squares the condition number and costs numerical precision; SVD works directly on $X$, stabler and cheaper when $d \\gg n$. The same truncated SVD yields low-rank approximations $X \\approx U_k \\Sigma_k V_k^T$ even without centering — precisely how LSA works in text mining.

### 3. The two steps of EM for a GMM

The GMM posits $p(x) = \\sum_{k=1}^K \\pi_k \\, \\mathcal{N}(x \\mid \\mu_k, \\Sigma_k)$. Direct maximum likelihood for mixtures has no closed form (a sum hides inside the $\\log$), so EM splits it into two solvable substeps. In the E-step, compute each sample's posterior "responsibility" of component $k$:

$$r_{ik} = \\frac{\\pi_k \\, \\mathcal{N}(x_i \\mid \\mu_k, \\Sigma_k)}{\\sum_{j=1}^K \\pi_j \\, \\mathcal{N}(x_i \\mid \\mu_j, \\Sigma_j)} .$$

In the M-step, update every parameter with soft counts $N_k = \\sum_i r_{ik}$:

$$\\mu_k = \\frac{\\sum_i r_{ik} x_i}{N_k}, \\qquad \\Sigma_k = \\frac{\\sum_i r_{ik} (x_i - \\mu_k)(x_i - \\mu_k)^T}{N_k}, \\qquad \\pi_k = \\frac{N_k}{n} .$$

Force $r_{ik} \\in \\{0, 1\\}$ and set $\\Sigma_k = \\sigma^2 I$ and you recover K-means. Each EM round monotonically increases the log-likelihood, but like Lloyd's algorithm it only guarantees a local optimum.

### 4. DBSCAN core points and the silhouette score

DBSCAN calls a point $o$ a **core point** iff its $\\varepsilon$-neighborhood $\\{x : \\|x - o\\| \\le \\varepsilon\\}$ contains at least $\\mathit{minPts}$ samples; from a core point, directly density-reachable points join the cluster and newly promoted core points keep it growing; any point never absorbed becomes **noise**. The number of clusters is discovered automatically from the density structure, and non-convex shapes (crescents, concentric rings) pose no trouble.

A standard quantitative check on cluster quality is the silhouette score: for sample $i$, let $a$ be its mean distance to the rest of its own cluster and $b$ its mean distance to all points of the nearest other cluster,

$$s(i) = \\frac{b - a}{\\max(a, b)} \\in [-1, 1] ,$$

averaged over the dataset to give the clustering's silhouette score: near 1 means tight, well-separated clusters; near 0 means cluster boundaries are glued together; negative values usually mean misassignment. A cheaper alternative is the CH (Calinski–Harabasz) index $\\frac{\\mathrm{tr}(B_k)/(k-1)}{\\mathrm{tr}(W_k)/(n-k)}$ — an ANOVA-style ratio of between-cluster to within-cluster variance, where larger is better.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `想象一朵被捏长的「数据云」悬浮在三维空间，三根箭头是从它的重心出发的特征向量，长度正比于 $\\sqrt{\\lambda}$：

- 最长的箭头指向数据摊得最开的方向——PC1，数据沿它的方差是 $\\lambda_1$；
- 中等箭头 PC2 与 PC1 垂直，承接剩下的最大方差；最短的箭头 PC3 往往细得像一条线——沿它的散布多半是噪声，扔掉几乎无损失；
- 把云沿最短箭头「压扁」再沿中等箭头「压扁」，剩下的二维薄片就是 PCA 的可视化结果；薄片上若肉眼可见几团分离的密点，那就是原始高维空间中真实存在的簇——这正是「先 PCA 再聚类」的几何依据。

层次聚类则像一张家谱：每个样本是一片叶子，两个最近的群最先合成为同一个内部节点，节点的高度就是合并时的距离；在任意高度横切一刀，切出的树桩数就是簇数。单链接的连接线贴着最近两点，能把细长的链拉进同一簇；全链接看的是两簇中最远的一对，倾向产出紧凑圆团；Ward 看合并后总组内平方和的增量，行为最接近「最小化 K-means 目标」。`,
      markdownEn: `Picture an elongated "data cloud" floating in 3-D space, with three arrows sprouting from its center of mass — the eigenvectors, their lengths proportional to $\\sqrt{\\lambda}$:

- The longest arrow points where the data spreads widest — PC1, whose projection variance is $\\lambda_1$;
- The medium arrow PC2 is perpendicular to PC1 and carries the largest remaining variance; the shortest arrow PC3 is often thread-thin — the spread along it is mostly noise, nearly free to discard;
- Flatten the cloud along the shortest arrow, then along the medium one; the 2-D sheet that remains is PCA's visualization. If a few separated blobs are visible on that sheet, they are real clusters in the original high-dimensional space — the geometric justification for "PCA first, cluster second".

Hierarchical clustering looks like a family tree: each sample is a leaf, the two closest groups merge first into the same internal node, and the node's height is the distance at which the merge happened; slice horizontally at any height and the number of trunk stumps you cut is the number of clusters. Single linkage measures the nearest pair, so it drags long thin chains into one cluster; complete linkage measures the farthest pair and favors compact balls; Ward measures the increase in total within-cluster sum of squares, behaving much like "minimize the K-means objective".`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "pca-projector",
      markdown:
        "在 PCA 投影器中拖动「数据旋转角」与「主方向拉伸」两个滑杆：旋转数据时形状不变，但主方向箭头始终跟着数据的最大方差方向走，证明主方向不依赖坐标轴；把拉伸调大，观察解释方差比逼近 100%，并勾选「显示投影线与重建点」看清一维投影留下的垂直重建误差就是被丢掉的信息。",
      markdownEn:
        "In the PCA projector, drag the \"data rotation\" and \"stretch\" sliders: rotating changes the data's orientation but the principal-direction arrows keep chasing the maximum-variance direction, showing that principal directions do not depend on the coordinate axes; turn the stretch up and watch the explained variance ratio approach 100%, and tick \"show projection lines and reconstructions\" to see that the vertical reconstruction error left behind by the 1-D projection is exactly the information discarded.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np
from sklearn.decomposition import PCA

rng = np.random.default_rng(0)
# 3 维数据，真实信息只在 2 维：第 3 维 ≈ 前两者的线性组合 + 噪声
n = 500
t1, t2 = rng.normal(0, 3, n), rng.normal(0, 1, n)
X = np.c_[t1, t2, 0.8 * t1 - 0.3 * t2 + rng.normal(0, 0.05, n)]

# --- 方法一：协方差矩阵特征分解（教科书路线）---
Xc = X - X.mean(axis=0)                    # 中心化是第一步！
cov = np.cov(Xc, rowvar=False)             # 协方差矩阵 Σ
eigvals, eigvecs = np.linalg.eigh(cov)     # 对称矩阵专用特征分解
idx = eigvals.argsort()[::-1]              # 按特征值从大到小排序
eigvals, eigvecs = eigvals[idx], eigvecs[:, idx]
evr_eig = eigvals / eigvals.sum()          # 解释方差比

# --- 方法二：SVD（sklearn 内部路线）---
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
evr_svd = S ** 2 / (S ** 2).sum()

print("解释方差比（特征分解）:", np.round(evr_eig, 4))
print("解释方差比（SVD）    :", np.round(evr_svd, 4))
print("主方向 V 与特征向量一致:", np.allclose(np.abs(eigvecs), np.abs(Vt.T)))

# 只保留 2 个主成分再重建，误差应很小
W = eigvecs[:, :2]
X_rec = (Xc @ W) @ W.T
print("重建相对误差:", np.linalg.norm(Xc - X_rec) / np.linalg.norm(Xc))

# 对照 sklearn：结果一致
pca = PCA(n_components=2).fit(X)
print("sklearn 解释方差比:", np.round(pca.explained_variance_ratio_, 4))
\`\`\`

> 实际使用 \`sklearn.decomposition.PCA(n_components=0.95)\`（自动保留累计解释方差 95% 所需的维度）；数据量大时用 \`randomized\` 求解器或 \`TruncatedSVD\`（稀疏矩阵友好，不做中心化）。`,
      markdownEn: `\`\`\`python
import numpy as np
from sklearn.decomposition import PCA

rng = np.random.default_rng(0)
# 3-D data whose true information is only 2-D: dim 3 ≈ a linear combination of dims 1-2 + noise
n = 500
t1, t2 = rng.normal(0, 3, n), rng.normal(0, 1, n)
X = np.c_[t1, t2, 0.8 * t1 - 0.3 * t2 + rng.normal(0, 0.05, n)]

# --- Method 1: eigendecomposition of the covariance (textbook route) ---
Xc = X - X.mean(axis=0)                    # centering must come first!
cov = np.cov(Xc, rowvar=False)             # covariance matrix Σ
eigvals, eigvecs = np.linalg.eigh(cov)     # eigendecomposition for symmetric matrices
idx = eigvals.argsort()[::-1]              # sort eigenvalues largest-first
eigvals, eigvecs = eigvals[idx], eigvecs[:, idx]
evr_eig = eigvals / eigvals.sum()          # explained variance ratios

# --- Method 2: SVD (the route sklearn takes internally) ---
U, S, Vt = np.linalg.svd(Xc, full_matrices=False)
evr_svd = S ** 2 / (S ** 2).sum()

print("explained variance (eigen):", np.round(evr_eig, 4))
print("explained variance (SVD)  :", np.round(evr_svd, 4))
print("V matches eigenvectors    :", np.allclose(np.abs(eigvecs), np.abs(Vt.T)))

# Keep only 2 principal components and reconstruct; error should be tiny
W = eigvecs[:, :2]
X_rec = (Xc @ W) @ W.T
print("relative reconstruction error:", np.linalg.norm(Xc - X_rec) / np.linalg.norm(Xc))

# Cross-check against sklearn: same result
pca = PCA(n_components=2).fit(X)
print("sklearn explained variance:", np.round(pca.explained_variance_ratio_, 4))
\`\`\`

> In practice use \`sklearn.decomposition.PCA(n_components=0.95)\` (automatically keeps enough components for 95% cumulative explained variance); for large data use the \`randomized\` solver or \`TruncatedSVD\` (sparse-friendly, no centering).`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `**降维的典型战场**：

- **探索性分析**：单细胞测序先 PCA 再画 UMAP/t-SNE 图找细胞类型；推荐系统对嵌入矩阵做 SVD 提取潜在因子；
- **去噪与压缩**：保留前 $k$ 个主成分天然过滤低方差噪声方向；图像用截断 SVD 做低秩压缩，白化（whitening）常用于训练前预处理；
- **特征工程**：把高相关特征压成正交主成分，消除多重共线性、加速下游线性模型。

**聚类方法速查（决策表）**：

- 球形簇、数据量大、能估计 $K$ → **K-means / MiniBatchKMeans**；
- 需要软归属、簇形状为椭球、要概率与生成模型 → **GMM + EM**；
- 簇形状任意、有噪声离群点、不想定 $K$ → **DBSCAN**（不同密度差异大时换 HDBSCAN）；
- 要层级结构、多粒度分析、样本不太多 → **层次聚类（Ward）**，配合树状图选人；
- 评估统一用**轮廓系数**扫 $K$ 或比较算法，CH 指数做快速旁证。

**如何选降维维度**：看解释方差比累计曲线的拐点，或直接定「保留 90%–95% 方差」；下游是可视化和聚类的经验法则是取能装下 80%–90% 方差的最小维度；若主成分只占极小方差也仍要保留（可能是稀有信号），务必先用领域知识核对。

**注意事项**：PCA 前必须标准化（否则大尺度特征垄断方差）；PCA 与核 PCA 只捕捉线性/核技巧下的结构，流形数据可考虑 Isomap、UMAP；聚类结果没有「标准答案」，务必用轮廓系数与下游任务双重验证。`,
      markdownEn: `**Where dimensionality reduction earns its keep**:

- **Exploratory analysis**: single-cell RNA sequencing runs PCA before UMAP/t-SNE plots to find cell types; recommender systems apply SVD to embedding matrices to extract latent factors;
- **Denoising and compression**: keeping the top $k$ components naturally filters the low-variance noise directions; truncated SVD gives low-rank image compression, and whitening is a common pre-training preprocessing step;
- **Feature engineering**: compressing highly correlated features into orthogonal components kills multicollinearity and speeds up downstream linear models.

**Clustering cheat sheet (decision table)**:

- Spherical clusters, lots of data, $K$ estimable → **K-means / MiniBatchKMeans**;
- Need soft membership, ellipsoidal clusters, probabilities and a generative model → **GMM + EM**;
- Arbitrarily shaped clusters, noise and outliers present, no $K$ wanted → **DBSCAN** (switch to HDBSCAN when densities vary a lot);
- Need hierarchical structure, multi-granularity analysis, moderate sample size → **hierarchical clustering (Ward)**, picking $K$ off the dendrogram;
- Validate with the **silhouette score** while sweeping $K$ or comparing algorithms, with the CH index as a fast second opinion.

**Choosing the reduced dimensionality**: look for the knee of the cumulative explained-variance curve, or simply demand "keep 90%–95% of variance"; when the downstream task is visualization or clustering, a good rule is the smallest dimensionality holding 80%–90% of variance; if a rare-but-meaningful signal lives in a tiny-variance component, keep it — always cross-check components against domain knowledge.

**Caveats**: standardize before PCA (otherwise large-scale features monopolize the variance); PCA and kernel PCA capture only linear/kernelized structure — for manifold data consider Isomap or UMAP; clustering has no "ground truth" by default, so validate twice, with the silhouette score and with a downstream task.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "dr-q1",
          question: "PCA 选第一主方向 PC1 的准则是什么？",
          options: [
            "使样本到该直线的垂直距离（重建误差）平方和最大",
            "使样本在该方向上的投影方差最大，等价于使垂直重建误差平方和最小",
            "使该方向与原坐标轴 X 的夹角最小",
            "使该方向上样本数量最多",
          ],
          correctIndex: 1,
          explanation:
            "对单位方向 v，投影方差是 vᵀΣv，拉格朗日求解得 Σv = λv，取最大特征值的特征向量即投影方差最大；在正交投影下保留方差 + 重建误差 = 总方差，两个准则等价。",
        },
        {
          id: "dr-q2",
          question: "对中心化数据 X 做 SVD 得 X = UΣVᵀ，PCA 的主方向由什么给出？",
          options: [
            "U 的列向量",
            "奇异值 σᵢ 本身",
            "V 的列向量，且特征值为 σᵢ²/(n−1)",
            "U 与 V 的哈达玛积",
          ],
          correctIndex: 2,
          explanation:
            "代入得 XᵀX/(n−1) = V·diag(σᵢ²/(n−1))·Vᵀ，恰是协方差矩阵的特征分解：V 的列是主方向，σᵢ²/(n−1) 是特征值；U 的列给出样本在各主成分上的得分。",
        },
        {
          id: "dr-q3",
          question: "下面关于聚类方法的说法哪一项正确？",
          options: [
            "DBSCAN 必须事先指定簇数 K，否则无法运行",
            "单链接层次聚类最不容易产生链式效应",
            "GMM 用责任数做软分配；把责任硬化并令各成分为等方差球形高斯，就得到 K-means",
            "轮廓系数越接近 −1 表示聚类质量越好",
          ],
          correctIndex: 2,
          explanation:
            "GMM 的 EM 用 r_ik ∈ [0,1] 软归属；硬化 r 且 Σ_k = σ²I 时 M 步退化为取簇均值，即 K-means。DBSCAN 免设 K；单链接最容易链式；轮廓系数越接近 1 越好。",
        },
      ],
      quizEn: [
        {
          id: "dr-q1",
          question: "By what criterion does PCA choose the first principal direction PC1?",
          options: [
            "Maximize the sum of squared perpendicular distances from the samples to the line",
            "Maximize the variance of the samples projected onto that direction, equivalently minimize the sum of squared perpendicular reconstruction errors",
            "Minimize the angle between the direction and the original X axis",
            "Maximize the number of samples falling along the direction",
          ],
          correctIndex: 1,
          explanation:
            "For a unit direction v the projection variance is vᵀΣv; Lagrange multipliers give Σv = λv, so the top eigenvector maximizes it. Under orthogonal projection, retained variance + reconstruction error = total variance, making the two criteria equivalent.",
        },
        {
          id: "dr-q2",
          question: "Given the SVD X = UΣVᵀ of centered data, what gives PCA's principal directions?",
          options: [
            "The columns of U",
            "The singular values σᵢ themselves",
            "The columns of V, with eigenvalues σᵢ²/(n−1)",
            "The Hadamard product of U and V",
          ],
          correctIndex: 2,
          explanation:
            "Substituting gives XᵀX/(n−1) = V·diag(σᵢ²/(n−1))·Vᵀ — exactly the covariance's eigendecomposition: V's columns are the principal directions and σᵢ²/(n−1) the eigenvalues; U's columns give the sample scores on each component.",
        },
        {
          id: "dr-q3",
          question: "Which statement about clustering methods is correct?",
          options: [
            "DBSCAN must be given the number of clusters K in advance or it cannot run",
            "Single-linkage hierarchical clustering is the least prone to chaining effects",
            "A GMM soft-assigns via responsibilities; hardening them and forcing isotropic equal-covariance Gaussians yields K-means",
            "A silhouette score closer to −1 indicates better clustering quality",
          ],
          correctIndex: 2,
          explanation:
            "EM for a GMM soft-assigns with r_ik ∈ [0,1]; hardening r and setting Σ_k = σ²I turns the M-step into taking cluster means — K-means. DBSCAN needs no K; single linkage is the most chaining-prone; silhouette scores near 1 are best.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "PCA = 协方差矩阵的特征分解：单位方向上方差最大化 $\\max v^T\\Sigma v$ s.t. $\\|v\\|=1$ 的解是最大特征值的特征向量；保留方差与重建误差互补。",
        "SVD 直接给出主方向：$X = U\\Sigma V^T$ 中 $V$ 的列即主方向，$\\sigma_i^2/(n-1)$ 即特征值；用解释方差比累计曲线选维度。",
        "层次聚类靠链接准则（单/全/Ward）与树状图给出多粒度簇；GMM+EM 给出软分配，K-means 是其硬特例；DBSCAN 用核心点与密度可达免设 $K$、识噪声。",
        "轮廓系数 $s=(b-a)/\\max(a,b)$ 与 CH 指数用于扫 $K$、比算法；按簇形状、规模、是否需要概率与层级结构选方法。",
      ],
      itemsEn: [
        "PCA is the eigendecomposition of the covariance matrix: maximizing $\\max v^T\\Sigma v$ s.t. $\\|v\\|=1$ yields the top eigenvector; retained variance and reconstruction error are complements.",
        "SVD hands you the directions directly: in $X = U\\Sigma V^T$, $V$'s columns are the principal directions and $\\sigma_i^2/(n-1)$ the eigenvalues; pick the dimension from the cumulative explained-variance curve.",
        "Hierarchical clustering delivers multi-granularity clusters via linkage criteria (single/complete/Ward) and dendrograms; GMM + EM gives soft assignment with K-means as its hard special case; DBSCAN's core points and density-reachability remove the need for $K$ and flag noise.",
        "The silhouette score $s=(b-a)/\\max(a,b)$ and the CH index support sweeping $K$ and comparing algorithms; choose a method by cluster shape, scale, and the need for probabilities or hierarchy.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "PCA 的数学核心是「实对称矩阵可正交对角化」这一谱定理（见特征值与特征向量知识节点）；GMM 的 EM 与 K-means 的交替优化同源；UMAP、t-SNE 等非线性流形方法通常在 PCA 之后运行；核 PCA 只需把内积换成核函数，就与核 SVM 共享同一技巧。聚类结果的质量最终要用下游任务来检验，与模型评估的思想一脉相承。",
      markdownEn:
        "PCA's mathematical heart is the spectral theorem — real symmetric matrices are orthogonally diagonalizable (see the eigenvalues/eigenvectors knowledge node); EM for GMMs shares its alternating-optimization DNA with K-means; nonlinear manifold methods like UMAP and t-SNE typically run after PCA; kernel PCA needs only to swap the inner product for a kernel, sharing the same trick as kernel SVMs. Cluster quality is ultimately judged by downstream tasks, of one mind with model evaluation.",
      relatedNodes: ["ml-pca", "ml-clustering", "math-eigen", "ml-kmeans"],
      relatedCourses: ["k-means", "linear-regression"],
    },
  ],
};
