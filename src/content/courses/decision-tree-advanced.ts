import type { Course } from "@/lib/types";

export const decisionTreeAdvancedCourse: Course = {
  slug: "decision-tree-advanced",
  moduleId: "classical",
  order: 203,
  title: "CART, Pruning & Overfitting",
  titleZh: "CART、剪枝与过拟合控制",
  tagline: "把决策树从玩具变成工具：分裂准则、停止与剪枝",
  taglineEn: "From toy to tool: split criteria, stopping rules and pruning",
  description:
    "在决策树基础上深入 CART 的完整工程形态：基尼与信息增益/增益比的取舍、连续特征的分裂搜索、预剪枝与代价复杂度后剪枝，以及单棵树高方差的根源与对策。",
  descriptionEn:
    "Go deeper into CART's full engineering form on top of the decision-tree basics: choosing between Gini, information gain and gain ratio, splitting on continuous features, pre-pruning versus cost-complexity post-pruning, and why a single tree is a high-variance model — plus what to do about it.",
  difficulty: "intermediate",
  estimatedMinutes: 35,
  nodeIds: [],
  prerequisites: ["decision-tree"],
  widgets: ["tree-splitter"],
  accent: "#0e8a7d",
  glyph: "✂",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "比较基尼不纯度、信息熵/信息增益与增益比的定义和性格差异，说明 CART 为什么默认用基尼。",
        "掌握连续特征的分裂方法：排序后扫描相邻切点，把无限候选压缩为 $d-1$ 个评估点。",
        "理解预剪枝（max_depth、min_samples_leaf 等）与后剪枝（代价复杂度 $R_\\alpha(T)$、CCP）两种过拟合控制手段的机制与代价。",
        "能从偏差-方差角度解释「一棵树长得越深越拟合噪声」，并说明为什么这个高方差恰好是森林类方法的前提。",
        "在分裂实验室中拖动阈值，亲手验证不纯度分解曲线与贪心选择的次优性。",
      ],
      itemsEn: [
        "Compare the definitions and temperaments of Gini impurity, entropy/information gain, and gain ratio, and explain why CART defaults to Gini.",
        "Master continuous-feature splitting: sort once, scan adjacent cut points, and compress infinitely many candidates into $d-1$ evaluations.",
        "Understand the mechanics and costs of both overfitting controls: pre-pruning (max_depth, min_samples_leaf, ...) and post-pruning (cost-complexity $R_\\alpha(T)$, CCP).",
        "Explain from a bias-variance standpoint why a deeper tree chases noise, and why that very high variance is the prerequisite for forest-style methods.",
        "Drag thresholds in the split lab to verify impurity-decomposition curves and the sub-optimality of greedy choices with your own eyes.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么还要深挖决策树？",
      markdown: `会「画流程图」只是决策树的入门形态。真正让 CART 成为工业级工具的是围绕它的三套工程机制，而这三套恰好都写着「过拟合」三个字：

- **不纯度选错了，树就长歪**：信息增益偏爱取值多的特征（把样本按「身份证号」分开增益最大，却毫无意义），增益比、基尼各有矫正方式。分裂准则决定树的每一步走向，是模型的价值观。
- **树天生往过拟合长**：只要不加限制，递归会一直分裂到每片叶子只剩一个样本——训练误差为零，测试误差惊人。停止与剪枝是树与生俱来的刹车系统。
- **单棵树方差极高**：换一小批训练数据，换一种分裂顺序，长出的树可能面目全非。理解这一高方差的本源，才能理解随机森林与提升法为什么有效——它们都是对同一棵树的「再教育」。

此外，连续特征如何进树、缺失值怎么办、剪枝系数怎么选，这些问题不解决，决策树永远停在玩具阶段。这一课把 CART 从「会讲」带到「能用」。`,
      markdownEn: `Drawing a flowchart is only decision-tree kindergarten. What turns CART into an industrial tool is the trio of engineering mechanisms wrapped around it — and all three are stamped with the word "overfitting":

- **Pick the wrong impurity and the tree grows crooked**: information gain favors features with many distinct values (splitting by ID number maximizes gain yet means nothing); gain ratio and Gini correct this in different ways. The split criterion steers every step of growth — it is the model's value system.
- **Trees grow toward overfitting by nature**: left unchecked, recursion splits until every leaf holds a single sample — zero training error, startling test error. Stopping and pruning are the tree's built-in brake system.
- **A single tree has brutal variance**: resample the training data slightly, reorder the splits, and the tree that emerges may be unrecognizable. Understand the source of that variance and you understand why random forests and boosting work — both are "re-education" of the very same tree.

Add unanswered questions — how continuous features enter a tree, missing values, choosing the pruning coefficient — and CART never leaves toy status. This course carries CART from "can explain it" to "can ship it".`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把建树想成「切蛋糕大赛」：每刀必须沿着某根特征轴横切一刀，目标是让切出来的两块各自越「纯」越好。

**贪心是唯一的生存策略**。最优切法要枚举所有可能的树形，数量随特征数指数爆炸；CART 的妥协是每一步只问「眼下这一刀切哪里最赚」，切完就不再回头。代价是可能错过全局更优的组合——第一刀看似平庸、却为后三刀铺路的选择，贪心看不见。分裂实验室里信息增益曲线的局部峰值，就是贪心「次优但够用」的直观证据。

**分裂准则是评分表**。基尼像「随机抽两块碰巧同口味的概率」，熵像「口味信息的混乱度」，二者几乎处处单调同向；实践中基尼略快（无需算对数）且结果几乎一样，这是 CART 选它的原因。信息增益的老毛病是偏爱碎切：把蛋糕按「盘子编号」切成一万块，每块绝对纯，但毫无意义——增益比用分裂信息把这种作弊稀释掉。

**剪枝是「宁缺毋滥」的悔棋机制**。先把树长到很大（甚至过拟合），再从叶子往上问：「删掉你这个子树，训练损失只涨一点点，但复杂度省下一大块，值吗？」当「复杂度的计价汇率」$\\alpha$ 调高，越来越多的边缘小枝被剪掉。预剪枝则是提前喊停——便宜，但一刀切下去可能误杀后面本来有用的分裂；后剪枝见过整棵树再回头删，信息更全，代价是要多算一次交叉验证。`,
      markdownEn: `Think of tree building as a "cake-cutting contest": every cut must run straight along one feature axis, and the goal is for the two pieces to each come out as "pure" as possible.

**Greed is the only survivable strategy.** The optimal cut plan means enumerating every possible tree shape — an exponentially exploding count in the number of features. CART's compromise: at each step ask only "where is the best cut right now", and never revisit. The price is missing globally better combinations — a first cut that looks mediocre yet sets up the next three is invisible to a greedy eye. The local humps on the information-gain curve in the split lab are direct visual proof of this "second-best but good enough".

**The split criterion is the scorecard.** Gini is like "the chance two random bites share a flavor"; entropy is like "how muddled the flavor information is"; the two move monotonically together nearly everywhere. In practice Gini is slightly faster (no logarithms) and gives near-identical results — hence CART's choice. Information gain's old vice is loving confetti: slice the cake into ten thousand pieces by "plate number" and every piece is perfectly pure yet perfectly meaningless — gain ratio dilutes that cheating with split information.

**Pruning is a take-back mechanism that prefers less to worse.** Grow the tree large (even overfit), then work upward from the leaves asking: "Delete your subtree — training loss rises only a mite while complexity drops by a chunk; worth it?" Turn up the "exchange rate on complexity", $\\alpha$, and more peripheral twigs get trimmed. Pre-pruning shouts stop earlier — cheap, but one blanket rule can kill splits that would have paid off later; post-pruning sees the whole tree before deleting, so it has more information, at the cost of one extra cross-validation pass.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**CART（Classification And Regression Tree）**：二叉递归二分框架，既能分类（基尼）也能回归（MSE）。每个内部节点是「特征 $j$ 是否 $\\le t$」的二问。",
        "**基尼 vs 熵 vs 增益比**：基尼 $G=1-\\sum_k p_k^2$ 与熵 $H=-\\sum_k p_k\\log_2 p_k$ 极近似；信息增益偏爱高基数特征，增益比用分裂熵归一作为矫正。",
        "**连续特征分裂**：对该特征取值排序，只在相邻取值的中点处评估分裂，复杂度 $O(n\\log n)$；回归树同样按「方差下降」扫描这些切点。",
        "**预剪枝（Pre-pruning）**：max_depth、min_samples_split、min_samples_leaf、max_leaf_nodes 等超参在生长时就设限。便宜有效，但短视，可能错杀「先变差后变好」的分裂。",
        "**后剪枝 / 代价复杂度剪枝（Post-pruning / CCP）**：先长大树，再按 $R_\\alpha(T)=R(T)+\\alpha|T|$ 自底向上删除「性价比」不足的子树，$\\alpha$ 由交叉验证选。sklearn 的 \`cost_complexity_pruning_path\` 直接给出候选序列。",
        "**高方差的本源**：每次分裂是离散决策，数据的小扰动会改变第一刀位置，之后整棵子树面目全非——树是不连续决策边界的典型。",
      ],
      itemsEn: [
        "**CART (Classification And Regression Tree)**: a binary, recursive-bisection framework that does both classification (Gini) and regression (MSE). Every internal node is a two-way test, \"is feature $j$ at most threshold $t$?\".",
        "**Gini vs entropy vs gain ratio**: Gini $G=1-\\sum_k p_k^2$ and entropy $H=-\\sum_k p_k\\log_2 p_k$ are extremely close; plain information gain favors high-cardinality features, and gain ratio corrects that by normalizing with split entropy.",
        "**Continuous-feature splitting**: sort the feature's values and evaluate splits only at midpoints between adjacent values, complexity $O(n\\log n)$; regression trees scan the same cut points by variance reduction.",
        "**Pre-pruning**: hyperparameters such as max_depth, min_samples_split, min_samples_leaf, max_leaf_nodes impose limits during growth. Cheap and effective, but myopic — it can kill splits that get worse before getting better.",
        "**Post-pruning / cost-complexity pruning (CCP)**: grow a big tree, then prune bottom-up by $R_\\alpha(T)=R(T)+\\alpha|T|$, removing subtrees whose \"value for money\" falls short; choose $\\alpha$ by cross-validation. sklearn's \`cost_complexity_pruning_path\` emits the candidate sequence directly.",
        "**Source of high variance**: every split is a discrete decision; a small data perturbation shifts the first cut, and the entire subtree beneath then fails to line up — trees are the textbook example of discontinuous decision boundaries.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 分裂准则：基尼、熵与增益比

节点 $t$ 的类别分布为 $p_k = \\frac{n_k}{n_t}$。基尼不纯度与熵分别为

$$G(t) = 1 - \\sum_{k=1}^{K} p_k^2, \\qquad H(t) = -\\sum_{k=1}^{K} p_k \\log_2 p_k$$

按子节点加权做不纯度分解，得分裂的「增益」：

$$\\Delta = I(t) - \\frac{n_L}{n_t} I(t_L) - \\frac{n_R}{n_t} I(t_R)$$

CART 分类用基尼（选 $\\Delta G$ 最大），ID3/C4.5 用熵。信息增益偏向多取值特征的原因是：把 $n$ 个样本切成 $n$ 个单例时子不纯度严格为零；增益比 $\\Delta H / H_{\\text{split}}$ 用按分支大小计的分裂熵惩罚这种碎切。

### 2. 基尼是熵的一阶近似

对 $-\\ln p$ 在 $p=1$ 处做泰勒展开并取一阶项：$-\\ln p \\approx 1 - p$。把它代入熵的表达式，就把熵「线性化」成了基尼：

$$H(t) = -\\sum_k p_k \\ln p_k \\;\\approx\\; \\sum_k p_k (1 - p_k) = 1 - \\sum_k p_k^2 = G(t)$$

严格地，由 $-\\log_2 p \\ge 1 - p$（当且仅当 $p=1$ 取等）逐项加权求和可得单边界

$$G(t) \\;\\le\\; H(t) \\quad (\\text{熵取以 } 2 \\text{ 为底})$$

两者在同一位置取最大值（均匀分布）、在同一位置趋零（单一类独占），曲率比约为常数 $1 : \\frac{1}{\\ln 2}$。数值上二者对同一分裂的排序极少分歧——这是「换准则几乎不改树」的原因，也是 sklearn 允许互换的原因。

### 3. 数值例子：一维三类的基尼下降

设父节点 10 个样本，类别分布 $(6,3,1)$，父基尼 $G = 1 - (0.6^2 + 0.3^2 + 0.1^2) = 1 - 0.46 = 0.54$。

- 切法 A 分成 $(4,1,0)$ 与 $(2,2,1)$：子基尼 $G_A^1 = 1-\\frac{16+1}{25} = 0.32$，$G_A^2 = 1-\\frac{4+4+1}{25} = 0.72$，加权 $\\frac{5}{10}(0.32)+\\frac{5}{10}(0.72)=0.52$，增益 $0.02$；
- 切法 B 分成 $(6,0,0)$ 与 $(0,3,1)$：$G_B^1 = 0$，$G_B^2 = 1-\\frac{9+1}{16} = 0.375$，加权 $\\frac{6}{10}(0)+\\frac{4}{10}(0.375)=0.15$，增益 $0.39$。

贪心算法选 B。同一组数据用熵计算，结论方向一致。

### 4. 代价复杂度剪枝

对树 $T$，记 $R(T)$ 为叶子上的加权误判率（或回归误差），$|T|$ 为叶子数：

$$R_\\alpha(T) = R(T) + \\alpha \\, |T|, \\quad \\alpha \\ge 0$$

对每个内部节点 $t$，「保留子树 $T_t$」与「把 $t$ 变叶子」的性价比为

$$\\alpha_{\\text{eff}}(t) = \\frac{R(t) - R(T_t)}{|T_t| - 1}$$

每次删除 $\\alpha_{\\text{eff}}$ 最小的节点，得到一列嵌套子树 $T_0 \\supset T_1 \\supset \\dots$，再用交叉验证从中挑测试误差最低的一棵。$\\alpha$ 越大越偏向单棵树桩——这正是复杂度旋钮的严格版本。

### 5. 偏差-方差视角

决策边界关于训练集是**不连续**函数：数据动一点，第一刀的排序可能翻转，整棵树随之重构，故单棵树 $\\mathrm{Var}$ 巨大；深度 $D$ 每加一层，叶数最多翻倍、叶内样本减半，模型容量指数膨胀，偏差继续小降而方差急剧上涨。降低方差的标准答案是平均：$\\bar{f}(x)=\\frac{1}{B}\\sum_b f_b(x)$ 可把方差压到 $\\rho\\sigma^2$ 量级（见随机森林一课），或用正则化/剪枝直接限制容量。`,
      markdownEn: `### 1. Split criteria: Gini, entropy, gain ratio

Node $t$ has class distribution $p_k = \\frac{n_k}{n_t}$. Gini impurity and entropy are

$$G(t) = 1 - \\sum_{k=1}^{K} p_k^2, \\qquad H(t) = -\\sum_{k=1}^{K} p_k \\log_2 p_k$$

Weighting children's impurity gives a split's "gain":

$$\\Delta = I(t) - \\frac{n_L}{n_t} I(t_L) - \\frac{n_R}{n_t} I(t_R)$$

CART classification uses Gini (maximize $\\Delta G$); ID3/C4.5 use entropy. Information gain favors high-cardinality features because splitting $n$ samples into $n$ singletons drives child impurity strictly to zero; the gain ratio $\\Delta H / H_{\\text{split}}$ penalizes such confetti cuts by the split entropy weighted by branch sizes.

### 2. Gini is the first-order approximation of entropy

Taylor-expand $-\\ln p$ at $p=1$ and keep the first-order term: $-\\ln p \\approx 1 - p$. Substituting it into the entropy expression "linearizes" entropy into Gini:

$$H(t) = -\\sum_k p_k \\ln p_k \\;\\approx\\; \\sum_k p_k (1 - p_k) = 1 - \\sum_k p_k^2 = G(t)$$

Rigorously, the bound $-\\log_2 p \\ge 1 - p$ (with equality only at $p=1$), weighted and summed term by term, yields the one-sided bound

$$G(t) \\;\\le\\; H(t) \\quad (\\text{entropy in base } 2)$$

Both peak at the uniform distribution and both vanish when a single class dominates, with a curvature ratio that is a constant ($1 : \\frac{1}{\\ln 2}$). Numerically the two rank candidate splits identically in almost every situation — which is why "swapping criteria barely changes the tree" and why sklearn lets you interchange them.

### 3. A numerical example: Gini decrease on 1-D, three classes

Take a parent with 10 samples, class counts $(6,3,1)$: parent Gini $G = 1 - (0.6^2 + 0.3^2 + 0.1^2) = 1 - 0.46 = 0.54$.

- Split A yields $(4,1,0)$ and $(2,2,1)$: child Ginis $G_A^1 = 1-\\frac{16+1}{25} = 0.32$ and $G_A^2 = 1-\\frac{4+4+1}{25} = 0.72$; weighted $\\frac{5}{10}(0.32)+\\frac{5}{10}(0.72)=0.52$; gain $0.02$.
- Split B yields $(6,0,0)$ and $(0,3,1)$: $G_B^1 = 0$ and $G_B^2 = 1-\\frac{9+1}{16} = 0.375$; weighted $\\frac{6}{10}(0)+\\frac{4}{10}(0.375)=0.15$; gain $0.39$.

Greedy picks B. Re-running the same numbers with entropy agrees on the ranking.

### 4. Cost-complexity pruning

For tree $T$, let $R(T)$ be the weighted misclassification rate on the leaves (or the regression error) and $|T|$ the leaf count:

$$R_\\alpha(T) = R(T) + \\alpha \\, |T|, \\quad \\alpha \\ge 0$$

For each internal node $t$, the value-for-money of "keeping subtree $T_t$" versus "turning $t$ into a leaf" is

$$\\alpha_{\\text{eff}}(t) = \\frac{R(t) - R(T_t)}{|T_t| - 1}$$

Repeatedly delete the node with the smallest $\\alpha_{\\text{eff}}$, producing a nested sequence of subtrees $T_0 \\supset T_1 \\supset \\dots$, then pick the one with the lowest cross-validated test error. Large $\\alpha$ leans toward a bare stump — the rigorous version of the complexity knob.

### 5. The bias-variance view

A decision boundary is a **discontinuous** function of the training set: nudge the data slightly and the ordering behind the first cut can flip, rebuilding the whole tree, so a single tree's $\\mathrm{Var}$ is huge. Each extra level of depth $D$ at most doubles the leaf count and halves samples per leaf — capacity balloons exponentially, bias ticks down while variance rockets. The standard variance antidote is averaging: $\\bar{f}(x)=\\frac{1}{B}\\sum_b f_b(x)$ pushes variance down to the $\\rho\\sigma^2$ scale (see the random-forest lesson), or regularization/pruning caps capacity directly.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `分裂实验室在一维数轴上铺红蓝样本。你可以反复做三件事来验证本课的核心论断：

- **拖阈值**：数轴下方画出「子节点加权基尼 / 熵」随阈值变化的曲线，两个局部低谷清晰可见；贪心选择的是全局最低点，而它未必是整棵树的最优第一刀——把样本分布改成「中间稀疏、两端成簇」，你会看到增益曲线的双峰陷阱。
- **换准则**：在基尼与熵之间切换，注意曲线的形状几乎同步缩放，最低点位置基本不动——这是「基尼 ≈ 熵的一阶近似」的直接画面。
- **加噪声**：在类边界附近随机撒几个异类点，观察最优切点如何被单个点拖着走；再把同一组数据里换掉一两个噪声点，最优切点大幅漂移——单棵树高方差的微观演示。`,
      markdownEn: `The split lab lays red and blue samples on a 1-D number line. Three repeated actions let you verify this course's core claims:

- **Drag the threshold**: below the axis, curves of child-weighted Gini / entropy versus threshold appear, with two visible local dips; greedy picks the global minimum, which need not be the best first cut for the whole tree — switch to a "sparse middle, clustered ends" distribution and watch the twin-peak trap emerge on the gain curve.
- **Swap criteria**: toggle between Gini and entropy and notice the curves rescale almost in lockstep while the minimizer barely moves — "Gini ≈ first-order approximation of entropy" made visible.
- **Inject noise**: scatter a few minority points near the class boundary and watch the optimal cut get dragged around by a single point; swap one or two noise points in the same dataset and the optimal cut drifts dramatically — a microscopic demo of a single tree's high variance.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "tree-splitter",
      markdown:
        "在决策树分裂实验室里：先左右拖动分裂阈值，盯住父/子节点纯度条与下方基尼、熵两条曲线的起伏，理解「不纯度分解」如何变成可优化的目标；然后把阈值停在两个局部低谷之一，对比它与全局最优切点的增益差距，体会贪心的短视；最后切换到重叠更重的数据集，把最大深度从 1 逐步加到 5，观察树如何从「一刀切的粗规则」细化成「为个别样本量身定做」的碎规则——训练分一路狂降而泛化分先升后掉的那个拐点，就是剪枝要回到的位置。",
      markdownEn:
        "In the Decision Tree Split Lab: first drag the split threshold left and right, keeping your eyes on the parent/child purity bars and the Gini and entropy curves undulating below, and feel how impurity decomposition becomes an optimizable objective; then park the threshold at one of the two local dips and compare its gain against the global-optimum cut to experience greediness at work; finally switch to a heavily overlapping dataset and raise max depth from 1 to 5 step by step, watching the tree refine from \"one blunt rule\" into \"tailor-made scraps for individual samples\" — the inflection where training score dives while generalization first rises then falls is exactly where pruning aims to return.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

def gini(y):
    # 基尼不纯度: 1 - Σ p_k²
    if len(y) == 0:
        return 0.0
    _, cnt = np.unique(y, return_counts=True)
    p = cnt / len(y)
    return 1.0 - np.sum(p ** 2)

def best_split(X, y):
    # 对所有特征排序, 只在相邻取值中点处试切
    best = (None, None, np.inf)
    n = len(y)
    for j in range(X.shape[1]):
        order = np.argsort(X[:, j])
        xs, ys = X[order, j], y[order]
        for i in range(n - 1):
            if xs[i] == xs[i + 1]:
                continue  # 相同取值之间切不开, 跳过
            t = (xs[i] + xs[i + 1]) / 2
            left, right = ys[: i + 1], ys[i + 1:]
            score = (len(left) * gini(left) + len(right) * gini(right)) / n
            if score < best[2]:
                best = (j, t, score)
    return best

def build(X, y, depth=0, max_depth=3, min_leaf=5):
    # 预剪枝: 深度/样本数限制; 否则贪心生长
    classes, cnt = np.unique(y, return_counts=True)
    node = {"pred": classes[cnt.argmax()]}
    if depth >= max_depth or len(y) < 2 * min_leaf or len(classes) == 1:
        return node
    j, t, score = best_split(X, y)
    if j is None or score > gini(y) - 1e-12:
        return node  # 没有增益就不切
    m = X[:, j] <= t
    node.update(feature=j, thr=t,
                left=build(X[m], y[m], depth + 1, max_depth, min_leaf),
                right=build(X[~m], y[~m], depth + 1, max_depth, min_leaf))
    return node

def predict_one(node, x):
    while "feature" in node:
        node = node["left"] if x[node["feature"]] <= node["thr"] else node["right"]
    return node["pred"]

rng = np.random.default_rng(0)
X = np.vstack([rng.normal(0, 1, (150, 2)), rng.normal(3, 1, (150, 2))])
y = np.array([0] * 150 + [1] * 150)
idx = rng.permutation(len(y)); X, y = X[idx], y[idx]
Xtr, ytr, Xte, yte = X[:240], y[:240], X[240:], y[240:]
for d in (1, 3, 8, None):
    tree = build(Xtr, ytr, max_depth=99 if d is None else d)
    f = lambda x: predict_one(tree, x)
    tr = np.mean([f(x) == t for x, t in zip(Xtr, ytr)])
    te = np.mean([f(x) == t for x, t in zip(Xte, yte)])
    print(f"max_depth={str(d):>4}  train acc={tr:.3f}  test acc={te:.3f}")
\`\`\`

> 实际使用 \`sklearn.tree.DecisionTreeClassifier\`：预剪枝调 \`max_depth / min_samples_leaf / ccp_alpha\`；后剪枝用 \`cost_complexity_pruning_path(X, y)\` 拿到候选 \`alphas\`，逐个拟合并交叉验证后选最小误差不饱和前的最小树。同一段代码把 \`gini\` 换成方差即可得到回归树。`,
      markdownEn: `\`\`\`python
import numpy as np

def gini(y):
    # Gini impurity: 1 - Σ p_k²
    if len(y) == 0:
        return 0.0
    _, cnt = np.unique(y, return_counts=True)
    p = cnt / len(y)
    return 1.0 - np.sum(p ** 2)

def best_split(X, y):
    # Sort each feature, try cuts only at midpoints between adjacent values
    best = (None, None, np.inf)
    n = len(y)
    for j in range(X.shape[1]):
        order = np.argsort(X[:, j])
        xs, ys = X[order, j], y[order]
        for i in range(n - 1):
            if xs[i] == xs[i + 1]:
                continue  # no gap between equal values, skip
            t = (xs[i] + xs[i + 1]) / 2
            left, right = ys[: i + 1], ys[i + 1:]
            score = (len(left) * gini(left) + len(right) * gini(right)) / n
            if score < best[2]:
                best = (j, t, score)
    return best

def build(X, y, depth=0, max_depth=3, min_leaf=5):
    # Pre-prune: depth/sample caps; otherwise grow greedily
    classes, cnt = np.unique(y, return_counts=True)
    node = {"pred": classes[cnt.argmax()]}
    if depth >= max_depth or len(y) < 2 * min_leaf or len(classes) == 1:
        return node
    j, t, score = best_split(X, y)
    if j is None or score > gini(y) - 1e-12:
        return node  # no gain, don't split
    m = X[:, j] <= t
    node.update(feature=j, thr=t,
                left=build(X[m], y[m], depth + 1, max_depth, min_leaf),
                right=build(X[~m], y[~m], depth + 1, max_depth, min_leaf))
    return node

def predict_one(node, x):
    while "feature" in node:
        node = node["left"] if x[node["feature"]] <= node["thr"] else node["right"]
    return node["pred"]

rng = np.random.default_rng(0)
X = np.vstack([rng.normal(0, 1, (150, 2)), rng.normal(3, 1, (150, 2))])
y = np.array([0] * 150 + [1] * 150)
idx = rng.permutation(len(y)); X, y = X[idx], y[idx]
Xtr, ytr, Xte, yte = X[:240], y[:240], X[240:], y[240:]
for d in (1, 3, 8, None):
    tree = build(Xtr, ytr, max_depth=99 if d is None else d)
    f = lambda x: predict_one(tree, x)
    tr = np.mean([f(x) == t for x, t in zip(Xtr, ytr)])
    te = np.mean([f(x) == t for x, t in zip(Xte, yte)])
    print(f"max_depth={str(d):>4}  train acc={tr:.3f}  test acc={te:.3f}")
\`\`\`

> In practice use \`sklearn.tree.DecisionTreeClassifier\`: pre-prune with \`max_depth / min_samples_leaf / ccp_alpha\`; for post-pruning call \`cost_complexity_pruning_path(X, y)\` to get candidate \`alphas\`, fit and cross-validate each, then keep the smallest tree before the error stops improving. Swap \`gini\` for variance in the same code to get a regression tree.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **风控与评分卡**：银行与保险用浅层 CART（深度 2–4）做规则挖掘与准入策略：「年龄 < 25 且 近 3 月申请次数 > 5 → 拒绝」，每条路径都能直接写成合规文档里的业务规则。
- **医疗决策支持**：临床路径天然是if-else 树；剪枝后的紧凑树可以印在急诊分诊卡片上，而深度模型难以过审。
- **特征工程挖掘机**：GBDT 时代之前的经典玩法——把（剪枝）决策树的每条叶子路径转成 one-hot 特征喂给线性模型（Facebook 2014 的 GBDT+LR 广告 CTR 方案），让树负责找交互、线性模型负责平滑。
- **可解释报表**：树结构直接导出「哪些人群在哪些条件下表现如何」，是向业务方交付模型的最短路径。
- **注意事项**：单棵树永远记得「先问要不要剪」——默认不限深度的 sklearn 树在噪声数据上几乎必然过拟合；类别特征基数极高时先做频次编码或目标编码，防止多取值偏置卷土重来；需要更高精度时，直接跳到随机森林与梯度提升，它们本质上就是「会管理过拟合的树」。`,
      markdownEn: `- **Risk control and scorecards**: banks and insurers mine rules with shallow CART (depth 2–4): "age < 25 AND applications in last 3 months > 5 → decline". Every path lifts straight into a business rule in the compliance binder.
- **Clinical decision support**: care pathways are if-else trees by birth; a pruned, compact tree fits on an ER triage card where a deep model would never pass review.
- **Feature-engineering excavator**: the classic pre-GBDT play — turn each pruned-tree leaf path into a one-hot feature for a linear model (Facebook's 2014 GBDT+LR ad-CTR system): trees hunt interactions, the linear model smooths them.
- **Explainable reporting**: the tree structure exports directly as "which segments behave how under which conditions" — the shortest road to a business-facing model.
- **Caveats**: with a single tree, always ask "should I prune first" — sklearn's unlimited-depth default is almost guaranteed to overfit noisy data; high-cardinality categoricals need frequency or target encoding first, or multi-value bias returns; when you need more accuracy, jump straight to random forests and gradient boosting — they are trees with overfitting management built in.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "dta-q1",
          question: "为什么信息增益（不加修正的熵减）不适合直接用于选择高基数特征（如用户 ID）的分裂？",
          options: [
            "因为高基数特征计算太慢",
            "因为把样本切成大量单例时子节点不纯度为零、增益最大，但这种分裂毫无泛化意义",
            "因为熵无法处理数值型特征",
            "因为 ID 特征的基尼不纯度更高",
          ],
          correctIndex: 1,
          explanation:
            "信息增益对「碎切」没有惩罚：n 个单例叶子的加权不纯度严格为 0，增益被推到最大。增益比用分裂信息归一、CART 改用对取值数不敏感的基尼，都是对这一偏置的矫正。",
        },
        {
          id: "dta-q2",
          question: "代价复杂度剪枝目标 R_α(T) = R(T) + α|T| 中，α 增大时剪枝后的树会怎样？",
          options: [
            "变得更复杂、叶子更多",
            "变得更简单、叶子更少，极端时只剩树桩",
            "形状不变，只是预测值缩放",
            "训练误差一定下降",
          ],
          correctIndex: 1,
          explanation:
            "α 是复杂度的计价汇率：α 越大，每个叶子「值钱」越多，删除子树越划算，最终保留的叶子越少；α→∞ 时只剩根节点。最优 α 由交叉验证在嵌套剪枝序列上选出。",
        },
        {
          id: "dta-q3",
          question: "关于预剪枝与后剪枝，下列说法最准确的是？",
          options: [
            "预剪枝见过完整树再做决定，因此总是优于后剪枝",
            "后剪枝先长大树再自底向上删除低收益子树，信息更充分但需要额外验证开销；预剪枝便宜但可能错杀有后效的分裂",
            "两者完全等价，随便用哪个",
            "sklearn 的 DecisionTreeClassifier 默认做代价复杂度剪枝",
          ],
          correctIndex: 1,
          explanation:
            "预剪枝（max_depth 等）在分裂前设限，可能砍掉「先变差后变好」的有用分支；CCP 后剪枝在全树长完后按 α_eff 从底部删起，决策依据更完整，代价是要在验证集上评估剪枝序列。sklearn 默认不剪枝（ccp_alpha=0）。",
        },
      ],
      quizEn: [
        {
          id: "dta-q1",
          question: "Why is uncorrected information gain (raw entropy reduction) unsuitable for choosing splits on high-cardinality features such as user IDs?",
          options: [
            "Because high-cardinality features are too slow to compute",
            "Because cutting samples into many singletons makes child impurity zero and gain maximal, yet such a split generalizes not at all",
            "Because entropy cannot handle numeric features",
            "Because ID features have higher Gini impurity",
          ],
          correctIndex: 1,
          explanation:
            "Information gain does not punish confetti cuts: with n singleton leaves the weighted child impurity is exactly 0, so gain is pushed to its ceiling. Gain ratio normalizes by split information, and CART's Gini is insensitive to value count — both correct this bias.",
        },
        {
          id: "dta-q2",
          question: "In the cost-complexity pruning objective R_α(T) = R(T) + α|T|, what happens to the pruned tree as α grows?",
          options: [
            "It becomes more complex, with more leaves",
            "It becomes simpler, with fewer leaves, shrinking to a stump in the limit",
            "Its shape is unchanged; only the predictions rescale",
            "The training error is guaranteed to drop",
          ],
          correctIndex: 1,
          explanation:
            "α is the exchange rate on complexity: the larger α, the more each leaf is \"worth\", the more profitable it is to delete subtrees, and the fewer leaves survive; as α→∞ only the root remains. The optimal α is chosen by cross-validation along the nested pruning sequence.",
        },
        {
          id: "dta-q3",
          question: "Which statement about pre-pruning versus post-pruning is most accurate?",
          options: [
            "Pre-pruning decides after seeing the full tree, so it always beats post-pruning",
            "Post-pruning grows the full tree first and deletes low-value subtrees bottom-up — better informed but needs extra validation cost; pre-pruning is cheap but may kill splits that pay off later",
            "They are exactly equivalent; pick either",
            "sklearn's DecisionTreeClassifier performs cost-complexity pruning by default",
          ],
          correctIndex: 1,
          explanation:
            "Pre-pruning (max_depth etc.) caps splits before they happen and can chop branches that would get worse before getting better; CCP post-pruning works bottom-up by α_eff after the whole tree exists, so its decisions are better informed, at the cost of evaluating the pruning path on validation data. sklearn does not prune by default (ccp_alpha=0).",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "CART = 二叉递归二分 + 基尼（分类）/方差（回归）贪心分裂；连续特征排序后只需在 $n-1$ 个中点切点中搜索。",
        "基尼与熵一阶近似、排序几乎一致；信息增益偏爱高基数特征，增益比与基尼是两种矫正。",
        "单棵树高方差源于分裂的不连续性：数据微扰会翻转第一刀并重构全树；深度每加一层容量翻倍。",
        "刹车有两套：预剪枝（max_depth、min_samples_leaf……）便宜但短视；代价复杂度后剪枝 $R_\\alpha(T)=R(T)+\\alpha|T|$ 信息更全，$\\alpha$ 用交叉验证选。",
        "树的高方差与可解释性并存：浅剪枝树交付规则，深树的方差交给森林与提升法去驯服。",
      ],
      itemsEn: [
        "CART = binary recursive bisection + greedy splits on Gini (classification) / variance (regression); continuous features need only the $n-1$ midpoint cut candidates after sorting.",
        "Gini and entropy are first-order approximations of each other and rank splits almost identically; plain information gain favors high-cardinality features — gain ratio and Gini are the two corrections.",
        "A single tree's high variance stems from discontinuous splits: tiny data nudges flip the first cut and rebuild the tree; capacity doubles with every added level.",
        "Two brake systems: pre-pruning (max_depth, min_samples_leaf, ...) is cheap but myopic; cost-complexity post-pruning $R_\\alpha(T)=R(T)+\\alpha|T|$ is better informed, with $\\alpha$ chosen by cross-validation.",
        "High variance and interpretability coexist in trees: shallow pruned trees ship as rules; the variance of deep trees gets tamed by forests and boosting.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课直接深化 ml-decision-tree 节点：分裂准则、停止与剪枝是从「一棵树」通往「一片森林」的必经之路。随机森林用 Bootstrap + 特征随机子集把高方差平均掉（偏差-方差公式见随机森林一课），梯度提升则反过来利用树的贪心性质在函数空间做下降。代价复杂度剪枝与 L1/L2 正则化同为「在经验风险上加复杂度罚项」的同族思想。",
      markdownEn:
        "This course deepens the ml-decision-tree node directly: split criteria, stopping rules, and pruning are the road from \"one tree\" to \"a whole forest\". Random forests average the high variance away with bootstrap plus random feature subsets (the bias-variance formula lives in the random-forest lesson); gradient boosting instead exploits the tree's greedy nature to descend in function space. Cost-complexity pruning and L1/L2 regularization are kin — both add a complexity penalty to empirical risk.",
      relatedNodes: ["ml-decision-tree", "ml-random-forest", "ml-gradient-boosting", "dl-regularization"],
      relatedCourses: ["decision-tree", "random-forest", "gradient-boosting"],
    },
  ],
};
