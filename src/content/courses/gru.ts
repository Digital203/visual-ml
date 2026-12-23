import type { Course } from "@/lib/types";

export const gruCourse: Course = {
  slug: "gru",
  moduleId: "dl-architectures",
  order: 402,
  title: "GRU: The Lean Gate",
  titleZh: "GRU：更精简的门控",
  tagline: "两个门、一条状态，效果常与 LSTM 打平",
  taglineEn: "Two gates, one state — often matching LSTM at lower cost",
  description:
    "从 LSTM 的冗余观察出发理解 GRU 的设计：更新门与重置门如何瓜分遗忘、写入与读出的职责，为什么去掉独立细胞状态后依然抗梯度消失；算清参数量省下约 25% 的账，掌握 Chung 2014 的经验对比、GRU 优先的选型场景，以及 RWKV/RetNet 代表的门控循环现代复兴。",
  descriptionEn:
    "Derive GRU's design from observations of LSTM redundancy: how the update and reset gates split the duties of forgetting, writing, and reading, and why it still resists vanishing gradients without a separate cell state; tally the roughly 25% parameter savings, learn the Chung 2014 empirical comparison and when to pick GRU, and see the modern gated-RNN revival in RWKV/RetNet.",
  difficulty: "intermediate",
  estimatedMinutes: 30,
  nodeIds: ["arch-gru"],
  prerequisites: ["rnn-lstm"],
  widgets: [],
  accent: "#e0662a",
  glyph: "⋈",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能默写 GRU 全套方程 $z_t, r_t, \\tilde{h}_t, h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$，并与 LSTM 的方程逐行对应。",
        "理解更新门 $z_t$ 承担「遗忘 + 写入」的绑定职责、重置门 $r_t$ 只在生成候选时调制旧状态，明白为什么合并细胞状态后仍保留抗消失的加性路径。",
        "能算出 GRU 比 LSTM 少一组门矩阵、参数量约省 25%，并据此讨论小数据、短序列、推理预算受限等 GRU 优先的场景。",
        "了解 Chung 2014 等经验对比的结论边界，以及 RWKV、RetNet 等现代线性注意力/门控循环模型对 GRU 思想的继承。",
      ],
      itemsEn: [
        "Write the full GRU equations $z_t, r_t, \\tilde{h}_t, h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$ and match them line by line to their LSTM counterparts.",
        "Understand that the update gate $z_t$ takes on the tied duties of “forget + write” while the reset gate $r_t$ only modulates the old state when producing the candidate, and see why the additive anti-vanishing path survives merging the cell state.",
        "Compute that GRU drops one gate matrix and saves roughly 25% of the parameters versus LSTM, and reason about the regimes — small data, short sequences, tight inference budgets — where GRU is the better default.",
        "Know the conclusions and limits of empirical comparisons such as Chung 2014, and how modern models like RWKV and RetNet inherit the gated-recurrence idea behind GRU.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么要精简 LSTM？",
      markdown: `LSTM 强大，但仔细看它的结构，冗余并不掩饰：细胞状态 $c_t$ 与隐藏状态 $h_t$ 几乎总是成对出现，$h_t$ 不过是 $o_t\\odot\\tanh(c_t)$ 的一个受控读出；四个门各配一组 $d_h\\times(d_x+d_h)$ 的矩阵，每一步的矩阵向量乘法比 vanilla RNN 贵出四倍。既然信息最终都要通过 $c$ 与 $h$ 这对「镜像」，能不能只留一条状态流、把四个门压到两个？

这正是 Cho 等人在 2014 年提出 GRU（Gated Recurrent Unit）的动机，而 Chung 等人 2014 年的系统实验给出了经验背书：在语音标注这类中等规模任务上，GRU 与 LSTM 表现互有胜负，且 GRU 更容易在**小数据集**上收敛。此后工业界的普遍共识是：能并行的大数据大模型里两者差距很小，而在**计算受限、数据有限、要求低延迟**的场合，GRU 更精简的账本往往更吃香。

还有一层工程动机：门控数量直接决定推理时的访存与功耗。边缘设备上的唤醒词、可穿戴设备的心电模型、需要常驻的在线服务，都在为每一组门矩阵精打细算——「少一个门」在这些场景里是真实的成本，而不是学术洁癖。`,
      markdownEn: `LSTMs are powerful, but their structure carries an unhidden redundancy: the cell state $c_t$ and hidden state $h_t$ almost always travel as a pair, with $h_t$ being nothing more than a controlled read-out $o_t\\odot\\tanh(c_t)$; the four gates each own a $d_h\\times(d_x+d_h)$ matrix, making every step four matrix–vector products dearer than a vanilla RNN. If information must pass through this "mirror pair" anyway, why not keep a single state stream and compress four gates into two?

That is exactly the motivation behind the GRU (Gated Recurrent Unit) of Cho et al., 2014, and the systematic study of Chung et al., 2014 supplied the empirical backing: on mid-size tasks such as speech annotation, GRU and LSTM trade wins, and GRU converges more easily on **small datasets**. The working consensus since has been: where data and parallel compute are plentiful the two are close, while in **compute-bound, data-scarce, latency-hungry** settings GRU's leaner bill usually wins.

There is a further engineering motive: the number of gates directly sets inference-time memory traffic and power. Wake-word engines on edge devices, ECG models on wearables, always-on online services all haggle over every gate matrix — "one gate fewer" is a real cost in these settings, not academic fastidiousness.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把 GRU 想成一个带**混合滑块**的笔记本：本子上只有**一页当前笔记** $h_t$（没有 LSTM 那样另设的档案柜 $c_t$），每一步发生两件事。

**更新门 $z_t$ 是滑块**：它在「保留旧笔记」和「写入新内容」之间做凸组合 $h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$。$z_t$ 接近 0 就原样抄写旧笔记（等于 LSTM 的遗忘门 = 1），接近 1 就整页换新（遗忘门 = 0、输入门 = 1）。也就是说，LSTM 用两个自由度独立控制的「保留」与「写入」，在 GRU 里被绑定成「保留 + 写入 = 1」——省了一半的门，代价是丢掉了「同时强烈遗忘又强烈写入」这类组合的表达能力。

**重置门 $r_t$ 是取景框**：生成候选新内容 $\\tilde{h}_t$ 时，先决定「旧笔记要参考多少」——$r_t$ 接近 0 时单元假装从头开始，新内容不被历史绑架，这让它天然擅长段落切换、任务重置这类「翻篇」时刻。注意 $r_t$ 只影响**写什么**，不影响**留不留**；旧内容的去留完全由 $z_t$ 决定。

抗消失的直觉仍然成立：当 $z_t$ 学得很小，旧状态沿系数 $(1-z_t)$ 的加性直连通道一路平移下去，和 LSTM 传送带是同一招——只是这次传送带和读写头长在同一页纸上。`,
      markdownEn: `Picture a GRU as a notebook with a **blend slider**: there is a single **page of current notes** $h_t$ (no separate filing cabinet $c_t$ as in LSTM), and each step does two things.

**The update gate $z_t$ is the slider**: it convexly blends "keep the old notes" and "write the new content", $h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$. Near 0 the old page is copied verbatim (LSTM's forget gate at 1); near 1 the page is fully rewritten (forget 0, input 1). In other words, the two independent LSTM dials "retain" and "write" are tied together as "retain + write = 1" — half the gates, at the price of losing combos like "forget hard while writing hard".

**The reset gate $r_t$ is a viewfinder**: when generating the candidate $\\tilde{h}_t$ it decides how much of the old page to consult — with $r_t$ near 0 the unit pretends to start from scratch, so new content is not hijacked by history. This makes it natural at "turning the page" moments: topic shifts, task resets. Note $r_t$ only shapes **what gets written**, never **what survives**; retention is entirely $z_t$'s call.

The anti-vanishing intuition survives intact: when $z_t$ learns to stay small, the old state translates along the additive direct path with factors $(1-z_t)$ — the very same trick as LSTM's conveyor belt, only now the belt and the read/write heads are printed on the same page.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**更新门（Update Gate）**：$z_t=\\sigma(W_z[x_t,h_{t-1}])$，取代 LSTM 中被绑定（$i_t+f_t=1$）的遗忘门与输入门，逐维控制新旧混合比例。",
        "**重置门（Reset Gate）**：$r_t=\\sigma(W_r[x_t,h_{t-1}])$，仅在计算候选时点乘旧状态 $r_t\\odot h_{t-1}$，决定「参考多少过去来书写现在」。",
        "**候选激活（Candidate）**：$\\tilde{h}_t=\\tanh(W_h[x_t,\\,r_t\\odot h_{t-1}])$，对应 LSTM 的 $\\tilde{c}_t$，但多了一道 $r_t$ 调制。",
        "**单一状态流**：没有独立细胞状态，$h_t$ 既是记忆又是输出；等价于 LSTM 里令 $o_t=1$ 且 $c$、$h$ 合一的极端简化。",
        "**参数账本**：LSTM 有 4 组门矩阵，GRU 只有 3 组，参数量约省 $25\\%$，推理访存同步下降。",
        "**经验对比（Chung et al. 2014）**：系统评测了 GRU/ LSTM 及多种变体，GRU 在中小数据上竞争力强、更易收敛；大数据长序列两者接近。",
        "**一行互换**：PyTorch 中 \`nn.LSTM(dx,dh)\` 与 \`nn.GRU(dx,dh)\` 的 API 完全同形，换架构只需改一行，适合做 A/B 基线。",
        "**现代复兴**：RWKV、RetNet 等线性注意力架构本质上仍是「输入依赖的门控状态转移」，GRU 的加性衰减通道思想在其中以可并行形式复活。",
      ],
      itemsEn: [
        "**Update gate**: $z_t=\\sigma(W_z[x_t,h_{t-1}])$, replacing LSTM's tied pair of forget and input gates ($i_t+f_t=1$), blending old and new per dimension.",
        "**Reset gate**: $r_t=\\sigma(W_r[x_t,h_{t-1}])$, multiplying the old state $r_t\\odot h_{t-1}$ only when computing the candidate — how much past to consult when writing the present.",
        "**Candidate**: $\\tilde{h}_t=\\tanh(W_h[x_t,\\,r_t\\odot h_{t-1}])$, the counterpart of LSTM's $\\tilde{c}_t$ but with an extra $r_t$ modulation.",
        "**A single state stream**: no separate cell state — $h_t$ is both memory and output, equivalent to a radical LSTM simplification with $o_t=1$ and $c$, $h$ merged.",
        "**Parameter ledger**: LSTM carries 4 gate matrices, GRU only 3, saving roughly $25\\%$ of parameters and a matching slice of inference-time memory traffic.",
        "**Empirical comparison (Chung et al. 2014)**: a systematic evaluation of GRU, LSTM, and variants — GRU is competitive and converges more easily on small-to-mid data; the two draw level on large data and long sequences.",
        "**A one-line swap**: in PyTorch \`nn.LSTM(dx,dh)` and \`nn.GRU(dx,dh)` share an identical API, so switching architectures is a single-line change — perfect for A/B baselines.",
        "**Modern revival**: linear-attention architectures such as RWKV and RetNet are still input-dependent gated state transitions at heart; GRU's additive-decay channel reappears there in parallelizable form.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. GRU 全套方程

$$z_t=\\sigma(W_z[x_t,h_{t-1}]+b_z),\\qquad r_t=\\sigma(W_r[x_t,h_{t-1}]+b_r)$$
$$\\tilde{h}_t=\\tanh(W_h[x_t,\\,r_t\\odot h_{t-1}]+b_h),\\qquad h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$$

其中 $x_t\\in\\mathbb{R}^{d_x}$，$h_t\\in\\mathbb{R}^{d_h}$，每个门矩阵形如 $W_\\bullet\\in\\mathbb{R}^{d_h\\times(d_x+d_h)}$。部分文献把 $r_t$ 只乘在 $W_{hh}h_{t-1}$ 上（「完整变体」），性能差异很小，实现以框架默认（cuDNN 用完整变体）为准。

### 2. 与 LSTM 逐行对照

| LSTM | GRU 对应物 | 说明 |
| --- | --- | --- |
| $f_t$（遗忘门） | $1-z_t$ | 保留旧状态的系数 |
| $i_t$（输入门） | $z_t$ | 写入新内容的系数，与 $f_t$ 绑定为互补 |
| $\\tilde{c}_t=\\tanh(W_c[h_{t-1},x_t])$ | $\\tilde{h}_t=\\tanh(W_h[x_t,r_t\\odot h_{t-1}])$ | 候选生成，多一道 $r_t$ 调制 |
| $c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde{c}_t$ | $h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$ | 同构的加性更新，作用在合并后的状态上 |
| $o_t$（输出门）、$h_t=o_t\\odot\\tanh(c_t)$ | 无 | 输出门被删除，$h$ 即状态本身 |

### 3. 参数量账本

每层参数量为「门数 $\\times\\,(d_h(d_x+d_h)+d_h)$」。取 $d_x=128,\\ d_h=256$：

$$N_{LSTM}=4\\times(256\\times 384+256)=394\\,240,\\qquad N_{GRU}=3\\times(256\\times 384+256)=295\\,680,$$

即 $N_{GRU}=295\\,680$，恰好省 $1/4$；多层、双向、带投影时比例保持 $3:4$，推理时的权重访存同样约省 $25\\%$。

### 4. 梯度路径分析

对 $h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$ 关于 $h_{t-1}$ 求导：

$$\\frac{\\partial h_t}{\\partial h_{t-1}}=\\mathrm{diag}(1-z_t)+z_t\\,\\mathrm{diag}\\!\\Big(\\tfrac{\\partial \\tilde{h}_t}{\\partial h_{t-1}}\\Big),\\qquad \\frac{\\partial \\tilde{h}_t}{\\partial h_{t-1}}=\\big(1-\\tilde{h}_t^2\\big)\\odot\\big(r_t\\odot W_{hh,h}\\big)$$

第一项 $\\mathrm{diag}(1-z_t)$ 是不过任何权重矩阵的**加性直连通道**：$z_t$ 学小，它就近似单位阵，梯度沿时间平移不衰减——与 LSTM 细胞状态同理。区别在于 LSTM 可以「$f\\approx1$ 且 $i\\approx0$」与「$z\\approx0$」二选一还额外保留输出门独立调制读出；GRU 绑定后少一个自由度，长程保持与写新内容互相牵制，这是它表达力上的已知折衷。`,
      markdownEn: `### 1. The full GRU equations

$$z_t=\\sigma(W_z[x_t,h_{t-1}]+b_z),\\qquad r_t=\\sigma(W_r[x_t,h_{t-1}]+b_r)$$
$$\\tilde{h}_t=\\tanh(W_h[x_t,\\,r_t\\odot h_{t-1}]+b_h),\\qquad h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$$

with $x_t\\in\\mathbb{R}^{d_x}$, $h_t\\in\\mathbb{R}^{d_h}$, and each gate matrix of shape $W_\\bullet\\in\\mathbb{R}^{d_h\\times(d_x+d_h)}$. Some texts apply $r_t$ only to $W_{hh}h_{t-1}$ (the "full variant"); the performance gap is negligible, and implementations should follow the framework default (cuDNN uses the full variant).

### 2. Line-by-line against LSTM

| LSTM | GRU counterpart | Note |
| --- | --- | --- |
| $f_t$ (forget gate) | $1-z_t$ | coefficient on the retained state |
| $i_t$ (input gate) | $z_t$ | coefficient on the new content, tied to $f_t$ as its complement |
| $\\tilde{c}_t=\\tanh(W_c[h_{t-1},x_t])$ | $\\tilde{h}_t=\\tanh(W_h[x_t,r_t\\odot h_{t-1}])$ | candidate generation, with an added $r_t$ modulation |
| $c_t=f_t\\odot c_{t-1}+i_t\\odot\\tilde{c}_t$ | $h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$ | the same additive update, now on the merged state |
| $o_t$ (output gate), $h_t=o_t\\odot\\tanh(c_t)$ | none | the output gate is deleted; $h$ is the state itself |

### 3. The parameter ledger

Each layer holds "number of gates $\\times\\,(d_h(d_x+d_h)+d_h)$" parameters. With $d_x=128,\\ d_h=256$:

$$N_{LSTM}=4\\times(256\\times 384+256)=394\\,240,\\qquad N_{GRU}=3\\times(256\\times 384+256)=295\\,680,$$

an exact quarter saved; across stacked, bidirectional, or projected variants the ratio stays $3:4$, and inference-time weight traffic drops by the same $\\approx 25\\%$.

### 4. Gradient-path analysis

Differentiating $h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$ with respect to $h_{t-1}$:

$$\\frac{\\partial h_t}{\\partial h_{t-1}}=\\mathrm{diag}(1-z_t)+z_t\\,\\mathrm{diag}\\!\\Big(\\tfrac{\\partial \\tilde{h}_t}{\\partial h_{t-1}}\\Big),\\qquad \\frac{\\partial \\tilde{h}_t}{\\partial h_{t-1}}=\\big(1-\\tilde{h}_t^2\\big)\\odot\\big(r_t\\odot W_{hh,h}\\big)$$

The first term, $\\mathrm{diag}(1-z_t)$, is an **additive direct channel** that passes through no weight matrix: with small learned $z_t$ it approaches the identity, so gradients translate along time without decay — the same principle as LSTM's cell state. The difference: LSTM may set "$f\\approx1$, $i\\approx0$" and still modulate the read-out independently through $o_t$, whereas GRU's tying removes one degree of freedom, so long-range retention and fresh writing tug at each other — its known expressivity compromise.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `画面中央是一条从左到右贯穿全图的粗线——这就是 GRU 唯一的状态流 $h$，没有 LSTM 图中那条平行于它的第二条传送带。

- 每一步上方挂着两个小闸：蓝色的**更新门 $z_t$** 被画成漏斗上的混合滑块，左侧通道系数 $(1-z_t)$、右侧通道系数 $z_t$，把滑块拖到 0，旧状态原色穿过、候选淡出；拖到 1 则相反，直观展示「保留与写入互补」；
- 红色的**重置门 $r_t$** 只挡在通往候选 $\\tilde{h}_t$ 的支路上：它关掉时，旧状态从支路消失、候选只由新输入决定，而主干上的旧状态毫发无损——这正是「$r$ 管写什么、不管留什么」的视觉化；
- 高亮从第 1 步到第 $T$ 步的反向通路：沿主干的路径只经过一串 $(1-z_t)$ 乘法，颜色几乎不变；把 $z_t$ 普遍调大后颜色才逐段变淡。与 LSTM 视图并排对比，能清楚看到两条图其实共享同一条「加性高速公路」，GRU 只是把双车道并成了单车道。`,
      markdownEn: `Across the middle of the diagram runs one thick line from left to right — GRU's sole state stream $h$, with no second parallel conveyor belt as in the LSTM picture.

- Two small valves hang above each step: the blue **update gate $z_t$** is drawn as a blend slider over a funnel, left channel scaled by $(1-z_t)$, right by $z_t$; drag it to 0 and the old state passes through in full color while the candidate fades out, drag it to 1 and vice versa — "retention and writing are complementary", made visible;
- The red **reset gate $r_t$** guards only the branch leading to the candidate $\\tilde{h}_t$: switch it off and the old state vanishes from that branch, the candidate depends solely on the fresh input, and the trunk is untouched — a direct visualization of "$r$ decides what to write, not what to keep";
- Highlight the backward path from step 1 to step $T$: the route along the trunk involves only a string of $(1-z_t)$ multiplications and barely changes color; only when $z_t$ is raised across the board does it fade segment by segment. Side by side with the LSTM diagram you can see the two figures share the same "additive highway" — GRU merely merged the two lanes into one.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))

class GRUCell:
    """20 行从零 GRU：z 管新旧混合, r 管候选看多少旧状态"""
    def __init__(self, dx, dh, seed=0):
        rng = np.random.default_rng(seed)
        s = 1.0 / np.sqrt(dh)
        # 三个门, 每组权重作用于拼接向量 [x_t, h_{t-1}]
        self.Wz = rng.normal(0, s, (dh, dx + dh))  # 更新门
        self.Wr = rng.normal(0, s, (dh, dx + dh))  # 重置门
        self.Wh = rng.normal(0, s, (dh, dx + dh))  # 候选

    def __call__(self, x, h):
        z = sigmoid(self.Wz @ np.concatenate([x, h]))      # 更新门 z_t
        r = sigmoid(self.Wr @ np.concatenate([x, h]))      # 重置门 r_t
        hcand = np.tanh(self.Wh @ np.concatenate([x, r * h]))
        return (1.0 - z) * h + z * hcand                   # 加性混合更新

def run(cell, X):
    h = np.zeros(cell.Wh.shape[0])
    return [h := cell(x, h) for x in X]  # 同一单元循环处理整条序列

dx, dh = 8, 32
cell = GRUCell(dx, dh)
Xs = np.random.default_rng(0).normal(0, 1, (5, dx))
print("h_T =", np.round(run(cell, Xs)[-1][:4], 3))

def n_params(kind, dx, dh):
    gates = {"LSTM": 4, "GRU": 3}[kind]   # LSTM 4 组门 vs GRU 3 组门
    return gates * (dh * (dx + dh) + dh)  # 门数 x (权重 + 偏置)

for d in (64, 128, 256):
    nl, ng = n_params("LSTM", d, d), n_params("GRU", d, d)
    print(f"dh={d:3d}  LSTM {nl:8d}  GRU {ng:8d}  省 {1 - ng / nl:.0%}")
\`\`\`

> 注意本文件的 [x, h] 拼接写法与上方法推导一致（$W$ 同时吃 $x_t$ 与 $h_{t-1}$），故形状是 $(d_x+d_h)\\times d_h$ 的转置排布；实际项目请直接用 \`torch.nn.GRU(dx, dh, num_layers=2, bidirectional=False)\`，它与 \`torch.nn.LSTM\` 的输入输出签名完全相同，做架构 A/B 时只改一行。`,
      markdownEn: `\`\`\`python
import numpy as np

def sigmoid(z):
    return 1.0 / (1.0 + np.exp(-z))

class GRUCell:
    """A 20-line from-scratch GRU: z blends old/new, r decides how much of h the candidate sees"""
    def __init__(self, dx, dh, seed=0):
        rng = np.random.default_rng(seed)
        s = 1.0 / np.sqrt(dh)
        # three gates; each weight block acts on the concatenated [x_t, h_{t-1}]
        self.Wz = rng.normal(0, s, (dh, dx + dh))  # update gate
        self.Wr = rng.normal(0, s, (dh, dx + dh))  # reset gate
        self.Wh = rng.normal(0, s, (dh, dx + dh))  # candidate

    def __call__(self, x, h):
        z = sigmoid(self.Wz @ np.concatenate([x, h]))      # update gate z_t
        r = sigmoid(self.Wr @ np.concatenate([x, h]))      # reset gate r_t
        hcand = np.tanh(self.Wh @ np.concatenate([x, r * h]))
        return (1.0 - z) * h + z * hcand                   # additive blend update

def run(cell, X):
    h = np.zeros(cell.Wh.shape[0])
    return [h := cell(x, h) for x in X]  # the same cell loops over the sequence

dx, dh = 8, 32
cell = GRUCell(dx, dh)
Xs = np.random.default_rng(0).normal(0, 1, (5, dx))
print("h_T =", np.round(run(cell, Xs)[-1][:4], 3))

def n_params(kind, dx, dh):
    gates = {"LSTM": 4, "GRU": 3}[kind]   # LSTM's 4 gate blocks vs GRU's 3
    return gates * (dh * (dx + dh) + dh)  # gates x (weights + biases)

for d in (64, 128, 256):
    nl, ng = n_params("LSTM", d, d), n_params("GRU", d, d)
    print(f"dh={d:3d}  LSTM {nl:8d}  GRU {ng:8d}  saved {1 - ng / nl:.0%}")
\`\`\`

> Note that the [x, h] concatenation here matches the equations above (each $W$ consumes both $x_t$ and $h_{t-1}$), so the layout is the transpose of the $(d_x+d_h)\\times d_h$ convention; in real projects use \`torch.nn.GRU(dx, dh, num_layers=2, bidirectional=False)\` directly — its input/output signature is identical to \`torch.nn.LSTM\`, so an architecture A/B is a one-line change.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **语音唤醒与命令词识别**：Google 唤醒词与开源命令词系统（如 CRNN+GRU 方案）长期以 GRU 为骨干——模型小、流式延迟低、手机算力友好，是「精简门控」最成功的落地之一。
- **小数据时序建模**：工业传感、心率变异、设备故障预警等任务往往只有几千条序列，GRU 更少参数更难过拟合、更易收敛，常比 LSTM 与 Transformer 都稳。
- **神经机器翻译的起点**：Cho 2014 的 GRU 编码器—解码器正是 seq2seq 范式的开山工作之一，理解它等于理解现代翻译模型的祖先。
- **强化学习与在线控制**：部分可观测任务里的历史编码、机器人低层策略网络，GRU 以单状态流和常数内存适合嵌入式部署。
- **选型清单**：数据少、序列短、延迟或功耗受限 → GRU 优先；序列极长且需保持多路独立记忆 → LSTM；可并行训练的大规模任务 → Transformer 或其线性变体。经验上先跑 GRU 基线，几乎零成本。`,
      markdownEn: `- **Voice wake-up and keyword spotting**: Google's wake word and open-source keyword systems (CRNN + GRU schemes) have long used GRU as the backbone — small model, low streaming latency, phone-friendly compute — one of the lean-gate design's most successful landings.
- **Small-data time-series modeling**: industrial sensors, heart-rate variability, and predictive maintenance often offer only thousands of sequences, where GRU's smaller footprint overfits less and converges more easily, usually beating both LSTM and Transformers.
- **Where NMT began**: Cho 2014's GRU encoder–decoder is one of the founding works of the seq2seq paradigm — understanding it is understanding the ancestor of modern translation models.
- **Reinforcement learning and online control**: encoding history in partially observable tasks and low-level robotic policy networks suit GRU's single state stream and constant memory on embedded hardware.
- **Selection checklist**: little data, short sequences, tight latency or power → GRU first; extremely long sequences needing multiple independent memories → LSTM; large-scale parallel-trainable tasks → Transformers or their linear variants. As a rule of thumb, run the GRU baseline first — it costs almost nothing.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "gr-q1",
          question: "GRU 的更新门 z_t 在更新式 h_t = (1−z_t)⊙h_{t−1} + z_t⊙h̃_t 中的作用是什么？",
          options: [
            "逐维决定保留多少旧状态、写入多少候选，二者互补",
            "控制当前输出被读出多少",
            "随机丢弃部分维度以防过拟合",
            "把状态缩放到 (0, 1) 区间内",
          ],
          correctIndex: 0,
          explanation:
            "z_t 是一个凸组合系数：接近 0 原样保留旧状态（对应 LSTM 遗忘门≈1），接近 1 完全写入候选。它相当于把 LSTM 的遗忘门与输入门绑定为互补，一个门顶两个用。",
        },
        {
          id: "gr-q2",
          question: "重置门 r_t 影响计算的哪个位置？",
          options: [
            "最终输出 h_t 的主干混合路径",
            "候选 h̃_t 生成时被点乘的旧状态 r_t⊙h_{t−1}",
            "下一时间步的输入 x_{t+1}",
            "门权重自身的梯度",
          ],
          correctIndex: 1,
          explanation:
            "r_t 只挡在通往候选的支路上：它决定生成新内容时参考多少过去，r_t≈0 让单元「假装从头开始」。旧状态在主干上的去留完全由 z_t 决定，与 r_t 无关。",
        },
        {
          id: "gr-q3",
          question: "同一隐层维度下，GRU 的参数量比 LSTM 大约少多少？原因是什么？",
          options: [
            "约 25%，因为 GRU 只有 3 组门矩阵而 LSTM 有 4 组",
            "约 50%，因为 GRU 没有偏置项",
            "几乎相同，只是计算顺序不同",
            "约 75%，因为 GRU 共享所有权重",
          ],
          correctIndex: 0,
          explanation:
            "两类单元每组门的参数量同为 d_h×(d_x+d_h)+d_h；LSTM 有遗忘/输入/候选/输出 4 组，GRU 只有更新/重置/候选 3 组，因此恰好省 1/4，推理访存同比降低。",
        },
      ],
      quizEn: [
        {
          id: "gr-q1",
          question: "In the update rule h_t = (1−z_t)⊙h_{t−1} + z_t⊙h̃_t, what does the GRU update gate z_t do?",
          options: [
            "Per dimension, it decides how much of the old state to keep and how much of the candidate to write, the two being complementary",
            "It controls how much of the current output is read out",
            "It randomly drops dimensions to prevent overfitting",
            "It rescales the state into the (0, 1) range",
          ],
          correctIndex: 0,
          explanation:
            "z_t is a convex-combination coefficient: near 0 the old state passes through (LSTM's forget gate ≈ 1), near 1 the candidate fully replaces it. It ties LSTM's forget and input gates into complements — one gate doing two jobs.",
        },
        {
          id: "gr-q2",
          question: "Where does the reset gate r_t enter the computation?",
          options: [
            "The main blending path of the output h_t",
            "The old state r_t⊙h_{t−1} that is pointwise multiplied when generating the candidate h̃_t",
            "The input x_{t+1} at the next step",
            "The gradients of the gate weights themselves",
          ],
          correctIndex: 1,
          explanation:
            "r_t guards only the branch to the candidate: it sets how much past to consult when writing new content, and r_t ≈ 0 makes the unit \"pretend to start over\". Whether the old state survives on the trunk is entirely z_t's call.",
        },
        {
          id: "gr-q3",
          question: "At the same hidden size, roughly how many fewer parameters does GRU have than LSTM, and why?",
          options: [
            "About 25%, because GRU has 3 gate matrices while LSTM has 4",
            "About 50%, because GRU has no bias terms",
            "Essentially the same — only the evaluation order differs",
            "About 75%, because GRU shares all of its weights",
          ],
          correctIndex: 0,
          explanation:
            "Each gate block costs the same, d_h×(d_x+d_h)+d_h, in both units; LSTM carries forget/input/candidate/output (4 blocks), GRU carries update/reset/candidate (3), so exactly a quarter is saved, with matching inference-memory savings.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "GRU 用更新门 $z_t$ 绑定「遗忘 + 写入」、重置门 $r_t$ 只在候选生成时调制旧状态：$h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$。",
        "与 LSTM 逐行对应：$1-z_t\\leftrightarrow f_t$，$z_t\\leftrightarrow i_t$，$\\tilde{h}_t\\leftrightarrow\\tilde{c}_t$（多 $r_t$ 调制），输出门与独立细胞状态被删除。",
        "$\\mathrm{diag}(1-z_t)$ 的加性直连通道保留了抗梯度消失的核心机制；代价是保持与写新互相绑定，少一个自由度。",
        "参数量与推理访存省约 25%；小数据、短序列、延迟/功耗受限优先 GRU，Chung 2014 显示其中小数据上更易收敛；PyTorch 中与 LSTM 一行互换。",
        "RWKV、RetNet 等现代线性模型以可并行形式延续了 GRU 的门控状态递推思想。",
      ],
      itemsEn: [
        "GRU ties \"forget + write\" into the update gate $z_t$ and lets the reset gate $r_t$ modulate the old state only during candidate generation: $h_t=(1-z_t)\\odot h_{t-1}+z_t\\odot\\tilde{h}_t$.",
        "Line-by-line with LSTM: $1-z_t\\leftrightarrow f_t$, $z_t\\leftrightarrow i_t$, $\\tilde{h}_t\\leftrightarrow\\tilde{c}_t$ (plus the $r_t$ modulation); the output gate and separate cell state are deleted.",
        "The additive direct channel $\\mathrm{diag}(1-z_t)$ preserves the core anti-vanishing mechanism; the price is that retention and writing are tied, costing one degree of freedom.",
        "Roughly 25% fewer parameters and inference memory; prefer GRU under small data, short sequences, or latency/power budgets — Chung 2014 shows it converges more easily at small-to-mid scale; swap with LSTM in one PyTorch line.",
        "Modern linear models like RWKV and RetNet carry GRU's gated state-recursion idea forward in parallelizable form.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "GRU 是 LSTM 的直接简化，两门对照表请回看上一门课；「加性通道抗消失」与残差连接、状态空间模型（S4/Mamba）的衰减对角结构一脉相承；门控思想同样活跃在 LSTM 的遗忘门与门控注意力里，而 Transformer 的并行训练正是门控 RNN 一脉最大的短板所在。",
      markdownEn:
        "GRU is a direct simplification of LSTM — revisit the gate-by-gate table in the previous course; the \"additive channel resists vanishing\" trick runs through residual connections and the decay-diagonal structure of state-space models (S4/Mamba); gating also lives in LSTM's forget gate and in gated attention, while Transformer-style parallel training remains the gated-RNN lineage's biggest structural handicap.",
      relatedCourses: ["rnn-lstm", "transformer"],
      relatedNodes: ["arch-rnn", "arch-lstm", "arch-transformer", "math-chain-rule"],
    },
  ],
};
