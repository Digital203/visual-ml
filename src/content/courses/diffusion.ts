import type { Course } from "@/lib/types";

export const diffusionCourse: Course = {
  slug: "diffusion",
  moduleId: "modern-ai",
  order: 506,
  title: "Diffusion Models",
  titleZh: "扩散模型",
  tagline: "学会把噪声一步步还原成图像",
  taglineEn: "Learn to undo noise, one step at a time",
  description:
    "理解扩散模型的生成范式：前向逐步加噪把图像变成纯高斯噪声，反向训练一个预测噪声 $\\epsilon_\\theta$ 的网络逐步去噪；掌握重参数化技巧、简化 ELBO 损失、$\\beta$ 调度、timestep 嵌入、U-Net 与 DiT 骨干、classifier-free guidance、DDIM 与一致性模型等采样加速，以及 latent diffusion 与文本条件生成，并与 GAN、VAE、流模型对比。",
  descriptionEn:
    "Understand the generative paradigm of diffusion models: a forward process gradually turns an image into pure Gaussian noise, while a network $\\epsilon_\\theta$ is trained to undo it step by step; master the reparameterization trick, the simplified ELBO loss, $\\beta$ schedules, timestep embeddings, U-Net and DiT backbones, classifier-free guidance, sampling acceleration via DDIM and consistency models, latent diffusion with text conditioning, and how all of it compares with GANs, VAEs, and flow models.",
  difficulty: "advanced",
  estimatedMinutes: 45,
  nodeIds: ["ai-diffusion"],
  prerequisites: ["backpropagation", "probability-basics"],
  widgets: [],
  accent: "#cf3a6b",
  glyph: "❄",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "能写出前向加噪的逐步形式 $q(x_t|x_{t-1})$ 与「一步到位」的重参数化结果 $q(x_t|x_0)$，并解释 $\\bar\\alpha_t$ 的含义。",
        "能推导从 ELBO 到简化损失 $\\|\\epsilon-\\epsilon_\\theta(x_t,t)\\|^2$ 的过程，说明为什么「预测噪声」等价于「预测均值」。",
        "理解 $\\beta_t$ 调度（线性/余弦）与 timestep 嵌入的作用，能说明 U-Net 与 DiT（如 Sora、FLUX、SD3 一类骨干）在架构上的差别。",
        "掌握 classifier-free guidance 的公式与直觉，能解释 guidance scale 如何在多样性与保真度之间取舍。",
        "理解 DDIM 为何能少步采样、一致性模型如何一步生成，并说清 latent diffusion 为何把计算搬进 VAE 潜空间。",
      ],
      itemsEn: [
        "Write the stepwise forward process $q(x_t|x_{t-1})$ and the one-shot reparameterized result $q(x_t|x_0)$, explaining what $\\bar\\alpha_t$ means.",
        "Derive the path from the ELBO to the simplified loss $\\|\\epsilon-\\epsilon_\\theta(x_t,t)\\|^2$ and explain why \"predicting the noise\" is equivalent to \"predicting the mean\".",
        "Understand $\\beta_t$ schedules (linear/cosine) and timestep embeddings, and contrast U-Net with DiT backbones (the family used by Sora, FLUX, and SD3).",
        "Master the classifier-free guidance formula and its intuition, and explain how the guidance scale trades diversity against fidelity.",
        "Understand why DDIM permits few-step sampling and how consistency models generate in one step, and explain why latent diffusion moves the compute into a VAE's latent space.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要扩散模型？",
      markdown: `生成模型的全部野心可以浓缩成一句话：**学会真实数据分布 $p_{\\text{data}}(x)$，然后从中采样**。不同流派的分歧在于「怎么让神经网络表示并采样这个分布」，而这场竞争在图像与视频领域已经尘埃落定。

GAN 用对抗博弈一次生成整张图，样本锐利，但训练像走钢丝：判别器与生成器失配就模式崩塌，一个类只画得出一两种姿态；VAE 用变分下界训练编码器与解码器，稳定且带潜空间，但重建的高斯似然天生糊；归一化流（normalizing flow）能算精确似然，却受限于可逆结构与雅可比行列式约束，表达力受限。扩散模型用了一种极笨拙却极稳健的思路：**把「生成一张图」拆成上千个「去掉一点点噪声」的小步骤**。每一步的分布都足够接近高斯，神经网络只需完成一个简单任务；困难被时间维度摊平，训练因此像监督回归一样稳定，几乎没有 GAN 式的崩溃。

代价是采样慢：早期 DDPM 要 1000 次前向。但这条路线的可扩展性压倒了一切——2022 年 latent diffusion 把计算搬到低维潜空间，Stable Diffusion 让消费级显卡出图；此后 DiT 用 Transformer 替换 U-Net，配合 flow matching 目标，成就了 Sora、Google Veo 3、FLUX、可灵、字节 Seedance 这一代视频与图像旗舰。今天「新的 SOTA 生成模型」几乎默认是扩散或流匹配家族。

学习它还有第二重收益：扩散模型是**变分推断、得分匹配、随机微分方程**在深度学习中少见的完整落地案例，也是理解「用神经网络近似一个向量场并沿它积分」这一现代范式（与连续归一化流、flow matching 共享语言）的最佳入口。`,
      markdownEn: `The whole ambition of generative modeling fits in one sentence: **learn the real data distribution $p_{\\text{data}}(x)$, then sample from it**. Schools differ only in "how a network represents and samples that distribution", and in images and video the contest is settled.

GANs generate a whole image in one shot through an adversarial game. Samples are crisp, but training walks a tightrope: mismatch the discriminator against the generator and you get mode collapse, one class rendered in only a pose or two. VAEs train encoder and decoder through a variational bound — stable, with a usable latent space — but a Gaussian reconstruction likelihood is blurry by construction. Normalizing flows give exact likelihoods yet remain shackled by invertibility and Jacobian-trace constraints that cap expressiveness. Diffusion models took a clumsy but supremely robust route: **split "generate an image" into a thousand tiny "remove a little noise" steps**. Each step's distribution is Gaussian enough that the network faces a trivial job; difficulty is smeared across the time axis, so training is as stable as supervised regression, with none of GAN's collapse drama.

The price is slow sampling — early DDPM needed 1000 forward passes. But scalability trumped everything: latent diffusion moved the compute into a low-dimensional latent space in 2022 and put Stable Diffusion on consumer GPUs; DiT then swapped the U-Net for a Transformer and, paired with the flow-matching objective, produced this generation's flagship image and video models — Sora, Google Veo 3, FLUX, Kling, ByteDance Seedance. Today "new state-of-the-art generator" almost silently means diffusion or flow matching.

There is a second dividend: diffusion models are a rare, complete landing of **variational inference, score matching, and stochastic differential equations** inside deep learning, and the best gateway to the modern paradigm of "approximate a vector field with a network and integrate along it" — the shared language of continuous normalizing flows and flow matching.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把扩散过程想成**给照片做旧**。取一张干净图像 $x_0$，每天撒一点点高斯噪声，几千步之后它和一团电视雪花毫无区别——信息不是被删除，而是被**稀释到需要极大耐心才能还原**。这个破坏过程我们完全可控、无需学习：每步只混入少量噪声，所以每步都近似高斯。

生成则是倒放这部旧电影，但倒放本身不会自动出现——我们需要训练一个「修复师」网络 $\\epsilon_\\theta$。关键洞见在于：**每一步要去的噪声量恰好是每一步随机加进去的量**，训练数据唾手可得——随便拿一张真图、随便挑一个时刻 $t$、随机采一个噪声 $\\epsilon$，让网络看着 $x_t$ 猜出「刚才掺了多少噪声」，用均方误差更新即可。这是个纯粹的回归任务，没有对抗、没有博弈，所以训练极其稳定。

第二个洞见：**难问题被时间轴切薄了**。直接建模「噪声 → 猫」这步登天太难，分布是多峰、高度复杂的；但「噪声稍减一点点 → 噪声」这步几乎就是高斯去噪，一个简单的卷积网络就能胜任。上千个平凡步骤串联起来，就等价于一次不可思议的分布搬运。采样时从纯噪声出发，每步减掉网络预测出的那部分噪声，图像逐渐显影：先出现大块色块与构图，再长出纹理与细节——这正是「低时间步管细节、高时间步管结构」的直观来源。

第三个洞见：**网络预测的噪声场就是数据分布的得分（梯度）的另一种说法**。$\\epsilon_\\theta$ 学的是「在噪声图像 $x_t$ 处，往干净数据流形走的最陡方向」。既然学到的是方向场，就不必死守原始采样器：可以改走确定性路径（DDIM）、跳大步（少步采样）、甚至把整条路径蒸馏成一步（一致性模型）。DDPM 到 DDIM、到 flow matching 的整条演化线，都建立在「我们学的是一条从噪声到数据的运输路径」这一个图像上。`,
      markdownEn: `Picture the diffusion process as **aging a photograph**. Take a clean image $x_0$, sprinkle a little Gaussian noise every day, and after thousands of steps it is indistinguishable from a screen of static — the information is not deleted but **diluted until undoing it takes tremendous patience**. This corruption is fully under our control and needs no learning: each step mixes in only a little noise, so each step is approximately Gaussian.

Generation plays the old-film reel backwards, but the reverse does not appear for free — we must train a "restorer" network $\\epsilon_\\theta$. The key insight: **the noise to remove at each step is exactly the noise that was randomly added**, so training pairs fall out of thin air — grab any real image, any timestep $t$, sample noise $\\epsilon$ at random, show the network $x_t$, and ask it to guess "how much noise went in", updating with mean squared error. Pure regression: no adversary, no game, hence extremely stable training.

Second insight: **the time axis slices a hard problem thin**. Modeling "noise → cat" in one leap is hopeless — the distribution is multimodal and wildly complex; but "noise minus a tiny bit → noise" is nearly Gaussian denoising, well within a modest convolutional net. A thousand trivial steps chained amount to one astonishing act of distributional transport. At sampling time, start from pure noise and subtract the network's predicted noise each step while the image develops: broad color fields and composition first, then texture and detail — the intuitive basis of "low timesteps handle detail, high timesteps handle structure".

Third insight: **the noise field the network predicts is just the score (gradient) of the data distribution in disguise**. $\\epsilon_\\theta$ learns "at this noisy $x_t$, which direction points steepest toward the clean-data manifold". Once what you learned is a field of directions, you need not stick to the original sampler: take deterministic paths (DDIM), stride in big jumps (few-step sampling), or distill the whole path into a single step (consistency models). The entire DDPM → DDIM → flow matching evolution rests on one picture: we learn a transport path from noise to data.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**前向加噪（forward diffusion）**：马尔可夫链逐步掺噪，每步 $q(x_t|x_{t-1})=\\mathcal{N}(\\sqrt{1-\\beta_t}\\,x_{t-1},\\beta_t I)$，$\\beta_t$ 是第 $t$ 步的噪声剂量；乘以 $\\sqrt{1-\\beta_t}$ 是为保持方差稳定。",
        "**噪声调度（noise schedule）**：$\\beta_t$ 随 $t$ 递增的曲线。DDPM 用 $10^{-4}$ 到 $0.02$ 的线性调度；Ho 等的改进与后续工作发现**余弦调度**在中段保留更多信号，更少破坏结构，成为 Stable Diffusion 等系统的常用默认。",
        "**反向去噪（reverse process）**：真实反向链 $p(x_{t-1}|x_t)$ 无法直接算，用高斯 $p_\\theta(x_{t-1}|x_t)=\\mathcal{N}(\\mu_\\theta(x_t,t),\\Sigma_t)$ 近似——这正是变分推断的用武之地。",
        "**去噪网络 $\\epsilon_\\theta$**：不直接预测均值，而是预测掺入的噪声 $\\epsilon$；均值可由 $\\hat x_0=(x_t-\\sqrt{1-\\bar\\alpha_t}\\,\\epsilon_\\theta)/\\sqrt{\\bar\\alpha_t}$ 反解。三种参数化（$\\epsilon$、$x_0$、v-prediction）在信噪比不同区间各有数值优势。",
        "**timestep 嵌入**：把当前时刻 $t$ 像位置编码一样映射成向量注入网络各层，让同一个网络在不同噪声强度下行为不同——高噪时大胆搭结构，低噪时精修纹理。",
        "**U-Net 骨干**：下采样—瓶颈—上采样加跳跃连接，天然匹配「先全局后局部」的去噪需求，是 SD 1.5/SDXL 的默认架构；现代模型越来越多换掉它。",
        "**DiT（Diffusion Transformer）**：Peebles & Xian 2023 证明纯 Transformer（patchify 潜变量 + adaLN-Zero 注入条件）替代 U-Net 后，算力越大收益越稳；Sora、FLUX、SD3、HunyuanVideo 等旗舰皆属此族。",
        "**classifier-free guidance（CFG）**：训练时随机丢弃条件（10–20% 概率换成空条件），采样时按 $\\tilde\\epsilon=(1+w)\\epsilon_c-w\\epsilon_\\varnothing$ 把预测朝「有条件 vs 无条件」的差异方向推一把；$w$ 越大越贴合提示、画面越「浓」，但过大丢多样性、易出伪影。",
        "**DDIM 与少步采样**：DDIM 把采样改成沿确定性的概率流 ODE 积分，几十步即可出图；进一步有蒸馏式加速——一致性模型（Consistency Models）、LCM、Apple 的 DDIM-Inversion 蒸馏（ADM/DSM）以及商用的 SDXL-Turbo、FLUX-schnell，把步数压到 1–8 步。",
        "**flow matching / rectified flow**：不再沿离散马尔可夫链，而是直接回归噪声到数据的直线速度场，路径更直、步数更省；Kokkos 与 Stable 社区（SD3、Flux）及 Kimi/Meta 的视频线大量采用，是与扩散并列的现代生成目标（详见下一门课）。",
        "**latent diffusion（LDM / Stable Diffusion）**：先用感知压缩 VAE 把 $512^2$ 图像压到 $64^2$ 潜空间，扩散全程在潜空间进行，解码器负责还原像素；算力与显存骤降两个数量级，是开源图像生态爆发的地基。",
        "**文本条件**：CLIP text encoder（SD 系）或 T5-XXL（多用于长提示）把提示词编码成向量序列，经 cross-attention 注入去噪网络每个块——「cross-attention 是条件的入口」。",
        "**与 GAN/VAE/流模型对比**：GAN 采样一步完成、训练不稳、无似然；VAE 有似然但模糊；流模型似然精确但结构受限；扩散训练稳定、质量高、似然只能变分估计，代价是多步采样。无单一方法在所有轴上占优，扩散赢在质量 × 稳定的乘积。",
      ],
      itemsEn: [
        "**Forward diffusion**: a Markov chain that mixes in noise step by step, each step $q(x_t|x_{t-1})=\\mathcal{N}(\\sqrt{1-\\beta_t}\\,x_{t-1},\\beta_t I)$, where $\\beta_t$ is the noise dosage at step $t$; the $\\sqrt{1-\\beta_t}$ factor keeps the variance stable.",
        "**Noise schedule**: the curve of increasing $\\beta_t$. DDPM uses a linear ramp from $10^{-4}$ to $0.02$; Ho et al.'s follow-up and later work found the **cosine schedule** preserves more signal mid-chain and destroys less structure, making it a common default in systems like Stable Diffusion.",
        "**Reverse process**: the true reverse chain $p(x_{t-1}|x_t)$ is intractable, so approximate it with a Gaussian $p_\\theta(x_{t-1}|x_t)=\\mathcal{N}(\\mu_\\theta(x_t,t),\\Sigma_t)$ — variational inference in action.",
        "**The denoising network $\\epsilon_\\theta$**: predict the injected noise $\\epsilon$ rather than the mean directly; the mean follows by inverting $\\hat x_0=(x_t-\\sqrt{1-\\bar\\alpha_t}\\,\\epsilon_\\theta)/\\sqrt{\\bar\\alpha_t}$. The three parameterizations ($\\epsilon$, $x_0$, v-prediction) each win numerically in different signal-to-noise regimes.",
        "**Timestep embedding**: map the current step $t$ into a vector — like positional encoding — and inject it into every layer, so one network behaves differently across noise levels: boldly laying structure at high noise, refining texture at low.",
        "**U-Net backbone**: downsample–bottleneck–upsample with skip connections, matching \"denoise globally first, locally second\"; the default in SD 1.5/SDXL, though modern models increasingly replace it.",
        "**DiT (Diffusion Transformer)**: Peebles & Xian (2023) showed a pure Transformer (patchified latents + adaLN-Zero conditioning) beats the U-Net and scales more predictably with compute; flagships like Sora, FLUX, SD3, and HunyuanVideo belong to this family.",
        "**Classifier-free guidance (CFG)**: drop the condition at random (empty condition with probability 10–20%) during training; at sampling push predictions along the condition-versus-uncondition difference with $\\tilde\\epsilon=(1+w)\\epsilon_c-w\\epsilon_\\varnothing$; larger $w$ sticks closer to the prompt with richer images, but hurts diversity and invites artifacts.",
        "**DDIM and few-step sampling**: DDIM rewrites sampling as integrating a deterministic probability-flow ODE, enough for images in dozens of steps; distillation pushes further — Consistency Models, LCM, Apple's DDIM-inversion distillation (ADM/DSM), and commercial SDXL-Turbo and FLUX-schnell compress generation to 1–8 steps.",
        "**Flow matching / rectified flow**: instead of a discrete Markov chain, directly regress a straight-line velocity field from noise to data; paths are straighter and steps fewer; adopted widely by the Kokkos and Stable communities (SD3, Flux) and video lines at Moonshot and Meta — a modern generation objective alongside diffusion (detailed in the next course).",
        "**Latent diffusion (LDM / Stable Diffusion)**: a perceptual-compression VAE first squeezes a $512^2$ image into a $64^2$ latent; diffusion runs entirely in latent space and the decoder renders pixels; compute and VRAM drop by two orders of magnitude — the foundation under the explosive open-image ecosystem.",
        "**Text conditioning**: a CLIP text encoder (SD family) or T5-XXL (often for long prompts) encodes the prompt into a sequence of vectors injected into every denoising block via cross-attention — \"cross-attention is where the condition enters\".",
        "**Versus GAN / VAE / flows**: GANs sample in one step, train unstably, and give no likelihood; VAEs offer likelihood but blur; flows give exact likelihood under structural constraints; diffusion trains stably at top quality with variational-only likelihood, paid for in sampling steps. No method dominates on every axis — diffusion wins on the product of quality × stability.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 前向加噪：逐步形式

设 $\\alpha_t = 1-\\beta_t$。前向链每步线性缩放后掺入高斯噪声：

$$q(x_t \\mid x_{t-1}) = \\mathcal{N}\\!\\big(x_t;\\ \\sqrt{\\alpha_t}\\, x_{t-1},\\ \\beta_t I\\big)$$

$\\sqrt{\\alpha_t}x_{t-1}$ 收缩信号，$\\beta_t I$ 注入噪声，两者方差守恒：若 $\\mathrm{Var}(x_{t-1})=1$，则 $\\mathrm{Var}(x_t)=\\alpha_t+\\beta_t=1$。当 $t=T$ 足够大时 $x_T \\approx \\mathcal{N}(0, I)$，可以随手采样。

### 2. 重参数化：从 $x_0$ 一步跳到任意 $x_t$

记 $\\bar\\alpha_t = \\prod_{s=1}^{t} \\alpha_s$。对高斯嵌套使用重参数化（两次独立标准正态的线性组合仍是高斯），可把 $t$ 步连乘合并成一步：

$$q(x_t \\mid x_0) = \\mathcal{N}\\!\\big(x_t;\\ \\sqrt{\\bar\\alpha_t}\\, x_0,\\ (1-\\bar\\alpha_t) I\\big), \\qquad x_t = \\sqrt{\\bar\\alpha_t}\\, x_0 + \\sqrt{1-\\bar\\alpha_t}\\ \\epsilon, \\ \\ \\epsilon \\sim \\mathcal{N}(0, I)$$

这一步是整个 DDPM 可行的工程前提：训练时不必沿链走 $t$ 步，**均匀抽一个 $t$、抽一个 $\\epsilon$ 就能直接构造训练对 $(x_t, t, \\epsilon)$**，每个样本每个 epoch 都能在所有时刻上出题。

### 3. 从 ELBO 到简化损失

把反向链当变分分布 $q_\\theta(x_{0:T}|x_0)$，对 $-\\log p_\\theta(x_0)$ 取变分下界（ELBO）：

$$L_{\\text{simple}}(\\theta) = \\mathbb{E}_{x_0,\\, t,\\, \\epsilon}\\Big[\\big\\|\\ \\epsilon - \\epsilon_\\theta\\!\\big(\\sqrt{\\bar\\alpha_t}\\, x_0 + \\sqrt{1-\\bar\\alpha_t}\\,\\epsilon,\\ t\\big)\\ \\big\\|_2^2\\Big]$$

推导要点：反向每步的高斯 KL 项 $D_{KL}(q(x_{t-1}|x_t,x_0)\\,\\|\\,p_\\theta(x_{t-1}|x_t))$ 中两个高斯的均值都正比于「真实噪声与预测噪声之差」，方差固定时 KL 正比于该差的平方。Ho 等发现给不同 $t$ 加权（原 ELBO 权重）反而伤害感知质量，于是丢掉权重、只留等权的噪声预测均方误差——**最朴素的损失画出最好的图**。预测 $\\epsilon$ 与预测均值一一对应：$\\mu_\\theta(x_t,t)=\\frac{1}{\\sqrt{\\alpha_t}}\\big(x_t-\\frac{\\beta_t}{\\sqrt{1-\\bar\\alpha_t}}\\epsilon_\\theta\\big)$。

### 4. 采样与 classifier-free guidance

DDPM 采样按 $x_{t-1}=\\frac{1}{\\sqrt{\\alpha_t}}\\big(x_t-\\frac{\\beta_t}{\\sqrt{1-\\bar\\alpha_t}}\\epsilon_\\theta\\big)+\\sigma_t z$ 逐步去噪（$z \\sim \\mathcal{N}(0,I)$）；DDIM 取 $\\sigma_t=0$ 并把更新重写为概率流 ODE 的离散化，得以跳过中间步。带文本条件 $c$ 时，先做一次**无条件**与一次**有条件**预测，再外推：

$$\\tilde\\epsilon = (1+w)\\,\\epsilon_\\theta(x_t, c, t) - w\\,\\epsilon_\\theta(x_t, \\varnothing, t)$$

由得分视角看，$\\tilde\\epsilon$ 对应得分 $\\tilde s = s_\\varnothing + (1+w)(s_c - s_\\varnothing)$：把分布沿「符合提示的程度」锐化 $1+w$ 倍。$w$ 即 guidance scale（SD 常用 7.5 左右）：小则自由、大则刻板。`,
      markdownEn: `### 1. Forward diffusion, step by step

Let $\\alpha_t = 1-\\beta_t$. Each forward step linearly scales the signal and injects Gaussian noise:

$$q(x_t \\mid x_{t-1}) = \\mathcal{N}\\!\\big(x_t;\\ \\sqrt{\\alpha_t}\\, x_{t-1},\\ \\beta_t I\\big)$$

The term $\\sqrt{\\alpha_t}x_{t-1}$ shrinks the signal while $\\beta_t I$ injects noise, and variance is conserved: if $\\mathrm{Var}(x_{t-1})=1$, then $\\mathrm{Var}(x_t)=\\alpha_t+\\beta_t=1$. For large enough $T$, $x_T \\approx \\mathcal{N}(0, I)$ — trivially samplable.

### 2. Reparameterization: jumping from $x_0$ to any $x_t$ in one hop

Write $\\bar\\alpha_t = \\prod_{s=1}^{t} \\alpha_s$. Nesting Gaussians and applying the reparameterization trick (linear combinations of independent standard normals stay Gaussian), the $t$-step product collapses to a single step:

$$q(x_t \\mid x_0) = \\mathcal{N}\\!\\big(x_t;\\ \\sqrt{\\bar\\alpha_t}\\, x_0,\\ (1-\\bar\\alpha_t) I\\big), \\qquad x_t = \\sqrt{\\bar\\alpha_t}\\, x_0 + \\sqrt{1-\\bar\\alpha_t}\\ \\epsilon, \\ \\ \\epsilon \\sim \\mathcal{N}(0, I)$$

This identity is DDPM's engineering cornerstone: training never walks the chain — **draw $t$ uniformly, draw $\\epsilon$, and the training triple $(x_t, t, \\epsilon)$ is ready**, so every image supplies supervision at every timestep each epoch.

### 3. From the ELBO to the simplified loss

Treat the reverse chain as the variational posterior $q_\\theta(x_{0:T}|x_0)$ and bound $-\\log p_\\theta(x_0)$ with the ELBO:

$$L_{\\text{simple}}(\\theta) = \\mathbb{E}_{x_0,\\, t,\\, \\epsilon}\\Big[\\big\\|\\ \\epsilon - \\epsilon_\\theta\\!\\big(\\sqrt{\\bar\\alpha_t}\\, x_0 + \\sqrt{1-\\bar\\alpha_t}\\,\\epsilon,\\ t\\big)\\ \\big\\|_2^2\\Big]$$

Derivation sketch: each per-step Gaussian KL $D_{KL}(q(x_{t-1}|x_t,x_0)\\,\\|\\,p_\\theta(x_{t-1}|x_t))$ has two Gaussian means both proportional to "true noise minus predicted noise"; with variances fixed, the KL is proportional to that squared difference. Ho et al. found the exact ELBO's per-$t$ weights actually hurt perceptual quality, so they dropped them and kept the unweighted noise-prediction MSE — **the plainest loss paints the best pictures**. Predicting $\\epsilon$ and predicting the mean are interchangeable: $\\mu_\\theta(x_t,t)=\\frac{1}{\\sqrt{\\alpha_t}}\\big(x_t-\\frac{\\beta_t}{\\sqrt{1-\\bar\\alpha_t}}\\epsilon_\\theta\\big)$.

### 4. Sampling and classifier-free guidance

DDPM sampling denoises via $x_{t-1}=\\frac{1}{\\sqrt{\\alpha_t}}\\big(x_t-\\frac{\\beta_t}{\\sqrt{1-\\bar\\alpha_t}}\\epsilon_\\theta\\big)+\\sigma_t z$ with $z \\sim \\mathcal{N}(0,I)$; DDIM sets $\\sigma_t=0$ and rewrites the update as discretizing the probability-flow ODE, enabling skipped steps. With a text condition $c$, run one **unconditional** and one **conditional** prediction, then extrapolate:

$$\\tilde\\epsilon = (1+w)\\,\\epsilon_\\theta(x_t, c, t) - w\\,\\epsilon_\\theta(x_t, \\varnothing, t)$$

In score language, $\\tilde\\epsilon$ corresponds to $\\tilde s = s_\\varnothing + (1+w)(s_c - s_\\varnothing)$: sharpening the distribution by a factor of $1+w$ along "how well the prompt is satisfied". The knob $w$ is the guidance scale (around 7.5 in SD defaults): small invites freedom, large breeds rigidity.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `图解从左到右铺开一条**噪声轴**：最左是干净样本 $x_0$，向右每一步掺入比例渐增的高斯噪声，直到最右的纯噪声 $x_T$；每个位置下方标注此刻的信号系数 $\\sqrt{\\bar\\alpha_t}$——可以看到它先缓降后陡降，中段（模型训练时最难也最关键的区间）信号与噪声大致相当。

中间一行是**训练快照**：随机抽中的时刻 $t$ 把真图变成 $x_t$，网络 $\\epsilon_\\theta$ 的预测噪声与真实噪声并排显示为噪声图，两者之差的均方值实时显示为损失读数；切换 $t$ 会看到高噪处预测容易（误差小）、中噪处最难（误差峰值）——这正是 1D 玩具实验里损失曲线的形状。

右侧是**采样显影动画**：从一团噪声出发，每一步去噪后画面下方同时打印估计出的 $\\hat x_0$——早期 $\\hat x_0$ 是一团糊掉的构图草图，越接近终点越锐利；开启 CFG 滑杆后，$w$ 从 0 推到 10，同一随机种子下的图像从松散淡雅逐渐变得浓墨重彩，$w$ 过大时出现过度饱和与塑料感伪影。拖动 DDIM 步数滑杆，20 步与 50 步的差异肉眼可辨，100 步以上几乎无感——「步数收益递减」一目了然。`,
      markdownEn: `The diagram unrolls a **noise axis** left to right: the clean sample $x_0$ at the far left, each step mixed with a growing proportion of Gaussian noise, until pure noise $x_T$ at the far right; beneath each frame sits the signal coefficient $\\sqrt{\\bar\\alpha_t}$ at that moment — observe it sag gently, then dive: in the middle band (the hardest, most crucial region during training) signal and noise are roughly matched.

The middle row is a **training snapshot**: a randomly drawn timestep $t$ corrupts a real image into $x_t$; the network $\\epsilon_\\theta$'s predicted noise and the true noise appear side by side as noise maps, with the mean square of their difference live on a loss readout. Scrubbing $t$ shows prediction is easy at extreme noise (small error) and hardest mid-chain (the error peak) — exactly the shape of the loss curve in the 1-D toy experiment.

The right panel is a **sampling develop animation**: starting from a blob of noise, each denoising step prints the estimated $\\hat x_0$ below — early $\\hat x_0$ is a smeared composition sketch, sharpening as the endpoint nears. Pushing the CFG slider from 0 to 10 with a fixed seed takes the image from loose and pale to dense and saturated, with over-saturation and plastic artifacts past the limit. Dragging the DDIM step-count slider shows 20 versus 50 steps visibly differ while beyond 100 steps nothing changes — the diminishing returns of stepping in plain sight.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

rng = np.random.default_rng(0)
# ---------- 1D DDPM：对「双峰高斯数据」做最小可用的扩散模型 ----------
T = 50                                        # 扩散步数
beta = np.linspace(1e-4, 0.02, T)             # 线性噪声调度
alpha = 1.0 - beta
abar = np.cumprod(alpha)                      # \\bar{\\alpha}_t：信号保留量

def q_sample(x0, t, eps):                     # 重参数化：一步加噪到 t
    return np.sqrt(abar[t]) * x0 + np.sqrt(1 - abar[t]) * eps

# 「网络」用解析解代替：给定 t 时对 x_t 最优的噪声预测（E[x0|x_t] 已知闭式）
def eps_hat(x, t):
    s, n = np.sqrt(abar[t]), np.sqrt(1 - abar[t])
    # 双峰先验 p(x0)=0.5N(-3,1)+0.5N(3,1) 的后验均值（软分配）
    p_pos = np.exp(-((x - 3 * s) ** 2) / (2 * (n ** 2 + 1)))
    p_neg = np.exp(-((x + 3 * s) ** 2) / (2 * (n ** 2 + 1)))
    x0_hat = 3 * (p_pos - p_neg) / (p_pos + p_neg)
    return (x - s * x0_hat) / n

# 训练替代：直接验证「预测噪声 loss」在采样链条上收敛（解析演示）
x0_real = np.where(rng.random(2000) < 0.5, -3.0, 3.0) + rng.normal(0, 1, 2000)
for t in [0, T // 2, T - 1]:                  # 三个时刻的损失读数
    eps = rng.normal(size=len(x0_real))
    loss = np.mean((eps - eps_hat(q_sample(x0_real, t, eps), t)) ** 2)
    print(f"t={t:3d}  signal={np.sqrt(abar[t]):.3f}  MSE={loss:.3f}")

# ---------- DDPM 反向采样：从纯噪声逐步去噪，打印轨迹 ----------
x = rng.normal(size=64)                       # x_T ~ N(0, I)
traj = [x.mean()]
for t in reversed(range(T)):                  # t = T-1 ... 0
    e = eps_hat(x, t)                         # 网络预测噪声
    x = (x - beta[t] / np.sqrt(1 - abar[t]) * e) / np.sqrt(alpha[t])
    if t > 0:                                 # 反向也掺一点噪声（DDPM 原版）
        x = x + np.sqrt(beta[t]) * rng.normal(size=x.shape)
    traj.append(x.mean())
print("去噪轨迹（均值）:", np.round(traj[::10], 2))  # 逐渐向 ±3 双峰漂移
print("末样本分布: 正峰比例 =", np.mean(x > 0).round(2))
\`\`\`

> 真实系统里 \`eps_hat\` 是带 timestep 嵌入与残差块的 U-Net/DiT，训练时按 $L_{\\text{simple}}$ 随机抽 $(x_0, t, \\epsilon)$ 做梯度下降；图像维度用 \`diffusers\` 库的 \`DDPMPipeline\` 可逐行对照本代码。把上面的 \`if t > 0\` 分支去掉、噪声改为确定性更新，就得到 DDIM 的雏形。`,
      markdownEn: `\`\`\`python
import numpy as np

rng = np.random.default_rng(0)
# ---------- 1-D DDPM: the smallest useful diffusion model on bimodal data ----------
T = 50                                        # number of diffusion steps
beta = np.linspace(1e-4, 0.02, T)             # linear noise schedule
alpha = 1.0 - beta
abar = np.cumprod(alpha)                      # \\bar{\\alpha}_t: signal retained

def q_sample(x0, t, eps):                     # reparameterize: jump straight to t
    return np.sqrt(abar[t]) * x0 + np.sqrt(1 - abar[t]) * eps

# An analytic stand-in for the network: the optimal noise prediction given x_t
# (the posterior mean E[x0|x_t] is closed-form for this mixture prior)
def eps_hat(x, t):
    s, n = np.sqrt(abar[t]), np.sqrt(1 - abar[t])
    # posterior mean of the bimodal prior p(x0)=0.5N(-3,1)+0.5N(3,1) (soft assign)
    p_pos = np.exp(-((x - 3 * s) ** 2) / (2 * (n ** 2 + 1)))
    p_neg = np.exp(-((x + 3 * s) ** 2) / (2 * (n ** 2 + 1)))
    x0_hat = 3 * (p_pos - p_neg) / (p_pos + p_neg)
    return (x - s * x0_hat) / n

# Training stand-in: verify the noise-prediction loss at three timesteps
x0_real = np.where(rng.random(2000) < 0.5, -3.0, 3.0) + rng.normal(0, 1, 2000)
for t in [0, T // 2, T - 1]:                  # loss readouts at three times
    eps = rng.normal(size=len(x0_real))
    loss = np.mean((eps - eps_hat(q_sample(x0_real, t, eps), t)) ** 2)
    print(f"t={t:3d}  signal={np.sqrt(abar[t]):.3f}  MSE={loss:.3f}")

# ---------- DDPM reverse sampling: denoise from pure noise, print trajectory ----------
x = rng.normal(size=64)                       # x_T ~ N(0, I)
traj = [x.mean()]
for t in reversed(range(T)):                  # t = T-1 ... 0
    e = eps_hat(x, t)                         # network predicts the noise
    x = (x - beta[t] / np.sqrt(1 - abar[t]) * e) / np.sqrt(alpha[t])
    if t > 0:                                 # reverse also injects noise (original DDPM)
        x = x + np.sqrt(beta[t]) * rng.normal(size=x.shape)
    traj.append(x.mean())
print("denoising trajectory (mean):", np.round(traj[::10], 2))  # drifts to the +-3 modes
print("final samples: fraction above zero =", np.mean(x > 0).round(2))
\`\`\`

> In a real system, \`eps_hat\` is a U-Net/DiT with timestep embeddings and residual blocks, trained on random $(x_0, t, \\epsilon)$ triples with $L_{\\text{simple}}$ by gradient descent; for images, the \`DDPMPipeline\` in the \`diffusers\` library maps line-by-line onto this code. Delete the \`if t > 0\` branch and make the update deterministic and you hold the seed of DDIM.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **文生图与图像编辑**：Stable Diffusion / SDXL / SD3、FLUX、Midjourney、DALL·E 3 及国内的可图、通义万相构成创作工具的主流；inpainting、img2img、ControlNet 控制构图等编辑能力全部复用同一条去噪骨干，只是多路条件注入。
- **视频生成**：Sora、Veo 3、可灵、Seedance 把 DiT 扩展到时空潜空间（3D VAE + 时空注意力），配合流匹配目标与蒸馏采样器实现分钟级成片；这是扩散范式当前最大的商业化前沿。
- **科学与分子设计**：RFdiffusion 用扩散直接「往蛋白质结构里加氨基酸」设计全新骨架；材料领域用扩散生成晶体与分子构象（如 EquiformerV2 系结合扩散的生成模型），条件生成天然适配「给定性质采样结构」。
- **音频与语音**：音频频谱上的扩散（如 Stable Audio、各厂商音乐生成模型）与 TTS 声学模型（NaturalSpeech 3 的声码建模）都采用扩散或其变体，音质上限显著高于自回归离散 token 方案。
- **实用调参直觉**：guidance scale 在 5–9 之间找「贴题但不过饱和」的甜点位；步数用调度器（DPM-Solver、Euler-a）20–30 步足够；显存紧张优先降分辨率 + latent 工作流或换 turbo/schnell 蒸馏版；要可复现就锁随机种子与采样器版本——同种子不同采样器结果差异巨大。`,
      markdownEn: `- **Text-to-image and image editing**: Stable Diffusion / SDXL / SD3, FLUX, Midjourney, and DALL·E 3 (plus Kolors and Tongyi Wanxiang domestically) are the mainstream creative tools; inpainting, img2img, and ControlNet layout control all reuse the same denoising backbone with extra condition streams injected.
- **Video generation**: Sora, Veo 3, Kling, and Seedance extend DiT into spatiotemporal latent spaces (3D VAE plus spatiotemporal attention), pairing flow-matching objectives with distilled samplers for minute-scale footage — currently diffusion's largest commercial frontier.
- **Science and molecular design**: RFdiffusion uses diffusion to "grow amino acids into a protein backbone" and design novel folds from scratch; materials work generates crystals and molecular conformations by diffusion, since conditional generation natively fits "sample structures given desired properties".
- **Audio and speech**: spectrogram-domain diffusion (Stable Audio and vendor music models) and TTS acoustic modeling (NaturalSpeech 3) adopt diffusion or variants, with audio-quality ceilings well above autoregressive discrete-token approaches.
- **Practical tuning instincts**: sweep guidance scale in 5–9 for the "on-prompt but not oversaturated" sweet spot; 20–30 steps with a scheduler (DPM-Solver, Euler-a) suffices; when VRAM binds, cut resolution, work in latents, or switch to a turbo/schnell distilled build; for reproducibility, pin the seed and sampler version — the same seed under different samplers yields wildly different images.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "df-q1",
          question: "扩散模型训练时的监督信号是什么？",
          options: [
            "预测每一步掺入的噪声 ε，用均方误差回归，训练样本由真实图像随机加噪构造",
            "判别器输出的真假标签，与生成器对抗博弈",
            "整张图像的精确对数似然",
            "人工标注的图像描述文本",
          ],
          correctIndex: 0,
          explanation:
            "DDPM 的训练对 (x_t, t, ε) 随手可得：真图 + 随机时刻 + 随机噪声。网络回归预测噪声，等价于预测反向高斯的均值。对抗是 GAN，精确似然是流模型。",
        },
        {
          id: "df-q2",
          question: "重参数化公式 x_t = √ᾱ_t · x_0 + √(1−ᾱ_t) · ε 的关键作用是什么？",
          options: [
            "让前向加噪可以一步到位，训练时无需沿马尔可夫链逐步走 t 步",
            "保证生成图像的色彩分布与训练集一致",
            "让模型不需要 timestep 嵌入",
            "把反向过程变成无需网络的解析运算",
          ],
          correctIndex: 0,
          explanation:
            "t 步高斯嵌套可合并为以 ᾱ_t 为信号系数的一步跳跃，因此每个 batch 能在所有时刻上随机出题，训练成本与 t 无关。反向过程仍然必须依赖 ε_θ 网络。",
        },
        {
          id: "df-q3",
          question: "关于 classifier-free guidance，下列说法正确的是？",
          options: [
            "它需要额外训练一个分类器并对梯度做反向传播",
            "它把预测沿「有条件 vs 无条件」的差方向外推：ε̃ = (1+w)ε_c − wε_∅，w 越大越贴合条件但多样性与真实感下降",
            "它通过提高采样步数来提升图像质量",
            "它只能在训练阶段使用，推理时无法生效",
          ],
          correctIndex: 1,
          explanation:
            "CFG 无需外部分类器：训练时随机丢条件，推理时同一次去噪跑有条件与无条件两次前向再外推，相当于把条件分布锐化 1+w 倍。它与步数无关，且恰恰是推理时技术（代价是每步两次前向）。",
        },
      ],
      quizEn: [
        {
          id: "df-q1",
          question: "What is the supervision signal when training a diffusion model?",
          options: [
            "Regress the noise ε injected at each step with mean squared error; training pairs are built by randomly noising real images",
            "Real/fake labels from a discriminator, in an adversarial game with the generator",
            "The exact log-likelihood of the whole image",
            "Human-annotated captions for each image",
          ],
          correctIndex: 0,
          explanation:
            "DDPM training triples (x_t, t, ε) are free: a real image, a random timestep, random noise. The network regresses the noise, equivalent to predicting the reverse Gaussian's mean. Adversarial labels belong to GANs; exact likelihood to flows.",
        },
        {
          id: "df-q2",
          question: "What is the key role of the reparameterization formula x_t = √ᾱ_t · x_0 + √(1−ᾱ_t) · ε?",
          options: [
            "Forward noising becomes a one-shot jump, so training never walks the Markov chain step by step up to t",
            "It guarantees generated images share the training set's color distribution",
            "It removes the need for a timestep embedding",
            "It turns the reverse process into an analytic operation needing no network",
          ],
          correctIndex: 0,
          explanation:
            "The t-step Gaussian nesting collapses into one jump with signal coefficient ᾱ_t, so each batch can pose questions at every timestep and training cost is independent of t. The reverse process still fundamentally requires the ε_θ network.",
        },
        {
          id: "df-q3",
          question: "Which statement about classifier-free guidance is correct?",
          options: [
            "It requires training a separate classifier and backpropagating through it at sampling time",
            "It extrapolates predictions along the conditional-versus-unconditional difference: ε̃ = (1+w)ε_c − wε_∅; larger w follows the condition more tightly while sacrificing diversity and realism",
            "It improves image quality by increasing the number of sampling steps",
            "It only works during training and cannot be applied at inference",
          ],
          correctIndex: 1,
          explanation:
            "CFG needs no external classifier: the condition is randomly dropped in training, and at inference each step runs one conditional and one unconditional forward pass, then extrapolates — sharpening the conditional distribution by a factor of 1+w. It is unrelated to step count and is precisely an inference-time technique (at the cost of two forward passes per step).",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "扩散模型 = 可控的前向加噪链 $q(x_t|x_{t-1})=\\mathcal{N}(\\sqrt{1-\\beta_t}x_{t-1},\\beta_t I)$ + 学习出来的反向去噪链；重参数化 $x_t=\\sqrt{\\bar\\alpha_t}x_0+\\sqrt{1-\\bar\\alpha_t}\\epsilon$ 让训练一步采样时刻。",
        "训练损失是等权噪声回归 $\\|\\epsilon-\\epsilon_\\theta(x_t,t)\\|^2$：由 ELBO 的高斯 KL 化简而来，稳定如监督学习，这是它击败 GAN 的根本原因。",
        "工程四件套：$\\beta$ 调度（线性/余弦）、timestep 嵌入、骨干（U-Net → DiT）、条件注入（cross-attention + CFG $\\tilde\\epsilon=(1+w)\\epsilon_c-w\\epsilon_\\varnothing$）。",
        "加速谱系：DDIM 确定性少步 → 蒸馏一致性模型 / LCM / Turbo 一步出图；flow matching 把路径拉直，成为新一代默认目标（下一门课展开）。",
        "latent diffusion 在 VAE 潜空间做扩散，把训练与推理成本降两个数量级，Stable Diffusion 生态由此爆发；对比 GAN/VAE/流模型，扩散以「质量 × 稳定」取胜、以采样步数为代价。",
      ],
      itemsEn: [
        "A diffusion model is a controlled forward noising chain $q(x_t|x_{t-1})=\\mathcal{N}(\\sqrt{1-\\beta_t}x_{t-1},\\beta_t I)$ plus a learned reverse denoising chain; reparameterization $x_t=\\sqrt{\\bar\\alpha_t}x_0+\\sqrt{1-\\bar\\alpha_t}\\epsilon$ lets training sample timesteps in one hop.",
        "The training loss is unweighted noise regression $\\|\\epsilon-\\epsilon_\\theta(x_t,t)\\|^2$, reduced from the ELBO's Gaussian KLs — as stable as supervised learning, the root reason it beat GANs.",
        "The engineering kit: the $\\beta$ schedule (linear/cosine), timestep embeddings, the backbone (U-Net → DiT), and condition injection (cross-attention plus CFG $\\tilde\\epsilon=(1+w)\\epsilon_c-w\\epsilon_\\varnothing$).",
        "The acceleration lineage: deterministic few-step DDIM → distilled consistency models / LCM / Turbo for one-shot generation; flow matching straightens the paths and is becoming the new default objective (unpacked in the next course).",
        "Latent diffusion runs diffusion in a VAE's latent space, cutting training and inference cost by two orders of magnitude — the launchpad of the Stable Diffusion ecosystem; versus GAN/VAE/flows, diffusion wins on quality × stability and pays in sampling steps.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "扩散模型是变分推断与高斯分布性质的大规模应用：ELBO、KL 散度与重参数化技巧都在「概率基础」中有原型；得分 $\\nabla_x\\log p$ 与噪声预测的换算则通往得分匹配与随机微分方程视角。骨干网络复用卷积与 Transformer 的全部构件，条件注入的 cross-attention 与多模态课程同构；而 flow matching / rectified flow 作为并列的现代生成目标，将在「生成模型：流与一致性」一课与扩散正式会师。",
      markdownEn:
        "Diffusion models are variational inference and Gaussian calculus at scale: the ELBO, KL divergence, and the reparameterization trick all appear in prototype form in the probability course; the equivalence between the score $\\nabla_x\\log p$ and noise prediction opens the door to score matching and the stochastic differential equation viewpoint. The backbones reuse every component of the convolution and Transformer courses, and cross-attention conditioning is the very mechanism the multimodal course leans on; flow matching and rectified flow, the parallel modern objective, formally join diffusion in the next course on flow and consistency generative models.",
      relatedCourses: ["probability-basics", "cnn", "transformer", "multimodal"],
      relatedNodes: ["ai-diffusion", "math-distributions", "math-probability", "arch-transformer", "arch-cnn"],
    },
  ],
};
