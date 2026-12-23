import type { Course } from "@/lib/types";

export const gradientBoostingCourse: Course = {
  slug: "gradient-boosting",
  moduleId: "classical",
  order: 205,
  title: "Gradient Boosting",
  titleZh: "梯度提升",
  tagline: "每一棵新树都在拟合当前模型的残差梯度",
  taglineEn: "Every new tree fits the residual gradient of the current model",
  description:
    "理解提升法如何把「集成学习」与「梯度下降」缝合成一台精密机器：前向分步加法模型、函数空间的梯度下降、平方损失下负梯度即残差的推导、收缩与早停，以及 XGBoost/LightGBM 的工程内核。",
  descriptionEn:
    "Understand how boosting stitches \"ensembling\" and \"gradient descent\" into one precise machine: the forward-stagewise additive model, gradient descent in function space, the derivation that negative gradients are residuals under squared loss, shrinkage and early stopping, plus the engineering core of XGBoost and LightGBM.",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  nodeIds: ["ml-gradient-boosting"],
  prerequisites: ["decision-tree", "math-gradient"],
  widgets: ["gradient-descent"],
  accent: "#0e8a7d",
  glyph: "⇈",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "说清 Boosting 与 Bagging 的本质分工：Bagging 并行平均降方差，Boosting 串行纠错降偏差。",
        "理解 AdaBoost「加大错样本权重」背后的指数损失前向分步推导，及其作为提升法思想源头的地位。",
        "掌握函数空间梯度下降的观点：把加法模型 $F_m = F_{m-1} + \\nu h_m$ 的每一步看作在损失曲面上走一步。",
        "亲手推导平方损失下负梯度就是残差 $r_{im} = y_i - F_{m-1}(x_i)$，并推广到任意可微损失。",
        "解释学习率（shrinkage）$\\nu$、树桩容量、早停三者的相互作用，以及 XGBoost/LightGBM 的叶节点正则化与直方图分裂为什么是决定性工程。",
      ],
      itemsEn: [
        "Articulate the essential division of labor: Bagging averages in parallel to cut variance; Boosting corrects serially to cut bias.",
        "Understand AdaBoost's \"raise the weight of mistakes\" as the forward-stagewise derivation of exponential loss, and its status as boosting's intellectual origin.",
        "Master the function-space gradient descent view: each step of the additive model $F_m = F_{m-1} + \\nu h_m$ is one stride across the loss surface.",
        "Derive by hand that the negative gradient under squared loss is exactly the residual, $r_{im} = y_i - F_{m-1}(x_i)$, and generalize to any differentiable loss.",
        "Explain how the learning rate (shrinkage) $\\nu$, stump capacity, and early stopping interact, and why XGBoost/LightGBM's leaf-wise regularization and histogram splitting are decisive engineering.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要梯度提升？",
      markdown: `随机森林证明了「平均高方差模型」的威力，但它有一个隐形天花板：单树再深，误差里总有**所有树共同犯的系统性错误**——平均只能抵消随机部分，消不掉共识部分。要消灭共识错误，就得让每个新模型**专门盯着前面模型犯错的地方学**。

这就是提升法（Boosting）的哲学：不训练一百个独立学生，而是培养一个**纠错型学徒**——第一棵树粗粗拟合，第二棵树专门修正第一棵没拟合好的部分，第三棵再修正前两棵的合并误差……串行接力，把偏差一层层削下去。

这个思想最初由 Schapire 的「弱学习器可提升」理论点燃，经 AdaBoost 落地，最终由 Friedman 嫁接上梯度下降，成为**梯度提升机（GBM）**：不再要求每棵新树重新解一个加权问题，而是统一地「沿当前损失的负梯度方向加一棵树」。从此，任何可微损失——平方、绝对值、分位数、指数、对数似然——都自动获得一套集成方案。

成果有目共睹：过去二十年，梯度提升及其工业实现 XGBoost、LightGBM、CatBoost 拿下了结构化数据比赛的绝大部分冠军，至今仍是绝大多数表格任务的精度标杆。学透它，等于掌握了表格数据的「现代默认模型」。`,
      markdownEn: `Random forests proved the power of "averaging high-variance models", yet they hide a ceiling: no matter how deep each tree grows, some errors are **systematic mistakes every tree shares** — averaging cancels the random part but never the consensus. Killing consensus errors requires each new model to **study exactly where its predecessors went wrong**.

That is the boosting philosophy: do not enroll a hundred independent students; train one **error-correcting apprentice**. The first tree fits crudely; the second exists to fix what the first got wrong; the third attacks the merged residue of the first two... a relay that shears bias down layer by layer.

The idea was first kindled by Schapire's theorem that "weak learners can be boosted", landed as AdaBoost, and was finally grafted onto gradient descent by Friedman to become the **gradient boosting machine (GBM)**: new trees no longer solve ad-hoc weighted problems — each one uniformly "adds a step along the negative gradient of the current loss". From then on, every differentiable loss — squared, absolute, quantile, exponential, log-likelihood — inherits an ensemble recipe for free.

The scoreboard speaks: for two decades, gradient boosting and its industrial engines XGBoost, LightGBM, and CatBoost have swept most structured-data competitions and remain the accuracy reference for tabular tasks. Mastering it means holding the modern default model for tabular data.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**画家起稿的类比**。古典油画从不一次落下完美的一笔：先铺粗糙的底稿，然后在**颜色不对的地方**补一笔，补的颜色正是「目标色减当前色」的差值。画到第十七层薄涂，画面从粗糙逼近照片。梯度提升就是数字版的层层罩染：每一棵新树都是一层「纠错薄涂」，它在样本 $i$ 上输出的值，正比于当前画面在该处还差多少。

**把「模型」放到一个无穷维的函数世界里**。普通梯度下降在参数空间里走：参数是二维平面上的点，损失是山谷。提升法把视角抬高：全体可能的预测函数组成一个**函数空间**，当前模型 $F(x)$ 是其中的一个点，损失 $L$ 是这个空间上的曲面。「加一棵小树」不再是调参数，而是**沿函数空间里负梯度方向挪一小步**——参数空间的梯度下降你已经在梯度下降实验里玩过，提升法只是把同一张地图的坐标轴从「$w$」换成了「$f$」。

**平方损失下，梯度就是残差**。这是最美的一步简化：$L = \\frac{1}{2}(y - F)^2$ 对 $F$ 求导得 $-(y-F)$，负梯度正是残差 $y-F$。于是算法朴素到令人发笑：**算一遍残差，让新树去拟合残差**。损失换成绝对值，梯度变成符号（正负一），自动得到对离群点鲁棒的版本；换成分位数损失，就能直接学出 90 分位预测。**一套框架，损失随便换**，这是提升法碾压各种「专用加权法」的根本原因。

**为什么要小步走（shrinkage）**：每棵树都是粗糙的纠错器，如果一口吃满，很容易矫枉过正、贴着噪声跑。学习率 $\\nu=0.05$ 的意思是「每次只走建议步长的 5%」——单步保守，多走几百步，路线反而更稳。代价自然要用更多树来换，这也正是早停存在的理由：边加树边看验证集，误差抬头立刻收工。`,
      markdownEn: `**The painter's underdrawing.** Classical oil painters never lay down the perfect stroke at once: a rough underdrawing first, then a corrective stroke wherever the color is off — and that corrective color is exactly "target minus current". Seventeen translucent layers later, the canvas approaches a photograph. Gradient boosting is the digital version of glazing: each new tree is one corrective glaze whose output at sample $i$ is proportional to how far the picture still misses there.

**Move the "model" into an infinite-dimensional world of functions.** Ordinary gradient descent walks in parameter space: parameters are points on a plane, the loss is a valley. Boosting raises the vantage point: all admissible prediction functions form a **function space**, the current model $F(x)$ is a point inside it, and the loss $L$ is a surface over that space. "Adding a small tree" is not tweaking a parameter — it is **stepping along the negative gradient in function space**. You already played with gradient descent on a loss surface in the earlier experiment; boosting just relabels the axes from "$w$" to "$f$".

**Under squared loss, the gradient is the residual.** This is the beautiful collapse: $L = \\frac{1}{2}(y - F)^2$ differentiated in $F$ gives $-(y-F)$, so the negative gradient is precisely the residual $y-F$. The algorithm becomes laughably plain: **compute the residuals, fit the new tree to them**. Swap in absolute loss and the gradient becomes a sign — you inherit an outlier-robust variant for free; swap in quantile loss and you learn 90th-percentile predictions directly. **One framework, any loss you like** — the root reason boosting beats every bespoke weighting scheme.

**Why small steps (shrinkage)**: each tree is a crude corrector; swallowing its full advice overshoots and latches onto noise. Learning rate $\\nu=0.05$ means "walk only 5% of the suggested stride" — every step conservative, hundreds of steps longer, the route overall steadier. The bill comes in trees, which is exactly why early stopping exists: watch validation while trees pile on and quit the instant the error turns up.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**Boosting vs Bagging**：Bagging 并行训练地位平等的深树、以平均降方差；Boosting 串行训练弱树、每棵拟合当前集成误差、以降偏差为主。前者怕相关，后者怕过拟合与噪声。",
        "**AdaBoost**：提升法的思想原型——每轮上调错分样本权重、训练弱分类器、按其准确率定发言权 $\\alpha_m$，等价于对指数损失做前向分步优化。",
        "**前向分步加法模型**：$F_m(x) = F_{m-1}(x) + \\nu\\, h_m(x)$，每轮冻结旧模型、只解一个新函数 $h_m$，把无穷维问题拆成一串小问题。",
        "**函数空间梯度下降**：每步方向取负梯度 $r_{im} = -\\left[\\frac{\\partial L(y_i, F(x_i))}{\\partial F(x_i)}\\right]_{F = F_{m-1}}$，树桩在 $\\{(x_i, r_{im})\\}$ 上拟合；平方损失时 $r_{im}=y_i-F_{m-1}(x_i)$。",
        "**Shrinkage（学习率 $\\nu$）**：每步只走一小段，用更多树换更稳的路线；$\\nu$ 与树数此消彼长，共同决定有效容量。",
        "**早停（Early stopping）**：在验证集监控损失，拐点处截断树数；是提升法最重要的单一日用超参，比调 $\\nu$ 更关键。",
        "**树桩与弱学习器**：深度 1–3 的浅树，单棵只能学到粗糙的阶梯函数；「弱」是故意的——留出纠错空间给后面的树。",
        "**工业内核（XGBoost / LightGBM）**：二阶泰勒展开加速目标近似、叶子级正则项 $\\gamma T + \\frac{1}{2}\\lambda\\sum w_j^2$ 惩罚叶数与叶权、直方图分裂与按叶增益生长（leaf-wise）、特征并行与 GOSS/EFB——算法与系统工程的双重红利。",
      ],
      itemsEn: [
        "**Boosting vs Bagging**: Bagging trains equal-status deep trees in parallel and averages to cut variance; Boosting trains weak trees serially, each fitting the current ensemble's error, targeting bias. The former fears correlation; the latter fears overfitting and noise.",
        "**AdaBoost**: boosting's intellectual prototype — each round up-weights misclassified samples, trains a weak classifier, and weights its vote $\\alpha_m$ by accuracy; provably forward-stagewise optimization of the exponential loss.",
        "**Forward-stagewise additive model**: $F_m(x) = F_{m-1}(x) + \\nu\\, h_m(x)$; freeze the old model each round and solve only for the new function $h_m$, decomposing an infinite-dimensional problem into a string of small ones.",
        "**Gradient descent in function space**: each step takes the direction $r_{im} = -\\left[\\frac{\\partial L(y_i, F(x_i))}{\\partial F(x_i)}\\right]_{F = F_{m-1}}$, and stumps are fit to $\\{(x_i, r_{im})\\}$; under squared loss $r_{im}=y_i-F_{m-1}(x_i)$.",
        "**Shrinkage (learning rate $\\nu$)**: walk only a fraction of each suggested step; more trees buy a steadier route. $\\nu$ and the tree count trade off and jointly set effective capacity.",
        "**Early stopping**: monitor validation loss and truncate at the knee — boosting's single most-used daily hyperparameter, even more consequential than tuning $\\nu$.",
        "**Stumps and weak learners**: depth-1–3 shallow trees that individually produce only coarse step functions; the weakness is deliberate, leaving correction room for later trees.",
        "**Industrial core (XGBoost / LightGBM)**: second-order Taylor approximation of the objective, a leaf-level penalty $\\gamma T + \\frac{1}{2}\\lambda\\sum w_j^2$ on leaf count and weights, histogram splitting and leaf-wise growth, feature parallelism with GOSS/EFB — dividends of both algorithm and systems engineering.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 前向分步加法模型

把集成写成加法模型 $F_M(x) = \\sum_{m=1}^{M} \\beta_m h_m(x)$。直接联合优化全部 $h_m$ 无解，**前向分步**退而求其次：第 $m$ 轮冻结 $F_{m-1}$，只解

$$h_m = \\arg\\min_{h} \\sum_{i=1}^{n} L\\big(y_i,\\; F_{m-1}(x_i) + h(x_i)\\big)$$

这个形式对任意可微 $L$ 都成立，但内层「在函数空间里求最优 $h$」一般仍不可解。

### 2. 函数空间的一步梯度下降

对 $L(y_i, F_{m-1}(x_i) + h(x_i))$ 关于 $h(x_i)$ 做一阶展开：

$$L\\big(y_i, F_{m-1} + h\\big) \\approx L\\big(y_i, F_{m-1}\\big) + h(x_i)\\, \\frac{\\partial L(y_i, F)}{\\partial F}\\Big|_{F_{m-1}(x_i)}$$

要让下降最多，应沿负梯度方向走，于是**用树桩去拟合负梯度**：

$$r_{im} = -\\left[\\frac{\\partial L(y_i, F(x_i))}{\\partial F(x_i)}\\right]_{F = F_{m-1}}, \\qquad h_m \\approx \\text{tree fit to } \\{(x_i, r_{im})\\}$$

更新 $F_m = F_{m-1} + \\nu h_m$。这正是把梯度下降的「坐标轴」从参数换成函数——损失曲面可视化实验里的下山逻辑在此原样复现，只是每步的形状被约束成一棵阶梯函数树。

### 3. 平方损失：负梯度 = 残差

取 $L(y, F) = \\frac{1}{2}(y - F)^2$：

$$r_{im} = -\\frac{\\partial}{\\partial F}\\cdot \\tfrac{1}{2}(y_i - F)^2 \\Big|_{F_{m-1}} = y_i - F_{m-1}(x_i)$$

「拟合负梯度」退化为「拟合残差」——Friedman 的 GBM 论文标题级洞察，也是「提升树」教程都从残差讲起的原因。换损失立刻得到变体：绝对值损失 $r_{im}=\\mathrm{sign}(y_i - F_{m-1})$（鲁棒回归）；对数损失在类概率上给出 Boosted logits，是分类与排序学习（LambdaMART 的前身思想）的入口。

### 4. AdaBoost 作为特例

对二分类取指数损失 $L(y, F) = e^{-yF}$，负梯度为 $r_{im} = y_i e^{-y_i F_{m-1}(x_i)}$：它就是样本权重——错样本（$y_i F<0$）权重随差距指数膨胀。再对权重树桩解出最优步长 $\\beta_m = \\frac{1}{2}\\ln\\frac{1-\\varepsilon_m}{\\varepsilon_m}$，逐条对应 AdaBoost 的「加权—拟合—投票权」三件套。**提升不是两个算法，是同一个前向分步框架的两张面孔**。

### 5. Shrinkage 与 XGBoost 的叶节点正则

$\\nu < 1$ 时基函数间形成隐式的「梯度重定向」：每棵新树只纠部分错误，下一轮梯度随之更新，路径更接近沿损失面的折线逼近而非一次性冲过头。XGBoost 将贪心分裂的目标用二阶泰勒展开近似：

$$\\mathcal{L}^{(m)} \\approx \\sum_{i=1}^{n} \\left[ g_i f_m(x_i) + \\frac{1}{2} h_i f_m^2(x_i) \\right] + \\gamma T + \\frac{1}{2} \\lambda \\sum_{j=1}^{T} w_j^2$$

其中 $g_i, h_i$ 是损失的一二阶梯度、$T$ 是叶子数、$w_j$ 是叶子输出。对固定树形，最优叶输出与目标值为

$$w_j^* = -\\frac{\\sum_{i \\in I_j} g_i}{\\sum_{i \\in I_j} h_i + \\lambda}, \\qquad \\mathcal{L}^* = -\\frac{1}{2}\\sum_{j=1}^{T} \\frac{(\\sum_{i\\in I_j} g_i)^2}{\\sum_{i\\in I_j} h_i + \\lambda} + \\gamma T$$

分裂增益即父叶与两子叶该分数之差；$\\gamma$ 直接给「开新叶」定价——**把剪枝思想内建进了树的生长**，是它区别于朴素 GBM 的关键一步。`,
      markdownEn: `### 1. The forward-stagewise additive model

Write the ensemble as an additive model $F_M(x) = \\sum_{m=1}^{M} \\beta_m h_m(x)$. Joint optimization over all $h_m$ is hopeless, so **forward stagewise** settles for: at round $m$, freeze $F_{m-1}$ and solve only

$$h_m = \\arg\\min_{h} \\sum_{i=1}^{n} L\\big(y_i,\\; F_{m-1}(x_i) + h(x_i)\\big)$$

valid for any differentiable $L$, yet the inner "find the optimal $h$ in function space" generally remains intractable.

### 2. One gradient step in function space

First-order expand $L(y_i, F_{m-1}(x_i) + h(x_i))$ in $h(x_i)$:

$$L\\big(y_i, F_{m-1} + h\\big) \\approx L\\big(y_i, F_{m-1}\\big) + h(x_i)\\, \\frac{\\partial L(y_i, F)}{\\partial F}\\Big|_{F_{m-1}(x_i)}$$

Maximum descent points along the negative gradient, so **fit the stump to the negative gradient**:

$$r_{im} = -\\left[\\frac{\\partial L(y_i, F(x_i))}{\\partial F(x_i)}\\right]_{F = F_{m-1}}, \\qquad h_m \\approx \\text{tree fit to } \\{(x_i, r_{im})\\}$$

then update $F_m = F_{m-1} + \\nu h_m$. This is gradient descent with the axes relabeled from parameters to functions — the downhill logic you already played with in the gradient-descent loss-surface lab, exactly reproduced, except each step's shape is constrained to a step-function tree.

### 3. Squared loss: negative gradient = residual

Take $L(y, F) = \\frac{1}{2}(y - F)^2$:

$$r_{im} = -\\frac{\\partial}{\\partial F}\\cdot \\tfrac{1}{2}(y_i - F)^2 \\Big|_{F_{m-1}} = y_i - F_{m-1}(x_i)$$

"fit the negative gradient" collapses to "fit the residuals" — the headline insight of Friedman's GBM paper and the reason every boosting-tree tutorial starts with residuals. Change the loss, inherit a variant instantly: absolute loss gives $r_{im}=\\mathrm{sign}(y_i - F_{m-1})$ (robust regression); log loss on class probabilities yields boosted logits, the gateway to classification and learning to rank (the lineage behind LambdaMART).

### 4. AdaBoost as a special case

For binary classification with exponential loss $L(y, F) = e^{-yF}$, the negative gradient is $r_{im} = y_i e^{-y_i F_{m-1}(x_i)}$ — precisely sample weights, with misclassified samples ($y_i F<0$) inflating exponentially with the margin gap. Solving the optimal step on the weighted stump gives $\\beta_m = \\frac{1}{2}\\ln\\frac{1-\\varepsilon_m}{\\varepsilon_m}$, matching AdaBoost's reweight-fit-vote trio line for line. **Boosting is not two algorithms; it is one forward-stagewise framework wearing two faces.**

### 5. Shrinkage and XGBoost's leaf regularization

With $\\nu < 1$, each new tree corrects only part of the error and the next round's gradient recomputes against the improved model, steering a polyline along the loss surface instead of one overshooting lunge. XGBoost approximates the greedy split objective by a second-order Taylor expansion:

$$\\mathcal{L}^{(m)} \\approx \\sum_{i=1}^{n} \\left[ g_i f_m(x_i) + \\frac{1}{2} h_i f_m^2(x_i) \\right] + \\gamma T + \\frac{1}{2} \\lambda \\sum_{j=1}^{T} w_j^2$$

where $g_i, h_i$ are first/second loss gradients, $T$ the leaf count, $w_j$ leaf outputs. For a fixed tree shape the optimal leaf weight and score are

$$w_j^* = -\\frac{\\sum_{i \\in I_j} g_i}{\\sum_{i \\in I_j} h_i + \\lambda}, \\qquad \\mathcal{L}^* = -\\frac{1}{2}\\sum_{j=1}^{T} \\frac{(\\sum_{i\\in I_j} g_i)^2}{\\sum_{i\\in I_j} h_i + \\lambda} + \\gamma T$$

A split's gain is the parent leaf's score minus its two children's; $\\gamma$ literally puts a price tag on opening a new leaf — **pruning built into growth**, the decisive departure from naive GBM.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `把「函数空间梯度下降」映射回你熟悉的损失曲面：

- **损失曲面 = 泛函曲面**：曲面上每个点不再是一组权重，而是一整个预测函数；当前集成 $F_{m-1}$ 是曲面上一个小球。
- **每棵新树 = 一个下坡箭头**：负梯度方向由全体样本的残差/梯度共同决定，箭头指向损失下降最快的「函数改变方向」。树桩拟合负梯度，等于把这个抽象方向投影成可实现的阶梯函数。
- **加树过程 = 折线下山**：叠加后的模型曲线从平坦均值起步，逐棵树长出台阶，台阶逐渐加密、逐渐贴合真实曲线；残差图的振幅肉眼可见地收缩。
- **学习率 = 步长旋钮**：$\\nu$ 大时弧线大起大落、甚至冲过谷底（对噪声过冲）；$\\nu$ 小时路线绵密平滑，但需要更多步。早停则像在曲面上装了个「见好就收」的哨兵。`,
      markdownEn: `Map "gradient descent in function space" back onto the loss surface you already know:

- **Loss surface = functional surface**: each point on the surface is now an entire prediction function rather than a weight vector; the current ensemble $F_{m-1}$ is a small ball on it.
- **Each new tree = one downhill arrow**: the negative-gradient direction is set jointly by all samples' residuals, pointing along the function-change direction that drops the loss fastest. Fitting stumps to the negative gradient projects that abstract direction onto a realizable step function.
- **Adding trees = polyline descent**: the stacked model starts flat at the mean, grows steps one tree at a time — denser and denser, hugging the true curve — while the residual plot's amplitude shrinks before your eyes.
- **Learning rate = stride knob**: large $\\nu$ draws big arcs that can blow past the valley (overshooting noise); small $\\nu$ traces a fine, smooth route needing many more steps. Early stopping posts a "quit while ahead" sentinel on the surface.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "gradient-descent",
      markdown:
        "在梯度下降模拟器中做一次「角色代入」：把损失曲面上的当前位置读作「当前的整张预测函数」，把每一步下山读作「刚刚种下的那棵纠错树」。先把学习率调大，看轨迹冲过谷底再折回——对应提升法里 $\\nu$ 过大导致的矫枉过正；把学习率压到刚好平滑收敛的档位，观察每步下降量如何由梯度大小自然决定，这正是 shrinkage 与「沿负梯度加树」共用的同一条物理。然后切换到更崎岖的曲面，比较固定步长与带动量的轨迹，思考工业实现为什么普遍配早停：因为真实训练里你看不见整张曲面，只能靠验证集在拐点处叫停。",
      markdownEn:
        "In the Gradient Descent Simulator, run a role-swap exercise: read the ball's current position on the loss surface as \"the entire prediction function so far\", and each downhill stride as \"the corrective tree just planted\". Turn the learning rate up and watch the trajectory overshoot the valley and zigzag back — boosting's $\\nu$-too-large overshoot in miniature; tune it down to the edge of smooth convergence and notice how each step's length is set naturally by gradient magnitude — the same physics shrinkage and \"add a tree along the negative gradient\" share. Then switch to a rougher surface and compare fixed-stride against momentum trajectories, and reason about why production boosting ships with early stopping: in real training you never see the whole surface, so the validation set must shout stop at the knee.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

class DecisionStump:
    # 深度为 1 的树桩: 单特征单阈值的最小二分裂
    def fit(self, X, r):
        n, d = X.shape
        best = (np.inf, 0, 0.0)
        for j in range(d):
            order = np.argsort(X[:, j])
            xs, rs = X[order, j], r[order]
            for i in range(n - 1):
                if xs[i] == xs[i + 1]:
                    continue
                m = (xs[i] + xs[i + 1]) / 2
                left, right = rs[: i + 1], rs[i + 1:]
                sse = np.var(left) * len(left) + np.var(right) * len(right)
                if sse < best[0]:
                    best = (sse, j, m)
        _, self.j, self.m = best
        self.vl = r[X[:, self.j] <= self.m].mean()   # 左叶输出(残差均值)
        self.vr = r[X[:, self.j] >  self.m].mean()   # 右叶输出
        return self

    def predict(self, X):
        return np.where(X[:, self.j] <= self.m, self.vl, self.vr)

def gb_square(X, y, M=200, lr=0.1):
    F = np.full(len(y), y.mean())                   # F0: 常数基线
    Ftrain, losses = [F.copy()], [np.mean((y - F) ** 2)]
    stumps = []
    for _ in range(M):
        r = y - F                                   # 平方损失的负梯度 = 残差
        stump = DecisionStump().fit(X, r)
        F = F + lr * stump.predict(X)               # 收缩后的函数空间一步
        stumps.append(stump)
        Ftrain.append(F.copy())
        losses.append(np.mean((y - F) ** 2))
    return stumps, Ftrain, losses

# 用树桩集成拟合正弦曲线, 打印 MSE 轨迹
rng = np.random.default_rng(0)
x = rng.uniform(0, 4 * np.pi, 200)
X = x[:, None]
y = np.sin(x) + rng.normal(0, 0.15, len(x))
stumps, _, losses = gb_square(X, y, M=100, lr=0.1)
for m in (0, 1, 5, 20, 100):
    print(f"MSE after {m:>3} trees: {losses[m]:.4f}")
\`\`\`

> 实际使用 \`xgboost.XGBRegressor(n_estimators=1000, learning_rate=0.05, early_stopping_rounds=50, max_depth=3)\` 或 \`lightgbm.LGBMRegressor(num_leaves=31, feature_fraction=0.8)\`：务必留验证集喂 \`eval_set\` 触发早停；表格调参优先级通常是 早停树数 > max_depth/num_leaves > learning_rate > 行列采样。`,
      markdownEn: `\`\`\`python
import numpy as np

class DecisionStump:
    # Depth-1 stump: a single feature, a single threshold, minimal 2-way split
    def fit(self, X, r):
        n, d = X.shape
        best = (np.inf, 0, 0.0)
        for j in range(d):
            order = np.argsort(X[:, j])
            xs, rs = X[order, j], r[order]
            for i in range(n - 1):
                if xs[i] == xs[i + 1]:
                    continue
                m = (xs[i] + xs[i + 1]) / 2
                left, right = rs[: i + 1], rs[i + 1:]
                sse = np.var(left) * len(left) + np.var(right) * len(right)
                if sse < best[0]:
                    best = (sse, j, m)
        _, self.j, self.m = best
        self.vl = r[X[:, self.j] <= self.m].mean()   # left leaf output (mean residual)
        self.vr = r[X[:, self.j] >  self.m].mean()   # right leaf output
        return self

    def predict(self, X):
        return np.where(X[:, self.j] <= self.m, self.vl, self.vr)

def gb_square(X, y, M=200, lr=0.1):
    F = np.full(len(y), y.mean())                   # F0: constant baseline
    Ftrain, losses = [F.copy()], [np.mean((y - F) ** 2)]
    stumps = []
    for _ in range(M):
        r = y - F                                   # negative gradient of squared loss = residual
        stump = DecisionStump().fit(X, r)
        F = F + lr * stump.predict(X)               # one shrunk step in function space
        stumps.append(stump)
        Ftrain.append(F.copy())
        losses.append(np.mean((y - F) ** 2))
    return stumps, Ftrain, losses

# Fit a sine curve with a stump ensemble and print the MSE trajectory
rng = np.random.default_rng(0)
x = rng.uniform(0, 4 * np.pi, 200)
X = x[:, None]
y = np.sin(x) + rng.normal(0, 0.15, len(x))
stumps, _, losses = gb_square(X, y, M=100, lr=0.1)
for m in (0, 1, 5, 20, 100):
    print(f"MSE after {m:>3} trees: {losses[m]:.4f}")
\`\`\`

> In practice use \`xgboost.XGBRegressor(n_estimators=1000, learning_rate=0.05, early_stopping_rounds=50, max_depth=3)\` or \`lightgbm.LGBMRegressor(num_leaves=31, feature_fraction=0.8)\`: always hold out a validation set for \`eval_set\` so early stopping can fire; the usual tuning priority is early-stopped tree count > max_depth/num_leaves > learning_rate > row/column sampling.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **结构化数据竞赛与工业精度标杆**：Kaggle 表格赛冠军方案长期被 XGBoost/LightGBM/CatBoost 垄断；反欺诈、信用评分、需求预测、留存建模等风控与增长核心指标的生产模型同样以它为主力。
- **搜索与推荐排序（LTR）**：LambdaMART 等排序目标配合 GBDT 曾统治 Web 搜索排序与广告 CTR 预估多年，至今仍是许多排序链路的 baseline 与集成成员。
- **概率与分位数预测**：绝对值/分位数损失直接输出价格区间、库存分位数预测；对数损失给出可校准概率——一套引擎覆盖点预测、区间预测与分类。
- **缺失与类别的工业处理**：CatBoost 的 ordered target encoding、LightGBM 的原生缺失处理，让脏表格数据几乎零预处理即可入模。
- **注意事项**：提升法串行训练、对噪声与标签错误敏感，脏数据要先清洗；$\\nu$ 与树数必须联动调节并配早停，否则小 $\\nu$ 无早停 = 白烧算力；特征重要性同样受高基数偏置，用 SHAP 解释单个预测已是行业标配；超高维稀疏、纯序列/图像任务请交给神经网络，表格+中等维度+强可解释诉求仍是提升树的主场。`,
      markdownEn: `- **Structured-data competitions and the industrial accuracy benchmark**: XGBoost/LightGBM/CatBoost have monopolized Kaggle tabular podiums for years; production models behind fraud detection, credit scoring, demand forecasting, and retention metrics lean on the same engines.
- **Search and recommendation ranking (LTR)**: GBDT paired with ranking objectives like LambdaMART ruled web search and ad CTR prediction for a long stretch, and remains a baseline and ensemble member in many ranking stacks.
- **Probabilistic and quantile prediction**: absolute/quantile losses emit price ranges and inventory quantiles directly; log loss emits calibratable probabilities — one engine covering point, interval, and classification forecasting.
- **Industrial missing-data and categorical handling**: CatBoost's ordered target encoding and LightGBM's native missing-value handling let dirty tabular data enter the model with almost no preprocessing.
- **Caveats**: boosting is serial and sensitive to noise and label errors — clean dirty data first; $\\nu$ and tree count must move together under early stopping, since a small $\\nu$ without it just burns compute; importances carry the same high-cardinality bias, and SHAP for per-prediction explanation is now industry standard; hand pure sequence/image or ultra-sparse tasks to neural networks — tabular, moderate dimensionality, and explainability remain boosting's home turf.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "gb-q1",
          question: "梯度提升中，第 m 棵新树拟合的目标是什么？",
          options: [
            "原始标签 y",
            "当前模型在当前损失下的负梯度；平方损失时就是残差 y − F(x)",
            "随机数，用于增加多样性",
            "上一棵树的输出",
          ],
          correctIndex: 1,
          explanation:
            "核心式子是 r_im = −[∂L/∂F] 在 F_{m−1} 处的取值。平方损失下负梯度恰好等于残差，所以入门教程说「新树拟合残差」；换成其他可微损失，拟合对象变成对应的负梯度（如绝对值损失的符号）。",
        },
        {
          id: "gb-q2",
          question: "关于 Boosting 与 Bagging 的对比，下列哪项正确？",
          options: [
            "Bagging 串行降偏差，Boosting 并行降方差",
            "Bagging 并行平均高方差模型降方差；Boosting 串行拟合当前误差降偏差",
            "两者都是并行训练，只是基模型不同",
            "Boosting 的基模型必须是很深的树",
          ],
          correctIndex: 1,
          explanation:
            "Bagging 让地位平等的深树各自独立训练再平均，主要收方差；Boosting 让弱树依次纠错，主要削偏差。Boosting 的基模型反而要「弱」（树桩或浅树），把纠错空间留给后续轮次。",
        },
        {
          id: "gb-q3",
          question: "把学习率 ν 从 0.3 降到 0.05，通常预期的效果是？",
          options: [
            "训练更快收敛，树数可以大幅减少",
            "每步纠错更保守、路径更稳，需要更多树，通常泛化更好",
            "模型复杂度不受树数影响，只由 ν 决定",
            "偏差方差都上升",
          ],
          correctIndex: 1,
          explanation:
            "Shrinkage 用「小步多次」换取更稳的优化路径：单步只纠部分错误，给下一轮重新估计梯度的机会，降低对噪声的过冲。代价是需要更多树，必须配合早停控制总量，综合效果通常是泛化提升。",
        },
      ],
      quizEn: [
        {
          id: "gb-q1",
          question: "In gradient boosting, what does the m-th new tree fit?",
          options: [
            "The raw labels y",
            "The negative gradient of the current model under the current loss; for squared loss this is the residual y − F(x)",
            "Random noise, to add diversity",
            "The output of the previous tree",
          ],
          correctIndex: 1,
          explanation:
            "The defining quantity is r_im = −[∂L/∂F] evaluated at F_{m−1}. Under squared loss the negative gradient is exactly the residual, so tutorials say \"new trees fit residuals\"; under any other differentiable loss the target becomes the corresponding negative gradient (e.g. signs for absolute loss).",
        },
        {
          id: "gb-q2",
          question: "Which statement correctly contrasts Boosting and Bagging?",
          options: [
            "Bagging is serial and cuts bias; Boosting is parallel and cuts variance",
            "Bagging averages high-variance models trained in parallel to cut variance; Boosting fits current error serially to cut bias",
            "Both train in parallel and only differ in base models",
            "Boosting requires very deep trees as base models",
          ],
          correctIndex: 1,
          explanation:
            "Bagging lets equal-status deep trees train independently and averages them, mainly harvesting variance; Boosting lets weak trees take turns correcting, mainly shaving bias. Boosting's base learners are deliberately weak (stumps or shallow trees), leaving correction room for later rounds.",
        },
        {
          id: "gb-q3",
          question: "Lowering the learning rate ν from 0.3 to 0.05 typically yields what effect?",
          options: [
            "Faster convergence with far fewer trees",
            "More conservative corrections and a steadier path, needing more trees and usually generalizing better",
            "Model complexity independent of tree count, controlled by ν alone",
            "Both bias and variance rise",
          ],
          correctIndex: 1,
          explanation:
            "Shrinkage trades \"small steps, many rounds\" for a steadier optimization path: each tree fixes only part of the error, and the next round re-estimates the gradient against the improved model, reducing overshoot into noise. The price is more trees and mandatory early stopping; the net effect is usually better generalization.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "提升法 = 前向分步加法模型 $F_m = F_{m-1} + \\nu h_m$：冻结旧模型，每轮只解一棵新树，专门纠正当前集成。",
        "函数空间观点：每步沿负梯度 $r_{im}=-\\left[\\partial L/\\partial F\\right]_{F_{m-1}}$ 走一步；平方损失时 $r_{im}=y_i-F_{m-1}(x_i)$，「拟合梯度」退化为「拟合残差」。",
        "AdaBoost 是指数损失的前向分步特例；GBM 让任意可微损失（绝对值/分位数/对数）都自动获得集成方案。",
        "Shrinkage $\\nu$ 小步慢走换稳路径，树数必须配早停；这是提升法日参量的核心联动。",
        "XGBoost/LightGBM 以二阶泰勒近似、叶节点正则（$\\gamma T + \\frac{1}{2}\\lambda\\sum w^2$）、直方图分裂与工程并行确立表格数据霸权；解释依赖 SHAP，脏标签与串行噪声敏感是软肋。",
      ],
      itemsEn: [
        "Boosting = forward-stagewise additive model $F_m = F_{m-1} + \\nu h_m$: freeze the old model and solve one new tree per round that corrects exactly the current ensemble.",
        "The function-space view: each step walks along the negative gradient $r_{im}=-\\left[\\partial L/\\partial F\\right]_{F_{m-1}}$; under squared loss $r_{im}=y_i-F_{m-1}(x_i)$, collapsing \"fit the gradient\" into \"fit the residuals\".",
        "AdaBoost is the forward-stagewise special case of exponential loss; GBM hands every differentiable loss (absolute/quantile/log) an ensemble recipe automatically.",
        "Small shrinkage $\\nu$ buys a steady path with slow steps, and the tree count must be governed by early stopping — the core coupling among boosting's everyday hyperparameters.",
        "XGBoost/LightGBM built tabular dominance on second-order Taylor approximations, leaf regularization ($\\gamma T + \\frac{1}{2}\\lambda\\sum w^2$), histogram splitting, and systems engineering; SHAP carries the explanations, and noisy labels plus serial noise-sensitivity are the soft underbelly.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课与随机森林构成集成学习的双子星：Bagging 平均高方差树以消随机误差，Boosting 串行纠错以消系统误差，二者共同站在决策树的分裂准则之上（CART、剪枝与过拟合控制一课是前置）。函数空间梯度下降则与神经网络共享同一条下山哲学——只不过神经网络在连续参数空间走、提升树在阶梯函数的加法空间走；把损失换成神经网络的可微架构，即「boosting 与深度模型联姻」的 GBDT+NN 混合路线。",
      markdownEn:
        "This lesson and random forests are the twin stars of ensembles: Bagging averages high-variance trees to erase random error, Boosting corrects serially to erase systematic error, and both stand on the decision tree's split criteria (the CART/pruning lesson is the prerequisite). Gradient descent in function space shares the same downhill philosophy as neural networks — only networks walk continuous parameter spaces while boosted trees walk an additive space of step functions; swap the loss into a differentiable deep architecture and you get the GBDT+NN hybrid line.",
      relatedNodes: ["ml-gradient-boosting", "ml-random-forest", "ml-decision-tree", "math-gradient", "dl-gradient-descent"],
      relatedCourses: ["decision-tree", "decision-tree-advanced", "random-forest"],
    },
  ],
};
