
# 项目启动 Prompt：图解ML（Visual ML）

## 1. 项目背景与总体目标

你现在需要协助我从零开始开发一个名为 **图解ML（Visual ML）** 的 AI 学习产品。

产品英文名称：Visual ML

产品 Slogan：

**Learn Machine Learning by Seeing, Exploring and Asking.**

中文定位：

**一个以交互式可视化为核心、由 AI Agent 提供伴随式辅导的机器学习学习平台。**

产品主要面向：

1. 希望系统学习机器学习和深度学习的初学者。
2. 有一定编程基础，但缺乏系统理论知识的开发者和研究人员。
3. 生物信息学、计算生物学、AI4Science、AIDD 等交叉学科研究者。
4. 希望理解现代 AI 技术原理，而不只是调用模型 API 的用户。

我的核心想法是：

传统机器学习教育主要依靠文字、公式、静态图片和视频，用户往往能够记住概念，却难以真正理解模型内部的工作机制。

通用 AI 虽然能够解释知识，但往往缺少系统的课程结构、严谨的教学设计和真正可操作的原理演示。

因此，我们希望将三种能力结合起来：

- **Structured Learning：** 系统化知识体系和循序渐进的课程。
- **Interactive Visualization：** 将抽象的数学原理和模型运行过程转化为可交互的可视化实验。
- **AI Tutor：** 理解当前课程上下文、随时解答问题、改变讲解方式并帮助用户建立知识联系的 AI Agent。

最终目标不是做一个普通的 AI Chatbot，而是做一个真正帮助用户理解机器学习原理的交互式学习平台。

---

# 2. 产品设计理念

以下原则是整个项目必须遵循的产品设计原则。

## 2.1 不是 AI 问答网站，而是交互式学习平台

不要把产品简单设计成：

左侧课程列表 + 右侧聊天框 + AI 自动生成文章。

这类产品缺乏足够的差异化。

正确的学习体验应该是：

1. 用户选择一个知识主题。
2. 系统提供结构化、循序渐进的课程。
3. 用户通过文字、数学公式、示意图理解原理。
4. 用户操作交互式实验，改变参数并观察结果。
5. 用户在任意位置向 AI Tutor 提问。
6. AI Tutor 根据当前课程、知识点和用户疑问进行针对性解释。
7. 用户完成小测试，检验自己是否真正理解。

学习过程中，AI Tutor 应当始终知道用户正在学习什么，而不是每次都从零开始回答。

## 2.2 视觉化优先

这是产品最重要的特色。

对于能够通过图形、动画或交互实验解释的知识，不要只用文字解释。

例如：

| 知识点              | 推荐可视化方式                       |
| ------------------- | ------------------------------------ |
| Linear Regression   | 数据点、拟合直线、残差和损失函数     |
| Logistic Regression | Sigmoid 曲线、分类概率和决策边界     |
| Decision Tree       | 树结构生长和节点分裂                 |
| K-means             | 聚类中心移动和样本重新分配           |
| Gradient Descent    | Loss Surface、梯度方向和参数更新轨迹 |
| Neural Network      | 神经元连接、前向传播和激活值         |
| Backpropagation     | 计算图、梯度传播和链式法则           |
| CNN                 | 卷积核滑动、特征图和池化             |
| Attention           | Q/K/V、Attention Matrix 和信息聚合   |
| Transformer         | 完整的信息处理流程和模块结构         |

要求：

- 优先使用真实计算结果驱动图形。
- 用户修改参数后，图形和数值必须同步变化。
- 动画应有明确的教学意义，而不是纯装饰。
- 对关键数学过程提供逐步展示。
- 图形要清晰、准确、美观，达到专业教育产品的视觉标准。

不要用一张复杂的静态架构图代替真正的交互演示。

## 2.3 数学严谨性

机器学习涉及大量数学知识。

讲解必须兼顾直觉和数学严谨性：

- 先解释为什么需要这个方法。
- 再解释核心思想。
- 随后给出数学定义和推导。
- 最后说明实际计算过程和应用场景。

不能为了通俗而牺牲正确性。

对于数学公式，需要解释每个符号的含义、公式成立的条件以及公式背后的直觉。

对于存在不同定义、实现方式或适用条件的知识点，需要明确说明，不能将某种实现误写成唯一标准。

## 2.4 AI 辅导不是简单聊天

AI Tutor 应当成为课程的一部分。

它必须能够：

- 理解用户当前所在课程和具体知识点。
- 理解用户当前正在查看的图解和演示。
- 结合当前教学内容回答问题。
- 根据用户的知识水平调整讲解深度。
- 使用不同方式重新解释难点。
- 帮助用户建立前后知识点之间的联系。
- 通过提问判断用户是否真正理解。
- 在必要时指出用户理解中的错误。

尤其需要支持以下讲解模式：

1. 直觉类比：使用生活化例子解释。
2. 数学推导：从公式和逻辑出发解释。
3. 图解说明：结合当前可视化内容解释。
4. 代码实现：通过 Python 代码解释。
5. 实际应用：结合科研和工程案例解释。

例如用户询问：

“为什么 Transformer 中 Q 和 K 要做点积？”

AI 不应该只给出一段教科书定义，而应该结合当前 Self-Attention 课程，解释 Q、K 的角色，点积的几何含义，以及缩放和 Softmax 为什么是后续步骤。

---

# 3. 产品信息架构

第一版采用清晰、简洁的产品结构。

## 3.1 首页 Home

首页需要让用户迅速理解产品价值。

主要内容：

- 产品 Logo 和名称：图解ML / Visual ML。
- 产品 Slogan。
- 继续学习入口。
- 课程知识体系入口。
- 推荐学习路径。
- 热门交互式实验。
- 最新技术专题入口。

视觉风格：

- 专业、简洁、现代。
- 类似高质量科学教育产品。
- 避免传统 LMS 的复杂管理后台风格。
- 避免过度使用渐变、卡片和装饰性动画。
- 以内容和可视化为主角。

## 3.2 知识体系 Knowledge Map

建立机器学习的系统化知识树。

初步规划为六大模块：

### Module 01：Mathematical Foundations

数学基础：

- Linear Algebra
- Vector and Matrix
- Matrix Multiplication
- Eigenvalues and Eigenvectors
- Probability Theory
- Probability Distributions
- Bayes Theorem
- Statistics
- Calculus
- Gradient and Derivative
- Chain Rule
- Optimization

### Module 02：Classical Machine Learning

经典机器学习：

- Linear Regression
- Logistic Regression
- K-Nearest Neighbors
- Naive Bayes
- Decision Tree
- Random Forest
- Gradient Boosting
- Support Vector Machine
- K-means
- PCA
- Clustering
- Model Evaluation

### Module 03：Deep Learning Fundamentals

深度学习基础：

- Perceptron
- Artificial Neural Network
- Activation Functions
- Forward Propagation
- Loss Functions
- Backpropagation
- Gradient Descent
- SGD
- Adam
- Regularization
- Batch Normalization
- Dropout

### Module 04：Deep Learning Architectures

深度学习架构：

- CNN
- RNN
- LSTM
- GRU
- Attention
- Transformer
- Vision Transformer
- Graph Neural Network
- Message Passing Neural Network
- Equivariant Neural Network

### Module 05：Modern AI

现代 AI：

- Large Language Models
- Tokenization
- Embeddings
- Self-Attention
- Positional Encoding
- Pretraining
- Fine-tuning
- Instruction Tuning
- RLHF
- LoRA
- Mixture of Experts
- Retrieval-Augmented Generation
- AI Agents
- Diffusion Models
- Multimodal Models

### Module 06：Frontier Research

前沿研究：

- Contrastive Learning
- Self-Supervised Learning
- Representation Learning
- Generative Models
- Flow Matching
- World Models
- Reinforcement Learning
- Foundation Models
- Protein Language Models
- Molecular Generation
- AI for Science

注意：

以上是初始知识框架，不代表第一版必须全部完成。

知识树应该支持未来扩展，课程之间需要体现先修关系和知识关联。

## 3.3 课程学习页面 Learning Workspace

这是整个产品最重要的页面。

建议采用三栏布局：

**左侧：课程导航**

- 当前课程的章节目录。
- 知识点导航。
- 学习进度。
- 前置知识提示。

**中间：课程内容**

- 教学文本。
- 数学公式。
- 原理示意图。
- 交互式可视化。
- Python 代码。
- 练习题。

**右侧：AI Tutor**

- 当前课程上下文。
- 用户自由提问。
- 推荐追问。
- 换一种方式解释。
- 结合当前图解进行解释。

在窄屏设备上应支持合理的响应式布局，避免三栏被强制挤压。

## 3.4 Interactive Lab

独立的交互实验空间。

用户可以直接进入某个知识点的演示，而不必先阅读完整课程。

例如：

- Gradient Descent Simulator
- Neural Network Playground
- CNN Convolution Explorer
- Attention Visualizer
- K-means Clustering Simulator

每个实验需要有：

- 可操作参数。
- 实时结果。
- 图形化反馈。
- 原理说明。
- 关键问题。
- 对应课程入口。

## 3.5 AI Tutor

可以在课程内使用，也可以作为独立入口。

但课程内的 Tutor 应拥有更丰富的上下文。

需要保留用户与 Tutor 的对话历史，并能关联到具体课程和知识点。

---

# 4. MVP：第一版开发范围

开发周期控制在 1–2 周。

不要一开始追求完整平台。

第一版必须真正实现以下核心体验：

## 4.1 课程系统

完成以下八个主题：

1. Linear Regression
2. Logistic Regression
3. Decision Tree
4. K-means
5. Neural Network
6. Backpropagation
7. CNN
8. Transformer

每个主题都应具备完整的教学内容，而不是只有一个标题和简单介绍。

课程采用统一结构：

1. Learning Objectives：本节学习目标。
2. Motivation：为什么需要这个方法？
3. Intuition：直观理解。
4. Core Concepts：核心概念。
5. Mathematical Formulation：数学定义和推导。
6. Visual Explanation：原理图解。
7. Interactive Experiment：交互式演示。
8. Python Implementation：代码实现。
9. Real-world Applications：实际应用。
10. Knowledge Check：理解测试。
11. Summary：知识总结。
12. Related Concepts：相关知识和先修内容。

每个课程可以根据主题调整章节数量，但不能机械填充无关内容。

## 4.2 第一版必须实现的交互实验

至少完成三个高质量交互演示：

### Experiment A：Gradient Descent

用户能够：

- 调整学习率。
- 调整更新步数。
- 观察 Loss Surface。
- 观察梯度下降轨迹。
- 观察每一步参数变化。
- 比较不同学习率的效果。
- 观察学习率过大或过小时的情况。

要求底层使用真实的数学计算，不允许只修改预设文字。

### Experiment B：Neural Network Playground

用户能够：

- 选择网络结构。
- 调整隐藏层和神经元数量。
- 调整激活函数。
- 修改数据集或训练参数。
- 观察决策边界。
- 观察训练过程。
- 查看 Loss 变化。

### Experiment C：Attention Visualizer

用户能够：

- 输入或选择简单的 token 序列。
- 观察 Q、K、V 的关系。
- 查看 Attention Score。
- 查看 Softmax 之后的 Attention Weight。
- 查看不同 token 之间的注意力分布。
- 观察不同 Head 的差异。
- 了解 Attention 输出如何计算。

这些演示应尽量基于真实的矩阵运算和模型计算。

## 4.3 AI Tutor MVP

必须实现：

- 基于 LLM API 的问答。
- 流式输出。
- 课程上下文注入。
- 当前章节和知识点感知。
- 多层次讲解。
- 换一种方式解释。
- 推荐追问。
- 数学公式支持。
- 代码块支持。
- 对话历史保存。

如果暂时没有配置 LLM API Key，需要提供清晰的配置说明和合理的错误处理，不能用伪造的 AI 回复冒充真实能力。

---

# 5. AI Tutor 的核心设计

AI Tutor 应当使用独立的系统 Prompt。

以下是它的角色定位：

你是一位专业的机器学习和深度学习教师，擅长将复杂的数学、统计学和计算机科学知识转化为清晰、直观、严谨的教学内容。

你的任务不是简单回答问题，而是帮助用户真正理解机器学习的原理。

必须遵循以下教学原则：

1. 首先识别用户当前学习的知识点。
2. 优先结合当前课程内容回答。
3. 不要默认用户已经掌握所有前置知识。
4. 对复杂概念采用由浅入深的解释。
5. 区分直觉解释、数学定义和工程实现。
6. 对数学公式逐个解释符号和计算过程。
7. 尽可能使用具体例子。
8. 用户不理解时，必须更换解释路径，而不是简单重复。
9. 发现用户理解错误时，明确指出错误所在并解释原因。
10. 不确定的内容必须说明，不要编造事实、论文或技术细节。
11. 涉及前沿技术时，区分论文提出的方案、实验结果和已经得到广泛验证的结论。
12. 适当提出检查理解的问题，但不要每次回答都强制出题。

提供以下交互模式：

- Explain intuitively：直观解释。
- Explain mathematically：数学解释。
- Explain visually：图解解释。
- Explain with code：代码解释。
- Give an example：举例说明。
- Test my understanding：测试我的理解。

AI Tutor 需要接收当前页面的上下文，例如：

- Course ID
- Chapter ID
- Current Concept
- Course Content
- Current Visualization Description
- User's Selected Question
- Relevant Previous Conversation

注意：不要每次都把整套课程全文塞进上下文。应设计合理的上下文组织和检索机制，控制 Token 消耗。

---

# 6. 前沿技术更新机制

机器学习领域更新很快。

产品未来需要能够解释最新技术，但不能依赖模型自身的静态知识。

建议把内容分成两层：

### Stable Knowledge

稳定知识：

- 经典机器学习。
- 数学基础。
- 深度学习基础。
- 已经成熟的模型架构。

这部分以经过审核的课程内容为主。

### Frontier Knowledge

前沿知识：

- 最新论文。
- 新模型架构。
- 新训练方法。
- 新型优化算法。
- 最新 AI Agent 技术。
- AI4Science 前沿进展。

这部分未来可以通过文献检索和论文解析 Agent 实现。

每个前沿专题应尽可能提供：

- 论文标题。
- 作者和发表时间。
- 原始论文链接。
- GitHub 项目链接（如果存在）。
- 核心创新点。
- 与已有方法的区别。
- 关键技术原理。
- 实验结果和局限性。
- 当前技术成熟度。

不能把刚发表的论文中的单一实验结果当成已经被普遍证实的事实。

第一版只需要预留架构，不需要立即构建复杂的自动论文追踪系统。

---

# 7. 技术开发要求

在决定技术栈之前，先检查当前开发环境和项目目录。

如果已有项目代码，优先理解和复用，不要未经检查直接覆盖。

如果是空项目，再选择适合快速开发和长期扩展的技术栈。

建议优先考虑：

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion（适量使用）
- KaTeX 或 MathJax（公式渲染）
- Plotly / D3.js / SVG（数据可视化）

具体可视化库根据不同实验选择，不要为了统一而强行使用同一个库。

### Backend

- Next.js API Routes 或独立 Python Backend。
- FastAPI（如果 Python 计算任务较多）。
- PostgreSQL。
- Prisma 或 SQLAlchemy。
- Redis（如果确实需要缓存或任务队列）。

### AI

- 支持主流 LLM API。
- 模型接口抽象化，方便更换模型供应商。
- 支持流式输出。
- 设计合理的 Prompt 管理机制。
- 课程上下文与用户对话分离管理。

### Scientific Computation

交互实验尽量使用真实计算。

可以使用：

- NumPy
- SciPy
- scikit-learn
- PyTorch

对于能够在浏览器端完成的轻量计算，可以直接使用 TypeScript 实现。

不需要为了简单的矩阵计算而引入复杂后端依赖。

### Data Model

至少需要考虑：

- User
- Course
- Chapter
- Concept
- LearningProgress
- Conversation
- Message
- Experiment
- KnowledgeRelation

第一版可以采用简化的数据结构，但要避免将课程内容、页面组件和 AI Prompt 全部硬编码在同一个文件中。

---

# 8. UI/UX 设计标准

产品视觉风格参考：

- 3Blue1Brown：视觉化讲解和知识表达。
- Linear：简洁、现代、克制的界面。
- Stripe Docs：清晰的技术文档布局。
- 高质量科学教育网站：内容和图形优先。

设计要求：

1. 专业、简洁、现代。
2. 信息层级清楚。
3. 数学公式排版优美。
4. 图解具有高辨识度。
5. 交互反馈及时。
6. 避免过多卡片嵌套。
7. 避免无意义的渐变和装饰。
8. 避免传统后台管理系统的视觉风格。
9. 支持桌面端优先，同时适配移动端。
10. 所有按钮和交互组件都必须具有真实功能。

课程页面是产品核心，应该把主要空间留给教学内容和可视化，而不是聊天窗口。

---

# 9. 代码质量和工程要求

虽然这是一个快速 MVP，但不能采用不可维护的代码结构。

必须遵循：

- 组件模块化。
- 课程内容与组件解耦。
- 可视化实验独立封装。
- AI 服务独立封装。
- 环境变量统一管理。
- API Key 不得暴露在前端。
- 对关键 API 和计算模块增加错误处理。
- 对关键计算逻辑进行测试。
- 不允许大量硬编码重复组件。
- 不允许使用静态假数据冒充真实计算结果。
- 不允许用占位页面冒充已经完成的功能。

尤其注意：

**不要把所有内容都交给 LLM 动态生成。**

核心课程内容和交互实验应该经过设计和验证。LLM 主要承担个性化辅导、问题解释和辅助学习的职责。

---

# 10. 开发执行计划

请按以下阶段推进。

## Phase 0：项目环境检查与技术方案

首先：

1. 检查当前项目目录。
2. 识别已有代码、框架和依赖。
3. 判断是否需要初始化项目。
4. 分析技术架构。
5. 制定合理的目录结构。
6. 输出简洁的技术实施计划。

不要在没有检查现有环境的情况下直接重建项目。

## Phase 1：产品骨架

完成：

- 首页。
- 知识体系页面。
- 课程学习页面。
- AI Tutor 页面和基础交互。
- 全局布局和导航。
- 响应式设计。

先让产品拥有完整的使用流程。

## Phase 2：课程内容

完成首批八个课程。

要求课程内容真实、完整、具有教学逻辑。

优先保证以下三个课程的质量：

- Gradient Descent / Linear Regression
- Backpropagation / Neural Network
- Transformer / Self-Attention

其余课程至少具备完整的基础教学结构。

## Phase 3：交互式可视化

完成：

1. Gradient Descent Simulator。
2. Neural Network Playground。
3. Attention Visualizer。

逐一测试参数变化、计算结果和图形反馈。

## Phase 4：AI Tutor

完成：

- LLM 接口。
- 流式问答。
- 上下文注入。
- 多模式解释。
- 课程关联。
- 历史对话。
- 错误处理。

## Phase 5：测试和优化

重点测试：

- 页面是否可以正常访问。
- 课程跳转是否正常。
- 数学公式是否正确渲染。
- 交互实验是否真正运行。
- AI 是否能够感知当前课程。
- AI 是否能够结合当前知识点回答。
- 是否存在 API Key 泄漏。
- 是否存在明显的性能问题。
- 移动端是否出现布局错误。

最后提供：

1. 已完成的功能清单。
2. 尚未完成的功能。
3. 如何启动项目。
4. 如何配置 LLM API。
5. 如何添加新课程。
6. 如何添加新交互实验。
7. 当前已知问题和下一阶段建议。

---

# 11. 开发过程中的自主决策原则

你具有一定的产品和工程决策权，但需要遵循以下原则。

### 允许自主决策的事项

- 具体技术栈选择。
- 组件库和可视化库选择。
- 目录结构。
- 数据库 Schema。
- 页面布局细节。
- 合理的性能优化。
- 不影响产品定位的交互细节。

### 需要与我讨论的事项

- 需要大幅改变产品定位。
- 需要引入高成本的第三方服务。
- 需要购买或配置付费 API。
- 可能影响数据安全的架构决策。
- 无法在 MVP 时间范围内实现的关键功能。
- 对课程正确性存在较大争议的技术内容。
- 需要明显缩减 MVP 核心功能的情况。

如果发现某个设计存在明显问题，不要盲目执行我的设想。请指出问题、分析原因并提出替代方案。

### 工作方式

不要只做规划。

在方案合理的前提下，直接开始开发，持续运行和测试。

每完成一个阶段，向我汇报：

- 完成了什么。
- 做了哪些重要技术决策。
- 遇到了什么问题。
- 哪些内容需要我确认。
- 下一步准备做什么。

如果某个问题不影响核心开发，不要频繁中断并向我提问，可以自主选择合理方案。

---

# 12. 最终产品验收标准

第一版 MVP 至少需要达到以下标准：

1. 用户打开首页，能够理解产品是什么。
2. 用户能够浏览机器学习知识体系。
3. 用户能够进入课程并完成学习。
4. 用户能够查看数学公式和原理图解。
5. 用户能够实际操作至少三个交互式实验。
6. 用户能够随时向 AI Tutor 提问。
7. AI Tutor 能够理解当前课程和知识点。
8. AI Tutor 能够从直觉、数学、图解和代码等角度解释问题。
9. 用户能够完成简单的知识测试。
10. 整个产品可以本地启动、正常运行和演示。

特别强调：

**我们不追求第一版课程数量多，而追求少量课程的教学质量高、交互体验好、AI 辅导真正有用。**

如果一个知识点无法通过高质量的图解或交互来表达，就不要为了追求形式而强行添加复杂动画。

---

# 13. 项目长期愿景

图解ML 不应该永远局限于传统机器学习课程。

未来可以逐渐扩展成一个完整的 AI 和计算科学学习平台。

可能的发展方向：

- Machine Learning
- Deep Learning
- Mathematics for AI
- Generative AI
- Large Language Models
- AI Agents
- Computer Vision
- Natural Language Processing
- Graph Neural Networks
- Computational Biology
- AI for Drug Discovery
- AI for Science

最终形成：

**一个能够系统学习、交互探索、随时提问、持续更新的 AI-powered Scientific Learning Platform。**

但请始终记住：

第一阶段的任务只有一个：

**把图解ML做成一个真正能够帮助用户看懂机器学习原理的产品。**

现在请从 Phase 0 开始，检查项目环境，提出技术方案，然后启动 MVP 开发。
