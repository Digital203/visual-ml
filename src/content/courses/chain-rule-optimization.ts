import type { Course } from "@/lib/types";

export const chainRuleOptimizationCourse: Course = {
  slug: "chain-rule-optimization",
  moduleId: "math",
  order: 106,
  title: "Chain Rule & Optimization",
  titleZh: "链式法则与优化",
  tagline: "链式法则是反向传播的引擎，优化是机器学习的求解器",
  taglineEn: "The chain rule powers backpropagation; optimization is ML's solver",
  description:
    "把复合函数求导拆成「局部导数相乘」，用计算图看清反向传播的信息流；再从驻点判别、Hessian 曲率讲到梯度下降族、学习率与动量，最后建立约束优化与拉格朗日/KKT 的直觉。",
  descriptionEn:
    "Break differentiation of composite functions into multiplications of local derivatives and watch information flow through a computation graph; then move from stationary-point tests and Hessian curvature to the gradient-descent family, learning rates, and momentum, finishing with constrained optimization and Lagrange/KKT intuition.",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  nodeIds: ["math-chain-rule", "math-optimization"],
  prerequisites: ["calculus-differentiation"],
  widgets: [],
  accent: "#2b46c8",
  glyph: "⛬",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能陈述并运用一元与多元链式法则 $\\frac{d}{dx}f(g(x))=f'(g(x))g'(x)$ 与 $\\frac{\\partial L}{\\partial x_i}=\\sum_j\\frac{\\partial L}{\\partial z_j}\\frac{\\partial z_j}{\\partial x_i}$，对三层复合逐层求导。",
        "能把任意模型画成计算图，说明反向传播就是「从输出往输入传递伴随量、每个节点乘上自己的局部导数」，并解释为什么反向模式比正向模式适合「多参数一损失」。",
        "能用 Hessian 判别驻点类型（极小/极大/鞍点），并说明高维空间中随机驻点为何大多是鞍点。",
        "能写出梯度下降与动量更新式，解释学习率稳定条件 $0<\\eta<2/L$、动量如何抑制锯齿，以及凸光滑情形的 $O(1/k)$ 收敛结论。",
        "能用拉格朗日乘子解释「约束极值发生在梯度共线处」，并给出等式/不等式约束下 KKT 条件的直观解读及其与正则化的联系。",
      ],
      itemsEn: [
        "State and use the single- and multivariable chain rules, $\\frac{d}{dx}f(g(x))=f'(g(x))g'(x)$ and $\\frac{\\partial L}{\\partial x_i}=\\sum_j\\frac{\\partial L}{\\partial z_j}\\frac{\\partial z_j}{\\partial x_i}$, differentiating a three-layer composition layer by layer.",
        "Draw any model as a computation graph, explain backpropagation as “passing adjoints from output to input while each node multiplies in its own local derivative”, and explain why reverse mode beats forward mode for “many parameters, one loss”.",
        "Classify stationary points (minimum, maximum, saddle) with the Hessian and explain why random stationary points in high dimensions are mostly saddles.",
        "Write the gradient-descent and momentum updates, explain the stability condition $0<\\eta<2/L$, how momentum suppresses zigzags, and the $O(1/k)$ convergence result in the smooth convex case.",
        "Explain with Lagrange multipliers that “a constrained extremum occurs where the gradients align”, and give an intuitive reading of the KKT conditions for equality and inequality constraints and their link to regularization.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要链式法则与优化",
      markdown: `深度学习有一件不可思议的事：一个包含十亿参数的函数，我们竟然能高效算出损失对**每一个**参数的导数。支撑这件事的只有两样东西：链式法则，以及「先记录前向中间量、再倒着乘回去」的记账智慧。

**链式法则是模块化的数学保证。** 现代模型是层层复合：$L=\\ell\\big(W_3\\,\\sigma(W_2\\,\\sigma(W_1 x))\\big)$。谁也无法直接对这个庞然大物求导，但链式法则说：复合的导数 = 局部导数的乘积。于是每一层只需回答「我的输出对我自己的输入变化有多敏感」——一个小的、局部的问题。层与层之间用乘法串联，深度网络于是变成**可微分程序**，任何能用代码写出的架构都能训练。这就是自动微分的全部秘密，也是「反向传播是通用算法而非神经网络专利」的原因。

**优化则是模型与现实之间的结算环节。** 选定架构与损失只是写下愿望，优化器才决定愿望实现多少：

- 学习率取大了，训练在第 300 步突然损失爆炸；取小了，三天没跑完一个 epoch——这是学习率问题。
- 损失曲面前后方向陡、左右方向平，负梯度来回撞壁，进展缓慢——这是曲率条件数问题，动量与自适应方法的存在理由。
- 梯度模长长期接近零却不在最低点——那多半是鞍点或平台，需要噪声、动量或时间。
- 模型参数比样本多，训练误差为零而测试误差高——优化得好不等于学得好，于是正则化进入战场，而它正是带约束优化的对偶形式。

链式法则给你「梯度从哪来」，优化给你「梯度怎么用」。合起来才是一个能训练模型的完整心智模型：前向算预测、链式算梯度、更新式挪参数，三句话循环几万次，模型就学会了。`,
      markdownEn: `Deep learning hides something unbelievable: for a function with a billion parameters we can efficiently compute the loss's derivative with respect to **every single** one. Only two things hold this up — the chain rule, and the bookkeeping wisdom of "cache the forward intermediates, then multiply backwards."

**The chain rule is mathematics's guarantee of modularity.** Modern models are layer upon layer of composition: $L=\\ell\\big(W_3\\,\\sigma(W_2\\,\\sigma(W_1 x))\\big)$. Nobody differentiates that beast directly, but the chain rule says the derivative of a composition is the product of local derivatives. Each layer then answers only “how sensitive is my output to my own inputs” — a small, local question — and layers stitch their answers together with multiplication. The deep network becomes a **differentiable program**, and any architecture you can write in code becomes trainable. That is the whole secret of autodiff, and why backpropagation is a general algorithm rather than a neural-network patent.

**Optimization is the settlement step between model and reality.** Choosing an architecture and a loss only writes a wish; the optimizer decides how much of it comes true:

- Learning rate too high and the loss explodes at step 300; too low and three days pass without one epoch — that is the learning-rate problem.
- The surface is steep fore-to-aft and flat side-to-side, so the negative gradient bangs wall to wall — that is the curvature-conditioning problem, and the reason momentum and adaptive methods exist.
- The gradient norm stays near zero yet you are not at the bottom — that is a saddle or plateau, needing noise, momentum, or time.
- More parameters than samples: zero training error, high test error — optimizing well is not the same as learning well, so regularization enters, in the guise of constrained optimization's dual.

The chain rule tells you where gradients come from; optimization tells you what to do with them. Together they form the complete mental model for training a model: forward to predict, chain rule to differentiate, update rule to move parameters — loop that three-line program tens of thousands of times and the model learns.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**链式法则是汇率换算。** 美元 → 欧元 → 人民币，想知道 1 美元值多少人民币，不需要理解两种货币的经济学，只要把两段汇率相乘：$1.08\\times 7.6$。复合函数求导一模一样：$x$ 影响 $z$，$z$ 影响 $L$，那么 $x$ 对 $L$ 的「汇率」就是 $\\frac{\\partial L}{\\partial z}\\cdot\\frac{\\partial z}{\\partial x}$。「链式」的图像正是把这段换算链条倒着走：从损失出发，逐级换回每个参数的汇率。

**分叉就要加总。** 若 $z$ 同时影响 $a$ 和 $b$，$L$ 又同时依赖 $a$、$b$，那么 $z$ 对 $L$ 的影响有**两条路径**，各自换算后相加：$\\frac{\\partial L}{\\partial z}=\\frac{\\partial L}{\\partial a}\\frac{\\partial a}{\\partial z}+\\frac{\\partial L}{\\partial b}\\frac{\\partial b}{\\partial z}$。残差连接、参数共享、注意力里的多头，全靠这条「多路求和」规则。一句话总结反向传播：**同路相乘，多路相加。**

**计算图是账本，反向传播是审计。** 前向传播像记账：每个中间量 $z_1,z_2,\\dots$ 记一行。反向传播像审计：审计员（伴随量 $\\bar z=\\frac{\\partial L}{\\partial z}$）从最终损失出发，沿账本逆向而行，每经一个节点就乘以该节点的局部导数。审计员走到哪个参数，那个参数的梯度就到手了。为什么从后往前？因为「损失对 $z$ 的敏感度」依赖 $z$ 之后的一切，不依赖它之前的一切——信息天然是从后往前流的，一遍就够，成本约等于一次前向。

**优化是下山，但要处理三件事：方向、步长、地形。** 负梯度只保证「脚下这一步」下降最快，它是局部的贪心。步长（学习率）太大就跳过盆底，太小则走到天黑；地形的病态狭长会让贪心反复撞壁。于是三件装备：**动量**把历史方向滚成雪球，靠惯性穿过锯齿（物理上是一个小球在碗里滚动，阻尼消耗能量最终停在盆底）；**自适应方法**按每个参数梯度的历史幅度自动缩放步长；**调度器**按训练进程调整全局步长。

**鞍点的直觉**：高维空间里「所有方向都向上弯」要求 $d$ 个曲率同时为正，而随机情况下每个方向正负各半，$2^{-d}$ 个方向组合里只有一份是全正的——维度越高，驻点越可能是「有的方向上、有的方向下」的山口。所以大模型的训练难，难的不是卡死在局部极小，而是穿过鞍点与平台组成的连绵丘陵。`,
      markdownEn: `**The chain rule is currency conversion.** Dollars → euros → yuan: to learn what one dollar is worth in yuan you need no economics of either country, just multiply the two rates, $1.08\\times 7.6$. Differentiating a composition is identical: $x$ moves $z$, $z$ moves $L$, so $x$'s "exchange rate" against $L$ is $\\frac{\\partial L}{\\partial z}\\cdot\\frac{\\partial z}{\\partial x}$. The "chain" picture is walking that conversion chain backward, starting from the loss, trading rates back down to every parameter.

**Branches must be summed.** If $z$ influences both $a$ and $b$, and $L$ depends on both $a$ and $b$, then $z$ affects $L$ along **two paths**; convert along each and add: $\\frac{\\partial L}{\\partial z}=\\frac{\\partial L}{\\partial a}\\frac{\\partial a}{\\partial z}+\\frac{\\partial L}{\\partial b}\\frac{\\partial b}{\\partial z}$. Residual connections, weight sharing, and multi-head attention all live on this sum-over-paths rule. Backpropagation in four words: **multiply along a path, add across paths.**

**The computation graph is a ledger; backpropagation is the audit.** The forward pass keeps books: one line per intermediate $z_1,z_2,\\dots$. The backward pass audits them: the auditor (the adjoint $\\bar z=\\frac{\\partial L}{\\partial z}$) starts at the loss and walks the ledger in reverse, multiplying in each node's local derivative as they pass. Wherever the auditor reaches a parameter, that parameter's gradient is settled. Why backward first? Because "how sensitive is the loss to $z$" depends on everything after $z$ and nothing before it — information flows backward by nature, and one sweep suffices, at roughly the cost of one forward pass.

**Optimization is downhill hiking with three concerns: direction, step size, terrain.** The negative gradient only certifies the fastest drop for **this one step**; it is local greed. Too large a step (learning rate) skips the basin floor; too small and you walk till dark. Ill-conditioned slot canyons make the greedy path bang walls. Hence three tools: **momentum** rolls past directions into a snowball whose inertia crosses the zigzag (physically, a ball rolling in a bowl whose damping bleeds energy until it rests at the bottom); **adaptive methods** rescale each parameter's step by the historical magnitude of its gradient; **schedulers** adjust the global step over the training run.

**Saddle intuition.** "Curving upward in every one of $d$ directions" demands $d$ coin flips to all land heads, yet each curvature is roughly fifty-fifty, so only a $2^{-d}$ share of stationary points are minima. The higher the dimension, the more stationary points are passes — uphill this way, downhill that. Training large models is hard not because local minima trap you, but because you must cross rolling country made of saddles and plateaus.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**一元链式法则**：$\\frac{d}{dx}f(g(x))=f'(g(x))\\cdot g'(x)$——外层在外层输入处的导数，乘以内层的导数。局部导数相乘，汇率连乘。",
        "**多元链式法则（多路求和）**：若 $L$ 经 $z_1,\\dots,z_m$ 依赖 $x$，则 $\\frac{\\partial L}{\\partial x}=\\sum_{j}\\frac{\\partial L}{\\partial z_j}\\frac{\\partial z_j}{\\partial x}$。分叉节点必须把所有下游路径的梯度贡献相加。",
        "**计算图（Computation Graph）**：把前向计算拆成基本运算节点并有向连接的图。前向传播按拓扑序算值并缓存，反向传播按逆拓扑序传伴随量 $\\bar v_k=\\sum_{j\\in\\mathrm{child}(k)}\\bar v_j\\frac{\\partial v_j}{\\partial v_k}$。",
        "**正向模式 vs 反向模式**：正向模式沿图前推 $\\partial v/\\partial x$，每次花费正比于**输入个数**；反向模式反推 $\\partial L/\\partial v$，每次花费正比于**输出个数**。深度学习是「百万参数、一个标量损失」，故反向传播完胜。",
        "**驻点与 Hessian 判别**：$\\nabla f(x^*)=0$ 为驻点。$H(x^*)$ 正定 → 局部极小，负定 → 局部极大，特征值符号混杂 → 鞍点，含零特征值 → 退化（需更高阶信息）。",
        "**梯度下降族**：批量 $\\theta\\leftarrow\\theta-\\eta\\nabla L(\\theta)$（稳定但慢）；随机/小批量 SGD（梯度带噪声，代价低、还能帮助逃离鞍点）；带动量的 SGD $v\\leftarrow\\beta v-\\eta\\nabla L$，$\\theta\\leftarrow\\theta+v$。",
        "**学习率与稳定条件**：光滑情形下 $0<\\eta<\\frac{2}{L}$ 保证下降，实践取 $\\eta\\lesssim\\frac{1}{L_{\\max}}$；$L_{\\max}$ 是 Hessian 最大特征值。学习率过大 → 振荡发散；过小 → 收敛缓慢。工程上用 warmup + 衰减（余弦/阶梯）。",
        "**动量与自适应**：动量 $\\beta$（常取 0.9）沿平坦方向累积、沿陡峭方向抵消，等效降低条件数；Adam 用梯度一阶矩 $m$ 与二阶矩 $v$ 构造 $\\theta\\leftarrow\\theta-\\eta\\,\\hat m/(\\sqrt{\\hat v}+\\epsilon)$，等效逐坐标自适应步长。",
        "**凸性与收敛保证**：凸函数任意局部极小即全局极小（弦在图上 + 负梯度方向必指向最优一侧）。光滑凸 + 合适步长 → $O(1/k)$；强凸（$\\mu I\\preceq H$）→ 线性收敛。非凸世界（神经网络）只保证到达驻点，故需动量与噪声。",
        "**拉格朗日乘子与 KKT**：等式约束 $g(\\theta)=0$ 下极值处两梯度共线 $\\nabla f=\\lambda\\nabla g$；不等式约束引出 KKT 条件（平稳性、原始/对偶可行、互补松弛 $\\mu g=0$）。约束优化与正则化形式等价：$\\min L\\ \\mathrm{s.t.}\\ \\|\\theta\\|^2\\le C\\iff\\min L+\\lambda\\|\\theta\\|^2$。",
      ],
      itemsEn: [
        "**Single-variable chain rule**: $\\frac{d}{dx}f(g(x))=f'(g(x))\\cdot g'(x)$ — the outer derivative evaluated at the outer's input, times the inner derivative. Local derivatives multiply; exchange rates multiply.",
        "**Multivariable chain rule (sum over paths)**: if $L$ depends on $x$ through $z_1,\\dots,z_m$, then $\\frac{\\partial L}{\\partial x}=\\sum_{j}\\frac{\\partial L}{\\partial z_j}\\frac{\\partial z_j}{\\partial x}$. Branching nodes must add the gradient contributions of all downstream paths.",
        "**Computation graph**: the forward computation as a directed graph of primitive operations. The forward pass evaluates nodes in topological order and caches values; the backward pass propagates adjoints in reverse topological order, $\\bar v_k=\\sum_{j\\in\\mathrm{child}(k)}\\bar v_j\\frac{\\partial v_j}{\\partial v_k}$.",
        "**Forward vs reverse mode**: forward mode pushes $\\partial v/\\partial x$ along the graph at cost proportional to the number of **inputs**; reverse mode pushes $\\partial L/\\partial v$ backward at cost proportional to the number of **outputs**. Deep learning is “millions of parameters, one scalar loss”, so reverse mode wins outright.",
        "**Stationary points and the Hessian test**: $\\nabla f(x^*)=0$ marks a stationary point. $H(x^*)$ positive definite → local minimum; negative definite → local maximum; mixed-sign eigenvalues → saddle; a zero eigenvalue → degenerate, requiring higher-order information.",
        "**The gradient-descent family**: full-batch $\\theta\\leftarrow\\theta-\\eta\\nabla L(\\theta)$ (stable but slow); stochastic/minibatch SGD (noisy gradients, cheap, and helpful for escaping saddles); momentum SGD $v\\leftarrow\\beta v-\\eta\\nabla L$, $\\theta\\leftarrow\\theta+v$.",
        "**Learning rate and stability**: smoothness gives descent for $0<\\eta<\\frac{2}{L}$, in practice $\\eta\\lesssim\\frac{1}{L_{\\max}}$ where $L_{\\max}$ is the largest Hessian eigenvalue. Too large → oscillation and divergence; too small → crawling. Engineers add warmup plus decay (cosine or staircase).",
        "**Momentum and adaptivity**: momentum $\\beta$ (often 0.9) accumulates along flat directions and cancels along steep ones, effectively lowering the condition number; Adam builds $\\theta\\leftarrow\\theta-\\eta\\,\\hat m/(\\sqrt{\\hat v}+\\epsilon)$ from first and second gradient moments, effectively a per-coordinate step size.",
        "**Convexity and convergence**: for convex functions every local minimum is global (chord-above-graph plus “negative gradient points toward the optimum”). Smooth convex plus a sane step size gives $O(1/k)$; strong convexity ($\\mu I\\preceq H$) gives linear convergence. Nonconvex worlds (networks) only promise reaching a stationary point, hence momentum and noise.",
        "**Lagrange multipliers and KKT**: under an equality constraint $g(\\theta)=0$ the gradients align at an extremum, $\\nabla f=\\lambda\\nabla g$; inequality constraints yield the KKT conditions (stationarity, primal and dual feasibility, complementary slackness $\\mu g=0$). Constrained and penalized forms are equivalent: $\\min L\\ \\mathrm{s.t.}\\ \\|\\theta\\|^2\\le C\\iff\\min L+\\lambda\\|\\theta\\|^2$.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 链式法则与三层复合的计算图

一元情形：$y=f(g(x))$，令 $u=g(x)$，则

$$\\frac{dy}{dx}=\\frac{dy}{du}\\cdot\\frac{du}{dx}=f'(g(x))\\,g'(x)$$

多元情形是**沿每条路径相乘、对所有路径求和**。取一个三层网络（无激活写 $a$ 以突出结构）：

$$z_1=W_1x+b_1,\\qquad a_1=\\sigma(z_1),\\qquad z_2=W_2a_1+b_2,\\qquad L=\\tfrac12\\|z_2-y\\|^2$$

计算图为 $x\\to z_1\\to a_1\\to z_2\\to L$。从输出端倒着走，每一步只用「本节点的局部导数」：

$$\\bar z_2:=\\frac{\\partial L}{\\partial z_2}=z_2-y$$

$$\\frac{\\partial L}{\\partial W_2}=\\bar z_2\\,a_1^{T},\\qquad \\bar a_1=W_2^{T}\\bar z_2$$

$$\\frac{\\partial L}{\\partial z_1}=\\bar a_1\\odot\\sigma'(z_1),\\qquad \\frac{\\partial L}{\\partial W_1}=\\Big(\\frac{\\partial L}{\\partial z_1}\\Big)x^{T}$$

注意结构上的两个事实：① 梯度始终等于「上游传来的伴随量 $\\times$ 该节点局部导数」，每层只依赖本层与下游，所以可以**一次反向扫完全图**；② 深层梯度含有 $\\prod_{k}W_k^{T}\\mathrm{diag}(\\sigma')$ 这样的连乘，因子模长普遍小于 1 就梯度消失，普遍大于 1 就梯度爆炸——残差连接相当于在连乘里加常数 1。

反向模式的成本正比于节点数（约一次前向），而正向模式要为每个参数各跑一次：这就是「一个损失、百万参数」的问题必须反向的原因。

### 2. 驻点判别与 Hessian 曲率

$\\nabla f(x^*)=0$ 处做二阶展开，$f(x^*+h)\\approx f(x^*)+\\frac12 h^TH(x^*)h$。对 $H=Q\\Lambda Q^T$ 逐项分析：沿特征向量 $q_i$ 走，$f$ 的变化率是 $\\frac12\\lambda_i t^2$，于是

$$\\lambda_i>0\\ \\text{上弯},\\qquad \\lambda_i<0\\ \\text{下弯}$$

全部 $\\lambda_i>0$ 即正定，任何方向都升高 → 严格局部极小；出现负特征值 → 沿该方向可下降 → 非极小；两者都有 → 鞍点。高维随机情形下驻点为极小值的比例约 $2^{-d}$，这正是「深度网络的困难是鞍点而非局部极小」这一经典论证的算术来源（PCA 里主方向、牛顿步长 $-H^{-1}\\nabla f$ 也都由同一谱分解给出）。

### 3. 梯度下降、学习率与收敛

更新式与步长分析：对 $L$-光滑函数用二次上界模型

$$f(x-\\eta\\nabla f)\\le f(x)-\\eta\\Big(1-\\frac{L\\eta}{2}\\Big)\\|\\nabla f\\|^2$$

只要 $0<\\eta<\\frac{2}{L}$，系数为正，每步严格下降；取 $\\eta=\\frac1L$ 得每步下降至少 $\\frac{1}{2L}\\|\\nabla f\\|^2$，累加 $k$ 步并利用单调性得

$$\\min_{i\\le k}\\|\\nabla f(x_i)\\|^2\\le\\frac{2L\\big(f(x_0)-f^*\\big)}{k}=O(1/k)$$

即凸光滑情形下「找到近似驻点」所需梯度步数为 $O(1/\\epsilon)$；加上凸性可换成函数值速率 $f(x_k)-f^*=O(1/k)$，强凸则线性收敛（每步误差乘以固定因子）。

**动量**：引入速度 $v_t=\\beta v_{t-1}-\\eta\\nabla f(x_t)$，$x_{t+1}=x_t+v_t$。在陡峭方向上梯度符号来回翻转，动量项自我抵消；在平坦方向上梯度同号，动量按 $\\frac{1}{1-\\beta}$ 放大有效步长。等价地，它把二次型问题的收敛率从 $O(1/k)$ 提到 $O(1/k^2)$（Nesterov 加速），物理图像是有惯性与阻尼的小球。

### 4. 约束优化：拉格朗日与 KKT 直觉

**等式约束**：在 $g(\\theta)=0$ 的曲面上找 $f$ 的极小。若极小点处 $\\nabla f$ 与曲面不垂直，则沿曲面存在一个方向使 $f$ 继续下降（把 $\\nabla f$ 投影到曲面上即得下降方向），矛盾。故极值点必有 $\\nabla f$ 垂直于曲面，即与曲面法向 $\\nabla g$ 共线：

$$\\nabla f(\\theta^*)=\\lambda^*\\nabla g(\\theta^*),\\qquad g(\\theta^*)=0$$

$\\lambda$ 是「放松一单位约束能换来多少目标改善」的影子价格——这正是对偶理论的种子。

**不等式约束**：$\\min f(\\theta)$ s.t. $g_i(\\theta)\\le 0$。解要么在约束内部（$\\nabla f=0$、所有约束不激活），要么在边界上（该约束梯度与 $\\nabla f$ 反向抵消，且乘子 $\\mu_i\\ge 0$）。三种情形统一成 **KKT 条件**：

$$\\nabla f+\\sum_i\\mu_i\\nabla g_i=0,\\qquad g_i\\le 0,\\qquad \\mu_i\\ge 0,\\qquad \\mu_i g_i(\\theta^*)=0$$

最后一条「互补松弛」说的是：只有真正咬住解的约束才配拥有非零乘子。机器学习里正则化的标准对偶形式即由此而来：

$$\\min_\\theta L(\\theta)\\ \\mathrm{s.t.}\\ \\|\\theta\\|_2^2\\le C\\quad\\Longleftrightarrow\\quad\\min_\\theta L(\\theta)+\\lambda\\|\\theta\\|_2^2$$

拉格朗日对偶把「限制参数体积」与「罚项代价」视为同一枚硬币的两面，SVM 的支持向量（只有 $\\mu_i>0$ 的样本留在边界上）是这套条件最漂亮的可视化。`,
      markdownEn: `### 1. The chain rule on a three-layer computation graph

Single-variable: with $y=f(g(x))$ and $u=g(x)$,

$$\\frac{dy}{dx}=\\frac{dy}{du}\\cdot\\frac{du}{dx}=f'(g(x))\\,g'(x)$$

The multivariable version **multiplies along each path and sums across all paths**. Take a three-layer net (writing $a$ for the activation to emphasize structure):

$$z_1=W_1x+b_1,\\qquad a_1=\\sigma(z_1),\\qquad z_2=W_2a_1+b_2,\\qquad L=\\tfrac12\\|z_2-y\\|^2$$

The graph is $x\\to z_1\\to a_1\\to z_2\\to L$. Walk from the output backward; each step uses only “this node's local derivative”:

$$\\bar z_2:=\\frac{\\partial L}{\\partial z_2}=z_2-y$$

$$\\frac{\\partial L}{\\partial W_2}=\\bar z_2\\,a_1^{T},\\qquad \\bar a_1=W_2^{T}\\bar z_2$$

$$\\frac{\\partial L}{\\partial z_1}=\\bar a_1\\odot\\sigma'(z_1),\\qquad \\frac{\\partial L}{\\partial W_1}=\\Big(\\frac{\\partial L}{\\partial z_1}\\Big)x^{T}$$

Two structural facts deserve attention: ① a gradient is always "the adjoint arriving from upstream times this node's local derivative", so each layer depends only on itself and downstream, letting **one backward sweep finish the whole graph**; ② deep gradients contain products $\\prod_{k}W_k^{T}\\mathrm{diag}(\\sigma')$ — factors mostly under 1 in magnitude give vanishing gradients, mostly over 1 give explosion, and a residual connection is literally adding a constant 1 into the product.

Reverse mode costs about one forward pass regardless of parameter count, whereas forward mode needs one sweep per parameter: the reason “one loss, millions of parameters” problems must go backward.

### 2. Stationary points and Hessian curvature

At $\\nabla f(x^*)=0$ the second-order expansion is $f(x^*+h)\\approx f(x^*)+\\frac12 h^TH(x^*)h$. With $H=Q\\Lambda Q^T$, stepping along eigenvector $q_i$ changes $f$ by $\\frac12\\lambda_i t^2$, so

$$\\lambda_i>0\\ \\text{curves upward},\\qquad \\lambda_i<0\\ \\text{curves downward}$$

All $\\lambda_i>0$ (positive definite) means every direction rises → strict local minimum; any negative eigenvalue gives a descending direction → not a minimum; both signs → saddle. In high dimensions the fraction of minima among stationary points is roughly $2^{-d}$ — the arithmetic behind the classic claim that deep networks suffer from saddles, not local minima. (PCA's principal directions and Newton's step $-H^{-1}\\nabla f$ come from the same eigendecomposition.)

### 3. Gradient descent, learning rate, and convergence

For an $L$-smooth function the quadratic upper model gives

$$f(x-\\eta\\nabla f)\\le f(x)-\\eta\\Big(1-\\frac{L\\eta}{2}\\Big)\\|\\nabla f\\|^2$$

Whenever $0<\\eta<\\frac{2}{L}$ the coefficient is positive and every step strictly decreases; with $\\eta=\\frac1L$ each step drops at least $\\frac{1}{2L}\\|\\nabla f\\|^2$, and summing $k$ steps plus monotonicity yields

$$\\min_{i\\le k}\\|\\nabla f(x_i)\\|^2\\le\\frac{2L\\big(f(x_0)-f^*\\big)}{k}=O(1/k)$$

so reaching an $\\epsilon$-stationary point takes $O(1/\\epsilon)$ gradient steps in the smooth case; convexity upgrades this to $f(x_k)-f^*=O(1/k)$, and strong convexity gives linear convergence (error multiplied by a fixed factor each step).

**Momentum**: introduce a velocity $v_t=\\beta v_{t-1}-\\eta\\nabla f(x_t)$, $x_{t+1}=x_t+v_t$. Along steep directions gradient signs flip back and forth and the momentum terms cancel themselves; along flat directions gradients keep one sign and momentum inflates the effective step by $\\frac{1}{1-\\beta}$. Equivalently it lifts convergence for quadratic problems from $O(1/k)$ to $O(1/k^2)$ (Nesterov acceleration); the physical picture is a ball with inertia and damping.

### 4. Constrained optimization: Lagrange and KKT intuition

**Equality constraints**: minimize $f$ on the surface $g(\\theta)=0$. If at a minimizer $\\nabla f$ were not perpendicular to the surface, projecting $\\nabla f$ onto the surface would exhibit a direction that keeps decreasing $f$ — contradiction. Hence $\\nabla f$ must be perpendicular to the surface, i.e. collinear with its normal $\\nabla g$:

$$\\nabla f(\\theta^*)=\\lambda^*\\nabla g(\\theta^*),\\qquad g(\\theta^*)=0$$

$\\lambda$ is the shadow price — how much objective improvement one unit of constraint relaxation buys — which is the seed of duality theory.

**Inequality constraints**: $\\min f(\\theta)$ subject to $g_i(\\theta)\\le 0$. A solution lies either in the interior (all constraints slack, $\\nabla f=0$) or on a boundary (that constraint's gradient cancels $\\nabla f$ head-on, with multiplier $\\mu_i\\ge 0$). Both cases unify into the **KKT conditions**:

$$\\nabla f+\\sum_i\\mu_i\\nabla g_i=0,\\qquad g_i\\le 0,\\qquad \\mu_i\\ge 0,\\qquad \\mu_i g_i(\\theta^*)=0$$

The last, complementary slackness, says only constraints actually biting the solution may own a nonzero multiplier. Machine learning's standard penalized form follows directly:

$$\\min_\\theta L(\\theta)\\ \\mathrm{s.t.}\\ \\|\\theta\\|_2^2\\le C\\quad\\Longleftrightarrow\\quad\\min_\\theta L(\\theta)+\\lambda\\|\\theta\\|_2^2$$

Lagrangian duality treats “bounded parameter volume” and “penalty cost” as two faces of one coin, and SVM support vectors (only samples with $\\mu_i>0$ remain on the margin) are this whole machinery's most beautiful visualization.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `画面分三栏，像一张摊开的实验台草图。

**左栏：计算图与审计流。** 一条从下到上的前向链：方块 $x$ → 圆圈 $z_1=W_1x$ → 圆圈 $a_1=\\sigma(z_1)$ → 圆圈 $z_2=W_2a_1$ → 菱形 $L$。每个方块里写着本步算出的数值（用铅笔字）。旁边一条**红色虚线逆流而上**：$\\bar L=1$ → $\\bar z_2=z_2-y$ → $\\bar a_1=W_2^T\\bar z_2$ → $\\frac{\\partial L}{\\partial W_1}=\\bar z_1x^T$，箭头朝下，每段红线上贴着小标签「× 局部导数」。在 $a_1$ 节点处画一个分叉：一条支线通往跳连（残差），标签写「两条路径，梯度相加」。角上一个天平小图：一边写「正向模式：每参数一遍」，一边写「反向模式：一遍搞定」，后者明显更轻。

**中栏：三种驻点与曲率罗盘。** 三个并排手绘曲面：碗（盆底插小旗，标「H 全正」）、倒扣碗（山顶插旗，标「全负」）、薯片鞍面（两个主方向箭头分别标 $\\lambda_1>0$、$\\lambda_2<0$，旗子插在山口）。鞍面下方画一个「曲率罗盘」：以驻点为圆心射出 12 支箭头，一半红一半蓝，配文「$d$ 维中全正的概率约 $2^{-d}$」。

**右栏：Rosenbrock 山谷里的两支队伍。** 经典的香蕉形狭长山谷等高线（一条弯曲的抛物形谷底高亮）。第一支队伍是「纯负梯度」：一串绿点从起点开始剧烈横向抖动、沿谷壁来回撞，走得很慢，每步旁边画一个被弹回的弹簧。第二支队伍是「动量 $\\beta=0.9$」：橙色轨迹起初也抖，随后横向抵消、纵向越滚越快，贴着谷底冲向盆底，末端画一颗拖着运动模糊的弹珠。右上角小插图画学习率三态：$\\eta$ 小（缓慢爬）、$\\eta$ 合适（直达）、$\\eta$ 过大（箭头一圈圈螺旋向外飞），并标注临界线 $\\eta=\\frac{2}{L}$。`,
      markdownEn: `The picture has three columns, like a spread-out workbench sketch.

**Left column: the graph and the audit flow.** A bottom-to-top forward chain: a box $x$ → a circle $z_1=W_1x$ → a circle $a_1=\\sigma(z_1)$ → a circle $z_2=W_2a_1$ → a diamond $L$. Each node carries this step's numeric value in pencil. Beside it a **red dashed current runs upward**: $\\bar L=1$ → $\\bar z_2=z_2-y$ → $\\bar a_1=W_2^T\\bar z_2$ → $\\frac{\\partial L}{\\partial W_1}=\\bar z_1x^T$, arrows pointing down, each red segment tagged “× local derivative”. At node $a_1$ a branch splits off toward a skip connection (residual), labeled “two paths, add the gradients”. A corner vignette shows a balance scale: one pan reads “forward mode: one pass per parameter”, the other “reverse mode: one pass total”, and the latter sits lighter.

**Middle column: three kinds of stationary points and a curvature compass.** Three hand-drawn surfaces side by side: a bowl with a flag at the bottom (“all H eigenvalues positive”), an inverted bowl with a flag on the peak (“all negative”), and a potato-chip saddle whose two principal arrows are labeled $\\lambda_1>0$ and $\\lambda_2<0$ with the flag planted on the pass. Below the saddle sits a "curvature compass": twelve arrows radiate from the stationary point, half red half blue, captioned “in $d$ dimensions, all-positive happens about $2^{-d}$ of the time”.

**Right column: two expeditions in a Rosenbrock valley.** The classic banana-shaped valley of contours, with the curved floor highlighted. The first team is “pure negative gradient”: a string of green dots jittering hard across the valley from the start, bouncing wall to wall, each step drawn with a spring snapping back. The second team is "momentum $\\beta=0.9$": an orange trace that also jitters at first, then cancels sideways and gathers speed along the valley, hugging the floor toward the minimum, ending in a marble with motion blur. A top-right inset shows three learning-rate regimes — small (a slow crawl), just right (a direct line), too large (an arrow spiraling outward) — with the critical line labeled $\\eta=\\frac{2}{L}$.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

def rosenbrock(t):
    # 经典病态测试函数：狭长弯曲的香蕉形山谷
    x, y = t
    return (1.0 - x) ** 2 + 100.0 * (y - x * x) ** 2

def grad_rosenbrock(t):
    x, y = t
    return np.array([-2.0 * (1.0 - x) - 400.0 * x * (y - x * x),
                     200.0 * (y - x * x)])

# 数值梯度校验解析梯度（中心差分，eps 取 1e-6）
def grad_check(f, t, eps=1e-6):
    ga = grad_rosenbrock(t)
    gn = np.zeros_like(t)
    for i in range(len(t)):
        tp, tm = t.copy(), t.copy()
        tp[i] += eps                     # 第 i 维 +eps
        tm[i] -= eps                     # 第 i 维 -eps
        gn[i] = (f(tp) - f(tm)) / (2 * eps)
    return np.max(np.abs(ga - gn))

start = np.array([-1.2, 1.0])
print("梯度最大误差:", f"{grad_check(rosenbrock, start):.2e}")

def optimize(lr, momentum=0.0, iters=6000):
    t, v = start.copy(), np.zeros(2)      # 位置与速度
    trace = []
    for k in range(iters):
        v = momentum * v - lr * grad_rosenbrock(t)   # 速度累加负梯度
        t = t + v                                    # 位置沿速度更新
        if k in (0, 50, 200, 1000, 3000, iters - 1):
            trace.append((k, float(rosenbrock(t)), t.copy()))
    return t, trace

# 纯梯度下降：学习率太大会发散，太小则极慢（病态曲率）
t_gd, tr_gd = optimize(lr=1e-3)
# 带动量：横向抖动互相抵消、纵向加速，同等步数走得更远
t_mom, tr_mom = optimize(lr=1e-3, momentum=0.9)

print("纯 GD   最终 loss =", f"{rosenbrock(t_gd):.3e}", "θ =", np.round(t_gd, 4))
print("GD+动量 最终 loss =", f"{rosenbrock(t_mom):.3e}", "θ =", np.round(t_mom, 4))
print("损失轨迹（纯 GD）：")
for k, loss, p in tr_gd:
    print(f"  step={k:>4} loss={loss:.4e} theta={np.round(p, 4)}")
print("学习率过大演示:", f"{rosenbrock(optimize(lr=2.5, iters=50)[0]):.3e}")
\`\`\`

> 真实项目用 \`torch.optim.SGD(params, lr=1e-3, momentum=0.9)\` 或 \`AdamW(lr=3e-4, weight_decay=0.01)\`；框架的 \`.backward()\` 就是本页计算图的自动化实现，\`torch.nn.utils.clip_grad_norm_\` 处理梯度爆炸，\`LRScheduler\` 实现 warmup 与衰减。Rosenbrock 上表现好的动量/自适应组合，也是深度学习的常见起手式。`,
      markdownEn: `\`\`\`python
import numpy as np

def rosenbrock(t):
    # classic ill-conditioned test function: a long, curved banana valley
    x, y = t
    return (1.0 - x) ** 2 + 100.0 * (y - x * x) ** 2

def grad_rosenbrock(t):
    x, y = t
    return np.array([-2.0 * (1.0 - x) - 400.0 * x * (y - x * x),
                     200.0 * (y - x * x)])

# verify the analytic gradient numerically (central differences, eps = 1e-6)
def grad_check(f, t, eps=1e-6):
    ga = grad_rosenbrock(t)
    gn = np.zeros_like(t)
    for i in range(len(t)):
        tp, tm = t.copy(), t.copy()
        tp[i] += eps                     # coordinate i plus eps
        tm[i] -= eps                     # coordinate i minus eps
        gn[i] = (f(tp) - f(tm)) / (2 * eps)
    return np.max(np.abs(ga - gn))

start = np.array([-1.2, 1.0])
print("max grad error:", f"{grad_check(rosenbrock, start):.2e}")

def optimize(lr, momentum=0.0, iters=6000):
    t, v = start.copy(), np.zeros(2)      # position and velocity
    trace = []
    for k in range(iters):
        v = momentum * v - lr * grad_rosenbrock(t)   # velocity accumulates -gradient
        t = t + v                                    # position follows velocity
        if k in (0, 50, 200, 1000, 3000, iters - 1):
            trace.append((k, float(rosenbrock(t)), t.copy()))
    return t, trace

# plain gradient descent: a large rate diverges, a tiny one crawls (ill-conditioned curvature)
t_gd, tr_gd = optimize(lr=1e-3)
# with momentum: sideways jitter cancels, forward motion accelerates, farther in the same steps
t_mom, tr_mom = optimize(lr=1e-3, momentum=0.9)

print("plain GD   final loss =", f"{rosenbrock(t_gd):.3e}", "theta =", np.round(t_gd, 4))
print("GD+momentum final loss =", f"{rosenbrock(t_mom):.3e}", "theta =", np.round(t_mom, 4))
print("loss trace (plain GD):")
for k, loss, p in tr_gd:
    print(f"  step={k:>4} loss={loss:.4e} theta={np.round(p, 4)}")
print("oversized learning rate demo:", f"{rosenbrock(optimize(lr=2.5, iters=50)[0]):.3e}")
\`\`\`

> Real projects use \`torch.optim.SGD(params, lr=1e-3, momentum=0.9)\` or \`AdamW(lr=3e-4, weight_decay=0.01)\`; a framework's \`.backward()\` is the automated version of the graph on this page, \`torch.nn.utils.clip_grad_norm_\` handles exploding gradients, and \`LRScheduler\` implements warmup and decay. Momentum and adaptive combos that shine on Rosenbrock are also the usual starting setup for deep learning.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **反向传播与自动微分框架**：PyTorch/JAX 按计算图生成反向规则（\`grad\`、\`vjp\`、\`jvp\` 对应不同模式）；二阶反向（双反向）给出 Hessian-向量积，是 K-FAC、共轭梯度与元学习 MAML 的基础设施。
- **梯度裁剪与训练稳定性**：RNN/Transformer 的梯度爆炸用 \`clip_grad_norm_\` 截断连乘尾部；混合精度训练中用 loss scaling 防止梯度下溢——两者都是「局部导数连乘」这一数学事实的工程补丁。
- **学习率调度与大批量训练**：线性缩放律（批量×$k$、学习率×$k$）、warmup、余弦退火、LAMB 都建立在光滑性与稳定条件之上；大模型训练的「发散即崩溃」事故几乎都来自某一步梯度尖峰越过稳定边界。
- **优化器工程实践**：AdamW 把权重衰减从梯度更新里解耦（等价于带正则的约束优化）；逐参数组的差异化学习率、梯度累积模拟大批量、以及 \`lookahead\`/\`RAdam\` 等修正，都是本页更新式的组合变体。
- **约束优化与对偶**：SVM 的对偶形式、max-margin 间隔、约束强化学习（拉格朗日乘子作为自适应惩罚系数）、以及扩散/流匹配模型中的等式约束处理，全依赖 KKT 条件。
- **注意事项**：非凸世界里 $O(1/k)$ 之类的保证不再适用，别把凸理论当护身符；小批量梯度方差大，学习率上限应随批量与噪声调整；动量过大在尖锐极小点附近会绕圈发散；鞍点停滞时增加噪声（小批量、高斯扰动）或换方法（牛顿类）比一味调学习率更有效；约束/正则系数应对偶问题调，而非盲扫网格。`,
      markdownEn: `- **Backpropagation and autodiff frameworks**: PyTorch/JAX derive reverse rules from the computation graph (\`grad\`, \`vjp\`, \`jvp\` correspond to different modes); second-order reverse (double backward) yields Hessian-vector products, the infrastructure behind K-FAC, conjugate gradients, and meta-learning MAML.
- **Gradient clipping and training stability**: exploding gradients in RNNs/Transformers are truncated with \`clip_grad_norm_\` to cut off the tail of the product; mixed precision uses loss scaling against gradient underflow — both are engineering patches for the mathematical fact that local derivatives multiply.
- **Learning-rate schedules and large-batch training**: the linear scaling rule (batch ×$k$, learning rate ×$k$), warmup, cosine annealing, and LAMB all rest on smoothness and stability conditions; “divergence means a dead run” incidents in large-model training almost always come from a gradient spike crossing the stability boundary.
- **Optimizer engineering**: AdamW decouples weight decay from the gradient update (equivalent to regularized constrained optimization); per-group learning rates, gradient accumulation to emulate big batches, and fixes like \`lookahead\` and \`RAdam\` are all combinations of the update rules on this page.
- **Constrained optimization and duality**: the SVM dual, max-margin separation, constrained reinforcement learning (a Lagrange multiplier as an adaptive penalty coefficient), and equality-constrained handling in diffusion/flow-matching models all lean on KKT conditions.
- **Caveats**: guarantees like $O(1/k)$ do not transfer to the nonconvex world — do not carry convex theory as a talisman; minibatch gradients are noisy, so the learning-rate ceiling must move with batch size and noise; excessive momentum circles and diverges near sharp minima; when stuck at a saddle, adding noise (smaller batch, Gaussian perturbation) or switching to second-order methods beats endlessly tuning the learning rate; penalty coefficients are best tuned on the dual problem, not by blind grid search.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "co-q1",
          question: "计算图中某节点 z 有两条下游路径影响损失 L，那么 z 的梯度应该是？",
          options: [
            "取两条路径梯度中较大的那条",
            "两条路径各自的「局部导数连乘」结果相加",
            "两条路径梯度相乘，体现链式法则",
            "只看最先算出的那条路径，其余忽略",
          ],
          correctIndex: 1,
          explanation:
            "多元链式法则是对所有下游路径求和：∂L/∂z = Σⱼ (∂L/∂vⱼ)(∂vⱼ/∂z)。单条路径内部相乘、路径之间相加；残差连接与参数共享正是靠这条求和规则把多份梯度合并。",
        },
        {
          id: "co-q2",
          question: "为什么深度学习几乎都用反向模式而不是正向模式自动微分？",
          options: [
            "反向模式的数值精度更高",
            "反向模式不需要保存前向中间量",
            "损失是标量而参数量巨大：反向模式成本正比于输出个数，一遍即可拿到全部参数梯度",
            "反向模式能自动跳过不可导的算子",
          ],
          correctIndex: 2,
          explanation:
            "正向模式每次只沿一个输入方向传播，成本正比于输入（参数）个数；反向模式每次沿一个输出方向回传，成本正比于输出个数。一个标量损失、上百万参数的情形下，反向模式约等于一次前向的代价，且必须缓存前向中间量。",
        },
        {
          id: "co-q3",
          question: "对 L-光滑函数做梯度下降，学习率取 η = 2.5/L 时最可能出现什么？",
          options: [
            "稳定收敛且步长最优",
            "每步下降量最大，收敛最快",
            "更新在极小点两侧振荡并逐步放大，最终发散",
            "退化为不动点以外的随机游走",
          ],
          correctIndex: 2,
          explanation:
            "稳定条件是 0 < η < 2/L；二次近似下误差每步乘以 |1 − ηL|，η = 2.5/L 使该因子为 1.5 > 1，振荡按 1.5 的幂放大直至发散。实践中还要更小（常取 1/L 量级）并留安全余量。",
        },
      ],
      quizEn: [
        {
          id: "co-q1",
          question: "A node z in the computation graph influences the loss L through two downstream paths. What should the gradient of z be?",
          options: [
            "Whichever path contributes the larger gradient",
            "The sum over paths of each path's product of local derivatives",
            "The product of the two paths' gradients, per the chain rule",
            "Whichever path is computed first; ignore the rest",
          ],
          correctIndex: 1,
          explanation:
            "The multivariable chain rule sums over all downstream paths: ∂L/∂z = Σⱼ (∂L/∂vⱼ)(∂vⱼ/∂z). Within a path you multiply; across paths you add. Residual connections and weight sharing rely on exactly this summation to merge multiple gradient contributions.",
        },
        {
          id: "co-q2",
          question: "Why does deep learning use reverse-mode almost exclusively instead of forward-mode autodiff?",
          options: [
            "Reverse mode has higher numerical precision",
            "Reverse mode needs no cached forward intermediates",
            "The loss is a scalar while parameters are numerous: reverse mode's cost scales with the number of outputs, yielding all parameter gradients in one pass",
            "Reverse mode automatically skips nondifferentiable operators",
          ],
          correctIndex: 2,
          explanation:
            "Forward mode propagates along one input direction at a time, costing roughly one pass per input (parameter); reverse mode propagates along one output direction, costing per output. With one scalar loss and millions of parameters, reverse mode costs about one forward pass — and it does require caching the forward intermediates.",
        },
        {
          id: "co-q3",
          question: "Running gradient descent on an L-smooth function with learning rate η = 2.5/L, what is most likely to happen?",
          options: [
            "Stable convergence with the optimal step size",
            "The largest per-step decrease and the fastest convergence",
            "Iterates oscillate across the minimum with amplifying swings, eventually diverging",
            "The process becomes a random walk away from any fixed point",
          ],
          correctIndex: 2,
          explanation:
            "Stability requires 0 < η < 2/L; in the quadratic approximation the error is multiplied by |1 − ηL| each step, and η = 2.5/L makes that factor 1.5 > 1, so oscillations amplify geometrically toward divergence. Practitioners use even smaller values (around 1/L) with a safety margin.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "链式法则 = 局部导数相乘、多路径相加：$\\frac{\\partial L}{\\partial x}=\\sum_j\\frac{\\partial L}{\\partial z_j}\\frac{\\partial z_j}{\\partial x}$；深层梯度是逐层因子的连乘，因此会消失或爆炸。",
        "计算图 + 反向模式：前向缓存中间量，逆向传伴随量 $\\bar v_k=\\sum_j\\bar v_j\\frac{\\partial v_j}{\\partial v_k}$。反向成本正比于输出个数，所以「一个损失、海量参数」必须反着算——这就是反向传播。",
        "驻点由 Hessian 谱决定：全正 → 极小，全负 → 极大，混号 → 鞍点；高维中驻点约 $2^{-d}$ 是极小，故训练的障碍是鞍点与平台。",
        "梯度下降族：$\\theta\\leftarrow\\theta-\\eta\\nabla L$；光滑情形 $0<\\eta<\\frac{2}{L}$ 才稳定，凸光滑收敛 $O(1/k)$；动量抵消锯齿、放大平坦方向，把条件数问题变成惯性问题。",
        "约束优化与正则化同源：$\\nabla f=\\lambda\\nabla g$ 与 KKT 条件（含互补松弛 $\\mu g=0$）解释 SVM 支持向量，$\\|\\theta\\|^2\\le C$ 与 $L+\\lambda\\|\\theta\\|^2$ 是同一件事的两种写法。",
      ],
      itemsEn: [
        "The chain rule means multiplying local derivatives and summing across paths: $\\frac{\\partial L}{\\partial x}=\\sum_j\\frac{\\partial L}{\\partial z_j}\\frac{\\partial z_j}{\\partial x}$; deep gradients are products of per-layer factors, hence the vanishing and exploding regimes.",
        "Computation graph plus reverse mode: cache forward intermediates, propagate adjoints backward via $\\bar v_k=\\sum_j\\bar v_j\\frac{\\partial v_j}{\\partial v_k}$. Reverse cost scales with the number of outputs, so “one loss, countless parameters” must be computed backward — that is backpropagation.",
        "Stationary points are set by the Hessian spectrum: all positive → minimum, all negative → maximum, mixed → saddle; about $2^{-d}$ of high-dimensional stationary points are minima, so saddles and plateaus are the real obstacle.",
        "The gradient-descent family: $\\theta\\leftarrow\\theta-\\eta\\nabla L$; smoothness gives the stability window $0<\\eta<\\frac{2}{L}$, smooth convex convergence $O(1/k)$; momentum cancels zigzags and amplifies flat directions, turning a conditioning problem into an inertia problem.",
        "Constrained optimization and regularization share one root: $\\nabla f=\\lambda\\nabla g$ and the KKT conditions (including complementary slackness $\\mu g=0$) explain SVM support vectors, and $\\|\\theta\\|^2\\le C$ versus $L+\\lambda\\|\\theta\\|^2$ are two spellings of the same thing.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课是微积分与神经网络之间的桥：梯度与 Hessian 的概念来自微积分课，链式法则在此升级为计算图上的反向传播，直接落地于神经网络与前向/反向传播两门课；优化视角又回头解释线性回归的正规方程（$\\nabla L=0$ 的闭式解）与逻辑回归的凸性保证，正则化一节与贝叶斯统计课的「先验」遥相呼应。想动手观察优化过程，梯度下降交互实验提供可单步的可视化。",
      markdownEn:
        "This course bridges calculus and neural networks: gradients and Hessians came from the calculus course, and here the chain rule is promoted to backpropagation on a computation graph, landing directly in the neural-network and backpropagation courses. The optimization lens also looks back on linear regression's normal equations (the closed-form $\\nabla L=0$) and logistic regression's convexity guarantees, while the regularization discussion echoes the Bayes course's notion of a prior. For hands-on intuition, the gradient-descent experiment offers step-by-step visualization.",
      relatedNodes: [
        "math-calculus",
        "math-gradient",
        "dl-backprop",
        "dl-gradient-descent",
        "dl-adam",
        "dl-regularization",
      ],
      relatedCourses: ["calculus-differentiation", "backpropagation", "neural-network"],
    },
  ],
};
