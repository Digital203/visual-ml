import type { Course } from "@/lib/types";

export const modelEvaluationCourse: Course = {
  slug: "model-evaluation",
  moduleId: "classical",
  order: 208,
  title: "Model Evaluation & Selection",
  titleZh: "模型评估与选择",
  tagline: "测得准，才能选得对：泛化误差的诚实测量",
  taglineEn: "Measure honestly, select wisely: honest estimates of generalization error",
  description:
    "训练误差可以作弊，泛化误差才是目标。本课程讲清过拟合/欠拟合与 U 形风险曲线、留出法与 K 折交叉验证、偏差-方差分解、分类与回归的指标族（precision/recall/F1、ROC/AUC、MSE/R²）、数据泄漏的防线，以及如何用多次运行的均值±方差做诚实的模型选择。",
  descriptionEn:
    "Training error can lie; generalization error is what matters. This course covers over/underfitting and the U-shaped risk curve, hold-out and K-fold cross-validation, the bias-variance decomposition, the metric families for classification (precision/recall/F1, ROC/AUC) and regression (MSE/R²), the lines of defense against data leakage, and honest model selection via mean ± std over repeated runs.",
  difficulty: "beginner",
  estimatedMinutes: 35,
  nodeIds: ["ml-model-evaluation"],
  prerequisites: ["probability-basics", "bayes-statistics", "linear-regression"],
  widgets: ["overfit-playground"],
  accent: "#0e8a7d",
  glyph: "📏",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "区分训练误差与泛化误差，能从偏差-方差分解 $E[(y-\\hat{f})^2] = \\mathrm{Bias}^2 + \\mathrm{Var} + \\sigma^2$ 解释过拟合与欠拟合的成因。",
        "掌握诚实估计泛化误差的流程：留出法、K 折与分层 K 折交叉验证、时间序列的 walk-forward，以及各自的偏差-方差权衡。",
        "会根据业务目标选择分类指标：混淆矩阵、precision/recall/F1、ROC 与 PR 曲线的适用场景、AUC 的确切含义与不平衡数据下的陷阱。",
        "会做回归评估（MSE/RMSE/MAE/$R^2$），并能识别数据泄漏——尤其是「先在全量数据上预处理再切分」这一最常见错误。",
        "理解测试集只用一次、多次运行报告均值±方差的纪律，知道概率校准与不平衡场景下的指标选择。",
      ],
      itemsEn: [
        "Distinguish training error from generalization error, and explain over/underfitting through the bias-variance decomposition $E[(y-\\hat{f})^2] = \\mathrm{Bias}^2 + \\mathrm{Var} + \\sigma^2$.",
        "Master the honest-estimation toolkit: hold-out, K-fold and stratified K-fold cross-validation, and walk-forward splits for time series, with each one's bias-variance trade-off.",
        "Choose classification metrics by business goal: the confusion matrix, precision/recall/F1, when ROC versus PR curves apply, and what AUC precisely means — including its pitfalls under class imbalance.",
        "Evaluate regression with MSE/RMSE/MAE/$R^2$, and spot data leakage — above all the classic mistake of preprocessing on the full dataset before splitting.",
        "Follow the discipline of using the test set exactly once and reporting mean ± std over repeated runs; know about probability calibration and metric choice under class imbalance.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么要认真做评估？",
      markdown: `一个背题家考试门门满分，换一套新题就露馅。模型也一样：**在训练数据上表现好，只说明它记住了答案**；我们真正付钱买的是它在**没见过的新数据**上的表现——泛化误差。

训练误差可以「作弊」这件事有数学保证：模型足够复杂时，总能找到一条曲线恰好穿过所有训练点，把训练误差压到 0，哪怕数据全是噪声。因此「在训练集上 99% 准确率」几乎不含信息，必须设计一套不让自己骗自己的测量流程：

- **数据要分家**：训练集用来拟合参数，验证集用来选模型与超参，测试集只在最后揭晓一次；任何「看过答案再答题」的环节都不诚实。
- **数据是稀缺资源**：只切一份验证集，估计方差很大；于是有了交叉验证——让每份数据轮流坐庄，用计算量换稳定的估计。
- **指标要贴合业务**：垃圾邮件拦截器在乎「别把正信错杀」（recall），假释评估器在乎「说是坏人就得真是坏人」（precision）；照抄别人的指标经常南辕北辙。
- **流程本身就是误差来源**：在全量数据上做了标准化或特征选择再切分，验证集的信息已经顺着管线漏进训练过程——这是 Kaggle 高分、上线翻车的头号原因。

评估不是模型的收尾仪式，而是贯穿建模全程的科学方法：它决定了你比较模型时看到的是什么，也就决定了你会选中谁。`,
      markdownEn: `A test-preparer who memorizes every answer aces the practice exam and gets wrecked by a fresh one. Models are the same: **doing well on the training data only proves it memorized the answers**; what we actually pay for is performance on **unseen new data** — the generalization error.

That training error can lie is mathematically guaranteed: make a model complex enough and some curve always threads exactly through every training point, driving training error to 0 even when the data is pure noise. So "99% accuracy on the training set" carries almost no information; we must design a measurement process that cannot fool itself:

- **Split the data into households**: the training set fits parameters, the validation set selects models and hyperparameters, the test set is opened exactly once at the end; any step that "peeks at the answers before answering" is dishonest.
- **Data is a scarce resource**: a single validation split gives a high-variance estimate, hence cross-validation — every slice takes a turn sitting in the judge's chair, buying stable estimates with compute.
- **Metrics must match the business**: a spam filter cares about "never kill legitimate mail" (recall); a parole screener cares about "if we call you risky, you'd better be risky" (precision); cargo-culting someone else's metric routinely points you the wrong way.
- **The pipeline itself is an error source**: standardizing or feature-selecting on the full dataset before splitting leaks validation information into training — the number-one cause of Kaggle glory followed by production disaster.

Evaluation is not a closing ceremony but a scientific method running through the whole modeling process: it decides what you see when comparing models, and therefore which model you pick.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把「拟合一条未知规律」想成描山。你只能在雾中摸到有限个海拔点（带噪声的训练样本），要据此画出整座山的轮廓。

- 用**直尺**画（线性模型）：无论怎么画都差得远，训练和验证误差又高又接近——这是**欠拟合**，错在「模型太倔」，学不动山的弯曲，叫**高偏差**。
- 用**高次多项式**画：曲线可以疯狂扭动，恰好穿过每个摸到的点，但两个点之间它可能荡出离谱的弧度；换一批采样点，画出来的山完全不同——这是**过拟合**，错在「模型太健忘又有表演欲」，把噪声当细节背了下来，叫**高方差**。
- 合适容量的模型夹在中间：训练误差随容量单调下降，验证误差**先降后升**，画出来是一条 **U 形曲线**，谷底就是我们要的工作点。

U 形曲线的成因可以拆成三种彼此独立的误差：

1. **偏差**：模型族根本表达不了真实规律，无论换哪批数据都错得稳定；
2. **方差**：模型对训练样本太敏感，换一批数据答案就抖；
3. **噪声**：数据本身的随机性 $\\sigma^2$，是任何模型都不可约的下限——别指望预测彩票号码的噪声。

验证误差高于训练误差的那条缝，行话叫**泛化间隙**，它主要由方差撑起：样本越多缝越窄，所以「加数据」永远是压方差的良药；而偏差只能靠换更强的模型族来压。集成方法正是操纵这两项的手艺：bagging（随机森林）平均掉方差，boosting 用一串弱模型接力压低偏差。评估的一切工具——交叉验证、指标、多次运行——本质上都是在**没拿到考卷的情况下，尽量准确地预估你的分数**。`,
      markdownEn: `Think of fitting an unknown law as surveying a mountain. Blinded by fog, you can only feel a finite number of elevation points (noisy training samples) and must draw the whole range from them.

- Draw with a **straightedge** (a linear model): no matter what you do you are far off, and training and validation errors are both high and close together — that is **underfitting**, the model's stubborn inability to bend with the mountain, called **high bias**.
- Draw with a **high-degree polynomial**: the curve writhes wildly through every point you touched, yet between points it can swing out on absurd arcs; resample and you get a completely different mountain — that is **overfitting**, the model memorizing noise as detail, called **high variance**.
- A model of the right capacity sits between: training error falls monotonically with capacity while validation error **falls then rises**, tracing a **U-shaped curve** whose bottom is our operating point.

The U-curve decomposes into three independent error sources:

1. **Bias**: the model family cannot express the true law at all, so it errs consistently no matter which data it sees;
2. **Variance**: the model is too sensitive to which samples it was trained on, and jitters when the data changes;
3. **Noise** $\\sigma^2$: the data's own randomness, an irreducible floor for every model — no one predicts lottery noise.

The gap where validation error sits above training error is the **generalization gap**, held open mostly by variance: more samples narrow it, so "add data" is always good medicine for variance, while bias can only be beaten with a stronger model family. Ensembles are crafts that manipulate exactly these two terms: bagging (random forests) averages variance away, boosting stacks weak learners to grind bias down. Every evaluation tool — cross-validation, metrics, repeated runs — is, at bottom, your best possible prediction of your own exam score before the paper is handed out.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**泛化误差（Generalization Error）**：模型在总体新样本上的期望损失，不可直接观测；我们的一切手段都是在给它做区间估计。训练误差对它通常偏乐观，两者之差即**过拟合乐观度**。",
        "**留出法（Hold-out）**：一次性按比例（如 7:3 或 8:1:1 训练:验证:测试）切分；简单便宜，但结果吃切分运气，小数据下方差大。",
        "**K 折交叉验证（K-fold CV）**：均分 K 份，轮流以其中 1 份为验证、其余训练，取 K 次平均；分类常用**分层 K 折**保持类别比例；K 越大估计偏差越小但方差越大、越贵，5 或 10 折是常用折中。",
        "**walk-forward 验证**：时间序列专用——只在历史数据上训练、预测未来一小段，窗口逐步前移；任何「用未来预测过去」的随机切分都是泄漏。",
        "**偏差-方差分解（Bias-Variance Decomposition）**：期望预测误差 = $\\mathrm{Bias}^2$ + Var + $\\sigma^2$；模型容量谱系上，线性模型高偏差端、深树高方差端，随机森林压方差、boosting 压偏差。",
        "**混淆矩阵与 precision/recall/F1**：precision $=\\frac{TP}{TP+FP}$ 衡量「报出的准不准」，recall $=\\frac{TP}{TP+FN}$ 衡量「该报的漏没漏」，$F_1$ 为二者调和平均；$F_\\beta$ 用 $\\beta$ 调偏好。",
        "**ROC/AUC 与 PR 曲线**：ROC 画 TPR 对 FPR 随阈值变化，AUC 等于「随机正样本得分高于随机负样本」的概率；类别极不平衡时 ROC 过于乐观，应看 PR 曲线与 average precision。",
        "**数据泄漏（Data Leakage）**：任何形式的目标信息或未来信息提前进入特征或训练流程；把缩放、插补、特征选择全部放进 CV 的 pipeline 内做，是标准防线。",
      ],
      itemsEn: [
        "**Generalization error**: the expected loss of a model on fresh population samples — never directly observable; every technique we have is an interval estimate of it. Training error is typically optimistic, and the difference is the overfitting optimism.",
        "**Hold-out**: split once by ratio (e.g. 8:1:1 train:validation:test); simple and cheap, but the result depends on split luck, with high variance on small data.",
        "**K-fold cross-validation**: split into K folds, take turns holding out one fold for validation and averaging the K scores; classification usually uses **stratified K-fold** to preserve class ratios; larger K lowers bias but raises variance and cost — 5 or 10 folds is the standard compromise.",
        "**Walk-forward validation**: for time series only — train on the past, forecast a short future step, slide the window forward; any random split that uses the future to predict the past is leakage.",
        "**Bias-variance decomposition**: expected prediction error = $\\mathrm{Bias}^2$ + Var + $\\sigma^2$; along the capacity spectrum linear models sit at the high-bias end and deep trees at the high-variance end, random forests suppress variance and boosting suppresses bias.",
        "**Confusion matrix and precision/recall/F1**: precision $=\\frac{TP}{TP+FP}$ asks \"are the alarms accurate\", recall $=\\frac{TP}{TP+FN}$ asks \"were any alarms missed\", and $F_1$ is their harmonic mean; $F_\\beta$ tunes the preference.",
        "**ROC/AUC and PR curves**: the ROC plots TPR against FPR over thresholds, and AUC equals the probability that a random positive outranks a random negative; under severe class imbalance ROC flatters too much — look at PR curves and average precision instead.",
        "**Data leakage**: any form of target or future information sneaking into features or the training procedure; running scaling, imputation, and feature selection inside the CV pipeline is the standard line of defense.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 偏差-方差分解

设真实规律 $y = f(x) + \\varepsilon$，噪声 $\\mathbb{E}[\\varepsilon] = 0$、$\\mathrm{Var}[\\varepsilon] = \\sigma^2$。在不同训练集上重训会得到不同模型 $\\hat{f}(x)$，考察它在固定点 $x$ 处对新样本的期望平方误差，先加减 $\\mathbb{E}[\\hat{f}(x)]$ 再展开：

$$\\mathbb{E}\\big[(y - \\hat{f})^2\\big] = \\underbrace{\\big(f - \\mathbb{E}[\\hat{f}]\\big)^2}_{\\mathrm{Bias}^2} + \\underbrace{\\mathbb{E}\\big[(\\hat{f} - \\mathbb{E}[\\hat{f}])^2\\big]}_{\\mathrm{Var}} + \\underbrace{\\sigma^2}_{\\text{噪声}}$$

交叉项为零是关键一步：$\\varepsilon$ 与 $\\hat f$（只依赖训练集）独立，且 $y - \\mathbb{E}[\\hat f] = \\varepsilon + (f - \\mathbb{E}[\\hat f])$ 中两部分一个均值为零、一个为常数。三项各有脾气：**偏差**只随模型族变弱而增大，换数据治不了它；**方差**随容量与对样本的敏感度增大，换数据能压它；**噪声**是任何模型的原罪。U 形风险曲线正是 $\\mathrm{Bias}^2$ 单调降、Var 单调升之和的轮廓。

### 2. 交叉验证估计的偏差与方差

留出法只用一份验证集，估计方差大；K 折 CV 用 $K$ 份平均，看似更好，但有两处微妙之处。其一，每折的训练集只有 $\\frac{K-1}{K}n$ 个样本，比最终模型少了 $1/K$ 的数据，故 CV 得分对全量训练性能**偏悲观**，且 $K$ 越大这种偏差越小。其二，$K$ 次训练所用的数据集高度重叠，得分之间强相关，$K$ 很大（极端到 LOO）时**估计方差反而可能上升**。「偏差要小、方差可控、计算可负担」的交点，实践上就在 5–10 折；再套一层外层测试集与多次重复（repeated CV）报告均值 ± 标准差，才是诚实的姿势。

### 3. 分类指标：从混淆矩阵到 AUC

按阈值把预测分正负，得混淆矩阵四元组 $(TP, FP, FN, TN)$：

$$\\text{precision} = \\frac{TP}{TP+FP}, \\qquad \\text{recall} = \\frac{TP}{TP+FN}, \\qquad F_1 = \\frac{2PR}{P+R} = \\frac{2TP}{2TP+FP+FN} .$$

$F_1$ 是调和平均：一项塌了整体就塌，比算术平均严苛，天然惩罚「全预测为正」的作弊（recall=1 但 precision 崩）。把阈值从 1 滑到 0，每步算一组 $(TP, FP)$，归一化后即 **ROC 曲线**（横轴 $FPR = FP/(FP+TN)$，纵轴 $TPR = TP/(TP+FN)$）。曲线下面积 **AUC 恰等于「随机抽一个正样本，其得分高于随机负样本」的概率**（即 Mann–Whitney U 统计量除以 $n_+ n_-$）——它只依赖排序、与阈值无关。负样本极多时 $FP+TN$ 巨大，FPR 几乎不动，ROC 看着漂亮；此时应看 PR 曲线，因为 precision 的分母不含海量真负例，对不平衡敏感得多。

### 4. 回归指标与 $R^2$

$$\\mathrm{MSE} = \\frac{1}{n}\\sum_i (y_i - \\hat{y}_i)^2, \\qquad \\mathrm{MAE} = \\frac{1}{n}\\sum_i |y_i - \\hat{y}_i|, \\qquad R^2 = 1 - \\frac{\\sum_i (y_i - \\hat{y}_i)^2}{\\sum_i (y_i - \\bar{y})^2}$$

MSE 平方放大离群点（对高斯噪声是最优评分），MAE 对离群点稳健但不可微；$R^2$ 以「预测均值」为零分基准，$R^2 = 0.8$ 意味着解释了 80% 的方差。注意 $R^2$ 也可在测试集上为负——比瞎猜平均值还差。验证噪声 $\\sigma^2$ 正是 MSE 在完美模型处的极限，报告时最好换算回与 $y$ 同量纲的 RMSE。`,
      markdownEn: `### 1. The bias-variance decomposition

Let the true law be $y = f(x) + \\varepsilon$ with $\\mathbb{E}[\\varepsilon] = 0$ and $\\mathrm{Var}[\\varepsilon] = \\sigma^2$. Retraining on different training sets yields different models $\\hat{f}(x)$; for the expected squared error at a fixed point $x$ against a fresh sample, insert and subtract $\\mathbb{E}[\\hat{f}(x)]$ and expand:

$$\\mathbb{E}\\big[(y - \\hat{f})^2\\big] = \\underbrace{\\big(f - \\mathbb{E}[\\hat{f}]\\big)^2}_{\\mathrm{Bias}^2} + \\underbrace{\\mathbb{E}\\big[(\\hat{f} - \\mathbb{E}[\\hat{f}])^2\\big]}_{\\mathrm{Var}} + \\underbrace{\\sigma^2}_{\\text{noise}}$$

The cross term vanishing is the crux: $\\varepsilon$ is independent of $\\hat f$ (which sees only training data), and in $y - \\mathbb{E}[\\hat f] = \\varepsilon + (f - \\mathbb{E}[\\hat f])$ one part is zero-mean while the other is constant. The three terms behave differently: **bias** grows only as the model family weakens — new data cannot fix it; **variance** grows with capacity and sample-sensitivity — more data does crush it; **noise** is every model's original sin. The U-shaped risk curve is exactly the profile of $\\mathrm{Bias}^2$ falling monotonically plus Var rising monotonically.

### 2. Bias and variance of the cross-validation estimate

Hold-out judges by a single validation set, so the estimate has high variance; K-fold CV averages $K$ scores, but two subtleties remain. First, each fold trains on only $\\frac{K-1}{K}n$ samples — $1/K$ less data than the final model — so CV scores are **pessimistically biased** relative to full-data performance, a bias that shrinks as $K$ grows. Second, the $K$ training sets overlap heavily, making the scores strongly correlated, so for large $K$ (extreme case: leave-one-out) the **estimator's variance can actually rise**. The intersection of "low bias, controlled variance, affordable compute" sits at 5–10 folds in practice; wrap it with an untouched outer test set and repeated runs reported as mean ± standard deviation for the honest posture.

### 3. Classification metrics: from confusion matrix to AUC

Thresholding predictions yields the quadruple $(TP, FP, FN, TN)$:

$$\\text{precision} = \\frac{TP}{TP+FP}, \\qquad \\text{recall} = \\frac{TP}{TP+FN}, \\qquad F_1 = \\frac{2PR}{P+R} = \\frac{2TP}{2TP+FP+FN} .$$

$F_1$ is a harmonic mean: if either factor collapses, so does the whole — stricter than an arithmetic mean, and it naturally punishes the "predict everything positive" cheat (recall = 1 but precision craters). Slide the threshold from 1 to 0, compute $(TP, FP)$ at each step, normalize, and you have the **ROC curve** (horizontal $FPR = FP/(FP+TN)$, vertical $TPR = TP/(TP+FN)$). The area under it — **AUC — equals exactly the probability that a randomly drawn positive scores above a randomly drawn negative** (the Mann–Whitney U statistic divided by $n_+ n_-$): it depends only on ranking, not on any threshold. With very many negatives, $FP+TN$ is huge, FPR barely moves, and ROC looks flattering; switch to PR curves, whose precision denominator excludes the mass of true negatives and is far more imbalance-sensitive.

### 4. Regression metrics and $R^2$

$$\\mathrm{MSE} = \\frac{1}{n}\\sum_i (y_i - \\hat{y}_i)^2, \\qquad \\mathrm{MAE} = \\frac{1}{n}\\sum_i |y_i - \\hat{y}_i|, \\qquad R^2 = 1 - \\frac{\\sum_i (y_i - \\hat{y}_i)^2}{\\sum_i (y_i - \\bar{y})^2}$$

MSE's squaring amplifies outliers (and is the proper scoring rule for Gaussian noise), MAE is outlier-robust but non-differentiable; $R^2$ scores "predict the mean" as zero, so $R^2 = 0.8$ means 80% of the variance is explained. Note $R^2$ can go negative on test data — worse than guessing the mean. The irreducible noise $\\sigma^2$ is exactly the MSE floor a perfect model hits; when reporting, convert back to RMSE so units match $y$.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `想象两座画板并排放着。左边的画板上，虚线是被雾遮住的真实曲线，橙点是带噪声的采样，实线是当前模型；右边画板上是「误差–容量」坐标图，横轴是多项式阶数，两条曲线分别是训练误差与验证误差。

- 把阶数拖到 1：实线几乎是一条斜棍，穿过不了山的弯曲，左右两板同时显示「误差又高又贴近」——欠拟合区，高偏差；
- 拖到 3–5：实线贴合虚线，右板两条曲线一起落到谷底，缝隙最窄——合适容量；
- 拖到 15：实线在每个橙点之间疯狂振荡，训练误差趋近 0，右板的验证误差却翘得老高，两条线之间的缝（泛化间隙）越撕越宽——过拟合区，高方差；
- 再把样本数 $n$ 拉大：振荡没有更多支点可抓，过拟合区整体收窄、谷底变低——直观展示「数据是最便宜的正则化」。`,
      markdownEn: `Picture two canvases side by side. On the left, a dashed line hides behind the fog as the true curve, orange dots are noisy samples, and a solid line is the current model; the right canvas plots error against capacity — polynomial degree on the horizontal, training and validation error as two curves.

- Drag the degree to 1: the solid line is a stiff stick that cannot follow the mountain's bends, and both boards read "errors high and close together" — the underfitting, high-bias region;
- Drag to 3–5: the solid line hugs the dashed one, both curves on the right board fall together into the valley's bottom, the gap at its narrowest — right capacity;
- Drag to 15: the solid line thrashes between every orange dot, training error approaches 0 while validation error on the right board swings high and the gap between the curves (the generalization gap) tears wide open — the overfitting, high-variance region;
- Now raise the sample count $n$: the oscillation finds no extra anchor points, the overfitting region narrows and the valley floor drops — "data is the cheapest regularizer", made visible.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "overfit-playground",
      markdown:
        "在过拟合实验室中拖动「多项式阶数」滑杆，同时盯住右侧 U 形误差曲线：训练误差单调下降，验证误差先降后升，把阶数停在验证误差的最低点附近就是模型选择该做的事；再拖动「训练样本数 n」与「标签噪声 σ」，观察谷底位置和泛化间隙如何随之移动，理解数据量与噪声对偏差-方差的各自影响。",
      markdownEn:
        "In the overfitting lab, drag the \"polynomial degree\" slider while watching the U-shaped error curve on the right: training error falls monotonically, validation error falls then rises, and parking the degree near validation error's lowest point is exactly what model selection should do; then drag \"training samples n\" and \"label noise σ\" to watch the valley floor and the generalization gap shift, and see how data volume and noise separately steer bias and variance.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

def kfold_indices(n, k, seed=0):
    """K 折切分：打乱索引后连续切成 k 段"""
    rng = np.random.default_rng(seed)
    order = rng.permutation(n)
    for test_idx in np.array_split(order, k):
        mask = np.ones(n, dtype=bool)
        mask[test_idx] = False
        yield np.where(mask)[0], test_idx  # (训练索引, 验证索引)

def cv_auc(X, y, k=5, seed=0):
    """每折内独立拟合：预处理和训练都只准看训练折"""
    scores = []
    for tr, va in kfold_indices(len(y), k, seed):
        model = LogisticRegression(max_iter=1000).fit(X[tr], y[tr])
        p = model.predict_proba(X[va])[:, 1]
        scores.append(roc_auc_score(y[va], p))
    return np.array(scores)

def auc_from_ranks(y, p):
    """排名公式算 AUC：AUC = (正样本排名和 - n+(n++1)/2) / (n+ * n-)"""
    order = np.argsort(p, kind="mergesort")
    ranks = np.empty(len(p), dtype=float)
    ranks[order] = np.arange(1, len(p) + 1)
    # 并列得分取平均秩（处理 ties）
    _, inv, counts = np.unique(p, return_inverse=True, return_counts=True)
    sums = np.bincount(inv, weights=ranks)
    ranks = (sums / counts)[inv]
    n_pos = y.sum(); n_neg = len(y) - n_pos
    return (ranks[y == 1].sum() - n_pos * (n_pos + 1) / 2) / (n_pos * n_neg)

X, y = make_classification(n_samples=2000, n_features=20, weights=[0.9, 0.1],
                           random_state=0)
scores = cv_auc(X, y)
print("5 折 AUC:", np.round(scores, 4))
print("均值 ± 标准差: %.4f ± %.4f" % (scores.mean(), scores.std()))

model = LogisticRegression(max_iter=1000).fit(X, y)
p = model.predict_proba(X)[:, 1]
print("手写排名 AUC:", round(auc_from_ranks(y, p), 6))
print("sklearn AUC :", round(roc_auc_score(y, p), 6))
\`\`\`

> 实际使用 \`sklearn.model_selection.cross_val_score(model, X, y, cv=StratifiedKFold(5), scoring="roc_auc")\` 做分层交叉验证；一切缩放/特征选择都装进 \`Pipeline\` 再交给 CV，从结构上杜绝泄漏。`,
      markdownEn: `\`\`\`python
import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

def kfold_indices(n, k, seed=0):
    """K-fold splits: shuffle indices, then cut into k contiguous chunks"""
    rng = np.random.default_rng(seed)
    order = rng.permutation(n)
    for test_idx in np.array_split(order, k):
        mask = np.ones(n, dtype=bool)
        mask[test_idx] = False
        yield np.where(mask)[0], test_idx  # (train indices, validation indices)

def cv_auc(X, y, k=5, seed=0):
    """Each fold fits independently: preprocessing and training may only see the training fold"""
    scores = []
    for tr, va in kfold_indices(len(y), k, seed):
        model = LogisticRegression(max_iter=1000).fit(X[tr], y[tr])
        p = model.predict_proba(X[va])[:, 1]
        scores.append(roc_auc_score(y[va], p))
    return np.array(scores)

def auc_from_ranks(y, p):
    """Rank-formula AUC: AUC = (sum of positive ranks - n+(n++1)/2) / (n+ * n-)"""
    order = np.argsort(p, kind="mergesort")
    ranks = np.empty(len(p), dtype=float)
    ranks[order] = np.arange(1, len(p) + 1)
    # tied scores share the average rank
    _, inv, counts = np.unique(p, return_inverse=True, return_counts=True)
    sums = np.bincount(inv, weights=ranks)
    ranks = (sums / counts)[inv]
    n_pos = y.sum(); n_neg = len(y) - n_pos
    return (ranks[y == 1].sum() - n_pos * (n_pos + 1) / 2) / (n_pos * n_neg)

X, y = make_classification(n_samples=2000, n_features=20, weights=[0.9, 0.1],
                           random_state=0)
scores = cv_auc(X, y)
print("5-fold AUC:", np.round(scores, 4))
print("mean ± std: %.4f ± %.4f" % (scores.mean(), scores.std()))

model = LogisticRegression(max_iter=1000).fit(X, y)
p = model.predict_proba(X)[:, 1]
print("hand-written rank AUC:", round(auc_from_ranks(y, p), 6))
print("sklearn AUC          :", round(roc_auc_score(y, p), 6))
\`\`\`

> In practice use \`sklearn.model_selection.cross_val_score(model, X, y, cv=StratifiedKFold(5), scoring="roc_auc")\` for stratified cross-validation, and wrap every scaling/feature-selection step in a \`Pipeline\` before handing it to CV — structurally leakage-proof.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `**按任务选指标（速查）**：

- **类别不平衡的分类**（欺诈检测、疾病筛查）：看 PR 曲线 / average precision 与特定 recall 下的 precision；准确率 99% 的「全预测健康」模型在 1% 患病率下毫无价值；
- **阈值由业务定**：宁可错杀的安检选高 recall，广告点击出价按期望价值选阈值；上线前用验证集画 precision-recall 权衡曲线，让业务在曲线上挑点；
- **回归**：报 RMSE（与目标同量纲）+ MAE（抗离群点视角）+ $R^2$（相对基线的解释力）三件套；
- **时间序列**：一律 walk-forward，禁用随机 K 折；
- **概率要能信**：需要「违约概率」而非只有排序时，检查 reliability diagram 是否贴近对角线，必要时做 Platt/等渗校准。

**工程纪律清单**：

1. 测试集是「封印的信封」：调参、选特征、换模型全在验证协议内完成，测试集只在最终揭晓一次；反复偷看测试集等于把它用成了验证集（selection bias）；
2. 一切依赖数据统计量的变换（标准化、插补、编码、特征选择）放进 pipeline，在每折训练集内部重新拟合；
3. 换随机种子重跑 5–10 次，报**均值 ± 标准差**；两个模型差距小于标准差就别急着宣布胜利，必要时做配对检验（如配对 t 检验 / Nadeau–Bengio 修正）；
4. 模型族的直觉谱系：线性模型欠拟合风险高（加特征、换核），深树/大网络过拟合风险高（加数据、加正则、做集成），交叉验证曲线上的形状就是你的听诊器。`,
      markdownEn: `**Metrics by task (cheat sheet)**:

- **Imbalanced classification** (fraud, disease screening): read PR curves / average precision and precision at a fixed recall; a "predict everyone healthy" model scoring 99% accuracy at 1% prevalence is worthless;
- **Thresholds are business decisions**: security screening that would rather over-search picks high recall; ad bidding picks the threshold by expected value; before launch, plot the precision-recall trade-off on validation and let the business pick a point on it;
- **Regression**: report the trio RMSE (same units as the target) + MAE (outlier-robust view) + $R^2$ (explanatory power over the baseline);
- **Time series**: always walk-forward; random K-fold is forbidden;
- **Trustworthy probabilities**: when you need a default *probability*, not just a ranking, check that the reliability diagram hugs the diagonal and calibrate (Platt / isotonic) if it does not.

**Engineering discipline checklist**:

1. The test set is a sealed envelope: all tuning, feature picking, and model swaps happen inside the validation protocol, and the test set is opened exactly once; peeking at it repeatedly turns it into a validation set (selection bias);
2. Every transform that reads data statistics (scaling, imputation, encoding, feature selection) belongs in the pipeline, refit inside each fold's training set;
3. Rerun with 5–10 random seeds and report **mean ± std**; if two models differ by less than the std, do not declare victory — use a paired test when it matters (paired t with the Nadeau–Bengio correction);
4. Intuitions along the model-family spectrum: linear models lean toward underfitting (add features, add kernels), deep trees and big networks lean toward overfitting (add data, regularize, ensemble) — the shape of your cross-validation curves is the stethoscope.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "me-q1",
          question: "偏差-方差分解 E[(y−f̂)²] = Bias² + Var + σ² 中，下列哪项是降低「方差」最有效的手段？",
          options: [
            "把线性模型换成更深更复杂的模型族",
            "增加训练样本量（并配合 bagging 等平均化手段）",
            "给特征做标准化",
            "减小验证集的比例",
          ],
          correctIndex: 1,
          explanation:
            "方差衡量换一批训练数据后预测的抖动，样本越多模型越稳定，bagging 显式平均掉方差；换更复杂的模型族通常增方差减偏差，标准化与切分比例不改变泛化方差本身。",
        },
        {
          id: "me-q2",
          question: "正样本只占 1% 的数据集上，模型 AUC 0.95、准确率 97%。此时优先看哪个指标更合适？",
          options: [
            "继续看准确率，97% 已经很好",
            "看 PR 曲线与特定召回率下的精确率，因为 ROC 在负样本极多时过于乐观",
            "只看损失函数曲线",
            "看训练集上的 AUC",
          ],
          correctIndex: 1,
          explanation:
            "负样本基数巨大时 FPR 分母巨大，ROC 曲线天然好看；precision 的分母不含真负例，对不平衡敏感。「全预测负」也有约 99% 准确率，准确率同样不可信。",
        },
        {
          id: "me-q3",
          question: "哪种做法构成数据泄漏？",
          options: [
            "在每折的训练集内部拟合 StandardScaler，再变换验证折",
            "先在全量数据上做标准化和缺失值插补，之后再切分训练/验证集",
            "对时间序列用 walk-forward 切分",
            "用分层 K 折保持各类别比例",
          ],
          correctIndex: 1,
          explanation:
            "全量预处理让训练统计量（均值、中位数等）提前吸收了验证集信息，验证得分虚高；正确姿势是把 scaler/插补器放进 Pipeline，让 CV 在每折内部重新拟合。",
        },
      ],
      quizEn: [
        {
          id: "me-q1",
          question: "In the decomposition E[(y−f̂)²] = Bias² + Var + σ², which is the most effective way to reduce \"variance\"?",
          options: [
            "Swapping the linear model for a deeper, more complex model family",
            "Adding more training samples (plus averaging schemes like bagging)",
            "Standardizing the features",
            "Shrinking the validation split",
          ],
          correctIndex: 1,
          explanation:
            "Variance measures how much predictions jitter when the training data changes; more samples stabilize the model and bagging averages variance away explicitly. A more complex family usually trades variance up for bias down; scaling and split ratios do not change generalization variance itself.",
        },
        {
          id: "me-q2",
          question: "On a dataset where positives are 1%, a model gets AUC 0.95 and accuracy 97%. What should you look at instead?",
          options: [
            "Keep watching accuracy — 97% is already good",
            "PR curves and precision at fixed recall, because ROC is too optimistic with so many negatives",
            "Just the training loss curve",
            "AUC measured on the training set",
          ],
          correctIndex: 1,
          explanation:
            "With a huge negative base the FPR denominator is enormous, so ROC curves look flattering by construction; precision's denominator excludes true negatives and is far more imbalance-sensitive. \"Predict all negative\" alone scores ~99% accuracy, so accuracy is untrustworthy too.",
        },
        {
          id: "me-q3",
          question: "Which practice constitutes data leakage?",
          options: [
            "Fitting StandardScaler inside each fold's training set, then transforming the validation fold",
            "Standardizing and imputing missing values on the full dataset before splitting into train/validation",
            "Using walk-forward splits for time series",
            "Using stratified K-fold to preserve class ratios",
          ],
          correctIndex: 1,
          explanation:
            "Preprocessing on the full data lets training statistics (means, medians, etc.) absorb validation information in advance, inflating validation scores; the fix is putting scalers/imputers in a Pipeline so CV refits them inside every fold.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "目标是泛化误差：期望误差 = $\\mathrm{Bias}^2 + \\mathrm{Var} + \\sigma^2$，偏差靠更强模型族与更多特征压，方差靠更多数据与平均化压，噪声是不可约下限。",
        "验证误差随容量呈 U 形，谷底即工作点；泛化间隙随容量与数据量变化，交叉验证曲线是诊断仪。",
        "估计流程：留出法简单、分层 K 折（5–10）是默认、时间序列用 walk-forward；测试集只拆封一次，多次运行报均值 ± 标准差。",
        "指标跟着业务走：不平衡看 PR/average precision 与指定 recall 下的 precision，阈值在验证集上按代价选；回归报 RMSE/MAE/$R^2$；概率要紧就校准。",
        "泄漏是头号杀手：统计量类预处理全部进 pipeline、在折内拟合；时间特征严禁偷看未来。",
      ],
      itemsEn: [
        "Generalization error is the target: expected error = $\\mathrm{Bias}^2 + \\mathrm{Var} + \\sigma^2$ — crush bias with stronger families and richer features, crush variance with more data and averaging; noise is the irreducible floor.",
        "Validation error is U-shaped in capacity and the valley bottom is your operating point; the generalization gap moves with capacity and data size, and CV curves are the diagnostic instrument.",
        "Estimation protocols: hold-out is simple, stratified 5–10-fold is the default, time series uses walk-forward; unseal the test set exactly once and report mean ± std over repeated runs.",
        "Metrics follow the business: under imbalance read PR / average precision and precision at fixed recall, pick thresholds on validation by cost; for regression report RMSE/MAE/$R^2$; calibrate when probabilities must be trusted.",
        "Leakage is the number-one killer: fit all statistic-based preprocessing inside the pipeline per fold, and never let time features peek into the future.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "偏差-方差分解建立在期望与方差的运算律上（概率基础节点）；交叉验证估计的乐观/悲观偏差呼应贝叶斯视角下「估计量也有抽样分布」的思想（贝叶斯统计节点）。线性回归的 MSE 与 $R^2$ 在此升级为评估语言；逻辑回归的 sigmoid 输出使 ROC/AUC 和阈值选择成为可能；K-means 的肘部法本质就是在验证「模型复杂度–拟合收益」的拐点；而正则化、早停、dropout 与集成方法，都是围绕压低偏差或方差的工程手段。",
      markdownEn:
        "The bias-variance decomposition rests on the calculus of expectations and variances (probability-basics node), and the optimistic/pessimistic bias of cross-validation estimates echoes the Bayesian idea that estimators themselves have sampling distributions (bayes-statistics node). Linear regression's MSE and $R^2$ are upgraded here into evaluation language; logistic regression's sigmoid outputs make ROC/AUC and threshold choice possible; K-means' elbow method is really validating the knee of the complexity-versus-fit trade-off; and regularization, early stopping, dropout, and ensembles are all engineering moves that press down bias or variance.",
      relatedNodes: ["ml-model-evaluation", "math-probability", "math-statistics", "ml-linear-regression"],
      relatedCourses: ["linear-regression", "logistic-regression", "k-means"],
    },
  ],
};
