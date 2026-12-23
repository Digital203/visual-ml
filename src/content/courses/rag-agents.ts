import type { Course } from "@/lib/types";

export const ragAgentsCourse: Course = {
  slug: "rag-agents",
  moduleId: "modern-ai",
  order: 505,
  title: "RAG and AI Agents",
  titleZh: "检索增强生成与智能体",
  tagline: "让模型先查资料、再动手用工具",
  taglineEn: "Make the model look things up, then act with tools",
  description:
    "理解大语言模型为什么会幻觉、知识截止从何而来，掌握检索增强生成的完整链路：切块、嵌入、向量检索与混合检索、重排、提示组装与端到端评估；再进入智能体世界：函数调用、ReAct 循环、规划、记忆、多智能体与 MCP 协议，并建立「RAG vs 微调 vs 长上下文」的选型判断。",
  descriptionEn:
    "Understand why large language models hallucinate and where the knowledge cutoff comes from; master the full retrieval-augmented generation pipeline — chunking, embeddings, vector and hybrid retrieval, reranking, prompt assembly, and end-to-end evaluation; then enter the world of agents: function calling, the ReAct loop, planning, memory, multi-agent systems, and the MCP protocol, ending with a practical framework for choosing between RAG, fine-tuning, and long context.",
  difficulty: "intermediate",
  estimatedMinutes: 40,
  nodeIds: ["ai-rag", "ai-agents"],
  prerequisites: ["llm-overview"],
  widgets: [],
  accent: "#cf3a6b",
  glyph: "⌕",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能用余弦相似度 $\\cos\\theta=\\frac{a\\cdot b}{\\|a\\|\\,\\|b\\|}$ 解释向量检索的原理，并说明嵌入模型如何把文本映射为可比较的向量。",
        "能完整画出 RAG 链路「切块 → 嵌入 → 检索 → 重排 → 填入提示 → 生成」，并分析 chunk 大小与重叠对检索质量的双向影响。",
        "掌握检索侧 Recall@k / MRR 与生成侧忠实度（faithfulness）两类评估口径，知道混合检索 BM25 + 稠密向量各自补什么短板。",
        "能用 ReAct 循环「思考 → 行动 → 观察」描述智能体，写出函数调用 schema，并说明记忆与多智能体分工的作用。",
        "能依据「知识是否可变、是否需要溯源、缺知识还是缺技能」在 RAG、微调、长上下文之间做出选型。",
      ],
      itemsEn: [
        "Explain vector retrieval with the cosine similarity $\\cos\\theta=\\frac{a\\cdot b}{\\|a\\|\\,\\|b\\|}$, and describe how embedding models map text into comparable vectors.",
        "Draw the full RAG chain \"chunk → embed → retrieve → rerank → stuff the prompt → generate\" and analyze how chunk size and overlap cut both ways on retrieval quality.",
        "Master retrieval-side metrics (Recall@k / MRR) and generation-side faithfulness, and know which blind spots hybrid BM25 + dense retrieval covers for each side.",
        "Describe an agent with the ReAct loop \"think → act → observe\", write a function-calling schema, and explain the roles of memory and multi-agent division of labor.",
        "Choose among RAG, fine-tuning, and long context based on whether the knowledge changes, whether sources are required, and whether the gap is knowledge or skill.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么要给模型接上检索与工具？",
      markdown: `大语言模型的知识**冻结在训练语料的采集时刻**：预训练要数月时间、数千张加速卡，价格昂贵、频率很低，所以每个模型都自带一个「知识截止日期」。更麻烦的是，把几万亿 token 压进千亿参数本质上是一种**有损压缩**——模型记住的是分布与模式，而非逐条事实。于是当问题落在长尾（某公司三月的内部纪要、昨天发布的 API 变更），它要么承认不知道，要么一本正经地编造：这就是**幻觉**。2025 年以来推理模型（o 系列、DeepSeek-R1、Claude 的扩展思考）大幅减少了「不会做却硬答」的推理幻觉，但对「知识型幻觉」依然无能为力——不知道就是不知道。

解法直觉上非常朴素：**开卷考试**。让模型在回答前先去外部知识库检索相关材料，把证据塞进上下文再生成——这就是检索增强生成（RAG）。它把「知道什么」从参数里解放出来：知识库每天更新、成本几乎不变，还能给出**可溯源的引用**，满足企业最看重的可审计性。

而 2024–2026 年发生的第二步跃迁是：模型不只要**说**，还要**做**。函数调用让模型输出结构化 JSON 触发外部操作，ReAct 式循环让模型在多轮「思考—行动—观察」中自主使用搜索、代码执行、文件读写等工具。Claude Code、Cursor 里的智能体、OpenAI 的 AgentKit 与 Anthropic 的 Agent Skills，都是同一台「模型 + 循环 + 工具」引擎的不同外壳。

本课分两半：前半把 RAG 的每一环拆开讲透——嵌入与向量库、混合检索、重排、chunk 策略与端到端评估；后半搭起智能体的最小完整心智模型——函数调用、规划、记忆、多智能体与 MCP 协议，最后回答工程师最关心的问题：什么时候该用 RAG，什么时候微调或干脆塞进长上下文。`,
      markdownEn: `A large language model's knowledge is **frozen at the moment its training corpus was collected**: pretraining takes months, thousands of accelerators, and happens rarely, so every model ships with a knowledge cutoff. Worse, squeezing trillions of tokens into hundreds of billions of parameters is fundamentally **lossy compression** — the model stores distributions and patterns, not individual facts. So when a question lands in the long tail (some company's March internal minutes, an API change announced yesterday), it either admits ignorance or confidently invents: that is **hallucination**. Since 2025, reasoning models (the o-series, DeepSeek-R1, Claude's extended thinking) have sharply cut reasoning hallucinations of the "answers anyway without knowing" kind, but knowledge hallucinations persist — a model cannot cite what it never stored.

The fix is pleasingly mundane: **let it sit an open-book exam**. Before answering, retrieve relevant material from an external knowledge base and stuff the evidence into the context — retrieval-augmented generation (RAG). It decouples "what the model knows" from its weights: the knowledge base updates daily at near-zero marginal cost, and answers can carry **traceable citations**, which is exactly the auditability enterprises demand.

The second leap of 2024–2026: the model should not just **say**, it should **do**. Function calling lets the model emit structured JSON that triggers real operations, and a ReAct-style loop lets it drive search, code execution, and file read/write across multiple "think — act — observe" rounds. Claude Code, the agents inside Cursor, OpenAI's AgentKit, and Anthropic's Agent Skills are different shell casings on the same "model + loop + tools" engine.

This course has two halves. The first takes RAG apart piece by piece — embeddings and vector stores, hybrid retrieval, reranking, chunking strategy, end-to-end evaluation. The second builds a minimal, complete mental model of agents — function calling, planning, memory, multi-agent systems, the MCP protocol — and closes with the question every engineer eventually asks: when should you use RAG, when should you fine-tune, and when should you just dump everything into a long context?`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `先建一个 RAG 的心智模型：**闭卷考试的学生**参数化模型就是闭卷考生——记得牢但必有不记得的地方，而且不会承认，答不上来就合理想象（幻觉源于「补全模式」而非「知道事实」）。RAG 把它改成开卷：先翻资料，再照着资料作答。整条链路里最关键的器官是**嵌入模型**——它把文本投影到一张「语义地图」上：意思相近的句子坐得近，字面不同但主题相同的表达也可能相邻。检索就是在这张地图上找离问题最近的几块资料，**余弦相似度**衡量的是方向的一致程度（谈语义，抛开文本长短），所以嵌入向量通常先归一化再比较。

但开卷考生还有一个隐藏弱点：**只以给到的资料为限**。资料没检索到，再强的模型也编不出；检索回来一堆不相干的噪声，模型反而可能被带偏。所以 RAG 的质量上限由检索决定，生成只是在天花板下施工——这就是为什么工程投入的大头在切块、混合检索与重排，而不是换更大的模型。

**切块**像给图书馆编索引：块太小，一段话被腰斩、上下文丢失，检索命中却读不懂；块太大，一块里掺多个主题，向量被平均成「谁都不像」。常见折中是几百 token 一块加少量重叠，或「小块检索、大块喂给模型」的父子结构。

智能体的直觉则是**给聪明实习生配工位与工具**。它不再一次性交卷，而是拿任务、拆步骤：先想（「需要先查订单号」），再做（调用查询工具），看一眼结果（观察），再想下一步……循环到任务完成或触发预算上限。**上下文窗口就是它的工作记忆**——桌面就这么大，做过长任务必须把中间结论归档（写文件、存摘要），否则早期约定会被挤出桌面。这也是记忆系统与「压缩上下文」在真实智能体里如此重要的原因。`,
      markdownEn: `Start with the mental model for RAG: a **student taking a closed-book exam**. A parameterized model is exactly that — a strong memory with inevitable gaps, no willingness to admit them, and a habit of plausible invention when stumped (hallucination comes from "completing patterns", not "knowing facts"). RAG converts the exam to open-book: look things up first, then answer from the material. The key organ is the **embedding model**, which projects text onto a "semantic map" where sentences with similar meaning sit close together, and phrasings that share a topic but not a word may end up neighbors. Retrieval is just finding the chunks nearest the question on that map; **cosine similarity** measures agreement of direction (meaning, regardless of length), which is why embeddings are usually normalized before comparison.

But the open-book student has a hidden weakness: **it can only use what lands on its desk**. Miss the right passage and even a frontier model cannot conjure it; flood the desk with noise and the model may be dragged off-course. Retrieval therefore sets the quality ceiling of RAG, and generation merely builds beneath that ceiling — the reason the engineering effort goes into chunking, hybrid retrieval, and reranking rather than into a bigger model.

**Chunking** is like indexing a library: chunks too small and a passage is beheaded, context lost, hit yet unintelligible; chunks too large and each one blends several topics, its vector averaged into "resembling nothing". The usual compromise is a few hundred tokens per chunk with slight overlap, or a parent-child scheme — retrieve small chunks, feed the model their larger parents.

For agents, picture **a smart intern given a desk and tools**. Instead of turning in one answer, it takes a task and decomposes it: think ("I need the order number first"), act (call the lookup tool), look at the result (observe), think again — looping until the task is done or a budget trips. **The context window is its working memory** — the desk is only so big, so long tasks require archiving intermediate conclusions (files, summaries) or early agreements get swept off the desk. Hence why memory systems and context compaction matter so much in real agents.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**幻觉（Hallucination）**：模型生成流畅但无事实依据的内容；成因包括训练时的曝光偏差与「总有下一个词要预测」的目标本身，知识截止（knowledge cutoff）则让过期知识成为系统性来源。",
        "**嵌入（Embedding）**：用对比学习训练的编码器把文本映射为几百到几千维向量，语义相近则向量夹角小；代表模型有 OpenAI text-embedding-3、BGE、GTE、Cohere embed 等。",
        "**向量库与近似最近邻（ANN）**：百万级以上向量无法逐一比较，HNSW 用多层图结构把检索复杂度降到约 $O(\\log n)$，配合 IVF、量化（如 Facebook FAISS、Qdrant、Milvus、pgvector）构成现代向量库底座。",
        "**RAG 全流程**：文档切块 → 批量嵌入入库 → 查询嵌入 → 向量检索 → 重排 → 把证据与指令组装进提示 → 生成带引用的回答；任何一环失效都会体现在最终答案上。",
        "**切块策略（Chunking）**：固定长度 + 重叠、按标题/段落等结构切、语义切块（按主题转折断开）、父子/小块检索大块生成（如 Anthropic 提出的 contextual retrieval：给每块附加上下文说明再嵌入）。",
        "**混合检索（Hybrid search）**：稠密向量擅长同义改写匹配，对专有名词、代码、编号却常失灵；BM25 是词频加权的稀疏匹配，两者结果用倒数排序融合（RRF）合并，是企业知识库的默认配置。",
        "**重排（Reranking）**：检索回来的 top 几十名候选与问题的相关度需要更精细判断，交叉编码器（如 bge-reranker、Cohere Rerank）把「问题 + 文档」一起送进模型逐对打分，精度高但贵，只用于精排少量候选。",
        "**检索评估**：用 Recall@k、命中率（hit rate）、MRR 等离线指标在带标注的查询集上评检索；生成侧用忠实度（答案是否全部有据可依）与答案相关性评分，RAGAS、LangSmith 等把两套指标自动化。",
        "**GraphRAG**：微软提出的变体，先让大模型从语料抽取实体关系图、生成社区摘要，检索时利用图结构回答「跨文档的全局性问题」，代价是索引阶段推理开销显著。",
        "**函数调用（Function calling / tool use）**：用 JSON schema 声明工具的名称、参数与用途，模型输出结构化的调用请求，由外部执行后把结果回填到对话；2025 年起各厂商普遍支持并行调用与代码执行型工具。",
        "**ReAct 循环**：Reason + Act，模型交替产出「思考」文本与「行动」工具调用，观察结果继续推进，直至给出最终答案；这是 Claude Code、Deep Research、计算机使用智能体等共同的核心骨架。",
        "**规划与记忆**：复杂任务先列计划再执行（plan-and-execute），必要时反思重试（Reflexion）；记忆分短期（对话内）、情节（跨会话事件日志）与语义（提炼后的长期事实），常用向量检索按需召回。",
        "**多智能体与 MCP**：一个 orchestrator 把子任务派给专注的智能体（检索、编码、审查）可提升复杂任务成功率，但 token 成本数倍增长；MCP（Model Context Protocol）由 Anthropic 于 2024 年发起，把「工具与上下文如何接入模型」标准化为跨厂商协议。",
      ],
      itemsEn: [
        "**Hallucination**: fluent but factually groundless generation; causes include exposure bias in training and the \"always predict a next token\" objective itself, while the knowledge cutoff makes stale knowledge a systematic source.",
        "**Embedding**: an encoder trained with contrastive learning maps text into vectors of a few hundred to a few thousand dimensions; closer meaning means smaller angle. Representative models: OpenAI text-embedding-3, BGE, GTE, Cohere embed.",
        "**Vector stores and approximate nearest neighbors (ANN)**: beyond a million vectors exhaustive comparison is hopeless; HNSW uses a multi-layer graph to bring retrieval down to roughly $O(\\log n)$, and combined with IVF and quantization (Facebook FAISS, Qdrant, Milvus, pgvector) it forms the backbone of modern vector stores.",
        "**The RAG pipeline**: chunk documents → embed and index → embed the query → vector retrieval → rerank → assemble evidence and instructions into the prompt → generate a cited answer; a failure anywhere shows up in the final answer.",
        "**Chunking strategy**: fixed length with overlap, structure-aware splits (headings/paragraphs), semantic chunking (break at topic shifts), and parent-child schemes — retrieve small chunks, feed larger parents (cf. Anthropic's contextual retrieval: prepend a context blurb to each chunk before embedding).",
        "**Hybrid search**: dense vectors shine on paraphrase matching yet often miss proper nouns, code, and identifiers; BM25 is frequency-weighted sparse lexical matching; merge both with reciprocal rank fusion (RRF) — the default for enterprise knowledge bases.",
        "**Reranking**: the top few dozen retrieved candidates need finer relevance judgment; cross-encoders (bge-reranker, Cohere Rerank) score each \"question + document\" pair jointly — accurate but expensive, so they only rescore a small candidate set.",
        "**Retrieval evaluation**: score retrieval offline on a labeled query set with Recall@k, hit rate, and MRR; on the generation side score faithfulness (is every claim grounded) and answer relevance, automated by tools such as RAGAS and LangSmith.",
        "**GraphRAG**: a Microsoft variant that first has an LLM extract an entity-relation graph and community summaries from the corpus, then exploits graph structure to answer \"global questions spanning documents\" — at a steep indexing-time inference cost.",
        "**Function calling (tool use)**: JSON schemas declare each tool's name, parameters, and purpose; the model emits a structured call request, external code executes it, and the result is appended to the conversation; since 2025 vendors broadly support parallel calls and code-execution tools.",
        "**The ReAct loop**: Reason + Act — the model alternates free-text thinking with tool-call actions and reads back observations until it produces a final answer; the shared skeleton of Claude Code, Deep Research, and computer-use agents.",
        "**Planning and memory**: decompose complex tasks up front (plan-and-execute) and reflect-and-retry when needed (Reflexion); memory splits into short-term (in-conversation), episodic (cross-session event logs), and semantic (distilled long-term facts), typically recalled on demand via vector search.",
        "**Multi-agent and MCP**: an orchestrator dispatching subtasks to specialist agents (retrieval, coding, review) lifts success rates on complex tasks but multiplies token cost; MCP (Model Context Protocol), launched by Anthropic in 2024, standardizes how tools and context plug into models across vendors.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 余弦相似度与向量检索

把每块文档 $d$ 与查询 $q$ 编码为向量 $e_d, e_q \\in \\mathbb{R}^m$，相关度取夹角余弦：

$$\\mathrm{sim}(q, d) = \\cos\\theta = \\frac{e_q \\cdot e_d}{\\|e_q\\|\\, \\|e_d\\|} = \\frac{\\sum_{i=1}^{m} e_{q,i}\\, e_{d,i}}{\\sqrt{\\sum_i e_{q,i}^2}\\,\\sqrt{\\sum_i e_{d,i}^2}}$$

嵌入模型通常输出已归一化的向量，此时 $\\mathrm{sim}(q,d) = e_q \\cdot e_d$，且与欧氏距离单调等价：$\\|e_q - e_d\\|^2 = 2 - 2\\,e_q \\cdot e_d$。检索即取回相似度最大的 $k$ 块：$\\mathcal{R}_k = \\mathrm{top}\\text{-}k_{d \\in \\mathcal{D}}\\ \\mathrm{sim}(q, d)$。选择余弦而非点积或欧氏距离，是为了让长短文本可比——方向即语义，模长只是长度。

### 2. 检索质量：Recall@k 与 MRR

给定带标准答案的查询集，每个查询有若干「相关文档」$\\mathcal{G}_q$：

$$\\mathrm{Recall@}k = \\frac{|\\mathcal{R}_k \\cap \\mathcal{G}_q|}{|\\mathcal{G}_q|}, \\qquad \\mathrm{MRR} = \\frac{1}{|Q|}\\sum_{q \\in Q} \\frac{1}{\\mathrm{rank}_q}$$

其中 $\\mathrm{rank}_q$ 是查询 $q$ 第一个相关文档出现的位次（未出现记 0）。Recall@k 回答「$k$ 个坑位里捞到多少证据」，MRR 回答「证据排得够不够靠前」。重排、切块调整都应在这样的离线指标上验证，而不是凭感觉。生成侧的忠实度可形式化为：答案中可被检索证据支持的断言比例，实践中由大模型裁判逐断言核查。

### 3. 生成端的核采样（top-p）

检索完成、填入提示后，生成时常用核采样控制随机性：先把候选按概率降序排列，取累计概率刚超过 $p$ 的最小前缀集合 $V^{(p)}$，只在其中按原概率重新归一化采样：

$$V^{(p)} = \\arg\\min_{V' \\subseteq V} |V'| \\quad \\mathrm{s.t.} \\quad \\sum_{v \\in V'} p(v) \\ge p$$

与固定 top-k 相比，$p$（如 0.95）让候选集大小自适应于分布的尖锐程度：事实问答分布尖锐时几乎不裁剪，创意写作分布平坦时保留广度。检索问答场景通常压低温度以求稳定复述证据。

### 4. 把智能体写成一个循环

把智能体看作部分可观测决策的极简形式化：状态是对话历史 $h_t = (x, a_1, o_1, \\dots, a_{t-1}, o_{t-1})$（任务 $x$ 与历次行动—观察对），策略即大模型 $\\pi_\\theta$，每步要么输出结束信号（最终答案），要么输出一个工具调用 $a_t \\sim \\pi_\\theta(\\cdot \\mid h_t)$，环境返回观察 $o_t = \\mathcal{T}(a_t)$。任务效用 $U(h_T)$ 只有走完整条轨迹才可评估，因此智能体优化的是**序列决策**问题而非单步生成。这解释了为什么单步基准高分不等于智能体好用：误差会沿轨迹累积，上下文管理（记忆、压缩）与工具反馈质量成为瓶颈；也解释了终止条件与预算上限（最大步数、token 配额）为何是工程上的必需品。`,
      markdownEn: `### 1. Cosine similarity and vector retrieval

Encode each chunk $d$ and the query $q$ as vectors $e_d, e_q \\in \\mathbb{R}^m$ and score relevance by the cosine of the angle between them:

$$\\mathrm{sim}(q, d) = \\cos\\theta = \\frac{e_q \\cdot e_d}{\\|e_q\\|\\, \\|e_d\\|} = \\frac{\\sum_{i=1}^{m} e_{q,i}\\, e_{d,i}}{\\sqrt{\\sum_i e_{q,i}^2}\\,\\sqrt{\\sum_i e_{d,i}^2}}$$

Embedding models typically emit normalized vectors, so $\\mathrm{sim}(q,d) = e_q \\cdot e_d$, and the measure is monotonically equivalent to Euclidean distance: $\\|e_q - e_d\\|^2 = 2 - 2\\,e_q \\cdot e_d$. Retrieval then takes the $k$ chunks with the largest similarity: $\\mathcal{R}_k = \\mathrm{top}\\text{-}k_{d \\in \\mathcal{D}}\\ \\mathrm{sim}(q, d)$. Cosine is preferred over raw dot product or Euclidean distance so that long and short texts stay comparable — direction carries meaning, magnitude only carries length.

### 2. Retrieval quality: Recall@k and MRR

On a query set with gold labels, each query carries a set of relevant documents $\\mathcal{G}_q$:

$$\\mathrm{Recall@}k = \\frac{|\\mathcal{R}_k \\cap \\mathcal{G}_q|}{|\\mathcal{G}_q|}, \\qquad \\mathrm{MRR} = \\frac{1}{|Q|}\\sum_{q \\in Q} \\frac{1}{\\mathrm{rank}_q}$$

where $\\mathrm{rank}_q$ is the position of the first relevant document for query $q$ (zero if absent). Recall@k asks "how much of the evidence fits in $k$ slots"; MRR asks "is that evidence ranked near the top". Reranking and chunking changes must be validated on such offline metrics rather than gut feeling. Faithfulness on the generation side formalizes as the fraction of claims in the answer supported by the retrieved evidence, typically checked claim-by-claim by an LLM judge in practice.

### 3. Nucleus sampling on the generation side

Once retrieval is done and the prompt is assembled, nucleus sampling controls randomness: sort candidates by descending probability, take the smallest prefix $V^{(p)}$ whose cumulative probability first reaches $p$, and resample from the renormalized distribution over it:

$$V^{(p)} = \\arg\\min_{V' \\subseteq V} |V'| \\quad \\mathrm{s.t.} \\quad \\sum_{v \\in V'} p(v) \\ge p$$

Unlike fixed top-k, a value like $p = 0.95$ makes the candidate set adapt to the sharpness of the distribution: factual questions with peaked distributions are barely trimmed, creative writing with flat distributions keeps its breadth. Retrieval question-answering usually lowers the temperature so evidence gets restated reproducibly.

### 4. Writing an agent as a loop

Formalize an agent as minimal partially-observable decision making: the state is the conversation history $h_t = (x, a_1, o_1, \\dots, a_{t-1}, o_{t-1})$ (task $x$ plus past action–observation pairs); the policy is the LLM $\\pi_\\theta$. Each step either emits a stop signal (the final answer) or a tool call $a_t \\sim \\pi_\\theta(\\cdot \\mid h_t)$, and the environment returns observation $o_t = \\mathcal{T}(a_t)$. Task utility $U(h_T)$ is only observable after the whole trajectory, so an agent optimizes a **sequential decision** problem, not a single-step generation. This is why strong single-step benchmarks do not translate into strong agents: errors compound along the trajectory, and context management (memory, compaction) plus tool-feedback quality become the bottlenecks — and why termination conditions and budget caps (max steps, token quotas) are engineering necessities.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `图解分上下两条流水线。上栏是 **RAG 数据流**：左侧知识库文档被切分成彩色小块，每块经嵌入模型变成二维平面上的一个点（语义地图的投影示意）；用户查询同样变成一个点，图中以射线找出最近的 $k$ 块，高亮命中区域；命中的块先进重排器按相关度重新排序，再与系统指令、用户问题拼装成最终提示，交给右侧的大模型生成带脚注引用的回答。可以在图上直观看到「查询点落在两簇之间」的失败情形——这就是召回不足，答案注定勉强。

下栏是 **智能体循环**：中心是模型节点，四周环绕工具节点（搜索、计算器、代码执行、数据库）。动画沿「思考 → 行动 → 观察」转动：模型先产出一段灰色思考气泡，再发出一个带箭头的工具调用，工具返回的观察以彩色回执贴回对话带；对话带滚动增长，右上角实时显示上下文占用条——多次循环后条带逼近上限，触发「压缩/摘要」事件，早期的原始观察被一行摘要替换。两个面板共用一句注解：**检索设定上限，循环消耗预算**——这就是 RAG 与智能体各自的命门。`,
      markdownEn: `The diagram runs two pipelines. The top panel is the **RAG data flow**: knowledge-base documents on the left are split into colored chunks, each turned by an embedding model into a point on a 2-D plane (a projected sketch of the semantic map); the user's query becomes a point too, and a ray finds the $k$ nearest chunks with the hit region highlighted; the winners pass through a reranker for a second ordering, then get stitched with system instructions and the question into the final prompt handed to the LLM on the right, which emits a footnote-cited answer. The figure also shows the failure case where "the query point falls between two clusters" — poor recall, and the answer is doomed to limp.

The bottom panel is the **agent loop**: a model node at the center surrounded by tool nodes (search, calculator, code execution, database). The animation spins the "think → act → observe" cycle: the model emits a gray thought bubble, fires a tool call along an arrow, and the tool's observation comes back as a colored receipt pasted into the conversation tape; the tape scrolls and grows while a context-usage bar in the corner fills up — after enough loops the bar nears its cap and a "compact/summarize" event fires, replacing raw early observations with a one-line summary. Both panels share one caption: **retrieval sets the ceiling, the loop spends the budget** — the vital organ of RAG and of agents respectively.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

# ---------- 1) 最小 RAG 检索：内存向量库 + 余弦相似度 ----------
def embed(texts):
    """玩具嵌入：按字符三元组计数并 L2 归一化（真实场景换成嵌入模型）"""
    vocab = {g: i for i, g in enumerate(
        sorted({t[k:k+3] for t in texts for k in range(len(t) - 2)}))}
    X = np.zeros((len(texts), len(vocab)))
    for r, t in enumerate(texts):
        for k in range(len(t) - 2):
            X[r, vocab[t[k:k+3]]] += 1          # 统计三元组频次
    return X / (np.linalg.norm(X, axis=1, keepdims=True) + 1e-9)

docs = ["扩散模型通过逐步去噪生成图像",
        "RAG 先检索再让大模型依据证据回答",
        "学习率过大时训练损失会震荡不降",
        "智能体循环让模型反复调用工具完成任务"]
index = embed(docs)                              # 建库：文档 -> 向量

def retrieve(query, k=2):
    q = embed([query] + docs)[:1]                # 查询与文档同一套编码
    sims = (q @ index.T)[0]                      # 归一化后点积 = 余弦相似度
    return [docs[i] for i in sims.argsort()[::-1][:k]]

hits = retrieve("怎么让模型先查资料再回答？")
prompt = "仅依据资料回答。\\n资料：\\n- " + "\\n- ".join(hits)
print("检索命中:", hits)                          # 第 2、4 块应排最前

# ---------- 2) 函数调用循环骨架（ReAct 的最小形态）----------
TOOLS = {"search": lambda q: f"[结果: {q} 的 3 条网页]"}

def agent(task, model, max_steps=6):
    msgs = [{"role": "user", "content": task}]
    for _ in range(max_steps):                   # 预算上限：防止无限循环
        step = model(msgs)                       # 模型决定：说话 or 调工具
        if step["type"] == "answer":
            return step["content"]
        obs = TOOLS[step["tool"]](step["input"]) # 行动：真正执行工具
        msgs.append({"role": "tool", "content": obs})  # 观察回填上下文
    return "步数用尽，交回人工"
\`\`\`

> 实际项目里嵌入换成 HuggingFace \`sentence-transformers\`（如 \`BAAI/bge-m3\`）或 API 嵌入，向量库换成 FAISS / pgvector / Qdrant 并启用 HNSW 索引；函数调用循环直接用 OpenAI \`tools\` 参数、Anthropic \`tool_use\` 块或 LangGraph 等框架，并加上并行工具调用、失败重试与上下文压缩。上面的玩具只为呈现「检索 = 归一化点积取 top-k，智能体 = 模型决策 + 工具执行 + 观察回填」这两个不变的内核。`,
      markdownEn: `\`\`\`python
import numpy as np

# ---------- 1) Minimal RAG retrieval: in-memory store + cosine similarity ----------
def embed(texts):
    """Toy embedding: count character trigrams, then L2-normalize (swap in a real embedding model)"""
    vocab = {g: i for i, g in enumerate(
        sorted({t[k:k+3] for t in texts for k in range(len(t) - 2)}))}
    X = np.zeros((len(texts), len(vocab)))
    for r, t in enumerate(texts):
        for k in range(len(t) - 2):
            X[r, vocab[t[k:k+3]]] += 1          # count trigram frequencies
    return X / (np.linalg.norm(X, axis=1, keepdims=True) + 1e-9)

docs = ["diffusion models generate images by stepwise denoising",
        "RAG retrieves first, then lets the LLM answer from evidence",
        "training loss oscillates when the learning rate is too large",
        "agent loops let the model call tools repeatedly to finish tasks"]
index = embed(docs)                              # build the store: docs -> vectors

def retrieve(query, k=2):
    q = embed([query] + docs)[:1]                # query encoded like the docs
    sims = (q @ index.T)[0]                      # dot product of unit vectors = cosine
    return [docs[i] for i in sims.argsort()[::-1][:k]]

hits = retrieve("how to make the model look things up before answering?")
prompt = "Answer using only the evidence.\\nEvidence:\\n- " + "\\n- ".join(hits)
print("retrieved:", hits)                         # chunks 2 and 4 should rank first

# ---------- 2) Function-calling loop skeleton (ReAct in minimal form) ----------
TOOLS = {"search": lambda q: f"[results: 3 web pages for {q}]"}

def agent(task, model, max_steps=6):
    msgs = [{"role": "user", "content": task}]
    for _ in range(max_steps):                   # budget cap: no infinite loops
        step = model(msgs)                       # model decides: speak or call a tool
        if step["type"] == "answer":
            return step["content"]
        obs = TOOLS[step["tool"]](step["input"]) # act: really execute the tool
        msgs.append({"role": "tool", "content": obs})  # feed observation back
    return "out of steps, escalating to a human"
\`\`\`

> In production, swap the toy embedder for HuggingFace \`sentence-transformers\` (e.g. \`BAAI/bge-m3\`) or an API embedding service, and the in-memory store for FAISS / pgvector / Qdrant with HNSW indexing; build the loop with OpenAI's \`tools\` parameter, Anthropic's \`tool_use\` blocks, or a framework like LangGraph, adding parallel tool calls, retries, and context compaction. The toy code exists to expose the two invariants: "retrieval = top-k over dot products of unit vectors; agent = model decides, tool executes, observation goes back into context".`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **企业知识库问答**：客服手册、法律合同、内部 wiki 接入 RAG 是最普遍的大语言模型落地形态；混合检索加重排几乎是标配，答案附带页码级引用以满足审计。微软 Copilot、各厂商的「与文档对话」产品内核都是这条链路。
- **深度研究（Deep Research）**：OpenAI、Google、Perplexity 的深度研究产品把「搜索 + 阅读 + 综合」交给智能体长时间运行，产出带引用的长报告；其本质是带网页工具的 ReAct 循环加写作阶段。
- **编程智能体**：Claude Code、Cursor、GitHub Copilot Agent 在真实代码库上自主搜索、编辑、跑测试、修错误，多智能体分工（实现者 + 审查者）在大型重构中已常态化；模型能可靠地连续工作数十分钟到数小时。
- **客服与流程自动化**：函数调用把「查订单、退款、改地址」映射为带校验的结构化操作，模型只做路由与话术，关键写操作保留人工确认（human-in-the-loop）。
- **选型经验**：知识频繁变化、需要溯源 → RAG；缺的是格式、风格、领域话术这类「技能」→ 微调或小模型蒸馏；资料总量稳定且不大、又要跨文档全局推理 → 直接长上下文（注意成本随长度增长与「中间遗忘」现象）。三者常组合：长上下文装骨架、RAG 供证据、微调定风格、智能体跑流程。`,
      markdownEn: `- **Enterprise knowledge-base question answering**: plugging service manuals, legal contracts, and internal wikis into RAG is the single most common LLM deployment pattern; hybrid search plus reranking is near-universal, with page-level citations to satisfy auditors. Microsoft Copilot and every vendor's "chat with your docs" product run this exact pipeline inside.
- **Deep Research**: OpenAI, Google, and Perplexity hand "search, read, synthesize" to an agent running for extended periods to produce cited long-form reports — in essence a ReAct loop with web tools plus a writing stage.
- **Coding agents**: Claude Code, Cursor, and the GitHub Copilot agent autonomously search, edit, run tests, and fix errors in real codebases; multi-agent division of labor (implementer plus reviewer) is already routine in large refactors, and models now work reliably for tens of minutes to hours at a stretch.
- **Service and process automation**: function calling maps "look up the order, refund, change the address" onto validated structured operations; the model only does routing and phrasing while critical writes keep a human-in-the-loop confirmation.
- **Selection rules of thumb**: knowledge changes often and needs sourcing → RAG; the gap is a skill such as format, style, or domain jargon → fine-tuning or a distilled small model; the corpus is stable, modest, and demands global cross-document reasoning → just use long context (mind cost scaling with length and the "lost in the middle" effect). The three are routinely combined: long context carries the skeleton, RAG supplies evidence, fine-tuning sets the style, agents run the process.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "ra-q1",
          question: "为什么检索增强生成能显著缓解大模型的幻觉问题？",
          options: [
            "因为它把模型的知识重新写进了参数里，等于持续预训练",
            "因为它在生成前把外部证据放进上下文，让模型依据材料作答，可检索、可溯源，且不依赖参数里那份有损记忆",
            "因为它把模型温度强制设为零，输出完全确定",
            "因为它大幅减少了模型的参数量",
          ],
          correctIndex: 1,
          explanation:
            "RAG 不改动任何权重，只是把「闭卷」变成「开卷」：证据来自外部知识库，可每天更新并附引用。知识存在参数里是有损压缩，而检索把知识外置，这正是它能缓解知识型幻觉的原因。",
        },
        {
          id: "ra-q2",
          question: "关于向量检索与嵌入，下列哪种说法正确？",
          options: [
            "用余弦相似度而非原始点积，是为了让长短不同的文本可比：方向表达语义，模长只是文本长度",
            "嵌入向量的维度越高，检索就一定越准确",
            "BM25 属于稠密向量检索，向量库里的 HNSW 属于关键词检索",
            "切块越小，检索质量一定越好，因为定位更精确",
          ],
          correctIndex: 0,
          explanation:
            "嵌入模型输出通常已归一化，此时余弦相似度就等于点积，且与欧氏距离单调等价。BM25 是稀疏词法匹配、HNSW 是近似最近邻图索引；切块过小会切断上下文，需靠重叠或父子块补偿。",
        },
        {
          id: "ra-q3",
          question: "智能体与普通一次性问答最本质的区别是什么？",
          options: [
            "智能体使用的模型参数量更大",
            "智能体在「思考—行动—观察」的循环里多次调用工具，状态沿轨迹累积、只有走完整个任务才能评估效用，因此是序列决策问题",
            "智能体不需要提示词",
            "智能体不会犯错，所以可以无人值守",
          ],
          correctIndex: 1,
          explanation:
            "函数调用让模型的输出变成真实操作，观察结果再回填上下文，形成部分可观测的序列决策。误差会沿轨迹累积，所以需要预算上限、终止条件与上下文压缩，这也是单步基准高分不等于智能体好用。",
        },
      ],
      quizEn: [
        {
          id: "ra-q1",
          question: "Why does retrieval-augmented generation markedly reduce hallucination in large language models?",
          options: [
            "Because it rewrites the model's knowledge into its weights, acting as continual pretraining",
            "Because it places external evidence into the context before generation, so the model answers from material that is retrievable and citable, without relying on the lossy memory in its parameters",
            "Because it forces the temperature to zero, making output fully deterministic",
            "Because it greatly reduces the model's parameter count",
          ],
          correctIndex: 1,
          explanation:
            "RAG changes no weights; it turns a closed-book exam into an open-book one. Evidence comes from an external knowledge base that updates daily and can be cited. Knowledge held in parameters is lossy compression, and retrieval externalizes it — which is exactly why knowledge-type hallucinations drop.",
        },
        {
          id: "ra-q2",
          question: "Which statement about vector retrieval and embeddings is correct?",
          options: [
            "Cosine similarity is used rather than the raw dot product so that texts of different lengths stay comparable: direction carries meaning, magnitude only carries length",
            "Higher embedding dimensionality always means more accurate retrieval",
            "BM25 is dense vector retrieval while HNSW in vector stores is keyword retrieval",
            "Smaller chunks always yield better retrieval, because localization is more precise",
          ],
          correctIndex: 0,
          explanation:
            "Embedding models usually output normalized vectors, so cosine similarity equals the dot product and is monotonically equivalent to Euclidean distance. BM25 is sparse lexical matching and HNSW is a graph-based approximate nearest-neighbor index; chunks that are too small sever context and need overlap or parent chunks to compensate.",
        },
        {
          id: "ra-q3",
          question: "What is the most essential difference between an agent and ordinary one-shot question answering?",
          options: [
            "An agent uses a model with more parameters",
            "An agent calls tools repeatedly inside a think-act-observe loop; state accumulates along the trajectory and utility can only be judged after the whole task, making it a sequential decision problem",
            "An agent needs no prompt",
            "An agent never makes mistakes, so it can run unattended",
          ],
          correctIndex: 1,
          explanation:
            "Function calling turns model output into real operations, and observations are fed back into context, yielding partially observable sequential decision making. Errors compound along the trajectory, which is why budget caps, termination conditions, and context compaction are needed — and why high single-step benchmark scores do not imply a good agent.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "幻觉与知识截止源于「参数即有损压缩」：RAG 把知识外置到可更新、可溯源的检索库，检索质量决定答案上限。",
        "RAG 链路：切块 → 嵌入 → 向量检索 → 重排 → 组装提示 → 生成；相似度用 $\\cos\\theta=\\frac{e_q\\cdot e_d}{\\|e_q\\|\\|e_d\\|}$，大规模检索靠 HNSW 等 ANN 索引。",
        "稠密向量补语义改写、BM25 补精确词项，用倒数排序融合；评估分检索侧 Recall@k / MRR 与生成侧忠实度两套。",
        "智能体 = 模型 + 循环 + 工具：$a_t \\sim \\pi_\\theta(\\cdot|h_t)$，观察回填历史，是只能整轨评估的序列决策，故需规划、记忆、预算与终止条件。",
        "选型口诀：知识常变要溯源用 RAG，缺技能用微调，资料少而需全局推理用长上下文；MCP 正把工具接入标准化。",
      ],
      itemsEn: [
        "Hallucination and the knowledge cutoff stem from \"parameters as lossy compression\"; RAG externalizes knowledge into an updatable, citable store, and retrieval quality caps answer quality.",
        "The RAG chain: chunk → embed → vector retrieval → rerank → assemble the prompt → generate; similarity is $\\cos\\theta=\\frac{e_q\\cdot e_d}{\\|e_q\\|\\|e_d\\|}$, and large-scale retrieval leans on ANN indexes such as HNSW.",
        "Dense vectors cover paraphrase, BM25 covers exact terms, fused by reciprocal rank fusion; evaluation splits into retrieval-side Recall@k / MRR and generation-side faithfulness.",
        "An agent is model + loop + tools: $a_t \\sim \\pi_\\theta(\\cdot|h_t)$, observations appended to history, a sequential decision problem evaluable only per trajectory — hence planning, memory, budgets, and termination conditions.",
        "Selection mantra: shifting knowledge needing sources → RAG; missing skill → fine-tuning; small-but-global corpora → long context; MCP is standardizing how tools plug in.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "RAG 的检索层直接建立在嵌入与向量表示之上，而重排器与生成器都是 Transformer 编码器的应用；「知识外置 vs 内化」这条主线在下一门「预训练与微调」里以参数更新的形式再次出现。智能体的工具使用与强化学习中的序贯决策同构，理解策略 $\\pi_\\theta$ 与轨迹回报的关系会让后续 RLHF 与智能体训练（如用强化学习优化多步工具调用）轻松许多。",
      markdownEn:
        "The retrieval layer of RAG sits directly on embeddings and vector representations, while both reranker and generator are applications of the Transformer encoder; the \"knowledge externalized versus internalized\" thread resurfaces as parameter updates in the next course, Pretraining and Fine-tuning. Tool use in agents is isomorphic to sequential decision making in reinforcement learning — relating the policy $\\pi_\\theta$ to trajectory return makes the later RLHF and agentic-training material (e.g. optimizing multi-step tool use with reinforcement learning) much easier.",
      relatedCourses: ["llm-overview", "transformer", "diffusion"],
      relatedNodes: ["ai-rag", "ai-agents", "ai-embeddings", "ai-llm"],
    },
  ],
};
