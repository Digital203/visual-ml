import type { Course } from "@/lib/types";

export const kMeansCourse: Course = {
  slug: "k-means",
  moduleId: "classical",
  order: 4,
  title: "K-means Clustering",
  titleZh: "K 均值聚类",
  tagline: "在无标签数据中寻找 k 个中心，让簇内距离最小",
  description:
    "理解 K-means 的交替优化过程：分配样本到最近中心、再更新中心为簇均值，以及它的收敛性质、缺陷与初始化的重要性。",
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
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `可视化中的每个彩色点是一个样本，颜色表示它当前所属的簇；带描边的大点是簇的质心。

- 每一轮**分配**时，你可以看到样本颜色随着质心位置而改变：有些原本属于 A 簇的点划给了更近的 B 簇；
- 每一轮**更新**时，质心移动到本簇样本的均值位置，轨迹往往是逐渐平缓的曲线；
- 当质心不再移动（或轨迹几乎重合），迭代停止，此时对应的簇划分即目标函数的一个局部极小值。`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "kmeans",
      markdown:
        "在 K-means 模拟器中调整聚类数 $K$、更换数据集并单步 / 自动运行，观察质心移动轨迹与样本重新分配；点击 Reset 可以反复对比不同随机初始化的结果。",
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
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "K-means 是 EM 算法在高斯混合模型取「硬分配 + 各向同性等方差」时的特例；聚类评估常配合 PCA 可视化与轮廓系数。",
      relatedNodes: ["math-vector-matrix", "ml-clustering", "ml-pca"],
    },
  ],
};
