// Papers and reports, newest first. `url: null` keeps an entry's link hidden, and a
// report without a link is shown as coming soon.
export const papers = [
  {
    kind: "paper",
    id: "egou",
    title: "All-in-One Unified Egocentric World Simulator",
    venue: { en: "Accepted at ICLR 2027", zh: "已被 ICLR 2027 接收" },
    authors: [
      "Xu Cao",
      "Wenqi Jia",
      "Yifan Shen",
      "Houze Yang",
      "Fuyu Qiu",
      "Jiateng Liu",
      "Yi Zhong",
      "James Matthew Rehg",
    ],
    affiliation: "University of Illinois Urbana-Champaign",
    summary: {
      en: "First-person video shows what the hands are doing. Third-person video shows the body and the room around it. EgoU places both on one canvas, so a single model can generate either view from the other, continue a clip, or fill in the time between two moments.",
      zh: "第一人称视频记录双手在做什么，第三人称视频记录全身动作和周围环境。EgoU 把两种视角放进同一张画布，用同一个模型完成视角互换、视频续写和中间帧补全。",
    },
    links: [
      { label: "paperLink", url: null },
      { label: "weightsLink", url: "https://huggingface.co/EgoVideo/EgoU-5B" },
    ],
  },
  {
    kind: "report",
    id: "egou-report",
    title: "EgoU Technical Report",
    summary: {
      en: "A longer account of the EgoU model, the EgoExoVideo-600K corpus and EgoU-Benchmark.",
      zh: "更完整地介绍 EgoU 模型、EgoExoVideo-600K 数据集与 EgoU-Benchmark。",
    },
    url: null,
  },
];
