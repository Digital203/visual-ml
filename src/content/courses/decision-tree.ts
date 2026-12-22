import type { Course } from "@/lib/types";

export const decisionTreeCourse: Course = {
  slug: "decision-tree",
  moduleId: "classical",
  order: 3,
  title: "Decision Tree",
  titleZh: "决策树",
  tagline: "像二十问游戏一样递归地划分特征空间",
  taglineEn: "Partition the feature space recursively, like a game of twenty questions",
  description:
    "理解决策树如何通过信息增益或基尼不纯度选择分裂特征，逐步把特征空间切成矩形区域，以及为什么集成方法让它更强大。",
  descriptionEn:
    "Understand how a decision tree picks splitting features via information gain or Gini impurity, carving the feature space into rectangular regions step by step — and why ensembles make it far more powerful.",
  difficulty: "beginner",
  estimatedMinutes: 30,
  nodeIds: ["ml-decision-tree"],
  prerequisites: ["math-probability"],
  widgets: ["tree-splitter", "nn-playground"],
  accent: "#0e8a7d",
  glyph: "⑂",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "理解决策树如何通过一系列 if-else 问题把特征空间递归划分为矩形区域。",
        "掌握熵与基尼不纯度的定义，并能用它们计算一次分裂的好坏（信息增益）。",
        "说明决策树为什么容易过拟合，以及预剪枝、后剪枝与随机森林如何缓解。",
        "能对小型数据集手动计算一次最优分裂。",
      ],
      itemsEn: [
        "Understand how a decision tree recursively partitions the feature space into rectangular regions through a series of if-else questions.",
        "Master the definitions of entropy and Gini impurity, and use them to score a split (information gain).",
        "Explain why decision trees overfit easily, and how pre-pruning, post-pruning, and random forests mitigate this.",
        "Hand-compute one optimal split on a small dataset.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要决策树？",
      markdown: `很多现实数据的决策逻辑天然是**分层条件判断**：

> 如果患者年龄 > 50 岁，且血压偏高 → 进入高风险组；否则若家族史阳性且胆固醇高 → 中风险组……

决策树正是把这种逻辑直接学出来的模型：

- **可解释性强**：一张树状图就是模型的全部，规则可直接读给医生、审核员听；
- **无需特征缩放**：只比较阈值，对量纲不敏感；
- **天然处理混合类型**：数值特征与类别特征都能用；
- **非线性与交互**：能自动捕捉「年龄大**且**血压高」这类交互，无需人工交叉特征。

它是随机森林、梯度提升树等工业界强力集成方法的**基本单元**，也是理解「递归划分」思想的起点。`,
      markdownEn: `Much real-world decision logic is naturally **hierarchical conditional branching**:

> If the patient is older than 50 and has high blood pressure → high-risk group; otherwise, if family history is positive and cholesterol is high → medium-risk group…

A decision tree is a model that learns exactly this kind of logic directly:

- **Highly interpretable**: the tree diagram is the entire model; the rules can be read verbatim to a doctor or an auditor.
- **No feature scaling needed**: only thresholds are compared, so units are irrelevant.
- **Handles mixed types natively**: works with both numeric and categorical features.
- **Non-linearity and interactions**: automatically captures interactions like "old age **and** high blood pressure" without manual cross features.

It is the **basic building block** of powerful industrial ensembles such as random forests and gradient-boosted trees, and the starting point for understanding recursive partitioning.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把决策树想成玩「二十问」游戏：每问一个**是/否**问题（如「花瓣长度 ≤ 2.45 吗？」），根据回答把数据分成两拨，再对每拨继续提问，直到每拨样本足够「纯」。

**核心问题：如何挑选下一个问题？**

直觉上，要选择那个能让分出来的两拨**各自尽可能纯**的问题。一棵树的价值在于每次分裂之后，不确定性下降了多少——这个「不确定性」用**熵**或**基尼不纯度**来度量，下降量叫**信息增益（Information Gain）**。

几何上，在二维特征空间里，每次形如 $x_j \\le t$ 的分裂都是一条**平行于坐标轴的直线**，把当前区域切成两半；最终的每个叶子节点就是轴对齐矩形。这也是为什么决策树形成的边界是台阶状、由水平竖直线段围成的。`,
      markdownEn: `Think of a decision tree as a game of twenty questions: each **yes/no** question (e.g. "is petal length ≤ 2.45?") splits the data into two groups, then each group is questioned further until its samples are pure enough.

**The core question: how do you choose the next question?**

Intuitively, pick the question that makes **each resulting group as pure as possible**. A tree's value lies in how much uncertainty drops after each split — this "uncertainty" is measured by **entropy** or **Gini impurity**, and the drop is called **Information Gain**.

Geometrically, in a 2-D feature space every split of the form $x_j \\le t$ is a **straight line parallel to a coordinate axis**, cutting the current region in two; each leaf ends up as an axis-aligned rectangle. That is why decision-tree boundaries are staircase-shaped, enclosed by horizontal and vertical segments.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**节点（Node）/ 叶子（Leaf）**：内部节点保存分裂条件；叶子保存预测值（多数类或均值）。",
        "**熵（Entropy）**：$H(S) = -\\sum_k p_k \\log_2 p_k$。纯节点的熵为 0，两类各半时为 1。",
        "**基尼不纯度（Gini Impurity）**：$G(S) = 1 - \\sum_k p_k^2$。计算更快，是 CART 的默认指标。",
        "**信息增益（Information Gain）**：$IG = H(S) - \\frac{|S_L|}{|S|}H(S_L) - \\frac{|S_R|}{|S|}H(S_R)$，衡量一次分裂让不确定性减少了多少。",
        "**递归分裂**：在候选特征和阈值中贪心搜索使增益最大的切分，直至达到停止条件（最大深度、最小叶子样本数、纯节点等）。",
        "**剪枝（Pruning）**：预剪枝（限制深度/样本数）或后剪枝（先长满再剪掉弱的枝）来防止过拟合。",
      ],
      itemsEn: [
        "**Node / Leaf**: internal nodes store the split condition; leaves store the prediction (majority class or mean).",
        "**Entropy**: $H(S) = -\\sum_k p_k \\log_2 p_k$. A pure node has entropy 0; a 50/50 two-class node has entropy 1.",
        "**Gini Impurity**: $G(S) = 1 - \\sum_k p_k^2$. Faster to compute and the default criterion of CART.",
        "**Information Gain**: $IG = H(S) - \\frac{|S_L|}{|S|}H(S_L) - \\frac{|S_R|}{|S|}H(S_R)$, measuring how much a split reduces uncertainty.",
        "**Recursive splitting**: greedily search candidate features and thresholds for the split with maximum gain, until a stopping condition is met (max depth, minimum samples per leaf, pure nodes, etc.).",
        "**Pruning**: pre-pruning (limit depth / sample counts) or post-pruning (grow fully, then cut weak branches) to prevent overfitting.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 不纯度度量

设节点 $S$ 中第 $k$ 类样本的比例为 $p_k$。

**信息熵**来源于信息论（香农）：

$$H(S) = -\\sum_{k=1}^{K} p_k \\log_2 p_k$$

- 若 $S$ 中仅有一类，$p=(1,0,\\dots)$，$H = 0$（纯）；
- 若二分类 $p = (0.5, 0.5)$，$H = 1$ bit（最不纯）。

**基尼不纯度**有概率解释：从 $S$ 中随机抽两个样本，若按各类比例独立抽样，它们**类别不同**的概率就是

$$G(S) = \\sum_{k} p_k (1 - p_k) = 1 - \\sum_{k} p_k^2$$

两种度量性质相似：纯节点为 0，均匀分布时最大；基尼只需乘法、计算更快，二者选谁通常影响很小。

### 2. 最优分裂的贪心搜索

对候选分裂「特征 $j$ 且阈值 $t$」，把节点分为

$$S_L = \\{(x, y) \\in S : x_j \\le t\\}, \\qquad S_R = S \\setminus S_L$$

**信息增益**定义为

$$IG(S, j, t) = H(S) - \\frac{|S_L|}{|S|} H(S_L) - \\frac{|S_R|}{|S|} H(S_R)$$

算法在每层遍历所有特征和所有可能阈值（对连续特征通常是相邻取值的均值），选 $\\arg\\max_{j,t} IG$。由于全局最优树是 NP-hard 的，这种**贪心 + 递归**只能找到局部最优，但实践中已很有效。

### 3. 过拟合与剪枝

一棵不限制深度的树可以一直分裂到每个叶子只剩一个样本，这时训练误差为 0，却记住了噪声。控制手段包括：

- **预剪枝**：限制 \`max_depth\`、\`min_samples_leaf\`、\`min_impurity_decrease\`；
- **后剪枝**：代价复杂度剪枝 $R_\\alpha(T) = R(T) + \\alpha |T|$，在经验误差与叶子数之间折中；
- **集成**：随机森林通过 Bagging 降方差，梯度提升通过串行拟合残差降偏差——这是实际使用决策树最主要的方式。`,
      markdownEn: `### 1. Impurity measures

Let $p_k$ be the fraction of class $k$ samples in node $S$.

**Information entropy** comes from information theory (Shannon):

$$H(S) = -\\sum_{k=1}^{K} p_k \\log_2 p_k$$

- If $S$ contains a single class, $p=(1,0,\\dots)$, then $H = 0$ (pure);
- For binary classification with $p = (0.5, 0.5)$, $H = 1$ bit (maximally impure).

**Gini impurity** has a probabilistic reading: draw two samples from $S$ by sampling each class independently in proportion to its share — the probability they have **different classes** is

$$G(S) = \\sum_{k} p_k (1 - p_k) = 1 - \\sum_{k} p_k^2$$

The two measures behave similarly: 0 for a pure node, maximal for a uniform distribution; Gini needs only multiplications and is faster, and the choice between them usually matters little.

### 2. Greedy search for the best split

For a candidate split "feature $j$ with threshold $t$", the node divides into

$$S_L = \\{(x, y) \\in S : x_j \\le t\\}, \\qquad S_R = S \\setminus S_L$$

**Information gain** is defined as

$$IG(S, j, t) = H(S) - \\frac{|S_L|}{|S|} H(S_L) - \\frac{|S_R|}{|S|} H(S_R)$$

At each level the algorithm sweeps all features and all candidate thresholds (for continuous features, typically the midpoints between adjacent values) and picks $\\arg\\max_{j,t} IG$. Since the globally optimal tree is NP-hard, this **greedy + recursive** scheme only finds a local optimum, yet works well in practice.

### 3. Overfitting and pruning

An unrestricted tree can split until every leaf holds a single sample: training error hits 0, but the model has memorized the noise. Controls include:

- **Pre-pruning**: limit \`max_depth\`, \`min_samples_leaf\`, \`min_impurity_decrease\`;
- **Post-pruning**: cost-complexity pruning $R_\\alpha(T) = R(T) + \\alpha |T|$, trading empirical error against the number of leaves;
- **Ensembles**: random forests cut variance via Bagging; gradient boosting cuts bias by sequentially fitting residuals — the dominant way decision trees are used in practice.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `第一层分裂把平面切成左右两半（例如「花瓣长度 ≤ 2.45」）；第二次分裂在选中的那一半里再水平或竖直切一刀；如此反复。

- **树结构**（自上而下的节点）与**特征空间划分**（自左向右的坐标图）是一一对应的：树中每条从根到叶的路径都对应平面的一个矩形区域。
- 若两个叶子预测不同类别，它们之间的分界线就是由这些水平/竖直线段拼成的台阶状边界。
- 正是这种「轴对齐矩形」的划分方式解释了决策树的优点（可解释、不需归一化）与缺点（对斜向边界逼近效率低、单棵树方差大）。`,
      markdownEn: `The first-level split cuts the plane into a left and a right half (say "petal length ≤ 2.45"); the second split makes another horizontal or vertical cut inside the chosen half; and so on.

- The **tree structure** (nodes top-down) and the **feature-space partition** (coordinate plot left-to-right) correspond one-to-one: each root-to-leaf path in the tree maps to one rectangular region of the plane.
- If two leaves predict different classes, the boundary between them is the staircase assembled from these horizontal/vertical segments.
- This axis-aligned rectangular partitioning is exactly what explains the tree's strengths (interpretable, no normalization needed) and its weaknesses (inefficient at approximating diagonal boundaries, high variance for a single tree).`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "tree-splitter",
      markdown:
        "在决策树分裂实验室中拖动分裂阈值（或直接点击散点图）：实时看父节点不纯度如何分解为两个子节点的加权不纯度、信息增益如何随阈值变化。切换到 Entropy 准则再做一遍——两种准则找到的最优分裂通常一致。点击「跳到最优分裂」看算法穷举后的答案。",
      markdownEn:
        "In the decision-tree split lab, drag the split threshold (or click directly on the scatter plot): watch in real time how the parent node's impurity decomposes into the weighted impurity of its two children, and how information gain varies with the threshold. Switch to the Entropy criterion and repeat — the best split found by the two criteria is usually the same. Click \"jump to the best split\" to see the algorithm's exhaustive-search answer.",
    },
    {
      id: "experiment-playground",
      kind: "experiment",
      title: "Extension · 延伸实验：神经网络 vs 决策树",
      widget: "nn-playground",
      markdown:
        "在 Neural Network Playground 的 XOR 数据集上用 sigmoid 激活训练网络，对比决策树对同一数据的矩形划分——两者都能解决 XOR，但边界的形状截然不同。",
      markdownEn:
        "Train a network with sigmoid activation on the XOR dataset in Neural Network Playground, and compare against the decision tree's rectangular partition of the same data — both solve XOR, but the boundary shapes are completely different.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `下面用最少的代码实现「熵」、「信息增益」与一个简单树节点的分裂选择（教学版，未包含剪枝）：

\`\`\`python
import numpy as np
from collections import Counter

def entropy(y):
    """y: 标签数组, 计算熵"""
    counts = Counter(y)
    n = len(y)
    return -sum((c / n) * np.log2(c / n) for c in counts.values())

def information_gain(x, y, threshold):
    """特征 x 以 threshold 切分后的信息增益"""
    left = x <= threshold
    right = ~left
    if left.sum() == 0 or right.sum() == 0:
        return 0.0
    n = len(y)
    return entropy(y) - (left.sum() / n) * entropy(y[left]) \\
                      - (right.sum() / n) * entropy(y[right])

def best_split(X, y):
    best = (None, None, -1)
    for j in range(X.shape[1]):
        values = np.unique(X[:, j])
        for t in (values[:-1] + values[1:]) / 2:   # 相邻值中点
            gain = information_gain(X[:, j], y, t)
            if gain > best[2]:
                best = (j, t, gain)
    return best  # (特征索引, 阈值, 增益)

# 用 iris 数据集演示
from sklearn.datasets import load_iris
X, y = load_iris(return_X_y=True)
j, t, gain = best_split(X, y)
print(f"最佳分裂: 特征 {j}, 阈值 {t:.3f}, 信息增益 {gain:.3f}")
\`\`\`

> 实际项目请使用 \`sklearn.tree.DecisionTreeClassifier\`（CART，默认用基尼不纯度），并配合 \`max_depth\` 等参数控制复杂度，或使用 \`RandomForestClassifier\` / \`GradientBoostingClassifier\`。`,
      markdownEn: `Below is a minimal implementation of "entropy", "information gain", and split selection for a simple tree node (teaching version, no pruning):

\`\`\`python
import numpy as np
from collections import Counter

def entropy(y):
    """y: array of labels; compute the entropy"""
    counts = Counter(y)
    n = len(y)
    return -sum((c / n) * np.log2(c / n) for c in counts.values())

def information_gain(x, y, threshold):
    """Information gain of splitting feature x at threshold"""
    left = x <= threshold
    right = ~left
    if left.sum() == 0 or right.sum() == 0:
        return 0.0
    n = len(y)
    return entropy(y) - (left.sum() / n) * entropy(y[left]) \\
                      - (right.sum() / n) * entropy(y[right])

def best_split(X, y):
    best = (None, None, -1)
    for j in range(X.shape[1]):
        values = np.unique(X[:, j])
        for t in (values[:-1] + values[1:]) / 2:   # midpoint of adjacent values
            gain = information_gain(X[:, j], y, t)
            if gain > best[2]:
                best = (j, t, gain)
    return best  # (feature index, threshold, gain)

# demo on the iris dataset
from sklearn.datasets import load_iris
X, y = load_iris(return_X_y=True)
j, t, gain = best_split(X, y)
print(f"Best split: feature {j}, threshold {t:.3f}, information gain {gain:.3f}")
\`\`\`

> In real projects use \`sklearn.tree.DecisionTreeClassifier\` (CART, Gini impurity by default), control complexity with parameters such as \`max_depth\`, or use \`RandomForestClassifier\` / \`GradientBoostingClassifier\`.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **临床决策支持**：用可读的规则树构建分级诊疗或风险分层模型，医生可逐条审核逻辑。
- **生物信息学与组学**：基因表达谱的决策树 / 随机森林用于疾病亚型分类、生物标志物筛选。
- **反欺诈与风控**：规则透明、可审计的树模型被广泛用于信贷评分卡与交易风险识别。
- **表格数据主流**：在结构化表格数据上，梯度提升树（XGBoost、LightGBM、CatBoost）常是性能最强的模型之一。
- **特征重要性分析**：基于树的特征重要性（或 SHAP）帮助研究者发现关键变量。
- **局限**：单棵树高方差、对训练数据扰动敏感，对斜向非线性边界表示不够紧凑，通常需要集成与正则化。`,
      markdownEn: `- **Clinical decision support**: readable rule trees build triage or risk-stratification models whose logic physicians can audit line by line.
- **Bioinformatics and omics**: decision trees / random forests on gene expression profiles are used for disease subtype classification and biomarker screening.
- **Fraud detection and risk control**: transparent, auditable tree models are widely used in credit scorecards and transaction risk scoring.
- **Mainstream for tabular data**: on structured tabular data, gradient-boosted trees (XGBoost, LightGBM, CatBoost) are often among the strongest models.
- **Feature importance analysis**: tree-based feature importances (or SHAP) help researchers find the key variables.
- **Limitations**: a single tree has high variance and is sensitive to perturbations of the training data; it represents diagonal non-linear boundaries inefficiently, so ensembles and regularization are usually needed.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "dt-q1",
          question: "一个二分类节点中正负样本各占 50%，它的熵（以 2 为底）等于？",
          options: ["0", "0.5", "1", "2"],
          correctIndex: 2,
          explanation:
            "H = −(0.5·log₂0.5 + 0.5·log₂0.5) = −(0.5·(−1) + 0.5·(−1)) = 1 bit。这是二分类情况下熵的最大值。",
        },
        {
          id: "dt-q2",
          question: "信息增益衡量的是什么？",
          options: [
            "分裂后两个子节点的样本数量",
            "分裂前后节点不纯度（熵）的减少量",
            "树的深度",
            "模型的测试准确率",
          ],
          correctIndex: 1,
          explanation:
            "IG = H(父) − 加权平均的 H(子)。增益越大，说明这次分裂越能降低不确定性，因此越被优先选择。",
        },
        {
          id: "dt-q3",
          question: "关于决策树，下列说法正确的是？",
          options: [
            "深度不受限制时，单棵决策树在训练集上可以达到接近零的错误率，但这意味着严重过拟合",
            "决策树对特征量纲非常敏感，必须先标准化",
            "决策树无法处理特征之间的交互作用",
            "决策树的叶节点一定是唯一的单个样本",
          ],
          correctIndex: 0,
          explanation:
            "不剪枝的树可以记住训练集每个点（零训练误差）但泛化差；决策树只比较阈值，不需要归一化；它能捕捉特征交互；叶子通常包含若干样本，由最大深度/最小样本数等控制。",
        },
      ],
      quizEn: [
        {
          id: "dt-q1",
          question: "A binary-classification node has positive and negative samples in a 50/50 split. What is its entropy (base 2)?",
          options: ["0", "0.5", "1", "2"],
          correctIndex: 2,
          explanation:
            "H = −(0.5·log₂0.5 + 0.5·log₂0.5) = −(0.5·(−1) + 0.5·(−1)) = 1 bit. This is the maximum possible entropy for a binary node.",
        },
        {
          id: "dt-q2",
          question: "What does information gain measure?",
          options: [
            "The sample counts of the two child nodes after the split",
            "The reduction in node impurity (entropy) from before to after the split",
            "The depth of the tree",
            "The model's test accuracy",
          ],
          correctIndex: 1,
          explanation:
            "IG = H(parent) − the sample-weighted average of H(children). The larger the gain, the better the split reduces uncertainty, so it is preferred.",
        },
        {
          id: "dt-q3",
          question: "Which statement about decision trees is correct?",
          options: [
            "With unlimited depth, a single decision tree can reach near-zero error on the training set, but that means severe overfitting",
            "Decision trees are very sensitive to feature scales and require standardization first",
            "Decision trees cannot capture interactions between features",
            "A leaf node of a decision tree must always contain exactly one sample",
          ],
          correctIndex: 0,
          explanation:
            "An unpruned tree can memorize every training point (zero training error) yet generalize poorly; decision trees only compare thresholds and need no normalization; they can capture feature interactions; leaves typically hold several samples, controlled by max depth / minimum sample counts and similar parameters.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "决策树通过贪心地选择使不纯度下降最大的分裂（特征 + 阈值），递归地划分特征空间。",
        "熵 $H=-\\sum p_k\\log_2 p_k$ 与基尼 $1-\\sum p_k^2$ 是两种常用不纯度度量，对应信息增益与基尼增益。",
        "单棵树易过拟合、方差大；剪枝与集成（随机森林、梯度提升）是实际使用方式。",
        "决策树天然可解释、无需特征缩放，但轴对齐划分对某些边界不够紧凑。",
      ],
      itemsEn: [
        "A decision tree recursively partitions the feature space by greedily choosing the split (feature + threshold) that reduces impurity the most.",
        "Entropy $H=-\\sum p_k\\log_2 p_k$ and Gini $1-\\sum p_k^2$ are the two common impurity measures, giving rise to information gain and Gini gain respectively.",
        "A single tree overfits easily and has high variance; pruning and ensembles (random forests, gradient boosting) are the practical way to use them.",
        "Decision trees are inherently interpretable and need no feature scaling, but axis-aligned partitions are inefficient for some boundaries.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "决策树是不纯度、信息论与贪心算法的交汇点。下一步可以了解随机森林（Bagging 方差降低）与梯度提升（残差拟合），以及模型评估中的交叉验证。",
      markdownEn:
        "Decision trees sit where impurity measures, information theory, and greedy algorithms meet. Next, look into random forests (variance reduction via Bagging) and gradient boosting (residual fitting), plus cross-validation in model evaluation.",
      relatedNodes: [
        "math-probability",
        "ml-random-forest",
        "ml-gradient-boosting",
        "ml-model-evaluation",
      ],
    },
  ],
};
