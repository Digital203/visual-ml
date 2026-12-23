import type { Course } from "@/lib/types";

export const naiveBayesCourse: Course = {
  slug: "naive-bayes",
  moduleId: "classical",
  order: 202,
  title: "Naive Bayes",
  titleZh: "朴素贝叶斯",
  tagline: "一个「天真」的假设，换来快得离谱的分类器",
  taglineEn: "A naive assumption buys a startlingly fast classifier",
  description:
    "理解生成式模型如何通过贝叶斯定理与条件独立假设做分类：从联合分布的分解、拉普拉斯平滑到多项式/伯努利/高斯三种变体，以及它在文本分类中长盛不衰的原因。",
  descriptionEn:
    "Understand how a generative model classifies via Bayes' theorem and a conditional-independence assumption: from factoring the joint distribution and Laplace smoothing to the multinomial/Bernoulli/Gaussian variants, and why it remains a staple of text classification.",
  difficulty: "beginner",
  estimatedMinutes: 30,
  nodeIds: ["ml-naive-bayes"],
  prerequisites: ["math-bayes"],
  widgets: [],
  accent: "#0e8a7d",
  glyph: "☰",
  sections: [
    {
      id: "objectives",
      kind: "objectives",
      title: "Learning Objectives · 学习目标",
      items: [
        "区分生成式与判别式模型：前者学 $P(x\\mid c)$ 与 $P(c)$ 再拼出后验，后者直接学决策边界或 $P(c\\mid x)$。",
        "能从贝叶斯定理推出朴素贝叶斯的判决式 $\\arg\\max_c P(c)\\prod_i P(x_i\\mid c)$，并说清「朴素」在哪里。",
        "理解拉普拉斯平滑如何解决零概率导致的整体崩塌，并会写出平滑公式。",
        "掌握多项式、伯努利、高斯三种变体分别适配什么数据形态（词频 / 是否出现 / 连续特征）。",
        "理解为什么「假设明显不成立，效果却很好」，以及它在文本分类与垃圾邮件过滤中的经典地位。",
      ],
      itemsEn: [
        "Tell generative and discriminative models apart: the former learn $P(x\\mid c)$ and $P(c)$ and assemble the posterior; the latter learn the decision boundary or $P(c\\mid x)$ directly.",
        "Derive the Naive Bayes decision rule $\\arg\\max_c P(c)\\prod_i P(x_i\\mid c)$ from Bayes' theorem and pinpoint exactly where the \"naive\" assumption enters.",
        "Understand how Laplace smoothing rescues the model from zero-probability collapse, and be able to write the smoothed estimator.",
        "Know which data shape each variant suits: multinomial (word counts), Bernoulli (presence/absence), Gaussian (continuous features).",
        "Understand why \"the assumption is obviously wrong, yet it works\" and its classic standing in text classification and spam filtering.",
      ],
    },
    {
      id: "motivation",
      kind: "motivation",
      title: "Motivation · 为什么需要朴素贝叶斯？",
      markdown: `假设你要做一个垃圾邮件过滤器。一封邮件有上万个可能的词，直接估计「给定整封邮件时是垃圾的概率」需要海量样本——因为特征组合的数量是 $2^{10000}$ 量级，任何数据集都只是沧海一粟。

朴素贝叶斯给出一条聪明的捷径：**与其直接估计复杂的联合分布，不如换方向，估计每个类别下每个词出现的概率**。而「条件独立」假设把这些数量级的参数需求压缩到线性——每个类只需要数一遍词频。

这带来三个实际好处：

- **快得离谱**：训练就是数数（一遍扫描语料），预测只是查表加乘法，单机每秒可分类数十万条短文本；
- **小样本也能用**：参数极少，几百条标注样本就能得到一个能打的分类器，远好过需要大量数据的深度模型；
- **可解释**：每个词对每个类的对数似然比一目了然，想知道「哪个词最像垃圾邮件」直接查表即可。

直到今天，它仍是文本任务的**第一版基线**：任何新模型先跟它比，赢不了就别提上线。它也是理解生成式建模与贝叶斯思维最轻量的载体。`,
      markdownEn: `Suppose you are building a spam filter. An email involves tens of thousands of possible words, and directly estimating "the probability this whole email is spam" would demand astronomical data — the feature combinations number on the order of $2^{10000}$, so any dataset is a drop in the ocean.

Naive Bayes takes a clever shortcut: **instead of estimating the complex joint distribution directly, switch directions and estimate how likely each word is within each class**. The conditional-independence assumption then compresses the parameter count from exponential to linear — per class, you just count words once.

Three practical payoffs:

- **Absurdly fast**: training is counting (one pass over the corpus), prediction is table lookup plus multiplication — a single machine can classify hundreds of thousands of short texts per second;
- **Works on small data**: with so few parameters, a few hundred labeled examples yield a competitive classifier, where deep models would starve;
- **Interpretable**: each word's log-likelihood ratio per class sits right there in the table — want to know "which word screams spam most"? Just look it up.

To this day it remains the **first baseline** for text tasks: every new model is measured against it, and losing means no launch. It is also the lightest vehicle for learning generative modeling and Bayesian reasoning.`,
    },
    {
      id: "intuition",
      kind: "intuition",
      title: "Intuition · 直观理解",
      markdown: `把分类器想象成一位「反向侦探」。普通做法是正面盘问：「这封邮件长得像垃圾吗？」——像不像的规律太复杂，无从学起。贝叶斯侦探反过来问：**「如果它是垃圾邮件，会出现这些词的概率有多大？如果它是正常邮件呢？」**

每种「如果」都简单得多：垃圾邮件里「免费」「中奖」高频出现，正常邮件里「会议」「附件」更常见——只要分别统计两类邮件的词频表就够了。拿到新邮件时，把每个词在两类中的「嫌疑分」乘起来，再乘上先验（垃圾邮件本来占比多少），哪边总分高就判哪边。

**「朴素」在哪里**：严格来说，「免费」和「优惠」经常成对出现，并不独立；「投资」之后出现「基金」的概率也远高于随机。精确计算要考虑词与词的全部联动，参数爆炸。朴素假设粗暴地宣布：**「在类别已定的前提下，各词互不相干」**——像把一串互相咬合的齿轮全部拆成独立转动的轮子。

妙的是，这个假设虽然**在做概率估计时错得明显，在做比较时却往往够用**：我们并不需要 $P(c\\mid x)$ 的绝对值精确，只需要两类的相对大小排对。相关性造成的误差在很多方向上相互抵消，判决照翻不误。这就是它「理论糙、实战稳」的原因——也是它与逻辑回归在文本上表现常常接近的深层缘由。`,
      markdownEn: `Picture the classifier as a "reverse detective". The straightforward approach interrogates head-on: "Does this email look like spam?" — too complex a resemblance to learn. The Bayesian detective asks the reverse: **"If it were spam, how likely would these words be? And if it were legitimate mail?"**

Each "if" is far simpler: "free" and "winner" appear constantly in spam, "meeting" and "attachment" more often in normal mail — two per-class word-frequency tables suffice. For a new email, multiply each word's "suspicion score" within each class, weight by the prior (how common spam is overall), and pick the side with the higher product.

**Where the "naive" lives**: strictly, "free" and "discount" pair up constantly — hardly independent; and "fund" is far more likely after "investment" than chance allows. Exact accounting of all word interactions explodes the parameters. The naive assumption bluntly declares: **"given the class, the words are mutually irrelevant"** — like yanking apart a train of meshed gears so every wheel spins on its own.

Here is the twist: the assumption fails obviously as a *probability estimate* yet often suffices for a *comparison*. We never need the absolute value of $P(c\\mid x)$, only the correct ordering between classes. Errors from correlations cancel across many directions and the verdict still flips correctly. That is why it is theoretically crude but practically robust — and the deep reason its text performance often tracks logistic regression's.`,
    },
    {
      id: "concepts",
      kind: "concepts",
      title: "Core Concepts · 核心概念",
      items: [
        "**生成式 vs 判别式（Generative vs Discriminative）**：朴素贝叶斯是生成式——学 $P(x\\mid c)$ 与 $P(c)$，用贝叶斯定理拼出后验；逻辑回归是判别式——直接拟合 $P(c\\mid x)$。前者能生成数据、小样本稳，后者直接优化判决、渐近效率更高。",
        "**条件独立假设（Conditional independence）**：给定类别后各特征互不影响，$P(x_1,\\dots,x_d\\mid c)=\\prod_j P(x_j\\mid c)$。这是「朴素」的全部来源，也是参数线性化的关键。",
        "**先验（Prior）**：$P(c)$ 来自训练集频率，如垃圾邮件占比。语料经过重采样时先验会失真，需要校正。",
        "**拉普拉斯平滑（Laplace smoothing）**：给每个计数加 $\\alpha$（常取 1），防止未见过的词把整条概率链乘成零；$\\alpha$ 可用验证集调节。",
        "**多项式变体（Multinomial NB）**：对词频计数建模，适合「词出现了几次」的文本表示，是文本分类默认选择。",
        "**伯努利变体（Bernoulli NB）**：只关心词「出现/没出现」的二值特征，对短文本、否定词敏感的场景有时更强。",
        "**高斯变体（Gaussian NB）**：假设连续特征服从正态分布，用均值和方差两个参数刻画，适合数值型、近似单峰的特征。",
      ],
      itemsEn: [
        "**Generative vs Discriminative**: Naive Bayes is generative — it learns $P(x\\mid c)$ and $P(c)$ and assembles the posterior via Bayes' theorem; logistic regression is discriminative, fitting $P(c\\mid x)$ directly. Generative models can produce data and stay stable on small samples; discriminative models optimize the decision directly and are more asymptotically efficient.",
        "**Conditional independence**: given the class, features do not influence each other, $P(x_1,\\dots,x_d\\mid c)=\\prod_j P(x_j\\mid c)$. This is the entire source of \"naive\" and the key to linear parameter counts.",
        "**Prior**: $P(c)$ comes from training-set frequencies, e.g. the spam fraction. If the corpus was resampled, the prior is distorted and needs correction.",
        "**Laplace smoothing**: add $\\alpha$ (often 1) to every count so an unseen word cannot multiply a whole probability chain down to zero; tune $\\alpha$ on a validation set.",
        "**Multinomial NB**: models word counts — \"how many times did each word appear\" — the default representation for text classification.",
        "**Bernoulli NB**: uses binary presence/absence features and can win on short texts and cases where negation words matter.",
        "**Gaussian NB**: assumes continuous features are normally distributed, described by just a mean and a variance — a good fit for numeric, roughly unimodal features.",
      ],
    },
    {
      id: "math",
      kind: "math",
      title: "Mathematical Formulation · 数学表述与推导",
      markdown: `### 1. 从贝叶斯定理到判决式

目标是求后验最大的类。贝叶斯定理给出

$$P(c \\mid x) = \\frac{P(c)\\, P(x \\mid c)}{P(x)}$$

分母 $P(x)$ 对所有类相同，可扔掉：$\\hat{y} = \\arg\\max_c P(c)\\,P(x\\mid c)$。难点在 $P(x\\mid c) = P(x_1,\\dots,x_d\\mid c)$。链式法则本来要层层条件，**条件独立假设**将其砍成乘积：

$$P(x_1, \\dots, x_d \\mid c) \\overset{\\text{naive}}{=} \\prod_{j=1}^{d} P(x_j \\mid c)$$

于是得到朴素贝叶斯判决式：

$$\\hat{y} = \\arg\\max_{c} P(c) \\prod_{j=1}^{d} P(x_j \\mid c)$$

### 2. 对数域计算防下溢

几十个概率连乘轻松小于 $10^{-300}$，浮点直接归零。取对数把乘法变加法，且 $\\log$ 单调，不改变 $\\arg\\max$：

$$\\hat{y} = \\arg\\max_{c} \\left[ \\log P(c) + \\sum_{j=1}^{d} \\log P(x_j \\mid c) \\right]$$

这也是所有概率图模型工程的通用手法。

### 3. 拉普拉斯平滑

极大似然估计 $P(w\\mid c) = \\frac{N_{wc}}{N_c}$ 有一个致命缺陷：训练集中类 $c$ 里没出现过的词概率为零，一个零因子就把整条乘积清零。平滑给分子分母各加一个伪计数：

$$P(w \\mid c) = \\frac{N_{wc} + \\alpha}{N_c + \\alpha |V|}$$

其中 $|V|$ 是词表大小。$\\alpha=1$ 即拉普拉斯平滑，$\\alpha=0.01\\sim0.5$ 之类的取值叫利迪库姆平滑，可在验证集上选。直觉上，平滑等于往每个类里预先掺入 $\\alpha|V|$ 次「均匀分布的虚拟观察」，是贝叶斯观点下均匀先验的后验期望。

### 4. 三种变体的似然形式

多项式模型把文档看成 $n$ 次独立抽样（词袋）：$P(x\\mid c) \\propto \\prod_j P(w_j\\mid c)^{x_j}$，同类文档长度可折进先验。伯努利模型对每个词是否出现建模：$\\prod_j [P(w_j\\mid c)^{b_j}(1-P(w_j\\mid c))^{1-b_j}]$，未出现的词也贡献证据。高斯模型取 $P(x_j\\mid c)=\\frac{1}{\\sqrt{2\\pi\\sigma_{jc}^2}}\\exp\\!\\left(-\\frac{(x_j-\\mu_{jc})^2}{2\\sigma_{jc}^2}\\right)$。三者共享同一套先验与判决框架，只是「如何给 $P(x_j\\mid c)$ 打分」不同。`,
      markdownEn: `### 1. From Bayes' theorem to the decision rule

We want the class with the largest posterior. Bayes' theorem gives

$$P(c \\mid x) = \\frac{P(c)\\, P(x \\mid c)}{P(x)}$$

The denominator $P(x)$ is identical for all classes and can be dropped: $\\hat{y} = \\arg\\max_c P(c)\\,P(x\\mid c)$. The hard part is $P(x\\mid c) = P(x_1,\\dots,x_d\\mid c)$. The chain rule would demand layer upon layer of conditioning; the **conditional-independence assumption** slashes it into a product:

$$P(x_1, \\dots, x_d \\mid c) \\overset{\\text{naive}}{=} \\prod_{j=1}^{d} P(x_j \\mid c)$$

yielding the Naive Bayes decision rule:

$$\\hat{y} = \\arg\\max_{c} P(c) \\prod_{j=1}^{d} P(x_j \\mid c)$$

### 2. Log-space computation prevents underflow

Churning out dozens of probabilities in a row easily drops below $10^{-300}$ and floats flush to zero. Taking logs turns products into sums, and since $\\log$ is monotone the $\\arg\\max$ is unchanged:

$$\\hat{y} = \\arg\\max_{c} \\left[ \\log P(c) + \\sum_{j=1}^{d} \\log P(x_j \\mid c) \\right]$$

the standard trick in every probabilistic-graphical-model codebase.

### 3. Laplace smoothing

Maximum-likelihood estimation $P(w\\mid c) = \\frac{N_{wc}}{N_c}$ has one fatal flaw: a word never seen in class $c$ gets probability zero, and a single zero factor wipes out the whole product. Smoothing adds pseudo-counts to numerator and denominator:

$$P(w \\mid c) = \\frac{N_{wc} + \\alpha}{N_c + \\alpha |V|}$$

where $|V|$ is the vocabulary size. $\\alpha=1$ is Laplace smoothing; values like $\\alpha=0.01\\sim0.5$ are called Lidstone smoothing and can be tuned on validation data. Intuitively, smoothing mixes $\\alpha|V|$ "virtual observations of a uniform distribution" into each class — precisely the posterior mean under a uniform prior in the Bayesian view.

### 4. Likelihood forms of the three variants

The multinomial model treats a document as $n$ independent draws (bag of words): $P(x\\mid c) \\propto \\prod_j P(w_j\\mid c)^{x_j}$, with document length folding harmlessly into the prior for a given class. The Bernoulli model asks only whether each word appears: $\\prod_j [P(w_j\\mid c)^{b_j}(1-P(w_j\\mid c))^{1-b_j}]$ — absent words contribute evidence too. The Gaussian model takes $P(x_j\\mid c)=\\frac{1}{\\sqrt{2\\pi\\sigma_{jc}^2}}\\exp\\!\\left(-\\frac{(x_j-\\mu_{jc})^2}{2\\sigma_{jc}^2}\\right)$. All three share one prior-and-decision framework; they differ only in how each $P(x_j\\mid c)$ is scored.`,
    },
    {
      id: "visual",
      kind: "visual",
      title: "Visual Explanation · 原理图解",
      markdown: `用一张「证据账本」来理解朴素贝叶斯：

- 账本有两栏（垃圾 / 正常）。每个词在每栏里有一个**对数证据分** $\\log P(w\\mid c)$：「免费」在垃圾栏是大正分、在正常栏是负分；「会议」恰好相反。分数由训练语料的词频表直接换算。
- 一封新邮件进来，把它包含的词逐条抄进两栏，各自累加，最后加上各栏的先验分 $\\log P(c)$。**总分高的一栏即判决结果**——这就是「对数连乘」。
- 观察两栏分差随邮件变长的变化：一封长邮件可能靠十几个强证据词把分差拉成一条鸿沟；而一个从未见过的词（平滑前）相当于「无限负分」，一个词就能让整栏破产——平滑的作用就是把这种词的分数从 $-\\infty$ 拉回一个有限的小负数。
- 把「免费」和「优惠」同时放进邮件：真实的联动证据本应只记一次强信号，朴素模型却记了两次——账目算重了，但只要两栏都算重，胜负方向常常不变。`,
      markdownEn: `Understand Naive Bayes as a "ledger of evidence":

- The ledger has two columns (spam / legit). Every word carries a **log-evidence score** $\\log P(w\\mid c)$ per column: "free" banks a large positive in spam and a negative in legit; "meeting" does the reverse. Scores convert directly from the training corpus's word-frequency tables.
- A new email arrives: copy each of its words into both columns, total each side, then add each column's prior score $\\log P(c)$. **The column with the higher total wins the verdict** — that is the log-space product in action.
- Watch the gap between columns grow with email length: a long email can widen it into a chasm with a dozen strong evidence words; meanwhile a never-before-seen word (before smoothing) is worth "minus infinity" and can bankrupt a whole column by itself — smoothing pulls such a word's score back from $-\\infty$ to a small finite negative.
- Drop both "free" and "deal" into the email: genuine co-occurrence evidence should count as one strong signal, but the naive model books it twice — double-counted. Yet since both columns get double-counted, the direction of the verdict often survives.`,
    },
    {
      id: "code",
      kind: "code",
      title: "Python Implementation · 代码实现",
      markdown: `\`\`\`python
import numpy as np
from collections import defaultdict

docs = [
    ("我 爱 机器学习 机器学习 真 有趣", "pos"),
    ("这 门课 有趣 又 清晰", "pos"),
    ("开心 学习 每天 进步", "pos"),
    ("讨厌 作业 太多 头疼", "neg"),
    ("考试 好难 讨厌 复习", "neg"),
    ("无聊 作业 让人 困", "neg"),
]

class MultinomialNB:
    def __init__(self, alpha=1.0):
        self.alpha = alpha  # 拉普拉斯平滑强度

    def fit(self, docs, labels):
        vocab, counts = set(), defaultdict(lambda: defaultdict(int))
        class_total, class_doc = defaultdict(int), defaultdict(int)
        for text, c in zip(docs, labels):
            class_doc[c] += 1                      # 每类文档数 -> 先验
            for w in text.split():
                vocab.add(w)
                counts[c][w] += 1                  # 每类词频 -> 似然
                class_total[c] += 1
        self.vocab, self.log_prior, self.log_like = vocab, {}, {}
        for c in class_doc:
            self.log_prior[c] = np.log(class_doc[c] / len(docs))
            denom = class_total[c] + self.alpha * len(vocab)
            self.log_like[c] = {
                w: np.log((counts[c][w] + self.alpha) / denom)
                for w in vocab
            }
        return self

    def predict(self, text):
        scores = {}
        for c in self.log_prior:
            # 对数域累加: log P(c) + Σ log P(w|c), 未见词用平滑兜底
            s = self.log_prior[c]
            for w in text.split():
                s += self.log_like[c].get(w, np.log(
                    self.alpha / (self.alpha * len(self.vocab))))
            scores[c] = s
        return max(scores, key=scores.get)

nb = MultinomialNB(alpha=1.0).fit(
    [d for d, _ in docs], [c for _, c in docs])
print(nb.predict("我 爱 考试"))    # 期望: pos 或 neg 的合理判决
print(nb.predict("开心 又 有趣"))  # 期望: pos
\`\`\`

> 实际使用 \`sklearn.feature_extraction.text.CountVectorizer\`（或 \`TfidfVectorizer\`）配合 \`sklearn.naive_bayes.MultinomialNB(alpha=1.0)\`，装进 \`Pipeline\` 一并交叉验证 \`alpha\`；评估中文文本前记得先分词（jieba 等）。`,
      markdownEn: `\`\`\`python
import numpy as np
from collections import defaultdict

docs = [
    ("I love ML ML is really fun", "pos"),
    ("this course is fun and clear", "pos"),
    ("happy learning progress daily", "pos"),
    ("hate homework too much headache", "neg"),
    ("exam awful hate reviewing", "neg"),
    ("boring homework makes sleepy", "neg"),
]

class MultinomialNB:
    def __init__(self, alpha=1.0):
        self.alpha = alpha  # Laplace smoothing strength

    def fit(self, docs, labels):
        vocab, counts = set(), defaultdict(lambda: defaultdict(int))
        class_total, class_doc = defaultdict(int), defaultdict(int)
        for text, c in zip(docs, labels):
            class_doc[c] += 1                      # docs per class -> prior
            for w in text.split():
                vocab.add(w)
                counts[c][w] += 1                  # word counts per class -> likelihood
                class_total[c] += 1
        self.vocab, self.log_prior, self.log_like = vocab, {}, {}
        for c in class_doc:
            self.log_prior[c] = np.log(class_doc[c] / len(docs))
            denom = class_total[c] + self.alpha * len(vocab)
            self.log_like[c] = {
                w: np.log((counts[c][w] + self.alpha) / denom)
                for w in vocab
            }
        return self

    def predict(self, text):
        scores = {}
        for c in self.log_prior:
            # log-space sum: log P(c) + Σ log P(w|c); unseen words fall back to smoothing
            s = self.log_prior[c]
            for w in text.split():
                s += self.log_like[c].get(w, np.log(
                    self.alpha / (self.alpha * len(self.vocab))))
            scores[c] = s
        return max(scores, key=scores.get)

nb = MultinomialNB(alpha=1.0).fit(
    [d for d, _ in docs], [c for _, c in docs])
print(nb.predict("I love exam"))      # expect: a sensible pos/neg verdict
print(nb.predict("happy and fun"))    # expect: pos
\`\`\`

> In practice pair \`sklearn.feature_extraction.text.CountVectorizer\` (or \`TfidfVectorizer\`) with \`sklearn.naive_bayes.MultinomialNB(alpha=1.0)\`, wrap both in a \`Pipeline\`, and cross-validate \`alpha\`; for Chinese text, segment first (jieba and friends) before evaluation.`,
    },
    {
      id: "applications",
      kind: "applications",
      title: "Real-world Applications · 实际应用",
      markdown: `- **垃圾邮件与垃圾短信过滤**：朴素贝叶斯的历史成名作，Gmail 等邮箱早期反垃圾系统的核心组件之一，至今仍是轻量端侧过滤器的首选。
- **情感分析与舆情监控**：对评论、微博、工单做正/负/中分类，多项式 NB + TF-IDF 是业界公认的第一版快速基线。
- **文本路由与工单分派**：客服系统按问题文本把工单自动分派到对应团队，词表级模型更新便宜、延迟微秒级。
- **实时与边缘场景**：训练只是数词频，预测只是查表加法，嵌入式设备、浏览器端、SQL 里都能跑，适合每天吞吐上亿条短文本的流水线。
- **注意事项**：词表极大使「未见词」常见，平滑 $\\alpha$ 必调；类别严重不平衡时先验需按真实分布校正；若某类内特征强相关（如「免费」与「优惠」），可升级到半朴素贝叶斯（TAN、AODE）；追求更高精度再上逻辑回归或线性 SVM，通常只赢几个点，却慢好几个量级。`,
      markdownEn: `- **Spam filtering (email and SMS)**: Naive Bayes' breakout hit — a core component of early anti-spam stacks like Gmail's, and still the first pick for lightweight on-device filters.
- **Sentiment analysis and public-opinion monitoring**: classify reviews, posts, and tickets as positive/negative/neutral; multinomial NB + TF-IDF is the industry's accepted first-cut baseline.
- **Text routing and ticket dispatch**: support systems route incoming tickets to the right team from the text alone; vocabulary-scale models are cheap to retrain and answer in microseconds.
- **Real-time and edge scenarios**: training is word counting, prediction is table lookups and additions — it runs on embedded devices, in browsers, even in SQL, suiting pipelines that chew through hundreds of millions of short texts daily.
- **Caveats**: large vocabularies make unseen words routine, so the smoothing $\\alpha$ must be tuned; under severe class imbalance, correct the prior toward the true distribution; when features within a class are strongly correlated (say "free" and "discount"), upgrade to semi-naive Bayes (TAN, AODE); push to logistic regression or linear SVM only when you need a few more accuracy points and can afford orders of magnitude more latency.`,
    },
    {
      id: "check",
      kind: "check",
      title: "Knowledge Check · 理解测试",
      quiz: [
        {
          id: "nb-q1",
          question: "朴素贝叶斯中的「朴素」指的是什么假设？",
          options: [
            "数据量很小",
            "给定类别后，各特征之间条件独立",
            "特征服从高斯分布",
            "各类别先验相等",
          ],
          correctIndex: 1,
          explanation:
            "「朴素」专指条件独立假设：P(x1..xd|c) 被分解为 ∏P(xj|c)。它让参数从指数级降到线性级，是模型高效的根源；先验与分布形态都是另外的设定。",
        },
        {
          id: "nb-q2",
          question: "某个词在训练集的「体育」类里从未出现，不做平滑会导致什么后果？",
          options: [
            "该词被自动忽略，不影响结果",
            "P(该词|体育)=0，使整条连乘后验归零，文章永远无法判为体育",
            "模型报错无法训练",
            "先验 P(体育) 变成零",
          ],
          correctIndex: 1,
          explanation:
            "判决式是连乘结构，任何一个零因子都会把整个类别的后验清零，哪怕其余词证据再强。拉普拉斯平滑用 (N_wc+α)/(N_c+α|V|) 给未见词一个有限小概率，避免这种崩塌。",
        },
        {
          id: "nb-q3",
          question: "关于朴素贝叶斯「条件独立假设明显不成立却依然好用」，最合理的解释是？",
          options: [
            "文本里的词实际上就是独立的",
            "分类只需要两类后验的相对大小正确，相关性误差常在对比较时部分抵消",
            "因为它有无穷多的训练数据",
            "因为它的参数比逻辑回归多",
          ],
          correctIndex: 1,
          explanation:
            "判决 argmax 只关心哪个类的得分更高，不要求概率值精确。词间相关性虽让每个后验都算偏，但偏差往往同向作用于各候选类，相对排序常常仍然正确——这正是它实战稳健的原因。",
        },
      ],
      quizEn: [
        {
          id: "nb-q1",
          question: "What assumption makes Naive Bayes \"naive\"?",
          options: [
            "The dataset is very small",
            "Features are conditionally independent given the class",
            "Features follow a Gaussian distribution",
            "All class priors are equal",
          ],
          correctIndex: 1,
          explanation:
            "\"Naive\" refers specifically to conditional independence: P(x1..xd|c) factorizes into ∏P(xj|c). That cuts the parameter count from exponential to linear and is the root of the model's efficiency; priors and distribution shapes are separate choices.",
        },
        {
          id: "nb-q2",
          question: "A word never appears in the \"sports\" class during training. Without smoothing, what happens?",
          options: [
            "The word is silently ignored with no effect",
            "P(word|sports)=0 zeroes out the whole multiplied posterior, so no document can ever be classified as sports",
            "The model raises an error and cannot train",
            "The prior P(sports) becomes zero",
          ],
          correctIndex: 1,
          explanation:
            "The decision rule is a product, so any single zero factor wipes out that class's entire posterior no matter how strong the rest of the evidence is. Laplace smoothing, (N_wc+α)/(N_c+α|V|), hands unseen words a small finite probability and prevents this collapse.",
        },
        {
          id: "nb-q3",
          question: "The independence assumption is \"obviously false, yet it works.\" Which explanation is most sound?",
          options: [
            "Words in text really are independent",
            "Classification only needs the relative ordering of posteriors across classes, and correlation errors often partially cancel when comparing",
            "Because it has infinitely much training data",
            "Because it has more parameters than logistic regression",
          ],
          correctIndex: 1,
          explanation:
            "The argmax only cares which class scores higher, not exact probabilities. Word correlations do skew every posterior, but the distortions often act on candidate classes in the same direction, leaving the ranking intact — the real source of its practical robustness.",
        },
      ],
    },
    {
      id: "summary",
      kind: "summary",
      title: "Summary · 知识总结",
      items: [
        "朴素贝叶斯是生成式模型：学 $P(c)$ 与 $P(x\\mid c)$，用贝叶斯定理做判决 $\\hat{y}=\\arg\\max_c P(c)\\prod_j P(x_j\\mid c)$。",
        "「朴素」= 条件独立假设，把联合似然砍成乘积，参数从指数级降到线性级；假设虽粗，对比较式判决常常够用。",
        "实现两件套：对数域求和防下溢；拉普拉斯平滑 $\\frac{N_{wc}+\\alpha}{N_c+\\alpha|V|}$ 防零概率崩塌。",
        "变体对号入座：多项式对词频、伯努利对出现与否、高斯对连续数值特征。",
        "训练即数数、预测即查表，是小数据、大流量、需解释场景的永久基线；强相关特征时可升级到半朴素变体。",
      ],
      itemsEn: [
        "Naive Bayes is generative: learn $P(c)$ and $P(x\\mid c)$, then decide via Bayes' theorem, $\\hat{y}=\\arg\\max_c P(c)\\prod_j P(x_j\\mid c)$.",
        "\"Naive\" = the conditional-independence assumption, chopping the joint likelihood into a product and parameters from exponential to linear; crude in theory, often sufficient for comparative decisions.",
        "Two implementation essentials: sum in log space to stop underflow; smooth with $\\frac{N_{wc}+\\alpha}{N_c+\\alpha|V|}$ to stop zero-probability collapse.",
        "Match the variant to the data: multinomial for word counts, Bernoulli for presence/absence, Gaussian for continuous features.",
        "Training is counting, prediction is lookup — a permanent baseline for small data, huge throughput, and interpretability; escalate to semi-naive variants when features correlate strongly.",
      ],
    },
    {
      id: "related",
      kind: "related",
      title: "Related Concepts · 相关知识",
      markdown:
        "朴素贝叶斯与逻辑回归是文本分类的一对老对手：二者都是线性模型，渐近性质相近，但 NB 小样本收敛更快、逻辑回归大样本上限更高。它也是所有生成式模型（高斯混合、HMM、乃至大语言模型）的最小缩影——先建模联合分布，再用条件概率做决策；最大似然与贝叶斯先验的调和在拉普拉斯平滑里体现得最直白。",
      markdownEn:
        "Naive Bayes and logistic regression are a classic rivalry in text classification: both are linear models with similar asymptotics, yet NB converges faster on small samples while logistic regression wins at large-sample ceilings. It is also the smallest epitome of every generative model — Gaussian mixtures, HMMs, even large language models: model the joint distribution first, then decide by conditional probability. The reconciliation of maximum likelihood with Bayesian priors is nowhere more explicit than in Laplace smoothing.",
      relatedNodes: ["math-bayes", "ml-logistic-regression", "ml-model-evaluation"],
      relatedCourses: ["logistic-regression", "knn"],
    },
  ],
};
