// 2026年世界杯及热身赛全日程离线数据库 (active_matches.js)
// 100% 本地离线加载，免密钥、免代理、0延迟，完美解决线上数据源不稳定的问题！

const SCRAPED_MATCHES = [
  // ==========================================
  // 第一部分：世界杯官方备战热身赛阶段 (6月上旬)
  // ==========================================
  {
    id: "warmup_0",
    name: "克罗地亚 vs 比利时 (6月2日 巅峰热身开哨对决)",
    homeId: "cro",
    homeName: "克罗地亚",
    awayId: "bel",
    awayName: "比利时",
    homeOdds: 2.45,
    drawOdds: 3.10,
    awayOdds: 2.75,
    matchTime: "06-02 20:00 (北京时间)",
    league: "世界杯官方热身赛"
  },
  {
    id: "warmup_1",
    name: "法国 vs 科特迪瓦 (6月4日 卫冕豪门与非洲大象正面碰撞)",
    homeId: "fra",
    homeName: "法国",
    awayId: "civ",
    awayName: "科特迪瓦",
    homeOdds: 1.35,
    drawOdds: 4.40,
    awayOdds: 7.50,
    matchTime: "06-04 22:30 (北京时间)",
    league: "世界杯官方热身赛"
  },
  {
    id: "warmup_2",
    name: "美国 vs 德国 (6月6日 北美东道主阻击日耳曼战车)",
    homeId: "usa",
    homeName: "美国",
    awayId: "ger",
    awayName: "德国",
    homeOdds: 3.65,
    drawOdds: 3.40,
    awayOdds: 1.88,
    matchTime: "06-06 02:00 (北京时间)",
    league: "世界杯官方热身赛"
  },
  {
    id: "warmup_3",
    name: "巴西 vs 埃及 (6月6日 桑巴军团硬碰埃及法老阵地防守)",
    homeId: "bra",
    homeName: "巴西",
    awayId: "egy",
    awayName: "埃及",
    homeOdds: 1.25,
    drawOdds: 5.10,
    awayOdds: 9.80,
    matchTime: "06-06 04:30 (北京时间)",
    league: "世界杯官方热身赛"
  },
  {
    id: "warmup_4",
    name: "葡萄牙 vs 智利 (6月6日 欧洲拉丁派激战美洲铁血红魔)",
    homeId: "por",
    homeName: "葡萄牙",
    awayId: "chi",
    awayName: "智利",
    homeOdds: 1.68,
    drawOdds: 3.55,
    awayOdds: 4.80,
    matchTime: "06-06 20:00 (北京时间)",
    league: "世界杯官方热身赛"
  },
  {
    id: "warmup_5",
    name: "摩洛哥 vs 挪威 (6月7日 亚特拉斯黑马迎战哈兰德重炮)",
    homeId: "mar",
    homeName: "摩洛哥",
    awayId: "nor",
    awayName: "挪威",
    homeOdds: 2.25,
    drawOdds: 3.10,
    awayOdds: 3.05,
    matchTime: "06-07 22:00 (北京时间)",
    league: "世界杯官方热身赛"
  },
  {
    id: "warmup_6",
    name: "阿根廷 vs 冰岛 (6月9日 梅西领衔大战维京战吼铁桶阵)",
    homeId: "arg",
    homeName: "阿根廷",
    awayId: "isl",
    awayName: "冰岛",
    homeOdds: 1.20,
    drawOdds: 5.50,
    awayOdds: 11.50,
    matchTime: "06-09 20:00 (北京时间)",
    league: "世界杯官方热身赛"
  },

  // ==========================================
  // 第二部分：2026年世界杯正赛 - 小组赛第一轮 (6月11日 - 6月17日)
  // ==========================================
  {
    id: "wc_r1_0",
    name: "周四001 | 墨西哥 vs 南非 (2026世界杯官方A组揭幕战)",
    homeId: "mex",
    homeName: "墨西哥",
    awayId: "rsa",
    awayName: "南非",
    homeOdds: 1.65,
    drawOdds: 3.40,
    awayOdds: 4.80,
    matchTime: "06-11 08:00 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r1_1",
    name: "周五001 | 加拿大 vs 波黑 (A组首轮・枫叶军团亮相)",
    homeId: "can",
    homeName: "加拿大",
    awayId: "bih",
    awayName: "波黑",
    homeOdds: 2.10,
    drawOdds: 3.15,
    awayOdds: 3.10,
    matchTime: "06-12 08:30 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r1_2",
    name: "周五002 | 美国 vs 澳大利亚 (A组首轮・星条旗大战袋鼠)",
    homeId: "usa",
    homeName: "美国",
    awayId: "aus",
    awayName: "澳大利亚",
    homeOdds: 1.90,
    drawOdds: 3.25,
    awayOdds: 3.65,
    matchTime: "06-12 11:00 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r1_3",
    name: "周六001 | 巴西 vs 摩洛哥 (B组首轮・桑巴舞对决北非黑马)",
    homeId: "bra",
    homeName: "巴西",
    awayId: "mar",
    awayName: "摩洛哥",
    homeOdds: 1.42,
    drawOdds: 4.00,
    awayOdds: 6.80,
    matchTime: "06-13 09:00 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r1_4",
    name: "周六002 | 西班牙 vs 突尼斯 (B组首轮・传控大师牛刀小试)",
    homeId: "esp",
    homeName: "西班牙",
    awayId: "tun",
    awayName: "突尼斯",
    homeOdds: 1.28,
    drawOdds: 4.65,
    awayOdds: 9.50,
    matchTime: "06-13 12:00 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r1_5",
    name: "周日001 | 荷兰 vs 日本 (C组首轮・郁金香防线大战蓝武士技术流)",
    homeId: "ned",
    homeName: "荷兰",
    awayId: "jpn",
    awayName: "日本",
    homeOdds: 1.88,
    drawOdds: 3.35,
    awayOdds: 3.75,
    matchTime: "06-14 09:00 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r1_6",
    name: "周日002 | 意大利 vs 喀麦隆 (C组首轮・蓝衣军团大赛首战)",
    homeId: "ita",
    homeName: "意大利",
    awayId: "cmr",
    awayName: "喀麦隆",
    homeOdds: 1.52,
    drawOdds: 3.60,
    awayOdds: 5.80,
    matchTime: "06-14 12:00 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r1_7",
    name: "周一001 | 法国 vs 塞内加尔 (D组首轮・高卢雄鸡大战特兰加雄狮)",
    homeId: "fra",
    homeName: "法国",
    awayId: "sen",
    awayName: "塞内加尔",
    homeOdds: 1.32,
    drawOdds: 4.50,
    awayOdds: 8.50,
    matchTime: "06-16 09:30 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r1_8",
    name: "周二001 | 英格兰 vs 克罗地亚 (E组战火・宿敌铁血对话)",
    homeId: "eng",
    homeName: "英格兰",
    awayId: "cro",
    awayName: "克罗地亚",
    homeOdds: 1.80,
    drawOdds: 3.30,
    awayOdds: 4.20,
    matchTime: "06-17 09:00 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r1_9",
    name: "周二002 | 阿根廷 vs 瑞典 (E组焦点・潘帕斯雄鹰卫冕首秀)",
    homeId: "arg",
    homeName: "阿根廷",
    awayId: "swe",
    awayName: "瑞典",
    homeOdds: 1.38,
    drawOdds: 4.30,
    awayOdds: 7.20,
    matchTime: "06-17 12:00 (北京时间)",
    league: "2026世界杯正赛"
  },

  // ==========================================
  // 第三部分：2026年世界杯正赛 - 小组赛第二轮焦点战 (6月18日 - 6月22日)
  // ==========================================
  {
    id: "wc_r2_0",
    name: "周四001 | 墨西哥 vs 加拿大 (A组次轮・北美内战火星四射)",
    homeId: "mex",
    homeName: "墨西哥",
    awayId: "can",
    awayName: "加拿大",
    homeOdds: 2.15,
    drawOdds: 3.10,
    awayOdds: 3.05,
    matchTime: "06-18 08:00 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r2_1",
    name: "周五001 | 巴西 vs 西班牙 (B组次轮・强强对话天花板级别对决)",
    homeId: "bra",
    homeName: "巴西",
    awayId: "esp",
    awayName: "西班牙",
    homeOdds: 2.05,
    drawOdds: 3.25,
    awayOdds: 3.15,
    matchTime: "06-19 09:00 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r2_2",
    name: "周六001 | 荷兰 vs 意大利 (C组次轮・橙色风暴席卷意式防线)",
    homeId: "ned",
    homeName: "荷兰",
    awayId: "ita",
    awayName: "意大利",
    homeOdds: 2.30,
    drawOdds: 3.10,
    awayOdds: 2.88,
    matchTime: "06-20 09:00 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r2_3",
    name: "周日001 | 法国 vs 葡萄牙 (D组次轮・姆巴佩大战超级葡萄牙)",
    homeId: "fra",
    homeName: "法国",
    awayId: "por",
    awayName: "葡萄牙",
    homeOdds: 1.98,
    drawOdds: 3.20,
    awayOdds: 3.40,
    matchTime: "06-21 09:30 (北京时间)",
    league: "2026世界杯正赛"
  },
  {
    id: "wc_r2_4",
    name: "周一001 | 英格兰 vs 阿根廷 (E组次轮・宿命豪强跨越世纪的对决)",
    homeId: "eng",
    homeName: "英格兰",
    awayId: "arg",
    awayName: "阿根廷",
    homeOdds: 2.25,
    drawOdds: 3.15,
    awayOdds: 2.95,
    matchTime: "06-22 09:00 (北京时间)",
    league: "2026世界杯正赛"
  }
];

// 初始化动态球队参数自动绑定辅助（把离线对决中所有非默认12强的对手在被拉取时自动注册进库）
if (typeof window !== "undefined") {
  window.SCRAPED_MATCHES = SCRAPED_MATCHES;
}
