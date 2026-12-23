import type { Course } from "@/lib/types";

export const pretrainingFinetuningCourse: Course = {
  slug: "pretraining-finetuning",
  moduleId: "modern-ai",
  order: 502,
  title: "Pretraining and Fine-tuning",
  titleZh: "预训练与微调",
  tagline: "先读遍互联网，再针对任务精炼",
  taglineEn: "Read the whole internet first, then specialize",
  description:
    "理解大模型的两段式养成路线：预训练如何用几千亿到上万亿 token 的语料与数据工程（清洗、去重、配比）学到通用能力，全参数微调与监督微调（SFT）如何以 loss mask 只在回答 token 上学习，以及灾难性遗忘、继续预训练、评测基准与训练稳定性技巧。",
  descriptionEn:
    "Understand the two-stage recipe behind large models: how pretraining builds general capability from hundreds of billions to trillions of tokens with serious data engineering (cleaning, deduplication, mixing), how full fine-tuning and supervised fine-tuning (SFT) teach new behavior by computing loss only on response tokens with a mask, plus catastrophic forgetting, continued pretraining, evaluation benchmarks, and training-stability tricks.",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  nodeIds: ["ai-pretraining", "ai-finetuning"],
  prerequisites: ["llm-overview"],
  widgets: [],
  accent: "#cf3a6b",
  glyph: "⇓",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能描述预训练的完整流水线：语料来源与配比、清洗与去重、token 预算规划，以及因果语言模型与 BERT 式 MLM 目标的区别。",
        "理解全参数微调的显存与算力代价，能写出 SFT 中「只在 response token 上计算损失」的 loss mask 公式与模板拼接方式。",
        "理解指令数据构造与多任务混合的原则，能解释灾难性遗忘的成因与缓解手段（数据回放、小学习率、LoRA）。",
        "知道继续预训练（CPT）与微调的分工：注入领域知识靠 CPT，改变行为风格靠 SFT。",
        "会用 HellaSwag、MMLU、GSM8K 等基准分层评估模型，并了解 warmup、余弦衰减、梯度裁剪、bf16 等稳定性技巧。",
      ],
      itemsEn: [
        "Describe the full pretraining pipeline: corpus sources and mixing ratios, cleaning and deduplication, token-budget planning, and how the causal LM objective differs from BERT-style MLM.",
        "Understand the memory and compute cost of full fine-tuning, and write down both the SFT loss-mask formula — loss on response tokens only — and the chat-template concatenation it applies to.",
        "Understand principles for constructing instruction data and mixing multiple tasks, and explain the causes of and mitigations for catastrophic forgetting (data replay, small learning rates, LoRA).",
        "Know how continued pretraining (CPT) and fine-tuning divide labor: CPT injects domain knowledge, SFT changes behavior and style.",
        "Use benchmarks such as HellaSwag, MMLU, and GSM8K to evaluate models layer by layer, and know stability tricks: warmup, cosine decay, gradient clipping, bf16.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么要「先预训练，再微调」？",
      markdown: `从零训练一个前沿大模型要烧掉上千万美元：Llama 3 405B 用了约 15 万亿 token，DeepSeek-V3 的完整训练折合数千张 H800 跑几个月。而 2018 年 BERT 与 GPT 提出的「预训练 + 微调」范式，把这笔巨额开销变成了**只付一次的公共基础设施**：任何人下载一个开源权重，用几百到几万条任务数据、一两块 GPU 训练几小时，就能得到能用的领域模型。

分工来自两种截然不同的学习需求。预训练要解决的是**知识从哪里来**：语料几乎无限量，模型用自监督目标把语法、事实、代码、推理套路统统压进参数，这是重记忆、重规模的部分。微调要解决的是**行为怎么表达**：基座模型其实「知道」答案，却不知道该以什么格式、什么语气、对什么指令作出反应——几百条精心构造的示例就足以教会它，但若用全参数、大学习率硬灌，又会把辛苦学到的知识冲淡甚至覆盖，这就是灾难性遗忘。

于是工业界形成了稳定的三段式：预训练得到基座（base）模型，继续预训练注入领域语料，监督微调与后续的对齐训练把「会接龙」的模型变成「会帮忙」的助手。2025 年以来，虽然合成数据与蒸馏让微调数据量涨到几十万条量级，两段式的骨架从未改变。本课程讲清这两段各自在优化什么、花在哪、怎么评估、什么时候会翻车。`,
      markdownEn: `Training a frontier model from scratch burns tens of millions of dollars: Llama 3 405B consumed roughly 15 trillion tokens, and DeepSeek-V3's full run amounted to thousands of H800 GPUs working for months. The "pretrain then fine-tune" paradigm introduced by BERT and GPT in 2018 turned that enormous bill into **infrastructure paid for once**: anyone can download open weights and, with a few hundred to tens of thousands of task examples and one or two GPUs for a few hours, obtain a usable domain model.

The division of labor reflects two very different learning needs. Pretraining answers **where knowledge comes from**: corpora are nearly unlimited, and self-supervised objectives squeeze grammar, facts, code, and reasoning recipes into the weights — the memorization-heavy, scale-heavy part. Fine-tuning answers **how behavior gets expressed**: a base model already "knows" answers but has no idea what format, tone, or instruction they should come in — a few hundred carefully built examples teach that, but hammering them in with full-parameter updates and a large learning rate dilutes or even overwrites hard-won knowledge: catastrophic forgetting.

Industry has settled on a stable three-stage route: pretraining yields a base model, continued pretraining injects domain corpora, and supervised fine-tuning plus downstream alignment turns a "completion engine" into a helpful assistant. Since 2025, synthetic data and distillation have inflated fine-tuning sets into the hundreds of thousands, yet the two-stage skeleton is unchanged. This course makes precise what each stage optimizes, where the money goes, how each is evaluated, and when each breaks.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把大模型的养成想成培养一个人：**预训练是读遍图书馆，微调是入职培训**。

一个实习生读过海量书籍，能接上任何话头，但你问他「帮我把这段日志改成 JSON」，他可能续写一段论文而不是直接给 JSON——预训练只教过「接下来最可能出现什么字符」，没教过「要服从请求」。入职培训不需要重新识字，只需要少量示例告诉他：遇到这种输入，输出长这样。

三个层层递进的直觉：

1. **知识与行为存在不同的「写入速度」里**。知识要用万亿 token 反复刻画世界才记得住；行为只是分布上的一个窄窄的偏置，几千条样本即可扭转。这解释了为什么微调数据比预训练少三四个数量级却依然有效，也解释了为什么微调学习率通常只有预训练峰值的十分之一到百分之一。
2. **loss mask 就是「只批改答案，不批改题目」**。SFT 的一条样本是「提示 + 回答」拼成的长序列，如果对整条序列都算下一 token 损失，模型会浪费容量去背提示词模板；把提示部分的 label 设成 -100（忽略），梯度就只来自回答 token——这正是代码部分要手写的那十几行。
3. **遗忘是「同一块硬盘被反复覆写」**。全参数微调时，所有权重都被任务梯度推动；当任务分布与预训练分布相差悬殊，参数被拉向新分布，旧能力的「吸引盆地」被填平。缓解思路因此都是「少动、慢动、带着旧数据一起动」：小学习率、只动低秩旁路（LoRA）、混入预训练语料回放。`,
      markdownEn: `Think of raising a large model as raising a person: **pretraining is reading the whole library; fine-tuning is onboarding training**.

An intern has read mountains of books and can continue any sentence, but ask "convert this log into JSON" and they might write an essay about logs instead of emitting JSON — pretraining only taught "what character most likely follows", never "obey the request". Onboarding doesn't re-teach literacy; a handful of examples suffices to say: for this kind of input, the output looks like this.

Three intuitions, stacked:

1. **Knowledge and behavior write at different speeds.** Knowledge requires trillions of tokens repeatedly sketching the world before it sticks; behavior is only a narrow bias on the output distribution, reversible with a few thousand samples. That is why fine-tuning sets are three to four orders of magnitude smaller yet still work, and why fine-tuning learning rates are typically one-tenth to one-hundredth of the pretraining peak.
2. **The loss mask means "grade only the answer, never the question".** One SFT example is a long sequence of "prompt + response". Computing next-token loss over the whole sequence wastes capacity memorizing prompt templates; set the prompt's labels to -100 (ignore) and gradients come only from response tokens — precisely the dozen lines we hand-write in the code section.
3. **Forgetting is the same hard disk being overwritten.** Full fine-tuning pushes every weight with task gradients; when the task distribution sits far from the pretraining distribution, parameters get dragged along and the "attractor basins" of old skills are flattened. Hence every mitigation says: move less, move slower, move together with old data — small learning rates, low-rank side paths only (LoRA), replay of pretraining text.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**因果语言建模（Causal LM）**：GPT 系目标，每个位置只准看左侧，预测下一 token，$\\mathcal{L}=-\\frac{1}{T}\\sum_t \\log p_\\theta(x_t\\,|\\,x_{<t})$，一次前向即得全部监督信号。",
        "**掩码语言建模（MLM）**：BERT 系目标，随机遮盖约 15% 的 token 让模型双向补全，适合编码器与嵌入模型，但不适合自回归生成。",
        "**语料配比（Data mixture）**：网页（Common Crawl 经 FineWeb-EDU/DCLM 质量过滤）、代码（The Stack）、百科、书籍、数学、多语言的加权混合，配比是当代预训练的「秘方」；上采样不等于重复采样，需控制过拟合（Epok 规模等概念）。",
        "**清洗与去重（Cleaning & dedup）**：启发式过滤（符号比例、重复行、语言识别）+ 质量分类器打分；去重用精确 hash、后缀数组做子串级删除，再用 MinHash/LSH 召回模糊近重复——重复数据会被模型「背下来」，虚降验证损失。",
        "**token 预算与缩放定律**：Chinchilla 结论给出算力约束 $C \\approx 6ND$ 与约 20 token/参数 的甜区；Llama 3 用 15T token 远超甜区，说明「算力富余时数据优先」。",
        "**全参数微调（Full fine-tuning）**：所有权重继续更新，效果上限高，但优化器状态按每参数约 16 字节计，7B 模型需百 GB 级显存，且容易灾难性遗忘。",
        "**监督微调（SFT）与 loss mask**：用指令—回答数据训练，提示部分 label 置为忽略（-100），损失只在 response token 上求和归一；对话用 ChatML/Llama Template 统一拼接成单序列。",
        "**指令数据与多任务混合**：FLAN/T0 证明「任务多样性」比单任务数据量更关键；今天以合成为主（Self-Instruct、Evol-Instruct、蒸馏强模型），按任务与难度配比，并混入少量数学、代码、多语言数据。",
        "**灾难性遗忘（Catastrophic forgetting）**：微调分布与预训练分布差异过大时旧能力退化；缓解：混入回放数据、缩小学习率与训练步数、只调低秩旁路（LoRA）、多任务同时训。",
        "**继续预训练（CPT）**：在领域语料上继续跑因果 LM 目标（无 loss mask、全 token 监督），注入医学/法律/代码等领域知识，之后再走 SFT；与微调的区别是「补知识 vs 改行为」。",
        "**评测基准**：分层评估——基座看困惑度与 HellaSwag（常识）、MMLU（知识）、GSM8K（小学数学）、HumanEval（代码）；指令模型看 MMLU-Pro、MATH、Arena 人工偏好；注意基准污染与 few-shot 模板敏感性。",
        "**训练稳定性**：bf16 混合精度 + ZeRO/FSDP 分片；学习率 warmup 数千步后余弦衰减；全局梯度裁剪（梯度范数上限 1.0）抑制尖峰；出现 loss spike 时回滚较早 checkpoint 并重放数据（Chinchilla 的做法）。",
      ],
      itemsEn: [
        "**Causal language modeling (Causal LM)**: the GPT objective — each position may look only left and predicts the next token, $\\mathcal{L}=-\\frac{1}{T}\\sum_t \\log p_\\theta(x_t\\,|\\,x_{<t})$; one forward pass yields every supervision signal at once.",
        "**Masked language modeling (MLM)**: the BERT objective — mask roughly 15% of tokens and let the model fill them in bidirectionally; great for encoders and embedding models, unfit for autoregressive generation.",
        "**Data mixture**: a weighted blend of web (Common Crawl filtered by FineWeb-EDU/DCLM quality scores), code (The Stack), encyclopedia, books, math, and multiple languages — the mix ratio is modern pretraining's secret sauce; upsampling is not resampling, and overfitting must be controlled (the Epok-scale notion).",
        "**Cleaning & deduplication**: heuristic filters (symbol ratios, repeated lines, language ID) plus quality-classifier scores; dedup uses exact hashes and suffix arrays for substring removal, then MinHash/LSH to recall fuzzy near-duplicates — duplicated data gets memorized and depresses validation loss deceptively.",
        "**Token budget and scaling laws**: Chinchilla gives the compute bound $C \\approx 6ND$ and a sweet spot near 20 tokens per parameter; Llama 3's 15T tokens far exceed the sweet spot, showing that when compute is abundant, data goes first.",
        "**Full fine-tuning**: every weight keeps updating — the highest ceiling, but optimizer state costs roughly 16 bytes per parameter, so a 7B model needs on the order of a hundred GB of VRAM, and catastrophic forgetting looms.",
        "**Supervised fine-tuning (SFT) and the loss mask**: train on instruction–response data, set prompt labels to ignore (-100), and sum the loss over response tokens only; conversations are packed into a single sequence with ChatML or the Llama chat template.",
        "**Instruction data and multi-task mixing**: FLAN/T0 showed task diversity matters more than single-task volume; today data is mostly synthetic (Self-Instruct, Evol-Instruct, distillation from stronger models), mixed by task and difficulty, with a sprinkle of math, code, and multilingual sets.",
        "**Catastrophic forgetting**: when the fine-tuning distribution sits far from the pretraining distribution, old skills decay; mitigations: replay data in the mix, smaller learning rates and fewer steps, low-rank side paths only (LoRA), and training many tasks at once.",
        "**Continued pretraining (CPT)**: keep running the causal-LM objective on domain corpora (no loss mask, supervision on every token) to inject medical/legal/code knowledge, then proceed to SFT; versus fine-tuning, it is \"add knowledge vs change behavior\".",
        "**Benchmarks**: evaluate in layers — base models on perplexity, HellaSwag (commonsense), MMLU (knowledge), GSM8K (grade-school math), HumanEval (code); instruction models on MMLU-Pro, MATH, and human-preference arenas; mind benchmark contamination and few-shot template sensitivity.",
        "**Training stability**: bf16 mixed precision with ZeRO/FSDP sharding; warmup over thousands of steps then cosine decay; global gradient-norm clipping at 1.0 to tame spikes; on a loss spike, roll back to an earlier checkpoint and replay data (the Chinchilla recipe).",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 预训练目标：因果 LM 与 MLM 对照

因果 LM（GPT 系）对每个位置都施加监督，序列长度 $T$ 的文本提供 $T$ 个训练信号：

$$\\mathcal{L}_{\\text{CLM}}(\\theta) = -\\frac{1}{T}\\sum_{t=1}^{T} \\log p_\\theta(x_t \\mid x_{<t})$$

MLM（BERT 系）只在随机遮盖集 $M$（约 15%）上算损失，且输入经过扰动（被遮盖的 token 换成 [MASK]），存在训练—推理不一致：

$$\\mathcal{L}_{\\text{MLM}}(\\theta) = -\\frac{1}{|M|}\\sum_{t \\in M} \\log p_\\theta(x_t \\mid x_{\\text{corrupted}})$$

生成式模型几乎都选 CLM：监督密度高（每位置都有梯度）、无损坏不匹配、天然支持自回归采样。

### 2. SFT 的 loss mask：只在回答上学习

设序列 $x=(p_1,\\dots,p_m, y_1,\\dots,y_n)$ 前段是提示、后段是回答。定义指示函数 $m_t = \\mathbb{1}[t > m]$，SFT 损失为

$$\\mathcal{L}_{\\text{SFT}}(\\theta) = -\\frac{\\sum_{t=1}^{m+n} m_t \\log p_\\theta(x_t \\mid x_{<t})}{\\sum_{t} m_t}$$

提示 token 的 label 被置为 -100（PyTorch 交叉熵的 ignore_index），分子中对应项被剔除，分母只数回答 token——注意归一化必须除以 $\\sum_t m_t$ 而非全长，否则长短样本的有效学习率会失衡（更讲究的做法是按 token 数在全局 batch 内归一）。

### 3. 算力账与 token 预算

训练 $N$ 参数模型、过 $D$ 个 token 的前向+反向，前向约 $2N$ FLOPs/token、反向再加 4 倍：

$$C \\approx 6ND \\ \\text{FLOPs}$$

Chinchilla 在算力受限时最优配比约 $D/N \\approx 20$；Llama 3 8B 训 15T token，$D/N$ 高达约 1900，远超甜区——因为推理成本摊销下「小模型 + 海量数据」更划算，缩放定律从「训练定律」演变为「推理约束下的定律」。

### 4. MinHash 去重直觉

把文档的 token 集合 $S$ 用 $k$ 个随机哈希函数各取最小值，得到签名 $\\min h_i(S)$。两个集合的 Jaccard 相似度 $J(A,B)=\\frac{|A\\cap B|}{|A\\cup B|}$ 满足

$$\\Pr[\\min h(A) = \\min h(B)] = J(A, B)$$

于是签名相等比例就是相似度的无偏估计，再把签名分桶做 LSH，只对同桶文档两两比较，把 $O(n^2)$ 的两两相似度计算降为近似线性——重复网页组只保留质量分最高的一份。`,
      markdownEn: `### 1. Pretraining objectives: causal LM vs MLM

Causal LM (the GPT family) supervises every position, so a text of length $T$ supplies $T$ training signals:

$$\\mathcal{L}_{\\text{CLM}}(\\theta) = -\\frac{1}{T}\\sum_{t=1}^{T} \\log p_\\theta(x_t \\mid x_{<t})$$

MLM (the BERT family) computes loss only on a random mask set $M$ (about 15%), and the input is corrupted (masked tokens replaced by [MASK]), creating a train–inference mismatch:

$$\\mathcal{L}_{\\text{MLM}}(\\theta) = -\\frac{1}{|M|}\\sum_{t \\in M} \\log p_\\theta(x_t \\mid x_{\\text{corrupted}})$$

Generative models almost universally choose CLM: supervision density is maximal (gradient at every position), there is no corruption mismatch, and autoregressive sampling comes for free.

### 2. The SFT loss mask: learning only on the answer

Let the sequence be $x=(p_1,\\dots,p_m, y_1,\\dots,y_n)$, prompt first, response second. With the indicator $m_t = \\mathbb{1}[t > m]$, the SFT loss is

$$\\mathcal{L}_{\\text{SFT}}(\\theta) = -\\frac{\\sum_{t=1}^{m+n} m_t \\log p_\\theta(x_t \\mid x_{<t})}{\\sum_{t} m_t}$$

Prompt tokens get label -100 (PyTorch's ignore_index for cross-entropy), removing those terms from the numerator while the denominator counts only response tokens — normalization must divide by $\\sum_t m_t$, not the full length, or long and short samples end up with mismatched effective learning rates (the more rigorous version normalizes by token count across the global batch).

### 3. The compute ledger and token budget

For a forward and backward pass over $D$ tokens with an $N$-parameter model — about $2N$ FLOPs per token forward, four times more for backward:

$$C \\approx 6ND \\ \\text{FLOPs}$$

Chinchilla's optimum under a compute bound sits near $D/N \\approx 20$; Llama 3 8B trained on 15T tokens, a ratio of roughly 1900, far past the sweet spot — because once inference costs are amortized, "small model + torrential data" wins, and the scaling law migrated from a "training law" to a "law under inference constraints".

### 4. MinHash deduplication intuition

Hash the token set $S$ of a document with $k$ random hash functions, keeping each minimum to form the signature $\\min h_i(S)$. For Jaccard similarity $J(A,B)=\\frac{|A\\cap B|}{|A\\cup B|}$,

$$\\Pr[\\min h(A) = \\min h(B)] = J(A, B)$$

so the fraction of matching signature entries is an unbiased estimate of similarity; bucketing signatures with LSH means only documents sharing a bucket get compared pairwise, cutting $O(n^2)$ pairwise comparisons to near-linear — each duplicate web-page group then keeps only its highest-quality copy.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `图解从左到右展示「一段语料的两次生命」。左段是**预训练流水线**：Common Crawl 原始网页经过语言识别、启发式过滤、质量分类器、MinHash 去重，层层漏斗后与代码、百科、数学语料按配比混合，切成固定长度序列，喂给因果 LM——每个 token 位置下方都有一个绿色的「监督」小格，表示全序列都算损失。

中段是**SFT 样本**：同一段文本被换成「提示 + 回答」结构，提示部分（含 ChatML 的 im_start/im_end 标记）下方是灰色的「忽略」格，只有回答 token 下方亮着绿色监督格——loss mask 的效果一目了然。

右段是两条**学习率曲线**对比：预训练从 0 warmup 到峰值后余弦衰减到峰值的 10%，持续数万步；微调只取预训练曲线末端的一个小片段，峰值低一到两个数量级，且更早衰减——「少动、慢动」的直觉在这里变成看得见的形状。`,
      markdownEn: `The diagram follows "the two lives of a piece of text", left to right. The left panel is the **pretraining pipeline**: raw Common Crawl pages pass through language identification, heuristic filters, a quality classifier, and MinHash dedup, and the surviving funnel — mixed with code, encyclopedia, and math corpora at set ratios — is chopped into fixed-length sequences and fed to the causal LM; below every token position sits a green "supervised" cell, meaning loss is computed everywhere.

The middle panel is an **SFT example**: the same stretch of text is restructured into "prompt + response"; beneath the prompt (including ChatML im_start/im_end markers) the cells are gray "ignored", and only the response tokens light up green — the loss mask, made visible.

The right panel plots two **learning-rate curves**: pretraining warms up from zero to its peak, then cosine-decays over tens of thousands of steps to 10% of peak; fine-tuning borrows a small slice at the tail of that curve, with a peak one to two orders of magnitude lower and faster decay — "move less, move slower" rendered as shape.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import torch
import torch.nn.functional as F

# ---------- 1) 手写 SFT loss mask：只批改回答，不批改题目 ----------
IGNORE = -100  # PyTorch 交叉熵的 ignore_index

def sft_example(prompt: str, response: str, tok):
    ids_p = tok(prompt)["input_ids"]          # 提示：算前向但不算损失
    ids_r = tok(response)["input_ids"] + [tok.eos_token_id]
    input_ids = ids_p + ids_r
    # 提示部分 label 全部置 IGNORE，回答部分保留自身 token
    labels = [IGNORE] * len(ids_p) + ids_r[:]
    return input_ids, labels

def sft_loss(logits, labels):
    # logits: [B, T, V]，labels: [B, T]；右移一位对齐「预测下一 token」
    shift_logits = logits[:, :-1, :].contiguous()
    shift_labels = labels[:, 1:].contiguous()
    # ignore_index=IGNORE 让提示 token 不贡献分子；分母只数有效 token
    valid = (shift_labels != IGNORE).sum()
    return F.cross_entropy(
        shift_logits.view(-1, shift_logits.size(-1)),
        shift_labels.view(-1),
        ignore_index=IGNORE,
    ) * shift_labels.numel() / valid  # 还原为「每回答 token」平均

# ---------- 2) HuggingFace Trainer 微调骨架（关键超参）----------
# from transformers import AutoModelForCausalLM, TrainingArguments, Trainer
# model = AutoModelForCausalLM.from_pretrained(
#     "Qwen/Qwen2.5-7B", torch_dtype=torch.bfloat16,   # bf16 混合精度
#     attn_implementation="flash_attention_2")
# args = TrainingArguments(
#     learning_rate=1e-5,          # 约为预训练峰值的 1/10 ~ 1/100
#     lr_scheduler_type="cosine",  # 余弦衰减
#     warmup_ratio=0.03,           # 先 warmup 再衰减
#     max_grad_norm=1.0,           # 全局梯度范数裁剪，防 loss spike
#     per_device_train_batch_size=2, gradient_accumulation_steps=8,
#     bf16=True, optim="adamw_torch",
#     num_train_epochs=2)          # 步数宁少勿多，减轻灾难性遗忘
\`\`\`

> 实际训练几乎不会手写这些：\`trl.SFTTrainer\` 已内置 chat template 拼接、assistant-only loss mask（\`assistant_only_loss=True\`) 与序列打包（packing）；上面手写版是为了让你看清「labels=-100 即 loss mask」这一件事——所有框架的「只在回答上训」本质都是这一行。`,
      markdownEn: `\`\`\`python
import torch
import torch.nn.functional as F

# ---------- 1) Hand-written SFT loss mask: grade answers, not questions ----------
IGNORE = -100  # PyTorch cross-entropy's ignore_index

def sft_example(prompt: str, response: str, tok):
    ids_p = tok(prompt)["input_ids"]          # prompt: forward pass, no loss
    ids_r = tok(response)["input_ids"] + [tok.eos_token_id]
    input_ids = ids_p + ids_r
    # prompt labels all IGNORE; response labels keep their own token ids
    labels = [IGNORE] * len(ids_p) + ids_r[:]
    return input_ids, labels

def sft_loss(logits, labels):
    # logits: [B, T, V], labels: [B, T]; shift right to align "predict next"
    shift_logits = logits[:, :-1, :].contiguous()
    shift_labels = labels[:, 1:].contiguous()
    # ignore_index=IGNORE drops prompt tokens; denominator counts valid only
    valid = (shift_labels != IGNORE).sum()
    return F.cross_entropy(
        shift_logits.view(-1, shift_logits.size(-1)),
        shift_labels.view(-1),
        ignore_index=IGNORE,
    ) * shift_labels.numel() / valid  # restore a per-response-token average

# ---------- 2) HuggingFace Trainer fine-tuning skeleton (key hyperparams) ----------
# from transformers import AutoModelForCausalLM, TrainingArguments, Trainer
# model = AutoModelForCausalLM.from_pretrained(
#     "Qwen/Qwen2.5-7B", torch_dtype=torch.bfloat16,   # bf16 mixed precision
#     attn_implementation="flash_attention_2")
# args = TrainingArguments(
#     learning_rate=1e-5,          # ~1/10 to 1/100 of the pretraining peak
#     lr_scheduler_type="cosine",  # cosine decay
#     warmup_ratio=0.03,           # warm up first, then decay
#     max_grad_norm=1.0,           # global grad-norm clip, kills loss spikes
#     per_device_train_batch_size=2, gradient_accumulation_steps=8,
#     bf16=True, optim="adamw_torch",
#     num_train_epochs=2)          # fewer steps beat more: less forgetting
\`\`\`

> In practice you rarely hand-write any of this: \`trl.SFTTrainer\` ships chat-template formatting, an assistant-only loss mask (\`assistant_only_loss=True\`), and sequence packing; the hand-written version exists to drill home the single fact that "labels = -100 is the loss mask" — every framework's "train on answers only" is this one line.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **领域模型落地**：医疗、法律、金融团队先在几十万到几百万条领域文档上做继续预训练（CPT）补知识，再用几千到几万条指令数据 SFT 改行为——两步缺一：只 CPT 模型「懂而不说」，只 SFT 则「说得漂亮但答不对」。
- **开源模型的官方配方**：Llama 3、Qwen、DeepSeek 的技术报告都公开了「预训练 → 退火（annealing，末期上调高质量/长上下文数据）→ SFT → 对齐」的完整路线；退火期把余弦学习率降下来的同时上采样数学与代码，是 2024–2025 年开源竞赛反超的关键招法。
- **企业私有数据微调**：客服工单、内部工单知识库经脱敏与去重后做 LoRA/SFT，配合评测集回归防止遗忘；数据清洗脚本（语言识别、质量分类器、MinHash）已成为数据团队的标配工具链。
- **小模型蒸馏**：用强模型（GPT-4o/Claude/DeepSeek-R1）生成任务数据，蒸馏进 1–8B 小模型后单卡可部署；数据配比与loss mask 细节直接决定蒸馏质量，「教师答案 + 学生格式」的错配是常见事故源。
- **选型建议**：先看 HellaSwag/MMLU/GSM8K 分层定位基座能力，再用业务评测集验证微调收益；对基准分数保持怀疑——训练语料与 MMLU 的重叠（基准污染）会让「聪明」的模型虚高数个百分点。`,
      markdownEn: `- **Domain-model deployment**: medical, legal, and finance teams first run continued pretraining (CPT) on hundreds of thousands to millions of domain documents to add knowledge, then SFT on a few thousand to tens of thousands of instruction examples to change behavior — you need both: CPT alone leaves a model that "knows but won't tell", SFT alone "answers beautifully and wrongly".
- **The official open-model recipe**: the Llama 3, Qwen, and DeepSeek tech reports all disclose the full route "pretrain → annealing (late-stage upsampling of high-quality data and longer contexts) → SFT → alignment"; annealing while decaying the cosine learning rate and oversampling math and code was the move that let open models overtake in 2024–2025.
- **Fine-tuning on private enterprise data**: sanitized and deduplicated support tickets feed LoRA/SFT, with regression test sets guarding against forgetting; cleaning pipelines (language ID, quality classifiers, MinHash) are now standard data-team tooling.
- **Small-model distillation**: strong models (GPT-4o/Claude/DeepSeek-R1) generate task data distilled into 1–8B models that fit on one GPU; data mixtures and loss-mask details decide distillation quality, and "teacher answer + student format" mismatches are a classic failure mode.
- **Selection advice**: locate base capability with the HellaSwag/MMLU/GSM8K layers, then confirm fine-tuning gains on a business eval set; stay skeptical of leaderboard numbers — overlap between training corpora and MMLU (benchmark contamination) inflates "clever" models by several points.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "pf-q1",
          question: "SFT 训练时把提示（prompt）部分的 label 设为 -100（ignore_index），目的是什么？",
          options: [
            "节省显存，提示部分不做前向计算",
            "损失与梯度只来自回答 token，让模型学「如何回答」而不是背提示模板",
            "让提示部分的 token 不参与注意力计算",
            "防止回答部分过拟合",
          ],
          correctIndex: 1,
          explanation:
            "-100 只是交叉熵的 ignore_index：提示照常进入前向与注意力，但其位置不贡献损失与梯度，优化目标变成只在回答 token 上做下一 token 预测。",
        },
        {
          id: "pf-q2",
          question: "某团队想让 7B 基座模型掌握大量医学文献知识并学会回答问诊问题，最合理的路线是？",
          options: [
            "直接用医学问答对做全参数微调，数据越多越好",
            "先在医学文献上做继续预训练（CPT）补知识，再用问诊指令数据做 SFT 改行为",
            "先 SFT 再 CPT，顺序无关紧要",
            "只做 MLM 掩码填空训练",
          ],
          correctIndex: 1,
          explanation:
            "知识注入靠全 token 监督的继续预训练，行为塑造靠带 loss mask 的指令微调；只做 SFT 时模型缺乏知识底座，容易答得流畅但内容错误，还可能出现灾难性遗忘。",
        },
        {
          id: "pf-q3",
          question: "关于预训练中的数据去重，下列说法正确的是？",
          options: [
            "去重只是锦上添花，重复数据对模型没有影响",
            "重复样本会被模型背下来，虚降验证损失却挤占新知识的预算，MinHash/LSH 可按 Jaccard 相似度高效召回近重复",
            "去重只需要做精确 URL 去重即可",
            "MinHash 签名相等的概率等于两个集合的编辑距离",
          ],
          correctIndex: 1,
          explanation:
            "重复文本近乎被记忆（memorized），损失低但不带来新能力；MinHash 依据「最小哈希相等的概率等于 Jaccard 相似度」用签名 + LSH 分桶近似找出近重复组，再按质量分保留一份。精确 hash 只是去重的第一层。",
        },
      ],
      quizEn: [
        {
          id: "pf-q1",
          question: "During SFT, why is the label for the prompt tokens set to -100 (ignore_index)?",
          options: [
            "To save VRAM by skipping the forward pass over the prompt",
            "So loss and gradients come only from response tokens, teaching the model how to answer instead of memorizing prompt templates",
            "To stop prompt tokens from participating in attention",
            "To prevent the response tokens from overfitting",
          ],
          correctIndex: 1,
          explanation:
            "-100 is simply cross-entropy's ignore_index: the prompt still runs through the forward pass and attention, but contributes no loss or gradient, so the objective becomes next-token prediction on response tokens only.",
        },
        {
          id: "pf-q2",
          question: "A team wants a 7B base model to absorb a large body of medical literature and answer clinical questions. What is the most sensible route?",
          options: [
            "Straight full fine-tuning on medical QA pairs — more data is always better",
            "Continued pretraining (CPT) on medical literature first to add knowledge, then SFT on clinical instruction data to shape behavior",
            "SFT first, then CPT — the order does not matter",
            "Masked-fill (MLM) training only",
          ],
          correctIndex: 1,
          explanation:
            "Knowledge injection needs token-level self-supervised CPT; behavior shaping needs loss-masked instruction tuning. SFT alone leaves the model without a knowledge base — fluent answers, wrong content — and risks catastrophic forgetting.",
        },
        {
          id: "pf-q3",
          question: "Which statement about deduplication in pretraining data is correct?",
          options: [
            "Dedup is only nice-to-have; duplicated data does not affect the model",
            "Duplicates get memorized, deceptively lowering validation loss while crowding out the budget for new knowledge; MinHash/LSH efficiently recalls near-duplicates via Jaccard similarity",
            "Exact URL deduplication is sufficient",
            "The probability that MinHash signatures match equals the edit distance between two sets",
          ],
          correctIndex: 1,
          explanation:
            "Repeated text is essentially memorized — low loss, little new capability. MinHash rests on \"the probability of matching minimum hashes equals the Jaccard similarity\", using signatures plus LSH buckets to find near-duplicate groups and keeping the best-scoring copy. Exact hashing is only the first layer.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "预训练 = 因果 LM 目标 $\\mathcal{L}=-\\frac{1}{T}\\sum_t\\log p_\\theta(x_t|x_{<t})$ + 数据工程（清洗、MinHash 去重、配比），算力账 $C\\approx 6ND$，Chinchilla 甜区约 20 token/参数，现代模型普遍「数据远超甜区」。",
        "微调 = 在基座权重上继续优化，全参数代价高（优化器状态约 16 字节/参数）；SFT 用 loss mask 把损失限制在回答 token 上，$\\mathcal{L}_{\\text{SFT}}=-\\sum_t m_t\\log p_\\theta/\\sum_t m_t$。",
        "指令数据靠任务多样性取胜（FLAN 传统 → Self-Instruct/Evol-Instruct/蒸馏合成），学习率取预训练峰值的 1/10~1/100，warmup + 余弦衰减 + 梯度裁剪 1.0 + bf16 保证稳定。",
        "灾难性遗忘源于分布偏移下的全量覆写，用数据回放、小步数、LoRA、多任务混合缓解；补知识用继续预训练 CPT，改行为用 SFT。",
        "评估要分层：困惑度与 HellaSwag/MMLU/GSM8K/HumanEval 定位基座，MMLU-Pro/MATH/Arena 看指令模型，并始终警惕基准污染。",
      ],
      itemsEn: [
        "Pretraining = the causal-LM objective $\\mathcal{L}=-\\frac{1}{T}\\sum_t\\log p_\\theta(x_t|x_{<t})$ plus data engineering (cleaning, MinHash dedup, mixtures), with the compute ledger $C\\approx 6ND$ and a Chinchilla sweet spot near 20 tokens per parameter — modern models deliberately train far past it.",
        "Fine-tuning continues optimization from base weights; full fine-tuning is costly (about 16 bytes per parameter in optimizer state), while SFT confines loss to response tokens: $\\mathcal{L}_{\\text{SFT}}=-\\sum_t m_t\\log p_\\theta/\\sum_t m_t$.",
        "Instruction data wins through task diversity (the FLAN tradition → Self-Instruct/Evol-Instruct/distilled synthesis); learning rates sit at 1/10–1/100 of the pretraining peak, with warmup + cosine decay + grad-norm clipping at 1.0 + bf16 for stability.",
        "Catastrophic forgetting is wholesale overwriting under distribution shift; mitigate with replay data, fewer steps, LoRA, and multi-task mixtures. Continued pretraining (CPT) adds knowledge, SFT changes behavior.",
        "Evaluate in layers: perplexity and HellaSwag/MMLU/GSM8K/HumanEval locate base ability, MMLU-Pro/MATH/arena preference judge instruction models — and stay wary of benchmark contamination.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课把大语言模型课程里的下一 token 预测落地为一整套训练工程：语料、预算、稳定性与评估都建立在自回归交叉熵之上。微调的显存瓶颈正是下一门「LoRA 与混合专家」的出发点；而 SFT 之后的对齐阶段——奖励模型与 RLHF/DPO——在「指令微调与人类对齐」一课展开。",
      markdownEn:
        "This course turns the next-token prediction of the LLM course into a full training operation: corpora, budgets, stability, and evaluation all rest on autoregressive cross-entropy. The memory wall of fine-tuning is exactly where \"LoRA and Mixture of Experts\" begins; the alignment stage after SFT — reward models and RLHF/DPO — is developed in \"Instruction Tuning, RLHF and DPO\".",
      relatedCourses: ["llm-overview", "alignment-rlhf", "peft-moe"],
      relatedNodes: ["ai-pretraining", "ai-finetuning", "ai-llm", "ai-tokenization", "dl-loss"],
    },
  ],
};
