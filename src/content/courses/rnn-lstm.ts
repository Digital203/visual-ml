import type { Course } from "@/lib/types";

export const rnnLstmCourse: Course = {
  slug: "rnn-lstm",
  moduleId: "dl-architectures",
  order: 401,
  title: "RNN and LSTM",
  titleZh: "循环神经网络与长短期记忆",
  tagline: "给网络加上记忆，让序列成为一等公民",
  taglineEn: "Give the network memory and make sequences first-class citizens",
  description:
    "理解 RNN 如何用参数共享在时间步间传递隐藏状态、BPTT 沿时间展开求梯度，以及梯度为什么会沿时间消失或爆炸；掌握 LSTM 遗忘门、输入门、输出门与细胞状态「传送带」的设计，理解加性更新为何天然抗消失，并预告 GRU、双向与多层结构、seq2seq 以及它与 Transformer 的取舍。",
  descriptionEn:
    "Understand how the RNN passes a hidden state across time steps via shared parameters and trains through backpropagation through time (BPTT); see why gradients vanish or explode along time; master LSTM's forget, input, and output gates and its cell-state conveyor belt, and why the additive update is inherently resistant to vanishing — with a preview of GRU, bidirectional and stacked variants, seq2seq, and the trade-offs against Transformers.",
  difficulty: "intermediate",
  estimatedMinutes: 45,
  nodeIds: ["arch-rnn", "arch-lstm"],
  prerequisites: ["backpropagation"],
  widgets: ["nn-playground"],
  accent: "#e0662a",
  glyph: "↻",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能写出 vanilla RNN 的时间展开式 $h_t=\\tanh(W_h h_{t-1}+W_x x_t+b)$，并解释参数共享为什么让模型能处理任意长度的序列。",
        "理解 BPTT 中梯度含连乘项 $\\frac{\\partial h_t}{\\partial h_k}=\\prod_i \\frac{\\partial h_i}{\\partial h_{i-1}}$，能从 $W_h$ 的特征值角度判断梯度消失还是爆炸。",
        "能默写 LSTM 全套门方程，并解释细胞状态的加性路径为什么天然抗梯度消失。",
        "了解梯度裁剪、双向与多层 RNN 的作用，以及 RNN 与 Transformer 在线性时间和并行训练之间的取舍。",
      ],
      itemsEn: [
        "Write the unrolled RNN recurrence $h_t=\\tanh(W_h h_{t-1}+W_x x_t+b)$ and explain why weight sharing lets the model handle sequences of arbitrary length.",
        "Understand that BPTT gradients contain the product term $\\frac{\\partial h_t}{\\partial h_k}=\\prod_i \\frac{\\partial h_i}{\\partial h_{i-1}}$, and judge from the eigenvalues of $W_h$ whether gradients will vanish or explode.",
        "Write out the full LSTM gate equations and explain why the additive path through the cell state is inherently resistant to vanishing gradients.",
        "Know the roles of gradient clipping, bidirectional and stacked RNNs, and the linear-time versus parallel-training trade-off between RNNs and Transformers.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要循环网络？",
      markdown: `前面学的 MLP 与 CNN 都有一个隐含假设：输入是固定长度的向量或网格，且样本之间相互独立。但语言、语音、股价、心电图、用户行为流都是**变长的有序序列**——第 $t$ 个词的含义取决于前文，预测下一支股票要用到历史走势。把「昨天」和「今天」拼成定长向量再喂给 MLP，参数会随窗口长度暴涨，还丢掉了「同一特征在不同时刻应被同样对待」这一结构先验。

我们真正想要的是一个**带内部状态**的模型：每读入一个元素就更新一次记忆，用同一套参数扫描整条序列。这正是循环神经网络（RNN）：把当前输入与上一步的隐藏状态一起映射成新的隐藏状态，记忆在时间上循环流动。

但「同一套状态转移反复应用」也带来致命问题：信号沿时间传递 $t$ 步，相当于同一变换连乘 $t$ 次，指数衰减或爆炸如影随形。LSTM 用门控与细胞状态正面回应了这一问题，在 Transformer 出现之前统治了序列建模二十余年，至今仍在流式推理、低算力与在线学习场景中活跃。`,
      markdownEn: `The MLPs and CNNs so far share a hidden assumption: inputs are fixed-length vectors or grids whose samples are mutually independent. Yet language, speech, stock prices, ECG traces, and user behavior streams are all **variable-length ordered sequences** — the meaning of the $t$-th word depends on its context, and predicting tomorrow's price needs yesterday's history. Concatenating "yesterday" and "today" into a fixed vector for an MLP makes parameters explode with window length and discards the prior that the same feature should be treated identically at every moment.

What we really want is a model with an **internal state**: read one element, update the memory once, sweep the whole sequence with a single set of parameters. That is exactly the recurrent neural network (RNN): it maps the current input together with the previous hidden state into the new hidden state, letting memory flow in a loop through time.

But "apply the same state transition over and over" also brings a fatal problem: propagating a signal $t$ steps means composing the same transform $t$ times, so exponential decay or explosion lurks around every corner. LSTM confronted this head-on with gates and a cell state, dominated sequence modeling for two decades before the Transformer, and remains active today in streaming inference, low-compute, and online-learning settings.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把 RNN 读成一台**边读边记笔记的读者**：隐藏状态 $h_t$ 是他读到第 $t$ 个字时脑中的「当前理解」，每读一个字就基于旧理解和新字改写一次笔记。把时间展开看，RNN 其实就是一个「每层权重都相同、越来越深」的 MLP——这正是理解它的钥匙，也是它病灶的来源：普通 MLP 叠上几十层就难以训练，RNN 展开 50 步等于叠了 50 层。

**梯度消失的直觉**：反向传播要让第 50 步的误差去修改第 1 步用过的权重，信号必须沿展开图原路退回，每退一步就被 $W_h^\\top$ 乘一次、再被 $\\tanh'$ 的点乘缩放一次。若这些缩放平均小于 1，误差回到源头时被指数压缩，模型表现为「记不住开头」；若平均大于 1，梯度爆炸成 NaN，训练直接崩掉。

**LSTM 的解法**：在隐藏状态之外再拉一条**细胞状态传送带** $c_t$，信息一旦写上去，默认「原样向右运输」，只有遗忘门踩下刹车才会被冲刷——更新是加性的、不是连乘的，所以梯度可以沿传送带长途跋涉而不衰减。三个门则是传送带上的闸口：遗忘门决定旧记忆保留多少，输入门决定新信息写入多少，输出门决定这一刻读出多少。类比地铁环线：各站（时间步）上下客（门），但列车本身（$c_t$）始终在跑，不会因为某站客流小而停运。`,
      markdownEn: `Read the RNN as **a reader taking notes while reading**: the hidden state $h_t$ is the "current understanding" in the reader's head at word $t$, rewritten from the old understanding plus the new character at every step. Unrolled in time, the RNN is really an MLP that grows ever deeper with identical weights at every layer — the key to understanding it, and the source of its pathology: a plain MLP is already hard to train at dozens of layers, and unrolling 50 steps is exactly that.

**Vanishing gradients, intuitively**: for the error at step 50 to modify the weights used at step 1, the signal must travel back through the unrolled graph, multiplied by $W_h^\\top$ and rescaled elementwise by $\\tanh'$ at every step. If those rescalings average below 1, the error is exponentially squashed by the time it gets home, and the model "forgets the beginning"; if they average above 1, gradients explode into NaN and training collapses outright.

**LSTM's answer**: besides the hidden state, lay down a **cell-state conveyor belt** $c_t$. Once information is loaded on, the default is "ride rightward unchanged"; only the forget gate steps on the brake — the update is additive, not a product of Jacobians, so gradients can trek long distances along the belt without decaying. The three gates are turnstiles along the belt: forget decides how much old memory survives, input decides how much new information gets on, output decides how much is read out now. Think of a subway loop line: passengers board and alight at each station (the gates), but the train itself ($c_t$) keeps running and never gets withdrawn just because one station is quiet.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**参数共享（Weight Sharing）**：所有时间步使用同一组 $(W_h, W_x, b)$，参数与序列长度无关，一步学到的规律可迁移到任意位置。",
        "**时间展开与 BPTT（Unrolling / BPTT）**：把循环按时间展开成深网络再反向传播，梯度是所有时间步贡献的累加。",
        "**梯度消失 / 爆炸（Vanishing / Exploding Gradients）**：连乘项 $\\prod_i \\mathrm{diag}(\\tanh'_i) W_h$ 的谱半径决定梯度沿时间是指数衰减还是指数增长。",
        "**细胞状态（Cell State）**：LSTM 的加性「传送带」$c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde{c}_t$，长程信息沿它近乎无损地传输。",
        "**三门（Forget / Input / Output Gates）**：$f_t,i_t,o_t\\in(0,1)$ 的 sigmoid 闸口，分别控制遗忘、写入与读出。",
        "**梯度裁剪（Gradient Clipping）**：当 $\\|g\\|>\\theta$ 时令 $g\\leftarrow\\theta\\, g/\\|g\\|$，只缩幅度不改方向，专治爆炸。",
        "**双向与多层（BiRNN / Stacked RNN）**：双向拼接前后文（仅限非因果任务），多层让高层看更长尺度的模式。",
        "**seq2seq 与 Transformer 对比**：RNN 编码—解码加注意力是机器翻译经典范式；RNN 每步 $O(1)$ 但无法并行，Transformer 可并行但注意力 $O(T^2)$。",
      ],
      itemsEn: [
        "**Weight sharing**: all time steps use the same $(W_h, W_x, b)$, so parameters are independent of sequence length and a pattern learned at one position applies at every position.",
        "**Unrolling / BPTT**: unroll the loop in time into a deep network and backpropagate; the gradient accumulates contributions from every time step.",
        "**Vanishing / exploding gradients**: the spectral radius of the product term $\\prod_i \\mathrm{diag}(\\tanh'_i) W_h$ decides whether gradients decay or grow exponentially along time.",
        "**Cell state**: LSTM's additive conveyor belt $c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde{c}_t$, along which long-range information travels nearly losslessly.",
        "**Three gates (forget / input / output)**: sigmoid turnstiles $f_t,i_t,o_t\\in(0,1)$ controlling forgetting, writing, and reading.",
        "**Gradient clipping**: when $\\|g\\|>\\theta$, set $g\\leftarrow\\theta\\, g/\\|g\\|$ — shrink the norm, keep the direction; the standard cure for explosions.",
        "**Bidirectional / stacked RNNs**: BiRNN concatenates left and right context (non-causal tasks only); stacking lets higher layers see longer-timescale patterns.",
        "**seq2seq and the Transformer comparison**: the RNN encoder–decoder with attention was the classic machine-translation recipe; RNNs cost $O(1)$ per step but cannot parallelize, while Transformers parallelize but pay $O(T^2)$ attention.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. RNN 的时间展开

设 $x_t\\in\\mathbb{R}^{d_x}$、$h_t\\in\\mathbb{R}^{d_h}$，vanilla RNN 与输出为

$$h_t=\\tanh(W_h h_{t-1}+W_x x_t+b),\\qquad \\hat y_t=\\mathrm{softmax}(W_{hy}h_t+b_y)$$

整条序列的损失 $L=\\sum_t L_t$。参数量 $W_h\\in\\mathbb{R}^{d_h\\times d_h},\\;W_x\\in\\mathbb{R}^{d_h\\times d_x}$ 与长度 $T$ 无关，这就是「用同一套参数处理任意长序列」的数学形态。

### 2. BPTT 与梯度连乘

对 $k<t$ 求导，由链式法则得到连乘：

$$\\frac{\\partial h_t}{\\partial h_k}=\\prod_{i=k+1}^{t}\\frac{\\partial h_i}{\\partial h_{i-1}}=\\prod_{i=k+1}^{t}\\mathrm{diag}\\big(1-\\tanh^2(z_i)\\big)\\,W_h$$

取范数并用次可乘性放缩：

$$\\Big\\|\\frac{\\partial h_t}{\\partial h_k}\\Big\\|\\le \\big(\\gamma_{\\tanh}\\,\\|W_h\\|\\big)^{t-k},\\qquad \\gamma_{\\tanh}\\le 1$$

若 $W_h$ 的谱半径 $\\rho(W_h)<1$，梯度以 $\\rho^{t-k}$ 指数衰减（消失）；若最大奇异值远大于 1 则指数增长（爆炸）。直觉判据：展开图就是「权重共享的深网络」，深层网络的消失问题在这里以时间维度重演。

### 3. LSTM 全套方程

$$f_t=\\sigma(W_f[h_{t-1},x_t]+b_f),\\qquad i_t=\\sigma(W_i[h_{t-1},x_t]+b_i)$$
$$\\tilde c_t=\\tanh(W_c[h_{t-1},x_t]+b_c),\\qquad c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde c_t$$
$$o_t=\\sigma(W_o[h_{t-1},x_t]+b_o),\\qquad h_t=o_t\\odot\\tanh(c_t)$$

**加性路径为什么抗消失**：把门视为训练初期近似常数，则

$$\\frac{\\partial c_t}{\\partial c_k}\\approx\\prod_{i=k+1}^{t}\\mathrm{diag}(f_i)$$

只要遗忘门偏置初始化得较大、使 $f_i\\approx 1$，连乘就接近单位阵——梯度沿 $c$ 平移不衰减。对比 RNN 中每一步都要「过 $W_h$ 又被 $\\tanh'$ 压扁」，LSTM 把长程传输与局部变换解耦：传送带负责运，门负责装卸，$\\tanh(c_t)$ 与 $o_t$ 只影响当步读出。

### 4. 梯度裁剪

爆炸时对整个时间步聚合后的梯度范数做投影：

$$g\\leftarrow g\\cdot\\min\\Big(1,\\frac{\\theta}{\\|g\\|}\\Big)$$

方向不变、只截长度，等价于对「沿时间步移动的更新步长」设上限，是 RNN 训练的标配（也用于 Transformer）。`,
      markdownEn: `### 1. Unrolling the RNN

With inputs $x_t\\in\\mathbb{R}^{d_x}$ and hidden states $h_t\\in\\mathbb{R}^{d_h}$, the vanilla RNN and its output are

$$h_t=\\tanh(W_h h_{t-1}+W_x x_t+b),\\qquad \\hat y_t=\\mathrm{softmax}(W_{hy}h_t+b_y)$$

over a sequence loss $L=\\sum_t L_t$. The parameter sizes $W_h\\in\\mathbb{R}^{d_h\\times d_h},\\;W_x\\in\\mathbb{R}^{d_h\\times d_x}$ do not depend on the length $T$ — this is the mathematical form of "one set of parameters for sequences of any length".

### 2. BPTT and the gradient product

Differentiating with respect to $h_k$ for $k<t$ and applying the chain rule yields a product:

$$\\frac{\\partial h_t}{\\partial h_k}=\\prod_{i=k+1}^{t}\\frac{\\partial h_i}{\\partial h_{i-1}}=\\prod_{i=k+1}^{t}\\mathrm{diag}\\big(1-\\tanh^2(z_i)\\big)\\,W_h$$

Taking norms and submultiplicativity:

$$\\Big\\|\\frac{\\partial h_t}{\\partial h_k}\\Big\\|\\le \\big(\\gamma_{\\tanh}\\,\\|W_h\\|\\big)^{t-k},\\qquad \\gamma_{\\tanh}\\le 1$$

If the spectral radius of $W_h$ satisfies $\\rho(W_h)<1$, gradients decay like $\\rho^{t-k}$ (vanishing); if the largest singular value is far above 1, they grow exponentially (explosion). Intuition: the unrolled graph *is* a deep network with shared weights, and the deep-network vanishing problem simply replays itself along the time axis.

### 3. The full LSTM equations

$$f_t=\\sigma(W_f[h_{t-1},x_t]+b_f),\\qquad i_t=\\sigma(W_i[h_{t-1},x_t]+b_i)$$
$$\\tilde c_t=\\tanh(W_c[h_{t-1},x_t]+b_c),\\qquad c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde c_t$$
$$o_t=\\sigma(W_o[h_{t-1},x_t]+b_o),\\qquad h_t=o_t\\odot\\tanh(c_t)$$

**Why the additive path resists vanishing**: treating the gates as roughly constant early in training,

$$\\frac{\\partial c_t}{\\partial c_k}\\approx\\prod_{i=k+1}^{t}\\mathrm{diag}(f_i)$$

so as long as the forget-gate bias is initialized large enough that $f_i\\approx 1$, the product stays close to the identity and gradients translate along $c$ without decay. Whereas every RNN step must "pass through $W_h$ and get squeezed by $\\tanh'$", LSTM decouples long-range transport from local transformation: the belt carries, the gates load and unload, and $\\tanh(c_t)$ with $o_t$ only shape the read-out at the current step.

### 4. Gradient clipping

Against explosions, project the time-aggregated gradient norm:

$$g\\leftarrow g\\cdot\\min\\Big(1,\\frac{\\theta}{\\|g\\|}\\Big)$$

The direction is preserved and only the length is capped — equivalently, a speed limit on updates that travel across time steps. It is standard equipment for RNN training (and for Transformers too).`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `想象一张横向铺开的时间轴：上方一行是输入 $x_1,\\dots,x_T$，中间一行是隐藏状态 $h_1\\to h_2\\to\\cdots$，蓝色实线箭头表示前向信息沿 $W_h$ 一步步向右传递。

- 选中某个早期时刻 $h_k$，高亮它到最终损失的反向通路：橙色箭头沿展开图向左回溯，每穿过一步就被标注一次「缩放系数 $\\approx\\rho(W_h)$」；当系数小于 1，颜色随步数加深变淡，直观展示消失；调大 $\\rho(W_h)$ 则相反，示意爆炸；
- 切换到 LSTM 模式：中间多出一条贯穿左右的绿色细胞状态传送带，$c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde c_t$ 被画成「保留 + 写入」两个闸门，把遗忘门拖到接近 1，观察反向通路在传送带上几乎不再衰减；
- 拖动画布上的 $\\rho(W_h)$ 与遗忘门取值两个滑块，可以看到「能学会多长的依赖」随谱半径与 $f$ 的位置显著变化：谱半径接近 1 且遗忘门接近 1 时，反向通路的颜色几乎贯穿全程，模型能注意到的时间跨度也最长。

这幅图的核心是把「长程依赖能不能学到」从一个玄学口号，变成两个可以直接拧动的物理旋钮——$W_h$ 的谱与门的开度。`,
      markdownEn: `Picture a timeline spread horizontally: the top row is the inputs $x_1,\\dots,x_T$, the middle row the hidden states $h_1\\to h_2\\to\\cdots$, with blue solid arrows carrying information rightward through $W_h$ one step at a time.

- Select an early state $h_k$ and its backward path to the final loss lights up: orange arrows trace left through the unrolled graph, annotated at each hop with "scale factor $\\approx\\rho(W_h)$"; below 1 the color fades step by step to show vanishing, while pushing $\\rho(W_h)$ above 1 reverses the effect to illustrate explosion;
- Switch to LSTM mode: a green cell-state conveyor belt appears, running the full width, and $c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde c_t$ is drawn as "retain + write" turnstiles; drag the forget gate toward 1 and watch the backward path barely decay along the belt;
- Play with the two sliders for $\\rho(W_h)$ and the forget-gate value to see how "the longest dependency you can learn" shifts dramatically with the spectral radius and with where $f$ sits.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "nn-playground",
      markdown:
        "注意：神经网络实验场是全连接（前馈）基线，这里请把它当作「把 RNN 按时间展开后的等价物」来玩——一个循环单元展开 $T$ 步，就等于一个权重全部共享、深 $T$ 层的 MLP。把隐藏层数调多模拟更长的序列：观察损失曲线从快变慢、直至几乎不动，这正是梯度沿「时间（层数）」消失的训练侧表现；再换激活函数、调初始化幅度，对照损失与决策边界的变化，体会为什么 vanilla RNN 学不长、而 LSTM 要用门控与加性状态来破局。建议至少做三组对照：深层 + sigmoid（消失最重，曲线近乎水平）、深层 + tanh、浅层任意激活，把三组损失曲线的初期斜率记下来；你还会注意到深层训练初期损失几乎纹丝不动、随后才缓慢下行，这正是「梯度先要爬出指数衰减的深谷」的信号，你会亲手「摸到」$\\rho^{T}$ 的指数。",
      markdownEn:
        "Note: the Neural Network Playground is a fully connected (feedforward) baseline — use it here as the unrolled equivalent of an RNN. Unrolling one recurrent cell for $T$ steps gives a $T$-layer MLP whose weights are all shared. Add hidden layers to simulate longer sequences: the loss curve goes from fast to slow to nearly frozen — the training-side signature of gradients vanishing along time (depth). Then swap activation functions and adjust initialization scale while watching the loss and decision boundary, to feel why vanilla RNNs cannot learn long dependencies and why LSTM answers with gating and an additive state. Run at least three contrasts: deep + sigmoid (worst vanishing, a nearly horizontal curve), deep + tanh, and shallow with any activation; write down the initial slopes of the three loss curves. You will also notice deep nets stall at the start of training before slowly descending — the signal that gradients must first crawl out of an exponentially deep valley. You will have literally felt $\\rho^{T}$ in your hands.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

rng = np.random.default_rng(0)
T, dh = 40, 32
rho = 0.9  # W_h 的近似谱半径：小于 1 时梯度沿时间指数衰减

def make_W(shape, target_rho):
    A = rng.normal(0, 1.0, shape)
    return A * target_rho / np.max(np.abs(np.linalg.eigvalsh(
        (A + A.T) / 2))) if A.shape[0] == A.shape[1] else A

# 字符级玩具任务：每步都预测下一个字符
vocab = np.array(list("abcdefg"))
ix = {c: i for i, c in enumerate(vocab)}
seq = np.array([ix[c] for c in "abcdefgabcdefg"])
y = seq[1:]                      # 目标：下一字符
X = np.eye(len(vocab))[seq[:-1]] # 输入：one-hot 当前字符

Wh, Wx = make_W((dh, dh), rho), rng.normal(0, .3, (dh, len(vocab)))
Why = rng.normal(0, .3, (len(vocab), dh))
b, by = np.zeros(dh), np.zeros(len(vocab))

def forward(X):
    hs, h = [], np.zeros(dh)
    for t in range(len(X)):
        h = np.tanh(Wh @ h + Wx @ X[t] + b)   # 共享权重逐步更新状态
        hs.append(h)
    return hs

def grad_analysis(X, y):
    hs = forward(X)
    logits = [Why @ h + by for h in hs]
    probs = [np.exp(z - z.max()) for z in logits]
    probs = [p / p.sum() for p in probs]
    # 交叉熵对 logits 的梯度：p - onehot(下一字符)
    do = [p.copy() for p in probs]
    for k in range(len(y)):
        do[k][y[k]] -= 1.0
    dWhy = sum(np.outer(do[k], hs[k]) for k in range(len(y)))
    dby = np.sum(np.stack(do), axis=0)
    dWh = np.zeros_like(Wh); dWx = np.zeros_like(Wx); db = np.zeros_like(b)
    norms = []
    for k in reversed(range(len(y))):          # 从最后一步的输出误差开始
        dh = Why.T @ do[k]                     # 当步输出回传的初始梯度
        for t in range(k, -1, -1):             # 沿时间反传 t -> t-1
            dh *= 1.0 - hs[t] ** 2             # 穿过 tanh
            dWx += np.outer(dh, X[t])
            db += dh
            dWh += np.outer(dh, hs[t - 1] if t > 0 else np.zeros(dh))
            dh = Wh.T @ dh                     # 穿过共享的循环权重
            if t == 0:
                break
            norms.append((k - t + 1, np.linalg.norm(dh)))
    return norms, np.linalg.norm(dWh)

norms, _ = grad_analysis(X, y)
for lag, n in norms[::8]:
    print(f"time lag {lag:2d}:  ||dL/dh_back|| = {n:.3e}")

lr = 0.05
for step in range(300):                        # 完整 BPTT 训练循环
    hs = forward(X)
    probs = [np.exp(v - v.max()) for v in [Why @ h + by for h in hs]]
    probs = [p / p.sum() for p in probs]
    dWhy = sum(np.outer(p - np.eye(len(vocab))[y[k]], hs[k])
               for k, p in enumerate(probs))
    dby = sum(p - np.eye(len(vocab))[y[k]] for k, p in enumerate(probs))
    dWh = np.zeros_like(Wh); dWx = np.zeros_like(Wx); db = np.zeros_like(b)
    dh_next = np.zeros(dh)
    for t in reversed(range(len(X))):
        do = probs[t] - np.eye(len(vocab))[y[t]]
        dh = Why.T @ do + dh_next
        dh *= 1.0 - hs[t] ** 2
        dWx += np.outer(dh, X[t]); db += dh
        dWh += np.outer(dh, hs[t - 1] if t > 0 else np.zeros(dh))
        dh_next = Wh.T @ dh
    for W, g in ((Why, dWhy), (Wh, dWh), (Wx, dWx)):
        W -= lr * g                            # 朴素 SGD（可加梯度裁剪）
    by -= lr * dby
    loss = -np.mean([np.log(p[y[k]] + 1e-9) for k, p in enumerate(probs)])
    if step % 60 == 0:
        print(f"step {step:3d}  loss {loss:.3f}")
\`\`\`

> 实际项目请直接使用 \`torch.nn.RNN / LSTM / GRU\`（双向用 \`bidirectional=True\`，堆叠用 \`num_layers\`），并配合 \`torch.nn.utils.clip_grad_norm_\` 做梯度裁剪；字符级模型在真实语料上请换 embedding 与小批量训练，这里为突出「梯度范数随时间跨度指数衰减」而写得最直白。`,
      markdownEn: `\`\`\`python
import numpy as np

rng = np.random.default_rng(0)
T, dh = 40, 32
rho = 0.9  # approximate spectral radius of W_h: below 1, gradients decay exponentially along time

def make_W(shape, target_rho):
    A = rng.normal(0, 1.0, shape)
    return A * target_rho / np.max(np.abs(np.linalg.eigvalsh(
        (A + A.T) / 2))) if A.shape[0] == A.shape[1] else A

# Character-level toy task: predict the next character at every step
vocab = np.array(list("abcdefg"))
ix = {c: i for i, c in enumerate(vocab)}
seq = np.array([ix[c] for c in "abcdefgabcdefg"])
y = seq[1:]                      # target: the next character
X = np.eye(len(vocab))[seq[:-1]] # input: one-hot of the current character

Wh, Wx = make_W((dh, dh), rho), rng.normal(0, .3, (dh, len(vocab)))
Why = rng.normal(0, .3, (len(vocab), dh))
b, by = np.zeros(dh), np.zeros(len(vocab))

def forward(X):
    hs, h = [], np.zeros(dh)
    for t in range(len(X)):
        h = np.tanh(Wh @ h + Wx @ X[t] + b)   # shared weights update state each step
        hs.append(h)
    return hs

def grad_analysis(X, y):
    hs = forward(X)
    logits = [Why @ h + by for h in hs]
    probs = [np.exp(z - z.max()) for z in logits]
    probs = [p / p.sum() for p in probs]
    # Cross-entropy gradient w.r.t. logits: p - onehot(next character)
    do = [p.copy() for p in probs]
    for k in range(len(y)):
        do[k][y[k]] -= 1.0
    dWhy = sum(np.outer(do[k], hs[k]) for k in range(len(y)))
    dby = np.sum(np.stack(do), axis=0)
    dWh = np.zeros_like(Wh); dWx = np.zeros_like(Wx); db = np.zeros_like(b)
    norms = []
    for k in reversed(range(len(y))):          # start from this step's output error
        dh = Why.T @ do[k]                     # initial gradient from the current output
        for t in range(k, -1, -1):             # backprop through time: t -> t-1
            dh *= 1.0 - hs[t] ** 2             # pass through tanh
            dWx += np.outer(dh, X[t])
            db += dh
            dWh += np.outer(dh, hs[t - 1] if t > 0 else np.zeros(dh))
            dh = Wh.T @ dh                     # pass through the shared recurrent weight
            if t == 0:
                break
            norms.append((k - t + 1, np.linalg.norm(dh)))
    return norms, np.linalg.norm(dWh)

norms, _ = grad_analysis(X, y)
for lag, n in norms[::8]:
    print(f"time lag {lag:2d}:  ||dL/dh_back|| = {n:.3e}")

lr = 0.05
for step in range(300):                        # full BPTT training loop
    hs = forward(X)
    probs = [np.exp(v - v.max()) for v in [Why @ h + by for h in hs]]
    probs = [p / p.sum() for p in probs]
    dWhy = sum(np.outer(p - np.eye(len(vocab))[y[k]], hs[k])
               for k, p in enumerate(probs))
    dby = sum(p - np.eye(len(vocab))[y[k]] for k, p in enumerate(probs))
    dWh = np.zeros_like(Wh); dWx = np.zeros_like(Wx); db = np.zeros_like(b)
    dh_next = np.zeros(dh)
    for t in reversed(range(len(X))):
        do = probs[t] - np.eye(len(vocab))[y[t]]
        dh = Why.T @ do + dh_next
        dh *= 1.0 - hs[t] ** 2
        dWx += np.outer(dh, X[t]); db += dh
        dWh += np.outer(dh, hs[t - 1] if t > 0 else np.zeros(dh))
        dh_next = Wh.T @ dh
    for W, g in ((Why, dWhy), (Wh, dWh), (Wx, dWx)):
        W -= lr * g                            # plain SGD (add clipping if needed)
    by -= lr * dby
    loss = -np.mean([np.log(p[y[k]] + 1e-9) for k, p in enumerate(probs)])
    if step % 60 == 0:
        print(f"step {step:3d}  loss {loss:.3f}")
\`\`\`

> In real projects use \`torch.nn.RNN / LSTM / GRU\` directly (with \`bidirectional=True\` for bidirectionality and \`num_layers\` for stacking), paired with \`torch.nn.utils.clip_grad_norm_\` for clipping; swap in embeddings and mini-batches for character models on real corpora — the code above stays deliberately literal to spotlight "gradient norms decaying exponentially with time lag".`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **经典 NLP 与机器翻译**：LSTM 语言模型（如经典的字符级生成）与 seq2seq + 注意力曾是机器翻译、文本摘要的标准方案，至今仍是理解注意力机制起源的最佳教材。
- **时序预测与异常检测**：电力负荷、交通流量、工业传感器 ECG/EEG 的预测与报警，LSTM/GRU 在中小数据量上常常比 Transformer 更稳、更省。
- **语音与流式推理**：流式 ASR 与语音唤醒要求「读一个词出一个决策」，RNN 每步 $O(1)$ 计算与常数内存天然契合边缘设备。
- **强化学习与决策**：部分可观测环境（POMDP）中用 RNN 携带历史信念，是 DrQN / R2D2 等经典智能体的标配组件。
- **注意事项**：需要因果性（在线生成）时不要上双向；长序列优先小层数 LSTM/GRU 加梯度裁剪；与卷积搭配（TCN、ConvS2S）往往比堆更深的循环更划算；初始化时把遗忘门偏置设为正值（如 +1 到 +3），是让长程记忆「先活下来」的常用技巧。`,
      markdownEn: `- **Classic NLP and machine translation**: LSTM language models (including the classic character-level generators) and seq2seq with attention were the standard recipe for translation and summarization, and remain the best textbook for understanding where attention came from.
- **Time-series forecasting and anomaly detection**: power load, traffic flow, and industrial-sensor ECG/EEG prediction and alerting, where LSTM/GRU on small-to-medium data is often steadier and cheaper than Transformers.
- **Speech and streaming inference**: streaming ASR and voice wake-up demand "read one word, emit one decision"; the RNN's $O(1)$ per-step compute and constant memory fit edge devices naturally.
- **Reinforcement learning and decision making**: in partially observable environments (POMDPs), an RNN carries the belief over history — the standard component of classic agents such as DrQN and R2D2.
- **Caveats**: avoid bidirectionality when causality matters (online generation); for long sequences prefer few-layer LSTM/GRU plus gradient clipping; pairing with convolution (TCN, ConvS2S) usually beats stacking deeper recurrence; initializing the forget-gate bias to a positive value (e.g. +1 to +3) is the standard trick to let long-term memory "survive first".`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "rl-q1",
          question: "为什么 vanilla RNN 难以学习长程依赖？",
          options: [
            "因为它的参数量随序列长度线性增长",
            "因为 BPTT 中梯度沿时间是一串含 W_h 的连乘，谱半径小于 1 时按指数衰减、大于 1 时爆炸",
            "因为它无法处理离散符号输入",
            "因为 tanh 的输出范围太小",
          ],
          correctIndex: 1,
          explanation:
            "∂h_t/∂h_k 等于 diag(1−tanh²)·W_h 的连乘。谱半径决定梯度沿时间是指数衰减（记不住开头）还是指数增长（梯度爆炸，需裁剪），与序列长短和参数量无关。",
        },
        {
          id: "rl-q2",
          question: "LSTM 中细胞状态 c_t 为什么能长距离携带信息？",
          options: [
            "因为它的维度远大于隐藏状态",
            "因为它按 c_t = f_t ⊙ c_{t−1} + i_t ⊙ c̃_t 做加性更新，遗忘门接近 1 时梯度沿它几乎不衰减",
            "因为它每一步都被重新随机初始化",
            "因为它完全不受门控控制",
          ],
          correctIndex: 1,
          explanation:
            "∂c_t/∂c_k ≈ ∏ diag(f_i)。与 RNN 每步连乘 W_h 不同，传送带上的连乘因子 f_i 可以学到接近 1，使长程梯度保持，这正是加性路径抗消失的关键。",
        },
        {
          id: "rl-q3",
          question: "关于 RNN 与 Transformer 的对比，下列哪项正确？",
          options: [
            "RNN 每步计算是 O(1)，但时间步之间互相依赖、无法并行训练",
            "Transformer 的自注意力对序列长度是线性复杂度",
            "RNN 天然支持并行训练，所以训练吞吐更高",
            "两者都必须一次性看到完整序列才能开始推理",
          ],
          correctIndex: 0,
          explanation:
            "h_t 依赖 h_{t−1}，展开即串行；Transformer 训练时可并行所有位置，代价是注意力对长度 O(T²)。这正是「线性内存 vs 并行吞吐」的经典取舍。",
        },
      ],
      quizEn: [
        {
          id: "rl-q1",
          question: "Why do vanilla RNNs struggle to learn long-range dependencies?",
          options: [
            "Because their parameter count grows linearly with sequence length",
            "Because in BPTT the gradient along time is a product of factors containing W_h: it decays exponentially when the spectral radius is below 1 and explodes above it",
            "Because it cannot process discrete symbol inputs",
            "Because the output range of tanh is too small",
          ],
          correctIndex: 1,
          explanation:
            "∂h_t/∂h_k equals a product of diag(1−tanh²)·W_h factors. The spectral radius decides whether gradients decay exponentially (forgetting the start) or explode (needing clipping) along time — independent of sequence length or parameter count.",
        },
        {
          id: "rl-q2",
          question: "Why can the LSTM cell state c_t carry information over long distances?",
          options: [
            "Because it has far more dimensions than the hidden state",
            "Because it updates additively via c_t = f_t ⊙ c_{t−1} + i_t ⊙ c̃_t, so with the forget gate near 1 gradients barely decay along it",
            "Because it is re-randomized at every step",
            "Because it is not controlled by any gate at all",
          ],
          correctIndex: 1,
          explanation:
            "∂c_t/∂c_k ≈ ∏ diag(f_i). Unlike the RNN's per-step product of W_h, the belt's factors f_i can learn to stay near 1, preserving long-range gradients — the key to why the additive path resists vanishing.",
        },
        {
          id: "rl-q3",
          question: "Which statement about RNNs versus Transformers is correct?",
          options: [
            "An RNN computes in O(1) per step, but time steps depend on each other and training cannot be parallelized",
            "Transformer self-attention is linear in sequence length",
            "RNNs parallelize naturally across time, giving higher training throughput",
            "Both must see the entire sequence before inference can begin",
          ],
          correctIndex: 0,
          explanation:
            "h_t depends on h_{t−1}, so unrolling is inherently sequential; Transformers parallelize over all positions during training but pay O(T²) attention in length — the classic linear-memory versus parallel-throughput trade-off.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "RNN 用参数共享的循环核 $h_t=\\tanh(W_h h_{t-1}+W_x x_t+b)$ 以固定参数处理变长序列；展开后即权重共享的深网络。",
        "BPTT 的梯度含连乘 $\\prod_i \\mathrm{diag}(\\tanh'_i)W_h$：谱半径小于 1 消失、过大爆炸，梯度裁剪治爆炸。",
        "LSTM 以细胞状态 $c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde c_t$ 提供加性传送带，遗忘门偏置初始化偏 1 时长程梯度几乎不衰减；三门分管遗忘、写入、读出。",
        "双向/多层扩展表达力但有因果性与深度代价；RNN 线性时间常数内存、难并行，Transformer 可并行但注意力 $O(T^2)$，seq2seq 与注意力是两条路线的交汇点。",
      ],
      itemsEn: [
        "The RNN processes variable-length sequences with a fixed parameter set via the shared recurrent kernel $h_t=\\tanh(W_h h_{t-1}+W_x x_t+b)$; unrolled, it is a deep network with shared weights.",
        "BPTT gradients contain the product $\\prod_i \\mathrm{diag}(\\tanh'_i)W_h$: below spectral radius 1 they vanish, far above 1 they explode; gradient clipping handles explosions.",
        "LSTM's cell state $c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde c_t$ is an additive conveyor belt; with the forget bias initialized near 1, long-range gradients barely decay, while the three gates manage forgetting, writing, and reading.",
        "Bidirectional/stacked variants add expressivity at the cost of causality and depth; RNNs are linear-time and constant-memory but hard to parallelize, Transformers parallelize at $O(T^2)$ attention cost, and seq2seq plus attention is where the two lineages meet.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "BPTT 就是链式法则沿时间展开的应用；$\\rho(W_h)$ 判据用到矩阵特征值与谱范数；爆炸与消失的缓解还连着初始化、BatchNorm 与优化器。LSTM 的「选择性记忆」直接演化为下一门课的 GRU；seq2seq 的注意力则通向 Transformer，两条路线的对比在 ViT 一课还会再出现。",
      markdownEn:
        "BPTT is the chain rule applied along the time axis; the $\\rho(W_h)$ criterion draws on eigenvalues and spectral norms; taming vanishing and explosion also connects to initialization, BatchNorm, and optimizers. LSTM's \"selective memory\" evolves directly into the GRU of the next course, and seq2seq's attention leads to the Transformer — a comparison revisited in the ViT lesson.",
      relatedCourses: ["gru", "backpropagation", "transformer"],
      relatedNodes: ["arch-gru", "arch-attention", "arch-transformer", "math-chain-rule", "math-eigen", "dl-backprop"],
    },
  ],
};
