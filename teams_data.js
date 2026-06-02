// 2026年世界杯热门球队及经典实力默认数据
const TEAMS_DATA = [
  {
    id: "arg",
    name: "阿根廷",
    code: "ARG",
    oddsScore: 8.8,      // 赔率青睐度 (高代表赔率低/被看好)
    cardsRisk: 3.5,      // 红黄牌风险 (低代表纪律好，高代表容易吃牌)
    opinionScore: 9.0,   // 舆论支持度 (场外舆论热度、大众心理)
    motivationScore: 8.5, // 比赛战意 (夺冠决心、小组出线战意)
    keyPlayerScore: 9.2, // 主力球员能力 (球星实力、近期状态)
    sparkScore: 9.0,     // 进攻爆点 (边路突破、核心终结能力)
    setPieceScore: 8.8,   // 定位球能力 (点球、任意球、角球头球)
    formation: "4-3-3",  // 常用阵型
    flagColor: "#75AADB", // 代表色
    primaryColor: "rgba(117, 170, 219, 0.8)",
    description: "传控打法，梅西领衔，主力阵容默契，战意高昂，定位球脚法出众，攻防转换极快。"
  },
  {
    id: "fra",
    name: "法国",
    code: "FRA",
    oddsScore: 9.0,
    cardsRisk: 4.0,
    opinionScore: 8.5,
    motivationScore: 8.8,
    keyPlayerScore: 9.5,
    sparkScore: 9.5,     // 姆巴佩等绝对爆点
    setPieceScore: 8.0,
    formation: "4-2-3-1",
    flagColor: "#002395",
    primaryColor: "rgba(0, 35, 149, 0.8)",
    description: "反击犀利，拥有姆巴佩等顶级进攻爆点，身体素质强悍，关键球员个人能力极强。"
  },
  {
    id: "bra",
    name: "巴西",
    code: "BRA",
    oddsScore: 8.5,
    cardsRisk: 5.0,
    opinionScore: 8.0,
    motivationScore: 8.0,
    keyPlayerScore: 9.0,
    sparkScore: 9.2,
    setPieceScore: 7.8,
    formation: "4-2-3-1",
    flagColor: "#FEC910",
    primaryColor: "rgba(254, 201, 16, 0.8)",
    description: "桑巴军团，前场富有创造力，单兵作战及进攻爆点能力强劲，但红黄牌控制较为波动。"
  },
  {
    id: "eng",
    name: "英格兰",
    code: "ENG",
    oddsScore: 8.6,
    cardsRisk: 3.0,
    opinionScore: 8.2,
    motivationScore: 8.2,
    keyPlayerScore: 9.1,
    sparkScore: 8.5,
    setPieceScore: 9.0,   // 定位球极强
    formation: "4-2-3-1",
    flagColor: "#CF142B",
    primaryColor: "rgba(207, 20, 43, 0.8)",
    description: "三狮军团，阵容身价极高，定位球战术世界一流，整体防守纪律好，纪律性强。"
  },
  {
    id: "esp",
    name: "西班牙",
    code: "ESP",
    oddsScore: 8.4,
    cardsRisk: 3.8,
    opinionScore: 8.0,
    motivationScore: 8.5,
    keyPlayerScore: 8.8,
    sparkScore: 8.6,
    setPieceScore: 7.5,
    formation: "4-3-3",
    flagColor: "#C60B1E",
    primaryColor: "rgba(198, 11, 30, 0.8)",
    description: "极致传控控球，中场梳理能力极强。通过阵型和压迫撕扯防线，定位球非主要得分手段。"
  },
  {
    id: "por",
    name: "葡萄牙",
    code: "POR",
    oddsScore: 8.2,
    cardsRisk: 4.5,
    opinionScore: 8.3,
    motivationScore: 8.7,
    keyPlayerScore: 8.9,
    sparkScore: 8.8,
    setPieceScore: 8.5,
    formation: "4-3-3",
    flagColor: "#046A38",
    primaryColor: "rgba(4, 106, 56, 0.8)",
    description: "新老交替顺利，阵容深度极高，中前场创造力出众，定位球与领袖球员具备决定性能力。"
  },
  {
    id: "ger",
    name: "德国",
    code: "GER",
    oddsScore: 8.0,
    cardsRisk: 4.2,
    opinionScore: 7.8,
    motivationScore: 8.8,
    keyPlayerScore: 8.7,
    sparkScore: 8.2,
    setPieceScore: 8.2,
    formation: "4-2-3-1",
    flagColor: "#000000",
    primaryColor: "rgba(30, 30, 30, 0.8)",
    description: "日耳曼战车，意志坚韧，比赛战意高，强调高位逼抢与团队协作，高空球与定位球能力不俗。"
  },
  {
    id: "jpn",
    name: "日本",
    code: "JPN",
    oddsScore: 7.2,
    cardsRisk: 2.5,   // 极其自律，纪律分极佳
    opinionScore: 7.5,
    motivationScore: 9.0,   // 杯赛战意和斗志一流
    keyPlayerScore: 8.0,
    sparkScore: 8.0,
    setPieceScore: 7.8,
    formation: "4-2-3-1",
    flagColor: "#003399",
    primaryColor: "rgba(0, 51, 153, 0.8)",
    description: "蓝武士，战术纪律极佳，红黄牌风险极低，擅长通过高频跑动和局部配合创造爆点。"
  },
  {
    id: "cro",
    name: "克罗地亚",
    code: "CRO",
    oddsScore: 7.0,
    cardsRisk: 3.5,
    opinionScore: 7.6,
    motivationScore: 9.2,   // 铁血战意，加时赛之王
    keyPlayerScore: 8.2,
    sparkScore: 7.0,
    setPieceScore: 8.0,
    formation: "4-3-3",
    flagColor: "#C8102E",
    primaryColor: "rgba(200, 16, 46, 0.8)",
    description: "格子军团，战意极其坚韧，中场核心掌控力强，极富杯赛韧性，擅长阵地战和防守消耗。"
  },
  {
    id: "mar",
    name: "摩洛哥",
    code: "MAR",
    oddsScore: 6.8,
    cardsRisk: 4.8,
    opinionScore: 7.8,
    motivationScore: 9.0,
    keyPlayerScore: 7.8,
    sparkScore: 7.8,
    setPieceScore: 8.0,
    formation: "4-1-4-1",
    flagColor: "#C1272D",
    primaryColor: "rgba(193, 39, 45, 0.8)",
    description: "亚特拉斯雄狮，防守防守极其坚固，战术纪律强，擅长以守代攻，定位球得分率高。"
  },
  {
    id: "ita",
    name: "意大利",
    code: "ITA",
    oddsScore: 7.8,
    cardsRisk: 4.5,
    opinionScore: 7.5,
    motivationScore: 8.5,
    keyPlayerScore: 8.3,
    sparkScore: 7.5,
    setPieceScore: 8.0,
    formation: "3-5-2",
    flagColor: "#0066BC",
    primaryColor: "rgba(0, 102, 188, 0.8)",
    description: "蓝衣军团，防守底蕴深厚，擅长 3-5-2 密集防守防反，大赛战术针对性极强。"
  },
  {
    id: "ned",
    name: "荷兰",
    code: "NED",
    oddsScore: 7.9,
    cardsRisk: 4.0,
    opinionScore: 7.7,
    motivationScore: 8.2,
    keyPlayerScore: 8.4,
    sparkScore: 8.0,
    setPieceScore: 8.3,
    formation: "3-4-1-2",
    flagColor: "#FF4F00",
    primaryColor: "rgba(255, 79, 0, 0.8)",
    description: "橙衣军团，打法开放，后防线出球能力和任意球极具威胁，偏向全攻全守理念。"
  }
];

// 经典预设比赛
const CLASSIC_MATCHES = [
  {
    name: "阿根廷 vs 法国 (强强对话)",
    homeId: "arg",
    awayId: "fra",
    motivationScoreHome: 9.5, // 主队战意微调
    motivationScoreAway: 9.5  // 客队战意微调
  },
  {
    name: "巴西 vs 克罗地亚 (矛与盾之争)",
    homeId: "bra",
    awayId: "cro",
    motivationScoreHome: 8.5,
    motivationScoreAway: 9.5
  },
  {
    name: "西班牙 vs 日本 (传控对决)",
    homeId: "esp",
    awayId: "jpn",
    motivationScoreHome: 8.5,
    motivationScoreAway: 9.0
  },
  {
    name: "英格兰 vs 德国 (传统宿敌)",
    homeId: "eng",
    awayId: "ger",
    motivationScoreHome: 9.0,
    motivationScoreAway: 9.0
  }
];
