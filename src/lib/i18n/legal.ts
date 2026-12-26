import type { Locale } from "./config";

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDoc {
  eyebrow: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  contact: string;
}

export const LEGAL: Record<Locale, { privacy: LegalDoc; terms: LegalDoc }> = {
  zh: {
    privacy: {
      eyebrow: "Privacy Policy",
      title: "隐私政策",
      updated: "最近更新：2026 年 12 月",
      intro:
        "图解ML · Visual ML（以下简称“本站”）是一个面向机器学习学习者的交互式学习平台。我们把“尽量不收集、能不收集就不收集”作为默认原则。本页说明你在使用本站时会涉及哪些数据，以及它们如何被处理。",
      sections: [
        {
          heading: "我们不设置账号，也不收集身份信息",
          paragraphs: [
            "本站无需注册、登录或填写任何个人资料。我们不收集你的姓名、邮箱、手机号、单位等身份信息。学习进度和对话历史默认只保存在你自己的浏览器里。",
          ],
        },
        {
          heading: "保存在你浏览器本地（localStorage）的数据",
          bullets: [
            "学习进度与学习活动记录（完成了哪些小节、测验正确率、学习天数，用于 /progress 页面）。",
            "AI Tutor 的对话历史（仅在你主动使用 AI Tutor 时生成）。",
            "语言偏好（中文 / 英文）。",
            "你在「接入你自己的模型」页面填写的 Base URL、模型名与 API Key（仅在你点击保存后写入本机浏览器，可随时在该页清除）。",
            "以上数据不会自动上传到本站服务器；你可以在 /progress 页面导出为 JSON 备份、导入备份，或一键清空。导出文件由你自行保管。",
          ],
        },
        {
          heading: "AI Tutor 提问的处理方式",
          bullets: [
            "当你发送问题时，服务器会把你的问题、所选讲解模式、最近几轮对话以及当前课程/章节的上下文，转发给为本站提供模型能力的第三方大语言模型服务商，由其生成回答并流式返回给你。",
            "若你在「接入你自己的模型」中启用了自己的模型服务，你的问题与上下文会经本站服务器临时转发到你填写的模型服务地址以生成回答；你填写的地址与 API Key 仅用于该次请求，不写入磁盘、不记录日志，也不影响其他用户。",
            "因此请勿在提问中输入涉密信息、未发表的研究数据、个人敏感信息或患者隐私信息。",
            "为防止滥用，服务器会对请求做频率限制：使用你的 IP 地址的不可逆哈希做短期计数（分钟级与天级窗口），不保存原始 IP，计数到期自动失效。",
            "对话回答由模型自动生成，可能不准确；本站不会把你的提问用于训练模型或广告投放。",
          ],
        },
        {
          heading: "服务器日志与第三方服务",
          paragraphs: [
            "本站部署在云托管平台上，平台可能按惯例记录访问日志（如 IP、时间、请求路径、浏览器类型），用于安全防护与故障排查。本站不接入广告、社交追踪或跨站行为分析SDK。字体与前端资源随站点一同提供，不额外向第三方发起请求。",
          ],
        },
        {
          heading: "数据共享与出售",
          paragraphs: [
            "除上述为生成 AI 回答而向模型服务商转发提问内容、以及为安全与可用性所必需的托管日志外，本站不会向任何第三方出售、出租或共享你的数据。",
          ],
        },
        {
          heading: "数据安全",
          paragraphs: [
            "全站使用 HTTPS 传输；站点自带的模型 API 密钥仅保存在服务器端环境变量中，不会下发到浏览器；你自行填写的模型地址与 API Key 只保存在你自己的浏览器本地。但请理解，任何互联网传输都无法保证绝对安全，请勿输入你不希望被第三方模型服务商处理的任何内容。",
          ],
        },
        {
          heading: "未成年人",
          paragraphs: [
            "本站主要面向高校学生、科研人员与工程实践者。未满 14 周岁的未成年人请在监护人陪同下使用，并避免使用 AI Tutor 输入任何个人信息。",
          ],
        },
        {
          heading: "政策更新与联系方式",
          paragraphs: [
            "如本政策有实质变更，我们会更新本页顶部的日期。如对本政策有疑问，可通过首页或课程页展示的联系渠道与站长联系。",
          ],
        },
      ],
      contact: "如你对本政策有疑问，或希望确认某项定制服务的数据处理安排，请通过站点展示的联系邮箱与站长联系。",
    },
    terms: {
      eyebrow: "Terms of Use",
      title: "用户协议",
      updated: "最近更新：2026 年 12 月",
      intro:
        "欢迎使用图解ML · Visual ML。访问或使用本站即表示你已阅读并同意本协议。如你不同意其中任何内容，请停止使用本站。",
      sections: [
        {
          heading: "服务内容",
          paragraphs: [
            "本站提供交互式机器学习课程、可视化实验、知识图谱与 AI Tutor 伴学功能，目前免费开放，用于学习与教学演示。我们可能不时增加、调整或停止部分功能。",
          ],
        },
        {
          heading: "AI 生成内容与学术诚信",
          bullets: [
            "AI Tutor 的回答由大语言模型自动生成，可能存在事实错误、推导遗漏或过时表述，仅供学习参考与启发思路。",
            "你应自行核验 AI 回答的准确性，不得将其直接作为论文结论、实验依据或创新点主张。",
            "将本站用于课程作业、科研或发表时，请遵守你所在学校、期刊与机构的学术规范，独立完成应独立完成的工作。",
          ],
        },
        {
          heading: "使用规范",
          bullets: [
            "不得输入或传播违反法律法规的内容，不得利用 AI Tutor 生成违法违规、侵权或误导性内容。",
            "严禁向 AI Tutor 输入涉密信息、未发表的科研数据、商业秘密、患者隐私或其他依法不得向第三方披露的信息。",
            "不得对本站进行攻击、扫描、批量抓取、绕过限流，或干扰其他用户正常使用。",
            "自行接入的模型服务须合法合规，其可用性与内容由你自行负责；不得借本站的转发能力访问内网、他人系统或绕过访问限制。",
            "不得移除、遮挡或篡改页面中的 AI 生成内容标识与免责声明。",
          ],
        },
        {
          heading: "知识产权",
          paragraphs: [
            "本站的课程结构、文本、交互实验与视觉设计受著作权法保护，仅授权你用于个人学习与教学参考；未经许可不得批量复制、镜像站点或商业再分发。",
            "本仓库代码的开源许可条款见项目根目录 LICENSE 文件。你委托我们定制开发的交互式可视化 demo，其范围、交付物与知识产权归属以双方另行签署的协议为准。",
          ],
        },
        {
          heading: "定制与演示服务",
          paragraphs: [
            "本站同时作为定制交互式可视化 demo 服务的展示台。任何定制合作均以双方另行确认的需求说明、验收标准、交付周期与付款安排为准，本协议不构成对特定交付成果的承诺。",
          ],
        },
        {
          heading: "免责与可用性",
          paragraphs: [
            "本站按“现状”提供，不保证服务不中断、无错误或完全满足你的特定需求。因网络故障、第三方模型服务波动、系统维护或不可抗力导致的中断或数据丢失，本站不承担间接或附带损失。请定期使用 /progress 页面的导出功能备份你的学习记录。",
          ],
        },
        {
          heading: "协议变更与终止",
          paragraphs: [
            "我们可能更新本协议并在本页公布，更新后继续使用即视为接受。如你违反本协议，我们有权限制或终止你访问本站部分功能（包括 AI Tutor）。",
          ],
        },
      ],
      contact: "如你对本协议有任何疑问，请通过站点展示的联系邮箱与站长联系。",
    },
  },
  en: {
    privacy: {
      eyebrow: "Privacy Policy",
      title: "Privacy Policy",
      updated: "Last updated: December 2026",
      intro:
        "图解ML · Visual ML (the “Site”) is an interactive learning platform for machine-learning learners. We default to collecting as little as possible. This page explains what data is involved when you use the Site and how it is handled.",
      sections: [
        {
          heading: "No accounts, no identity data",
          paragraphs: [
            "The Site requires no sign-up, login or profile. We do not collect your name, email, phone number or affiliation. Learning progress and conversation history stay in your own browser by default.",
          ],
        },
        {
          heading: "Data stored locally in your browser (localStorage)",
          bullets: [
            "Learning progress and activity (completed sections, quiz accuracy, active days — used by the /progress page).",
            "AI Tutor conversation history (only created when you use the tutor).",
            "Language preference (Chinese / English).",
            "The Base URL, model name and API key you enter on the \"Connect your own model\" page (written to this browser only when you click save, and removable there at any time).",
            "None of this is uploaded automatically to our servers. You can export a JSON backup, import one, or erase everything from the /progress page; the exported file is yours to keep.",
          ],
        },
        {
          heading: "How AI Tutor questions are processed",
          bullets: [
            "When you send a question, the server forwards your question, the chosen explanation mode, the last few turns, and the current course/section context to the third-party large-language-model provider that powers the tutor; the answer streams back to you.",
            "If you enable your own model under \"Connect your own model\", your question and context are relayed temporarily through our server to the model endpoint you entered to generate the answer; your address and API key are used for that request only — never written to disk, never logged, and never affecting other visitors.",
            "Never enter classified information, unpublished research data, sensitive personal data or patient health information into the tutor.",
            "To prevent abuse, requests are rate-limited using a one-way hash of your IP address for short time windows (minute and day). The raw IP is not stored and counters expire automatically.",
            "Answers are generated automatically and may be inaccurate. We do not use your questions to train models or for advertising.",
          ],
        },
        {
          heading: "Server logs and third parties",
          paragraphs: [
            "The Site is hosted on a cloud platform that may keep standard access logs (IP, time, path, browser type) for security and troubleshooting. We do not embed advertising, social trackers or cross-site analytics SDKs. Fonts and front-end assets are served with the Site itself, with no extra third-party requests.",
          ],
        },
        {
          heading: "Sharing and selling",
          paragraphs: [
            "Apart from forwarding question content to the model provider to generate an answer and the hosting logs needed for security and availability, we do not sell, rent or share your data with any third party.",
          ],
        },
        {
          heading: "Security",
          paragraphs: [
            "The Site is served over HTTPS. The Site's own model API key lives only in server-side environment variables and is never sent to the browser; any model address and API key you enter yourself stay only in your own browser. No internet transmission is absolutely secure, so please do not enter anything you would not want a third-party model provider to process.",
          ],
        },
        {
          heading: "Minors",
          paragraphs: [
            "The Site is intended for university students, researchers and practitioners. Minors under 14 should use it with a guardian and avoid entering any personal information into the AI Tutor.",
          ],
        },
        {
          heading: "Changes and contact",
          paragraphs: [
            "If this policy changes materially we will update the date at the top of this page. Questions about this policy can be sent to the maintainer through the contact channel shown on the Site.",
          ],
        },
      ],
      contact:
        "If you have questions about this policy or want to confirm the data-handling arrangements for a custom engagement, please contact the maintainer via the email shown on the Site.",
    },
    terms: {
      eyebrow: "Terms of Use",
      title: "Terms of Use",
      updated: "Last updated: December 2026",
      intro:
        "Welcome to 图解ML · Visual ML. By accessing or using the Site you confirm that you have read and agree to these Terms. If you disagree with any part, please stop using the Site.",
      sections: [
        {
          heading: "The service",
          paragraphs: [
            "The Site provides interactive machine-learning courses, visual experiments, a knowledge map and an AI Tutor. It is currently free to use for learning and teaching demonstrations. Features may be added, changed or discontinued over time.",
          ],
        },
        {
          heading: "AI-generated content and academic integrity",
          bullets: [
            "AI Tutor answers are generated automatically by a large language model and may contain factual errors, missing steps or outdated statements. They are for learning reference and inspiration only.",
            "Verify answers independently. Do not present them as paper conclusions, experimental evidence or novelty claims.",
            "When using the Site for coursework, research or publication, follow the academic rules of your institution and venue and complete independently any work that must be your own.",
          ],
        },
        {
          heading: "Acceptable use",
          bullets: [
            "Do not enter or spread unlawful content, or use the AI Tutor to produce unlawful, infringing or misleading material.",
            "Never submit classified information, unpublished research data, trade secrets, patient privacy or any information you are not allowed to disclose to a third party.",
            "Do not attack, scan, bulk-scrape or bypass rate limits on the Site, or interfere with other users.",
            "Any model endpoint you connect must be lawful and compliant; you are responsible for its availability and content. Do not use the Site's relay to reach internal networks or other systems, or to circumvent access restrictions.",
            "Do not remove, obscure or alter the AI-generation labels and disclaimers shown on the Site.",
          ],
        },
        {
          heading: "Intellectual property",
          paragraphs: [
            "The course structure, text, interactive experiments and visual design are protected by copyright and licensed to you for personal study and teaching reference only; bulk copying, mirroring or commercial redistribution requires permission.",
            "The open-source license for this repository's code is in the LICENSE file at the project root. For custom interactive-visualization demos commissioned from us, scope, deliverables and IP ownership are governed by the separately signed agreement.",
          ],
        },
        {
          heading: "Custom and demo services",
          paragraphs: [
            "The Site also serves as a showcase for custom interactive-visualization demo services. Any engagement is governed by a separately confirmed scope, acceptance criteria, timeline and payment terms; these Terms do not promise any specific deliverable.",
          ],
        },
        {
          heading: "Disclaimer and availability",
          paragraphs: [
            "The Site is provided “as is”, without warranty that it will be uninterrupted, error-free or fit for a particular purpose. We are not liable for indirect or incidental losses caused by outages, third-party model fluctuations, maintenance or force majeure. Back up your learning records regularly with the export button on the /progress page.",
          ],
        },
        {
          heading: "Changes and termination",
          paragraphs: [
            "We may update these Terms and post them on this page; continued use after an update means acceptance. If you breach these Terms we may restrict or suspend access to parts of the Site, including the AI Tutor.",
          ],
        },
      ],
      contact:
        "If you have any questions about these Terms, please contact the maintainer via the email shown on the Site.",
    },
  },
};
