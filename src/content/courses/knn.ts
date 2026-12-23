import type { Course } from "@/lib/types";

export const knnCourse: Course = {
  slug: "knn",
  moduleId: "classical",
  order: 201,
  title: "K-Nearest Neighbors",
  titleZh: "K 近邻",
  tagline: "不训练模型，只用距离和投票做判断",
  taglineEn: "No training at all — just distances and votes",
  description:
    "理解 KNN 的惰性学习范式：如何用距离度量找到近邻、通过投票或平均做预测，K 值背后的偏差-方差权衡，以及归一化与维度灾难对它的致命影响。",
  descriptionEn:
    "Understand KNN's lazy-learning paradigm: how distance metrics find neighbors and votes or averages make predictions, the bias-variance trade-off hidden in the choice of K, and why normalization and the curse of dimensionality are fatal to it.",
  difficulty: "beginner",
  estimatedMinutes: 25,
  nodeIds: ["ml-knn"],
  prerequisites: ["math-vector-matrix"],
  widgets: ["knn-explorer"],
  accent: "#0e8a7d",
  glyph: "⁘",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能写出 KNN 的分类投票式与回归平均式，并说明它是「惰性学习」——预测时才计算，训练阶段只是存数据。",
        "掌握欧氏、曼哈顿、闵可夫斯基、余弦等常见距离度量，并能说明各自适合的数据形态。",
        "理解 K 值如何控制模型复杂度：K 小则方差高、边界锯齿，K 大则偏差高、边界平滑。",
        "解释为什么 KNN 对特征尺度极其敏感，必须先归一化/标准化；并理解维度灾难如何令「近邻」失去意义。",
        "在交互实验中拖动查询点与调整 K，直观感受邻域投票与决策边界的演变。",
      ],
      itemsEn: [
        "Write the KNN voting rule for classification and the averaging rule for regression, and explain that KNN is \"lazy learning\" — computation happens at prediction time, while training merely stores the data.",
        "Master common distance metrics — Euclidean, Manhattan, Minkowski, cosine — and know which data shapes each suits.",
        "Understand how K controls model complexity: small K means high variance and jagged boundaries; large K means high bias and smooth boundaries.",
        "Explain why KNN is extremely sensitive to feature scales and requires normalization/standardization first, and how the curse of dimensionality drains \"neighbor\" of meaning.",
        "Drag the query point and tune K in the interactive experiment to feel how neighborhood voting and the decision boundary evolve.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要 K 近邻？",
      markdown: `很多判断的直觉是「看看身边的例子」：新邻居开什么店，看看同一条街其他店；这只动物是什么，看看博物馆里跟它最像的标本。KNN 把这条直觉变成算法：**一个样本的类别，由离它最近的 $k$ 个历史样本投票决定**。

它的价值在于：

- **零训练成本**：不需要拟合任何参数，数据本身就是模型，新样本加进来立即生效，天然适合数据持续更新的场景；
- **无需分布假设**：不假设数据服从高斯或线性可分，决策边界可以是任意形状——线性模型画不出的环形、月牙形边界，KNN 都能表达；
- **绝佳的对照组**：任何新模型上线前，先跑一个 KNN 基线。若复杂模型打不过「查最近邻」，说明特征里根本没有可用信号；
- **工业界无处不在**：推荐系统的近邻召回、检索增强的向量相似度搜索、异常检测的 k-距离分数、图像以图搜图，本质都是「嵌入 + 近邻查找」。

KNN 也是理解「相似度即知识」这一非参数思想的最短路径。`,
      markdownEn: `Much of human judgment boils down to "look at the examples nearby": what shop the new neighbor runs, check the other shops on the same street; what species an animal is, compare it with the closest specimen in the museum. KNN turns this intuition into an algorithm: **a sample's class is decided by a vote of the $k$ historical samples closest to it**.

Its value:

- **Zero training cost**: no parameters to fit — the data itself is the model, new samples take effect instantly, ideal for continually updated data;
- **No distributional assumptions**: it assumes neither Gaussianity nor linear separability, so the decision boundary can take any shape — rings and crescents that linear models cannot express come out naturally;
- **A superb control**: before deploying any new model, run a KNN baseline. If the fancy model cannot beat "look up the nearest neighbor", the features carry no usable signal;
- **Everywhere in industry**: neighbor recall in recommenders, vector similarity search in retrieval-augmented systems, k-distance anomaly scores, reverse image search — all essentially "embed + nearest-neighbor lookup".

KNN is also the shortest path to the non-parametric idea that "similarity is knowledge".`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把训练集想象成撒在地图上的彩色图钉。要判断一个空白位置属于哪类，你只做两件事：**量距离、数人头**。

1. 以查询点为圆心不断扩张圆圈，第一个碰到的图钉就是「1 近邻」，依次直到收集够 $k$ 个；
2. 这 $k$ 个图钉投票：红多判红，蓝多判蓝（回归则取它们的平均值）。

**K 就是「听取多少人意见」**：

- $k=1$：只听最近一人的，一个人说错你就跟错。决策边界紧贴每个孤立点，呈锯齿状——**高方差、易过拟合**，噪声点直接改变局部判决；
- $k=n$：全场投票，等于永远预测多数类——**高偏差、欠拟合**，边界退化成一条直线；
- 中间地带：K 越大，越多邻居被平均，局部噪声被抵消，边界变平滑，但细节也被抹掉。

这正是一条偏差-方差跷跷板：小 K 在跷跷板的方差端，大 K 在偏差端。好的 K 通常在验证集上扫描出来，经验上从 $\\sqrt{n}$ 量级或小的奇数开始试。

另一个直觉是**「近邻」依赖尺子**：若身高用米、收入用元，收入的数值差异会淹没身高，距离全由收入决定。所以先归一化，相当于把每根手指校准到同样长度，再一起量。`,
      markdownEn: `Picture the training set as colored pins scattered on a map. To classify a blank spot you do exactly two things: **measure distances, then count heads**.

1. Expand a circle around the query point; the first pin it touches is the "1st neighbor", and you keep going until you have $k$ pins;
2. Those $k$ pins vote: more red votes means red, more blue means blue (for regression, take their average).

**K is literally "how many opinions you listen to"**:

- $k=1$: you obey only the closest single pin — one wrong voice and you follow it. The boundary hugs every isolated point in jagged edges — **high variance, overfits**; noise pins alone flip the local verdict;
- $k=n$: everyone votes, so you always predict the majority class — **high bias, underfits**; the boundary degenerates into a straight line;
- In between: larger K averages more neighbors, cancelling local noise and smoothing the boundary, but fine detail gets erased too.

That is a bias-variance seesaw: small K sits on the variance end, large K on the bias end. A good K is usually found by sweeping on a validation set; rules of thumb start near the $\\sqrt{n}$ scale or at a small odd number.

A second intuition is that **"near" depends on the ruler**: if height is measured in meters and income in dollars, income's numerical spread drowns out height, and the distance is essentially all income. Normalizing first is like calibrating every finger to the same length before measuring together.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**距离度量（Distance metric）**：欧氏距离 $d(x,z)=\\sqrt{\\sum_j (x_j-z_j)^2}$ 度量直线远近；曼哈顿距离 $\\sum_j |x_j-z_j|$ 适合网格状、稀疏差异的数据；闵可夫斯基距离 $\\left(\\sum_j |x_j-z_j|^p\\right)^{1/p}$ 是两者的统一族。",
        "**余弦相似度（Cosine similarity）**：$\\cos\\theta=\\frac{x\\cdot z}{\\|x\\|\\,\\|z\\|}$，只看方向不看长度，是文本与嵌入向量检索的默认选择。",
        "**K 值**：唯一的「超参数」，控制有效复杂度。K 小记住噪声（高方差），K 大抹平结构（高偏差），用交叉验证选择。",
        "**惰性学习（Lazy learning）**：训练阶段 $O(1)$ 只存数据，全部计算推迟到预测时；因此模型可即时更新，但预测慢、内存大。",
        "**维度灾难（Curse of dimensionality）**：维度 $d$ 升高时，样本到最近邻与最远邻的距离比趋于 1，「近邻」不再比远邻更近，KNN 急剧失效。",
        "**KD-tree / Ball-tree**：把空间递归二分建树，把低维近邻查询从 $O(n)$ 加速到近似 $O(\\log n)$；高维时退化回线性扫描。",
        "**特征归一化**：Min-Max 或 Z-score 标准化把各特征拉到同一量级，是 KNN 生效的先决条件而非可选项。",
      ],
      itemsEn: [
        "**Distance metric**: Euclidean distance $d(x,z)=\\sqrt{\\sum_j (x_j-z_j)^2}$ measures straight-line proximity; Manhattan distance $\\sum_j |x_j-z_j|$ suits grid-like, sparsely-different data; Minkowski distance $\\left(\\sum_j |x_j-z_j|^p\\right)^{1/p}$ unifies both into one family.",
        "**Cosine similarity**: $\\cos\\theta=\\frac{x\\cdot z}{\\|x\\|\\,\\|z\\|}$ compares direction only, ignoring magnitude — the default for text and embedding retrieval.",
        "**The value of K**: the only hyperparameter, controlling effective complexity. Small K memorizes noise (high variance), large K washes out structure (high bias); pick it by cross-validation.",
        "**Lazy learning**: training is $O(1)$ — data is merely stored — and all computation is deferred to prediction time; the model updates instantly, but predictions are slow and memory-hungry.",
        "**Curse of dimensionality**: as dimension $d$ grows, the ratio of each point's nearest- to farthest-neighbor distance tends to 1, so a \"neighbor\" is no closer than anyone else and KNN breaks down dramatically.",
        "**KD-tree / Ball-tree**: recursively bisect the space into a tree to speed low-dimensional neighbor queries from $O(n)$ toward $O(\\log n)$; both degrade to a linear scan in high dimensions.",
        "**Feature normalization**: Min-Max or Z-score scaling pulls all features to the same order of magnitude — a prerequisite for KNN, not an optional extra.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. KNN 判决式

分类时，找出训练集中离查询点 $x$ 最近的 $k$ 个样本组成邻域 $N_k(x)$，按多数票判决：

$$\\hat{y} = \\arg\\max_{c} \\sum_{x_i \\in N_k(x)} \\mathbb{1}[y_i = c]$$

也可以按距离加权，近处邻居票重更大：$\\hat{y} = \\arg\\max_c \\sum_{x_i \\in N_k(x)} \\frac{\\mathbb{1}[y_i=c]}{d(x, x_i)+\\epsilon}$。回归则取邻域平均 $\\hat{y} = \\frac{1}{k}\\sum_{x_i \\in N_k(x)} y_i$。

### 2. 距离度量族

闵可夫斯基距离统一了一族度量：

$$d_p(x, z) = \\left(\\sum_{j=1}^{d} |x_j - z_j|^p \\right)^{1/p}, \\quad d_2 = \\text{欧氏}, \\quad d_1 = \\text{曼哈顿}, \\quad d_\\infty = \\max_j |x_j - z_j|$$

对归一化后的单位向量，欧氏距离与余弦相似度单调等价：$\\|x-z\\|^2 = 2 - 2\\cos\\theta$，所以嵌入检索中二者常可互换。

### 3. 两端的风险：K=1 与 K→∞

Cover 与 Hart 的经典结果表明，当 $n\\to\\infty$ 时，1-近邻的期望风险至多是贝叶斯最优风险的两倍：$R_{1nn} \\le 2\\left(1 - \\frac{1}{C}\\right) R^*$。而 $k\\to\\infty$（且 $k/n\\to 0$）时 KNN 逼近回归函数 $\\mathbb{E}[y\\mid x]$，渐近最优但有限样本下方差被压死、偏差占主导。两端恰好是过拟合与欠拟合的极限形态：**有限数据里，风险在两端之间的某处取极小**。

### 4. 维度灾难的定量直觉

在单位立方体中均匀撒点，要使期望近邻数达到 $k$，半径需约为 $r \\approx \\left(\\frac{k}{n}\\right)^{1/d}$。求 $n^{1/d}$ 倍的样本量才能维持同样的近邻密度——$d=100$、想减半半径就要 $2^{100}$ 倍数据。同时可证明，各维度独立同分布时

$$\\frac{d_{max} - d_{min}}{d_{min}} \\;\\longrightarrow\\; 0 \\quad (d \\to \\infty)$$

即最远邻与最近邻几乎一样远，「近邻」概念名存实亡。先降维（PCA、嵌入）再上 KNN 是高维数据的标准做法。`,
      markdownEn: `### 1. The KNN decision rule

For classification, find the $k$ training samples nearest to the query point $x$, forming the neighborhood $N_k(x)$, and decide by majority vote:

$$\\hat{y} = \\arg\\max_{c} \\sum_{x_i \\in N_k(x)} \\mathbb{1}[y_i = c]$$

Votes can be distance-weighted so closer neighbors count more: $\\hat{y} = \\arg\\max_c \\sum_{x_i \\in N_k(x)} \\frac{\\mathbb{1}[y_i=c]}{d(x, x_i)+\\epsilon}$. For regression, average the neighborhood: $\\hat{y} = \\frac{1}{k}\\sum_{x_i \\in N_k(x)} y_i$.

### 2. The family of distance metrics

The Minkowski distance unifies a whole family of metrics:

$$d_p(x, z) = \\left(\\sum_{j=1}^{d} |x_j - z_j|^p \\right)^{1/p}, \\quad d_2 = \\text{Euclidean}, \\quad d_1 = \\text{Manhattan}, \\quad d_\\infty = \\max_j |x_j - z_j|$$

For normalized unit vectors, Euclidean distance and cosine similarity are monotonically equivalent: $\\|x-z\\|^2 = 2 - 2\\cos\\theta$, which is why embedding retrieval treats them as interchangeable.

### 3. The two extremes: K=1 and K→∞

The classic Cover–Hart result shows that as $n\\to\\infty$, the expected risk of the 1-nearest neighbor is at most twice the Bayes-optimal risk: $R_{1nn} \\le 2\\left(1 - \\frac{1}{C}\\right) R^*$. As $k\\to\\infty$ (with $k/n\\to 0$), KNN approaches the regression function $\\mathbb{E}[y\\mid x]$ — asymptotically optimal, but on finite samples the variance is squeezed out and bias dominates. The two extremes are precisely overfitting and underfitting in their limit forms: **with finite data, the risk bottoms out somewhere in between**.

### 4. A quantitative feel for the curse of dimensionality

Scatter points uniformly in the unit cube; to expect $k$ neighbors, the radius must be roughly $r \\approx \\left(\\frac{k}{n}\\right)^{1/d}$. You need $n^{1/d}$ times more data to hold neighbor density fixed — at $d=100$, halving the radius demands $2^{100}$ times the data. One can also show that for i.i.d. coordinates,

$$\\frac{d_{max} - d_{min}}{d_{min}} \\;\\longrightarrow\\; 0 \\quad (d \\to \\infty)$$

meaning the farthest neighbor becomes nearly as close as the nearest, and the very notion of "neighbor" loses meaning. Reduce dimensions first (PCA, learned embeddings), then apply KNN — that is the standard recipe for high-dimensional data.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `可视化平面铺满红蓝训练点。当你拖动查询点时：

- 以查询点为圆心的圆恰好圈住 $K$ 个训练点，被选中的邻居高亮并连线到查询点，旁边显示两类的票数对比；
- 整个平面被预先着色成决策区域：每种背景颜色是「若查询点放在这里会判成哪一类」的答案；
- 把 K 调小，边界出现细碎的锯齿与孤岛——那是孤立噪声点各自为政的领地；把 K 调大，孤岛消失、边界圆润，但两类交界处的狭窄结构也被一并抹平；
- 训练点较少时，你会清楚看到「K 太大 → 整片区域被多数类吞并」的欠拟合征兆；
- 试着把查询点从密集区拖向两类的空隙：圆圈半径会明显膨胀才能凑齐 $K$ 个邻居，投票也随即变得摇摆——「邻居有多远、多可信」本身就是一张免费的置信度地图。`,
      markdownEn: `The visualization plane is tiled with red and blue training points. As you drag the query point:

- A circle centered on it encloses exactly $K$ training points; the chosen neighbors light up with lines to the query point, and a side panel shows the vote tally per class;
- The whole plane is pre-colored as decision regions: each background color answers "which class would a query point placed here get?";
- Turn K down and the boundary grows jagged edges and isolated islands — territories carved out by lone noise points; turn K up and the islands vanish, the boundary smooths over, but the narrow structures along the class frontier get erased with them;
- With few training points you can clearly watch underfitting emerge: "K too large → entire regions swallowed by the majority class";
- Drag the query point from a dense zone into the gap between classes: the circle must inflate noticeably to collect $K$ neighbors and the vote turns wobbly — "how far, how trustworthy" the neighbors are is itself a free confidence map.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "knn-explorer",
      markdown:
        "在 KNN 邻域实验室中：先拖动查询点在平面里游走，观察圆的半径如何随邻居被逐个吸入而变化、票条如何在你越过邻居的瞬间翻转；然后保持查询点不动，缓慢拉动 K 滑块，紧盯决策边界从针刺状锯齿逐渐融化成平滑曲线，注意边界上「小孤岛」恰好消失的那一刻——那是方差与偏差交接的位置；最后切换到数据更混杂的数据集，体会噪声邻域里 K 偏大的投票反而更稳。",
      markdownEn:
        "In the KNN Neighborhood Lab: first drag the query point around the plane and watch the circle's radius jump each time a new neighbor is captured, and the vote bar flip the instant you cross one; then park the query point and slowly drag the K slider, keeping your eyes on the decision boundary melting from spiky sawtooth into a smooth curve — note the exact moment the tiny islands along the boundary vanish, for that is where variance hands off to bias; finally switch to a noisier, more intermixed dataset and feel why a larger K votes more reliably in a noisy neighborhood.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

def minkowski(a, b, p=2):
    # 闵可夫斯基距离族: p=1 曼哈顿, p=2 欧氏
    return np.sum(np.abs(a - b) ** p) ** (1.0 / p)

class KNNClassifier:
    def fit(self, X, y):
        # 惰性学习: 训练只是把数据存下来
        self.X = np.asarray(X, dtype=float)
        self.y = np.asarray(y)
        # 标准化: 防止大量级特征垄断距离
        self.mu = self.X.mean(axis=0)
        self.sigma = self.X.std(axis=0) + 1e-12
        self.Xs = (self.X - self.mu) / self.sigma
        return self

    def _neighbors(self, x, k):
        xs = (np.asarray(x, dtype=float) - self.mu) / self.sigma
        # 一次算出到所有训练样本的距离, 取最小的 k 个
        dists = np.linalg.norm(self.Xs - xs, axis=1)
        idx = np.argsort(dists)[:k]
        return idx, dists[idx]

    def predict(self, X, k=5):
        preds = []
        for x in np.atleast_2d(X):
            idx, nd = self._neighbors(x, k)
            votes = {}
            for i, d in zip(idx, nd):
                # 距离加权投票: 越近的邻居票权越大
                votes[self.y[i]] = votes.get(self.y[i], 0.0) + 1.0 / (d + 1e-8)
            preds.append(max(votes, key=votes.get))
        return np.array(preds)

rng = np.random.default_rng(0)
X = np.vstack([rng.normal(0, 1, (60, 2)), rng.normal(3, 1, (60, 2))])
y = np.array([0] * 60 + [1] * 60)
model = KNNClassifier().fit(X, y)
print("predict [[1.5,1.5],[3.5,2.5]] ->", model.predict([[1.5, 1.5], [3.5, 2.5]], k=7))
\`\`\`

> 实际项目用 \`sklearn.neighbors.KNeighborsClassifier(n_neighbors=7, weights="distance")\`；大数据量时改 \`algorithm="ball_tree"\` 或换近似最近邻库（FAISS、Annoy、HNSW），并记得把 \`StandardScaler\` 放进 Pipeline，防止验证集信息泄漏。`,
      markdownEn: `\`\`\`python
import numpy as np

def minkowski(a, b, p=2):
    # Minkowski family: p=1 Manhattan, p=2 Euclidean
    return np.sum(np.abs(a - b) ** p) ** (1.0 / p)

class KNNClassifier:
    def fit(self, X, y):
        # Lazy learning: training just stores the data
        self.X = np.asarray(X, dtype=float)
        self.y = np.asarray(y)
        # Standardize: stop big-scale features from dominating the distance
        self.mu = self.X.mean(axis=0)
        self.sigma = self.X.std(axis=0) + 1e-12
        self.Xs = (self.X - self.mu) / self.sigma
        return self

    def _neighbors(self, x, k):
        xs = (np.asarray(x, dtype=float) - self.mu) / self.sigma
        # Distance to every training sample at once, keep the k smallest
        dists = np.linalg.norm(self.Xs - xs, axis=1)
        idx = np.argsort(dists)[:k]
        return idx, dists[idx]

    def predict(self, X, k=5):
        preds = []
        for x in np.atleast_2d(X):
            idx, nd = self._neighbors(x, k)
            votes = {}
            for i, d in zip(idx, nd):
                # Distance-weighted vote: closer neighbors get more weight
                votes[self.y[i]] = votes.get(self.y[i], 0.0) + 1.0 / (d + 1e-8)
            preds.append(max(votes, key=votes.get))
        return np.array(preds)

rng = np.random.default_rng(0)
X = np.vstack([rng.normal(0, 1, (60, 2)), rng.normal(3, 1, (60, 2))])
y = np.array([0] * 60 + [1] * 60)
model = KNNClassifier().fit(X, y)
print("predict [[1.5,1.5],[3.5,2.5]] ->", model.predict([[1.5, 1.5], [3.5, 2.5]], k=7))
\`\`\`

> In real projects use \`sklearn.neighbors.KNeighborsClassifier(n_neighbors=7, weights="distance")\`; on large data switch to \`algorithm="ball_tree"\` or an approximate nearest-neighbor library (FAISS, Annoy, HNSW), and put \`StandardScaler\` inside a Pipeline to avoid leaking validation statistics.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **以图搜图与推荐召回**：把图片、商品、用户分别编码成嵌入向量，用余弦相似度找 K 个最近邻完成「相似商品」「相似人脸」召回——现代推荐系统召回层的主力仍是这一套路。
- **检索增强生成（RAG）**：把文档切块嵌入向量库，提问时检索最相近的若干段落喂给大模型，本质就是一次 KNN 查询。
- **异常检测**：正常样本附近密集、异常点孤立，用「到第 k 个近邻的距离」作为异常分数（k-NN distance），无需任何标签。
- **缺失值填补与冷启动**：新商品没有销量数据时，用特征近邻的历史行为做初始估计；KNN 回归也是标准的缺失值插补手段。
- **注意事项**：原始高维特征先降维或学习度量（Metric Learning / 深度嵌入）；样本量大时用近似最近邻（ANN）索引换取速度；类别不平衡时投票需按频率或距离加权，否则多数类垄断判决。`,
      markdownEn: `- **Reverse image search and recommendation recall**: encode images, items, and users into embedding vectors, then retrieve the K nearest neighbors by cosine similarity for "similar items" or "similar faces" recall — still the workhorse of modern recommender recall layers.
- **Retrieval-Augmented Generation (RAG)**: chunk documents into a vector store; at question time, retrieve the most similar passages and feed them to the LLM — one KNN query, in essence.
- **Anomaly detection**: normal samples crowd together while anomalies stand isolated, so the "distance to the k-th nearest neighbor" serves as an anomaly score (k-NN distance) requiring no labels at all.
- **Missing-value imputation and cold start**: a brand-new item with no sales history gets initial estimates from the behavior of its feature-space neighbors; KNN regression is a standard imputation tool.
- **Caveats**: raw high-dimensional features must first be reduced or fed through learned metrics (Metric Learning / deep embeddings); at scale, use approximate nearest-neighbor (ANN) indexes to buy speed; under class imbalance, weight votes by frequency or distance, or the majority class monopolizes every decision.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "knn-q1",
          question: "为什么说 KNN 是「惰性学习（lazy learning）」？",
          options: [
            "因为它训练速度慢，能偷懒就偷懒",
            "因为训练阶段几乎不计算，只是存下数据，所有计算都推迟到预测时",
            "因为它不需要任何数据",
            "因为它总是预测多数类",
          ],
          correctIndex: 1,
          explanation:
            "KNN 的 fit 只是保存样本，没有参数拟合；每次预测才现场计算距离并找近邻。因此新数据可即时生效，但预测开销大。",
        },
        {
          id: "knn-q2",
          question: "其他条件不变，把 K 从 1 增大到很大的过程中，模型行为如何变化？",
          options: [
            "方差升高、偏差降低，边界越来越复杂",
            "方差降低、偏差升高，边界从锯齿状变平滑",
            "方差和偏差同时升高",
            "训练误差降为零",
          ],
          correctIndex: 1,
          explanation:
            "K=1 时每个噪声点都能划定领地，决策边界对局部扰动极敏感（高方差）；K 增大后邻域平均稀释了噪声，边界平滑但细节被抹掉（高偏差），这正是偏差-方差权衡。",
        },
        {
          id: "knn-q3",
          question: "为什么使用 KNN 前必须先做特征归一化/标准化？",
          options: [
            "因为距离公式只对 0 到 1 之间的数有定义",
            "因为量级大的特征会在距离中占绝对主导，其他特征形同虚设",
            "因为 KNN 要求特征必须服从高斯分布",
            "因为不标准化就无法计算投票",
          ],
          correctIndex: 1,
          explanation:
            "KNN 完全依赖距离度量。若一个特征取值在千位量级、另一个在十分位量级，欧氏距离几乎只由前者决定。归一化让每个特征公平参与距离计算；KNN 并不要求高斯分布。",
        },
      ],
      quizEn: [
        {
          id: "knn-q1",
          question: "Why is KNN called \"lazy learning\"?",
          options: [
            "Because training is slow, so it slacks off whenever possible",
            "Because the training phase does almost no computation — it just stores the data, deferring all work to prediction time",
            "Because it needs no data at all",
            "Because it always predicts the majority class",
          ],
          correctIndex: 1,
          explanation:
            "KNN's fit merely saves the samples; no parameters are fitted. Distances are computed on the spot at each prediction. That lets new data take effect instantly, but makes prediction expensive.",
        },
        {
          id: "knn-q2",
          question: "Holding everything else fixed, how does the model behave as K grows from 1 to very large?",
          options: [
            "Variance rises, bias falls, and the boundary keeps growing more complex",
            "Variance falls, bias rises, and the boundary goes from jagged to smooth",
            "Variance and bias both rise",
            "The training error drops to zero",
          ],
          correctIndex: 1,
          explanation:
            "At K=1 every noise point claims its own territory, so the boundary is hypersensitive to local perturbations (high variance); larger K dilutes noise by neighborhood averaging — the boundary smooths out but detail is erased (high bias). That is the bias-variance trade-off at work.",
        },
        {
          id: "knn-q3",
          question: "Why must you normalize/standardize features before using KNN?",
          options: [
            "Because the distance formula is only defined for numbers between 0 and 1",
            "Because a feature with a large magnitude will dominate the distance, rendering the other features useless",
            "Because KNN requires features to follow a Gaussian distribution",
            "Because votes cannot be computed without normalization",
          ],
          correctIndex: 1,
          explanation:
            "KNN depends entirely on the distance metric. If one feature lives in the thousands and another in the tenths, Euclidean distance is decided almost single-handedly by the former. Normalization lets every feature contribute fairly to the distance; KNN never required Gaussian features.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "KNN 用最近 $k$ 个邻居投票（分类）或平均（回归）做预测：$\\hat{y}=\\arg\\max_c\\sum_{x_i\\in N_k(x)}\\mathbb{1}[y_i=c]$，训练阶段只存数据，属惰性学习。",
        "K 是唯一旋钮：小 K 高方差、边界锯齿；大 K 高偏差、边界平滑；用交叉验证选择。",
        "距离度量（欧氏/曼哈顿/闵可夫斯基/余弦）决定「近」的含义，必须先归一化；嵌入检索常用余弦。",
        "维度灾难使近邻距离趋于一致（$r\\approx(k/n)^{1/d}$ 揭示样本量随维度指数增长），高维先降维或用学习到的嵌入。",
        "KD-tree、Ball-tree 与 ANN 索引（FAISS/HNSW）解决近邻查找效率，是 RAG 与推荐系统的底座。",
      ],
      itemsEn: [
        "KNN predicts by voting (classification) or averaging (regression) over the $k$ nearest neighbors: $\\hat{y}=\\arg\\max_c\\sum_{x_i\\in N_k(x)}\\mathbb{1}[y_i=c]$; training only stores data — lazy learning.",
        "K is the only knob: small K → high variance, jagged boundary; large K → high bias, smooth boundary; pick it by cross-validation.",
        "The metric (Euclidean/Manhattan/Minkowski/cosine) defines what \"near\" means — normalize first, always; cosine dominates embedding retrieval.",
        "The curse of dimensionality flattens neighbor distances (from $r\\approx(k/n)^{1/d}$, data needs grow exponentially with dimension), so reduce dimensions or use learned embeddings before KNN in high-D.",
        "KD-trees, ball-trees, and ANN indexes (FAISS/HNSW) make neighbor search fast enough to power RAG and recommender systems.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "KNN 与核密度估计同属「用邻域做非参数估计」的思想家族——KNN 固定邻居数让半径自适应，KDE 固定半径让邻居数自适应；它与 K-means 共享「距离即相似」的前提，也共享归一化与维度灾难的约束。在向量检索时代，理解 KNN 就是理解 RAG 与推荐召回的底层机制。",
      markdownEn:
        "KNN and kernel density estimation belong to the same \"estimate locally, non-parametrically\" family — KNN fixes the neighbor count and lets the radius adapt, KDE fixes the radius and lets the neighbor count adapt. It shares K-means' premise that distance equals similarity, along with the same obligations around normalization and the curse of dimensionality. In the vector-retrieval era, understanding KNN means understanding the substrate of RAG and recommender recall.",
      relatedNodes: ["math-vector-matrix", "ml-kmeans", "ml-pca"],
      relatedCourses: ["k-means", "linear-regression"],
    },
  ],
};
