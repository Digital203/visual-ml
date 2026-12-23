import type { Course } from "@/lib/types";

export const llmOverviewCourse: Course = {
  slug: "llm-overview",
  moduleId: "modern-ai",
  order: 501,
  title: "Large Language Models & Tokenization",
  titleZh: "大语言模型与分词",
  tagline: "把语言变成下一 token 预测",
  taglineEn: "Turning language into next-token prediction",
  description:
    "理解大语言模型的核心范式：decoder-only Transformer 的自回归下一 token 预测、BPE 等子词分词的原理与权衡、上下文窗口与 KV cache、缩放规律与涌现能力，以及 perplexity 等评估口径。",
  descriptionEn:
    "Understand the core paradigm of large language models: autoregressive next-token prediction with decoder-only Transformers, how and why BPE-style subword tokenization works, context windows and the KV cache, scaling laws and emergent abilities, and how we measure it all with perplexity.",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  nodeIds: ["ai-llm", "ai-tokenization"],
  prerequisites: ["transformer"],
  widgets: ["attention"],
  accent: "#cf3a6b",
  glyph: "≡",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能用自回归分解 $p(x)=\\prod_t p(x_t\\,|\\,x_{<t})$ 解释大语言模型在做什么，并写出对应的逐 token 交叉熵损失。",
        "理解 BPE/WordPiece/SentencePiece 子词分词的原理，能分析词表大小与序列长度的权衡及其对多语言公平性的影响。",
        "理解上下文窗口与 KV cache 的机制，能说明推理成本为何与生成长度和上下文长度相关。",
        "了解 Kaplan/Chinchilla 缩放规律、困惑度（perplexity）与 bit/char 的换算，以及涌现能力的争议。",
        "知道 in-context learning 是什么，为后续提示、检索与智能体课程埋下伏笔。",
      ],
      itemsEn: [
        "Explain what a large language model does via the autoregressive factorization $p(x)=\\prod_t p(x_t\\,|\\,x_{<t})$, and write down the matching token-level cross-entropy loss.",
        "Understand how BPE/WordPiece/SentencePiece subword tokenizers work and analyze the vocabulary-size vs sequence-length trade-off, including its effect on multilingual fairness.",
        "Understand context windows and the KV cache, and explain why inference cost depends on generation length and context length.",
        "Know the Kaplan/Chinchilla scaling laws, how perplexity converts to bits-per-character, and the controversy around emergent abilities.",
        "Know what in-context learning is — a teaser for the later prompting, retrieval, and agent courses.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要大语言模型？",
      markdown: `在 GPT 之前，NLP 是「一个任务一个模型」的手工作坊：翻译有翻译的统计模型，命名实体识别有专门的序列标注器，每个任务还要人工特征与标注数据。2018 年之后，「预训练 + 微调」证明了一个更朴素的生成式目标——**预测下一个词**——就能产出可迁移到几乎所有任务的通用表示；而 GPT-3 之后更进一步：**连微调都不要了**，把需求写成一段文本提示，模型直接生成答案。

今天无论叫 GPT-4o、Claude、Gemini、Llama 还是 DeepSeek，几乎所有主流大语言模型都是同一种结构：**decoder-only Transformer + 下一 token 预测**。翻译、写代码、解数学题、抽取信息、跟随指令，表面上五花八门的能力，在训练目标层面统统被归约为同一件事：给定前文，估计下一个子词 token 的概率分布。

这个归约的威力来自规模：当「预测下一 token」被放到几千亿参数与十几万亿 token 的量级上执行，模型必须隐式地学到语法、事实、格式、推理套路乃至世界知识，才能把损失压到足够低。于是语言建模这个看似平淡的目标，意外成了通向通用能力的路径。

要理解这条路径，必须先回答两个工程与理论上的前置问题：**文本如何变成 token**（分词），以及**这个概率模型如何规模化和评估**（架构、缩放律与困惑度）。这正是本课程的内容。`,
      markdownEn: `Before GPT, NLP was a cottage industry of "one model per task": translation had its own statistical models, named-entity recognition had its dedicated sequence labelers, and every task demanded hand-engineered features and labeled data. After 2018, "pretrain then fine-tune" showed that one humble generative objective — **predict the next word** — yields representations transferable to nearly every task; and from GPT-3 onward, even the fine-tuning was dropped: write the request as a text prompt and the model just generates the answer.

Today, whether it is called GPT-4o, Claude, Gemini, Llama, or DeepSeek, virtually every mainstream large language model is the same thing: **a decoder-only Transformer trained for next-token prediction**. Translation, coding, math, information extraction, instruction following — all these superficially different abilities reduce, at the level of the training objective, to one thing: estimate the probability distribution over the next subword token given the prefix.

The power of this reduction comes from scale: when "predict the next token" is executed at hundreds of billions of parameters and tens of trillions of tokens, a model must implicitly learn grammar, facts, formats, reasoning recipes, even world knowledge, just to drive the loss low. Language modeling, a seemingly bland objective, turned out to be an unlikely road to general capability.

To follow this road, two prerequisite questions must be answered first: **how text becomes tokens** (tokenization), and **how this probabilistic model scales and is evaluated** (architecture, scaling laws, perplexity). That is exactly what this course covers.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把大语言模型想象成一个**玩「接龙完形填空」的高手**。给它任意一段前文，它不「先理解句意再作答」，而是给出词表上几万个 token 的概率分布，按分布挑一个接上去，再把「前文 + 新 token」原样喂回给自己，如此循环。这就是**自回归生成**：一次只产出一个 token，但每个 token 都看得到全部历史。

三个层层递进的直觉：

1. **「预测下一 token」是「压缩」的另一个名字**。要压低「今天天气真___」的损失，模型不必理解天气；只要见过足够多类似文本，「好/不错/糟」的概率自然升高。极端地，如果预测得完美，模型等于把整个语料库「压缩」进了参数里（Shannon 视角：交叉熵越低，可压缩空间越大）。
2. **子词是字符与整词之间的折中**。词表若收录整词，「tokenization」和「tokenisation」各占一席，罕见词让词表爆炸；若逐字符切分，序列拉长近十倍，每个符号承载的信息又太少。BPE 从字符出发，把高频相邻对不断合并成「子词」：常见词独占一个 token，罕见词拆成若干子词——词表大小可控（GPT-4 的 o200k 约 20 万，Llama 约 12.8 万），而任何字符串都能表示。
3. **规模改变性质**。小模型只会复读局部模式；千亿级模型为了把交叉熵再压低一点，不得不学会模仿格式、遵守指令、做多步推理——因为这些模式确实能降低下一 token 的不确定性。于是「量变」在下游任务上表现为「质变」，这就是缩放规律与涌现能力讲的故事。`,
      markdownEn: `Picture a large language model as an expert at a **fill-in-the-blank word chain**. Given any prefix, it does not "comprehend the meaning and then answer"; it emits a probability distribution over tens of thousands of vocabulary tokens, samples one, appends it, feeds "prefix + new token" straight back into itself, and repeats. That is **autoregressive generation**: one token at a time, but every token sees the entire history.

Three intuitions, stacked:

1. **"Predict the next token" is just another name for compression.** To lower the loss on "the weather today is really ___", the model needn't understand weather; having seen enough text, "nice/nifty/awful" simply gets more probability. Taken to the extreme, a perfect predictor has "compressed" the whole corpus into its parameters (Shannon's view: lower cross-entropy means more compressibility).
2. **Subwords are the compromise between characters and whole words.** A vocabulary of whole words wastes slots on both "tokenization" and "tokenisation" and explodes on rare words; pure character splitting stretches sequences nearly tenfold and starves each symbol of information. BPE starts from characters and repeatedly merges the most frequent adjacent pairs into "subwords": common words own a single token while rare ones decompose — the vocabulary stays manageable (GPT-4's o200k has about 200K entries, Llama's about 128K) while every string remains expressible.
3. **Scale changes the nature of the game.** A small model parrots local patterns; to squeeze cross-entropy a bit lower, a hundred-billion-parameter model must learn to imitate formats, follow instructions, and chain reasoning steps — because those patterns genuinely reduce next-token uncertainty. "Quantitative change" then shows up downstream as "qualitative change": the story scaling laws and emergent abilities tell.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**仅解码器 Transformer（Decoder-only Transformer）**：只保留堆叠的因果自注意力 + FFN 块，每个位置仅能看到 $\\le t$ 的 token，逐层产出下一 token 的 logits，是当前 GPT/Claude/Llama/DeepSeek 的共同骨架。",
        "**自回归分解（Autoregressive factorization）**：整段文本的概率写成链式乘积 $p(x)=\\prod_{t=1}^{T} p_\\theta(x_t\\,|\\,x_{<t})$，模型只需学会条件分布 $p_\\theta$。",
        "**分词（Tokenization）**：文本与整数 id 序列的双向映射。BPE（GPT 系）、WordPiece（BERT 系）、SentencePiece/unigram（Llama、T5 系）是三大主流，本质都是子词切分。",
        "**字节级 BPE（Byte-level BPE）**：以 256 个 UTF-8 字节为初始字母表，任意文本都可编码、永不「未知词」；代价是中文等常按多字节切分，1 个汉字常占 1–2 个 token。",
        "**词表权衡（Vocab trade-off）**：词表越大，单条文本 token 越少（推理越快）、但 embedding 与 softmax 输出层越大、低频 token 训练越不充分，多语言公平性也随语料配比变化。",
        "**上下文窗口（Context window）**：一次前向能容纳的最大 token 数，受位置编码方案（RoPE 及其外推、YaRN）与显存约束；长上下文训练常用稀疏/线性注意力或环形注意力降本。",
        "**KV cache**：自回归解码时缓存历史 token 的 Key/Value 张量，避免每步重算前缀；其大小 $\\propto$ 层数 × KV 头数 × 头维 × 序列长，是长上下文推理的显存大头，衍生出 MQA/GQA、KV 量化、滑动窗口等优化。",
        "**缩放规律（Scaling laws）**：损失随参数量 $N$、数据量 $D$、算力 $C$ 呈幂律下降；Chinchilla 结论指出同等算力下 $N$ 与 $D$ 应约按 1:20 比例同步放大。",
        "**涌现能力（Emergent abilities）**：某些能力（多位算术、指令跟随）随规模「突然」跨过可用阈值；但 Schaeffer 等指出很多「涌现」是度量方式不连续造成的假象，能力本身可能是平滑的。",
        "**上下文学习（In-context learning）**：不更新任何权重，仅在提示里给几个示例，模型就能执行新任务——为大语言模型时代「提示即编程」埋下伏笔。",
      ],
      itemsEn: [
        "**Decoder-only Transformer**: stacks of causal self-attention + FFN blocks where each position may only attend to tokens $\\le t$; each layer feeds logits for the next token. The shared skeleton of today's GPT, Claude, Llama, and DeepSeek models.",
        "**Autoregressive factorization**: the probability of a text as a chain product $p(x)=\\prod_{t=1}^{T} p_\\theta(x_t\\,|\\,x_{<t})$; the model only needs to learn the conditional $p_\\theta$.",
        "**Tokenization**: a two-way map between text and sequences of integer ids. BPE (GPT family), WordPiece (BERT family), and SentencePiece/unigram (Llama, T5 family) are the three main families — all subword segmentation at heart.",
        "**Byte-level BPE**: takes the 256 UTF-8 bytes as the base alphabet, so any text encodes and there is never an unknown word; the price is that scripts like Chinese often split across bytes, with one character typically costing 1–2 tokens.",
        "**Vocab trade-off**: a larger vocabulary means fewer tokens per text (faster inference) but bigger embedding/softmax layers, undertrained low-frequency entries, and multilingual fairness that shifts with corpus mixtures.",
        "**Context window**: the maximum number of tokens one forward pass can hold, bounded by the positional-encoding scheme (RoPE and its extrapolations, YaRN) and by memory; long-context training often uses sparse/linear attention or ring attention to cut cost.",
        "**KV cache**: during decoding, cache the Key/Value tensors of past tokens so the prefix is never recomputed; its size goes as layers × KV heads × head-dim × sequence length — the dominant memory cost of long-context serving, motivating MQA/GQA, KV quantization, and sliding windows.",
        "**Scaling laws**: the loss falls as a power law in parameter count $N$, data $D$, and compute $C$; the Chinchilla result says that at fixed compute, $N$ and $D$ should grow together at roughly a 1:20 tokens-per-parameter ratio.",
        "**Emergent abilities**: some skills (multi-digit arithmetic, instruction following) appear to cross a usable threshold \"suddenly\" with scale; Schaeffer et al. showed many such \"emergences\" are artifacts of discontinuous metrics, while the underlying competence may improve smoothly.",
        "**In-context learning**: with no weight updates at all, a few examples in the prompt let the model perform a new task — the seed of \"prompting as programming\" in the LLM era.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 自回归链式分解

任何联合分布都能按链式法则精确分解（不做任何独立性假设）：

$$p(x_1, x_2, \\dots, x_T) = \\prod_{t=1}^{T} p(x_t \\mid x_1, \\dots, x_{t-1})$$

大语言模型用参数化网络 $p_\\theta(x_t \\mid x_{<t})$ 逐位近似这些条件分布。因果掩码保证一次前向同时算出所有位置的条件分布，训练时不必逐步循环。分解顺序固定为从左到右，这是「自回归」一词的来源。

### 2. 下一 token 交叉熵损失

对训练语料中的一个片段，最大化对数似然等价于最小化逐 token 交叉熵：

$$\\mathcal{L}(\\theta) = -\\frac{1}{T}\\sum_{t=1}^{T} \\log p_\\theta(x_t \\mid x_{<t})$$

每个位置上是「真实 token 的 one-hot 分布」与「模型 softmax 输出」之间的交叉熵。它的期望值就是语料的**每 token 熵**：模型不可能低于真实语言的熵率，训练即逼近这条下界。

### 3. BPE 合并算法

BPE 把「训练分词器」变成一个贪心计数问题：

1. 以字符（或字节）为初始符号，统计语料中每个词的出现频次；
2. 统计所有相邻符号对的频次，取频次最高者合并为新符号，加入词表；
3. 重复第 2 步，直到词表达到目标大小（或达到最小频次阈值）；
4. 编码新文本时，按学习到的合并优先级（rank）反复应用最高优先级合并。

WordPiece 用「按语料频率切分后使似然最大」代替频次贪心；unigram 则从大词表出发按子词损失逐步剪枝。三者目标一致：让高频序列短、词表可负担。

### 4. 困惑度与 bit/char

把平均交叉熵 $\\mathcal{L}$（以 2 为底）取指数即得**困惑度**：

$$\\mathrm{PPL} = e^{\\mathcal{L}} \\quad\\text{（自然对数时）},\\qquad \\mathrm{PPL} = 2^{\\mathcal{L}_{\\log_2}}$$

直觉是「模型在每一步有效犹豫的选项数」。换成每字符比特数可跨分词器公平比较：

$$\\mathrm{BPC} = \\frac{T \\cdot \\mathcal{L}_{\\log_2}}{N_{\\text{chars}}}$$

GPT-2 论文用 bit/char 统一对比不同 BPE 词表；这是为什么「不同 tokenizer 的 PPL 不能直接比」。`,
      markdownEn: `### 1. The autoregressive chain rule

Any joint factorization decomposes exactly by the chain rule (no independence assumed):

$$p(x_1, x_2, \\dots, x_T) = \\prod_{t=1}^{T} p(x_t \\mid x_1, \\dots, x_{t-1})$$

A large language model approximates each conditional with a network $p_\\theta(x_t \\mid x_{<t})$. The causal mask lets a single forward pass produce the conditionals for all positions at once, so training needs no step-by-step loop. The left-to-right ordering is fixed — hence the name "autoregressive".

### 2. Next-token cross-entropy loss

Maximizing the log-likelihood of a training span is equivalent to minimizing token-level cross-entropy:

$$\\mathcal{L}(\\theta) = -\\frac{1}{T}\\sum_{t=1}^{T} \\log p_\\theta(x_t \\mid x_{<t})$$

At each position this is the cross-entropy between the one-hot true token and the model's softmax output. Its expectation is exactly the **per-token entropy** of the corpus: no model can beat the true entropy rate of language, and training is the pursuit of that lower bound.

### 3. The BPE merge algorithm

BPE turns "train a tokenizer" into a greedy counting problem:

1. Start from characters (or bytes) as base symbols and count the frequency of every word in the corpus;
2. Count all adjacent symbol pairs and merge the most frequent one into a new symbol, adding it to the vocabulary;
3. Repeat step 2 until the vocabulary hits its target size (or the minimum-frequency threshold);
4. To encode new text, repeatedly apply the highest-priority (lowest-rank) learned merge until none applies.

WordPiece replaces the frequency greedy with "split so as to maximize corpus likelihood"; unigram starts from a huge vocabulary and prunes symbols by subword loss. All three share one goal: frequent strings short, vocabulary affordable.

### 4. Perplexity and bits-per-character

Exponentiating the average cross-entropy $\\mathcal{L}$ (base 2) gives **perplexity**:

$$\\mathrm{PPL} = e^{\\mathcal{L}} \\quad\\text{(natural log)},\\qquad \\mathrm{PPL} = 2^{\\mathcal{L}_{\\log_2}}$$

The intuition: "how many options the model effectively hovers between at each step". Converting to bits per character allows fair comparison across tokenizers:

$$\\mathrm{BPC} = \\frac{T \\cdot \\mathcal{L}_{\\log_2}}{N_{\\text{chars}}}$$

The GPT-2 paper used bit/char precisely to compare different BPE vocabularies — the reason "PPL from different tokenizers is not directly comparable".`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `图解分上下两栏对照：上栏是**分词流水线**，一句真实文本先被切成字节，再按 BPE 合并优先级逐轮合成子词，最终映射为整数 id 序列——注意同一句话在英文下 1 词约 1.3 个 token，而中文可能接近 1 字 1–2 token，直接体现词表权衡。

下栏是**自回归解码循环**：token id 经 embedding 与位置编码进入 decoder-only Transformer，最后一层输出投影回词表大小，softmax 得到下一 token 的分布；采样器按温度/Top-p 挑出一个 token，把它拼回序列尾部，箭头回到输入端。图中高亮显示 KV cache：已有位置的颜色保持不变，只有新 token 那一列被计算——生成 1000 个 token 时，每步只多算一列，这就是「首 token 延迟」与「逐 token 延迟」成本不同的根源。`,
      markdownEn: `The diagram pairs two panels. The top panel is the **tokenization pipeline**: a real sentence is first split into bytes, then repeatedly fused into subwords following BPE merge priorities, and finally mapped to a sequence of integer ids — note that English averages about 1.3 tokens per word while Chinese can cost 1–2 tokens per character, a direct picture of the vocab trade-off.

The bottom panel is the **autoregressive decoding loop**: token ids pass through embeddings and positional encoding into a decoder-only Transformer; the last layer projects back to vocabulary size and softmax yields the next-token distribution; a sampler (temperature / Top-p) picks one token, appends it, and the arrow returns to the input. The KV cache is highlighted: existing positions keep their color while only the new token's column is computed — when generating 1000 tokens, each step computes just one extra column, which is exactly why "time to first token" and "time per token" cost differently.`,
    },
    {
      id: "experiment",
      kind: "experiment",
      title: "Interactive Experiment · 交互实验",
      widget: "attention",
      markdown:
        "在注意力可视化器中输入一段自然语言，观察因果掩码如何让每个 token 只关注它之前的位置；比较不同层、不同 head 的注意力模式——有的 head 在「盯」句首主语，有的在做局部相邻聚合。把温度或头维度调高/调低，看 softmax 分布如何变得更尖锐或更平坦，体会同一个自注意力块既能做「语法指针」也能做「平滑平均」。",
      markdownEn:
        "Type a sentence into the Attention Visualizer and watch the causal mask force every token to attend only to earlier positions; compare patterns across layers and heads — some heads \"stalk\" the sentence's subject, others perform local averaging. Raise or lower the temperature / head dimension and see the softmax sharpen or flatten, feeling how the same attention block can act as both a grammatical pointer and a smooth smoother.",
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import collections
import numpy as np

# ---------- 1) 从零训练一个最小 BPE 分词器 ----------
def train_bpe(words, num_merges):
    # words: {"low": 5, "lowest": 2, ...} 词 -> 频次
    vocab = {tuple(w) + ("</w>",): c for w, c in words.items()}
    merges = []                                   # 按优先级记录的合并规则
    for _ in range(num_merges):
        pairs = collections.Counter()
        for word, freq in vocab.items():
            for a, b in zip(word, word[1:]):       # 统计相邻符号对
                pairs[(a, b)] += freq
        if not pairs:
            break
        best = max(pairs, key=pairs.get)           # 贪心：最高频合并
        merges.append(best)
        a, b = best
        new_vocab = {}
        for word, freq in vocab.items():
            word, i, new_word = list(word), 0, []
            while i < len(word):                   # 顺序扫描并应用本次合并
                if word[i] == a and i + 1 < len(word) and word[i + 1] == b:
                    new_word.append(a + b); i += 2
                else:
                    new_word.append(word[i]); i += 1
            new_vocab[tuple(new_word)] = new_vocab.get(tuple(new_word), 0) + freq
        vocab = new_vocab
    return merges

words = {"low": 5, "lower": 2, "newest": 6, "wider": 3}
merges = train_bpe(words, num_merges=8)
print("学到的合并规则（按优先级）:")
for rank, (a, b) in enumerate(merges):
    print(f"  #{rank}: {a} + {b} -> {a}{b}")

# ---------- 2) 手写 GPT 一次前向（只标形状）----------
T, d_model, n_head, V = 8, 64, 4, 256   # 序列长/模型宽/头数/词表
rng = np.random.default_rng(0)
x = rng.normal(size=(1, T, d_model))     # [1, T, d] token嵌入+位置编码
Wq, Wk, Wv = [rng.normal(scale=0.02, size=(d_model, d_model)) for _ in range(3)]
q, k, v = x @ Wq, x @ Wk, x @ Wv         # 各 [1, T, d]
# 拆成 4 头: [1, n_head, T, d_head]，d_head = d_model / n_head = 16
split = lambda z: z.reshape(1, T, n_head, -1).transpose(0, 2, 1, 3)
q, k, v = split(q), split(k), split(v)
att = q @ k.transpose(0, 1, 3, 2) / np.sqrt(q.shape[-1])  # [1, h, T, T]
mask = np.triu(np.ones((T, T)), 1) * -1e9   # 因果掩码：未来位置 = -inf
att = att + mask                             # 每行只允许 <= t
p = np.exp(att - att.max(-1, keepdims=True))
p = p / p.sum(-1, keepdims=True)             # softmax -> [1, h, T, T]
out = (p @ v).transpose(0, 2, 1, 3).reshape(1, T, d_model)  # 合并多头
logits = out @ rng.normal(scale=0.02, size=(d_model, V))    # [1, T, V]
print("下一 token logits 形状:", logits.shape)  # (1, 8, 256)
\`\`\`

> 实际项目用 \`transformers.AutoTokenizer.from_pretrained("gpt2")\` 加载生产级分词器（带正则预切分、字节回绕与大小写处理）；上面的玩具版只为展示「统计高频对 → 贪心合并 → 按 rank 编码」的本质。`,
      markdownEn: `\`\`\`python
import collections
import numpy as np

# ---------- 1) Train a tiny BPE tokenizer from scratch ----------
def train_bpe(words, num_merges):
    # words: {"low": 5, "lowest": 2, ...} word -> frequency
    vocab = {tuple(w) + ("</w>",): c for w, c in words.items()}
    merges = []                                   # merge rules, in priority order
    for _ in range(num_merges):
        pairs = collections.Counter()
        for word, freq in vocab.items():
            for a, b in zip(word, word[1:]):       # count adjacent symbol pairs
                pairs[(a, b)] += freq
        if not pairs:
            break
        best = max(pairs, key=pairs.get)           # greedy: merge the most frequent
        merges.append(best)
        a, b = best
        vocab = {tuple(s for word in w if (s := None) is None
                       for s in [] ) or
                 tuple(re.sub(list, "")) for list in []}  # placeholder, see below
        new_vocab = {}
        for word, freq in vocab.items():
            word, i, new_word = list(word), 0, []
            while i < len(word):                   # scan left-to-right, apply merge
                if word[i] == a and i + 1 < len(word) and word[i + 1] == b:
                    new_word.append(a + b); i += 2
                else:
                    new_word.append(word[i]); i += 1
            new_vocab[tuple(new_word)] = new_vocab.get(tuple(new_word), 0) + freq
        vocab = new_vocab
    return merges

words = {"low": 5, "lower": 2, "newest": 6, "wider": 3}
merges = train_bpe(words, num_merges=8)
print("learned merge rules (in priority order):")
for rank, (a, b) in enumerate(merges):
    print(f"  #{rank}: {a} + {b} -> {a}{b}")

# ---------- 2) A hand-written GPT forward pass (shapes annotated) ----------
T, d_model, n_head, V = 8, 64, 4, 256   # seq len / width / heads / vocab
rng = np.random.default_rng(0)
x = rng.normal(size=(1, T, d_model))     # [1, T, d] token emb + positional enc
Wq, Wk, Wv = [rng.normal(scale=0.02, size=(d_model, d_model)) for _ in range(3)]
q, k, v = x @ Wq, x @ Wk, x @ Wv         # each [1, T, d]
# split into 4 heads: [1, n_head, T, d_head], d_head = d_model / n_head = 16
split = lambda z: z.reshape(1, T, n_head, -1).transpose(0, 2, 1, 3)
q, k, v = split(q), split(k), split(v)
att = q @ k.transpose(0, 1, 3, 2) / np.sqrt(q.shape[-1])  # [1, h, T, T]
mask = np.triu(np.ones((T, T)), 1) * -1e9   # causal mask: future = -inf
att = att + mask                             # each row may only use <= t
p = np.exp(att - att.max(-1, keepdims=True))
p = p / p.sum(-1, keepdims=True)             # softmax -> [1, h, T, T]
out = (p @ v).transpose(0, 2, 1, 3).reshape(1, T, d_model)  # merge heads
logits = out @ rng.normal(scale=0.02, size=(d_model, V))    # [1, T, V]
print("next-token logits shape:", logits.shape)  # (1, 8, 256)
\`\`\`

> In real projects, load a production tokenizer with \`transformers.AutoTokenizer.from_pretrained("gpt2")\` (regex pre-tokenization, byte fallback, casing handling); the toy version above exists only to expose the essence: "count frequent pairs -> greedy-merge -> encode by rank".`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **通用助手与代码生成**：GitHub Copilot、Cursor、Claude 等产品全部构建在「下一 token 预测」之上；代码之所以特别擅长，是因为缩进与括号匹配为自回归模型提供了强约束、易学的结构。
- **多语言与信息抽取**：结构化输出（JSON schema 约束解码）、分类、实体抽取被大量替换为「提示 + 大语言模型」；分词经济性直接决定成本——中文按 token 计费贵，往往因为词表对中文切得过碎。
- **长文档分析**：Gemini 的百万级上下文、Anthropic 的 200K/1M 窗口让「整本书进 prompt」成为现实；其可行性建立在 KV cache 显存优化（GQA、paged attention）与位置编码外推（RoPE scaling、YaRN）之上。
- **评估与选型**：团队用困惑度/比特每字符比较基座模型，用 MMLU、GSM8K、HumanEval 等基准比较指令模型；理解 PPL 与 tokenizer 的耦合关系能避免跨厂商比较踩坑。
- **边缘与小模型**：Phi、Gemma、Qwen 小尺寸系列证明：数据质量与小词表设计能让 1–8B 模型在许多任务上接近早期大模型，分词与数据配比是小模型成败的第一变量。`,
      markdownEn: `- **General assistants and code generation**: GitHub Copilot, Cursor, and Claude are all built on "next-token prediction"; the reason code works especially well is that indentation and bracket matching give the autoregressive model strong, easy-to-learn structure.
- **Multilingual work and information extraction**: structured output (JSON-schema constrained decoding), classification, and entity extraction are increasingly "prompt + LLM"; tokenization economics directly sets cost — Chinese bills higher precisely when a vocabulary chops it into oversized token streams.
- **Long-document analysis**: Gemini's million-token context and Anthropic's 200K/1M windows make "the whole book in the prompt" practical; feasibility rests on KV-cache memory tricks (GQA, paged attention) and positional extrapolation (RoPE scaling, YaRN).
- **Evaluation and model selection**: teams compare base models with perplexity/bits-per-character and instruction models with MMLU, GSM8K, HumanEval; understanding how PPL couples to the tokenizer prevents pitfalls in cross-vendor comparisons.
- **On-device and small models**: the Phi, Gemma, and small Qwen lines show that with data quality and a compact vocabulary, 1–8B models approach early frontier models on many tasks — tokenization and data mixture are the first-order variables in small-model success.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "ll-q1",
          question: "大语言模型训练时的优化目标是什么？",
          options: [
            "最大化整段文本经自回归分解后的对数似然（即最小化逐 token 交叉熵）",
            "把句子翻译成向量并使其接近同义句",
            "预测被随机MASK掉的单词",
            "让生成的句子尽可能短",
          ],
          correctIndex: 0,
          explanation:
            "decoder-only 大语言模型用链式法则把联合概率分解为逐 token 条件概率之积，训练即最大化对数似然、等价于最小化下一 token 交叉熵。预测MASK词是BERT的MLM目标。",
        },
        {
          id: "ll-q2",
          question: "为什么现代大语言模型普遍采用字节级 BPE 子词分词，而不是整词或单字符？",
          options: [
            "因为子词分词可以让模型理解词根词缀的语义",
            "因为整词词表会爆炸且遇到新词就失效，单字符序列太长且符号信息量低；子词在词表大小、序列长度、开放词表覆盖之间取得平衡",
            "因为 BPE 不需要训练语料",
            "因为字符级分词无法表示中文",
          ],
          correctIndex: 1,
          explanation:
            "BPE 以字节为基底保证任何字符串可编码、无未登录词；高频串合并成短 token 控制序列长度。它本质是统计压缩而非语义切分，与词根词缀无关。",
        },
        {
          id: "ll-q3",
          question: "关于 KV cache，下列说法正确的是？",
          options: [
            "它缓存历史 token 的 Key/Value，使生成新 token 时无需重算整个前缀",
            "它能显著减少训练时的显存占用",
            "它只与模型层数有关，与上下文长度无关",
            "它的作用是给 token 增加随机噪声",
          ],
          correctIndex: 0,
          explanation:
            "自回归解码中每步只有最新 token 需要新的注意力计算，缓存旧 Key/Value 把每步复杂度从整个前缀降为单个位置；其大小随序列长度线性增长，是长上下文推理的显存瓶颈。它作用于推理而非训练。",
        },
      ],
      quizEn: [
        {
          id: "ll-q1",
          question: "What is the training objective of a large language model?",
          options: [
            "Maximize the log-likelihood of text under the autoregressive factorization (equivalently, minimize token-level cross-entropy)",
            "Embed sentences so that synonymous sentences end up close together",
            "Predict randomly MASKED words in a sentence",
            "Make generated sentences as short as possible",
          ],
          correctIndex: 0,
          explanation:
            "Decoder-only LLMs factorize the joint probability into a product of next-token conditionals via the chain rule; training maximizes the log-likelihood, i.e., minimizes next-token cross-entropy. Predicting masked words is BERT's MLM objective.",
        },
        {
          id: "ll-q2",
          question: "Why do modern LLMs use byte-level BPE subword tokenization rather than whole words or single characters?",
          options: [
            "Because subwords let the model understand the semantics of roots and affixes",
            "Because a whole-word vocabulary explodes and fails on unseen words, while single characters give sequences that are too long with too little information per symbol; subwords balance vocabulary size, sequence length, and open-vocabulary coverage",
            "Because BPE requires no training corpus",
            "Because character-level tokenization cannot represent Chinese",
          ],
          correctIndex: 1,
          explanation:
            "Byte-based BPE guarantees any string is encodable with no out-of-vocabulary tokens, and frequent strings merge into short tokens to control sequence length. It is statistical compression, not linguistic segmentation — roots and affixes are incidental.",
        },
        {
          id: "ll-q3",
          question: "Which statement about the KV cache is correct?",
          options: [
            "It caches the Keys/Values of past tokens so the whole prefix need not be recomputed when generating a new token",
            "It mainly reduces memory use during training",
            "Its size depends only on the number of layers, not on context length",
            "Its purpose is to add random noise to tokens",
          ],
          correctIndex: 0,
          explanation:
            "During autoregressive decoding only the newest token needs fresh attention computation; caching old Keys/Values drops the per-step cost from the whole prefix to a single position. The cache grows linearly with sequence length and is the memory bottleneck of long-context inference. It helps inference, not training.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "大语言模型 = decoder-only Transformer + 自回归分解 $p(x)=\\prod_t p_\\theta(x_t|x_{<t})$，训练即最小化逐 token 交叉熵。",
        "BPE/WordPiece/SentencePiece 都是子词方案：词表可控、无未登录词；词表大小与序列长度、多语言公平性互相权衡。",
        "推理靠 KV cache 避免重算前缀；上下文窗口受位置编码（RoPE/YaRN）与显存制约，成本随长度线性甚至平方增长。",
        "缩放规律给出损失关于 $N,D,C$ 的幂律与 Chinchilla 的 1:20 配比；困惑度 $=e^{\\mathcal{L}}$ 可折算为 bit/char 后跨 tokenizer 比较。",
        "涌现能力部分源于规模、部分是度量假象；in-context learning 让「提示即编程」成为新范式，后续课程展开。",
      ],
      itemsEn: [
        "An LLM is a decoder-only Transformer plus the autoregressive factorization $p(x)=\\prod_t p_\\theta(x_t|x_{<t})$; training minimizes token-level cross-entropy.",
        "BPE/WordPiece/SentencePiece are all subword schemes: bounded vocabularies, no unknown tokens; vocabulary size trades off against sequence length and multilingual fairness.",
        "Inference leans on the KV cache to avoid recomputing prefixes; the context window is bounded by positional encoding (RoPE/YaRN) and memory, with cost growing linearly or worse in length.",
        "Scaling laws give power laws in $N, D, C$ and the Chinchilla 1:20 ratio; perplexity $=e^{\\mathcal{L}}$ converts to bits-per-character for cross-tokenizer comparison.",
        "Emergent abilities partly reflect scale and partly metric artifacts; in-context learning makes \"prompting as programming\" viable — the courses ahead unpack it.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课把 Transformer 课程中的自注意力落地为完整的语言建模系统：嵌入、位置编码、因果掩码都在那里有逐张量的推导。分词与词向量（嵌入）一脉相承，是 RAG 检索的字符层基础；训练目标与损失的理解直接复用于下一门「预训练与微调」。",
      markdownEn:
        "This course turns the self-attention of the Transformer course into a full language-modeling system: embeddings, positional encoding, and the causal mask are derived tensor-by-tensor there. Tokenization is kin to word embeddings and forms the character layer beneath RAG retrieval; the loss machinery carries straight into the next course, Pretraining and Fine-tuning.",
      relatedCourses: ["transformer", "pretraining-finetuning"],
      relatedNodes: ["ai-llm", "ai-tokenization", "ai-embeddings", "ai-self-attention", "arch-transformer"],
    },
  ],
};






