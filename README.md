# 图解ML · Visual ML

**Learn Machine Learning by Seeing, Exploring and Asking.**

一个以交互式可视化为核心、由 AI Agent 提供伴随式辅导的机器学习学习平台。

- **Structured Learning**：系统化课程，统一教学结构（目标 → 动机 → 直觉 → 概念 → 数学 → 图解 → 实验 → 代码 → 应用 → 测试 → 总结 → 关联）。
- **Interactive Visualization**：所有实验在浏览器中用真实数值计算驱动（纯 TypeScript 实现的前向/反向传播、注意力矩阵、梯度下降等），不是预设动画。
- **AI Tutor**：理解当前课程、章节与图解的伴随式导师，支持直觉 / 数学 / 图解 / 代码 / 举例 / 测试理解六种讲解模式，流式输出。

---

## 快速启动

环境要求：Node.js ≥ 20.9（推荐 22/24）与 npm。

```bash
npm install
npm run dev        # http://localhost:3000
```

其他命令：

```bash
npm run build      # 生产构建
npm start          # 运行生产构建
npm test           # 运行核心算法单元测试（Vitest）
npm run typecheck  # TypeScript 检查
npm run lint       # ESLint
```

## 配置 LLM API

AI Tutor 通过服务端代理调用**任何 OpenAI 兼容的 Chat Completions 接口**，API Key 不会暴露到前端。

1. 编辑项目根目录的 `.env.local`（可从 `.env.example` 复制）：

```env
LLM_API_KEY=sk-your-key
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

2. 重启 `npm run dev`。

常见供应商的配置示例：

| 供应商 | `LLM_BASE_URL` | `LLM_MODEL` 示例 |
|---|---|---|
| OpenAI | `https://api.openai.com/v1` | `gpt-4o-mini` |
| DeepSeek | `https://api.deepseek.com/v1` | `deepseek-chat` |
| Moonshot | `https://api.moonshot.cn/v1` | `moonshot-v1-8k` |
| OpenRouter | `https://openrouter.ai/api/v1` | `openai/gpt-4o-mini` |
| 本地 Ollama | `http://localhost:11434/v1` | `llama3.1:8b`（Key 可填任意非空字符串） |

**未配置 Key 时的行为**：Tutor 面板会显示清晰的配置指引；`/api/tutor/status` 返回 `configured: false`；`/api/chat` 返回 503 与说明。**不会伪造 AI 回复。**

### 访客自带模型（BYOK，`/setup`）

访客无需修改服务器配置，可在 `/setup` 页面填入自己的 OpenAI 兼容地址、模型名与 API Key，**先测试连接、再保存**，之后 AI Tutor 即使用访客自己的模型；站点未配置 `LLM_API_KEY` 时也能正常使用。

- 配置只存浏览器 `localStorage`（键 `vml:byok:v1`），请求时通过 `x-vml-llm-base-url / x-vml-llm-model / x-vml-llm-key` 头随该次请求传给 `/api/chat` 与 `/api/tutor/test`，服务端仅在该次请求内转发给访客填写的上游，不落盘、不打日志、不回显。
- BYOK 请求不占用站点日预算，仅保留每 IP 每分钟反滥用限流（对话 10 次 / 测试连接 12 次，内存计数）。
- **SSRF 防护**：生产环境只允许公网 `https://` 地址；字面量私网 IP、域名 DNS 解析到私网、云元数据地址（169.254.x.x）一律拒绝（`byok_private_host` / `byok_insecure_url` / `byok_dns_failed`）。本地开发（`NODE_ENV !== "production"`）或显式设置 `BYOK_ALLOW_LOCAL=1` 时才允许 `http://localhost` 与内网地址，方便本机 Ollama / vLLM 自测——**切勿在公网生产环境开启 `BYOK_ALLOW_LOCAL`**。
- 上游错误映射为可操作的中文提示：`byok_auth_failed`（401/403）、`byok_not_found`（404）、`byok_bad_request`（400/422）、`byok_rate_limited`（429）、`byok_upstream_error`（5xx）、`unreachable`、`timeout`（12 秒）、`bad_response`。

| 接口 | 说明 |
|---|---|
| `POST /api/tutor/test` | 对 `{baseUrl, model, apiKey}` 发一次 `max_tokens: 1` 的探活请求；成功返回 `{ok:true, latencyMs, model}`，失败返回 `{ok:false, code, message}`；请求体上限 8 KB，不消耗站点预算 |
| `POST /api/chat`（带 `x-vml-llm-*` 头） | 使用访客的模型地址与 Key 转发流式回答；缺少这些头时沿用服务器端站点 Key 与三层配额 |

错误处理：所有错误统一返回 `{ code, message }`（中文提示），不暴露上游地址、密钥或原始错误详情：

| 状态码 | `code` | 含义 |
|---|---|---|
| 400 | `invalid_request` | 请求体非法：消息过多/过长、`context` 超限或字段不在白名单、最后一条不是用户消息 |
| 413 | `payload_too_large` | 请求体超过 64 KB |
| 429 | `rate_limited` | 触发单 IP 每分钟 / 每天限额或全站日预算，响应带 `Retry-After` |
| 502 | `upstream_unreachable` / `upstream_error` | 模型服务不可达或返回错误 |
| 503 | `upstream_auth_failed` / `upstream_rate_limited` / `service_not_configured` | 服务端 Key 无效、上游限流或未配置 |

## 限流、预算与安全配置

`/api/chat` 内置三层配额（默认值见 `.env.example`）：

| 环境变量 | 默认 | 说明 |
|---|---|---|
| `CHAT_RATE_LIMIT_PER_MIN` | `10` | 单 IP 每分钟请求上限 |
| `CHAT_RATE_LIMIT_PER_DAY` | `100` | 单 IP 每天请求上限 |
| `CHAT_GLOBAL_DAILY_LIMIT` | `800` | 全站每天调用模型上限，超出后当天熔断（保护账单） |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | 空 | 配置后使用 Upstash Redis 做跨实例计数（生产强烈建议）；未配置时退回单实例内存计数 |
| `NEXT_PUBLIC_SITE_URL` | `https://visual-ml-nine.vercel.app` | 站点公开地址，用于 canonical / Open Graph / sitemap |
| `BYOK_ALLOW_LOCAL` | 未设置 | 设为 `1` 时允许访客 BYOK 访问 `http://localhost` 与内网地址（仅本地调试用，公网生产环境切勿开启） |

- 客户端以 IP 的 SHA-256 截断哈希作为计数键，不保存原始 IP。
- 每次请求固定带 `max_tokens` 上限；`context` 只接受课程、章节、小节标题等白名单字段，总长 ≤ 8192 字符，防止提示注入与 Token 滥用。
- `next.config.ts` 统一注入安全响应头：CSP、HSTS、`X-Frame-Options: DENY`、`X-Content-Type-Options: nosniff`、`Referrer-Policy`、`Permissions-Policy`，并关闭 `X-Powered-By`；API 响应带 `Cache-Control: no-store`。
- CSP 的 `script-src` 因 Next.js 内联脚本保留 `'unsafe-inline'`（开发模式另加 `'unsafe-eval'`），其余指令均为最小化白名单。
- `robots.txt`（`/robots.ts`）屏蔽 `/api/`，`sitemap.xml`（`/sitemap.ts`）包含静态页面与全部课程页；社交分享卡为 `public/og-image.png`（1200×630）。

**部署提醒**：生产环境请在 Vercel 等项目设置中填写上述环境变量，并**轮换曾经暴露过的 API Key**；建议配置 Upstash 以保证多实例下限流与预算准确。

## 部署（Vercel）

1. 将仓库导入 Vercel，Framework Preset 选择 Next.js。
2. 在 Project Settings → Environment Variables 配置 `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`（以及可选的限流 / Upstash / `NEXT_PUBLIC_SITE_URL`）。
3. 部署后访问 `/api/tutor/status` 应返回 `{"configured":true,"available":true}`，且响应中不含任何密钥字段。
4. 提交搜索引擎收录前，确认 `/robots.txt`、`/sitemap.xml` 与 `/og-image.png` 可正常访问。

## 功能概览

- **中 / English 双语切换**：顶栏右上角的语言切换按钮，选择保存在 localStorage（并写入 cookie 供服务端路由同步）；课程正文、知识地图、实验界面与 AI Tutor 回答语言都会随之切换。
- **视觉系统**：Google 风格设计（Inter / Space Grotesk / JetBrains Mono 字体、Material 阴影层级、药丸按钮、聚焦环、卡片悬停浮起、滚动渐入、Hero 网格背景与轨迹自绘动画），支持 `prefers-reduced-motion`。

| 路由 | 说明 |
|---|---|
| `/` | 首页：产品定位、三大能力、热门实验、推荐学习路径、知识体系总览 |
| `/knowledge` | 知识体系：6 大模块 72 个知识点，含先修关系与课程入口，区分稳定/前沿知识 |
| `/courses` | 课程列表（44 门） |
| `/courses/[slug]` | 学习工作区：左侧章节目录与进度、中间教学内容与交互实验、右侧上下文感知 AI Tutor（窄屏自适应） |
| `/lab` | 交互实验室：12 个实验可独立运行，带关键问题与对应课程入口 |
| `/tutor` | 独立 AI Tutor 页面，支持多模式与历史对话 |
| `/setup` | 接入你自己的模型（BYOK）：预设一键填入、三项输入、测试连接、保存 / 清除（配置仅存本机浏览器） |
| `/progress` | 学习进度：总体完成度、统计卡片、最近活动、课程列表；支持导出/导入 JSON 备份与二次确认清空 |
| `/privacy` · `/terms` | 隐私政策与用户协议（中 / English，随界面语言切换） |
| `/api/chat` | 流式对话代理（服务端持有 Key，注入课程上下文与模式指令，带限流与预算熔断） |
| `/api/tutor/status` | LLM 配置状态检查（只返回可用性，不下发 Key / Base URL / 模型名） |
| `/api/tutor/test` | 访客自带模型的连接测试（探活，不落盘、不记日志、有独立分钟限流） |

### 课程体系（44 门，覆盖知识体系全部 72 个节点）

按学习顺序分六个板块：

1. **数学基础（6）**：Linear Algebra · Matrix Operations & Eigen · Probability & Distributions · Bayes & Statistics · Calculus · Chain Rule & Optimization
2. **经典机器学习（12）**：Linear / Logistic Regression · KNN · Naive Bayes · Decision Tree（含 CART/剪枝进阶篇）· Random Forest · Gradient Boosting · SVM & Kernel · K-means · PCA 与聚类方法 · Model Evaluation
3. **深度学习基础（7）**：Perceptron & Activations · Loss Functions · Neural Network · Backpropagation · SGD/Momentum/Adam · Regularization & Dropout · BatchNorm & LayerNorm
4. **架构（6）**：CNN · RNN & LSTM · GRU · Transformer · GNN & MPNN · ViT & Equivariant Networks
5. **大模型时代（7）**：LLM & Tokenization · Pretraining & Fine-tuning · RLHF & DPO · LoRA & MoE · RAG & Agents · Diffusion · Multimodal
6. **前沿（6）**：Representation & SSL · Generative Models & Flow Matching · Reinforcement Learning · World & Foundation Models · Scaling Laws & Emergence · AI for Science

### 交互实验（全部真实计算）

**核心实验**

| 实验 | 核心计算 |
|---|---|
| Gradient Descent Simulator | 4 种损失曲面解析梯度 + 轨迹记录、发散检测、损失曲线 |
| Neural Network Playground | 纯 TS MLP：前向、反向传播（BCE+Sigmoid）、mini-batch SGD、L2、决策边界热力图 |
| Attention Visualizer | Q/K/V 投影、缩放点积、Softmax、多头注意力、Output = W·V |

**拆解型实验（把算法的每一步变成可拖的图）**

| 实验 | 拆解了什么 |
|---|---|
| Sigmoid & BCE 概率实验室 | 拖动决策线 → 样本概率着色、σ(z) 曲线上的点、单点 BCE 损失、平均损失四视图联动 |
| Decision Tree Split Lab | 拖动分裂阈值 → 父/子节点基尼/熵分解、信息增益曲线、一键跳到 CART 最优分裂 |
| Backprop Step-by-Step | 2→2→1 网络逐节点前向/反向数值、计算图、链式乘积分解、解析 vs 数值梯度校验、单步参数更新 |
| KNN Neighborhood Lab | 移动查询点 → K 近邻连线、投票条、邻域半径与全平面决策边界随 K 演变 |
| PCA Projection Lab | 协方差 2×2 特征分解 → 主方向箭头（长度 ∝ √λ）、逐点投影线与重建点、一维得分分布、方差解释比 |
| Overfitting Playground | 多项式阶数/样本量/噪声 → 拟合曲线、训练-验证误差 U 形风险曲线、泛化间隙 |

**辅助实验**

| 实验 | 核心计算 |
|---|---|
| Linear Regression Fitter | OLS 闭式解 + 梯度下降拟合 + 残差/MSE 实时计算 |
| K-means Simulator | Lloyd 算法（k-means++ 初始化）、质心轨迹、inertia |
| CNN Convolution Explorer | 2D 互相关、可编辑卷积核、padding/stride、最大池化 |

## 目录结构

```
src/
  app/                      # Next.js App Router 页面与 API 路由
    page.tsx                # 首页
    knowledge/              # 知识体系
    courses/                # 课程列表 + 动态课程页
    lab/                    # 交互实验室（Suspense + query 选择实验）
    tutor/                  # 独立 AI Tutor
    setup/                  # 接入你自己的模型（BYOK）
    api/chat/route.ts       # 流式 LLM 代理（站点 Key 或访客 BYOK 头）
    api/tutor/status/route.ts
    api/tutor/test/route.ts # 访客模型连接测试
  components/
    layout/                 # 顶栏（含语言切换）、页脚
    ui/                     # Reveal（滚动渐入）、LanguageToggle（中/EN 分段开关）
    pages/                  # HomeContent / CoursesContent / KnowledgeContent / TutorPageContent / SetupContent / HeroGraphic
    MathMarkdown.tsx        # Markdown + KaTeX + 代码高亮渲染
    course/LearningWorkspace.tsx  # 三栏学习工作区 + Quiz
    tutor/TutorPanel.tsx    # AI Tutor 面板（流式、模式、历史、错误处理）
    lab/LabClient.tsx       # 实验室客户端壳
    widgets/                # 12 个交互实验组件（动态加载，每个组件自带 zh/en 文案字典）
  content/
    courses/*.ts            # 课程内容（中文字段 + markdownEn/itemsEn/quizEn 等英文字段）
    index.ts                # 课程与实验注册表（含 descriptionEn/questionsEn）
  lib/
    types.ts                # 数据模型（含可选英文字段）
    knowledge.ts            # 6 大模块 + 72 个知识节点与先修关系
    storage.ts              # localStorage：学习进度、对话历史
    i18n/                   # LocaleProvider、UI 字典、内容选择辅助
    tutor/                  # LLM 配置、系统 Prompt、上下文构建、客户端流式传输、BYOK（byok / byok-server）
    ml/                     # 纯 TypeScript 数值计算核心 + Vitest 测试
```

## 如何添加新课程

1. 在 `src/content/courses/` 新建 `<slug>.ts`，默认导出一个 `Course` 对象（参考 `linear-regression.ts`）：
   - `sections` 按 `kind` 组织：`objectives / motivation / intuition / concepts / math / visual / experiment / code / applications / check / summary / related`；
   - `markdown` 字段支持 LaTeX（`$...$`、`$$...$$`）与 fenced 代码块；
   - `experiment` 节的 `widget` 填实验 id（见下）；
   - **英文**：为课程添加 `taglineEn` / `descriptionEn`，并为每个 section 添加对应的 `markdownEn` / `itemsEn` / `quizEn`（`quizEn` 的 `id` 与 `correctIndex` 必须与中文版一致，选项顺序不变）。英文可省略，省略时回退中文。
2. 在 `src/content/index.ts` 中 `import` 并加入 `COURSES` 数组。
3. （可选）在 `src/lib/knowledge.ts` 的 `KNOWLEDGE_NODES` 中为对应节点设置 `courseSlug`，知识体系页便会自动出现「进入课程」入口。

## 如何添加新交互实验

1. 计算核心放在 `src/lib/ml/<name>.ts`（纯函数，便于测试），并添加 `<name>.test.ts`。
2. 在 `src/components/widgets/` 新建客户端组件（`"use client"`），使用 `lib/ml` 的真实计算结果渲染 SVG/Canvas。
   组件顶部定义一个模块级 `const T = { zh: {...}, en: {...} }` 字典，组件内 `const { locale } = useLocale(); const t = T[locale];` 渲染文案（参考任一现有实验）。
3. 在 `src/components/widgets/WidgetRegistry.tsx` 中 `dynamic()` 注册 id。
4. 在 `src/content/index.ts` 的 `EXPERIMENTS` 添加元数据（标题、描述、`descriptionEn`、对应课程、`questions`/`questionsEn`）。
5. 在课程的 `experiment` 节 `widget` 字段引用该 id。

## 技术栈与关键决策

- **Next.js 16（App Router）+ React 19 + TypeScript + Tailwind CSS v4**
- **KaTeX**（`remark-math` + `rehype-katex`）渲染公式；`react-syntax-highlighter` 渲染代码块
- **i18n**：轻量自建方案（无路由前缀）——`LocaleProvider` + `localStorage`/cookie 持久化 + `useLocale()`；内容层采用「中文字段 + 可选英文字段」的并行结构，英文缺失时自动回退；`next/font` 加载 Inter / Space Grotesk / JetBrains Mono
- **可视化**：根据各实验需要手写 SVG / Canvas（不用重图表库），确保完全掌控真实计算结果的呈现
- **计算**：纯 TypeScript 数值库（`src/lib/ml/`），无需 Python 后端，浏览器端实时运行
- **数据层（MVP 简化）**：课程/知识体系为结构化 TS 数据；学习进度与对话历史存于 `localStorage`；未引入数据库（后续可替换为 Prisma + PostgreSQL）
- **AI 接口**：单一服务端代理兼容 OpenAI 协议，模型/供应商可经环境变量切换
- **上下文注入**：仅注入当前章节目录与相关内容节选（≤1400 字符）+ 可视化描述 + 最近 8 轮对话，控制 Token 消耗

## 测试

`npm test` 覆盖：

- 4 种损失曲面解析梯度 vs 数值梯度、收敛/单调/发散行为
- 线性回归 OLS 闭式解与 GD 收敛
- MLP 反向传播梯度数值校验、XOR 学习、概率范围
- 注意力权重行归一化、输出 = W·V、缩放因子、多头平均
- 数据集完整性、XOR 非线性可分性

## 已知问题与下一步建议

- **未验证真实 LLM 响应质量**：本次仅用本地 mock 验证了流式链路与错误处理；接入真实 Key 后建议实测上下文感知与各讲解模式效果。
- **学习进度与对话历史仅在本地浏览器**：换设备不会同步，后续可接入数据库 + 用户系统。
- **无用户认证**：MVP 为单用户本地体验。
- **课程内容为静态整理**：前沿知识层（论文追踪、自动更新）仅预留架构（`layer: "frontier"` 节点），未实现文献检索 Agent。
- **可视化性能**：NN Playground 在极宽网络（如 4 层 × 8 神经元）时同步训练可能产生数百毫秒卡顿，可移至 Web Worker。
- **下一步**：接入 Prisma + PostgreSQL、补充更多课程（SVM、PCA、RNN、LSTM、Diffusion）、实现前沿专题页面（论文解析 Agent）、为交互实验增加「任务/挑战」引导。

## 许可

本项目代码以 [MIT License](./LICENSE) 开源。课程文本、交互实验与视觉设计仅授权个人学习与教学参考；定制交互式可视化 demo 服务的交付物与知识产权归属以双方另行签署的协议为准（详见站内 `/terms`）。
