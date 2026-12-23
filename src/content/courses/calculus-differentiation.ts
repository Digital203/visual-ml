import type { Course } from "@/lib/types";

export const calculusCourse: Course = {
  slug: "calculus-differentiation",
  moduleId: "math",
  order: 105,
  title: "Calculus & Differentiation",
  titleZh: "微积分与导数",
  tagline: "导数是局部线性化，梯度是它的多维版本",
  taglineEn: "A derivative is local linearization; the gradient is its multivariate form",
  description:
    "把导数理解为「局部线性近似」而非求导公式的背诵：从极限直觉到偏导与梯度、方向导数、泰勒展开与凸函数，最后用数值梯度校验打通数学与代码——这是梯度下降世界的入场券。",
  descriptionEn:
    "Read the derivative as local linearization rather than a recited rule: limit intuition, partial derivatives and the gradient, directional derivatives, Taylor expansions, and convexity — then tie mathematics to code with a numerical gradient check. Your ticket into the world of gradient descent.",
  difficulty: "beginner",
  estimatedMinutes: 35,
  nodeIds: ["math-calculus", "math-gradient"],
  prerequisites: [],
  widgets: [],
  accent: "#2b46c8",
  glyph: "∂",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能用「放大镜下的直线」解释导数 $f'(x)=\\lim_{\\Delta x\\to 0}\\frac{f(x+\\Delta x)-f(x)}{\\Delta x}$，并写出等价的一阶近似 $f(x+\\Delta x)\\approx f(x)+f'(x)\\Delta x$。",
        "会计算多元函数的偏导数并组装梯度 $\\nabla f$，能证明并应用「梯度方向是增长最快的方向」：方向导数 $=\\langle\\nabla f, u\\rangle$。",
        "能用一阶与二阶泰勒展开解释牛顿法、Hessian 与曲率，说明为什么 $\\nabla f=0$ 且 Hessian 正定时是局部极小。",
        "理解凸函数「弦在图上」的几何与一阶判据 $f(y)\\ge f(x)+\\langle\\nabla f(x),y-x\\rangle$，能说明凸性为何让梯度下降有收敛保证。",
        "能手写中心差分数值梯度 $\\frac{f(x+\\epsilon)-f(x-\\epsilon)}{2\\epsilon}$ 并用于校验解析梯度（gradient check）。",
      ],
      itemsEn: [
        "Explain the derivative $f'(x)=\\lim_{\\Delta x\\to 0}\\frac{f(x+\\Delta x)-f(x)}{\\Delta x}$ as “a straight line under the magnifying glass” and write the equivalent first-order approximation $f(x+\\Delta x)\\approx f(x)+f'(x)\\Delta x$.",
        "Compute partial derivatives of multivariable functions, assemble the gradient $\\nabla f$, and prove and apply “the gradient points uphill fastest”: the directional derivative equals $\\langle\\nabla f, u\\rangle$.",
        "Use first- and second-order Taylor expansions to explain Newton's method and Hessian curvature, and justify why $\\nabla f=0$ with a positive-definite Hessian gives a local minimum.",
        "Understand convexity both geometrically (“the chord lies above the graph”) and via the first-order test $f(y)\\ge f(x)+\\langle\\nabla f(x),y-x\\rangle$, and explain why convexity buys convergence guarantees for gradient descent.",
        "Implement the central-difference numerical gradient $\\frac{f(x+\\epsilon)-f(x-\\epsilon)}{2\\epsilon}$ and use it to verify analytic gradients (the gradient check).",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要微积分与导数",
      markdown: `深度学习的训练循环只回答一个问题：**往哪个方向挪一挪参数，损失会变小？** 回答这个问题的工具就是导数。反向传播不是高深魔法，而是「链式法则 + 存储中间量」的工程包装；学不会导数，反向传播就只是符号仪式。

**「局部线性」是微积分给机器学习的最重要礼物。** 神经网络是一个极其复杂的复合函数 $L(\\theta)$，直接理解它几乎不可能。但微积分保证：只要可导，在**足够小的邻域里**它就是条直线（超平面），斜率就是梯度。于是非线性世界里最困难的问题——「去哪找最低点」——被局部化成一串线性问题——「沿负梯度方向走一小步」。整个梯度下降家族，从 SGD 到 Adam，都是这条局部直线在不同方向、步长、噪声下的重播。

导数概念还是诊断学的根基：

- **梯度消失/爆炸**：深层网络的梯度是逐层局部导数的连乘，每层斜率小于 1 就指数衰减，大于 1 就指数爆炸——ResNet 的跳跃连接、LSTM 的门都写在「让连乘回到 1 附近」这句话上。
- **学习率**：步长上限由曲率决定（后面会看到 $\\eta<1/L$ 的影子），梯度大不等于该走大步。
- **饱和与死区**：sigmoid 导数最大只有 0.25，tanh 两端趋于零，ReLU 负半轴导数为零——「导数形状决定激活函数脾气」，选型时看的是导数图而不是函数图。
- **鞍点与平台**：高维损失面里 $\\nabla f=0$ 多半是鞍点而非极小值，动量与噪声是离开平台的物理手段。

会背求导法则不代表懂微积分；能在损失不降时想到「画梯度直方图看看哪层导数退化」，才是这门课要教的东西。`,
      markdownEn: `The training loop of deep learning answers exactly one question: **which way should the parameters nudge to make the loss smaller?** The tool that answers it is the derivative. Backpropagation is not black magic; it is "chain rule plus cached intermediates" in engineering packaging — miss the derivative and backprop is just a symbol ritual.

**Local linearity is calculus's greatest gift to machine learning.** A neural network is a ferociously complex composite $L(\\theta)$, almost impossible to grasp whole. But calculus guarantees: wherever differentiable, in a **small enough neighborhood** it is a line (a hyperplane), and its slope is the gradient. The hardest question in a nonlinear world — "where is the bottom?" — localizes into a string of linear questions — "take a small step along the negative gradient." The entire gradient-descent family, SGD through Adam, replays that single local line with different directions, steps, and noise.

Derivative thinking is also the foundation of diagnostics:

- **Vanishing/exploding gradients**: a deep network's gradient is a product of per-layer local slopes; slope below 1 decays exponentially, above 1 explodes — ResNet's skip connections and LSTM's gates are all written into the sentence "keep the product near 1".
- **Learning rate**: the step ceiling is set by curvature (you will meet $\\eta<1/L$ shortly); a big gradient does not mean take a big step.
- **Saturation and dead zones**: the sigmoid derivative caps at 0.25, tanh's derivative vanishes at both ends, ReLU's derivative is zero on the negative half-axis — "the derivative's shape decides an activation's temperament"; pick activations from their derivative plots, not their function plots.
- **Saddles and plateaus**: in high-dimensional loss landscapes, most $\\nabla f=0$ points are saddles, not minima; momentum and noise are the physical ways off the plateau.

Reciting differentiation rules is not understanding calculus; reaching for "let me histogram the gradients and see which layer's derivative degenerated" when the loss stalls — that is what this course teaches.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `**导数 = 无限放大镜下的斜率。** 站在曲线 $y=f(x)$ 上的某一点，拿放大镜靠近、再靠近——曲线在视野里越来越直，最后成为一条直线，它的斜率就是 $f'(x)$。「可导」的定义就是：**放大后总会变直**。「局部线性近似」$f(x+\\Delta x)\\approx f(x)+f'(x)\\Delta x$ 说的是：既然局部是直线，用直线代替曲线预估一小步，误差比 $\\Delta x$ 本身还小得多。

**微分是「用直线骗世界」。** 算 $\\sqrt{4.02}$ 不用计算器：$f(x)=\\sqrt x$ 在 4 处斜率 $\\frac{1}{2\\sqrt4}=0.25$，所以 $\\sqrt{4.02}\\approx 2+0.25\\times 0.02=2.005$。损失函数、反向传播、自动微分，全都在不同维度重复这个把戏。

**偏导与梯度：地形图上的指南针。** 多元函数 $f(x_1,\\dots,x_d)$ 是 $d$ 维地形。偏导 $\\frac{\\partial f}{\\partial x_i}$ 是「只沿 $x_i$ 轴走时的坡度」——拿刀沿坐标方向竖切，切线的斜率。把所有偏导装进向量 $\\nabla f$，它指向**最陡上升**：想象蒙眼站在山坡上，双脚各方向试探，最硌脚（上升最快）的那一步正是梯度方向。为什么？沿单位向量 $u$ 前进的坡度是 $\\langle\\nabla f,u\\rangle=\\|\\nabla f\\|\\cos\\theta$，与 $\\nabla f$ 同向时最大、反向时最负、垂直时为零——**等高线的切线方向是免费的平坦路**（这解释了为什么梯度垂直于等高线）。

**下山策略**：损失是山谷，负梯度是脚下最陡的下降方向。但「最陡」不等于「最省路」——在狭长山谷（病态曲率）里负梯度反复撞壁，锯齿前进；这就是动量、牛顿法存在的理由：直线下山的经验不够，还要看「坡度的坡度」（曲率）。

**泰勒展开：函数的前传。** 一阶泰勒 $f(x+\\Delta x)\\approx f(x)+\\nabla f^T\\Delta x$ 是「只知道斜率」的近似，二阶 $+\\frac12\\Delta x^TH\\Delta x$ 把「弯不弯、朝哪弯」也写进去（$H$ 是二阶偏导组成的 Hessian）。二阶信息立刻回答两个问题：$\\nabla f=0$ 处，若 $H$ 正定（各方向都上弯）则是盆底，若特征值有负有正则是鞍点——**鞍点就是「朝东上坡、朝西下坡」的山口**。凸函数是「整个山谷只有一个盆」的函数：任何局部最低都是全局最低，这是凸优化对机器学习的最大善意。`,
      markdownEn: `**A derivative is the slope seen through an infinitely powerful magnifier.** Stand on a point of the curve $y=f(x)$ and bring a magnifier closer and closer — in the field of view the curve straightens until it becomes a line, whose slope is $f'(x)$. "Differentiable" means exactly: **magnify enough and it always straightens**. The local linear approximation $f(x+\\Delta x)\\approx f(x)+f'(x)\\Delta x$ says: since the neighborhood is a line, using the line to predict a small step errs by much less than $\\Delta x$ itself.

**The differential is using a line to fool the world.** Compute $\\sqrt{4.02}$ without a calculator: $f(x)=\\sqrt x$ has slope $\\frac{1}{2\\sqrt4}=0.25$ at 4, so $\\sqrt{4.02}\\approx 2+0.25\\times 0.02=2.005$. Loss functions, backpropagation, and autodiff all replay this trick in other dimensions.

**Partials and the gradient: a compass on a topographic map.** A function $f(x_1,\\dots,x_d)$ is terrain over $d$ dimensions. The partial $\\frac{\\partial f}{\\partial x_i}$ is "the grade if you walk only along axis $x_i$" — slice the terrain vertically along a coordinate direction and read the slope of the cut. Pack every partial into $\\nabla f$ and it points **straight up the steepest slope**: blindfolded on a hillside, feel around with your feet, and the step that bucks you hardest is the gradient. Why? The grade along a unit vector $u$ is $\\langle\\nabla f,u\\rangle=\\|\\nabla f\\|\\cos\\theta$ — maximal when $u$ aligns with $\\nabla f$, most negative when opposed, zero when perpendicular. **The tangent to a contour line is a free flat road** (which is why the gradient is perpendicular to contours).

**The downhill policy.** Loss is a valley; the negative gradient is the steepest descent underfoot. But "steepest" is not "shortest": in a narrow slot canyon (ill-conditioned curvature) the negative gradient bangs wall to wall in a zigzag — the very reason momentum and Newton's method exist: going straight down a line is not enough, you must also read the slope of the slope (curvature).

**Taylor expansion: the function's prequel.** The first-order expansion $f(x+\\Delta x)\\approx f(x)+\\nabla f^T\\Delta x$ knows only slope; adding $\\frac12\\Delta x^TH\\Delta x$ writes in whether and how the surface bends, with $H$ the Hessian of second partials. Second-order information answers two questions at once: at a point where $\\nabla f=0$, if $H$ is positive definite (upward-curving in every direction) it is a basin floor; if $H$'s eigenvalues mix signs it is a saddle — **a saddle is a mountain pass: uphill east, downhill west**. A convex function is a valley with exactly one basin: every local bottom is the global bottom — convexity's greatest kindness to machine learning.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**极限（Limit）**：$\\lim_{h\\to 0}g(h)=L$ 表示 $h$ 足够接近 0 时 $g(h)$ 任意接近 $L$。导数、积分、连续性全部由极限定义；它是处理「无限接近但不到达」的严格语法。",
        "**导数（Derivative）**：$f'(x)=\\lim_{\\Delta x\\to 0}\\frac{f(x+\\Delta x)-f(x)}{\\Delta x}$，几何是切线斜率，物理是瞬时变化率，机器学习里是「参数挪一挪、损失变多少」的比率。不可导点（\\|x\\| 在 0、ReLU 在 0）要用次梯度绕开。",
        "**局部线性近似（Linear Approximation）**：$f(x+\\Delta x)\\approx f(x)+f'(x)\\Delta x$，误差为 $o(|\\Delta x|)$。「可微」的正式定义就是：存在这样的线性近似且误差相对步长可忽略。",
        "**偏导数（Partial Derivative）**：$\\frac{\\partial f}{\\partial x_i}$——固定其他变量、只对第 $i$ 个变量求导。多元复合求导即链式法则 $\\frac{\\partial L}{\\partial x_i}=\\sum_j\\frac{\\partial L}{\\partial z_j}\\frac{\\partial z_j}{\\partial x_i}$，反向传播的本体。",
        "**梯度（Gradient）**：$\\nabla f=(\\frac{\\partial f}{\\partial x_1},\\dots,\\frac{\\partial f}{\\partial x_d})$。方向导数 $f'(x;u)=\\langle\\nabla f,u\\rangle$ 由柯西-施瓦茨不等式知在 $u=\\nabla f/\\|\\nabla f\\|$ 时最大，故梯度是最速上升方向、负梯度是最速下降方向、梯度垂直于等高面。",
        "**泰勒展开（Taylor Expansion）**：一阶 $f(x+h)=f(x)+\\nabla f(x)^Th+o(\\|h\\|)$；二阶 $+\\frac12 h^TH(x)h+o(\\|h\\|^2)$。一阶支撑梯度下降（线性化局部世界），二阶支撑牛顿法 $h=-H^{-1}\\nabla f$ 与曲率分析。",
        "**Hessian 矩阵**：$H_{ij}=\\frac{\\partial^2 f}{\\partial x_i\\partial x_j}$，二阶偏导的对称矩阵（施瓦茨定理）。它决定驻点性质：正定 → 局部极小，负定 → 局部极大，特征值符号混杂 → 鞍点；特征值即各主方向的曲率，条件数决定梯度下降的锯齿程度。",
        "**凸函数（Convex Function）**：定义域内任意两点连线（弦）不低于函数图像：$f(tx+(1-t)y)\\le tf(x)+(1-t)f(y)$。一阶判据 $f(y)\\ge f(x)+\\langle\\nabla f(x),y-x\\rangle$（图永远在其切线上方）；二阶判据 $H\\succeq 0$。凸 + 可导时，$\\nabla f(x^*)=0$ 即为全局最小。",
      ],
      itemsEn: [
        "**Limit**: $\\lim_{h\\to 0}g(h)=L$ means $g(h)$ gets arbitrarily close to $L$ as $h$ approaches 0. Derivatives, integrals, and continuity are all defined by limits — the rigorous grammar for “approaching forever without arriving”.",
        "**Derivative**: $f'(x)=\\lim_{\\Delta x\\to 0}\\frac{f(x+\\Delta x)-f(x)}{\\Delta x}$ — a tangent slope geometrically, an instantaneous rate physically, and in machine learning the ratio of “loss changes how much when a parameter nudges”. Nondifferentiable points (\\|x\\| at 0, ReLU at 0) are handled with subgradients.",
        "**Linear approximation**: $f(x+\\Delta x)\\approx f(x)+f'(x)\\Delta x$ with error $o(|\\Delta x|)$. “Differentiable” formally means exactly that such a linear approximation exists with error negligible relative to the step.",
        "**Partial derivative**: $\\frac{\\partial f}{\\partial x_i}$ — freeze every other variable and differentiate in $x_i$ alone. The multivariable chain rule $\\frac{\\partial L}{\\partial x_i}=\\sum_j\\frac{\\partial L}{\\partial z_j}\\frac{\\partial z_j}{\\partial x_i}$ is the substance of backpropagation.",
        "**Gradient**: $\\nabla f=(\\frac{\\partial f}{\\partial x_1},\\dots,\\frac{\\partial f}{\\partial x_d})$. By Cauchy–Schwarz the directional derivative $f'(x;u)=\\langle\\nabla f,u\\rangle$ is maximized at $u=\\nabla f/\\|\\nabla f\\|$: the gradient points uphill fastest, minus the gradient downhill fastest, and the gradient is perpendicular to level sets.",
        "**Taylor expansion**: first order $f(x+h)=f(x)+\\nabla f(x)^Th+o(\\|h\\|)$; second order adds $\\frac12 h^TH(x)h+o(\\|h\\|^2)$. First order supports gradient descent (linearize the local world); second order supports Newton's step $h=-H^{-1}\\nabla f$ and curvature analysis.",
        "**Hessian matrix**: $H_{ij}=\\frac{\\partial^2 f}{\\partial x_i\\partial x_j}$, symmetric by Schwarz's theorem. It classifies stationary points: positive definite → local minimum, negative definite → local maximum, mixed-sign eigenvalues → saddle. Its eigenvalues are curvatures along principal directions; its condition number sets how zigzaggy gradient descent must be.",
        "**Convex function**: every chord lies on or above the graph, $f(tx+(1-t)y)\\le tf(x)+(1-t)f(y)$. First-order test: $f(y)\\ge f(x)+\\langle\\nabla f(x),y-x\\rangle$ (the graph never dips below its tangent); second-order test: $H\\succeq 0$. For differentiable convex functions, $\\nabla f(x^*)=0$ certifies a global minimum.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 导数定义与线性近似

$$f'(x)=\\lim_{\\Delta x\\to 0}\\frac{f(x+\\Delta x)-f(x)}{\\Delta x}$$

把它改写为「带余项」的形式更贴近机器学习的用法：

$$f(x+\\Delta x)=f(x)+f'(x)\\,\\Delta x+\\underbrace{o(|\\Delta x|)}_{\\text{比步长更高阶的误差}}$$

只要 $|\\Delta x|$ 足够小，前两项就是可靠预测——这是自动微分、损失外推（line search）、甚至「验证反向传播写没写对」全部实践的理论许可证。例：$f(x)=x^2$ 在 $x=3$ 处 $f'(3)=6$，预测 $f(3.01)\\approx 9+6\\times 0.01=9.06$，真值 $9.0601$，误差 $0.0001=(\\Delta x)^2$，确实是高阶小量。

### 2. 梯度与方向导数

多元可微的含义是把一维直线升级为线性映射：

$$f(x+h)=f(x)+\\langle\\nabla f(x),\\,h\\rangle+o(\\|h\\|)$$

沿单位向量 $u$ 的方向导数是梯度在该方向的投影：

$$f'(x;u)=\\lim_{t\\to 0^+}\\frac{f(x+tu)-f(x)}{t}=\\langle\\nabla f(x),u\\rangle=\\|\\nabla f\\|\\cos\\theta$$

$\\theta$ 是 $u$ 与梯度的夹角。于是三个结论一次到位：$u$ 与梯度同向时方向导数最大（$\\|\\nabla f\\|$，最速上升）；反向时最负（最速下降）；正交时为零——**等高面（level set）上的移动一阶不变**，所以梯度垂直于等高面。这就是「等高线图上，梯度箭头永远垂直穿过等高线」的画法依据。

例：$f(x,y)=x^2+3y^2$，$\\nabla f=(2x,6y)$，在 $(1,1)$ 处梯度 $(2,6)$ 指向的不是「朝向原点」而是偏向 $y$ 轴——等值线是椭圆，最速路径是螺旋，这正是病态曲率下负梯度锯齿的雏形。

### 3. 泰勒展开：一阶与二阶

带 Hessian $H(x)$（二阶偏导矩阵）的二阶展开：

$$f(x+h)=f(x)+\\nabla f(x)^T h+\\frac12 h^T H(x)h+o(\\|h\\|^2)$$

**驻点分类**：设 $\\nabla f(x^*)=0$，取小步 $h$，一阶项消失，$f$ 的增减完全由二次型 $\\frac12 h^THh$ 决定。对 $H$ 做谱分解 $H=Q\\Lambda Q^T$，$H$ 的特征值就是各特征方向的曲率：全正 → 任何方向都上弯 → 局部极小；有负 → 沿负特征方向走就下降 → 不是极小；有正有负 → 鞍点。一维退化情形就是熟悉的 $f''(x^*)>0$ 判别法。

**牛顿法**：把二阶近似当局部真相，对其求导置零 $\\nabla f+Hh=0$，得最优局部步 $h=-H^{-1}\\nabla f$。曲率大（$H$ 特征值大）的方向自动走小步，曲率小的方向走大步——理想地一步到盆底。实践中全 Hessian 太大（参数量平方级），由此衍生拟牛顿（BFGS/L-BFGS）、共轭梯度与各种近似二阶法。

### 4. 为什么负梯度下降有效：光滑凸情形

若 $f$ 凸且梯度的 Lipschitz 常数为 $L$（即 $\\|\\nabla f(x)-\\nabla f(y)\\|\\le L\\|x-y\\|$，二阶语言即 $\\nabla^2 f\\preceq LI$），则有**上界二次模型**：

$$f(y)\\le f(x)+\\nabla f(x)^T(y-x)+\\frac L2\\|y-x\\|^2$$

右端是开口向上的抛物面，其最小点恰在 $y=x-\\frac1L\\nabla f(x)$。因此取步长 $\\eta\\le\\frac1L$（更一般地 $0<\\eta<\\frac{2}{L}$ 递减，$0<\\eta<\\frac1L$ 保证充分下降）做

$$x_{k+1}=x_k-\\eta\\nabla f(x_k)$$

每步必有充分下降量 $f(x_k)-f(x_{k+1})\\ge(\\eta-\\frac{L\\eta^2}{2})\\|\\nabla f(x_k)\\|^2>0$，且凸性保证「局部下降方向」就是「全局下降方向」，$f(x_k)-f^*=O(1/k)$ 收敛。$\\eta$ 超过 $\\frac{2}{L}$ 则大步跳过盆底、来回放大，发散——**学习率上限就是曲率的倒数**，这句话在深度学习的每个 warmup 与学习率调度里回响。

### 5. 数值梯度：中心差分

解析梯度可能有 bug，数值梯度几乎不会：

$$\\frac{\\partial f}{\\partial x_i}\\approx\\frac{f(x+\\epsilon e_i)-f(x-\\epsilon e_i)}{2\\epsilon}$$

中心差分的截断误差是 $O(\\epsilon^2)$（前后泰勒展开相减消掉偶数阶项），优于前向差分的 $O(\\epsilon)$；$\\epsilon$ 常取 $10^{-5}$ 量级，过小则浮点舍入误差淹没信号。gradient check 的标准流程：对每个参数分量计算相对误差 $\\frac{\\|g_{\\text{解析}}-g_{\\text{数值}}\\|}{\\|g_{\\text{解析}}\\|+\\|g_{\\text{数值}}\\|}$，超过 $10^{-6}$ 至 $10^{-7}$ 即怀疑实现。`,
      markdownEn: `### 1. The definition and the linear approximation

$$f'(x)=\\lim_{\\Delta x\\to 0}\\frac{f(x+\\Delta x)-f(x)}{\\Delta x}$$

The remainder form is closer to how machine learning actually uses it:

$$f(x+\\Delta x)=f(x)+f'(x)\\,\\Delta x+\\underbrace{o(|\\Delta x|)}_{\\text{error of higher order than the step}}$$

For small enough $|\\Delta x|$ the first two terms predict reliably — the theoretical license for autodiff, loss extrapolation in line searches, and even "did I code backprop right". Example: $f(x)=x^2$ at $x=3$ has $f'(3)=6$, so $f(3.01)\\approx 9+6\\times 0.01=9.06$ versus the true $9.0601$; the error $0.0001=(\\Delta x)^2$ is indeed higher-order.

### 2. Gradient and directional derivative

Multivariable differentiability upgrades the local line to a linear map:

$$f(x+h)=f(x)+\\langle\\nabla f(x),\\,h\\rangle+o(\\|h\\|)$$

The directional derivative along a unit vector $u$ is the gradient's projection onto $u$:

$$f'(x;u)=\\lim_{t\\to 0^+}\\frac{f(x+tu)-f(x)}{t}=\\langle\\nabla f(x),u\\rangle=\\|\\nabla f\\|\\cos\\theta$$

with $\\theta$ the angle between $u$ and the gradient. Three conclusions at once: maximal when $u$ aligns with $\\nabla f$ (steepest ascent, value $\\|\\nabla f\\|$); most negative when opposed (steepest descent); zero when orthogonal — **movement along a level set is unchanged to first order**, so the gradient is perpendicular to level sets. That is why gradient arrows always cross contour lines at right angles.

Example: $f(x,y)=x^2+3y^2$ has $\\nabla f=(2x,6y)$; at $(1,1)$ the gradient $(2,6)$ does not point "at the origin" but leans toward the $y$-axis — level sets are ellipses and the steepest path spirals, the seed of negative-gradient zigzags under ill-conditioned curvature.

### 3. Taylor expansion: first and second order

With the Hessian $H(x)$ of second partials:

$$f(x+h)=f(x)+\\nabla f(x)^T h+\\frac12 h^T H(x)h+o(\\|h\\|^2)$$

**Classifying stationary points**: let $\\nabla f(x^*)=0$ and take a small step $h$; the first-order term dies and the change in $f$ is governed entirely by the quadratic form $\\frac12 h^THh$. Eigendecompose $H=Q\\Lambda Q^T$: the eigenvalues are the curvatures along principal directions. All positive → bends upward everywhere → local minimum; any negative → walking along that eigenvector descends → not a minimum; mixed signs → saddle. In one dimension this collapses to the familiar $f''(x^*)>0$ test.

**Newton's method**: treat the second-order model as local truth, differentiate it and zero it out, $\\nabla f+Hh=0$, giving the ideal local step $h=-H^{-1}\\nabla f$. High-curvature directions (large eigenvalues) automatically take small steps, flat directions take large ones — ideally landing on the basin floor in one move. In practice the full Hessian is prohibitive (quadratic in the parameter count), which spawns quasi-Newton methods (BFGS/L-BFGS), conjugate gradients, and assorted second-order approximations.

### 4. Why gradient descent works: the smooth convex case

If $f$ is convex with $L$-Lipschitz gradient ($\\|\\nabla f(x)-\\nabla f(y)\\|\\le L\\|x-y\\|$, i.e. $\\nabla^2 f\\preceq LI$ in second-order language), $f$ is trapped under a **quadratic upper model**:

$$f(y)\\le f(x)+\\nabla f(x)^T(y-x)+\\frac L2\\|y-x\\|^2$$

The right side is an upward paraboloid minimized exactly at $y=x-\\frac1L\\nabla f(x)$. Hence with step $\\eta\\le\\frac1L$ (more generally $0<\\eta<\\frac{2}{L}$ decreases the objective; $0<\\eta<\\frac1L$ guarantees sufficient decrease), the update

$$x_{k+1}=x_k-\\eta\\nabla f(x_k)$$

enjoys a guaranteed per-step drop $f(x_k)-f(x_{k+1})\\ge(\\eta-\\frac{L\\eta^2}{2})\\|\\nabla f(x_k)\\|^2>0$, and convexity ensures "locally downhill" coincides with "globally downhill", giving $f(x_k)-f^*=O(1/k)$. With $\\eta>\\frac{2}{L}$ the step leaps past the basin and amplifies until it diverges — **the learning-rate ceiling is the reciprocal of curvature**, a sentence echoed by every warmup schedule in deep learning.

### 5. Numerical gradients: central differences

Analytic gradients can be buggy; numerical ones are almost never wrong:

$$\\frac{\\partial f}{\\partial x_i}\\approx\\frac{f(x+\\epsilon e_i)-f(x-\\epsilon e_i)}{2\\epsilon}$$

Subtracting the two-sided Taylor expansions cancels even-order terms, so the truncation error is $O(\\epsilon^2)$ — better than the forward difference's $O(\\epsilon)$. Take $\\epsilon$ around $10^{-5}$; smaller and floating-point rounding swamps the signal. The standard gradient-check protocol: for each parameter coordinate compute the relative error $\\frac{\\|g_{\\text{analytic}}-g_{\\text{numeric}}\\|}{\\|g_{\\text{analytic}}\\|+\\|g_{\\text{numeric}}\\|}$ and distrust the implementation once it exceeds roughly $10^{-6}$ to $10^{-7}$.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `画面像一页手绘的登山笔记，分四格。

**左上：放大镜变直。** 一条弯曲的红色函数曲线，曲线上方悬浮三支依次变强的放大镜：第一支里曲线仍弯，第二支里几乎直，第三支（标注「无限放大」）里曲线与一条蓝色切线完全重合。切线旁立着直角三角板，横边标 $\\Delta x$、竖边标 $f'(x)\\Delta x$，曲线与切线之间的细缝被涂成灰色并标注「$o(\\Delta x)$，缝比步长更细」。

**右上：等高线与指南针。** 一组横向拉长的椭圆等高线（长轴沿 $x$，模拟病态曲率），中心是标注「极小」的盆底同心圆。等高线上一点伸出三支箭头：绿色最长箭头垂直穿过等高线指向外侧，标注 $\\nabla f$「最陡上升」；红色箭头反向标注 $-\\nabla f$「最陡下降」；灰色箭头沿等高线切向，标注「方向导数 = 0，免费的平地」。旁边小图蒙眼小人脚印呈锯齿形跨越等高线，标注「负梯度直下 = 撞壁锯齿」。

**左下：驻点的三种地形。** 并排三个手绘小盆：正定盆（碗，标「H 特征值全正 → 局部极小」）、负定丘（倒扣碗，「全负 → 极大」）、以及被画成薯片形状的马鞍面（一个方向上弯一个方向下弯，两条主方向箭头分别标 $\\lambda_1>0$、$\\lambda_2<0$，鞍点处插一面小旗）。

**右下：中心差分。** 函数曲线上一点两侧标出 $x+\\epsilon$ 与 $x-\\epsilon$，两点连线（割线）用虚线画出，旁边公式牌写 $\\frac{f(x+\\epsilon)-f(x-\\epsilon)}{2\\epsilon}$；割线逐渐旋转到与切线重合的三帧动画叠影排在小图里，角标注「$\\epsilon\\to 0$，$O(\\epsilon^2)$ 误差」。`,
      markdownEn: `The picture is a page of hand-drawn mountaineering notes in four panels.

**Top left: magnifying until straight.** A curvy red function graph with three progressively stronger magnifiers floating above a point: under the first the curve still bends, under the second it is nearly straight, under the third (labeled "infinite zoom") the curve and a blue tangent line fuse completely. A right-triangle bracket stands beside the tangent, its base labeled $\\Delta x$ and its height $f'(x)\\Delta x$; the hairline gap between curve and tangent is painted gray and labeled "o(Δx) — a slit thinner than the step itself".

**Top right: contours and a compass.** Concentric ellipses stretched along the x-axis (ill-conditioned curvature) closing on a basin floor labeled "minimum". From one point on a contour, three arrows: the longest green one pierces the contour at a right angle pointing outward, labeled $\\nabla f$ "steepest ascent"; a red arrow opposes it, labeled $-\\nabla f$ "steepest descent"; a gray arrow runs along the contour's tangent, labeled "directional derivative = 0 — free flat ground". A vignette beside it shows a blindfolded hiker's footprints zigzagging wall to wall, captioned "straight-down negative gradient = bumping the canyon walls".

**Bottom left: three kinds of stationary terrain.** Three bowls side by side: a proper bowl ("all H eigenvalues positive → local minimum"), an inverted bowl ("all negative → maximum"), and a potato-chip saddle whose surface bends up along one direction and down along the other, principal arrows labeled $\\lambda_1>0$ and $\\lambda_2<0$, with a tiny flag planted at the saddle point.

**Bottom right: the central difference.** On a curve, the points $x+\\epsilon$ and $x-\\epsilon$ are marked on either side of a center point, joined by a dashed secant line; a formula plaque reads (f(x+ε) − f(x−ε)) / 2ε. A three-frame overlay animation shows the secant rotating until it merges with the tangent, corner-labeled "$\\epsilon\\to 0$, error $O(\\epsilon^2)$".`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

# 目标函数：f(x) = sin(x1) + 0.5*x2^2 - x1*x2（非线性，处处可导）
def f(x):
    x1, x2 = x
    return np.sin(x1) + 0.5 * x2**2 - x1 * x2

# 解析梯度：∇f = (cos(x1) - x2, x2 - x1)
def grad_f(x):
    x1, x2 = x
    return np.array([np.cos(x1) - x2, x2 - x1])

# 中心差分数值梯度：每个分量 +ε / -ε 各算一次（与双侧差分实现同风格）
def grad_num(f, x, eps=1e-5):
    g = np.zeros_like(x)
    for i in range(len(x)):
        xp, xm = x.copy(), x.copy()
        xp[i] += eps                      # 第 i 个分量 +ε
        xm[i] -= eps                      # 第 i 个分量 -ε
        g[i] = (f(xp) - f(xm)) / (2 * eps)
    return g

x0 = np.array([0.7, -1.3])
ga, gn = grad_f(x0), grad_num(f, x0)
rel = np.linalg.norm(ga - gn) / (np.linalg.norm(ga) + np.linalg.norm(gn))
print("解析梯度:", np.round(ga, 6), "数值梯度:", np.round(gn, 6))
print(f"相对误差: {rel:.2e}")                    # 应在 1e-9 量级

# 验证：梯度方向确实最陡（对比 500 个随机方向的归一化方向导数）
rng = np.random.default_rng(0)
us = rng.normal(size=(500, 2))
us /= np.linalg.norm(us, axis=1, keepdims=True)
proj = us @ ga                                  # 方向导数 = <∇f, u>
g_dir = ga / np.linalg.norm(ga)
print(f"随机方向最大投影 {proj.max():.4f} <= ‖∇f‖ = {np.linalg.norm(ga):.4f}")
print("梯度自身投影:", round(float(g_dir @ ga), 4))

# 一阶泰勒预测 vs 真值：步长越小，线性外推越准
for h in (0.5, 0.1, 0.01):
    d = np.array([h, -h])
    pred = f(x0) + ga @ d
    print(f"h={h}: 泰勒预测={pred:.6f} 真值={f(x0 + d):.6f}")
\`\`\`

> 真实项目用 \`torch.autograd.gradcheck\`（内部就是中心差分，支持稀疏与 double 精度）做反向实现验收；PyTorch 的 \`f(x).backward()\` 自动微分等价于机器化的链式法则，梯度下降 \`optim.SGD\` 的 \`lr\` 正是更新式中的 $\\eta$。`,
      markdownEn: `\`\`\`python
import numpy as np

# objective: f(x) = sin(x1) + 0.5*x2^2 - x1*x2 (nonlinear, differentiable everywhere)
def f(x):
    x1, x2 = x
    return np.sin(x1) + 0.5 * x2**2 - x1 * x2

# analytic gradient: ∇f = (cos(x1) - x2, x2 - x1)
def grad_f(x):
    x1, x2 = x
    return np.array([np.cos(x1) - x2, x2 - x1])

# central-difference numerical gradient: one +ε / -ε probe per coordinate (two-sided style)
def grad_num(f, x, eps=1e-5):
    g = np.zeros_like(x)
    for i in range(len(x)):
        xp, xm = x.copy(), x.copy()
        xp[i] += eps                      # coordinate i bumped by +ε
        xm[i] -= eps                      # coordinate i bumped by -ε
        g[i] = (f(xp) - f(xm)) / (2 * eps)
    return g

x0 = np.array([0.7, -1.3])
ga, gn = grad_f(x0), grad_num(f, x0)
rel = np.linalg.norm(ga - gn) / (np.linalg.norm(ga) + np.linalg.norm(gn))
print("analytic:", np.round(ga, 6), "numerical:", np.round(gn, 6))
print(f"relative error: {rel:.2e}")               # should sit around 1e-9

# verify: the gradient direction really is the steepest (vs 500 random directions)
rng = np.random.default_rng(0)
us = rng.normal(size=(500, 2))
us /= np.linalg.norm(us, axis=1, keepdims=True)
proj = us @ ga                                  # directional derivative = <∇f, u>
g_dir = ga / np.linalg.norm(ga)
print(f"max random projection {proj.max():.4f} <= ‖∇f‖ = {np.linalg.norm(ga):.4f}")
print("projection onto the gradient itself:", round(float(g_dir @ ga), 4))

# first-order Taylor prediction vs truth: smaller steps make the linear extrapolation exact
for h in (0.5, 0.1, 0.01):
    d = np.array([h, -h])
    pred = f(x0) + ga @ d
    print(f"h={h}: taylor={pred:.6f} truth={f(x0 + d):.6f}")
\`\`\`

> Real projects verify backward implementations with \`torch.autograd.gradcheck\` (internally central differences, in double precision); PyTorch's \`f(x).backward()\` is autodiff — mechanized chain rule — and \`optim.SGD\`'s \`lr\` is exactly the $\\eta$ in the update rule.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **反向传播与自动微分**：框架按计算图反向累积 $\\bar{z}_j=\\sum_k\\bar{z}_k\\frac{\\partial z_k}{\\partial z_j}$，本质是雅可比-向量乘的批量复用；理解局部线性化，才知道「梯度只是当前点的性质，离开这点就不算数」，从而理解步长限制。
- **学习率调度**：$\\eta<2/L$ 的存在说明学习率天花板由曲率决定；warmup 给初始不可靠的大梯度让路，衰减调度对应「越接近盆底，二阶模型越准、可用步长越小」的直觉。
- **激活函数设计**：sigmoid 导数 $\\sigma'(z)=\\sigma(1-\\sigma)\\le 0.25$ 解释深层梯度衰减；ReLU 在 0 处不可导、负半轴梯度为零（dead ReLU），由此衍生 LeakyReLU/GELU；「看导数选激活」是常规操作。
- **二阶方法与现代优化器**：L-BFGS 用于小规模光滑问题；K-FAC、Adam 的二阶矩估计、以及 Hessian 特征值监测（训练稳定性探针）都是「用得起的曲率」。
- **物理与科学机器学习**：能量最小化、变分推断（ELBO 求导）、PINN 用自动微分直接对 PDE 残差求导；伴随方法解最优控制可视为「反向传播连续版」。
- **注意事项**：凸性保证在深度学习里几乎全部失效（$\\nabla f=0$ 在高维多为鞍点，靠噪声与动量逃离）；数值梯度仅适合小规模校验，$O(d)$ 次前向不可用于训练；ReLU 等分段函数在折点处取次梯度即可，不必恐慌；学习率与批量大小联动（linear scaling）背后也是梯度统计量的方差论证。`,
      markdownEn: `- **Backpropagation and autodiff**: frameworks accumulate $\\bar{z}_j=\\sum_k\\bar{z}_k\\frac{\\partial z_k}{\\partial z_j}$ backward through the graph — batched, reused vector-Jacobian products. Only by internalizing local linearity do you grasp that "a gradient is a property of this exact point and stops counting once you leave it", which is the root of step-size limits.
- **Learning-rate scheduling**: the ceiling $\\eta<2/L$ says curvature prices the step; warmup accommodates unreliable large gradients early on, and decay schedules echo "closer to the basin, the second-order model is truer, and the safe step is smaller".
- **Activation design**: the sigmoid derivative $\\sigma'(z)=\\sigma(1-\\sigma)\\le 0.25$ explains deep gradient decay; ReLU is nondifferentiable at 0 and zero on the negative side (dead ReLU), spawning LeakyReLU/GELU — reading derivative plots to choose activations is standard craft.
- **Second-order methods and modern optimizers**: L-BFGS for small smooth problems; K-FAC, Adam's second-moment estimate, and Hessian-eigenvalue monitoring (a training-stability probe) are all curvature you can actually afford.
- **Physics and scientific ML**: energy minimization, variational inference (differentiating the ELBO), and PINNs differentiating PDE residuals by autodiff; the adjoint method for optimal control is backprop in continuous clothing.
- **Caveats**: convexity guarantees almost always fail in deep learning (high-dimensional $\\nabla f=0$ points are mostly saddles, escaped with noise and momentum); numerical gradients suit small-scale checks only — $O(d)$ forward passes are useless for training; piecewise functions like ReLU just take a subgradient at the kink, no drama; and the learning-rate/linear-scaling rule with batch size likewise rests on variance arguments for gradient statistics.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "cd-q1",
          question: "梯度 ∇f(x₀) 指向的方向是？",
          options: [
            "函数值下降最快的方向",
            "离最近极小点的方向",
            "增长最快的方向，最速下降要取其反方向",
            "沿等高线的切线方向",
          ],
          correctIndex: 2,
          explanation:
            "方向导数 = ⟨∇f, u⟩ = ‖∇f‖cosθ，u 与梯度同向时最大，故梯度是最速上升方向，负梯度才是下降最快。梯度也不指向极小点（病态曲率下几乎从不），且必然垂直于等高线而非沿切线。",
        },
        {
          id: "cd-q2",
          question: "f(x, y) = x² + 3y²，在点 (1, 1) 处沿单位向量 u = (0.6, 0.8) 的方向导数是？",
          options: [
            "5.2",
            "6.0",
            "2.4",
            "8.0",
          ],
          correctIndex: 1,
          explanation:
            "∇f = (2x, 6y)，在 (1, 1) 处为 (2, 6)。方向导数是梯度在 u 上的投影：⟨(2, 6), (0.6, 0.8)⟩ = 2 × 0.6 + 6 × 0.8 = 1.2 + 4.8 = 6.0。注意是逐项相乘再相加，而不是先加坐标再乘模长。",
        },
        {
          id: "cd-q3",
          question: "用梯度下降最小化光滑凸函数时，学习率超过 2/L（L 为梯度的 Lipschitz 常数）会发生什么？",
          options: [
            "收敛更快，因为步子更大",
            "完全不影响收敛，只影响速度",
            "步长越过极小点两侧来回放大，可能发散",
            "自动退化为牛顿法",
          ],
          correctIndex: 2,
          explanation:
            "L 度量曲率上界，二次上界模型在 η < 2/L 时保证每步下降；超过后更新在抛物面上跳过盆底，振荡幅度按 |1 − ηL| > 1 放大直至发散。这正是「学习率上限由曲率决定」的精确版本。",
        },
      ],
      quizEn: [
        {
          id: "cd-q1",
          question: "The gradient ∇f(x₀) points in the direction of:",
          options: [
            "Fastest decrease of the function value",
            "The direction toward the nearest minimum",
            "Fastest increase; steepest descent takes its opposite",
            "The tangent direction along the level set",
          ],
          correctIndex: 2,
          explanation:
            "The directional derivative equals ⟨∇f, u⟩ = ‖∇f‖cosθ, maximized when u aligns with the gradient — so the gradient is the steepest-ascent direction and its negation descends fastest. The gradient does not point at the minimum (almost never under ill-conditioned curvature), and it is perpendicular to level sets, not tangent.",
        },
        {
          id: "cd-q2",
          question: "For f(x, y) = x² + 3y², what is the directional derivative at (1, 1) along the unit vector u = (0.6, 0.8)?",
          options: [
            "5.2",
            "6.0",
            "2.4",
            "8.0",
          ],
          correctIndex: 1,
          explanation:
            "∇f = (2x, 6y), which at (1, 1) is (2, 6). The directional derivative is the projection ⟨∇f, u⟩ = 2 × 0.6 + 6 × 0.8 = 1.2 + 4.8 = 6.0 — take dot products, not gradient norms, and never add coordinates before multiplying.",
        },
        {
          id: "cd-q3",
          question: "When minimizing a smooth convex function by gradient descent, what happens if the learning rate exceeds 2/L (L the Lipschitz constant of the gradient)?",
          options: [
            "Convergence speeds up because steps are larger",
            "Nothing but speed changes; convergence is unaffected",
            "Steps overshoot the minimum and oscillations amplify, possibly diverging",
            "The method automatically becomes Newton's method",
          ],
          correctIndex: 2,
          explanation:
            "L bounds the curvature, and the quadratic upper model guarantees decrease while η < 2/L; past it, updates leap across the basin floor on the paraboloid and the oscillation amplifies by |1 − ηL| > 1 toward divergence. This is the exact form of “curvature prices the learning rate”.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "导数 = 局部线性化的斜率：$f(x+\\Delta x)\\approx f(x)+f'(x)\\Delta x$，误差高阶于步长；「可微」就是「放大后是直线」。",
        "偏导组装成梯度 $\\nabla f$；方向导数 $\\langle\\nabla f,u\\rangle$ 由柯西-施瓦茨定界，故梯度最速上升、负梯度最速下降、梯度垂直等高面。",
        "二阶泰勒 $+\\frac12 h^THh$ 提供曲率：驻点处 Hessian 正定 → 局部极小，特征值符号混杂 → 鞍点；牛顿步 $-H^{-1}\\nabla f$ 是二阶模型的精确最优。",
        "光滑凸 + $0<\\eta<\\frac{2}{L}$ 保证充分下降与 $O(1/k)$ 收敛；学习率上限 = 曲率的倒数，超了就在盆底两侧越弹越远。",
        "中心差分 $\\frac{f(x+\\epsilon e_i)-f(x-\\epsilon e_i)}{2\\epsilon}$ 以 $O(\\epsilon^2)$ 误差给出数值梯度，是校验解析/自动梯度的金标准——反向传播的正确性就这样被微积分本身监督。",
      ],
      itemsEn: [
        "The derivative is the slope of local linearization: $f(x+\\Delta x)\\approx f(x)+f'(x)\\Delta x$ with higher-order error; “differentiable” means “straight when magnified”.",
        "Partials assemble into $\\nabla f$; the directional derivative $\\langle\\nabla f,u\\rangle$ is bounded by Cauchy–Schwarz, so the gradient ascends fastest, its negation descends fastest, and it stands perpendicular to level sets.",
        "The second-order Taylor term $+\\frac12 h^THh$ supplies curvature: at a stationary point, positive-definite Hessian means local minimum, mixed-sign eigenvalues mean saddle; the Newton step $-H^{-1}\\nabla f$ is the exact optimum of the second-order model.",
        "Smooth convex + $0<\\eta<\\frac{2}{L}$ guarantees sufficient decrease and $O(1/k)$ convergence; the learning-rate ceiling is the reciprocal of curvature — exceed it and iterates bounce ever wider across the basin.",
        "The central difference $\\frac{f(x+\\epsilon e_i)-f(x-\\epsilon e_i)}{2\\epsilon}$ yields numerical gradients with $O(\\epsilon^2)$ error, the gold standard for auditing analytic and autodiff gradients — backprop stays honest under calculus's own supervision.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "导数是单变量局部线性化，梯度是它的多维版本，而链式法则让局部线性化在复合函数间接力——这正是下一课「链式法则与优化」的全部内容，也是反向传播的数学本体。梯度概念直接落地于线性回归与逻辑回归的正规方程和梯度下降训练；概率课的交叉熵需要对其求导才知道它就是负对数似然的斜率；统计课的大数定律与本课的凸性共同支撑「训练收敛到哪里、收敛得多快」的完整叙事。",
      markdownEn:
        "The derivative is single-variable local linearization; the gradient is its multivariable form; and the chain rule passes local linearizations along composite functions — which is the entire content of the next course, Chain Rule & Optimization, and the mathematical substance of backpropagation. Gradients land directly in linear and logistic regression, through normal equations and gradient-descent training; the cross-entropy from the probability course only reveals itself as negative log-likelihood once you differentiate it; and the statistics course's laws of large numbers join this course's convexity to complete the story of where training converges and how fast.",
      relatedNodes: [
        "math-chain-rule",
        "math-optimization",
        "ml-linear-regression",
        "dl-gradient-descent",
        "dl-backprop",
      ],
      relatedCourses: ["chain-rule-optimization", "linear-regression", "linear-algebra"],
    },
  ],
};
