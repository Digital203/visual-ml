import type { Course } from "@/lib/types";

export const kMeansCourse: Course = {
  slug: "k-means",
  moduleId: "classical",
  order: 4,
  title: "K-means Clustering",
  titleZh: "K 均值聚类",
  tagline: "在无标签数据中寻找 k 个中心，让簇内距离最小",
  taglineEn: "Find k centers in unlabeled data that minimize within-cluster distances",
  description:
    "理解 K-means 的交替优化过程：分配样本到最近中心、再更新中心为簇均值，以及它的收敛性质、缺陷与初始化的重要性。",
  descriptionEn:
    "Understand K-means' alternating optimization: assign samples to the nearest center, then update each center to its cluster mean — plus its convergence properties, failure modes, and why initialization matters.",
  difficulty: "beginner",
  estimatedMinutes: 25,
  nodeIds: ["ml-kmeans"],
  prerequisites: ["math-vector-matrix"],
  widgets: ["kmeans"],
  accent: "#0e8a7d",
  glyph: "◉",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "理解 K-means 的优化目标（簇内平方误差和）以及为什么它是一个非凸的联合优化问题。",
        "能完整描述 Lloyd 算法的「分配—更新」两步迭代并说明它为什么单调收敛。",
        "理解初始化敏感性、K 值选择（肘部法/轮廓系数）与算法局限。",
        "在交互实验中观察聚类中心移动与样本重新分配的过程。",
      ],
      itemsEn: [
        "Understand the K-means objective (within-cluster sum of squares) and why it is a non-convex joint optimization problem.",
        "Fully describe the two-step \"assign — update\" iteration of Lloyd's algorithm and explain why it converges monotonically.",
        "Understand sensitivity to initialization, choosing K (elbow method / silhouette score), and the algorithm's limitations.",
        "Watch centroids move and samples get reassigned in the interactive experiment.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要 K-means？",
      markdown: `现实中大量数据**没有标签**：客户的购买行为分成几类？单细胞测序的细胞有哪些类型？蛋白质结构片段有哪些构象簇？

聚类回答的是「自动发现数据中的分组结构」。K-means 是其中最经典、最常用的方法：

- **直觉简单**：每个簇由其中心（质心）代表，样本归属于最近的中心；
- **计算高效**：每轮迭代只需计算距离与求均值，复杂度 $O(nkd)$，适合大规模数据；
- **广泛用作预处理**：向量量化、图像压缩、特征提取（Bag of Visual Words）、RAG 中的聚类索引等。

它也是理解「目标函数 + 交替优化」范式的绝佳例子（EM 算法的硬分配版本）。`,
      markdownEn: `Huge amounts of real-world data come **without labels**: how many groups do customers fall into by purchasing behavior? Which cell types exist in single-cell sequencing? Which conformational clusters appear in protein structure fragments?

Clustering answers "automatically discover the group structure hidden in data". K-means is the most classic and most widely used method:

- **Simple intuition**: each cluster is represented by its center (centroid), and each sample belongs to the nearest center;
- **Computationally efficient**: each iteration only needs distances and averages, complexity $O(nkd)$, suitable for large-scale data;
- **Widely used as preprocessing**: vector quantization, image compression, feature extraction (Bag of Visual Words), clustered indexes in RAG, and more.

It is also a perfect example of the "objective function + alternating optimization" paradigm (the hard-assignment version of the EM algorithm).`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `想象在一张散布着人群的大厅里要放置 $k$ 个「服务台」，每个人都去离自己最近的服务台，然后你把每个服务台挪到它服务的那群人的**正中央**。重复这个过程：

1. **分配**：每个人判断自己离哪个服务台最近；
2. **更新**：每个服务台移动到它所服务人群的质心；
3. 直到服务台不再移动（或移动很小）。

这就是 K-means。直观上它在最小化「每个人到自己所属服务台距离的平方和」，即**簇内平方误差和（WCSS / inertia）**。

**两个关键直觉**：
- 分配步骤固定中心时，把样本归到最近中心显然是最优的；
- 更新步骤固定归属时，簇的均值正是使该簇平方误差最小的点（对均值求导可得）。

两者交替，目标函数**只降不升**，因此必然收敛——但只会收敛到**局部最优**，初始中心放得不同，结果可能完全不同。`,
      markdownEn: `Imagine placing $k$ "service desks" in a hall scattered with people: everyone walks to the nearest desk, then you move each desk to the **exact center** of the crowd it serves. Repeat this process:

1. **Assign**: each person decides which desk is closest;
2. **Update**: each desk moves to the centroid of the people it serves;
3. Stop when the desks stop moving (or move negligibly).

That is K-means. Intuitively, it minimizes "the sum of squared distances from each person to their own desk" — the **Within-Cluster Sum of Squares (WCSS / inertia)**.

**Two key intuitions**:
- In the assignment step, with the centers fixed, assigning each sample to the nearest center is clearly optimal;
- In the update step, with assignments fixed, the cluster mean is exactly the point minimizing that cluster's squared error (obtainable by differentiating with respect to the mean).

Alternating between them makes the objective **decrease monotonically**, so the algorithm must converge — but only to a **local optimum**. Place the initial centers differently and the result can be completely different.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**质心（Centroid）**：簇内所有样本的均值向量 $\\mu_k = \\frac{1}{|C_k|}\\sum_{x\\in C_k} x$。",
        "**优化目标（Inertia）**：$J = \\sum_{k=1}^{K}\\sum_{x\\in C_k}\\|x - \\mu_k\\|^2$，越小表示簇越紧致。",
        "**Lloyd 算法**：交替执行「分配样本到最近质心」与「重新计算质心」直到收敛。",
        "**初始化**：随机初始中心可能陷入差的局部最优；**k-means++** 让初始中心彼此远离，显著改善结果。",
        "**K 的选择**：肘部法（inertia 下降骤缓处）或轮廓系数（silhouette），但没有绝对标准。",
        "**局限**：假设簇为凸、大致球形且规模相近；对异常值敏感；需要事先给定 $K$。",
      ],
      itemsEn: [
        "**Centroid**: the mean vector of all samples in a cluster, $\\mu_k = \\frac{1}{|C_k|}\\sum_{x\\in C_k} x$.",
        "**Objective (Inertia)**: $J = \\sum_{k=1}^{K}\\sum_{x\\in C_k}\\|x - \\mu_k\\|^2$; smaller means tighter clusters.",
        "**Lloyd's algorithm**: alternate \"assign samples to the nearest centroid\" and \"recompute centroids\" until convergence.",
        "**Initialization**: random initial centers can land in a bad local optimum; **k-means++** spreads the initial centers apart, markedly improving results.",
        "**Choosing K**: the elbow method (where inertia's drop flattens) or the silhouette score, but there is no absolute standard.",
        "**Limitations**: assumes convex, roughly spherical clusters of similar size; sensitive to outliers; requires $K$ up front.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 优化目标

给定样本 $\\{x_1, \\dots, x_n\\} \\subset \\mathbb{R}^d$ 与簇数 $K$，希望找到簇分配 $c_i \\in \\{1,\\dots,K\\}$ 与质心 $\\mu_1,\\dots,\\mu_K$ 使

$$J(c, \\mu) = \\sum_{i=1}^{n} \\|x_i - \\mu_{c_i}\\|^2$$

最小。这是一个**混合离散-连续**的非凸优化问题：同时优化所有分配与所有质心是 NP-hard 的；Lloyd 算法交替优化，保证单调下降。

### 2. 为什么两步都最优

**更新步骤**（固定分配 $c_i$）：$J$ 关于 $\\mu_k$ 是二次函数，求导置零：

$$\\frac{\\partial J}{\\partial \\mu_k} = 2 \\sum_{i: c_i = k} (\\mu_k - x_i) = 0 \\;\\Rightarrow\\; \\mu_k = \\frac{1}{|C_k|}\\sum_{i\\in C_k} x_i$$

即簇的均值确实是该簇平方距离和的最小值点。

**分配步骤**（固定质心）：每个样本独立地选最近质心，显然使对应项 $\\|x_i - \\mu_k\\|^2$ 最小：

$$c_i \\leftarrow \\arg\\min_{k} \\|x_i - \\mu_k\\|^2$$

因此每一步都不会增大 $J$；由于可能的分配数有限，算法在有限步内收敛到局部最优。

### 3. 初始化：k-means++

随机选初始中心时，两个中心可能靠近同一簇，导致分裂不佳。k-means++ 依次选择：

1. 第一个中心从数据点中均匀随机选取；
2. 之后的每个中心以概率正比于 $D(x)^2$ 抽样，其中 $D(x)$ 是 $x$ 到已选最近中心的距离。

这使初始化倾向于分散并覆盖数据，期望上可证明其近似比 $O(\\log K)$，实践中多次运行取最优即可。`,
      markdownEn: `### 1. The optimization objective

Given samples $\\{x_1, \\dots, x_n\\} \\subset \\mathbb{R}^d$ and a cluster count $K$, we want cluster assignments $c_i \\in \\{1,\\dots,K\\}$ and centroids $\\mu_1,\\dots,\\mu_K$ that minimize

$$J(c, \\mu) = \\sum_{i=1}^{n} \\|x_i - \\mu_{c_i}\\|^2$$

This is a **mixed discrete–continuous** non-convex optimization problem: jointly optimizing all assignments and all centroids is NP-hard; Lloyd's algorithm alternates between the two and guarantees monotone decrease.

### 2. Why both steps are optimal

**Update step** (assignments $c_i$ fixed): $J$ is quadratic in $\\mu_k$; setting the derivative to zero:

$$\\frac{\\partial J}{\\partial \\mu_k} = 2 \\sum_{i: c_i = k} (\\mu_k - x_i) = 0 \\;\\Rightarrow\\; \\mu_k = \\frac{1}{|C_k|}\\sum_{i\\in C_k} x_i$$

so the cluster mean really is the minimizer of that cluster's sum of squared distances.

**Assignment step** (centroids fixed): each sample independently picks the nearest centroid, which plainly minimizes its term $\\|x_i - \\mu_k\\|^2$:

$$c_i \\leftarrow \\arg\\min_{k} \\|x_i - \\mu_k\\|^2$$

Hence neither step can increase $J$; since only finitely many assignments exist, the algorithm converges to a local optimum in a finite number of steps.

### 3. Initialization: k-means++

With random initial centers, two centers may land near the same cluster, yielding a poor partition. k-means++ selects centers one at a time:

1. Pick the first center uniformly at random from the data points;
2. Pick each subsequent center with probability proportional to $D(x)^2$, where $D(x)$ is the distance from $x$ to the nearest already-chosen center.

This makes the initialization spread out and cover the data; provably it achieves an approximation ratio of $O(\\log K)$ in expectation, and in practice just run it several times and keep the best.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `可视化中的每个彩色点是一个样本，颜色表示它当前所属的簇；带描边的大点是簇的质心。

- 每一轮**分配**时，你可以看到样本颜色随着质心位置而改变：有些原本属于 A 簇的点划给了更近的 B 簇；
- 每一轮**更新**时，质心移动到本簇样本的均值位置，轨迹往往是逐渐平缓的曲线；
- 当质心不再移动（或轨迹几乎重合），迭代停止，此时对应的簇划分即目标函数的一个局部极小值。`,
      markdownEn: `Each colored point in the visualization is a sample; its color shows the cluster it currently belongs to. The large outlined dots are the cluster centroids.

- In each **assignment** round, sample colors change as the centroids move: some points originally in cluster A switch to the nearer cluster B;
- In each **update** round, each centroid moves to the mean position of its cluster's samples, tracing curves that gradually flatten out;
- When the centroids stop moving (or their traces nearly coincide), the iteration stops, and the resulting partition is a local minimum of the objective.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "kmeans",
      markdown:
        "在 K-means 模拟器中调整聚类数 $K$、更换数据集并单步 / 自动运行，观察质心移动轨迹与样本重新分配；点击 Reset 可以反复对比不同随机初始化的结果。",
      markdownEn:
        "In the K-means simulator, adjust the number of clusters $K$, switch datasets, and run step-by-step or automatically while watching centroid trajectories and sample reassignments; hit Reset to repeatedly compare results from different random initializations.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

def kmeans(X, k, iters=100, seed=0):
    rng = np.random.default_rng(seed)
    # k-means++ 初始化
    centers = [X[rng.integers(len(X))]]
    for _ in range(1, k):
        d2 = np.min([
            np.sum((X - c) ** 2, axis=1) for c in centers
        ], axis=0)
        prob = d2 / d2.sum()
        centers.append(X[rng.choice(len(X), p=prob)])
    centers = np.array(centers)

    for _ in range(iters):
        # 1) 分配：每个样本找最近质心
        dists = np.linalg.norm(X[:, None, :] - centers[None, :, :], axis=2)
        labels = dists.argmin(axis=1)
        # 2) 更新：质心 = 簇内均值
        new_centers = np.array([
            X[labels == j].mean(axis=0) if np.any(labels == j) else centers[j]
            for j in range(k)
        ])
        if np.allclose(new_centers, centers):
            break
        centers = new_centers

    inertia = sum(
        np.sum((X[labels == j] - centers[j]) ** 2) for j in range(k)
    )
    return centers, labels, inertia

rng = np.random.default_rng(0)
X = np.vstack([
    rng.normal(-2, 0.5, (100, 2)),
    rng.normal( 2, 0.5, (100, 2)),
    rng.normal([0, 3], 0.5, (100, 2)),
])
centers, labels, inertia = kmeans(X, k=3)
print("centers:", np.round(centers, 2))
\`\`\`

> 实际使用 \`sklearn.cluster.KMeans(n_clusters=3, init="k-means++", n_init=10)\`；\`n_init\` 表示用不同初始化运行多次取 inertia 最小的一次。`,
      markdownEn: `\`\`\`python
import numpy as np

def kmeans(X, k, iters=100, seed=0):
    rng = np.random.default_rng(seed)
    # k-means++ initialization
    centers = [X[rng.integers(len(X))]]
    for _ in range(1, k):
        d2 = np.min([
            np.sum((X - c) ** 2, axis=1) for c in centers
        ], axis=0)
        prob = d2 / d2.sum()
        centers.append(X[rng.choice(len(X), p=prob)])
    centers = np.array(centers)

    for _ in range(iters):
        # 1) assign: each sample finds its nearest centroid
        dists = np.linalg.norm(X[:, None, :] - centers[None, :, :], axis=2)
        labels = dists.argmin(axis=1)
        # 2) update: centroid = mean of its cluster
        new_centers = np.array([
            X[labels == j].mean(axis=0) if np.any(labels == j) else centers[j]
            for j in range(k)
        ])
        if np.allclose(new_centers, centers):
            break
        centers = new_centers

    inertia = sum(
        np.sum((X[labels == j] - centers[j]) ** 2) for j in range(k)
    )
    return centers, labels, inertia

rng = np.random.default_rng(0)
X = np.vstack([
    rng.normal(-2, 0.5, (100, 2)),
    rng.normal( 2, 0.5, (100, 2)),
    rng.normal([0, 3], 0.5, (100, 2)),
])
centers, labels, inertia = kmeans(X, k=3)
print("centers:", np.round(centers, 2))
\`\`\`

> In practice use \`sklearn.cluster.KMeans(n_clusters=3, init="k-means++", n_init=10)\`; \`n_init\` means running with different initializations several times and keeping the run with the smallest inertia.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **客户分群**：按消费频次、金额、最近时间等特征，把用户自动分成具有业务含义的群体。
- **单细胞与图像分析**：对降维后的细胞表达谱聚类识别细胞类型；图像颜色量化（用 K 个代表色压缩图片）。
- **生物信息学与结构生物学**：蛋白质构象系综的聚类、基因共表达模块划分。
- **向量检索与压缩**：对嵌入向量做聚类以加快近似最近邻搜索（IVF）；作为向量量化（VQ）的码本学习。
- **注意事项**：k-means 依赖欧氏距离，先做特征标准化很重要；若簇不是球形的，考虑 GMM（软分配）、DBSCAN 或层次聚类；也可使用 K-medoids 提高对离群点的鲁棒性。`,
      markdownEn: `- **Customer segmentation**: using features such as purchase frequency, amount, and recency to automatically group users into business-meaningful segments.
- **Single-cell and image analysis**: clustering reduced-dimension cell expression profiles to identify cell types; color quantization in images (compress a picture to K representative colors).
- **Bioinformatics and structural biology**: clustering protein conformational ensembles, and partitioning gene co-expression modules.
- **Vector retrieval and compression**: clustering embedding vectors to speed up approximate nearest-neighbor search (IVF); learning codebooks for vector quantization (VQ).
- **Caveats**: k-means relies on Euclidean distance, so feature standardization first is important; if clusters are not spherical, consider GMMs (soft assignment), DBSCAN, or hierarchical clustering; K-medoids improves robustness to outliers.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "km-q1",
          question: "K-means 的 Lloyd 算法中，「更新」步骤把每个簇的质心设置为什么？",
          options: [
            "该簇中第一个样本的位置",
            "该簇所有样本的均值向量",
            "所有数据的全局均值",
            "该簇中离中心最远的样本",
          ],
          correctIndex: 1,
          explanation:
            "固定簇归属后，最小化 ∑‖x−μ‖² 的最优 μ 就是簇内样本均值（对 μ 求导令其为零可得）。",
        },
        {
          id: "km-q2",
          question: "为什么说 K-means 只能保证收敛到局部最优？",
          options: [
            "因为目标函数是凹函数",
            "因为它是交替优化，每一步下降但不同的初始质心可能停在不同的局部极小值",
            "因为它使用随机梯度下降",
            "因为距离无法计算",
          ],
          correctIndex: 1,
          explanation:
            "Lloyd 每次迭代都单调降低 J 并有限步收敛，但 J 对分配是离散非凸的，结果依赖初始化；这也是 k-means++ 与 n_init 多次重启的动机。",
        },
        {
          id: "km-q3",
          question: "相比随机初始化，k-means++ 的核心改进是什么？",
          options: [
            "让初始质心倾向于彼此远离，覆盖不同的数据区域",
            "保证找到全局最优",
            "不需要指定 K",
            "把欧氏距离换成余弦距离",
          ],
          correctIndex: 0,
          explanation:
            "k-means++ 根据到最近已选中心的距离平方加权抽样新的中心，因而更分散，减少「两个中心落入同一簇」的坏初始化，但并不能保证全局最优。",
        },
      ],
      quizEn: [
        {
          id: "km-q1",
          question: "In the Lloyd algorithm for K-means, what does the \"update\" step set each cluster's centroid to?",
          options: [
            "The position of the first sample in the cluster",
            "The mean vector of all samples in the cluster",
            "The global mean of all data",
            "The sample in the cluster farthest from the center",
          ],
          correctIndex: 1,
          explanation:
            "With cluster membership fixed, the μ minimizing ∑‖x−μ‖² is exactly the mean of the cluster's samples (obtained by differentiating with respect to μ and setting it to zero).",
        },
        {
          id: "km-q2",
          question: "Why can K-means only guarantee convergence to a local optimum?",
          options: [
            "Because the objective function is concave",
            "Because it is an alternating optimization: each step decreases the objective, but different initial centroids can settle at different local minima",
            "Because it uses stochastic gradient descent",
            "Because the distances cannot be computed",
          ],
          correctIndex: 1,
          explanation:
            "Each Lloyd iteration monotonically decreases J and converges in finitely many steps, but J is discrete and non-convex in the assignments, so the result depends on initialization; this motivates k-means++ and the multiple restarts of n_init.",
        },
        {
          id: "km-q3",
          question: "Compared with random initialization, what is the core improvement of k-means++?",
          options: [
            "It makes initial centroids tend to spread apart, covering different regions of the data",
            "It guarantees finding the global optimum",
            "It removes the need to specify K",
            "It replaces Euclidean distance with cosine distance",
          ],
          correctIndex: 0,
          explanation:
            "k-means++ samples each new center with weights proportional to the squared distance to the nearest already-chosen center, so the seeds are more spread out, reducing bad initializations where \"two centers land in the same cluster\" — though the global optimum is still not guaranteed.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "K-means 最小化簇内平方误差和 $J=\\sum_k\\sum_{x\\in C_k}\\|x-\\mu_k\\|^2$。",
        "Lloyd 算法两步交替：分配到最近质心 → 质心更新为簇均值；每步单调降 J，收敛到局部最优。",
        "初始化敏感：k-means++ 与多次重启（n_init）可显著改善；K 需通过肘部法、轮廓系数等选择。",
        "假设球形簇、对异常值敏感；特征标准化很重要。",
      ],
      itemsEn: [
        "K-means minimizes the within-cluster sum of squares $J=\\sum_k\\sum_{x\\in C_k}\\|x-\\mu_k\\|^2$.",
        "Lloyd's algorithm alternates two steps: assign to the nearest centroid → update centroids to cluster means; each step monotonically lowers J, converging to a local optimum.",
        "Sensitive to initialization: k-means++ and multiple restarts (n_init) markedly improve results; K must be chosen via the elbow method, silhouette score, and similar tools.",
        "Assumes spherical clusters and is sensitive to outliers; feature standardization matters.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "K-means 是 EM 算法在高斯混合模型取「硬分配 + 各向同性等方差」时的特例；聚类评估常配合 PCA 可视化与轮廓系数。",
      markdownEn:
        "K-means is a special case of the EM algorithm for Gaussian mixture models under \"hard assignment + isotropic, equal covariance\"; clustering evaluation is usually paired with PCA visualization and the silhouette score.",
      relatedNodes: ["math-vector-matrix", "ml-clustering", "ml-pca"],
    },
  ],
};
