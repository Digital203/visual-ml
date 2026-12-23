import type { Course } from "@/lib/types";

export const multimodalCourse: Course = {
  slug: "multimodal",
  moduleId: "modern-ai",
  order: 507,
  title: "Multimodal Models",
  titleZh: "多模态模型",
  tagline: "让图像、语音、文本住进同一个表示空间",
  taglineEn: "Images, audio and text living in one representation space",
  description:
    "理解多模态智能的核心问题——如何把异构模态对齐到共享表示空间：CLIP 双塔与 InfoNCE 对比学习如何打通图文，视觉特征如何经 projector 变成大语言模型可读的「外来词」，LLaVA 式接法与任意分辨率怎么处理，理解与统一生成两条路线如何分化，以及原生多模态、评测基准与 Omni 全模态模型的 2025–2026 前沿。",
  descriptionEn:
    "Understand the central problem of multimodal intelligence — aligning heterogeneous modalities into a shared representation space: how CLIP's two towers and InfoNCE contrastive learning bridge images and text, how visual features become \"foreign words\" a large language model can read via a projector, how the LLaVA recipe and any-resolution handling work, how the understanding and unified-generation routes diverge, and where native multimodality, evaluation benchmarks, and omni models stood in 2025–2026.",
  difficulty: "advanced",
  estimatedMinutes: 40,
  nodeIds: ["ai-multimodal"],
  prerequisites: ["llm-overview", "vit-equivariant"],
  widgets: [],
  accent: "#cf3a6b",
  glyph: "⧉",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能写出 InfoNCE 损失 $-\\log\\frac{\\exp(s_{i,i}/\\tau)}{\\sum_j \\exp(s_{i,j}/\\tau)}$，解释温度 $\\tau$ 对难负样本梯度的调节作用。",
        "能完整描述 CLIP 双塔对比训练与 zero-shot 分类的用法，并指出其细粒度与计数/空间推理短板。",
        "能画出 LLaVA 式视觉语言模型的结构：ViT 视觉编码器 → projector → 拼进大语言模型输入序列，并说明各部件训练策略。",
        "理解任意分辨率（tiling、NaViT 式动态网格）的动机与做法，能区分「理解」与「统一生成」两条技术路线。",
        "了解 MMMU / MMBench 等评测口径、原生多模态训练与 GPT-4o/Gemini 式 Omni 模型的取舍。",
      ],
      itemsEn: [
        "Write the InfoNCE loss $-\\log\\frac{\\exp(s_{i,i}/\\tau)}{\\sum_j \\exp(s_{i,j}/\\tau)}$ and explain how the temperature $\\tau$ modulates gradient weight on hard negatives.",
        "Fully describe CLIP's two-tower contrastive training and zero-shot classification, and name its weaknesses in fine granularity, counting, and spatial reasoning.",
        "Draw the anatomy of an LLaVA-style vision-language model — ViT encoder → projector → spliced into the LLM's input sequence — and the training strategy for each part.",
        "Understand why any-resolution handling (tiling, NaViT-style dynamic grids) is needed and how it works; distinguish the understanding route from the unified-generation route.",
        "Know the MMMU / MMBench evaluation protocols, native multimodal training, and the trade-offs of GPT-4o / Gemini-style omni models.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要多模态模型？",
      markdown: `世界不是文本格式的。人类同时用视觉、听觉、语言理解环境，而纯文本训练的大语言模型再强，也只是一个**读过全部乐评却从未听过音乐**的评论家：它能背下「黄金时刻的光线柔和偏暖」，却看不到你随手拍的照片里曝光坏了三张图。要把语言模型变成能看、能听、能画、能操作的通用智能体，必须解决一个基础问题——**图像、音频、文本是几何结构完全不同的异构数据**：文本是一维离散 token 序列，图像是二维连续像素场，音频是一维高采样率波形。它们无法天然住进同一个向量空间。

多模态研究的第一块基石是**对齐（alignment）**：用海量弱监督配对数据（互联网上天然的「图 + 标题」）学习一个共享空间，让语义相近的图文靠得近、无关的离得远。CLIP 用 4 亿图文对与对比学习证明了这条路：不标一个类别，就得到能做 zero-shot 分类、图文检索、风格控制的通用编码器。这条「双塔 + 对比」的路线至今仍是几乎所有多模态系统的**视觉地基**。

第二块基石是**接入（grounding into an LLM）**：2023 年 LLaVA 展示了惊人的简洁方案——冻结的视觉编码器加一个随机初始化的投影层，把图像特征映射成大语言模型词嵌入空间里的「视觉 token」，与文字 token 拼成一条序列喂给现成的对话模型。视觉从此成了大语言模型的「一门外语」，而翻译器只是一个两层多层感知机。此后 MiniGPT-4、Qwen-VL、InternVL、GPT-4V 到 2025 年的 GPT-5、Gemini 2.5、Claude 全系把这条路线推向生产级。

第三条战线是**统一（unification）**：能不能一个模型既理解又生成？GPT-4o 的语音与图像输出、Gemini 的原生多模态、Emu3/Chameleon/Show-o 等开源探索表明趋势是**原生多模态**——从预训练起就在图文音混合流上训练，而非事后缝合。评测也随之升级：MMMU 考大学级跨学科图表理解，MMBench 系统度量感知与推理，MME、MathVista 各有侧重。看懂表示空间与对齐机制，是理解这一切的共同钥匙。`,
      markdownEn: `The world is not in text format. Humans perceive through vision, hearing, and language at once, while a pure-text large language model, however powerful, is a critic who **has read every music review yet never heard a note**: it can recite "golden-hour light is soft and warm" yet cannot see that three of your photos are blown out. Turning language models into general agents that see, hear, draw, and act requires solving one foundational problem — **images, audio, and text are heterogeneous data with utterly different geometry**: text is a one-dimensional discrete token sequence, images are two-dimensional continuous pixel fields, audio is a one-dimensional waveform sampled in the tens of kilohertz. They do not naturally share a vector space.

The first cornerstone of multimodal research is **alignment**: use massive weakly supervised pairs (the internet's natural "image + caption" deposits) to learn a shared space where similar image–text pairs draw near and unrelated ones drift apart. CLIP proved this path with 400 million pairs and contrastive learning: not a single annotated category, yet a general encoder for zero-shot classification, cross-modal retrieval, and style control. The "two towers + contrast" recipe remains the **visual foundation** of nearly every multimodal system today.

The second cornerstone is **grounding into an LLM**: in 2023 LLaVA demonstrated a startlingly simple scheme — a frozen vision encoder plus a randomly initialized projector mapping image features into "visual tokens" inside the LLM's word-embedding space, spliced with text tokens into one sequence fed to an off-the-shelf chat model. Vision became a "foreign language" of the LLM, and the translator was a two-layer MLP. MiniGPT-4, Qwen-VL, InternVL, and GPT-4V followed, and through 2025 the frontier models — GPT-5, Gemini 2.5, the whole Claude line — run production on this route.

The third front is **unification**: can one model both understand and generate? GPT-4o's speech and image output, Gemini's native multimodality, and open explorations like Emu3, Chameleon, and Show-o point toward **native multimodality** — training on mixed image-text-audio streams from pretraining onward instead of bolting modules together afterward. Evaluation upgraded in step: MMMU tests college-level cross-disciplinary chart understanding, MMBench measures perception and reasoning systematically, with MME and MathVista covering other angles. Understanding shared representation spaces and alignment is the master key to all of it.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `先建一个「联合国会场」的模型。文本代表说汉语，图像代表说英语，音频代表日语——**模态对齐**做的事，是在会场中央立一块共享白板，规定「凡表达同一件事的发言，写在白板同一区域」。CLIP 的做法粗暴有效：从互联网收 4 亿张「图片 + 配文」，训练两个塔把配对的图文投到白板同一点；为防模型作弊（全投到同一个点交差），每次从 batch 里取 $N$ 对，每张图片要在一整排文本中认出自己的那一条——认错的邻居就是「负样本」，被推远。这就是**对比学习**：正样本拉近、负样本推开，$N$ 越大、难题越多，学得越扎实。

对齐之后得到什么？**一个双语翻译器**。白板就是共享嵌入空间，任何一侧的编码都能到另一侧「问路」：拿一万张图的 embedding 与「一张 [类别] 的照片」的一千个模板文本 embedding 比相似度，就是 CLIP 的 zero-shot 分类。但它懂的是**整体语义**而非**细粒度组合**：分不清「左边的狗骑着右边的马」与反过来——因为训练只问「这张图和这句话般不般配」，从不逐物体逐关系核对。

第二步直觉：**给大语言模型发一本视觉词典**。大语言模型的世界里只有 token 序列。LLaVA 的洞察是——不必教大语言模型「看图」，只需把 ViT 输出的 patch 特征经一个小的 projector 映射到词嵌入空间附近，它们就成了「看得懂的外来词」：注意力对输入 token 一视同仁，文字与视觉 token 混在一条序列里照样彼此交互。投影层先冻结两端单独训练「学翻译」，再解冻让模型在图文指令数据上「用视觉对话」——先上词典课、再上会话课。

第三步直觉：**像素太贵，必须省着看**。512×512 图像按 14×14 切块已有 1300 多个视觉 token，粗暴缩放又会把文档小字糊成一团。于是有了 tiling（切子图分别编码再拼接）、动态分辨率（NaViT 按原生长宽比排 patch）与视觉 token 压缩。**统一生成**同理：要么接一个扩散头画像素，要么先用 VQ 把图像离散成「视觉词表」让模型照常「说」——把图像变成语言，自回归 machinery 照旧可用。`,
      markdownEn: `Start with the "United Nations floor" model. The text delegation speaks Mandarin, the image delegation English, the audio delegation Japanese. **Modality alignment** installs a shared whiteboard at the center of the floor and rules: "whatever utterances express the same thing get written to the same region." CLIP's method is blunt and effective: harvest 400 million "image + caption" pairs from the internet and train two towers (an image encoder, a text encoder) to drop matched pairs on the same whiteboard point. To stop the model cheating (dumping everything at one point and collecting a fee), each round takes $N$ pairs and every image must pick its own caption out of a whole row — the neighbors it miscalls become "negatives" and get shoved away. That is **contrastive learning**: pull positives together, push negatives apart; the bigger $N$ and the harder the confusions, the sturdier the learning.

What does alignment yield? **A bilingual dictionary.** The whiteboard is the shared embedding space, and either side can ask the other for directions: compare embeddings of ten thousand images against a thousand templated texts "a photo of a [class]" and you have CLIP's zero-shot classification. But it grasps **holistic semantics**, not **fine-grained composition**: it cannot tell "the dog on the left rides the horse on the right" from the reverse — because training only ever asked "do this image and this caption match?", never "check object by object, relation by relation".

Second insight: **hand the LLM a visual dictionary**. The LLM's world is a token sequence. LLaVA's insight: do not teach the LLM to "see" — just map the ViT's patch features through a tiny projector into the neighborhood of the word-embedding space, and they become "foreign words the LLM can read": attention treats all input tokens alike, so text and visual tokens mixed in one sequence interact just fine. Train the projector alone first, both ends frozen, to "learn translation", then unfreeze and let the model "converse with vision" on instruction data — vocabulary class before conversation class.

Third insight: **pixels are expensive; look sparingly**. A 512×512 image cut into 14×14 patches already costs 1300-plus visual tokens, and crude downscaling smears document fine print. Hence tiling (split into sub-images, encode each, concatenate), dynamic resolution (NaViT lays out patches at native aspect ratios), and visual-token compression. **Unified generation** follows the same logic: either attach a diffusion head to the LLM so it paints pixels, or first discretize images with VQ into a "visual vocabulary" so the model simply keeps "talking" — turn images into language and the autoregressive machinery applies unchanged.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**双塔模型（Two-tower / dual encoder）**：CLIP 结构——独立编码图像与文本到同一 $d$ 维空间，训练只依赖配对信号，无需任何类别标注；推理时两塔分离，图像库可离线嵌入建索引。",
        "**对比学习（Contrastive learning）**：以 batch 内其他样本为负例的判别式训练，配对的 $(I_i, T_i)$ 是正样本；InfoNCE 把它变成「$N$ 选 1」的交叉熵。",
        "**温度 $\\tau$**：相似度分布的「旋钮」，小 $\\tau$ 放大差距、把梯度集中到最难的负样本上，对噪声标注更敏感；CLIP 训练中 $\\tau$ 本身作为可学习参数。",
        "**zero-shot 分类**：把类别名填入「a photo of a {}」等模板集，取与图像 embedding 最相似的文本为预测——把分类改写成检索，是表示学习的「无标签胜利」。",
        "**视觉编码器**：多模态系统的眼睛，早期统一用 CLIP ViT（ViT-L/14、OpenCLIP BigG 系），2025 年起前沿模型转向原生高分辨率、更大规模的自监督或对比视觉骨干（SigLIP 系、DINOv2 系互补）。",
        "**projector / connector**：视觉特征与语言词嵌入之间的桥梁，形式从两层 MLP（LLaVA）、Q-Former 查询瓶颈（BLIP-2）、到深残差网络与 cross-attention 适配器（Flamingo 系）；作用是把「视觉向量」翻译成「大语言模型词嵌入空间里的外来词」。",
        "**视觉 token**：图像 patch 特征投影后当作输入 token 与文本拼接，注意力天然跨模态交互；代价是序列膨胀，故有 pixel-shuffle 降采样、token 压缩、动态数量等省 token 手段。",
        "**LLaVA 式接法与训练配方**：冻结 ViT 与大语言模型只训 projector（对齐预热）→ 再在约 66.5 万条 GPT 生成的图文指令上微调（LLaVA-1.5 配方），后续版本逐步解冻视觉端；这是开源视觉对话模型的模板。",
        "**任意分辨率**：固定 336/448 输入让文档、图表、票据的小字失效。做法有 AnyRes/tiling（整图缩略 + 若干全分辨率 tile 拼视觉 token 串，LLaVA-NeXT、Qwen-VL 采用）、NaViT 原生动态分辨率、以及 2025 年主流的「无级分辨率 + 二维 RoPE/位置插入」。",
        "**统一理解与生成**：理解路线把图像「喂进」大语言模型；统一生成路线让一个模型既出文本又出像素，代表做法有扩散头（Emu3-Gen 之外，Janus/DeepSeek 系用专用理解/生成双编码器 + 自回归语义 token + 扩散解码）、以及 Chameleon/Show-o 的混合目标训练。",
        "**VQ / 视觉分词器**：把图像压成离散码本序列（VQ-VAE、VQGAN，及面向理解的 FSQ 变体），图像便拥有自己的「词表」，可像文本一样自回归预测；语义 token 与像素 token 的取舍是 2025 年统一模型的核心争论。",
        "**原生多模态与 Omni 模型**：预训练即混合图文音数据、共享单一 Transformer（Gemini 宣称原生多模态，GPT-4o 原生语音端到端，Qwen2.5-Omni、Moshi 覆盖实时全模态对话），取代「文本模型 + 外挂编码器」的缝合架构。",
        "**评测基准**：MMMU（大学水平图文多学科题）、MMBench（轮次选项与循环评估防偏置）、MME、MathVista/ChartQA（图表数学）、BLINK（视觉推理）、以及 2025 年更防数据污染的 VLMs-Rank、CharXiv、OmniBench 等；音频侧有 AudioBench 与语音翻译、实时对话评测。",
      ],
      itemsEn: [
        "**Two-tower (dual encoder)**: the CLIP architecture — image and text encoded independently into one $d$-dimensional space, training needing only pairing signals and zero category labels; at inference the towers separate, so an image gallery can be embedded and indexed offline.",
        "**Contrastive learning**: discriminative training using the rest of the batch as negatives, with matched $(I_i, T_i)$ as positives; InfoNCE recasts it as \"pick 1 of $N$\" cross-entropy.",
        "**Temperature $\\tau$**: the knob on the similarity distribution — small $\\tau$ amplifies gaps and concentrates gradient on the hardest negatives, at the cost of sensitivity to noisy labels; CLIP learns $\\tau$ as a parameter.",
        "**Zero-shot classification**: fill class names into templates like \"a photo of a {}\" and pick the text closest to the image embedding — classification rewritten as retrieval, representation learning's \"unlabeled victory\".",
        "**Vision encoders**: the eyes of multimodal systems. Early models standardized on CLIP ViT (ViT-L/14, the OpenCLIP BigG line); since 2025 frontier models shift to native high-resolution, larger self-supervised or contrastive backbones (the SigLIP line, complemented by DINOv2).",
        "**Projector / connector**: the bridge between visual features and word embeddings — from a two-layer MLP (LLaVA) through the Q-Former query bottleneck (BLIP-2) to deep residual nets and cross-attention adapters (the Flamingo line); it translates \"vision vectors\" into \"foreign words inside the LLM's embedding space\".",
        "**Visual tokens**: projected patch features appended to the text sequence as input tokens, letting attention interact across modalities natively; the price is sequence blow-up, hence pixel-shuffle downsampling, token compression, and adaptive token counts.",
        "**The LLaVA recipe**: freeze ViT and LLM, train only the projector (alignment warm-up) → fine-tune on roughly 665K GPT-generated image–text instruction pairs (the LLaVA-1.5 recipe); later versions gradually unfreeze the vision side — the template for open-source visual chat models.",
        "**Any resolution**: fixed 336/448 inputs destroy the fine print of documents, charts, and receipts. Solutions: AnyRes/tiling (a downscaled whole image plus full-resolution tiles concatenated as visual tokens — LLaVA-NeXT, Qwen-VL), NaViT-style native dynamic resolution, and the 2025 mainstream of no-level resolution control with 2-D RoPE or position interpolation.",
        "**Unified understanding and generation**: the understanding route feeds images into an LLM; the unified-generation route outputs both text and pixels, via diffusion heads, Janus/DeepSeek-style decoupled encoders (separate understanding and vision encoders with autoregressive semantic tokens plus a diffusion decoder), and Chameleon/Show-o mixed-objective training.",
        "**VQ / visual tokenizers**: compress images into discrete codebook sequences (VQ-VAE, VQGAN, and FSQ variants tuned for semantics), giving images their own \"vocabulary\" predictable autoregressively like text; the trade-off between semantic and pixel tokens is the central debate in 2025 unified models.",
        "**Native multimodality and omni models**: mix image-text-audio streams from pretraining inside a single shared Transformer (Gemini claims native multimodality, GPT-4o does end-to-end native speech, Qwen2.5-Omni and Moshi cover real-time full-duplex dialogue), replacing the \"text model plus bolted-on encoders\" stitched architecture.",
        "**Benchmarks**: MMMU (college-level cross-disciplinary image–text problems), MMBench (rotating options and circular evaluation against bias), MME, MathVista/ChartQA (charts and math), BLINK (visual reasoning), plus contamination-resistant 2025 suites like VLMs-Rank, CharXiv, and OmniBench; on audio, AudioBench plus speech-translation and real-time dialogue evaluations.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. InfoNCE：把对齐变成「N 选 1」

一个 batch 有 $N$ 对图文，经两塔编码并 L2 归一化得图像向量 $I_i$ 与文本向量 $T_i$，相似度 $s_{ij}=I_i \\cdot T_j$（归一化后点积即余弦）。第 $i$ 张图要在 $N$ 段文本里认出自己的配文，交叉熵即 InfoNCE：

$$\\mathcal{L}_i = -\\log \\frac{\\exp(s_{i,i}/\\tau)}{\\sum_{j=1}^{N} \\exp(s_{i,j}/\\tau)}$$

CLIP 对称地把第 $i$ 段文本认图的损失一并计入，$\\mathcal{L}=\\frac{1}{2}(\\mathcal{L}^{I \\to T} + \\mathcal{L}^{T \\to I})$，两边共享同一个相似度矩阵。这与词表上的分类一模一样：正样本是「正确类别」，负样本是 batch 里其他 $N-1$ 个——CLIP 用 $N=32768$ 的巨大 batch 保证负例足够丰富。

### 2. 温度 $\\tau$：负样本的梯度分配器

对负样本 $j \\ne i$，损失关于相似度 $s_{i,j}$ 的梯度为

$$\\frac{\\partial \\mathcal{L}_i}{\\partial s_{i,j}} = \\frac{1}{\\tau}\\,\\frac{\\exp(s_{i,j}/\\tau)}{\\sum_k \\exp(s_{i,k}/\\tau)} = \\frac{1}{\\tau}\\,p_j$$

 softmax 权重 $p_j$ 把梯度预算分给各负样本：$\\tau$ 小，分布尖锐，梯度几乎全砸在**最像的错配**（难负样本）上，表征更精细但容易被噪声标注带偏；$\\tau$ 大则均匀用力，训练宽容。InfoNCE 可证明是互信息下界的估计 $\\mathcal{L} \\ge \\log N - I(I;T)/\\tau$ 一类形式，负例越多（$N$ 越大）下界越紧——这解释了大 batch 与内存银行（MoCo 式）为何有效。

### 3. 从对比到生成：projector 的模态对齐作用

CLIP 给的是「平行空间」：图文各自编码、只在相似度上相遇。要让大语言模型**消费**视觉信息，必须把视觉特征搬进语言模型的输入流。设 ViT 输出 $V \\in \\mathbb{R}^{n \\times d_v}$，projector $f_\\phi$（MLP 或交叉注意力）把它变成 $H_v = f_\\phi(V) \\in \\mathbb{R}^{n \\times d_L}$，与文本 token 嵌入 $H_t$ 拼接：

$$X = \\mathrm{concat}(H_v, H_t) \\in \\mathbb{R}^{(n+m) \\times d_L}$$

训练目标仍是自回归交叉熵，只是条件多了视觉前缀：$\\mathcal{L} = -\\sum_k \\log p_\\theta(x_k \\mid X_{<k})$。第一阶段的对齐预热本质上在解 $\\min_\\phi \\mathbb{E}\\|f_\\phi(V) - E_{\\text{word}}(\\text{caption})\\|^2$ 或其对比松弛——让视觉 token 落在词嵌入空间的「语义正确区域」，大语言模型 pretrained 的注意力机制才认得它们。projector 是瓶颈也是保险丝：它够浅，不破坏两端已有能力；它够表达，能把视觉几何扭成语言几何。

### 4. 任意分辨率的 token 预算

设原图分辨率 $W \\times H$，patch 边长 $p$，则视觉 token 数 $n = \\frac{W H}{p^2}$：4K 图像在 $p=14$ 下超过 4 万个 token，直接爆上下文。tiling 方案把图切成 $K$ 个全局视图加局部 tile，token 数变为受控的 $n' \\approx (K+1)\\frac{S^2}{p^2}$；位置编码必须携带二维结构——把 RoPE 拆成行列两轴（Qwen-VL 的 M-RoPE、LLaVA 系的任意分辨率位置插值），让大语言模型能从 token 序列还原「这块在图的左上角」。视觉 token 压缩（pixel-shuffle 合并相邻 patch、按查询重要度丢弃）则在预算与保真之间继续找平衡。`,
      markdownEn: `### 1. InfoNCE: alignment as "pick 1 of N"

A batch holds $N$ image–text pairs; the two towers encode and L2-normalize them into image vectors $I_i$ and text vectors $T_i$, with similarity $s_{ij}=I_i \\cdot T_j$ (dot product of unit vectors, i.e., cosine). Image $i$ must find its caption among $N$ texts, so the cross-entropy is InfoNCE:

$$\\mathcal{L}_i = -\\log \\frac{\\exp(s_{i,i}/\\tau)}{\\sum_{j=1}^{N} \\exp(s_{i,j}/\\tau)}$$

CLIP symmetrizes by adding the text-finds-image loss, $\\mathcal{L}=\\frac{1}{2}(\\mathcal{L}^{I \\to T} + \\mathcal{L}^{T \\to I})$, both directions sharing one similarity matrix. This is exactly classification over a vocabulary: the positive is the "correct class" and the negatives are the batch's other $N-1$ items — CLIP's enormous $N=32768$ batch keeps the negatives plentiful.

### 2. Temperature $\\tau$: the gradient allocator for negatives

For a negative $j \\ne i$, the loss gradient with respect to similarity $s_{i,j}$ is

$$\\frac{\\partial \\mathcal{L}_i}{\\partial s_{i,j}} = \\frac{1}{\\tau}\\,\\frac{\\exp(s_{i,j}/\\tau)}{\\sum_k \\exp(s_{i,k}/\\tau)} = \\frac{1}{\\tau}\\,p_j$$

so the softmax weight $p_j$ allocates the gradient budget across negatives: small $\\tau$ sharpens the distribution and dumps nearly all gradient on the **closest mismatches** (hard negatives), yielding finer representations but greater vulnerability to noisy labels; large $\\tau$ spreads effort evenly and trains forgivingly. InfoNCE is provably a mutual-information lower-bound estimator (of the form $\\mathcal{L} \\ge \\log N - I(I;T)/\\tau$): more negatives ($N$ larger) tighten the bound — the reason giant batches and memory banks (MoCo-style) work.

### 3. From contrast to conditioning: the projector's alignment role

CLIP yields "parallel spaces": images and texts encode separately and meet only in a similarity score. For an LLM to **consume** vision, visual features must be carried into the language model's input stream. Let the ViT output $V \\in \\mathbb{R}^{n \\times d_v}$; a projector $f_\\phi$ (MLP or cross-attention) maps it to $H_v = f_\\phi(V) \\in \\mathbb{R}^{n \\times d_L}$, concatenated with text token embeddings $H_t$:

$$X = \\mathrm{concat}(H_v, H_t) \\in \\mathbb{R}^{(n+m) \\times d_L}$$

The objective stays autoregressive cross-entropy, now conditioned on a visual prefix: $\\mathcal{L} = -\\sum_k \\log p_\\theta(x_k \\mid X_{<k})$. The alignment warm-up stage is effectively solving $\\min_\\phi \\mathbb{E}\\|f_\\phi(V) - E_{\\text{word}}(\\text{caption})\\|^2$ or a contrastive relaxation of it — placing visual tokens in the semantically correct region of word-embedding space so the LLM's pretrained attention recognizes them. The projector is both bottleneck and fuse: shallow enough not to disturb either side's competence, expressive enough to bend visual geometry into language geometry.

### 4. The token budget of any-resolution input

For an image of size $W \\times H$ and patch side $p$, the visual token count is $n = \\frac{W H}{p^2}$: a 4K photo exceeds 40,000 tokens at $p=14$, blowing the context window outright. Tiling splits the image into $K$ local tiles plus a global view, capping tokens at roughly $n' \\approx (K+1)\\frac{S^2}{p^2}$; positional encoding must then carry 2-D structure — RoPE split into row and column axes (Qwen-VL's M-RoPE, LLaVA-style position interpolation for arbitrary resolutions) — so the LLM can recover "this token sits at the image's top-left" from a flat sequence. Visual token compression (pixel-shuffle merging of neighboring patches, importance-based dropping) keeps balancing budget against fidelity.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `图解分三栏。左栏是 **CLIP 双塔与相似度矩阵**：一堆猫图、乐谱图、街景图进入图像塔，一段段配文进入文本塔，各自变成单位球面上的点；中间的 $N \\times N$ 相似度热力图对角线明亮（配对正确），训练动画会逐轮把对角点往一起拉、把同行同列的非对角点亮度压暗——「对角线越亮，模型越好」是 CLIP 最直观的体检表。拖动温度 $\\tau$ 滑杆可看到 softmax 行分布随 $\\tau$ 变小而尖峰化，旁注标出梯度质量如何流向最难负样本。

中栏是 **LLaVA 式流水线**：一张照片被 ViT 切成 patch 方阵，经 projector 变成一串彩色「视觉 token」方块，与灰色的文字 token 方块拼成同一条输入带，进入右侧的大语言模型；注意力视图里可以点开某个回答 token，看到它同时回看某个视觉 patch（「它在数那个红绿灯」）。「冻结/训练」开关切换两阶段配方：阶段一只有 projector 亮成暖色，阶段二大语言模型也亮起。

右栏是 **分辨率与 token 预算权衡**：一张文档图分别走「缩放至 336」与「tiling」两条路，前者小字糊成一团、视觉 token 恒定 576，后者清晰但 token 数随 tile 数线性上涨，下方曲线实时画出「token 数 vs 文字可读性」的帕累托前沿。`,
      markdownEn: `The diagram spans three panels. The left panel is **CLIP's two towers and the similarity matrix**: cat photos, sheet music, and street scenes flow into the image tower, captions into the text tower, each emerging as points on a unit sphere; the central $N \\times N$ similarity heatmap glows along the diagonal (correct pairs), and the training animation pulls diagonal points together round after round while dimming off-diagonal cells in the same rows and columns — "brighter diagonal, better model" is CLIP's most legible health chart. Dragging the temperature $\\tau$ slider sharpens the softmax rows as $\\tau$ shrinks, with an overlay showing gradient mass flowing toward the hardest negatives.

The middle panel is the **LLaVA-style pipeline**: a photo is cut into a patch grid by the ViT, converted by the projector into a string of colored "visual token" blocks, and joined with gray text-token blocks into one input strip feeding the LLM at right; in the attention view, clicking an answer token reveals it gazing back at a specific visual patch ("it's counting that traffic light"). A freeze/train switch toggles the two-stage recipe: stage one lights up only the projector in warm color, stage two ignites the LLM as well.

The right panel is the **resolution-versus-token-budget trade-off**: a document image takes two routes — downscale to 336 (fine print smears, visual tokens fixed at 576) versus tiling (crisp text, tokens climbing linearly with tile count) — while a curve below plots the "token count vs text readability" Pareto frontier live.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import torch
import torch.nn.functional as F

# ---------- 1) CLIP 式对比训练一步（含对称 InfoNCE） ----------
def clip_loss(img_emb, txt_emb, logit_scale):
    """img_emb/txt_emb: [N, d]，已 L2 归一化；logit_scale = 1/tau 可学习"""
    logits = logit_scale * img_emb @ txt_emb.T          # [N, N] 相似度矩阵
    labels = torch.arange(len(logits))                  # 对角线 = 正样本对
    loss_i2t = F.cross_entropy(logits, labels)          # 图找文
    loss_t2i = F.cross_entropy(logits.T, labels)        # 文找图
    return (loss_i2t + loss_t2i) / 2

N, d = 64, 512
torch.manual_seed(0)
img = F.normalize(torch.randn(N, d), dim=-1)            # 玩具：随机 embedding
txt = img + 0.5 * torch.randn(N, d)                     # 正样本=加了噪声的自身
txt = F.normalize(txt, dim=-1)
logit_scale = torch.nn.Parameter(torch.log(torch.tensor(1 / 0.07)))
print("对称 InfoNCE loss:", clip_loss(img, txt, logit_scale.exp()).item())

# ---------- 2) zero-shot 分类：对角线之外就是答案 ----------
classes = ["cat", "dog", "submarine"]
tmpl = ["a photo of a {}.", "a cropped photo of a {}."]  # 模板集成
# 真实场景：image_features = model.encode_image(...)
text_features = F.normalize(torch.randn(len(tmpl) * len(classes), d), dim=-1)
image_feature = F.normalize(torch.randn(1, d), dim=-1)
probs = (100.0 * image_feature @ text_features.T).softmax(dim=-1)
probs = probs.view(len(classes), len(tmpl)).mean(dim=1) # 模板取平均（CLIP 官方做法）
print("预测类别:", classes[int(probs.argmax())])

# ---------- 3) LLaVA 式 projector：视觉特征 -> 语言输入空间 ----------
class Projector(torch.nn.Module):
    def __init__(self, d_v=1024, d_L=4096):
        super().__init__()
        self.mlp = torch.nn.Sequential(                  # LLaVA-1.5：两层 MLP
            torch.nn.Linear(d_v, d_L), torch.nn.GELU(),
            torch.nn.Linear(d_L, d_L))
    def forward(self, v):                                # v: [B, n_patch, d_v]
        return self.mlp(v)                               # -> [B, n_patch, d_L]

vision_tokens = Projector()(torch.randn(2, 576, 1024))  # 2 张图各 576 个 patch
text_tokens = torch.randn(2, 32, 4096)                  # 32 个文字 token
inputs = torch.cat([vision_tokens, text_tokens], dim=1) # 视觉前缀 + 文本
print("拼给大语言模型的序列:", tuple(inputs.shape))       # (2, 608, 4096)
\`\`\`

> 实际训练用 \`open_clip\` / \`transformers.CLIPModel\`（对比学习需数万级 batch 与梯度累积/负例缓存），视觉语言模型用 \`LLaVA-NeXT\`、\`Qwen2.5-VL\` 的两阶段配方；注意温度在 CLIP 实现里是 \`logit_scale\`（初值 $1/0.07$，训练中 clamp 在 $1/0.01$ 内防爆炸），且推理时的 zero-shot 模板平均与温度共同决定校准质量。`,
      markdownEn: `\`\`\`python
import torch
import torch.nn.functional as F

# ---------- 1) One CLIP-style contrastive step (symmetric InfoNCE) ----------
def clip_loss(img_emb, txt_emb, logit_scale):
    """img_emb/txt_emb: [N, d], L2-normalized; logit_scale = 1/tau is learnable"""
    logits = logit_scale * img_emb @ txt_emb.T          # [N, N] similarity matrix
    labels = torch.arange(len(logits))                  # diagonal = positive pairs
    loss_i2t = F.cross_entropy(logits, labels)          # image finds its text
    loss_t2i = F.cross_entropy(logits.T, labels)        # text finds its image
    return (loss_i2t + loss_t2i) / 2

N, d = 64, 512
torch.manual_seed(0)
img = F.normalize(torch.randn(N, d), dim=-1)            # toy: random embeddings
txt = img + 0.5 * torch.randn(N, d)                     # positive = itself + noise
txt = F.normalize(txt, dim=-1)
logit_scale = torch.nn.Parameter(torch.log(torch.tensor(1 / 0.07)))
print("symmetric InfoNCE loss:", clip_loss(img, txt, logit_scale.exp()).item())

# ---------- 2) Zero-shot classification: the answer lives off the diagonal ----------
classes = ["cat", "dog", "submarine"]
tmpl = ["a photo of a {}.", "a cropped photo of a {}."]  # ensemble of templates
# In practice: image_features = model.encode_image(...)
text_features = F.normalize(torch.randn(len(tmpl) * len(classes), d), dim=-1)
image_feature = F.normalize(torch.randn(1, d), dim=-1)
probs = (100.0 * image_feature @ text_features.T).softmax(dim=-1)
probs = probs.view(len(classes), len(tmpl)).mean(dim=1) # average over templates (CLIP's official trick)
print("predicted class:", classes[int(probs.argmax())])

# ---------- 3) LLaVA-style projector: vision features -> language input space ----------
class Projector(torch.nn.Module):
    def __init__(self, d_v=1024, d_L=4096):
        super().__init__()
        self.mlp = torch.nn.Sequential(                  # LLaVA-1.5: two-layer MLP
            torch.nn.Linear(d_v, d_L), torch.nn.GELU(),
            torch.nn.Linear(d_L, d_L))
    def forward(self, v):                                # v: [B, n_patch, d_v]
        return self.mlp(v)                               # -> [B, n_patch, d_L]

vision_tokens = Projector()(torch.randn(2, 576, 1024))  # 2 images, 576 patches each
text_tokens = torch.randn(2, 32, 4096)                  # 32 text tokens
inputs = torch.cat([vision_tokens, text_tokens], dim=1) # visual prefix + text
print("sequence fed to the LLM:", tuple(inputs.shape))   # (2, 608, 4096)
\`\`\`

> Real training uses \`open_clip\` / \`transformers.CLIPModel\` (contrastive learning wants tens of thousands of negatives, via huge batches, gradient accumulation, or negative caching); vision-language models follow the two-stage recipes of \`LLaVA-NeXT\` or \`Qwen2.5-VL\`. Note that temperature appears in CLIP implementations as \`logit_scale\` (initialized to $1/0.07$ and clamped below $1/0.01$ to prevent blow-up), and at inference the zero-shot template ensemble and temperature jointly determine calibration quality.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **视觉助手与文档智能**：GPT-4o/Gemini/Claude/Qwen-VL 读票据、财报截图、仪表盘照片已成日常；「拍照解题」与图表问答（CharXiv、MathVista 赛道）依赖高分辨率 tiling 与二维位置编码，识别小字与坐标轴是硬指标。
- **图文检索与内容审核**：CLIP embedding 是电商图库搜索、以图搜图、推荐系统图像侧特征的默认底座；审核系统将违规样本存成向量，新规则只需补几条示例做 zero-shot 检索（「以例搜图」），不必重训分类器。
- **机器人与具身智能**：RT-2、π0 及各家 VLA（vision-language-action）模型把视觉语言模型的动作词表接上机械臂/人形机器人，「把桌上红色的杯子放进水槽」直接端到端出关节指令，网络规模预训练带来对未见物体的泛化。
- **自动驾驶与医疗影像**：多模态大模型开始承担场景理解与自然语言解释（谁抢行、为什么减速）；放射/病理领域用「影像 + 报告」对比预训练再让大模型出报告初稿，对齐思路与 CLIP 完全同构。
- **全模态实时交互**：GPT-4o Realtime、Gemini Live、Qwen2.5-Omni 支持边看屏幕边语音对话、可打断；工程要点是音频编码器（如 Whisper 系或原生音频 token）+ 时间戳对齐 + 流式解码，评测看 OmniBench/AudioBench 与延迟指标。
- **落地建议**：私有数据检索先上 SigLIP/CLIP 双塔（便宜、可缓存），需要细粒度问答再上视觉语言模型；小字与图表问题优先换高分辨率策略而非换更大模型；对幻觉敏感的场景让模型「先列看到的再回答」，用坐标/框监督（Grounding DINO 结合）提升空间可靠性。`,
      markdownEn: `- **Visual assistants and document intelligence**: GPT-4o/Gemini/Claude/Qwen-VL reading receipts, financial-report screenshots, and dashboard photos is routine; "photo a problem, get the solution" and chart question answering (the CharXiv, MathVista lanes) hinge on high-resolution tiling and 2-D positional encoding — legible fine print and axis labels are hard requirements.
- **Image-text retrieval and content moderation**: CLIP embeddings are the default substrate for e-commerce gallery search, search-by-image, and the image side of recommender features; moderation systems store flagged samples as vectors, so a new policy needs only a few examples for zero-shot retrieval ("search by example") instead of retraining a classifier.
- **Robotics and embodied AI**: RT-2, π0, and the various vision-language-action models wire a vision-language model's action vocabulary onto arms and humanoids, turning "put the red cup in the sink" directly into joint commands, with web-scale pretraining generalizing to unseen objects.
- **Autonomous driving and medical imaging**: multimodal large models take on scene understanding with natural-language explanations (who cut in, why we braked); radiology and pathology contrastively pretrain on "image + report" pairs, then let the LLM draft reports — the alignment recipe is isomorphic to CLIP's.
- **Full-duplex realtime interaction**: GPT-4o Realtime, Gemini Live, and Qwen2.5-Omni hold interruptible voice conversations while watching your screen; the engineering essentials are an audio encoder (Whisper-style or native audio tokens), timestamp alignment, and streaming decoding, evaluated with OmniBench/AudioBench plus latency metrics.
- **Deployment advice**: for private-data retrieval, start with a SigLIP/CLIP two-tower stack (cheap, cacheable) and only add a vision-language model when fine-grained Q&A demands it; for small-text and chart problems, upgrade the high-resolution strategy before upgrading model size; in hallucination-sensitive settings, make the model "list what it sees, then answer", and add grounding supervision (e.g., Grounding DINO boxes) to firm up spatial reliability.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "mm-q1",
          question: "CLIP 的 InfoNCE 训练中，负样本从哪里来？",
          options: [
            "需要人工标注一批「图像与文本不相关」的样本对",
            "同一 batch 内其他样本：每张图把其余 N−1 段文本当负例，文本方向对称同理",
            "从一个单独训练的判别器网络实时生成",
            "从预定义的类别列表中随机抽取",
          ],
          correctIndex: 1,
          explanation:
            "对比学习的负例完全免费：batch 内互为负样本，对角线为正。这也是 CLIP 追求超大 batch 的原因——负例越多，表示越精细，且全程不需要类别标签。",
        },
        {
          id: "mm-q2",
          question: "在 LLaVA 式视觉语言模型中，projector 的作用是什么？",
          options: [
            "把图像压缩成更小的分辨率以节省显存",
            "把视觉特征映射到大语言模型词嵌入空间，使图像成为模型可读的「视觉 token」",
            "替代位置编码，为图像提供二维位置信息",
            "对生成的文本做去噪与校对",
          ],
          correctIndex: 1,
          explanation:
            "projector 是模态之间的「翻译层」：视觉特征与词嵌入几何不同，必须先投影进语言模型的输入空间，自回归注意力才能跨模态工作。训练通常先冻结两端只训 projector，再整体微调。",
        },
        {
          id: "mm-q3",
          question: "关于对比学习中温度 τ 的作用，下列说法正确的是？",
          options: [
            "τ 越小，softmax 分布越尖锐，梯度越集中于最难的负样本，表征更精细但对噪声标注更敏感",
            "τ 越大，模型参数更新越快，等价于更大的学习率",
            "τ 决定图像被切成多少个 patch",
            "τ 只影响推理速度，不影响最终精度",
          ],
          correctIndex: 0,
          explanation:
            "温度是相似度分布的旋钮：梯度按 softmax 权重分给各负样本，小 τ 让「最像的错配」拿到几乎全部梯度。它常被实现为可学习的 logit_scale，并需要 clamp 防止发散。",
        },
      ],
      quizEn: [
        {
          id: "mm-q1",
          question: "In CLIP's InfoNCE training, where do the negative samples come from?",
          options: [
            "Human annotators labeling image–text pairs as unrelated",
            "The rest of the same batch: each image treats the other N−1 texts as negatives, and the text direction works symmetrically",
            "A separately trained discriminator network generating them on the fly",
            "Random draws from a predefined class list",
          ],
          correctIndex: 1,
          explanation:
            "Contrastive negatives are free: the batch supplies them, with the diagonal as positives. That is exactly why CLIP chases enormous batches — more negatives mean finer representations, all without a single class label.",
        },
        {
          id: "mm-q2",
          question: "In an LLaVA-style vision-language model, what does the projector do?",
          options: [
            "Compresses images to lower resolution to save VRAM",
            "Maps visual features into the LLM's word-embedding space so images become readable \"visual tokens\"",
            "Replaces positional encoding by giving images 2-D position information",
            "Post-processes generated text for grammar and spelling",
          ],
          correctIndex: 1,
          explanation:
            "The projector is the translation layer between modalities: visual features and word embeddings have different geometries, so features must be projected into the language model's input space before autoregressive attention can work across modalities. Training typically freezes both ends and trains only the projector first, then fine-tunes end to end.",
        },
        {
          id: "mm-q3",
          question: "Which statement about the temperature τ in contrastive learning is correct?",
          options: [
            "Smaller τ sharpens the softmax distribution and concentrates gradient on the hardest negatives, yielding finer representations but more sensitivity to label noise",
            "Larger τ makes the parameters update faster, equivalent to a larger learning rate",
            "τ determines how many patches an image is cut into",
            "τ only affects inference speed, not final accuracy",
          ],
          correctIndex: 0,
          explanation:
            "Temperature is a knob on the similarity distribution: gradient is allocated to negatives according to softmax weights, and a small τ hands nearly all of it to the closest mismatches. It is usually implemented as a learnable logit_scale and needs clamping to prevent divergence.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "多模态的第一问题是表示空间对齐：CLIP 用双塔 + 对称 InfoNCE $-\\log\\frac{\\exp(s_{i,i}/\\tau)}{\\sum_j \\exp(s_{i,j}/\\tau)}$ 在 4 亿图文对上学到共享空间，batch 内互为负例，温度 $\\tau$ 调节难负样本权重。",
        "zero-shot 分类把类别填进模板做检索，体现「表示即能力」；但整体语义强、组合推理弱（计数、空间关系是盲区）。",
        "LLaVA 范式：冻结 ViT + 训练 projector 把图像变成词嵌入空间的「外来词 token」，与文本拼接后注意力自由跨模态；两阶段配方（先对齐后指令微调）是开源模板。",
        "高分辨率靠 tiling / 动态分辨率 + 二维位置编码（M-RoPE）换取小字与图表能力，代价是视觉 token 预算；压缩策略在预算与保真间权衡。",
        "两条路线并进：理解侧走向原生多模态 / Omni（GPT-4o、Gemini、Qwen2.5-Omni 全模态实时对话），生成侧用 VQ 语义 token 或扩散头统一「看图说话」与「按话画图」；评测看 MMMU / MMBench 等。",
      ],
      itemsEn: [
        "The first problem of multimodality is aligning representation spaces: CLIP's two towers plus symmetric InfoNCE $-\\log\\frac{\\exp(s_{i,i}/\\tau)}{\\sum_j \\exp(s_{i,j}/\\tau)}$ on 400M image–text pairs yield a shared space, with the batch as negatives and temperature $\\tau$ tuning hard-negative weight.",
        "Zero-shot classification fills templates and retrieves, embodying \"representation is capability\"; yet it is strong on holistic semantics and weak on composition (counting and spatial relations are blind spots).",
        "The LLaVA paradigm: freeze the ViT, train a projector to turn images into \"foreign-word tokens\" inside word-embedding space, splice them with text, and let attention roam across modalities; the two-stage recipe (alignment warm-up, then instruction tuning) is the open-source template.",
        "High resolution comes from tiling / dynamic resolution plus 2-D positional encoding (M-RoPE) to earn fine print and chart skills, paid for in visual-token budget; compression strategies balance budget against fidelity.",
        "Two routes advance in parallel: understanding heads toward native multimodality and omni models (GPT-4o, Gemini, Qwen2.5-Omni real-time full-duplex), while generation unifies \"see and tell\" with \"tell and draw\" via VQ semantic tokens or diffusion heads; track progress with MMMU / MMBench and peers.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课直接消费两门先修课：视觉 Transformer 与等变网络给出 patch 化与二维位置编码的全部 machinery，大语言模型课程提供词嵌入空间与自回归解码的舞台；对比学习中的 softmax 与温度则与分词器课上的输出层同构。统一生成路线把扩散头与 VQ 分词器接上大语言模型，与「扩散模型」及下一门流匹配课程会师；而多模态预训练的数据配比与两阶段配方，正是「预训练与微调」课程思想在跨模态场景的复刻。",
      markdownEn:
        "This course spends the currency of its two prerequisites: the Vision Transformer and equivariant-networks course supplies all the machinery of patchification and 2-D positional encoding, the large-language-model course provides the word-embedding stage and autoregressive decoding, and the softmax-with-temperature of contrastive loss is isomorphic to the classifier head from the tokenization course. The unified-generation route bolts diffusion heads and VQ tokenizers onto LLMs, joining forces with the diffusion course and the next one on flow matching; and the data-mixture and two-stage recipes of multimodal pretraining are the pretraining-and-fine-tuning course's ideas restated across modalities.",
      relatedCourses: ["llm-overview", "diffusion", "transformer"],
      relatedNodes: ["ai-multimodal", "ai-llm", "ai-embeddings", "arch-vit", "arch-transformer", "ai-diffusion"],
    },
  ],
};
