import type { Course } from "@/lib/types";

export const gnnMpnnCourse: Course = {
  slug: "gnn-mpnn",
  moduleId: "dl-architectures",
  order: 403,
  title: "Graph Neural Networks",
  titleZh: "图神经网络与消息传递",
  tagline: "在无序的邻居集合上做深度学习",
  taglineEn: "Deep learning over unordered sets of neighbors",
  description:
    "理解为什么 CNN 与 RNN 无法直接搬上图数据，掌握消息传递（AGGREGATE + COMBINE）这一统一框架，推导 GCN 的度归一化传播、GraphSAGE 的采样归纳、GIN 的单射聚合与 1-WL 表达力，看清 READOUT 如何支撑节点/边/图三级任务、过平滑为何随深度袭来，以及边特征与 PNA、图注意力 GAT 的扩展方向。",
  descriptionEn:
    "Understand why CNNs and RNNs do not port directly to graph data and master the message-passing (AGGREGATE + COMBINE) unified framework; derive GCN's degree-normalized propagation, GraphSAGE's sampled inductive inference, and GIN's injective aggregation with 1-WL expressivity; see how READOUT powers node/edge/graph-level tasks, why over-smoothing strikes with depth, and how edge features, PNA, and the attention-based GAT extend the framework.",
  difficulty: "advanced",
  estimatedMinutes: 45,
  nodeIds: ["arch-gnn", "arch-mpnn"],
  prerequisites: ["backpropagation"],
  widgets: [],
  accent: "#e0662a",
  glyph: "⬡",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能解释图数据（分子、社交网络、知识图谱、推荐系统）为什么让 CNN 的网格假设与 RNN 的序列假设同时失效：邻居**无序**且**数量可变**。",
        "能用统一的消息传递框架 $h_v^{(l+1)}=\\gamma(h_v^{(l)},\\rho(\\{\\!\\{f(h_u,h_v,e_{uv})\\}\\!\\}))$ 描述 GCN、GraphSAGE、GAT、GIN 四个模型各自的 $f/\\rho/\\gamma$ 实例化。",
        "会推导 GCN 层 $H'=\\sigma(\\tilde{D}^{-1/2}\\tilde{A}\\tilde{D}^{-1/2}H\\Theta)$ 中的对称归一化，并把它解读为「按度数开方加权的邻居平均」。",
        "理解 READOUT 对应节点/边/图三级任务、过平滑的随机游走直觉，以及 GIN 用 sum 聚合达到 1-WL 表达力的原因。",
      ],
      itemsEn: [
        "Explain why graph data (molecules, social networks, knowledge graphs, recommenders) breaks both the CNN grid assumption and the RNN sequence assumption: neighbors are **unordered** and **variable in number**.",
        "Use the unified message-passing framework $h_v^{(l+1)}=\\gamma(h_v^{(l)},\\rho(\\{\\!\\{f(h_u,h_v,e_{uv})\\}\\!\\}))$ to state how GCN, GraphSAGE, GAT, and GIN each instantiate $f/\\rho/\\gamma$.",
        "Derive the symmetric normalization in the GCN layer $H'=\\sigma(\\tilde{D}^{-1/2}\\tilde{A}\\tilde{D}^{-1/2}H\\Theta)$ and read it as a “degree-square-root-weighted neighbor average”.",
        "Understand how READOUT serves node/edge/graph-level tasks, the random-walk intuition for over-smoothing, and why GIN's sum aggregation reaches 1-WL expressivity.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要图神经网络？",
      markdown: `大量高价值数据天然生长在**图**上：分子是原子为节点、化学键为边的图，药物活性由整张图的拓扑决定；社交网络里用户的兴趣沿好友关系扩散；知识图谱以三元组连接概念；推荐系统把「用户—商品—类目」连成二部图。这些任务的共同点是：**样本不再是独立同分布的定点向量，而是镶嵌在结构里的节点与子图**——一个原子的性质取决于它的成键环境，一个用户的购买取决于他朋友圈的品味。

CNN 与 RNN 都不能直接搬上来。CNN 假设数据坐在规则网格上：每个位置有固定的「左上右下」邻居，卷积核因此可以共享；而图中节点的邻居既**没有天然顺序**（交换两个邻居的编号，图不变，但任何固定坐标的滤波器含义全变），数目也**参差不齐**（度从 1 到 10 万不等）。RNN 假设一条线性时间轴，图上的「路径」却指数众多且相互交叉。

图神经网络的答案是放弃坐标、只认**邻域**：用一个对邻居置换不变的聚合（求和/均值/最大值）把可变大小、无序的邻居集压成固定维度向量，再用共享的 MLP 更新自身。这就是消息传递框架——GCN、GraphSAGE、GAT、GIN 都是它的不同实例化，从分子性质预测到阿里推荐引擎都在用同一套语言。`,
      markdownEn: `A great deal of high-value data grows on **graphs**: a molecule is a graph of atoms joined by bonds whose overall topology determines drug activity; user interests diffuse along friendship edges in social networks; knowledge graphs link concepts by triples; recommenders wire "user–item–category" into bipartite graphs. These tasks share one feature: **samples are not i.i.d. fixed vectors but nodes and subgraphs embedded in structure** — an atom's properties depend on its bonding environment, a user's purchase on the taste of their friend circle.

Neither CNN nor RNN ports over. CNN assumes a regular grid: every position has a fixed "upper-left, lower-right" neighborhood, which is exactly what lets a kernel be shared. In a graph the neighbors have **no canonical order** (swap two neighbor indices and the graph is unchanged, yet every fixed-coordinate filter changes meaning) and their **count is wildly uneven** (degrees from 1 to 100 000). RNN assumes one linear timeline, while a graph offers exponentially many crossing "paths".

The graph-neural-network answer is to discard coordinates and keep only the **neighborhood**: a permutation-invariant aggregation (sum / mean / max) compresses a variable-size, unordered neighbor set into a fixed-dimensional vector, and a shared MLP then updates the node. That is the message-passing framework — GCN, GraphSAGE, GAT, and GIN are merely its different instantiations, from molecular property prediction to Alibaba's recommender engines speaking the same language.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把每个节点想成一个**会开圆桌会议的研究员**。第 $l$ 轮会议的内容永远是同一套流程：每位邻居把自己的名片（嵌入 $h_u$）和两人的关系说明（边特征 $e_{uv}$）寄过来；主人收齐一叠名片后做一次**不关心来件顺序**的汇总——统计总和、平均或最大值——再结合自己上一轮的笔记更新自己的名片。所有研究员共用同一套「读信—汇总—改写」的流程（参数共享），会议开 $L$ 轮，名片就编码了 $L$ 跳邻域的信息。

这套直觉解释了三个关键设计：

- **为什么要置换不变的聚合**：名片堆是一「袋」而不是一列，把袋子倒过来重新数不应改变结论。所以 GNN 的第一原则不是卷积而是 DeepSets 式的 $\\rho(\\{\\!\\{\\cdot\\}\\!\\})$；均值、和、最大、注意力池化都合法，「按邻居编号拼接」不合法。
- **为什么深度 = 感受野**：一轮会议吸收 1 跳邻居，$L$ 轮后每个节点的名片含整个 $L$ 跳子图。但轮数太多时，所有人的名片被反复平均成差不多同一张——这就是**过平滑**：图上「近朱者赤」的传染过程，迭代到极限人人相同，节点反而失去辨识度。实践中 2–4 层往往就是甜点。
- **为什么 sum 比 mean 强**：mean 会抹掉「有 3 个碳邻居」与「有 30 个碳邻居」的区别；sum 保留计数信息。GIN 证明只要聚合器能数清多重集合，表达力就与 1-WL 图同构检验同级——这是「聚合器决定上限」的最干净注脚。`,
      markdownEn: `Picture every node as **a researcher hosting a roundtable**. Round $l$ always follows the same protocol: each neighbor mails over its business card (the embedding $h_u$) plus a note on the relationship (edge feature $e_{uv}$); the host collects the pile and performs a summary that **does not care about arrival order** — total, mean, or maximum — then rewrites its own card from the summary plus last round's notes. All researchers share one "read–summarize–rewrite" routine (weight sharing), and after $L$ rounds each card encodes the $L$-hop neighborhood.

This intuition explains three design choices:

- **Why a permutation-invariant aggregator**: the pile of cards is a bag, not a queue; dumping the bag and recounting must not change the conclusion. The first principle of GNNs is therefore not convolution but a DeepSets-style $\\rho(\\{\\!\\{\\cdot\\}\\!\\})$; mean, sum, max, and attention pooling are legal, "concatenate by neighbor index" is not.
- **Why depth equals receptive field**: one round absorbs 1-hop neighbors; after $L$ rounds the card encodes the whole $L$-hop subgraph. Run too many rounds, though, and everyone's card is averaged toward the same card — **over-smoothing**, the graph's "tell no lies near red, follow suit" contagion taken to its limit, where nodes lose identity. In practice 2–4 layers is usually the sweet spot.
- **Why sum beats mean**: mean erases the difference between "3 carbon neighbors" and "30 carbon neighbors"; sum keeps the count. GIN proves that any aggregator able to count a multiset exactly matches the 1-Wisfeiler–Leman graph-isomorphism test in expressivity — the cleanest footnote to "the aggregator sets the ceiling".`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**消息传递框架（MPNN）**：$m_v=\\rho(\\{\\!\\{f(h_u,h_v,e_{uv}):u\\in\\mathcal{N}(v)\\}\\!\\})$，$h_v^{\\prime}=\\gamma(h_v,m_v)$；GCN/GAT/GraphSAGE/GIN 都是不同 $f,\\rho,\\gamma$ 的取值。",
        "**GCN**：取 $f=h_u W$、$\\rho$ 为度归一化求和，层写作 $H'=\\sigma(\\tilde{D}^{-1/2}\\tilde{A}\\tilde{D}^{-1/2}H\\Theta)$，无向图上等价于对称加权的邻居平均。",
        "**GraphSAGE**：邻居采样 + 可学习聚合（mean/max/LSTM），训练于「自身—邻居」对比对，天然支持**归纳式**推理（未见节点/图）。",
        "**GIN**：$h_v=(1+\\varepsilon)\\odot h_v+\\mathrm{sum}_{u}h_u$ 后过 MLP，sum 聚合具单射性，表达力达 1-WL 上界。",
        "**GAT**：用注意力打分 $\\alpha_{uv}=\\mathrm{softmax}(\\mathrm{LeakyReLU}(a^\\top[Wh_u\\|Wh_v]))$ 替换固定权重——「可学习的边权重」，与 Transformer 一脉相通。",
        "**READOUT（图级池化）**：把全图节点嵌入 sum/mean 成图向量以做分子性质预测；节点级（分类）、边级（链接预测）、图级任务分别接不同头。",
        "**过平滑（Over-smoothing）**：归一化邻接是随机游走矩阵，$L$ 层后节点特征向平稳分布收敛，任意两层以上表征趋同；缓解：残差/JKNet、DropEdge、限制深度。",
        "**边特征与 PNA**：MPNN 的 $f$ 可吃边特征 $e_{uv}$（键型、距离）；PNA 用多聚合器 + 度编码器显式注入度信息，突破单聚合器表达力上限。",
      ],
      itemsEn: [
        "**Message-passing framework (MPNN)**: $m_v=\\rho(\\{\\!\\{f(h_u,h_v,e_{uv}):u\\in\\mathcal{N}(v)\\}\\!\\})$, $h_v^{\\prime}=\\gamma(h_v,m_v)$; GCN/GAT/GraphSAGE/GIN are just different choices of $f,\\rho,\\gamma$.",
        "**GCN**: set $f=h_uW$ and let $\\rho$ be degree-normalized summation, giving the layer $H'=\\sigma(\\tilde{D}^{-1/2}\\tilde{A}\\tilde{D}^{-1/2}H\\Theta)$ — on undirected graphs, a symmetrically weighted neighbor average.",
        "**GraphSAGE**: neighbor sampling + learnable aggregators (mean/max/LSTM), trained on ego–neighbor contrast pairs, giving naturally **inductive** inference over unseen nodes/graphs.",
        "**GIN**: $h_v=(1+\\varepsilon)\\odot h_v+\\mathrm{sum}_{u}h_u$ followed by an MLP; the sum aggregator is injective, reaching the 1-WL expressivity ceiling.",
        "**GAT**: replaces fixed weights with attention scores $\\alpha_{uv}=\\mathrm{softmax}(\\mathrm{LeakyReLU}(a^\\top[Wh_u\\|Wh_v]))$ — “learnable edge weights”, of the same lineage as Transformers.",
        "**READOUT (graph pooling)**: sum/mean all node embeddings into a graph vector for molecular property prediction; node-level (classification), edge-level (link prediction), and graph-level tasks each attach their own head.",
        "**Over-smoothing**: the normalized adjacency is a random-walk matrix, so after $L$ layers node features converge toward the stationary distribution and any two nodes' representations agree; mitigations: residuals/JKNet, DropEdge, limiting depth.",
        "**Edge features and PNA**: the MPNN function $f$ can consume edge features $e_{uv}$ (bond type, distance); PNA injects degree information explicitly via multiple aggregators plus a degree encoder, breaking the single-aggregator expressivity ceiling.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. MPNN 统一更新

记节点 $v$ 的邻居集 $\\mathcal{N}(v)$、边特征 $e_{uv}$，一般形式为

$$m_v^{(l+1)}=\\rho\\Big(\\big\\{\\!\\big\\{\\, f\\big(h_u^{(l)},h_v^{(l)},e_{uv}\\big):u\\in\\mathcal{N}(v)\\big\\}\\!\\big\\}\\Big),\\qquad h_v^{(l+1)}=\\gamma\\Big(h_v^{(l)},m_v^{(l+1)}\\Big)$$

$\\{\\!\\{\\cdot\\}\\!\\}$ 表示多重集合。$\\rho$ 必须置换不变（GCN 取带权 sum，GraphSAGE 取 mean/max，GAT 取注意力 sum，GIN 取 sum），$f,\\gamma$ 取 MLP。

### 2. GCN 层与对称归一化

邻接矩阵 $A$，加自环 $\\tilde{A}=A+I$，度矩阵 $\\tilde{D}_{ii}=\\sum_j\\tilde{A}_{ij}$，一层 GCN：

$$H'=\\sigma\\big(\\tilde{D}^{-1/2}\\tilde{A}\\tilde{D}^{-1/2}H\\Theta\\big)$$

逐项展开（$\\hat{\\cdot}$ 表示行归一）：

$$h_v^{\\prime}=\\sigma\\Big(\\sum_{u\\in\\tilde{\\mathcal{N}}(v)}\\frac{1}{\\sqrt{\\tilde{d}_v\\tilde{d}_u}}\\,h_u\\Theta\\Big)$$

系数 $1/\\sqrt{\\tilde{d}_v\\tilde{d}_u}$ 可拆成两半：$1/\\sqrt{\\tilde{d}_u}$ 防「大 V」的原始特征量级淹没邻居，$1/\\sqrt{\\tilde{d}_v}$ 防高度数节点把自身更新撑爆——对称形式还是 $\\tilde{D}^{-1/2}\\tilde{A}\\tilde{D}^{-1/2}$ 这一相似变换使传播矩阵特征值落在 $[-1,1]$，谱上稳定。

### 3. 过平滑 = 随机游走向平稳分布收敛

把 $P=\\tilde{D}^{-1}\\tilde{A}$ 看作带惰性随机游走的转移矩阵，$L$ 层线性传播近似

$$H^{(L)}\\approx P^{L}H^{(0)}\\Theta^{L}$$

遍历图上 $P^{L}\\to\\Pi$（各行趋于平稳分布 $\\pi$），故 $P^LH^{(0)}$ 的每一行都趋于同一个向量 $\\sum_u\\pi_uh_u$：任意两节点特征的余弦相似度趋于 1，分类器再也分不开。这就是「深度 GNN 表征塌缩」的谱/概率解读，也解释了为什么残差与跳连（JKNet）能续命。

### 4. GIN 与单射聚合

GIN 层：

$$h_v^{(l+1)}=\\mathrm{MLP}\\Big((1+\\varepsilon)h_v^{(l)}+\\sum_{u\\in\\mathcal{N}(v)}h_u^{(l)}\\Big)$$

表达力核心是聚合函数的**单射性**：Xu 等证明若 $\\mathrm{sum}$ 后的映射能区分不同大小的多重集合（如 $\\{h_a\\}$ 与 $\\{h_a,h_a\\}$），则可模拟 1-WL 检验。mean 做不到——$\\mathrm{mean}(\\{h_a\\})=\\mathrm{mean}(\\{h_a,h_a\\})$ 抹掉了重数；sum 配合单射 MLP（单隐藏层即可近似）可恢复重数。故 GIN 的区分能力达「几乎必然与 Weisfeiler–Leman 同级」，为消息传递网络设定了理论上限。`,
      markdownEn: `### 1. The unified MPNN update

Let $\\mathcal{N}(v)$ be the neighbor set of node $v$ and $e_{uv}$ the edge features; the general form is

$$m_v^{(l+1)}=\\rho\\Big(\\big\\{\\!\\big\\{\\, f\\big(h_u^{(l)},h_v^{(l)},e_{uv}\\big):u\\in\\mathcal{N}(v)\\big\\}\\!\\big\\}\\Big),\\qquad h_v^{(l+1)}=\\gamma\\Big(h_v^{(l)},m_v^{(l+1)}\\Big)$$

where $\\{\\!\\{\\cdot\\}\\!\\}$ denotes a multiset. $\\rho$ must be permutation-invariant (GCN: weighted sum; GraphSAGE: mean/max; GAT: attention-weighted sum; GIN: sum), while $f,\\gamma$ are MLPs.

### 2. The GCN layer and symmetric normalization

With adjacency $A$, self-loops $\\tilde{A}=A+I$, and degree matrix $\\tilde{D}_{ii}=\\sum_j\\tilde{A}_{ij}$, one GCN layer reads

$$H'=\\sigma\\big(\\tilde{D}^{-1/2}\\tilde{A}\\tilde{D}^{-1/2}H\\Theta\\big)$$

Expanded entrywise:

$$h_v^{\\prime}=\\sigma\\Big(\\sum_{u\\in\\tilde{\\mathcal{N}}(v)}\\frac{1}{\\sqrt{\\tilde{d}_v\\tilde{d}_u}}\\,h_u\\Theta\\Big)$$

The weight $1/\\sqrt{\\tilde{d}_v\\tilde{d}_u}$ splits into two halves: $1/\\sqrt{\\tilde{d}_u}$ stops a high-degree hub's raw feature magnitude from swamping its neighbors, and $1/\\sqrt{\\tilde{d}_v}$ stops a high-degree receiver from blowing up its own update. The symmetric (similarity-transformed) form $\\tilde{D}^{-1/2}\\tilde{A}\\tilde{D}^{-1/2}$ also keeps the propagation matrix's eigenvalues in $[-1,1]$, ensuring spectral stability.

### 3. Over-smoothing as random-walk convergence

Interpreting $P=\\tilde{D}^{-1}\\tilde{A}$ as a lazy random-walk transition matrix, $L$ layers of linear propagation behave like

$$H^{(L)}\\approx P^{L}H^{(0)}\\Theta^{L}$$

On a connected graph $P^{L}\\to\\Pi$ whose rows all approach the stationary distribution $\\pi$, so every row of $P^LH^{(0)}$ tends to the same vector $\\sum_u\\pi_uh_u$: cosine similarity between any two node features goes to 1 and no classifier can separate them. This spectral/probabilistic reading is why residuals and jump connections (JKNet) keep deep GNNs alive.

### 4. GIN and injective aggregation

The GIN layer:

$$h_v^{(l+1)}=\\mathrm{MLP}\\Big((1+\\varepsilon)h_v^{(l)}+\\sum_{u\\in\\mathcal{N}(v)}h_u^{(l)}\\Big)$$

The expressivity core is **injectivity** of the aggregation: Xu et al. show that if the map after $\\mathrm{sum}$ can distinguish multisets of different sizes (say $\\{h_a\\}$ vs $\\{h_a,h_a\\}$), the network can simulate the 1-WL test. Mean fails — $\\mathrm{mean}(\\{h_a\\})=\\mathrm{mean}(\\{h_a,h_a\\})$ erases multiplicity — while sum with an injective MLP (one hidden layer suffices) recovers it. GIN therefore separates graphs "almost surely up to WL level", setting the theoretical ceiling for message-passing networks.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `画面中央是一张分子图：原子是彩色圆点，化学键是连线，节点颜色深浅表示特征向量的当前状态。

- 点击任意节点，它的 1 跳邻居亮起并把「消息」沿边流入中心节点：边旁实时显示消息值 $f(h_u,h_v,e_{uv})$，中心下方显示聚合后的 $m_v$——把聚合器在 sum / mean / max 之间切换，观察高度数节点下 sum 明显膨胀、mean 保持稳定；
- 逐层推进时可以看到颜色相似度的扩散：第 1 轮后节点更像局部邻域，第 2 轮像 2 跳子图，第 6 轮整张图颜色几乎一致——这就是**过平滑**的直观呈现；打开残差开关，相同轮数下颜色保留明显差异；
- 侧栏提供 GCN / SAGE / GAT / GIN 四个切换：GCN 显示固定的 $1/\\sqrt{d_ud_v}$ 边权，GAT 的边宽随注意力分数逐轮重排，GIN 显示 sum 聚合下「两个相同邻居」与「一个邻居」的嵌入差异。

把聚合器、深度与读出方式三组开关各拧一遍，你对「消息传递 = 置换不变聚合 + 共享更新」的理解会从公式落到手感上。`,
      markdownEn: `At the center sits a molecule: atoms are colored discs, bonds are edges, and each node's shade encodes its current feature vector.

- Click any node and its 1-hop neighbors light up, streaming "messages" along the edges into the center: each edge shows its message value $f(h_u,h_v,e_{uv})$ live, and the panel below the center shows the aggregated $m_v$ — toggle the aggregator between sum / mean / max and watch sum inflate around high-degree nodes while mean stays level;
- Step layer by layer to see color similarity spread: after round 1 nodes resemble their local neighborhood, after round 2 their 2-hop subgraph, and by round 6 the whole molecule is nearly one color — over-smoothing made visible. Flip on the residual switch and the same depth keeps the colors clearly distinct;
- A GCN / SAGE / GAT / GIN switcher on the side: GCN displays fixed $1/\\sqrt{d_ud_v}$ edge weights, GAT's edge widths reorder with attention scores round by round, and GIN shows how sum aggregation separates "two identical neighbors" from "one neighbor" in the embedding.

Toggle each of the three knob groups — aggregator, depth, and read-out — once, and "message passing = permutation-invariant aggregation plus a shared update" moves from formula to feel.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

def relu(z):
    return np.maximum(0.0, z)

def gcn_norm(A):
    """对称归一化 D^-1/2 A D^-1/2（含自环）"""
    A_hat = A + np.eye(A.shape[0])          # 加自环: 保留自身信息
    d = A_hat.sum(axis=1)                    # 度数向量
    dinv = np.diag(d ** -0.5)                # D^-1/2
    return dinv @ A_hat @ dinv

def gcn_layer(H, A_hat_norm, W, b):
    """一层 GCN: H' = relu(Â H W + b)，节点无序、靠矩阵乘法批量传播"""
    return relu(A_hat_norm @ H @ W + b)

# --- 玩具分子: 乙醇样式的 7 原子小图 ---
#   C0 - C1 - O2
#   |     
#  H3 H4 H5(连C1)  H6(连O2)
A = np.zeros((7, 7))
for u, v in [(0, 1), (1, 2), (0, 3), (0, 4), (1, 5), (2, 6)]:
    A[u, v] = A[v, u] = 1.0                 # 无向边

# 原子独热特征: [C, O, H]
feat = {0: [1, 0, 0], 1: [1, 0, 0], 2: [0, 1, 0],
        3: [0, 0, 1], 4: [0, 0, 1], 5: [0, 0, 1], 6: [0, 0, 1]}
H = np.array([feat[i] for i in range(7)], dtype=float)

A_hat = gcn_norm(A)
print("归一化邻接 (行和:", np.round(A_hat.sum(axis=1), 2), ")")
print(np.round(A_hat, 2))

rng = np.random.default_rng(0)
W1, b1 = rng.normal(0, .3, (3, 8)), np.zeros(8)
W2, b2 = rng.normal(0, .3, (8, 8)), np.zeros(8)

h1 = gcn_layer(H, A_hat, W1, b1)            # 第 1 层: 1 跳邻域
h2 = gcn_layer(h1, A_hat, W2, b2)           # 第 2 层: 2 跳邻域
print("氧原子(O2)的 2 跳嵌入:")
print(np.round(h2[2], 3))

# READOUT: 图级向量 = 节点均值, 用于分子级预测
g = h2.mean(axis=0)
print("图嵌入维度:", g.shape)
\`\`\`

> 实际项目用 \`PyG（torch_geometric）\` 的 \`GCNConv\`/\`GATConv\`/\`GINEConv\` 或 \`DGL\`；大规模图用 GraphSAGE 邻居采样 + MiniBatch；分子任务几乎总是边特征消息（\`MessagePassing\` 基类 + \`edge_attr\`），并配合 \`global_add_pool\` 做 READOUT。`,
      markdownEn: `\`\`\`python
import numpy as np

def relu(z):
    return np.maximum(0.0, z)

def gcn_norm(A):
    """symmetric normalization D^-1/2 A D^-1/2 (with self-loops)"""
    A_hat = A + np.eye(A.shape[0])          # add self-loops: keep self information
    d = A_hat.sum(axis=1)                    # degree vector
    dinv = np.diag(d ** -0.5)                # D^-1/2
    return dinv @ A_hat @ dinv

def gcn_layer(H, A_hat_norm, W, b):
    """one GCN layer: H' = relu(Â H W + b); nodes are unordered, propagated in batch by matmul"""
    return relu(A_hat_norm @ H @ W + b)

# --- toy molecule: an ethanol-like 7-atom graph ---
#   C0 - C1 - O2
#   |
#  H3 H4 H5(on C1)  H6(on O2)
A = np.zeros((7, 7))
for u, v in [(0, 1), (1, 2), (0, 3), (0, 4), (1, 5), (2, 6)]:
    A[u, v] = A[v, u] = 1.0                 # undirected edges

# one-hot atom features: [C, O, H]
feat = {0: [1, 0, 0], 1: [1, 0, 0], 2: [0, 1, 0],
        3: [0, 0, 1], 4: [0, 0, 1], 5: [0, 0, 1], 6: [0, 0, 1]}
H = np.array([feat[i] for i in range(7)], dtype=float)

A_hat = gcn_norm(A)
print("normalized adjacency (row sums:", np.round(A_hat.sum(axis=1), 2), ")")
print(np.round(A_hat, 2))

rng = np.random.default_rng(0)
W1, b1 = rng.normal(0, .3, (3, 8)), np.zeros(8)
W2, b2 = rng.normal(0, .3, (8, 8)), np.zeros(8)

h1 = gcn_layer(H, A_hat, W1, b1)            # layer 1: 1-hop neighborhood
h2 = gcn_layer(h1, A_hat, W2, b2)           # layer 2: 2-hop neighborhood
print("2-hop embedding of the oxygen atom (O2):")
print(np.round(h2[2], 3))

# READOUT: graph vector = mean of node embeddings, for molecule-level prediction
g = h2.mean(axis=0)
print("graph embedding dim:", g.shape)
\`\`\`

> In real projects use \`GCNConv\`/\`GATConv\`/\`GINEConv\` from \`PyG (torch_geometric)\` or \`DGL\`; scale with GraphSAGE neighbor sampling plus mini-batches; molecular tasks almost always use edge-feature messages (the \`MessagePassing\` base class with \`edge_attr\`) and \`global_add_pool\` for READOUT.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **分子性质预测与药物发现**：AtomChem、MoleculeNet 基准上的 ADMET/活性预测是 GNN 的主战场；DimeNet、SchNet、Equiformer 等把几何与等变引入分子图，AlphaFold 的 Evoformer 模块内部同样是消息传递。
- **推荐系统**：Pinterest 的 PinSage、阿里、美团的「用户—商品」二部图 GNN 召回与排序，GraphSAGE 的采样归纳设计正是为亿级节点工业图谱而生。
- **组合优化与程序分析**：变量依赖图上的变量用途预测（变量使用预测）、电路布线、芯片布局优化（Google AlphaChip 用 RL+图网络）；编译器数据流图上的缺陷检测。
- **交通与物理仿真**：路网流量预测、GNN 学习粒子间相互作用以替代物理求解器（Interaction Networks 一脉）。
- **注意事项**：图级任务慎用 mean READOUT（会抹掉规模信息，如原子数），常用 sum + 虚拟节点；深度超过 4 层务必上残差；训练/验证划分若按节点随机切分且共享子图，会因过平滑与信息泄漏虚高，务必按连通分量划分。`,
      markdownEn: `- **Molecular property prediction and drug discovery**: ADMET and activity prediction on the MoleculeNet benchmarks are GNNs' home turf; DimeNet, SchNet, and Equiformer bring geometry and equivariance into molecular graphs, and AlphaFold's Evoformer is internally message passing as well.
- **Recommender systems**: Pinterest's PinSage and the user–item bipartite GNN recall/ranking stacks at Alibaba and Meituan — GraphSAGE's sampled, inductive design was built precisely for billion-node industrial graphs.
- **Combinatorial optimization and program analysis**: variable-use prediction on dependency graphs, circuit routing, chip placement (Google's AlphaChip pairs RL with graph networks), and bug detection on compiler dataflow graphs.
- **Transportation and physical simulation**: road-network traffic forecasting, and GNNs learning particle interactions to replace physics solvers (the Interaction Networks lineage).
- **Caveats**: avoid plain mean READOUT for graph-level tasks (it erases size, e.g., atom count) — prefer sum plus a virtual node; any network deeper than 4 layers needs residuals; splitting train/validation randomly by node when subgraphs overlap inflates scores through information leakage and over-smoothing — split by connected component.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "gn-q1",
          question: "为什么卷积不能直接在图上运行？",
          options: [
            "因为图的节点太多，矩阵乘法太慢",
            "因为节点邻居没有天然顺序、数目还不固定，固定坐标的卷积核失去含义",
            "因为图没有特征",
            "因为图都是二分图",
          ],
          correctIndex: 1,
          explanation:
            "卷积核建立在“每个位置邻居的排列固定”这一网格假设上。图中邻居是置换任意的变度集合，交换编号会改变固定坐标滤波器的语义，所以必须用置换不变的聚合替代卷积。",
        },
        {
          id: "gn-q2",
          question: "GCN 归一化项 1/sqrt(d_v·d_u) 的作用是什么？",
          options: [
            "随机采样邻居以降低计算量",
            "分别控制发送方与接收方的度数影响，防止高度数节点支配更新，并使传播矩阵谱半径有界",
            "给节点嵌入做 L2 归一化",
            "在层间插入 Dropout",
          ],
          correctIndex: 1,
          explanation:
            "该系数拆成 1/sqrt(d_u) 与 1/sqrt(d_v) 两半，分别抑制大度数发送方与接收方的量级；对称归一化还是相似变换，使特征值落在 [-1,1]，传播稳定。采样是 GraphSAGE 的做法，不属于 GCN 归一化。",
        },
        {
          id: "gn-q3",
          question: "关于过平滑（over-smoothing），下列哪项正确？",
          options: [
            "它指训练损失不降，应加大学习率解决",
            "归一化邻接相当于随机游走，连乘后节点特征向共同平稳分布收敛，表征塌缩；应限制深度或加残差/跳连",
            "它只在有向图上出现",
            "加大隐层维度即可消除",
          ],
          correctIndex: 1,
          explanation:
            "P = D^-1 A 是带惰性的随机游走转移矩阵，P^L 各行趋于平稳分布，故多层传播后任意节点特征余弦相似趋近 1，分类失效。缓解手段是残差、JKNet、DropEdge 与控制层数，加宽并不能阻止分布收敛。",
        },
      ],
      quizEn: [
        {
          id: "gn-q1",
          question: "Why can't convolution simply be applied on graphs?",
          options: [
            "Because graphs have too many nodes for the matmul to be fast",
            "Because a node's neighbors have no canonical order and a variable count, so fixed-coordinate kernels lose their meaning",
            "Because graphs have no features",
            "Because all graphs are bipartite",
          ],
          correctIndex: 1,
          explanation:
            "Kernels rest on the grid assumption that every position has neighbors in a fixed arrangement. In a graph, neighbors form a permutation-arbitrary, variable-degree set, so renumbering them changes a fixed-coordinate filter's semantics — permutation-invariant aggregation must replace convolution.",
        },
        {
          id: "gn-q2",
          question: "What does the GCN normalization term 1/sqrt(d_v·d_u) do?",
          options: [
            "Randomly samples neighbors to cut computation",
            "Separately tempers the sender's and receiver's degrees so hubs cannot dominate updates, and bounds the propagation matrix's spectrum",
            "L2-normalizes the node embeddings",
            "Inserts Dropout between layers",
          ],
          correctIndex: 1,
          explanation:
            "The weight factors into 1/sqrt(d_u) and 1/sqrt(d_v), damping high-degree senders and receivers respectively; the symmetric form is a similarity transform whose eigenvalues lie in [-1,1], keeping propagation stable. Sampling belongs to GraphSAGE, not to GCN's normalization.",
        },
        {
          id: "gn-q3",
          question: "Which statement about over-smoothing is correct?",
          options: [
            "It means the training loss stalls; raise the learning rate",
            "The normalized adjacency acts as a random walk: after repeated propagation, node features converge toward a shared stationary distribution and representations collapse; limit depth or add residuals/jump connections",
            "It only occurs on directed graphs",
            "Widening the hidden dimension removes it",
          ],
          correctIndex: 1,
          explanation:
            "P = D^-1 A is a lazy random-walk transition matrix; rows of P^L approach the stationary distribution, so after many layers any two node features become nearly collinear and classification fails. Mitigations are residuals, JKNet, DropEdge, and keeping depth low — width does not stop distributional convergence.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "图数据的两个本质困难——邻居无序与变度——要求以置换不变的聚合 $\\rho(\\{\\!\\{\\cdot\\}\\!\\})$ 取代网格卷积与序列递归。",
        "MPNN 框架 $m_v=\\rho(\\{\\!\\{f(h_u,h_v,e_{uv})\\}\\!\\}),\\ h_v' = \\gamma(h_v,m_v)$ 统一了 GCN（对称归一化 sum）、GraphSAGE（采样 + 可学聚合）、GAT（注意力聚合）、GIN（sum + MLP）。",
        "GCN 层 $H'=\\sigma(\\tilde{D}^{-1/2}\\tilde{A}\\tilde{D}^{-1/2}H\\Theta)$ 是度开方加权的邻居平均；$L$ 层覆盖 $L$ 跳感受野。",
        "过平滑源于随机游走向平稳分布的收敛，深度通常止于 2–4 层，残差/JKNet/DropEdge 可续命；GIN 以 sum 的单射性触达 1-WL 表达力上限，PNA 用度编码器再进一步。",
        "三级任务对应三级输出：节点级直接用 $h_v$、边级对 $(h_u,h_v)$ 配对打分、图级经 READOUT 池化；分子、推荐、组合优化是三大落地场景。",
      ],
      itemsEn: [
        "Graph data's two essential difficulties — unordered, variable-degree neighbors — demand replacing grid convolution and sequence recursion with permutation-invariant aggregation $\\rho(\\{\\!\\{\\cdot\\}\\!\\})$.",
        "The MPNN framework $m_v=\\rho(\\{\\!\\{f(h_u,h_v,e_{uv})\\}\\!\\}),\\ h_v' = \\gamma(h_v,m_v)$ unifies GCN (symmetric-normalized sum), GraphSAGE (sampling + learnable aggregators), GAT (attention aggregation), and GIN (sum + MLP).",
        "The GCN layer $H'=\\sigma(\\tilde{D}^{-1/2}\\tilde{A}\\tilde{D}^{-1/2}H\\Theta)$ is a degree-square-root-weighted neighbor average; $L$ layers cover an $L$-hop receptive field.",
        "Over-smoothing comes from random-walk convergence to the stationary distribution — depth typically stops at 2–4 layers, with residuals/JKNet/DropEdge as life support; GIN reaches the 1-WL ceiling via sum's injectivity, and PNA pushes further with degree encoders.",
        "Three task levels map to three outputs: node-level uses $h_v$ directly, edge-level pairs $(h_u,h_v)$ for scoring, graph-level pools through READOUT; molecules, recommenders, and combinatorial optimization are the three flagship application areas.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "反向传播在图上沿稀疏雅可比照常成立；GCN 的传播矩阵与矩阵特征值/谱分析直接挂钩；GAT 的注意力与 Transformer 同源；等变网络课程把「聚合对何变换不变」推向群论表述，分子力场（e3nn、NequIP）正是消息传递 + 等变的产物；下一门课的 ViT 则展示了把注意力套在网格图（patch 序列）上的另一极。",
      markdownEn:
        "Backpropagation carries over to graphs unchanged through sparse Jacobians; the GCN propagation matrix ties directly to eigenvalues and spectral analysis; GAT's attention shares its blood with Transformers; the equivariant-networks course upgrades “which transforms aggregation is invariant to” into group-theoretic language, and molecular force fields (e3nn, NequIP) are message passing plus equivariance; the next course's ViT shows the opposite pole — attention bolted onto a grid graph of patch tokens.",
      relatedCourses: ["vit-equivariant", "backpropagation", "transformer"],
      relatedNodes: ["arch-equivariant", "arch-attention", "math-eigen", "math-matrix-multiplication", "dl-backprop"],
    },
  ],
};
