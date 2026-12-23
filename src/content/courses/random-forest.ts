import type { Course } from "@/lib/types";

export const randomForestCourse: Course = {
  slug: "random-forest",
  moduleId: "classical",
  order: 204,
  title: "Random Forests & Bagging",
  titleZh: "随机森林与 Bagging",
  tagline: "很多棵高方差小树，投票成一片低方差森林",
  taglineEn: "Many high-variance small trees, voted into a low-variance forest",
  description:
    "理解 Bagging 的方差削减原理：Bootstrap 重采样如何让每棵树看到不同数据、特征随机子集为何进一步去相关、OOB 如何免费评估、特征重要性的正确读法与常见陷阱。",
  descriptionEn:
    "Understand Bagging's variance-reduction principle: how bootstrap resampling gives each tree different data, why random feature subsets decorrelate further, how OOB gives evaluation for free, and how to read feature importance without falling into its traps.",
  difficulty: "intermediate",
  estimatedMinutes: 30,
  nodeIds: ["ml-random-forest"],
  prerequisites: ["decision-tree"],
  widgets: [],
  accent: "#0e8a7d",
  glyph: "⋔",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能推导平均 $n$ 个模型的方差公式 $\\mathrm{Var}(\\bar{X}) = \\rho\\sigma^2 + \\frac{1-\\rho}{n}\\sigma^2$，并解释为什么相关性 $\\rho$ 是不可突破的天花板。",
        "掌握 Bootstrap 重采样的机制，理解「有放回抽样 ≈ 每棵树只见约 63.2% 数据」及其与 $e^{-1}$ 的联系。",
        "解释随机森林在 Bagging 之上再加「特征随机子集」的原因：进一步压低树间相关性，并顺带修复强特征的垄断。",
        "会用 OOB 样本做免费泛化评估与 OOB 重要性置换检验，并知道不纯度重要性的三大陷阱。",
        "知道随机森林适合什么（表格数据、中等规模、快速基线、需要不确定性估计）与不适合什么（超高维稀疏文本、外推、极致精度）。",
      ],
      itemsEn: [
        "Derive the variance of an average of $n$ models, $\\mathrm{Var}(\\bar{X}) = \\rho\\sigma^2 + \\frac{1-\\rho}{n}\\sigma^2$, and explain why the correlation $\\rho$ is an unbreakable ceiling.",
        "Master bootstrap resampling and understand why \"each tree sees about 63.2% of the data\" is tied to $e^{-1}$.",
        "Explain why a random forest adds \"random feature subsets\" on top of Bagging: to push inter-tree correlation down further and, as a side effect, unseat dominant strong features.",
        "Use out-of-bag samples for free generalization estimates and OOB permutation importance, and know the three big traps of impurity-based importance.",
        "Know what random forests suit (tabular data, moderate scale, fast baselines, uncertainty estimates) and what they do not (very high-dimensional sparse text, extrapolation, squeezing out the last decimal of accuracy).",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要随机森林？",
      markdown: `上一课留下的问题很扎眼：一棵深树训练误差漂亮、换批数据就面目全非——**偏差低、方差高**。修复它的最朴素思路是「三个臭皮匠」：让很多人独立判断，再取平均。医生会诊、法庭陪审团、预测市场都在利用同一件事：独立判断的错误会互相抵消。

难点在于「独立」二字：把同一份数据、同一套算法跑一百遍，结果一模一样，平均等于没平均。Breiman 的 Bagging 用两个随机性制造「伪独立性」：

1. **数据随机**：每棵树在 Bootstrap 重采样（有放回抽 $n$ 个）上训练，看到的样本组合各不相同；
2. **特征随机**（随机森林的加成）：每个分裂点只允许从随机一小撮特征里选，弱特征也常有出头机会，树与树的差异进一步拉大。

结果是一棵棵单看都很糟糕的高方差树，投票后得到比任何单树都稳、都准的模型，而且：训练可完全并行、几乎不用调参、自带 OOB 评估、顺手给出特征重要性。在表格数据上，「先跑一个随机森林」至今仍是资深从业者肌肉记忆级的第一反应。`,
      markdownEn: `The previous lesson left a sore spot: a deep tree with gorgeous training error that turns unrecognizable on new data — **low bias, high variance**. The most down-to-earth repair is "many hands make light work": let many independent judges weigh in, then average. Medical boards, court juries, and prediction markets all exploit one fact — independent errors cancel.

The hard word is "independent". Run the same algorithm on the same data a hundred times and you get a hundred identical answers; averaging is a no-op. Breiman's Bagging manufactures pseudo-independence with two doses of randomness:

1. **Data randomness**: each tree trains on a bootstrap resample ($n$ draws with replacement), so no two trees see the same sample mix;
2. **Feature randomness** (the random-forest bonus): each split may choose only from a small random feature subset, giving weak features a fair shot and driving trees further apart.

The result: a forest of individually wretched, high-variance trees that, when they vote, produces a model steadier and more accurate than any single tree — while training fully in parallel, requiring almost no tuning, reporting its own out-of-bag estimate, and volunteering feature importances. On tabular data, "just run a random forest first" remains a veteran's muscle memory.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**平均为什么有效**：让一百个人猜罐子里有多少颗糖。单人猜测天南海北，但把一百个猜测平均，结果往往惊人地接近真实数。原理是：每个人的误差里有「各自倒霉」的随机成分（正负大致对称）和「集体误判」的系统成分。随机成分随人数按 $1/n$ 消解，系统成分则消不掉。翻译成公式：$n$ 个方差 $\\sigma^2$、两两相关 $\\rho$ 的估计取平均，方差是 $\\rho\\sigma^2 + \\frac{1-\\rho}{n}\\sigma^2$。$n$ 越大越好，但**当 $n\\to\\infty$ 时只剩 $\\rho\\sigma^2$**——想突破这堵墙，唯一办法是把 $\\rho$ 压小。

**Bootstrap 是「一人抽签、全场复读」**：从 $n$ 个样本里有放回地抽 $n$ 次，有的样本被抽中三次五次，有的压根没来。没被抽中的样本约占 $36.8\\%$（每个样本单次不被抽中概率 $1-\\frac{1}{n}$，$n$ 次都不中为 $(1-\\frac{1}{n})^n \\to e^{-1}$），这部分「场外观众」就是 OOB 评估的天然测试集——训练时没参与，评估时不用另留。

**特征随机是「防学霸霸榜」**：数据里若有一两个超强特征，Bagging 树下几乎每棵树的第一刀都切它，树与树像双胞胎，相关性 $\\rho$ 居高不下，平均收效有限。限制每次分裂只看 $\\sqrt{d}$ 个特征，强特征时不时被关在门外，矮子里拔将军，其余特征的机会被强行摊匀——树更多样，$\\rho$ 更小，森林方差更低。

**投票方式也讲究**：分类森林取多数票或平均各树类概率（后者更平滑），回归森林直接平均。每棵树的预测都带着自己的偏见，平均之后不确定性（各树预测的散布）还可用作置信区间——这是单棵树给不了的免费赠品。`,
      markdownEn: `**Why averaging works**: have a hundred people guess the candies in a jar. Individual guesses scatter wildly, yet their average is often eerily close. Each person's error mixes a "personal misfortune" component (roughly symmetric around zero) and a "collective blind spot" component. The random part dissolves at rate $1/n$; the systematic part does not dissolve at all. In formulas: averaging $n$ estimators with variance $\\sigma^2$ and pairwise correlation $\\rho$ yields variance $\\rho\\sigma^2 + \\frac{1-\\rho}{n}\\sigma^2$. Bigger $n$ always helps, but **as $n\\to\\infty$ only $\\rho\\sigma^2$ remains** — the only way past that wall is to squeeze $\\rho$ down.

**Bootstrap is "one person draws, everyone repeats"**: draw $n$ times with replacement from $n$ samples — some get picked three or five times, others never show up. The never-picked fraction is about $36.8\\%$ (each sample has probability $1-\\frac{1}{n}$ of being missed once, so missing $n$ draws gives $(1-\\frac{1}{n})^n \\to e^{-1}$). These "sideline spectators" form OOB evaluation's natural test set: absent from training, free to evaluate on.

**Feature randomness stops valedictorians from hogging the podium**: with one or two dominating features, every Bagging tree cuts its first split on the same winner — trees become twins, $\\rho$ stays high, averaging gains little. Restricting each split to $\\sqrt{d}$ random features locks strong features out often enough that the rest get their turn, trees diversify, $\\rho$ shrinks, and the forest's variance drops.

**Voting mechanics matter too**: classification forests use majority vote or averaged class probabilities (smoother); regression forests average directly. Each tree's prediction carries its own bias; after averaging, the spread among trees doubles as an uncertainty estimate — a free gift a single tree cannot offer.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**Bootstrap 重采样**：从训练集有放回抽 $n$ 个样本构成一棵树的数据集；约 $1-1/e \\approx 63.2\\%$ 的样本进入，其余为 OOB。",
        "**Bagging（Bootstrap Aggregating）**：并行训练 $B$ 棵各自过拟合的深树，再投票/平均。策略是「用偏差换方差」——单棵不剪枝的深树方差极高，平均后方差大减。",
        "**特征随机子集（Random subspace）**：随机森林在每个分裂节点只评估随机 $m$ 个特征（分类常取 $m=\\sqrt{d}$，回归取 $m=d/3$），是压 $\\rho$ 的关键加成。",
        "**袋外估计（OOB estimate）**：每棵树只在自己的 Bootstrap 集上训练，用未用到的约 1/3 样本聚合评估，近似留一交叉验证且几乎零成本。",
        "**不纯度重要性（Impurity importance）**：特征在所有树上带来的不纯度下降总和，便宜但有偏——高基数特征天然占优。",
        "**置换重要性（Permutation importance）**：打乱某特征列后看 OOB/验证误差涨多少，直接衡量「预测真依赖它吗」，更可信。",
        "**适用边界**：表格特征、几万到几百万样本、需要免调参基线与不确定性时极佳；超高维稀疏文本、需要外推、需要单调性约束或极致校准时另请高明。",
      ],
      itemsEn: [
        "**Bootstrap resampling**: draw $n$ samples with replacement to form one tree's dataset; about $1-1/e \\approx 63.2\\%$ of samples enter, the rest become OOB.",
        "**Bagging (Bootstrap Aggregating)**: train $B$ individually-overfit deep trees in parallel, then vote/average. The wager is \"trade bias for variance\" — a single unpruned deep tree has brutal variance; averaging tames it.",
        "**Random subspace**: at every split a random forest evaluates only $m$ random features (commonly $m=\\sqrt{d}$ for classification, $m=d/3$ for regression) — the key bonus for crushing $\\rho$.",
        "**Out-of-bag (OOB) estimate**: each tree trains only on its bootstrap set, so the roughly one-third it never saw serves as an aggregated evaluation approximating leave-one-out CV at nearly zero cost.",
        "**Impurity importance**: a feature's total impurity reduction summed over all trees — cheap but biased, since high-cardinality features win by construction.",
        "**Permutation importance**: shuffle one feature column and measure how much OOB/validation error rises, answering \"does the prediction really need it?\" far more honestly.",
        "**Scope**: excellent for tabular features, tens of thousands to millions of rows, tuning-free baselines, and uncertainty; look elsewhere for very high-dimensional sparse text, extrapolation, monotonicity constraints, or fine-grained calibration.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 平均模型的方差

设 $B$ 个基模型预测误差各自方差 $\\mathrm{Var}(f_b) = \\sigma^2$，两两相关 $\\mathrm{Corr}(f_b, f_{b'}) = \\rho\\;(b\\neq b')$。集成取 $\\bar{f} = \\frac{1}{B}\\sum_b f_b$：

$$\\mathrm{Var}(\\bar{f}) = \\frac{1}{B^2}\\left[ \\sum_{b} \\mathrm{Var}(f_b) + \\sum_{b \\neq b'} \\mathrm{Cov}(f_b, f_{b'}) \\right] = \\frac{1}{B^2}\\left[ B\\sigma^2 + B(B-1)\\rho\\sigma^2 \\right]$$

$$= \\rho\\sigma^2 + \\frac{1-\\rho}{B}\\sigma^2$$

三个读法：$B=1$ 时退回 $\\sigma^2$；$\\rho=0$ 时以 $1/B$ 速度下降（独立抽签的理想态）；$B\\to\\infty$ 时**饱和于 $\\rho\\sigma^2$**。树间相关性才是真正的预算上限——这解释了为何随机森林要在 Bootstrap 之上再叠特征随机：目标函数不是「每棵树更准」，而是「树与树更不像」。

### 2. Bootstrap 与 63.2% 法则

单个样本在单次有放回抽样中不被选中的概率为 $1 - \\frac{1}{n}$，$n$ 次独立抽样后仍没被选中的概率

$$\\left(1 - \\frac{1}{n}\\right)^n \\;\\xrightarrow[n\\to\\infty]{}\\; e^{-1} \\approx 0.368$$

所以每棵树平均见到约 $63.2\\%$ 的样本，$36.8\\%$ 留作 OOB。对 $B$ 棵树做多数投票时，把所有 OOB 判定聚合起来，即得到与「对每棵树做一次留出评估」统计等价的泛化估计。

### 3. 集成偏差与「强特征垄断」

集成偏差近似为单树偏差的加权平均，几乎不因平均而恶化——这就是「用偏差换方差」的账本：让单树不剪枝（偏差最低），方差再由集成回收。而树间相关 $\\rho$ 的主要来源是：同一强特征被所有树反复选中。设某特征在每次分裂竞争中的胜出概率为 $q$，限制候选子集大小 $m$ 后胜出概率近似降为 $q' \\approx q \\cdot \\frac{m}{d}$，分裂分布被摊平，$\\rho$ 随之下降。

### 4. OOB 误差与置换重要性

OOB 误差把每个样本 $i$ 的「未见它的那批树」的投票当作预测：

$$\\hat{y}^{\\text{OOB}}(x_i) = \\mathrm{mode}_{b:\\; i \\notin D_b}\\, f_b(x_i)$$

对全部样本平均误判率，即近似 632 留一交叉验证。置换重要性则衡量预测对某列的真实依赖：

$$\\mathrm{Imp}_{\\text{perm}}(j) = \\frac{1}{B}\\sum_b \\Big[ L\\big(y^{\\text{OOB}_b}, f_b(\\tilde{X}^{\\text{OOB}_b}_{-j}, X_{-j}\\text{ shuffled})\\big) - L\\big(y^{\\text{OOB}_b}, f_b(x^{\\text{OOB}_b})\\big) \\Big]$$

打乱列 $j$ 后误差上涨越多，说明模型越依赖它。与之对照的不纯度重要性 $\\mathrm{Imp}_{G}(j) = \\sum_{t: s(t)=j} \\frac{n_t}{n}\\Delta G(t)$ 会被高基数特征虚增，且倾向偏爱树内路径长（噪声容量大）的特征。`,
      markdownEn: `### 1. Variance of an averaged model

Let $B$ base models each have prediction-error variance $\\mathrm{Var}(f_b) = \\sigma^2$ and pairwise correlation $\\mathrm{Corr}(f_b, f_{b'}) = \\rho\\;(b\\neq b')$. For the ensemble $\\bar{f} = \\frac{1}{B}\\sum_b f_b$:

$$\\mathrm{Var}(\\bar{f}) = \\frac{1}{B^2}\\left[ \\sum_{b} \\mathrm{Var}(f_b) + \\sum_{b \\neq b'} \\mathrm{Cov}(f_b, f_{b'}) \\right] = \\frac{1}{B^2}\\left[ B\\sigma^2 + B(B-1)\\rho\\sigma^2 \\right]$$

$$= \\rho\\sigma^2 + \\frac{1-\\rho}{B}\\sigma^2$$

Three readings: at $B=1$ it collapses back to $\\sigma^2$; at $\\rho=0$ it falls at rate $1/B$ (the ideal of independent draws); as $B\\to\\infty$ it **saturates at $\\rho\\sigma^2$**. Inter-tree correlation is the real budget line — which is exactly why random forests stack feature randomness on top of bootstrap: the objective is not "make each tree better" but "make trees less alike".

### 2. Bootstrap and the 63.2% rule

A single sample escapes one draw with probability $1 - \\frac{1}{n}$, so after $n$ independent draws it remains unseen with probability

$$\\left(1 - \\frac{1}{n}\\right)^n \\;\\xrightarrow[n\\to\\infty]{}\\; e^{-1} \\approx 0.368$$

Hence each tree sees about $63.2\\%$ of samples on average and keeps $36.8\\%$ as OOB. Voting across $B$ trees and pooling all OOB verdicts yields a generalization estimate statistically equivalent to "hold out once per tree".

### 3. Ensemble bias and "strong-feature monopoly"

Ensemble bias is roughly a weighted average of single-tree bias and barely worsens under averaging — that is the ledger behind "trade bias for variance": let each tree grow unpruned (bias as low as it goes) and let the ensemble claw back variance. Inter-tree correlation $\\rho$ mostly comes from every tree repeatedly picking the same dominant feature. If that feature wins a split contest with probability $q$, restricting the candidate subset to size $m$ cuts its win rate to about $q' \\approx q \\cdot \\frac{m}{d}$, flattening the split distribution and dragging $\\rho$ down.

### 4. OOB error and permutation importance

OOB error predicts each sample $i$ from only the trees that never saw it:

$$\\hat{y}^{\\text{OOB}}(x_i) = \\mathrm{mode}_{b:\\; i \\notin D_b}\\, f_b(x_i)$$

Averaging the misclassification rate over all samples approximates leave-one-out CV up to the classic 632 correction. Permutation importance measures genuine reliance on a column:

$$\\mathrm{Imp}_{\\text{perm}}(j) = \\frac{1}{B}\\sum_b \\Big[ L\\big(y^{\\text{OOB}_b}, f_b \\text{ with column } j \\text{ of the OOB rows shuffled}\\big) - L\\big(y^{\\text{OOB}_b}, f_b(x^{\\text{OOB}_b})\\big) \\Big]$$

The more error climbs after shuffling column $j$, the more the model leans on it. By contrast, impurity importance $\\mathrm{Imp}_{G}(j) = \\sum_{t: s(t)=j} \\frac{n_t}{n}\\Delta G(t)$ is inflated by high-cardinality features and favors features sitting on long (noise-tolerant) root-to-leaf paths.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `想象屏幕上并排站着一排小树，每棵对同一个查询点投自己的一票：

- 每棵树背后是一小袋 Bootstrap 样本（带重复的采样袋），可以看到不同树袋子里样本的多寡差异，以及同一批样本以不同频率反复出现；
- 单棵树的决策边界扭曲夸张，贴着几个噪声点绕来绕去；把各树边界叠加成投票热力图后，锯齿互相抵消，等概率线变得圆润；
- 集成概率图的「灰度不确定带」（0.5 附近）随树数增加而收窄——各树分歧越小的区域，共识越可靠；
- 关掉特征随机，几乎所有树的第一刀落在同一个强特征上，集成边界与其中一棵几乎无差——相关性 $\\rho$ 高企时平均近乎失效；打开特征随机，首刀特征五花八门，集成显著更稳。`,
      markdownEn: `Picture a row of small trees on screen, each casting its own vote on one query point:

- Behind each tree sits a bag of bootstrap samples (a sampling bag with duplicates); you can see the differing sample mixes per bag and the same samples recurring at different frequencies;
- Any single tree's decision boundary is grotesque, wriggling around a few noise points; overlay the trees' votes into a heat map and the jaggedness cancels, leaving smooth probability contours;
- The ensemble's grey "uncertainty band" near probability 0.5 tightens as trees are added — regions where trees agree are regions to trust;
- Turn feature randomness off and nearly every tree's first cut lands on the same dominant feature; the ensemble boundary is indistinguishable from one lone tree — averaging nears uselessness while $\\rho$ stays high. Turn feature randomness on and first cuts diversify across five different features; the ensemble becomes markedly steadier.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np
from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier

class BaggingForest:
    def __init__(self, n_trees=100, mtry=None, seed=0):
        self.n_trees, self.mtry, self.seed = n_trees, mtry, seed

    def fit(self, X, y):
        rng = np.random.default_rng(self.seed)
        n, d = X.shape
        mtry = self.mtry or int(np.sqrt(d))   # 每次分裂的特征子集大小
        self.X, self.y, self.trees, self.oob = X, y, [], []
        for _ in range(self.n_trees):
            idx = rng.choice(n, n, replace=True)      # Bootstrap 采样
            oob = np.setdiff1d(np.arange(n), idx)     # 袋外样本
            tree = DecisionTreeClassifier(max_features=mtry)
            tree.fit(X[idx], y[idx])                  # 单树不剪枝: 高方差起手
            self.trees.append((tree, idx, oob))
            self.oob.append(oob)
        return self

    def _vote(self, tree, Xq):
        proba = tree.predict_proba(Xq)
        acc = np.zeros((len(Xq), self.n_classes))
        for row in proba:
            acc[np.arange(len(Xq)), row.argmax()] += 1
        return acc.argmax(axis=1)

    def predict(self, X):
        self.n_classes = len(np.unique(self.y))
        votes = np.zeros((len(X), self.n_classes))
        for tree, _, _ in self.trees:
            votes += self._vote(tree, X)             # 多数投票
        return votes.argmax(axis=1)

    def oob_score(self):
        # 每个样本只被「没见过它的树」投票
        votes = np.zeros((len(self.X), self.n_classes))
        for tree, _, oob in self.trees:
            if len(oob) == 0:
                continue
            votes[oob] += self._vote(tree, self.X[oob])
        pred = votes.argmax(axis=1)
        seen = (votes.sum(axis=1) > 0)
        return np.mean(pred[seen] == self.y[seen])

X, y = load_iris(return_X_y=True)
forest = BaggingForest(n_trees=100).fit(X, y)
train_acc = np.mean(forest.predict(X) == y)
print(f"train acc = {train_acc:.3f}, OOB acc = {forest.oob_score():.3f}")
\`\`\`

> 实际使用 \`sklearn.ensemble.RandomForestClassifier(n_estimators=300, n_jobs=-1)\`（注意 sklearn 默认已含特征随机）；评估可用 \`oob_score=True\` 直接取 \`oob_score_\`，特征重要性优先用 \`sklearn.inspection.permutation_importance\`，别直接信 \`feature_importances_\`。`,
      markdownEn: `\`\`\`python
import numpy as np
from sklearn.datasets import load_iris
from sklearn.tree import DecisionTreeClassifier

class BaggingForest:
    def __init__(self, n_trees=100, mtry=None, seed=0):
        self.n_trees, self.mtry, self.seed = n_trees, mtry, seed

    def fit(self, X, y):
        rng = np.random.default_rng(self.seed)
        n, d = X.shape
        mtry = self.mtry or int(np.sqrt(d))   # feature-subset size per split
        self.X, self.y, self.trees, self.oob = X, y, [], []
        for _ in range(self.n_trees):
            idx = rng.choice(n, n, replace=True)      # bootstrap sample
            oob = np.setdiff1d(np.arange(n), idx)     # out-of-bag rows
            tree = DecisionTreeClassifier(max_features=mtry)
            tree.fit(X[idx], y[idx])                  # unpruned base tree: start high-variance
            self.trees.append((tree, idx, oob))
            self.oob.append(oob)
        return self

    def _vote(self, tree, Xq):
        proba = tree.predict_proba(Xq)
        acc = np.zeros((len(Xq), self.n_classes))
        for row in proba:
            acc[np.arange(len(Xq)), row.argmax()] += 1
        return acc.argmax(axis=1)

    def predict(self, X):
        self.n_classes = len(np.unique(self.y))
        votes = np.zeros((len(X), self.n_classes))
        for tree, _, _ in self.trees:
            votes += self._vote(tree, X)             # majority vote
        return votes.argmax(axis=1)

    def oob_score(self):
        # each sample is voted on only by trees that never saw it
        votes = np.zeros((len(self.X), self.n_classes))
        for tree, _, oob in self.trees:
            if len(oob) == 0:
                continue
            votes[oob] += self._vote(tree, self.X[oob])
        pred = votes.argmax(axis=1)
        seen = (votes.sum(axis=1) > 0)
        return np.mean(pred[seen] == self.y[seen])

X, y = load_iris(return_X_y=True)
forest = BaggingForest(n_trees=100).fit(X, y)
train_acc = np.mean(forest.predict(X) == y)
print(f"train acc = {train_acc:.3f}, OOB acc = {forest.oob_score():.3f}")
\`\`\`

> In practice use \`sklearn.ensemble.RandomForestClassifier(n_estimators=300, n_jobs=-1)\` (note sklearn already includes feature randomness by default); get the evaluation for free with \`oob_score=True\` and \`oob_score_\`, and trust \`sklearn.inspection.permutation_importance\` over the raw \`feature_importances_\`.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **表格数据默认基线**： Kaggle 结构化赛事与工业风控里，随机森林常是「第一个跑通全链路」的模型：免特征缩放、扛得住混合类型与异常值、默认参数就有体面成绩。
- **特征筛选与科学发现**：用置换重要性从上百个候选变量里挑出真信号，供后续线性模型或领域专家复核；基因组学与生态学的变量初筛几乎标配。
- **不确定性估计**：用各树预测的散布（投票比例或方差）给出区间——医学风险分层、天文学光变曲线（Google 的 Astraea 项目用 10 亿棵树）都靠它标注「模型哪里没把握」。
- **缺失与类别鲁棒**：树分裂对缺失值可用代理分裂处理，高基数类别先编码即可，省掉深度模型式的特征工程仪式。
- **注意事项**：树模型无法外推（预测范围锁死在训练标签范围）；类别极度不平衡时配合类权重或重采样；模型体积大、推理慢，边缘部署前用树剪枝或蒸馏；文本等超高维稀疏特征上，线性模型（TF-IDF + 逻辑回归）常常又快又强。`,
      markdownEn: `- **The default tabular baseline**: in Kaggle structured competitions and industrial risk systems, the random forest is often the model that "gets the whole pipeline running first": no feature scaling, tolerant of mixed types and outliers, respectable accuracy straight out of the box.
- **Feature screening and scientific discovery**: permutation importance whittles hundreds of candidate variables down to real signal for downstream linear models or domain-expert review; near-standard equipment for variable screening in genomics and ecology.
- **Uncertainty estimation**: the spread across trees (vote fraction or variance) yields intervals — medical risk stratification and astronomical light curves (Google's Astraea ran a billion trees) both rely on it to mark where the model is unsure.
- **Missing-data and categorical robustness**: surrogate splits handle missing values, and high-cardinality categoricals just need an encoding — no deep-model ritual of feature engineering.
- **Caveats**: tree ensembles cannot extrapolate (predictions stay inside the training label range); pair with class weights or resampling under extreme imbalance; large model size and slow inference call for pruning or distillation before edge deployment; on very high-dimensional sparse text, linear models (TF-IDF + logistic regression) are frequently faster and stronger.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "rf-q1",
          question: "集成 n 个两两相关系数为 ρ、单模型方差为 σ² 的模型，当 n→∞ 时集成方差趋于？",
          options: [
            "0，只要树够多方差总能平均没",
            "ρσ²，相关性构成不可突破的方差下限",
            "σ²，平均不改变方差",
            "nσ²，模型越多方差越大",
          ],
          correctIndex: 1,
          explanation:
            "由 Var(X̄) = ρσ² + (1−ρ)/n·σ²，n→∞ 时第二项消失、只剩 ρσ²。模型再多个，只要预测同错同对（ρ 高），共同的部分就无法被平均消掉。随机森林的全部设计都在压低 ρ。",
        },
        {
          id: "rf-q2",
          question: "随机森林相比纯 Bagging 额外引入了什么机制，目的是什么？",
          options: [
            "更深的树，为了降低偏差",
            "每个分裂节点只随机考察部分特征，为了进一步降低树间相关性 ρ",
            "更小的学习率，为了训练更稳定",
            "对样本加权，为了处理不平衡",
          ],
          correctIndex: 1,
          explanation:
            "强特征会让所有 Bagging 树的第一刀高度趋同，ρ 高企导致平均收益饱和。限制每个分裂只从 m 个随机特征中选，摊平分裂分布、提升多样性，方差天花板 ρσ² 被直接压低。",
        },
        {
          id: "rf-q3",
          question: "每个样本约有 36.8% 的概率不进入某棵树的 Bootstrap 训练集，这个数字从何而来？",
          options: [
            "人为设定的验证集比例",
            "(1 − 1/n)^n 当 n→∞ 的极限 e⁻¹",
            "决策树的默认剪枝比例",
            "经验上调出来的超参数",
          ],
          correctIndex: 1,
          explanation:
            "单次有放回抽样中样本不被抽中的概率是 1−1/n，n 次都不被抽中的概率 (1−1/n)^n → 1/e ≈ 36.8%。这批 OOB 样本没参与该树训练，聚合各树的 OOB 判定就得到免费的泛化估计。",
        },
      ],
      quizEn: [
        {
          id: "rf-q1",
          question: "Averaging n models with pairwise correlation ρ and individual variance σ², what does the ensemble variance approach as n→∞?",
          options: [
            "0 — with enough trees, variance always averages away",
            "ρσ² — correlation is an unbreakable variance floor",
            "σ² — averaging leaves variance unchanged",
            "nσ² — more models, more variance",
          ],
          correctIndex: 1,
          explanation:
            "From Var(X̄) = ρσ² + (1−ρ)/n·σ², as n→∞ the second term vanishes and only ρσ² remains. No matter how many models you add, whatever they get wrong (or right) together cannot be averaged out. All of random forest's design exists to push ρ down.",
        },
        {
          id: "rf-q2",
          question: "What extra mechanism does a random forest add over pure Bagging, and why?",
          options: [
            "Deeper trees, to reduce bias",
            "Each split node considers only a random feature subset, to push inter-tree correlation ρ down further",
            "A smaller learning rate, for more stable training",
            "Sample weights, to handle imbalance",
          ],
          correctIndex: 1,
          explanation:
            "Dominant features make all Bagging trees' first cuts converge, keeping ρ high and saturating the gains from averaging. Restricting each split to m random features flattens the split distribution, boosts diversity, and directly lowers the variance ceiling ρσ².",
        },
        {
          id: "rf-q3",
          question: "Each sample misses a given tree's bootstrap set with probability about 36.8%. Where does that number come from?",
          options: [
            "A hand-set validation fraction",
            "The limit of (1 − 1/n)^n as n→∞, namely e⁻¹",
            "A default pruning ratio in decision trees",
            "An empirically tuned hyperparameter",
          ],
          correctIndex: 1,
          explanation:
            "One with-replacement draw skips a sample with probability 1−1/n; skipping it n times gives (1−1/n)^n → 1/e ≈ 36.8%. These OOB samples never trained that tree, so pooling each tree's OOB verdicts yields a free generalization estimate.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "Bagging = Bootstrap + 深树 + 投票，策略是「用偏差换方差」；集成方差 $\\rho\\sigma^2 + \\frac{1-\\rho}{n}\\sigma^2$ 随 $n$ 饱和于 $\\rho\\sigma^2$。",
        "随机森林 = Bagging + 特征随机子集（$m\\approx\\sqrt{d}$），核心 KPI 是压低树间相关 $\\rho$，而非单树更准。",
        "Bootstrap 使每棵树约见 63.2% 数据（$(1-1/n)^n\\to e^{-1}$），OOB 样本给出零成本泛化估计。",
        "特征重要性：不纯度法快而有偏（高基数虚增），置换检验法慢而诚实；依赖数据用置换口径下结论。",
        "并行训练、免缩放、自带不确定性，是表格数据的常青基线；不能外推、模型大、超高维稀疏场景让位于线性模型或梯度提升。",
      ],
      itemsEn: [
        "Bagging = bootstrap + deep trees + voting; the strategy is \"trade bias for variance.\" Ensemble variance $\\rho\\sigma^2 + \\frac{1-\\rho}{n}\\sigma^2$ saturates at $\\rho\\sigma^2$ as $n$ grows.",
        "Random forest = Bagging + random feature subsets ($m\\approx\\sqrt{d}$); the true KPI is driving inter-tree correlation $\\rho$ down, not making trees individually better.",
        "Bootstrap shows each tree about 63.2% of the data ($(1-1/n)^n\\to e^{-1}$); OOB samples yield a zero-cost generalization estimate.",
        "Feature importance: impurity-based is fast but biased (inflated by high cardinality); permutation is slower but honest — trust permutation when claims depend on it.",
        "Parallel training, no scaling, built-in uncertainty make it the evergreen tabular baseline; it cannot extrapolate, runs big and slow, and yields to linear models or gradient boosting in ultra-high-dimensional sparse settings.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "随机森林直接建立在本课的预剪枝/后剪枝讨论之上：它反其道而行——先放弃剪枝、容忍高方差，再用平均回收。与梯度提升构成集成学习的两大流派：Bagging 平行降方差、Boosting 串行降偏差。Bootstrap 本身还是统计学家用计算机做推断的通用工具（置信区间、Bootstrap 检验）。下一课「梯度提升」将展示把树串成流水线后发生了什么。",
      markdownEn:
        "The random forest builds directly on this course's pre-/post-pruning debate: it inverts the move — skip pruning, tolerate high variance, then claw accuracy back with averaging. Alongside gradient boosting it forms the two great schools of ensembles: Bagging parallelizes to cut variance, Boosting serializes to cut bias. Bootstrap itself is also the statistician's general-purpose computational tool (confidence intervals, bootstrap tests). The next lesson, gradient boosting, shows what happens when trees are strung into an assembly line.",
      relatedNodes: ["ml-random-forest", "ml-decision-tree", "ml-gradient-boosting", "ml-model-evaluation"],
      relatedCourses: ["decision-tree", "decision-tree-advanced", "gradient-boosting"],
    },
  ],
};
