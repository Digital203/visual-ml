import type { Course, ExperimentMeta } from "@/lib/types";
import { linearAlgebraCourse } from "@/content/courses/linear-algebra";
import { matrixOperationsCourse } from "@/content/courses/matrix-operations";
import { probabilityCourse } from "@/content/courses/probability-basics";
import { bayesStatisticsCourse } from "@/content/courses/bayes-statistics";
import { calculusCourse } from "@/content/courses/calculus-differentiation";
import { chainRuleOptimizationCourse } from "@/content/courses/chain-rule-optimization";
import { linearRegressionCourse } from "@/content/courses/linear-regression";
import { logisticRegressionCourse } from "@/content/courses/logistic-regression";
import { knnCourse } from "@/content/courses/knn";
import { naiveBayesCourse } from "@/content/courses/naive-bayes";
import { decisionTreeCourse } from "@/content/courses/decision-tree";
import { decisionTreeAdvancedCourse } from "@/content/courses/decision-tree-advanced";
import { randomForestCourse } from "@/content/courses/random-forest";
import { gradientBoostingCourse } from "@/content/courses/gradient-boosting";
import { svmKernelCourse } from "@/content/courses/svm-kernel";
import { kMeansCourse } from "@/content/courses/k-means";
import { dimensionalityReductionCourse } from "@/content/courses/dimensionality-reduction";
import { modelEvaluationCourse } from "@/content/courses/model-evaluation";
import { perceptronCourse } from "@/content/courses/perceptron";
import { lossFunctionsCourse } from "@/content/courses/loss-functions";
import { neuralNetworkCourse } from "@/content/courses/neural-network";
import { backpropagationCourse } from "@/content/courses/backpropagation";
import { sgdCourse } from "@/content/courses/stochastic-gradient-descent";
import { regularizationCourse } from "@/content/courses/regularization-dropout";
import { normalizationCourse } from "@/content/courses/normalization-techniques";
import { cnnCourse } from "@/content/courses/cnn";
import { rnnLstmCourse } from "@/content/courses/rnn-lstm";
import { gruCourse } from "@/content/courses/gru";
import { transformerCourse } from "@/content/courses/transformer";
import { gnnMpnnCourse } from "@/content/courses/gnn-mpnn";
import { vitEquivariantCourse } from "@/content/courses/vit-equivariant";
import { llmOverviewCourse } from "@/content/courses/llm-overview";
import { pretrainingFinetuningCourse } from "@/content/courses/pretraining-finetuning";
import { alignmentRlhfCourse } from "@/content/courses/alignment-rlhf";
import { peftMoeCourse } from "@/content/courses/peft-moe";
import { ragAgentsCourse } from "@/content/courses/rag-agents";
import { diffusionCourse } from "@/content/courses/diffusion";
import { multimodalCourse } from "@/content/courses/multimodal";
import { representationLearningCourse } from "@/content/courses/representation-learning";
import { generativeFlowCourse } from "@/content/courses/generative-models-flow";
import { reinforcementLearningCourse } from "@/content/courses/reinforcement-learning";
import { worldModelsCourse } from "@/content/courses/world-models";
import { scalingEmergenceCourse } from "@/content/courses/scaling-emergence";
import { ai4ScienceCourse } from "@/content/courses/ai4science";

/** Display order = array order: mathematical foundations → classical ML →
 *  deep-learning fundamentals → architectures → the LLM era → frontier. */
export const COURSES: Course[] = [
  linearAlgebraCourse,
  matrixOperationsCourse,
  probabilityCourse,
  bayesStatisticsCourse,
  calculusCourse,
  chainRuleOptimizationCourse,
  linearRegressionCourse,
  logisticRegressionCourse,
  knnCourse,
  naiveBayesCourse,
  decisionTreeCourse,
  decisionTreeAdvancedCourse,
  randomForestCourse,
  gradientBoostingCourse,
  svmKernelCourse,
  kMeansCourse,
  dimensionalityReductionCourse,
  modelEvaluationCourse,
  perceptronCourse,
  lossFunctionsCourse,
  neuralNetworkCourse,
  backpropagationCourse,
  sgdCourse,
  regularizationCourse,
  normalizationCourse,
  cnnCourse,
  rnnLstmCourse,
  gruCourse,
  transformerCourse,
  gnnMpnnCourse,
  vitEquivariantCourse,
  llmOverviewCourse,
  pretrainingFinetuningCourse,
  alignmentRlhfCourse,
  peftMoeCourse,
  ragAgentsCourse,
  diffusionCourse,
  multimodalCourse,
  representationLearningCourse,
  generativeFlowCourse,
  reinforcementLearningCourse,
  worldModelsCourse,
  scalingEmergenceCourse,
  ai4ScienceCourse,
];

export function getCourse(slug: string): Course | undefined {
  return COURSES.find((c) => c.slug === slug);
}

export function getCourseSlugs(): string[] {
  return COURSES.map((c) => c.slug);
}

export const EXPERIMENTS: ExperimentMeta[] = [
  {
    id: "gradient-descent",
    title: "Gradient Descent Simulator",
    titleZh: "梯度下降模拟器",
    description:
      "在多种损失曲面上调整学习率与步数，观察梯度下降轨迹、损失变化与发散现象。",
    descriptionEn:
      "Tune the learning rate and number of steps on several loss surfaces; watch the gradient descent trajectory, the loss curve, and divergence.",
    courseSlug: "linear-regression",
    tags: ["optimization", "loss surface"],
    questions: [
      "学习率为 0.1 与 1.5 时，轨迹有什么区别？为什么？",
      "在 Rosenbrock 曲面上，学习率多大时会发散？",
      "鞍点附近梯度很小，梯度下降会如何运动？",
    ],
    questionsEn: [
      "How do the trajectories differ when the learning rate is 0.1 vs 1.5? Why?",
      "On the Rosenbrock surface, how large must the learning rate be before the iteration diverges?",
      "Near a saddle point the gradient is tiny; how does gradient descent move there?",
    ],
  },
  {
    id: "nn-playground",
    title: "Neural Network Playground",
    titleZh: "神经网络实验场",
    description:
      "选择数据集、调整隐藏层结构与激活函数、训练网络，实时观察决策边界与损失曲线。",
    descriptionEn:
      "Pick a dataset, adjust the hidden-layer architecture and activation function, train the network, and watch the decision boundary and loss curve in real time.",
    courseSlug: "neural-network",
    tags: ["deep learning", "classification"],
    questions: [
      "为什么单个隐藏层神经元无法学会 XOR？",
      "Sigmoid、Tanh、ReLU 三种激活函数的决策边界形状有何不同？",
      "学习率过大或过小时，损失曲线会呈现什么特征？",
    ],
    questionsEn: [
      "Why can't a single hidden-layer neuron learn XOR?",
      "How do the decision boundary shapes differ among Sigmoid, Tanh, and ReLU activations?",
      "What does the loss curve look like when the learning rate is too large or too small?",
    ],
  },
  {
    id: "attention",
    title: "Attention Visualizer",
    titleZh: "注意力可视化器",
    description:
      "输入 token 序列，查看 Q/K/V 矩阵、缩放点积得分、Softmax 权重与多头注意力差异。",
    descriptionEn:
      "Enter a token sequence to inspect the Q/K/V matrices, scaled dot-product scores, Softmax weights, and how the heads differ.",
    courseSlug: "transformer",
    tags: ["transformer", "attention"],
    questions: [
      "注意力权重矩阵每一行的和是多少？为什么？",
      "不同 head 的注意力分布有何不同？",
      "把温度/维度改变后，注意力变得更集中还是更分散？",
    ],
    questionsEn: [
      "What does each row of the attention weight matrix sum to? Why?",
      "How do the attention distributions differ from head to head?",
      "After changing the temperature/dimension, does attention become more concentrated or more diffuse?",
    ],
  },
  {
    id: "linear-regression",
    title: "Linear Regression Fitter",
    titleZh: "线性回归拟合器",
    description:
      "调整斜率与截距，观察残差与 MSE 变化；或让梯度下降自动寻找最优直线。",
    descriptionEn:
      "Adjust the slope and intercept to watch the residuals and MSE change, or let gradient descent find the best-fit line automatically.",
    courseSlug: "linear-regression",
    tags: ["regression", "least squares"],
    questions: [
      "残差平方和最小的时候，直线有什么特征？",
      "学习率过小时，梯度下降需要多少步才能到达最优解？",
      "改变一个数据点，最优直线会如何移动？",
    ],
    questionsEn: [
      "When the sum of squared residuals is smallest, what is special about the line?",
      "With a too-small learning rate, how many steps does gradient descent need to reach the optimum?",
      "If you change one data point, how does the optimal line move?",
    ],
  },
  {
    id: "kmeans",
    title: "K-means Clustering Simulator",
    titleZh: "K-means 聚类模拟器",
    description:
      "调整聚类数 K，单步或自动运行 Lloyd 算法，观察质心移动与样本重新分配。",
    descriptionEn:
      "Adjust the number of clusters K and run the Lloyd algorithm step by step or automatically, watching centroids move and samples get reassigned.",
    courseSlug: "k-means",
    tags: ["clustering", "unsupervised"],
    questions: [
      "更换初始化后，最终聚类结果是否相同？",
      "K=2 与 K=5 时 inertia 如何变化？",
      "为什么样本在迭代中会不断换颜色（重新分配）？",
    ],
    questionsEn: [
      "Does a different initialization give the same final clustering?",
      "How does the inertia change between K=2 and K=5?",
      "Why do samples keep changing color (being reassigned) as the iterations run?",
    ],
  },
  {
    id: "cnn-explorer",
    title: "CNN Convolution Explorer",
    titleZh: "卷积探索器",
    description:
      "选择图案与卷积核，观察特征图如何响应；编辑核权重、调整步幅与填充。",
    descriptionEn:
      "Pick a pattern and a convolution kernel to see how the feature map responds; edit the kernel weights and adjust the stride and padding.",
    courseSlug: "cnn",
    tags: ["cnn", "computer vision"],
    questions: [
      "竖直边缘核在哪一列响应最强？为什么？",
      "把核旋转 90° 后特征图有什么变化？",
      "步幅从 1 改为 2 时，输出尺寸如何变化？",
    ],
    questionsEn: [
      "In which column does the vertical-edge kernel respond most strongly? Why?",
      "What changes in the feature map after you rotate the kernel by 90°?",
      "How does the output size change when the stride goes from 1 to 2?",
    ],
  },
  {
    id: "sigmoid-lab",
    title: "Sigmoid & BCE Lab",
    titleZh: "Sigmoid 概率实验室",
    description:
      "拖动决策直线，同步观察样本概率着色、σ(z) 曲线上的位置、单点 BCE 损失与总损失如何变化。",
    descriptionEn:
      "Drag the decision line and simultaneously watch the per-sample probability coloring, the position on the σ(z) curve, the per-point BCE loss, and how the total loss changes.",
    courseSlug: "logistic-regression",
    tags: ["logistic regression", "loss function"],
    questions: [
      "把直线拖到哪个位置时，平均 BCE 损失最小？和准确率最高的位置一致吗？",
      "一个样本离边界越远，它的损失会怎样变化？",
      "为什么用 BCE 而不是错误个数作为训练目标？",
    ],
    questionsEn: [
      "Where should you drag the line to minimize the average BCE loss? Does that match the position with the highest accuracy?",
      "As a sample moves farther from the boundary, how does its loss change?",
      "Why train against BCE loss instead of the raw number of mistakes?",
    ],
  },
  {
    id: "tree-splitter",
    title: "Decision Tree Split Lab",
    titleZh: "决策树分裂实验室",
    description:
      "在一维数据上拖动分裂阈值，实时看到父/子节点纯度、基尼与熵的分解、以及随阈值变化的信息增益曲线。",
    descriptionEn:
      "Drag the split threshold on 1-D data and see parent/child node purity, the Gini and entropy decomposition, and the information-gain curve as a function of the threshold, all in real time.",
    courseSlug: "decision-tree",
    tags: ["decision tree", "information gain"],
    questions: [
      "阈值放在什么位置时信息增益最大？和类别间隙有什么关系？",
      "Gini 和 Entropy 找到的最优分裂相同吗？为什么？",
      "为什么把数据分成两个 50/50 混合的子节点增益为 0？",
    ],
    questionsEn: [
      "At which threshold is the information gain largest? How does that relate to the gap between the classes?",
      "Do Gini and Entropy find the same optimal split? Why or why not?",
      "Why is the gain zero when the data splits into two 50/50 mixed child nodes?",
    ],
  },
  {
    id: "backprop-stepper",
    title: "Backprop Step-by-Step",
    titleZh: "反向传播拆解器",
    description:
      "在 2→2→1 小网络上逐步执行前向与反向传播，每个节点的数值、局部导数、链式乘积全部显示，并与数值梯度对照校验。",
    descriptionEn:
      "Step through forward and backward propagation on a tiny 2→2→1 network: every node's value, local derivative, and chain-product is displayed and checked against the numerical gradient.",
    courseSlug: "backpropagation",
    tags: ["backpropagation", "chain rule"],
    questions: [
      "∂L/∂z₁ 为什么等于「上游梯度 × (1 − tanh²)」？",
      "把某个权重改为 0，它的上游梯度会怎样变化？",
      "解析梯度和数值梯度为什么能对上？",
    ],
    questionsEn: [
      "Why is ∂L/∂z₁ equal to \"upstream gradient × (1 − tanh²)\"?",
      "If you set a weight to 0, how does its upstream gradient change?",
      "Why do the analytic and numerical gradients agree?",
    ],
  },
  {
    id: "knn-explorer",
    title: "KNN Neighborhood Lab",
    titleZh: "KNN 邻域实验室",
    description:
      "移动查询点，画出它的 K 个近邻、投票结果与全平面决策边界；调整 K 观察边界从锯齿到平滑的演变。",
    descriptionEn:
      "Move the query point to see its K nearest neighbors, the vote, and the decision boundary over the whole plane; adjust K to watch the boundary evolve from jagged to smooth.",
    tags: ["knn", "lazy learning"],
    questions: [
      "K=1 时决策边界为什么呈锯齿状？",
      "把查询点拖到两类交界处，微调 K 会发生什么？",
      "K 等于全部样本数时，KNN 退化成什么？",
    ],
    questionsEn: [
      "Why is the decision boundary jagged when K=1?",
      "What happens if you drag the query point onto the border between the classes and nudge K slightly?",
      "When K equals the total number of samples, what does KNN degenerate into?",
    ],
  },
  {
    id: "pca-projector",
    title: "PCA Projection Lab",
    titleZh: "PCA 投影拆解器",
    description:
      "对二维点云做协方差特征分解，实时显示主方向箭头、逐点投影线、一维投影分布与方差解释比。",
    descriptionEn:
      "Eigen-decompose the covariance of a 2-D point cloud in real time, showing the principal-direction arrow, per-point projection lines, the 1-D projected distribution, and the variance explained.",
    tags: ["pca", "dimensionality reduction"],
    questions: [
      "旋转数据时 PC1 方向跟着变吗？坐标轴方向呢？",
      "主方向拉伸变大时，PC1 的方差解释比如何变化？",
      "为什么「投影方差最大」等价于「重建误差最小」？",
    ],
    questionsEn: [
      "When you rotate the data, does the PC1 direction follow? What about the axis directions?",
      "As the stretch along the principal direction grows, how does PC1's explained variance ratio change?",
      "Why is \"maximizing projected variance\" equivalent to \"minimizing reconstruction error\"?",
    ],
  },
  {
    id: "overfit-playground",
    title: "Overfitting Playground",
    titleZh: "过拟合实验场",
    description:
      "调整多项式阶数、样本量与噪声，实时观察拟合曲线、训练/验证误差的 U 形风险曲线与泛化间隙。",
    descriptionEn:
      "Adjust the polynomial degree, sample size, and noise to watch the fitted curve, the U-shaped train/validation risk curves, and the generalization gap in real time.",
    courseSlug: "neural-network",
    tags: ["overfitting", "generalization"],
    questions: [
      "阶数调到多少时验证误差最低？和训练误差最低的位置一样吗？",
      "把样本数从 8 拉到 60，过拟合区域如何变化？",
      "噪声越大，最优阶数应该更大还是更小？",
    ],
    questionsEn: [
      "At what degree is the validation error lowest? Is that the same place where the training error is lowest?",
      "As you raise the sample count from 8 to 60, how does the overfitting region change?",
      "With more noise, should the optimal degree be larger or smaller?",
    ],
  },
];
