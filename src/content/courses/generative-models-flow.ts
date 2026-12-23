import type { Course } from "@/lib/types";

export const generativeFlowCourse: Course = {
  slug: "generative-models-flow",
  moduleId: "frontier",
  order: 602,
  title: "Generative Models & Flow Matching",
  titleZh: "生成模型与流匹配",
  tagline: "从 VAE、GAN、归一化流到流匹配的统一视角",
  taglineEn: "VAEs, GANs, normalizing flows and flow matching, unified",
  description:
    "用「如何得到数据分布」这一条主线串起生成模型四大族：VAE 的变分下界、GAN 的对抗博弈、归一化流的变量替换，再到流匹配——用回归速度场训练连续归一化流，成为 Stable Diffusion 3、FLUX 等新一代模型的默认选择。",
  descriptionEn:
    "One thread — how do we obtain the data distribution — ties together the four great families of generative models: the VAE's variational bound, the GAN's adversarial game, normalizing flows' change-of-variables, and finally flow matching, which trains a continuous normalizing flow by regressing a velocity field and has become the default behind next-generation models such as Stable Diffusion 3 and FLUX.",
  difficulty: "advanced",
  estimatedMinutes: 45,
  nodeIds: ["frontier-generative", "frontier-flow-matching"],
  prerequisites: ["math-distributions"],
  widgets: [],
  accent: "#c78a12",
  glyph: "🌊",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "按「是否显式建模密度、如何采样」给生成模型分族，说明显式密度模型与隐式生成器的根本区别。",
        "推导 VAE 的 ELBO，理解重参数化技巧的作用与 posterior collapse 的成因。",
        "写出 GAN 的 minimax 目标，解释模式坍塌与训练不稳定的来源。",
        "用变量替换公式理解归一化流为什么能精确算密度、又为什么被可逆性与雅可比约束卡住。",
        "掌握流匹配的目标函数与直线概率路径，能手推条件流匹配 loss 并实现 Euler ODE 采样，说清它与扩散模型的关系及 rectified flow 的改进。",
      ],
      itemsEn: [
        "Organize generative models by \"explicit density or not, how sampling works\" and state the fundamental divide between explicit-density models and implicit generators.",
        "Derive the VAE's ELBO; understand the reparameterization trick and what causes posterior collapse.",
        "Write down the GAN minimax objective and explain where mode collapse and training instability come from.",
        "Use the change-of-variables formula to see why normalizing flows compute exact densities yet remain shackled by invertibility and Jacobian constraints.",
        "Master the flow-matching objective and the straight probability path; hand-derive the conditional flow-matching loss, implement Euler ODE sampling, and articulate the relation to diffusion plus the rectified-flow refinement.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么要学生成模型？",
      markdown: `判别模型学 $p(y\\mid x)$，生成模型学 **$p(x)$ 本身**——一旦握住数据分布，就能采样、能补全、能反事实推演。这是机器学习最接近「想象力」的能力：ImageNet 上一个随机噪声向量能长成不存在的猫脸，一段文字提示能长成 1080p 的视频。

但高维分布 $p(x)$ 极难直接写出来：一张 512×512 RGB 图住在约 78 万维空间里，数据的真实流形薄得像一张纸。四大族给出了四种绕行方案：**VAE** 用神经网络参数化的近似后验去优化似然的下界（可训练、可采样，但样本偏糊）；**GAN** 干脆不算密度，训练一个判别器当「裁判」逼生成器以假乱真（样本锐利，但训练像走钢丝且容易模式坍塌）；**归一化流** 用一串可逆变换把简单分布掰成复杂分布，密度精确可算（RealNVP、Glow，但架构约束苛刻）；**扩散模型** 把生成拆成上百步去噪（质量最高，但训练与采样都慢）。

2022 年 Lipman 等人提出的**流匹配（Flow Matching）**，以及同期 Liu 等人的 rectified flow，把「连续归一化流训练太难」这一痛点直接抹平：不再需要似然、不再需要模拟 ODE，只剩一个**回归速度场**的简单 loss。OpenAI 的路线、Stable Diffusion 3、Black Forest Labs 的 FLUX、Meta 的 Emu3 与新一代视频模型纷纷转向它。理解了流匹配，你会发现四大族其实是同一个问题——「如何把噪声分布搬运到数据分布」——的四种运输方案。`,
      markdownEn: `Discriminative models learn $p(y\\mid x)$; generative models learn **$p(x)$ itself** — once you hold the data distribution you can sample, inpaint, and run counterfactuals. It is machine learning's closest brush with imagination: a random noise vector on ImageNet grows into the face of a cat that never existed, and a text prompt grows into a 1080p video.

Yet a high-dimensional $p(x)$ is brutal to write down directly: a 512×512 RGB image lives in roughly 780,000 dimensions while the real data manifold is thin as paper. The four great families offer four detours. **VAEs** parameterize an approximate posterior with networks and optimize a lower bound on the likelihood (trainable and samplable, but blurry samples). **GANs** refuse to compute densities at all, training a discriminator as a "judge" that forces the generator to pass for real (crisp samples, but training walks a tightrope and mode collapse lurks). **Normalizing flows** warp a simple distribution into a complex one with a chain of invertible maps, giving exact densities (RealNVP, Glow — at the price of severe architectural constraints). **Diffusion models** decompose generation into hundreds of denoising steps (top quality, slow training and sampling).

**Flow Matching** (Lipman et al., 2022) and the contemporaneous **rectified flow** (Liu et al.) erased the pain of training continuous normalizing flows outright: no likelihood, no ODE simulation during training — just a simple **velocity-field regression** loss. OpenAI's line, Stable Diffusion 3, Black Forest Labs' FLUX, Meta's Emu3, and a new wave of video models have switched to it. Understand flow matching and the four families reveal themselves as four transport plans for one question: "how do I move a noise distribution onto the data distribution?"`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把生成想成一场**搬运**：起点是一团高斯噪声云 $x_0\\sim\\mathcal{N}(0,I)$，终点是数据流形上的点云 $x_1\\sim p_{data}$，训练目标是学会「每个位置的粒子该往哪走、走多快」。

四种族的差异在于运输合同怎么签：

- **VAE 是「压缩-想象」**：把每张图压进低维潜码 $z$，再从 $z$ 想象回图。因为压缩必有损失，重建天然偏糊；但它给了你显式的 $q(z\\mid x)$，插值、补全都很自然。
- **GAN 是「造假对抗」**：生成器蒙着眼睛造币，判别器当验钞师。均衡时造出的币以假乱真——但验钞师太弱或太强，市场都会崩（训练不稳定），而生成器可能发现「只造 100 元大钞」就能骗过裁判（模式坍塌）。
- **归一化流是「折纸」**：把噪声这块橡皮泥用一连串**可逆**的折叠变成数据形状。因为每步可逆且体积变化可追踪（雅可比），任何一点的密度都能精确算出——代价是每次折叠都必须是神经网络能「反向折回来」的那种。
- **流匹配是「画速度场」**：不规定路线，只看每条直线运输轨迹 $x_t=(1-t)x_0+tx_1$，让网络回归瞬时速度 $x_1-x_0$。训练完，从任意噪声出发沿速度场开欧拉小步，就能到达数据分布。直线运输让 ODE 轨迹尽量直，几步就能采好样本——这正是它比扩散采样步数少得多的原因。`,
      markdownEn: `Think of generation as a **moving job**: the origin is a Gaussian cloud of noise $x_0\\sim\\mathcal{N}(0,I)$, the destination is the point cloud of the data manifold $x_1\\sim p_{data}$, and training learns "which way should the particle at each location head, and how fast".

The families differ in how the transport contract is written:

- **VAE: compress-then-imagine.** Squash each image into a low-dimensional code $z$, then imagine the image back from $z$. Compression loses information, so reconstructions run blurry — but you gain an explicit $q(z\\mid x)$ that makes interpolation and inpainting natural.
- **GAN: counterfeit warfare.** The generator mints fake coins blindfolded while the discriminator plays cashier. At equilibrium the coins pass for real — but a cashier too weak or too strong collapses the market (training instability), and the generator may discover that "print only hundred-dollar bills" still fools the judge (mode collapse).
- **Normalizing flow: origami.** Fold the clay of noise into the shape of data with a chain of **invertible** folds. Since every fold is reversible with trackable volume change (the Jacobian), densities come out exact — at the cost of requiring every fold to be one a network can "unfold backwards".
- **Flow matching: draw the velocity field.** No fixed route: sample straight-line transports $x_t=(1-t)x_0+tx_1$ and have the network regress the instantaneous velocity $x_1-x_0$. After training, drive from any noise point along the field with a few Euler steps to land on the data distribution. Straight transports keep the ODE trajectories nearly straight, so a handful of steps suffices — precisely why it needs far fewer sampling steps than diffusion.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**显式密度 vs 隐式生成**：VAE/流/扩散（score 亦对应密度）能写出或近似 $\\log p(x)$；GAN 只给采样器，密度不可查。可算密度便于似然评估与压缩，隐式对抗则样本更锐利。",
        "**VAE 与重参数化**：$z=\\mu_\\phi+\\sigma_\\phi\\odot\\epsilon,\\ \\epsilon\\sim\\mathcal{N}(0,I)$，把随机性移出网络，采样操作变成可反传的确定性函数，从而能用梯度下降优化 ELBO。",
        "**ELBO（证据下界）**：$\\log p_\\theta(x)\\ge\\mathbb{E}_{q_\\phi(z|x)}[\\log p_\\theta(x|z)]-D_{KL}(q_\\phi(z\\|x)\\,\\|\\,p(z))$，重建项 + 正则项。",
        "**后验坍塌（Posterior collapse）**：当解码器足够强（自回归）时，模型学会让 $q_\\phi(z\\mid x)=p(z)$，潜变量被忽略、KL 项归零——对抗手段有 free bits、KL 退火、降低模型容量等。",
        "**GAN minimax**：$\\min_G\\max_D V(D,G)=\\mathbb{E}_{x} [\\log D(x)]+\\mathbb{E}_{z}[\\log(1-D(G(z)))]$，理想均衡时 $p_g=p_{data}$；WGAN 用 Wasserstein 距离改善梯度。",
        "**模式坍塌（Mode collapse）**：生成器只覆盖 $p_{data}$ 的少数模式即可骗过判别器；Mini-batch discrimination、unrolled GAN、多样正则（如 stylegan3 的 FaRGAN/成对损失）皆为缓解。",
        "**归一化流与变量替换**：$x=f(u)$ 可逆，则 $p_x(x)=p_z(f^{-1}(x))\\,|\\det \\partial f^{-1}/\\partial x|$；RealNVP/Glow 用耦合层保证雅可比三角化、$\\det$ 可算。",
        "**扩散模型（呼应 diffusion 课程）**：前向加噪 + 反向去噪，等价于学习 score $\\nabla_x\\log p_t(x)$ 的 SDE；训练稳定质量高，但采样需数十至上千步。",
        "**连续归一化流（CNF）与流匹配**：状态方程 $\\frac{d}{dt}x_t=v_\\theta(x_t,t)$；流匹配目标 $\\mathcal{L}=\\mathbb{E}\\|v_\\theta(x_t,t)-(x_1-x_0)\\|^2$，其中 $x_t=(1-t)x_0+tx_1$，无需模拟 ODE、无需算散度。",
        "**Euler ODE 采样**：$x_{t+\\Delta t}=x_t+\\Delta t\\cdot v_\\theta(x_t,t)$，从 $t=0$ 噪声积分到 $t=1$ 数据；步数与精度可权衡，rectified flow 的再耦合（reflow）让轨迹更直、单步更接近精确。",
        "**rectified flow / SD3 / FLUX**：rectified flow 用直线耦合 + 迭代 reflow 拉直轨迹；Stable Diffusion 3 与 FLUX 在潜空间用 rectified-flow 式流匹配 + MMDiT 架构，2024–2026 年已成文生图/视频主流训练目标。",
      ],
      itemsEn: [
        "**Explicit density vs implicit generation**: VAEs/flows/diffusion (scores correspond to densities) give or approximate $\\log p(x)$; a GAN offers only a sampler with no density queries. Explicit densities help likelihood evaluation and compression; implicit adversarial training yields sharper samples.",
        "**VAE and reparameterization**: $z=\\mu_\\phi+\\sigma_\\phi\\odot\\epsilon,\\ \\epsilon\\sim\\mathcal{N}(0,I)$ moves randomness outside the network so sampling becomes a differentiable function of its inputs, letting gradient descent optimize the ELBO.",
        "**ELBO (evidence lower bound)**: $\\log p_\\theta(x)\\ge\\mathbb{E}_{q_\\phi(z|x)}[\\log p_\\theta(x|z)]-D_{KL}(q_\\phi(z\\|x)\\,\\|\\,p(z))$ — a reconstruction term plus a regularizer.",
        "**Posterior collapse**: with a decoder strong enough (e.g. autoregressive), the model sets $q_\\phi(z\\mid x)=p(z)$, ignores the latent, and the KL term vanishes — countered by free bits, KL annealing, or trimming decoder capacity.",
        "**GAN minimax**: $\\min_G\\max_D V(D,G)=\\mathbb{E}_{x} [\\log D(x)]+\\mathbb{E}_{z}[\\log(1-D(G(z)))]$; at the ideal equilibrium $p_g=p_{data}$. WGAN uses the Wasserstein distance for better gradients.",
        "**Mode collapse**: the generator can fool the discriminator by covering only a few modes of $p_{data}$; mini-batch discrimination, unrolled GANs, and diversity regularizers (e.g. StyleGAN3's FaRGAN/pairwise losses) mitigate it.",
        "**Normalizing flows and change of variables**: for invertible $x=f(u)$, $p_x(x)=p_z(f^{-1}(x))\\,|\\det \\partial f^{-1}/\\partial x|$; RealNVP/Glow use coupling layers to triangularize the Jacobian so the determinant is cheap.",
        "**Diffusion models (see the diffusion course)**: forward noising plus reverse denoising is equivalent to learning the score $\\nabla_x\\log p_t(x)$ of an SDE; stable and high quality, but sampling needs tens to thousands of steps.",
        "**Continuous normalizing flows (CNF) and flow matching**: the state equation is $\\frac{d}{dt}x_t=v_\\theta(x_t,t)$; the flow-matching objective is $\\mathcal{L}=\\mathbb{E}\\|v_\\theta(x_t,t)-(x_1-x_0)\\|^2$ with $x_t=(1-t)x_0+tx_1$ — no ODE simulation, no divergence computation.",
        "**Euler ODE sampling**: $x_{t+\\Delta t}=x_t+\\Delta t\\cdot v_\\theta(x_t,t)$, integrating from noise at $t=0$ to data at $t=1$; a tunable steps-vs-accuracy trade-off, and rectified flow's reflow straightens trajectories so even single steps become near-exact.",
        "**Rectified flow / SD3 / FLUX**: rectified flow uses straight-line couplings plus iterative reflow to straighten trajectories; Stable Diffusion 3 and FLUX train rectified-flow-style flow matching in latent space with an MMDiT architecture, and by 2024–2026 this is the mainstream objective for text-to-image and video.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. VAE 的 ELBO

直接最大化 $\\log p_\\theta(x)$ 需要对所有 $z$ 积分，不可行。引入近似后验 $q_\\phi(z\\mid x)$：

$$\\log p_\\theta(x)-D_{KL}(q_\\phi(z\\mid x)\\,\\|\\,p_\\theta(z\\mid x))=\\underbrace{\\mathbb{E}_{q_\\phi} [\\log p_\\theta(x\\mid z)]-D_{KL}(q_\\phi(z\\mid x)\\,\\|\\,p_\\theta(z))}_{\\mathcal{L}_{ELBO}(x)}$$

KL 非负，故 ELBO 是似然的下界；最小化 $\\mathcal{L}_{ELBO}$ 同时抬高似然、拉近 $q_\\phi$ 与真实后验。高斯族下 KL 有闭式解，重建项用神经网络解码器（图像上常为像素级 MSE/交叉熵）。重参数化 $z=\\mu+\\sigma\\odot\\epsilon$ 使梯度能流过采样。

### 2. GAN 的 minimax 与均衡

$$\\min_G\\max_D V(D,G)=\\mathbb{E}_{x\\sim p_{data}}[\\log D(x)]+\\mathbb{E}_{z\\sim p_z}[\\log(1-D(G(z)))]$$

固定 $G$，最优判别器为 $D^*(x)=\\frac{p_{data}(x)}{p_{data}(x)+p_g(x)}$；代回得

$$\\max_D V=2\\,\\mathrm{JS}(p_{data}\\,\\|\\,p_g)-2\\log 2$$

即最小化 JS 散度，当且仅当 $p_g=p_{data}$ 取全局最优。实践中两网络交替梯度、互相当对手，散度难以估计时便出现震荡与模式坍塌。

### 3. 归一化流的变量替换

设 $x=f(u)$ 微分同胚，则

$$p_x(x)=p_z\\big(f^{-1}(x)\\big)\\,\\Big|\\det \\frac{\\partial f^{-1}}{\\partial x}\\Big|$$

若用 $K$ 层复合 $f=f_K\\circ\\cdots\\circ f_1$，密度与采样都在线性时间：采样正向 $x=f(z)$，似然反向加雅可比对数项。约束在「可逆 + 雅可比行列式易算」：朴素全连接既不可逆也无便宜行列式，于是出现 coupling layer——把维度劈成两半，一半原样通过，另一半做由前半控制的仿射变换：

$$y_{a}=x_{a},\\qquad y_{b}=x_{b}\\odot \\exp\\big(s(x_{a})\\big)+t(x_{a})$$

雅可比三角，$\\log\\det=\\sum s(x_a)$，逆就是 $x_b=(y_b-t)/\\exp(s)$。

### 4. 流匹配：从散度积分到速度回归

连续归一化流满足连续性方程 $\\partial_t p_t+\\nabla\\cdot(p_tv_t)=0$，似然为

$$\\log p_1(x)=\\log p_0(x_0)-\\int_0^1 \\nabla\\cdot v_\\theta(x_t,t)\\,dt$$

训练 CNF 要边解 ODE 边估散度（Hutchinson 迹估计），又慢又抖。**条件流匹配**给出免模拟的替代：任取一对 $(x_0,x_1)$，沿直线插值 $x_t=(1-t)x_0+tx_1$，其目标速度恰为常数场 $u_t=x_1-x_0$。可以证明

$$\\nabla_\\theta\\,\\mathcal{L}_{FM}=\\nabla_\\theta\\,\\mathcal{L}_{CFM},\\qquad \\mathcal{L}_{CFM}=\\mathbb{E}_{t,x_0,x_1}\\big\\|v_\\theta(x_t,t)-(x_1-x_0)\\big\\|^2$$

两个损失的梯度相同——但 CFM 只是回归问题，可微分框架里十行代码训练。边际路径 $p_t$ 正是噪声到数据的概率路径；与扩散的对应关系：扩散学 score（指向 $\\nabla\\log p_t$，沿弯曲 VP/SDE 路径，单位噪声尺度），流匹配学速度（指向 $\\mathbb{E}[x_1-x_0\\mid x_t]$，沿直线 ODE 路径），后者轨迹更直、采样步数显著更少。

### 5. Euler 采样与 rectified flow

采样即积分 ODE：

$$x_{t+\\Delta t}=x_t+\\Delta t\\, v_\\theta(x_t,t),\\qquad t:0\\to 1$$

欧拉法局部误差 $O(\\Delta t^2)$。若真实速度场沿轨迹不变（轨迹为直线），单步欧拉即精确。**rectified flow** 的 reflow 操作：用已训好的模型生成配对 $(x_0,x_1)$，再在新配对上重训，迭代几次轨迹趋直，1–2 步采样即可用；这一性质加上流匹配的训练简洁性，是它在 SD3/FLUX 与少步生成路线上胜出扩散的核心原因。`,
      markdownEn: `### 1. The VAE's ELBO

Maximizing $\\log p_\\theta(x)$ directly means integrating over all $z$ — intractable. Introduce an approximate posterior $q_\\phi(z\\mid x)$:

$$\\log p_\\theta(x)-D_{KL}(q_\\phi(z\\mid x)\\,\\|\\,p_\\theta(z\\mid x))=\\underbrace{\\mathbb{E}_{q_\\phi} [\\log p_\\theta(x\\mid z)]-D_{KL}(q_\\phi(z\\mid x)\\,\\|\\,p_\\theta(z))}_{\\mathcal{L}_{ELBO}(x)}$$

The KL is nonnegative, so the ELBO lower-bounds the likelihood; minimizing $\\mathcal{L}_{ELBO}$ both lifts the likelihood and pulls $q_\\phi$ toward the true posterior. For Gaussian families the KL has a closed form; the reconstruction term uses a neural decoder (pixel-level MSE/cross-entropy for images). Reparameterizing as $z=\\mu+\\sigma\\odot\\epsilon$ lets gradients flow through the sampling.

### 2. The GAN minimax and its equilibrium

$$\\min_G\\max_D V(D,G)=\\mathbb{E}_{x\\sim p_{data}}[\\log D(x)]+\\mathbb{E}_{z\\sim p_z}[\\log(1-D(G(z)))]$$

With $G$ fixed, the optimal discriminator is $D^*(x)=\\frac{p_{data}(x)}{p_{data}(x)+p_g(x)}$; substituting back,

$$\\max_D V=2\\,\\mathrm{JS}(p_{data}\\,\\|\\,p_g)-2\\log 2,$$

so training minimizes a Jensen–Shannon divergence with a global optimum exactly when $p_g=p_{data}$. In practice the two networks chase each other by alternating gradients, and once the divergence is hard to estimate you get oscillation and mode collapse.

### 3. Change of variables in normalizing flows

For a diffeomorphism $x=f(u)$,

$$p_x(x)=p_z\\big(f^{-1}(x)\\big)\\,\\Big|\\det \\frac{\\partial f^{-1}}{\\partial x}\\Big|$$

Composing $K$ layers, $f=f_K\\circ\\cdots\\circ f_1$, makes both density evaluation and sampling linear-time: sample forward as $x=f(z)$, compute likelihood backward with a log-Jacobian term. The constraints are invertibility plus a cheap Jacobian determinant: a plain dense layer has neither, hence the coupling layer — split the dimensions in half, pass one half through untouched, and let it control an affine map of the other half:

$$y_{a}=x_{a},\\qquad y_{b}=x_{b}\\odot \\exp\\big(s(x_{a})\\big)+t(x_{a})$$

The Jacobian is triangular, $\\log\\det=\\sum s(x_a)$, and the inverse is just $x_b=(y_b-t)/\\exp(s)$.

### 4. Flow matching: from a divergence integral to velocity regression

A continuous normalizing flow obeys the continuity equation $\\partial_t p_t+\\nabla\\cdot(p_tv_t)=0$, with likelihood

$$\\log p_1(x)=\\log p_0(x_0)-\\int_0^1 \\nabla\\cdot v_\\theta(x_t,t)\\,dt$$

Training a CNF means solving an ODE and estimating a divergence (Hutchinson trace estimates) at every step — slow and noisy. **Conditional flow matching** removes the simulation: draw any pair $(x_0,x_1)$, interpolate straight $x_t=(1-t)x_0+tx_1$, whose target velocity is the constant field $u_t=x_1-x_0$. One can show the two losses share gradients:

$$\\nabla_\\theta\\,\\mathcal{L}_{FM}=\\nabla_\\theta\\,\\mathcal{L}_{CFM},\\qquad \\mathcal{L}_{CFM}=\\mathbb{E}_{t,x_0,x_1}\\big\\|v_\\theta(x_t,t)-(x_1-x_0)\\big\\|^2$$

Yet the CFM objective is mere regression — ten lines of differentiable code to train. The marginal path $p_t$ is precisely a noise-to-data probability path. Mapping to diffusion: diffusion learns the score (pointing along $\\nabla\\log p_t$, on the curved VP/SDE path, at unit noise scale); flow matching learns the velocity (pointing along $\\mathbb{E}[x_1-x_0\\mid x_t]$, on a straight ODE path) — straighter trajectories, dramatically fewer sampling steps.

### 5. Euler sampling and rectified flow

Sampling is ODE integration:

$$x_{t+\\Delta t}=x_t+\\Delta t\\, v_\\theta(x_t,t),\\qquad t:0\\to 1$$

Euler's local error is $O(\\Delta t^2)$. If the true velocity never changes along a trajectory (a straight line), one Euler step is exact. **Rectified flow** exploits this with reflow: use the trained model to produce fresh pairs $(x_0,x_1)$, retrain on the new pairs, and after a few rounds trajectories straighten until 1–2 step sampling is usable. That property, plus flow matching's training simplicity, is why it has beaten diffusion in SD3/FLUX and the few-steps generation line.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `想象二维平面上左侧一团标准正态噪声云、右侧一弯月牙形数据分布（经典的 two-moons）。

- **流匹配的训练画面**：从噪声云抽一个点、从月牙抽一个点，连一条直线段，时间 $t$ 从 0 走到 1 时一个光点沿线移动，箭头恒为 $x_1-x_0$；网络学习的就是给平面上每个 $(x_t,t)$ 位置画一支速度箭头。
- **采样画面**：撒一把噪声粒子，按 $t=0\\to 1$ 逐帧沿箭头场平移；若学到的场够「直」，粒子几乎沿直线滑向月牙轮廓，5–10 步已贴住流形。
- **对照实验**：把路径换成扩散式的弯曲加噪路径，粒子轨迹弯弯绕绕，同样精度需要的步数明显更多——这就是速度场直与弯的直观差别。
- **失败画面**：训练不足时速度场在流形间隙处混乱，粒子成股涌向月牙两端——对应生成模型的「模式坍塌」，与 GAN 只造两种月亮如出一辙。`,
      markdownEn: `Picture a 2-D plane: on the left a cloud of standard normal noise, on the right a crescent of data (the classic two-moons).

- **Training view**: draw one point from the noise cloud and one from the crescent, connect them with a straight segment; as time $t$ runs 0 to 1 a light dot slides along the line with its arrow fixed at $x_1-x_0$. The network learns to draw a velocity arrow at every position $(x_t,t)$ of the plane.
- **Sampling view**: release a handful of noise particles and shift them frame by frame along the arrow field as $t$ goes 0 to 1; if the learned field is straight enough, particles glide almost linearly onto the crescent's rim and 5–10 steps already hug the manifold.
- **Control**: swap in diffusion's curved noising path and particle trajectories meander — visibly more steps for the same accuracy. This is the tangible difference between straight and curved velocity fields.
- **Failure view**: undertrained, the field is scrambled in the gaps between modes and particles pour in currents toward the crescent's two tips — the flow-matching face of mode collapse, twin to a GAN that only ever prints two moons.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np

rng = np.random.default_rng(0)

# 1) 二维「两弯月亮」数据集: p_data
n = 2000
t = rng.uniform(0, np.pi, n)
moons = np.stack([np.cos(t), np.sin(t)], axis=1)
X1 = np.vstack([moons + [0, 0], -moons + [1, 0.5]])
X1 += rng.normal(0, 0.05, X1.shape)          # 加一点噪声使流形不零厚度

# 2) 解析速度场（教学版）: v(x,t) = E[x1 - x0 | x_t = x]
#    固定 t 下 x_t = t·x1 + (1-t)·x0, 故 x1 的后验权重 ∝ N(x_t; t·x1, (1-t)^2 I)
#    这里取 t = 0.5 的均值场做 Euler 积分示意（真实项目: MLP 回归该目标）
def v_field(x, tt=0.5):
    out = np.zeros_like(x)
    for i, xi in enumerate(x):
        d2 = np.sum((xi - tt * X1) ** 2, axis=1)
        w = np.exp(-d2 / (2 * (1 - tt) ** 2))
        w /= w.sum()
        x1_hat = w @ X1                          # E[x1 | x_t]
        x0_hat = (xi - tt * x1_hat) / (1 - tt)   # E[x0 | x_t]
        out[i] = x1_hat - x0_hat                 # E[x1 - x0 | x_t]
    return out

# 3) Euler ODE 采样: 从 N(0,I) 积分到 t=1
x = rng.normal(0, 1, (500, 2))                # 初始噪声
steps = 20
for k in range(steps):
    x = x + (1.0 / steps) * v_field(x)        # 每步沿速度场平移
print("采样点均值:", np.round(x.mean(axis=0), 2))
print("采样点标准差:", np.round(x.std(axis=0), 2))
print("真实数据均值:", np.round(X1.mean(axis=0), 2))
# 训练好的 v_theta 应使采样点云贴合两弯月亮 (此处解析场演示 Euler 积分本身)
\`\`\`

> 实际项目里把上面的解析场换成 \`model = MLP(3 -> 2)\`，训练循环即：采 $x_0\\sim\\mathcal{N}(0,I)$、$x_1\\sim$ 数据、$t\\sim\\mathcal{U}(0,1)$，算 $x_t=(1-t)x_0+tx_1$，对 \`mse(v_theta(x_t,t), x_1-x_0)\` 做一步 Adam；采样用 \`torchdiffeq.odeint\` 或手写 Euler/Heun。流匹配对超参极不敏感，这正是它取代扩散 GAN 的原因。`,
      markdownEn: `\`\`\`python
import numpy as np

rng = np.random.default_rng(0)

# 1) 2-D two-moons dataset: p_data
n = 2000
t = rng.uniform(0, np.pi, n)
moons = np.stack([np.cos(t), np.sin(t)], axis=1)
X1 = np.vstack([moons + [0, 0], -moons + [1, 0.5]])
X1 += rng.normal(0, 0.05, X1.shape)          # thicken the manifold a bit

# 2) Analytic velocity field (teaching version): v(x,t) = E[x1 - x0 | x_t = x]
#    at fixed t, x_t = t·x1 + (1-t)·x0, so the posterior weight on x1 ∝ N(x_t; t·x1, (1-t)^2 I)
#    we take the t = 0.5 mean field to demo Euler integration (real projects: an MLP regressing it)
def v_field(x, tt=0.5):
    out = np.zeros_like(x)
    for i, xi in enumerate(x):
        d2 = np.sum((xi - tt * X1) ** 2, axis=1)
        w = np.exp(-d2 / (2 * (1 - tt) ** 2))
        w /= w.sum()
        x1_hat = w @ X1                          # E[x1 | x_t]
        x0_hat = (xi - tt * x1_hat) / (1 - tt)   # E[x0 | x_t]
        out[i] = x1_hat - x0_hat                 # E[x1 - x0 | x_t]
    return out

# 3) Euler ODE sampling: integrate from N(0,I) to t=1
x = rng.normal(0, 1, (500, 2))                # initial noise
steps = 20
for k in range(steps):
    x = x + (1.0 / steps) * v_field(x)        # shift along the velocity field
print("sampled mean:", np.round(x.mean(axis=0), 2))
print("sampled std:", np.round(x.std(axis=0), 2))
print("true data mean:", np.round(X1.mean(axis=0), 2))
# A trained v_theta makes the sampled cloud hug the two moons
# (the analytic field here demonstrates the Euler integration itself)
\`\`\`

> In a real project swap the analytic field for \`model = MLP(3 -> 2)\`; the training loop is: draw $x_0\\sim\\mathcal{N}(0,I)$, $x_1\\sim$ data, $t\\sim\\mathcal{U}(0,1)$, form $x_t=(1-t)x_0+tx_1$, and take one Adam step on \`mse(v_theta(x_t,t), x_1-x_0)\`. For sampling use \`torchdiffeq.odeint\` or hand-rolled Euler/Heun. Flow matching is famously insensitive to hyperparameters — exactly why it has been replacing diffusion and GANs.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **文生图与文生视频**：Stable Diffusion 3、FLUX.1、Meta Emu3 与 2025 年前后的主流视频模型（含 Sora 系后继工作）采用流匹配/rectified flow 作为训练目标，配合潜空间扩散框架与蒸馏（如 LCM/一致性蒸馏）实现 1–4 步出图。
- **3D 与分子生成**：Flow Matching 是蛋白质结构生成（RFdiffusion 系）、分子 3D 构象生成（EDM/flow 混合）的常见骨干；等变流保证旋转平移不变。
- **密度估计与异常检测**：归一化流是少数能给测试样本算精确对数似然的深度模型，用于异常检测（WinNormalizer）、概率预报（神经天气的 Glance/NeuralGCM 后处理）与压缩。
- **语音与波形**：WaveGlow（Glow 家族）曾是一代 vocoder 标杆，现被扩散/流匹配式声码器（如 Voicebox 的流匹配填充）取代。
- **贝叶斯推断与格点场论**：正则化流做变分推断与格点 QCD 采样；流匹配正在进入蒙特卡洛加速的行列。
- **选型建议**：要样本质量选扩散/流匹配；要精确密度与双向映射选归一化流；要轻量训练与锐利样本仍可评估 GAN；要可解释潜空间与补全选 VAE。`,
      markdownEn: `- **Text-to-image and text-to-video**: Stable Diffusion 3, FLUX.1, Meta's Emu3, and the mainstream video models around 2025 (including successors in the Sora line) train with flow matching / rectified flow, combined with latent-diffusion scaffolds and distillation (LCM/consistency distillation) for 1–4 step image generation.
- **3D and molecular generation**: flow matching is a common backbone for protein structure generation (the RFdiffusion line) and molecular 3D conformation generation (EDM/flow hybrids), where equivariant flows guarantee rotation-translation invariance.
- **Density estimation and anomaly detection**: normalizing flows remain among the few deep models that hand you an exact test log-likelihood — used for anomaly detection (WinNormalizer), probabilistic forecasting (post-processing of Glance/NeuralGCM-style neural weather), and compression.
- **Speech and waveforms**: WaveGlow (the Glow family) was the vocoder benchmark; diffusion/flow-matching vocoders (e.g. Voicebox's flow-matching infilling) have taken over.
- **Bayesian inference and lattice field theory**: normalizing flows drive variational inference and lattice-QCD sampling, and flow matching is entering the Monte-Carlo-acceleration toolkit.
- **Choosing**: want sample quality — diffusion/flow matching; exact densities and invertible maps — normalizing flows; light training and crisp samples at eval time — GANs; an interpretable latent space and inpainting — VAEs.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "gm-q1",
          question: "VAE 训练中使用重参数化技巧 z = μ + σ·ε（ε 固定采样自标准正态）的目的是什么？",
          options: [
            "让采样出的 z 更靠近数据均值",
            "把随机性移到外部噪声 ε，使 z 成为参数的确定性可微函数，梯度才能反传",
            "消除后验坍塌",
            "减少 KL 项的计算量",
          ],
          correctIndex: 1,
          explanation:
            "若直接 z ~ N(μ, σ²)，z 对 μ、σ 的依赖里藏着随机源，梯度估计方差巨大。重参数化后 z 对 (μ, σ) 是初等函数，可以轻松对方差项求导。它并不解决 posterior collapse。",
        },
        {
          id: "gm-q2",
          question: "流匹配训练时不需要解 ODE，关键原因是什么？",
          options: [
            "因为它用的是解析似然公式",
            "因为条件流匹配把目标换成「回归直线段的速度 x1 − x0」，梯度与边际目标相同",
            "因为它不需要神经网络",
            "因为它的采样不是积分过程",
          ],
          correctIndex: 1,
          explanation:
            "对每对 (x0, x1) 的直线插值路径，条件速度场是已知的常向量 x1 − x0；理论上 ∇L_FM = ∇L_CFM，所以只需在随机时刻 t 的插值点上做回归，无须模拟轨迹。采样阶段仍然要积分 ODE。",
        },
        {
          id: "gm-q3",
          question: "相比标准扩散模型，流匹配/rectified flow 在采样端的主要优势通常来自什么？",
          options: [
            "更强的判别器",
            "学到的 ODE 轨迹更接近直线，同样精度所需积分步数更少",
            "不需要任何随机噪声",
            "训练时无需 GPU",
          ],
          correctIndex: 1,
          explanation:
            "直线概率路径的边际速度场倾向产生近似直线轨迹；rectified flow 的 reflow 进一步拉直。欧拉法对直线单步即精确，因此几步采样即可达到扩散几十步的质量，推理成本大幅下降。",
        },
      ],
      quizEn: [
        {
          id: "gm-q1",
          question: "Why does VAE training use the reparameterization trick z = μ + σ·ε with ε drawn from a fixed standard normal?",
          options: [
            "So the sampled z stays closer to the data mean",
            "It moves the randomness into the external noise ε, making z a deterministic differentiable function of the parameters so gradients can flow",
            "It eliminates posterior collapse",
            "It reduces the computational cost of the KL term",
          ],
          correctIndex: 1,
          explanation:
            "Sampling z ~ N(μ, σ²) directly hides a random source inside the dependence on μ and σ, giving high-variance gradient estimates. After reparameterization, z is an elementary function of (μ, σ), so the variance term differentiates easily. It does not fix posterior collapse.",
        },
        {
          id: "gm-q2",
          question: "Why does flow-matching training require no ODE solving?",
          options: [
            "Because it uses an analytic likelihood formula",
            "Because conditional flow matching replaces the objective with regressing the straight segment's velocity x1 − x0, whose gradient matches the marginal objective",
            "Because it needs no neural network",
            "Because its sampling is not an integration process",
          ],
          correctIndex: 1,
          explanation:
            "For the straight interpolant of each pair (x0, x1), the conditional velocity field is the known constant x1 − x0; theory gives ∇L_FM = ∇L_CFM, so one merely regresses at interpolated points at random times t, with no trajectory simulation. Sampling still integrates an ODE.",
        },
        {
          id: "gm-q3",
          question: "Compared with standard diffusion, the sampling advantage of flow matching / rectified flow mainly comes from what?",
          options: [
            "A stronger discriminator",
            "The learned ODE trajectories are closer to straight lines, so far fewer integration steps reach the same accuracy",
            "It needs no random noise at all",
            "Training requires no GPU",
          ],
          correctIndex: 1,
          explanation:
            "Straight probability paths yield marginal velocity fields with near-straight trajectories, and rectified flow's reflow straightens them further. Euler integration is exact in one step for straight lines, so a handful of steps matches diffusion's dozens — slashing inference cost.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "生成模型统一为「把噪声分布搬运到数据分布」：VAE 优化 ELBO（重参数化使其可训练，警惕后验坍塌），GAN 用 minimax 对抗（警惕模式坍塌），归一化流用变量替换算精确密度（可逆性与雅可比是枷锁）。",
        "扩散模型学 score、沿弯曲 SDE 路径；流匹配学速度场、沿直线概率路径 $x_t=(1-t)x_0+tx_1$，训练只是回归 $x_1-x_0$。",
        "条件流匹配与边际流匹配梯度相同，因此训练无须解 ODE；采样用 Euler 积分 $x\\leftarrow x+\\Delta t\\, v_\\theta(x,t)$。",
        "rectified flow 用 reflow 把轨迹拉直，实现少步采样；SD3/FLUX 等已把流匹配变成图像视频生成的默认配方。",
        "选型看需求：密度可算选流/VAE，样本锐利选 GAN，质量与可控性选扩散/流匹配。",
      ],
      itemsEn: [
        "Generative models unify as \"transport noise onto data\": VAEs optimize the ELBO (reparameterization makes them trainable; watch for posterior collapse), GANs play minimax (watch for mode collapse), normalizing flows compute exact densities via change of variables (invertibility and Jacobians are the shackles).",
        "Diffusion learns the score along curved SDE paths; flow matching learns a velocity field along the straight path $x_t=(1-t)x_0+tx_1$, where training is mere regression of $x_1-x_0$.",
        "Conditional and marginal flow matching share gradients, so training needs no ODE solve; sampling integrates $x\\leftarrow x+\\Delta t\\, v_\\theta(x,t)$ with Euler.",
        "Rectified flow straightens trajectories via reflow for few-step sampling; SD3/FLUX have made flow matching the default recipe for image and video generation.",
        "Pick by need: computable densities — flows/VAE; crisp samples — GAN; quality and controllability — diffusion/flow matching.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "本课程以分布与概率（math-distributions）为地基；扩散模型的加噪-去噪细节在多模态 AI 的扩散知识点中展开，二者共享「噪声到数据」的概率路径视角。生成表示的质量评估可与表示学习的视角互补；分子生成是流匹配在 AI for Science 中的直接落地。",
      markdownEn:
        "This course stands on distributions and probability (math-distributions); diffusion's noising-denoising details unfold in the diffusion knowledge node under multimodal AI, sharing the noise-to-data probability-path view. Judging generated samples complements the representation-learning lens, and molecular generation is flow matching's direct landing in AI for Science.",
      relatedNodes: ["frontier-generative", "frontier-flow-matching", "ai-diffusion", "frontier-molecule-generation", "math-distributions"],
    },
  ],
};
