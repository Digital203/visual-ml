import type { KnowledgeNode, Module } from "@/lib/types";

export const MODULES: Module[] = [
  {
    id: "math",
    order: 1,
    title: "Mathematical Foundations",
    titleZh: "数学基础",
    description:
      "线性代数、概率统计与微积分——理解机器学习模型的语言。",
    descriptionEn:
      "Linear algebra, probability and statistics, and calculus — the language for understanding machine learning models.",
    color: "#2b46c8",
  },
  {
    id: "classical",
    order: 2,
    title: "Classical Machine Learning",
    titleZh: "经典机器学习",
    description:
      "从线性回归到聚类，掌握数据驱动方法的核心思想与评估方式。",
    descriptionEn:
      "From linear regression to clustering — master the core ideas and evaluation methods of data-driven approaches.",
    color: "#0e8a7d",
  },
  {
    id: "dl-fundamentals",
    order: 3,
    title: "Deep Learning Fundamentals",
    titleZh: "深度学习基础",
    description:
      "神经元、反向传播与优化器——神经网络如何从数据中学习。",
    descriptionEn:
      "Neurons, backpropagation, and optimizers — how neural networks learn from data.",
    color: "#7a3fc4",
  },
  {
    id: "dl-architectures",
    order: 4,
    title: "Deep Learning Architectures",
    titleZh: "深度学习架构",
    description:
      "CNN、RNN、注意力机制与 Transformer 等经典网络结构。",
    descriptionEn:
      "Classic network architectures such as CNN, RNN, attention mechanisms, and Transformer.",
    color: "#e0662a",
  },
  {
    id: "modern-ai",
    order: 5,
    title: "Modern AI",
    titleZh: "现代 AI",
    description:
      "大语言模型、自注意力、微调与智能体等当代 AI 的关键技术。",
    descriptionEn:
      "Key technologies of contemporary AI: large language models, self-attention, fine-tuning, and agents.",
    color: "#cf3a6b",
  },
  {
    id: "frontier",
    order: 6,
    title: "Frontier Research",
    titleZh: "前沿研究",
    description:
      "对比学习、生成模型、AI for Science 等正在演进的研究方向。",
    descriptionEn:
      "Evolving research directions such as contrastive learning, generative models, and AI for Science.",
    color: "#c78a12",
  },
];

export const KNOWLEDGE_NODES: KnowledgeNode[] = [
  // ---------------- Module 01: Math ----------------
  {
    id: "math-linear-algebra",
    moduleId: "math",
    title: "Linear Algebra",
    titleZh: "线性代数",
    summary:
      "向量、矩阵与线性变换是几乎所有机器学习模型的底层语言。",
    summaryEn:
      "Vectors, matrices, and linear transformations are the underlying language of nearly all machine learning models.",
    courseSlug: "linear-algebra",
    layer: "stable",
  },
  {
    id: "math-vector-matrix",
    moduleId: "math",
    title: "Vector and Matrix",
    titleZh: "向量与矩阵",
    summary:
      "用向量表示样本与特征，用矩阵表示数据集和线性变换。",
    summaryEn:
      "Use vectors to represent samples and features, and matrices to represent datasets and linear transformations.",
    courseSlug: "linear-algebra",
    prerequisites: ["math-linear-algebra"],
    layer: "stable",
  },
  {
    id: "math-matrix-multiplication",
    moduleId: "math",
    title: "Matrix Multiplication",
    titleZh: "矩阵乘法",
    summary:
      "线性层、注意力得分与反向传播的每一步都依赖矩阵乘法。",
    summaryEn:
      "Linear layers, attention scores, and every step of backpropagation rely on matrix multiplication.",
    courseSlug: "matrix-operations",
    prerequisites: ["math-vector-matrix"],
    layer: "stable",
  },
  {
    id: "math-eigen",
    moduleId: "math",
    title: "Eigenvalues and Eigenvectors",
    titleZh: "特征值与特征向量",
    summary:
      "刻画矩阵在特定方向上的缩放行为，是 PCA 与谱方法的基石。",
    summaryEn:
      "Characterizes how a matrix scales along particular directions; the cornerstone of PCA and spectral methods.",
    courseSlug: "matrix-operations",
    prerequisites: ["math-matrix-multiplication"],
    layer: "stable",
  },
  {
    id: "math-probability",
    moduleId: "math",
    title: "Probability Theory",
    titleZh: "概率论",
    summary:
      "随机变量、条件概率与期望，是建模不确定性的工具。",
    summaryEn:
      "Random variables, conditional probability, and expectation — tools for modeling uncertainty.",
    courseSlug: "probability-basics",
    layer: "stable",
  },
  {
    id: "math-distributions",
    moduleId: "math",
    title: "Probability Distributions",
    titleZh: "概率分布",
    summary:
      "高斯、伯努利、分类分布等常见分布对应着不同的似然与损失函数。",
    summaryEn:
      "Common distributions such as Gaussian, Bernoulli, and categorical correspond to different likelihoods and loss functions.",
    courseSlug: "probability-basics",
    prerequisites: ["math-probability"],
    layer: "stable",
  },
  {
    id: "math-bayes",
    moduleId: "math",
    title: "Bayes Theorem",
    titleZh: "贝叶斯定理",
    summary:
      "用先验与新证据更新后验信念，是生成模型与贝叶斯方法的起点。",
    summaryEn:
      "Updates posterior beliefs from priors and new evidence; the starting point of generative and Bayesian methods.",
    courseSlug: "bayes-statistics",
    prerequisites: ["math-probability"],
    layer: "stable",
  },
  {
    id: "math-statistics",
    moduleId: "math",
    title: "Statistics",
    titleZh: "统计学",
    summary:
      "估计、偏差-方差与假设检验，帮助判断模型是否真正有效。",
    summaryEn:
      "Estimation, bias-variance, and hypothesis testing help judge whether a model is truly effective.",
    courseSlug: "bayes-statistics",
    prerequisites: ["math-probability", "math-distributions"],
    layer: "stable",
  },
  {
    id: "math-calculus",
    moduleId: "math",
    title: "Calculus",
    titleZh: "微积分",
    summary:
      "导数刻画变化率，是梯度下降与优化算法的数学基础。",
    summaryEn:
      "Derivatives describe rates of change, the mathematical foundation of gradient descent and optimization algorithms.",
    courseSlug: "calculus-differentiation",
    layer: "stable",
  },
  {
    id: "math-gradient",
    moduleId: "math",
    title: "Gradient and Derivative",
    titleZh: "梯度与导数",
    summary:
      "多元函数的梯度指向最速上升方向，负梯度就是下降方向。",
    summaryEn:
      "The gradient of a multivariate function points in the direction of steepest ascent; the negative gradient is the descent direction.",
    courseSlug: "calculus-differentiation",
    prerequisites: ["math-calculus"],
    layer: "stable",
  },
  {
    id: "math-chain-rule",
    moduleId: "math",
    title: "Chain Rule",
    titleZh: "链式法则",
    summary:
      "复合函数求导规则，是反向传播得以高效计算梯度的核心。",
    summaryEn:
      "The differentiation rule for composite functions, at the heart of backpropagation's efficient gradient computation.",
    courseSlug: "chain-rule-optimization",
    prerequisites: ["math-gradient"],
    layer: "stable",
  },
  {
    id: "math-optimization",
    moduleId: "math",
    title: "Optimization",
    titleZh: "优化",
    summary:
      "寻找使目标函数最小的参数，贯穿所有模型的训练过程。",
    summaryEn:
      "Finding parameters that minimize an objective function, running through the training of every model.",
    courseSlug: "chain-rule-optimization",
    prerequisites: ["math-gradient", "math-chain-rule"],
    layer: "stable",
  },

  // ---------------- Module 02: Classical ML ----------------
  {
    id: "ml-linear-regression",
    moduleId: "classical",
    title: "Linear Regression",
    titleZh: "线性回归",
    summary:
      "用直线（超平面）拟合连续目标，是最基础的监督学习模型。",
    summaryEn:
      "Fits continuous targets with a line (hyperplane), the most basic supervised learning model.",
    courseSlug: "linear-regression",
    prerequisites: ["math-vector-matrix", "math-gradient"],
    layer: "stable",
  },
  {
    id: "ml-logistic-regression",
    moduleId: "classical",
    title: "Logistic Regression",
    titleZh: "逻辑回归",
    summary:
      "通过 Sigmoid 将线性输出映射为概率，解决二分类问题。",
    summaryEn:
      "Maps linear outputs to probabilities via Sigmoid to solve binary classification.",
    courseSlug: "logistic-regression",
    prerequisites: ["ml-linear-regression", "math-probability"],
    layer: "stable",
  },
  {
    id: "ml-knn",
    moduleId: "classical",
    title: "K-Nearest Neighbors",
    titleZh: "K 近邻",
    summary:
      "基于距离的惰性学习：用最近邻居的标签投票做出预测。",
    summaryEn:
      "Distance-based lazy learning: predicts by voting among the nearest neighbors' labels.",
    courseSlug: "knn",
    prerequisites: ["math-vector-matrix"],
    layer: "stable",
  },
  {
    id: "ml-naive-bayes",
    moduleId: "classical",
    title: "Naive Bayes",
    titleZh: "朴素贝叶斯",
    summary:
      "在条件独立假设下应用贝叶斯定理，简单高效的文本分类基线。",
    summaryEn:
      "Applies Bayes' theorem under a conditional independence assumption; a simple, efficient text-classification baseline.",
    courseSlug: "naive-bayes",
    prerequisites: ["math-bayes"],
    layer: "stable",
  },
  {
    id: "ml-decision-tree",
    moduleId: "classical",
    title: "Decision Tree",
    titleZh: "决策树",
    summary:
      "通过递归划分特征空间做出预测，可解释性强的非线性模型。",
    summaryEn:
      "Predicts by recursively partitioning the feature space; a highly interpretable nonlinear model.",
    courseSlug: "decision-tree",
    prerequisites: ["math-probability"],
    layer: "stable",
  },
  {
    id: "ml-random-forest",
    moduleId: "classical",
    title: "Random Forest",
    titleZh: "随机森林",
    summary:
      "多棵决策树的 Bagging 集成，用方差降低换取泛化提升。",
    summaryEn:
      "A Bagging ensemble of decision trees that trades reduced variance for better generalization.",
    courseSlug: "random-forest",
    prerequisites: ["ml-decision-tree"],
    layer: "stable",
  },
  {
    id: "ml-gradient-boosting",
    moduleId: "classical",
    title: "Gradient Boosting",
    titleZh: "梯度提升",
    summary:
      "串行拟合残差的集成方法，表格数据上的强力模型。",
    summaryEn:
      "An ensemble that fits residuals sequentially; a powerful model on tabular data.",
    courseSlug: "gradient-boosting",
    prerequisites: ["ml-decision-tree", "math-gradient"],
    layer: "stable",
  },
  {
    id: "ml-svm",
    moduleId: "classical",
    title: "Support Vector Machine",
    titleZh: "支持向量机",
    summary:
      "最大化间隔的分类器，借助核函数处理非线性边界。",
    summaryEn:
      "A classifier that maximizes the margin, handling nonlinear boundaries with kernel functions.",
    courseSlug: "svm-kernel",
    prerequisites: ["math-optimization"],
    layer: "stable",
  },
  {
    id: "ml-kmeans",
    moduleId: "classical",
    title: "K-means",
    titleZh: "K 均值聚类",
    summary:
      "交替分配样本与更新聚类中心的无监督聚类算法。",
    summaryEn:
      "An unsupervised clustering algorithm that alternates between assigning samples and updating cluster centers.",
    courseSlug: "k-means",
    prerequisites: ["math-vector-matrix"],
    layer: "stable",
  },
  {
    id: "ml-pca",
    moduleId: "classical",
    title: "PCA",
    titleZh: "主成分分析",
    summary:
      "按最大方差方向投影的线性降维方法，与特征值紧密相关。",
    summaryEn:
      "A linear dimensionality-reduction method projecting onto maximum-variance directions, closely tied to eigenvalues.",
    courseSlug: "dimensionality-reduction",
    prerequisites: ["math-eigen"],
    layer: "stable",
  },
  {
    id: "ml-clustering",
    moduleId: "classical",
    title: "Clustering",
    titleZh: "聚类分析",
    summary:
      "在无标签数据中发现分组结构，包括层次聚类与密度聚类。",
    summaryEn:
      "Discovers group structure in unlabeled data, including hierarchical and density-based clustering.",
    courseSlug: "dimensionality-reduction",
    prerequisites: ["ml-kmeans"],
    layer: "stable",
  },
  {
    id: "ml-model-evaluation",
    moduleId: "classical",
    title: "Model Evaluation",
    titleZh: "模型评估",
    summary:
      "交叉验证、混淆矩阵与各种指标，判断模型泛化能力的方法论。",
    summaryEn:
      "Cross-validation, confusion matrices, and various metrics — methodology for judging a model's generalization.",
    courseSlug: "model-evaluation",
    prerequisites: ["math-statistics"],
    layer: "stable",
  },

  // ---------------- Module 03: DL Fundamentals ----------------
  {
    id: "dl-perceptron",
    moduleId: "dl-fundamentals",
    title: "Perceptron",
    titleZh: "感知机",
    summary:
      "最简单的线性二分类神经网络单元，现代深度网络的起点。",
    summaryEn:
      "The simplest linear binary-classification neural unit, the starting point of modern deep networks.",
    courseSlug: "perceptron",
    prerequisites: ["ml-logistic-regression"],
    layer: "stable",
  },
  {
    id: "dl-ann",
    moduleId: "dl-fundamentals",
    title: "Artificial Neural Network",
    titleZh: "人工神经网络",
    summary:
      "多层非线性变换堆叠而成的函数逼近器，通过数据学习表示。",
    summaryEn:
      "A function approximator built from stacked nonlinear layers that learns representations from data.",
    courseSlug: "neural-network",
    prerequisites: ["dl-perceptron", "math-matrix-multiplication"],
    layer: "stable",
  },
  {
    id: "dl-activations",
    moduleId: "dl-fundamentals",
    title: "Activation Functions",
    titleZh: "激活函数",
    summary:
      "ReLU、Sigmoid、Tanh 等为网络引入非线性表达能力。",
    summaryEn:
      "ReLU, Sigmoid, Tanh and friends give the network its nonlinear expressive power.",
    courseSlug: "perceptron",
    prerequisites: ["dl-perceptron"],
    layer: "stable",
  },
  {
    id: "dl-forward-prop",
    moduleId: "dl-fundamentals",
    title: "Forward Propagation",
    titleZh: "前向传播",
    summary:
      "输入经过逐层线性变换与激活，最终得到预测输出的计算过程。",
    summaryEn:
      "The computation in which inputs pass through layer-wise linear transforms and activations to produce the final prediction.",
    courseSlug: "neural-network",
    prerequisites: ["dl-ann"],
    layer: "stable",
  },
  {
    id: "dl-loss",
    moduleId: "dl-fundamentals",
    title: "Loss Functions",
    titleZh: "损失函数",
    summary:
      "量化预测与真实标签之间的差距，为优化指明目标。",
    summaryEn:
      "Quantifies the gap between predictions and true labels, defining the objective for optimization.",
    courseSlug: "loss-functions",
    prerequisites: ["math-probability"],
    layer: "stable",
  },
  {
    id: "dl-backprop",
    moduleId: "dl-fundamentals",
    title: "Backpropagation",
    titleZh: "反向传播",
    summary:
      "利用链式法则从输出层反向计算每层梯度的算法。",
    summaryEn:
      "An algorithm that uses the chain rule to compute each layer's gradients backward from the output layer.",
    courseSlug: "backpropagation",
    prerequisites: ["dl-forward-prop", "math-chain-rule"],
    layer: "stable",
  },
  {
    id: "dl-gradient-descent",
    moduleId: "dl-fundamentals",
    title: "Gradient Descent",
    titleZh: "梯度下降",
    summary:
      "沿负梯度方向迭代更新参数，是所有神经网络训练的通用引擎。",
    summaryEn:
      "Iteratively updates parameters along the negative gradient, the general-purpose engine of neural network training.",
    courseSlug: "linear-regression",
    prerequisites: ["math-gradient", "dl-loss"],
    layer: "stable",
  },
  {
    id: "dl-sgd",
    moduleId: "dl-fundamentals",
    title: "SGD",
    titleZh: "随机梯度下降",
    summary:
      "用 mini-batch 估计梯度，在大规模数据上高效优化。",
    summaryEn:
      "Estimates gradients with mini-batches for efficient optimization on large-scale data.",
    courseSlug: "stochastic-gradient-descent",
    prerequisites: ["dl-gradient-descent"],
    layer: "stable",
  },
  {
    id: "dl-adam",
    moduleId: "dl-fundamentals",
    title: "Adam",
    titleZh: "Adam 优化器",
    summary:
      "结合动量与自适应学习率，是现代深度学习默认的优化器之一。",
    summaryEn:
      "Combines momentum with adaptive learning rates; a default optimizer of modern deep learning.",
    courseSlug: "stochastic-gradient-descent",
    prerequisites: ["dl-sgd"],
    layer: "stable",
  },
  {
    id: "dl-regularization",
    moduleId: "dl-fundamentals",
    title: "Regularization",
    titleZh: "正则化",
    summary:
      "L1/L2、权重衰减等手段约束模型复杂度，缓解过拟合。",
    summaryEn:
      "Techniques such as L1/L2 and weight decay constrain model complexity to mitigate overfitting.",
    courseSlug: "regularization-dropout",
    prerequisites: ["dl-loss"],
    layer: "stable",
  },
  {
    id: "dl-batchnorm",
    moduleId: "dl-fundamentals",
    title: "Batch Normalization",
    titleZh: "批归一化",
    summary:
      "对层输入做标准化，稳定训练并加速收敛。",
    summaryEn:
      "Standardizes layer inputs to stabilize training and speed up convergence.",
    courseSlug: "normalization-techniques",
    prerequisites: ["dl-forward-prop"],
    layer: "stable",
  },
  {
    id: "dl-dropout",
    moduleId: "dl-fundamentals",
    title: "Dropout",
    titleZh: "Dropout",
    summary:
      "训练时随机丢弃神经元，是一种简单有效的正则化方法。",
    summaryEn:
      "Randomly drops neurons during training; a simple yet effective regularization method.",
    courseSlug: "regularization-dropout",
    prerequisites: ["dl-regularization"],
    layer: "stable",
  },

  // ---------------- Module 04: DL Architectures ----------------
  {
    id: "arch-cnn",
    moduleId: "dl-architectures",
    title: "CNN",
    titleZh: "卷积神经网络",
    summary:
      "利用局部连接与权值共享提取空间特征，是计算机视觉的基石。",
    summaryEn:
      "Extracts spatial features via local connectivity and weight sharing; the cornerstone of computer vision.",
    courseSlug: "cnn",
    prerequisites: ["dl-backprop"],
    layer: "stable",
  },
  {
    id: "arch-rnn",
    moduleId: "dl-architectures",
    title: "RNN",
    titleZh: "循环神经网络",
    summary:
      "通过隐藏状态在时间步间传递信息，处理序列数据。",
    summaryEn:
      "Passes information across time steps through a hidden state to process sequential data.",
    courseSlug: "rnn-lstm",
    prerequisites: ["dl-backprop"],
    layer: "stable",
  },
  {
    id: "arch-lstm",
    moduleId: "dl-architectures",
    title: "LSTM",
    titleZh: "长短期记忆网络",
    summary:
      "引入门控机制缓解梯度消失，更好地建模长程依赖。",
    summaryEn:
      "Introduces gating to mitigate vanishing gradients, modeling long-range dependencies better.",
    courseSlug: "rnn-lstm",
    prerequisites: ["arch-rnn"],
    layer: "stable",
  },
  {
    id: "arch-gru",
    moduleId: "dl-architectures",
    title: "GRU",
    titleZh: "门控循环单元",
    summary:
      "LSTM 的简化变体，用更少的门控实现类似效果。",
    summaryEn:
      "A simplified LSTM variant that achieves similar results with fewer gates.",
    courseSlug: "gru",
    prerequisites: ["arch-lstm"],
    layer: "stable",
  },
  {
    id: "arch-attention",
    moduleId: "dl-architectures",
    title: "Attention",
    titleZh: "注意力机制",
    summary:
      "通过 Query-Key 匹配动态聚合 Value 信息，是 Transformer 的核心。",
    summaryEn:
      "Dynamically aggregates Value information via Query-Key matching; the core of the Transformer.",
    courseSlug: "transformer",
    prerequisites: ["math-matrix-multiplication"],
    layer: "stable",
  },
  {
    id: "arch-transformer",
    moduleId: "dl-architectures",
    title: "Transformer",
    titleZh: "Transformer",
    summary:
      "完全基于注意力机制的架构，是现代大语言模型的基础。",
    summaryEn:
      "An architecture built entirely on attention mechanisms, the foundation of modern large language models.",
    courseSlug: "transformer",
    prerequisites: ["arch-attention"],
    layer: "stable",
  },
  {
    id: "arch-vit",
    moduleId: "dl-architectures",
    title: "Vision Transformer",
    titleZh: "视觉 Transformer",
    summary:
      "将图像切分为图块后输入 Transformer，在视觉任务上取得突破。",
    summaryEn:
      "Splits images into patches and feeds them to a Transformer, achieving breakthroughs on vision tasks.",
    courseSlug: "vit-equivariant",
    prerequisites: ["arch-transformer", "arch-cnn"],
    layer: "stable",
  },
  {
    id: "arch-gnn",
    moduleId: "dl-architectures",
    title: "Graph Neural Network",
    titleZh: "图神经网络",
    summary:
      "在图结构数据上进行邻居聚合与表示学习。",
    summaryEn:
      "Performs neighbor aggregation and representation learning on graph-structured data.",
    courseSlug: "gnn-mpnn",
    prerequisites: ["dl-backprop"],
    layer: "stable",
  },
  {
    id: "arch-mpnn",
    moduleId: "dl-architectures",
    title: "Message Passing Neural Network",
    titleZh: "消息传递神经网络",
    summary:
      "统一框架描述节点间消息传递与更新，适用于分子等领域。",
    summaryEn:
      "A unified framework for message passing and updates between nodes, applicable to domains such as molecules.",
    courseSlug: "gnn-mpnn",
    prerequisites: ["arch-gnn"],
    layer: "stable",
  },
  {
    id: "arch-equivariant",
    moduleId: "dl-architectures",
    title: "Equivariant Neural Network",
    titleZh: "等变神经网络",
    summary:
      "将对称性先验编码进网络结构，如旋转平移等变模型。",
    summaryEn:
      "Encodes symmetry priors into the network architecture, as in rotation- and translation-equivariant models.",
    courseSlug: "vit-equivariant",
    prerequisites: ["arch-gnn", "math-linear-algebra"],
    layer: "frontier",
  },

  // ---------------- Module 05: Modern AI ----------------
  {
    id: "ai-llm",
    moduleId: "modern-ai",
    title: "Large Language Models",
    titleZh: "大语言模型",
    summary:
      "在海量文本上预训练的大规模 Transformer，具备通用语言能力。",
    summaryEn:
      "Large-scale Transformers pretrained on massive text, exhibiting general language ability.",
    courseSlug: "llm-overview",
    prerequisites: ["arch-transformer"],
    layer: "frontier",
  },
  {
    id: "ai-tokenization",
    moduleId: "modern-ai",
    title: "Tokenization",
    titleZh: "分词",
    summary:
      "BPE 等子词切分方法，把文本变成模型可处理的 token 序列。",
    summaryEn:
      "Subword segmentation methods such as BPE turn text into token sequences a model can process.",
    courseSlug: "llm-overview",
    prerequisites: ["ai-llm"],
    layer: "stable",
  },
  {
    id: "ai-embeddings",
    moduleId: "modern-ai",
    title: "Embeddings",
    titleZh: "词嵌入",
    summary:
      "将离散 token 映射为稠密向量，语义相近的向量在空间中靠近。",
    summaryEn:
      "Maps discrete tokens to dense vectors; semantically similar vectors lie close together in the space.",
    courseSlug: "transformer",
    prerequisites: ["math-vector-matrix", "ai-tokenization"],
    layer: "stable",
  },
  {
    id: "ai-self-attention",
    moduleId: "modern-ai",
    title: "Self-Attention",
    titleZh: "自注意力",
    summary:
      "序列内部每个位置对其他位置的注意力，是 Transformer 的计算核心。",
    summaryEn:
      "Attention from each position in a sequence to all others; the computational core of the Transformer.",
    courseSlug: "transformer",
    prerequisites: ["arch-attention"],
    layer: "stable",
  },
  {
    id: "ai-positional-encoding",
    moduleId: "modern-ai",
    title: "Positional Encoding",
    titleZh: "位置编码",
    summary:
      "为注意力机制注入顺序信息，如正弦编码、RoPE。",
    summaryEn:
      "Injects order information into attention, such as sinusoidal encoding and RoPE.",
    courseSlug: "transformer",
    prerequisites: ["arch-transformer"],
    layer: "stable",
  },
  {
    id: "ai-pretraining",
    moduleId: "modern-ai",
    title: "Pretraining",
    titleZh: "预训练",
    summary:
      "在大规模语料上通过自监督目标学习通用表示，如预测下一个 token。",
    summaryEn:
      "Learns general representations on large corpora via self-supervised objectives such as predicting the next token.",
    courseSlug: "pretraining-finetuning",
    prerequisites: ["ai-llm"],
    layer: "stable",
  },
  {
    id: "ai-finetuning",
    moduleId: "modern-ai",
    title: "Fine-tuning",
    titleZh: "微调",
    summary:
      "在预训练模型基础上用下游数据继续训练，适配具体任务。",
    summaryEn:
      "Continues training a pretrained model on downstream data to adapt it to specific tasks.",
    courseSlug: "pretraining-finetuning",
    prerequisites: ["ai-pretraining"],
    layer: "stable",
  },
  {
    id: "ai-instruction-tuning",
    moduleId: "modern-ai",
    title: "Instruction Tuning",
    titleZh: "指令微调",
    summary:
      "用指令-回答数据训练模型遵循人类意图，提升对话与问答能力。",
    summaryEn:
      "Trains on instruction-response data so models follow human intent, improving dialogue and QA ability.",
    courseSlug: "alignment-rlhf",
    prerequisites: ["ai-finetuning"],
    layer: "stable",
  },
  {
    id: "ai-rlhf",
    moduleId: "modern-ai",
    title: "RLHF",
    titleZh: "基于人类反馈的强化学习",
    summary:
      "用人类偏好奖励模型对齐语言模型输出，如 InstructGPT。",
    summaryEn:
      "Aligns language model outputs using a reward model of human preferences, as in InstructGPT.",
    courseSlug: "alignment-rlhf",
    prerequisites: ["ai-instruction-tuning"],
    layer: "frontier",
  },
  {
    id: "ai-lora",
    moduleId: "modern-ai",
    title: "LoRA",
    titleZh: "低秩适配",
    summary:
      "冻结主干、只训练低秩矩阵的高效参数微调方法。",
    summaryEn:
      "An efficient fine-tuning method that freezes the backbone and trains only low-rank matrices.",
    courseSlug: "peft-moe",
    prerequisites: ["ai-finetuning"],
    layer: "frontier",
  },
  {
    id: "ai-moe",
    moduleId: "modern-ai",
    title: "Mixture of Experts",
    titleZh: "混合专家",
    summary:
      "通过路由选择部分专家计算，以更高稀疏性扩展模型容量。",
    summaryEn:
      "Routes to a subset of experts per input, scaling model capacity with greater sparsity.",
    courseSlug: "peft-moe",
    prerequisites: ["arch-transformer"],
    layer: "frontier",
  },
  {
    id: "ai-rag",
    moduleId: "modern-ai",
    title: "Retrieval-Augmented Generation",
    titleZh: "检索增强生成",
    summary:
      "结合外部知识检索与生成，提高事实性与可追溯性。",
    summaryEn:
      "Combines external knowledge retrieval with generation to improve factuality and traceability.",
    courseSlug: "rag-agents",
    prerequisites: ["ai-embeddings", "ai-llm"],
    layer: "frontier",
  },
  {
    id: "ai-agents",
    moduleId: "modern-ai",
    title: "AI Agents",
    titleZh: "AI 智能体",
    summary:
      "让模型通过规划、工具调用与记忆自主完成多步任务。",
    summaryEn:
      "Lets models autonomously complete multi-step tasks through planning, tool use, and memory.",
    courseSlug: "rag-agents",
    prerequisites: ["ai-llm"],
    layer: "frontier",
  },
  {
    id: "ai-diffusion",
    moduleId: "modern-ai",
    title: "Diffusion Models",
    titleZh: "扩散模型",
    summary:
      "通过学习逐步去噪过程生成高质量图像与数据。",
    summaryEn:
      "Generates high-quality images and data by learning a stepwise denoising process.",
    courseSlug: "diffusion",
    prerequisites: ["dl-backprop", "math-probability"],
    layer: "frontier",
  },
  {
    id: "ai-multimodal",
    moduleId: "modern-ai",
    title: "Multimodal Models",
    titleZh: "多模态模型",
    summary:
      "统一处理文本、图像、音频等多种模态的表示与生成。",
    summaryEn:
      "Unified representation and generation across modalities such as text, images, and audio.",
    courseSlug: "multimodal",
    prerequisites: ["ai-llm", "arch-vit"],
    layer: "frontier",
  },

  // ---------------- Module 06: Frontier Research ----------------
  {
    id: "frontier-contrastive",
    moduleId: "frontier",
    title: "Contrastive Learning",
    titleZh: "对比学习",
    summary:
      "拉近正样本对、推远负样本对的自监督表示学习方法，如 SimCLR、CLIP。",
    summaryEn:
      "Self-supervised representation learning that pulls positive pairs together and pushes negatives apart, e.g. SimCLR, CLIP.",
    courseSlug: "representation-learning",
    prerequisites: ["dl-backprop"],
    layer: "frontier",
  },
  {
    id: "frontier-ssl",
    moduleId: "frontier",
    title: "Self-Supervised Learning",
    titleZh: "自监督学习",
    summary:
      "不依赖人工标签、从数据自身构造监督信号进行学习。",
    summaryEn:
      "Learns by constructing supervision signals from the data itself, without human labels.",
    courseSlug: "representation-learning",
    prerequisites: ["dl-backprop"],
    layer: "frontier",
  },
  {
    id: "frontier-representation",
    moduleId: "frontier",
    title: "Representation Learning",
    titleZh: "表示学习",
    summary:
      "学习对下游任务有用的特征表示，是深度学习的核心主题。",
    summaryEn:
      "Learns feature representations useful for downstream tasks, a central theme of deep learning.",
    courseSlug: "representation-learning",
    prerequisites: ["dl-ann"],
    layer: "frontier",
  },
  {
    id: "frontier-generative",
    moduleId: "frontier",
    title: "Generative Models",
    titleZh: "生成模型",
    summary:
      "从数据分布中采样生成新样本，如 GAN、VAE、扩散模型。",
    summaryEn:
      "Generates new samples from the data distribution, e.g. GAN, VAE, diffusion models.",
    courseSlug: "generative-models-flow",
    prerequisites: ["math-probability"],
    layer: "frontier",
  },
  {
    id: "frontier-flow-matching",
    moduleId: "frontier",
    title: "Flow Matching",
    titleZh: "流匹配",
    summary:
      "通过连续向量场建模概率路径，近年成为生成模型主流框架之一。",
    summaryEn:
      "Models probability paths with continuous vector fields; recently a mainstream generative modeling framework.",
    courseSlug: "generative-models-flow",
    prerequisites: ["ai-diffusion"],
    layer: "frontier",
  },
  {
    id: "frontier-world-models",
    moduleId: "frontier",
    title: "World Models",
    titleZh: "世界模型",
    summary:
      "学习环境动态以支持预测、规划与决策的模型。",
    summaryEn:
      "Models that learn environment dynamics to support prediction, planning, and decision-making.",
    courseSlug: "world-models",
    prerequisites: ["dl-backprop"],
    layer: "frontier",
  },
  {
    id: "frontier-rl",
    moduleId: "frontier",
    title: "Reinforcement Learning",
    titleZh: "强化学习",
    summary:
      "智能体通过与环境交互、获得奖励来学习策略。",
    summaryEn:
      "Agents learn policies by interacting with an environment and receiving rewards.",
    courseSlug: "reinforcement-learning",
    prerequisites: ["math-optimization"],
    layer: "frontier",
  },
  {
    id: "frontier-foundation-models",
    moduleId: "frontier",
    title: "Foundation Models",
    titleZh: "基础模型",
    summary:
      "在广泛数据上预训练、可适配大量下游任务的大规模模型。",
    summaryEn:
      "Large-scale models pretrained on broad data and adaptable to many downstream tasks.",
    courseSlug: "world-models",
    prerequisites: ["ai-llm"],
    layer: "frontier",
  },
  {
    id: "frontier-protein-lm",
    moduleId: "frontier",
    title: "Protein Language Models",
    titleZh: "蛋白质语言模型",
    summary:
      "将蛋白质序列视为语言建模，用于结构预测与功能设计。",
    summaryEn:
      "Treats protein sequences as language modeling, used for structure prediction and function design.",
    courseSlug: "ai4science",
    prerequisites: ["ai-llm"],
    layer: "frontier",
  },
  {
    id: "frontier-molecule-generation",
    moduleId: "frontier",
    title: "Molecular Generation",
    titleZh: "分子生成",
    summary:
      "用生成模型设计具有目标性质的新分子，是 AI4Science 的重要方向。",
    summaryEn:
      "Uses generative models to design new molecules with target properties, a key direction of AI4Science.",
    courseSlug: "ai4science",
    prerequisites: ["frontier-generative"],
    layer: "frontier",
  },
  {
    id: "frontier-ai4science",
    moduleId: "frontier",
    title: "AI for Science",
    titleZh: "AI for Science",
    summary:
      "将机器学习与科学计算结合，加速物理、化学、生物等研究。",
    summaryEn:
      "Combines machine learning with scientific computing to accelerate research in physics, chemistry, biology, and more.",
    courseSlug: "ai4science",
    prerequisites: ["dl-ann"],
    layer: "frontier",
  },
];

export function getModule(id: string): Module | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getNode(id: string): KnowledgeNode | undefined {
  return KNOWLEDGE_NODES.find((n) => n.id === id);
}

export function getNodesByModule(moduleId: string): KnowledgeNode[] {
  return KNOWLEDGE_NODES.filter((n) => n.moduleId === moduleId);
}
