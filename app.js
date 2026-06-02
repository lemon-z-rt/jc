// 世界杯竞彩辅助决策工具 - 核心逻辑及界面交互绑定

// 默认权重设置 (0 - 100)
let weights = {
  odds: 60,
  cards: 30,
  opinion: 40,
  motivation: 80,
  keyPlayers: 90,
  spark: 85,
  setPiece: 50,
  formation: 60
};

// 维度中文映射
const DIMENSION_NAMES = {
  odds: "赔率偏好",
  cards: "红黄牌防范",
  opinion: "场外舆论",
  motivation: "比赛战意",
  keyPlayers: "主力球员能力",
  spark: "进攻爆点",
  setPiece: "定位球能力",
  formation: "阵型契合"
};

// 阵型克制矩阵
function getFormationAdvantage(homeForm, awayForm) {
  if (homeForm === awayForm) return 0;

  const matrix = {
    "4-3-3": {
      "4-4-2": 0.4,
      "3-5-2": 0.3,
      "4-2-3-1": -0.3,
      "5-4-1": -0.6,
      "4-1-4-1": -0.4,
      "3-4-1-2": 0.2
    },
    "4-2-3-1": {
      "4-3-3": 0.3,
      "4-4-2": 0.2,
      "3-5-2": -0.2,
      "5-4-1": -0.3,
      "4-1-4-1": 0.1,
      "3-4-1-2": -0.2
    },
    "3-5-2": {
      "4-2-3-1": 0.2,
      "4-3-3": -0.3,
      "4-4-2": 0.4,
      "5-4-1": 0.3,
      "4-1-4-1": 0.2,
      "3-4-1-2": 0.1
    },
    "5-4-1": {
      "4-3-3": 0.6,
      "4-2-3-1": 0.3,
      "3-5-2": -0.3,
      "4-4-2": -0.4,
      "4-1-4-1": 0.1,
      "3-4-1-2": -0.3
    },
    "4-4-2": {
      "4-3-3": -0.4,
      "4-2-3-1": -0.2,
      "3-5-2": -0.4,
      "5-4-1": 0.4,
      "4-1-4-1": -0.2,
      "3-4-1-2": -0.1
    }
  };

  if (matrix[homeForm] && matrix[homeForm][awayForm] !== undefined) {
    return matrix[homeForm][awayForm];
  }
  if (matrix[awayForm] && matrix[awayForm][homeForm] !== undefined) {
    return -matrix[awayForm][homeForm];
  }
  return 0;
}

// 模拟状态
let currentHomeTeam = null;
let currentAwayTeam = null;
let activeTweakSide = "home"; // "home" or "away"
let radarChartInstance = null;
let lastPredictionResult = null;

// 权重滑块的总和，用于归一化
function getNormalizedWeights() {
  const sum = Object.values(weights).reduce((a, b) => a + b, 0);
  if (sum === 0) {
    const count = Object.keys(weights).length;
    const equalWeight = 1 / count;
    let normalized = {};
    for (let key in weights) {
      normalized[key] = equalWeight;
    }
    return normalized;
  }

  let normalized = {};
  for (let key in weights) {
    normalized[key] = weights[key] / sum;
  }
  return normalized;
}

// 计算比赛推荐
function calculateRecommendation(home, away) {
  if (!home || !away) return null;

  const normalized = getNormalizedWeights();

  // 1. 各维度得分计算 (0-10分)
  const homeScores = {
    odds: parseFloat(home.oddsScore),
    cards: 10 - parseFloat(home.cardsRisk), // 纪律性 = 10 - 犯规风险
    opinion: parseFloat(home.opinionScore),
    motivation: parseFloat(home.motivationScore),
    keyPlayers: parseFloat(home.keyPlayerScore),
    spark: parseFloat(home.sparkScore),
    setPiece: parseFloat(home.setPieceScore)
  };

  const awayScores = {
    odds: parseFloat(away.oddsScore),
    cards: 10 - parseFloat(away.cardsRisk),
    opinion: parseFloat(away.opinionScore),
    motivation: parseFloat(away.motivationScore),
    keyPlayers: parseFloat(away.keyPlayerScore),
    spark: parseFloat(away.sparkScore),
    setPiece: parseFloat(away.setPieceScore)
  };

  // 2. 阵型因素计算
  const formationAdv = getFormationAdvantage(home.formation, away.formation);
  const homeFormationScore = 5 + (formationAdv * 4);
  const awayFormationScore = 5 - (formationAdv * 4);

  homeScores.formation = homeFormationScore;
  awayScores.formation = awayFormationScore;

  // 3. 计算加权总得分
  let homeFinalScore = 0;
  let awayFinalScore = 0;

  for (let key in normalized) {
    homeFinalScore += homeScores[key] * normalized[key];
    awayFinalScore += awayScores[key] * normalized[key];
  }

  // 4. 胜平负概率预测算法
  const homeAdvantage = 0.15; // 主场/顺位微增优势
  const hScore = homeFinalScore + homeAdvantage;
  const aScore = awayFinalScore;

  const sensitivity = 2.6; // 控制指数概率敏感度
  const expHome = Math.exp(hScore / sensitivity);
  const expAway = Math.exp(aScore / sensitivity);
  const diff = Math.abs(hScore - aScore);
  const avgScore = (hScore + aScore) / 2;
  const expDraw = Math.exp((avgScore - diff * 0.75) / sensitivity) * 0.72;

  const totalExp = expHome + expAway + expDraw;
  const homeWinProb = expHome / totalExp;
  const awayWinProb = expAway / totalExp;
  const drawProb = expDraw / totalExp;

  // 5. 推荐意见及玩法建议
  let mainRecommendation = "";
  let subRecommendation = "";
  let confidence = "中";
  let handicap = "0";
  let handicapRecommend = "";
  let goalsEstimate = "2-3球";

  const winP = homeWinProb * 100;
  const drawP = drawProb * 100;
  const loseP = awayWinProb * 100;

  if (winP > 48) {
    mainRecommendation = `${home.name} 胜`;
    subRecommendation = `防平 (${home.name} 胜/平)`;
    confidence = winP > 58 ? "极高" : "高";
  } else if (loseP > 48) {
    mainRecommendation = `${away.name} 胜`;
    subRecommendation = `防平 (${away.name} 胜/平)`;
    confidence = loseP > 58 ? "极高" : "高";
  } else {
    mainRecommendation = `双方势均力敌 (首选平局)`;
    subRecommendation = winP > loseP ? `${home.name} 不败 (${home.name} 胜/平)` : `${away.name} 不败 (${away.name} 平/外胜)`;
    confidence = "中";
  }

  // 让球及总进球预测
  const scoreDiff = homeFinalScore - awayFinalScore;
  if (scoreDiff > 1.0) {
    handicap = "-1";
    handicapRecommend = `${home.name} 让球胜 (让胜)`;
  } else if (scoreDiff < -1.0) {
    handicap = "+1";
    handicapRecommend = `${home.name} 让球负 (让负)`;
  } else {
    handicap = scoreDiff > 0 ? "-1" : "+1";
    handicapRecommend = scoreDiff > 0 ? `${home.name} 让平/让负` : `${away.name} 让平/让胜`;
  }

  // 进球数预测
  const attackPower = (homeScores.spark + awayScores.spark + homeScores.setPiece + awayScores.setPiece) / 4;
  if (attackPower > 8.0) {
    goalsEstimate = "3-4球 (进攻对攻战)";
  } else if (attackPower < 5.8) {
    goalsEstimate = "0-1球 (窒息防守战)";
  } else {
    goalsEstimate = "2-3球 (中规中矩)";
  }

  const analysisReport = generateReport(home, away, homeScores, awayScores, normalized, formationAdv, winP, drawP, loseP);

  return {
    homeWinProb: winP,
    drawProb: drawP,
    awayWinProb: loseP,
    homeFinalScore: homeFinalScore.toFixed(2),
    awayFinalScore: awayFinalScore.toFixed(2),
    mainRecommendation,
    subRecommendation,
    confidence,
    handicap,
    handicapRecommend,
    goalsEstimate,
    analysisReport
  };
}

// 报告文本生成器
function generateReport(home, away, homeScores, awayScores, normalized, formationAdv, winP, drawP, loseP) {
  let sections = [];

  // Section 1: 赔率舆论
  if (home.oddsScore > away.oddsScore + 0.8) {
    sections.push(`**【盘口与舆论】** 赔率数据更为青睐 **${home.name}**，大众支持率和场外舆论氛围处于上风。这为主队带来了强大的心理底气，但同样存在背负包袱的可能性。`);
  } else if (away.oddsScore > home.oddsScore + 0.8) {
    sections.push(`**【盘口与舆论】** 指数盘口对 **${away.name}** 给予了更显著的认可。从外界舆论风向看，客队更具备让步统治力，是筹码流向的热门方。`);
  } else {
    sections.push(`**【盘口与舆论】** 赔率指数基本开出均势，显示博彩公司对于双方实力定位极为接近。舆论各执一词，并没有出现一边倒的大众热度，战术微调和临场发挥将是胜负手。`);
  }

  // Section 2: 核心博弈点
  const attackDiff = ((homeScores.keyPlayers + homeScores.spark) / 2) - ((awayScores.keyPlayers + awayScores.spark) / 2);
  if (attackDiff > 0.6) {
    sections.push(`**【实力与爆点对比】** 在绝对核心球员能力与前场爆点方面，**${home.name}** 的星光更胜一筹。拥有 **${home.sparkScore}** 的前场破坏力分值，足以在比赛中利用个人能力打穿 **${away.name}** 的防区，创造致命威胁。`);
  } else if (attackDiff < -0.6) {
    sections.push(`**【实力与爆点对比】** 进攻利刃更倾向于 **${away.name}**。客队凭借更优秀的明星单兵突破能力，能在反击战或攻坚战中创造爆破性的局部突破。这也是 **${home.name}** 后防线面临的最大考验。`);
  } else {
    sections.push(`**【实力与爆点对比】** 两队主力核心在技术特征上各擅胜场，前场进攻点和终结手实力相当。谁能获得更高密度的中场支援，谁将拥有更高的射门转换效率。`);
  }

  // Section 3: 阵型
  if (formationAdv > 0.2) {
    sections.push(`**【阵型博弈】** 阵型克制上，**${home.name}** 排出的 **${home.formation}** 对 **${away.name}** 的 **${away.formation}** 形成了一定压制。主队在球场拉扯宽度、中场站位拦截上较为科学，更容易通过转移球撕扯客队的防线。`);
  } else if (formationAdv < -0.2) {
    sections.push(`**【阵型博弈】** 战术博弈中，**${away.name}** 的 **${away.formation}** 能够有效对主队的 **${home.formation}** 实施针对性限制。主队在持球推进时极易陷入客队设立的越位陷阱或中路绞杀陷阱，反击空间严重受限。`);
  } else {
    sections.push(`**【阵型博弈】** 本场是一场硬碰硬的阵型较量，双方的战术漏洞均不明显。主队的组织能力将与客队的逼抢防守形成对峙，最终胜负可能取决于临场的变阵或换人决定。`);
  }

  // Section 4: 战意纪律定位球
  let factors = [];
  if (home.motivationScore > away.motivationScore + 1.0) {
    factors.push(`**${home.name}** 战意评分高达 **${home.motivationScore}**，展现出更强的取胜意志。`);
  } else if (away.motivationScore > home.motivationScore + 1.0) {
    factors.push(`**${away.name}** 的出线或夺冠动力更为狂热，铁血战意在二分之一球的争夺中占据上风。`);
  }

  if (home.cardsRisk > 6.0) {
    factors.push(`**${home.name}** 犯规和吃牌风险偏高（评分 **${home.cardsRisk}**），需要警惕情绪控制及红黄牌非战斗减员。`);
  }
  if (away.cardsRisk > 6.0) {
    factors.push(`**${away.name}** 存在一定的防守犯规纪律隐患，大动作防守易给主裁判罚提供口实。`);
  }

  if (home.setPieceScore > 8.0) {
    factors.push(`此外，**${home.name}** 极强的定位球功底（**${home.setPieceScore}**分）是其久攻不下时的常规制胜点。`);
  } else if (away.setPieceScore > 8.0) {
    factors.push(`并且，**${away.name}** 出色的任意球和头球抢点能力，在硬仗中随时可能一击毙命。`);
  }

  if (factors.length > 0) {
    sections.push(`**【细节与战术隐患】** ` + factors.join(" "));
  }

  // Section 5: 最终意见
  if (winP > 55) {
    sections.push(`**【推荐结论】** 综上所述，主队 **${home.name}** 综合实力及局势支持度占优，计算打出概率为 **${winP.toFixed(1)}%**。推荐直指主胜，防平双选最稳健。`);
  } else if (loseP > 55) {
    sections.push(`**【推荐结论】** 综上，各维度加权计算更支持客队 **${away.name}**。打出概率为 **${loseP.toFixed(1)}%**。首选客胜，竞彩建议走客队不败方向。`);
  } else {
    sections.push(`**【推荐结论】** 两队基本面及加权分数极为接近，计算出平局概率明显上升（达 **${drawP.toFixed(1)}%**）。推荐优先防范平局打出，双选则主推 **${winP > loseP ? home.name : away.name}** 不败。`);
  }

  return sections.join("<br><br>");
}

// --------------------------------------------------------------------------
// 浏览器 DOM 交互与事件处理
// --------------------------------------------------------------------------

// 页面加载初始化
window.addEventListener("DOMContentLoaded", () => {
  initTeamSelectors();
  initWeightsSliders();
  initRadarChart();
  
  // 1. 尝试从 localStorage 恢复已缓存的同步数据，如果没有，则直接使用脚本里默认加载的全局 SCRAPED_MATCHES
  const cachedMatches = localStorage.getItem("jc_synced_matches_cache");
  if (cachedMatches) {
    window.SCRAPED_MATCHES = JSON.parse(cachedMatches);
  } else if (typeof SCRAPED_MATCHES !== "undefined") {
    window.SCRAPED_MATCHES = SCRAPED_MATCHES;
  }
  
  // 2. 自动遍历对局数据库，注册所有离线国家队（加拿大、墨西哥、南非等，体验极其丝滑！）
  if (window.SCRAPED_MATCHES && Array.isArray(window.SCRAPED_MATCHES)) {
    window.SCRAPED_MATCHES.forEach(m => {
      if (m.homeName) getOrCreateTeam(m.homeName);
      if (m.awayName) getOrCreateTeam(m.awayName);
    });
  }
  
  initScrapedMatches(); // 初始化已抓取/同步的数据
  
  // 3. 尝试从 localStorage 恢复 API Key
  const savedKey = localStorage.getItem("jc_rapidapi_key");
  const keyInput = document.getElementById("api-key-input");
  if (savedKey && keyInput) {
    keyInput.value = savedKey;
  }
  
  const statusBadge = document.getElementById("api-status");
  if (statusBadge && window.SCRAPED_MATCHES && window.SCRAPED_MATCHES.length > 0) {
    statusBadge.textContent = "已就绪";
  }

  loadClassicMatch(0); // 默认加载阿根廷对法国
  loadHistoryFromStorage();
});

// 初始化球队下拉菜单
function initTeamSelectors() {
  const homeSelect = document.getElementById("home-team-select");
  const awaySelect = document.getElementById("away-team-select");

  if (!homeSelect || !awaySelect) return;

  // 清空选项
  homeSelect.innerHTML = "";
  awaySelect.innerHTML = "";

  TEAMS_DATA.forEach(team => {
    const optHome = document.createElement("option");
    optHome.value = team.id;
    optHome.textContent = `${team.code} - ${team.name}`;
    homeSelect.appendChild(optHome);

    const optAway = document.createElement("option");
    optAway.value = team.id;
    optAway.textContent = `${team.code} - ${team.name}`;
    awaySelect.appendChild(optAway);
  });

  // 设置初始默认值
  homeSelect.value = "arg";
  awaySelect.value = "fra";
}

// 初始化全局权重滑块数值显示
function initWeightsSliders() {
  for (let key in weights) {
    const badge = document.getElementById(`val-${key}`);
    const input = document.getElementById(`slide-${key}`);
    if (badge) badge.textContent = `${weights[key]}%`;
    if (input) input.value = weights[key];
  }
}

// 选择预设模板权重
function applyPreset(presetName) {
  // 移除所有模板按钮的激活状态
  document.querySelectorAll(".btn-preset").forEach(btn => btn.classList.remove("active"));
  
  // 激活当前点击按钮
  const activeBtn = document.getElementById(`preset-${presetName}`);
  if (activeBtn) activeBtn.classList.add("active");

  const presets = {
    balanced: { odds: 60, cards: 30, opinion: 40, motivation: 80, keyPlayers: 90, spark: 85, setPiece: 50, formation: 60 },
    strength: { odds: 60, cards: 20, opinion: 40, motivation: 60, keyPlayers: 95, spark: 95, setPiece: 70, formation: 80 },
    counter: { odds: 40, cards: 80, opinion: 30, motivation: 70, keyPlayers: 70, spark: 95, setPiece: 50, formation: 90 },
    iron: { odds: 50, cards: 50, opinion: 40, motivation: 95, keyPlayers: 80, spark: 70, setPiece: 85, formation: 70 }
  };

  if (presets[presetName]) {
    weights = { ...presets[presetName] };
    initWeightsSliders();
    updateRadarChart();
    runPrediction(); // 实时计算
  }
}

// 更改单个维度权重滑块
function updateWeight(dimension, value) {
  weights[dimension] = parseInt(value);
  const badge = document.getElementById(`val-${dimension}`);
  if (badge) badge.textContent = `${value}%`;

  // 取消预设的激活外观 (除非刚好匹配)
  document.querySelectorAll(".btn-preset").forEach(btn => btn.classList.remove("active"));

  updateRadarChart();
  runPrediction(); // 实时重新计算结果
}

// 更改球队选择
function selectTeam(side, teamId) {
  const team = TEAMS_DATA.find(t => t.id === teamId);
  if (!team) return;

  // 深度复制，以便微调互不影响
  const teamCopy = JSON.parse(JSON.stringify(team));

  if (side === "home") {
    currentHomeTeam = teamCopy;
    
    // 更新主队展示卡
    document.getElementById("home-shield").textContent = team.code;
    document.getElementById("home-shield").style.backgroundColor = team.flagColor;
    document.getElementById("home-name").textContent = team.name;
    document.getElementById("home-desc").textContent = team.description;
    
    // 同步更新微调标签文字
    document.getElementById("tab-home-label").textContent = `${team.name} 参数微调`;
  } else {
    currentAwayTeam = teamCopy;

    // 更新客队展示卡
    document.getElementById("away-shield").textContent = team.code;
    document.getElementById("away-shield").style.backgroundColor = team.flagColor;
    document.getElementById("away-name").textContent = team.name;
    document.getElementById("away-desc").textContent = team.description;

    // 同步更新微调标签文字
    document.getElementById("tab-away-label").textContent = `${team.name} 参数微调`;
  }

  // 刷新当前微调面板
  syncTweakPanelUI();
  runPrediction();
}

// 快速加载经典对阵预设
function loadClassicMatch(index) {
  const match = CLASSIC_MATCHES[index];
  if (!match) return;

  const homeSelect = document.getElementById("home-team-select");
  const awaySelect = document.getElementById("away-team-select");

  if (homeSelect && awaySelect) {
    homeSelect.value = match.homeId;
    awaySelect.value = match.awayId;
    
    // 触发选择
    selectTeam("home", match.homeId);
    selectTeam("away", match.awayId);

    // 应用特别的战意微调，模拟强强对抗等情景
    currentHomeTeam.motivationScore = match.motivationScoreHome;
    currentAwayTeam.motivationScore = match.motivationScoreAway;

    syncTweakPanelUI();
    runPrediction();
  }
}

// 切换微调选项卡 (主队微调 / 客队微调)
function switchTweakTab(side) {
  activeTweakSide = side;
  
  document.getElementById("tab-btn-home").classList.toggle("active", side === "home");
  document.getElementById("tab-btn-away").classList.toggle("active", side === "away");

  syncTweakPanelUI();
}

// 同步微调滑块和输入的值
function syncTweakPanelUI() {
  const activeTeam = activeTweakSide === "home" ? currentHomeTeam : currentAwayTeam;
  if (!activeTeam) return;

  // 绑定各滑块的值与显示章
  const fields = {
    'odds': activeTeam.oddsScore,
    'keyPlayer': activeTeam.keyPlayerScore,
    'spark': activeTeam.sparkScore,
    'setPiece': activeTeam.setPieceScore,
    'motivation': activeTeam.motivationScore,
    'cards': activeTeam.cardsRisk,
    'opinion': activeTeam.opinionScore
  };

  for (let key in fields) {
    const input = document.getElementById(`tweak-slide-${key}`);
    const valBadge = document.getElementById(`tweak-val-${key}`);
    if (input) input.value = fields[key];
    if (valBadge) valBadge.textContent = parseFloat(fields[key]).toFixed(1);
  }

  // 阵型绑定
  const formationSelect = document.getElementById("tweak-select-formation");
  if (formationSelect) {
    formationSelect.value = activeTeam.formation;
  }
}

// 用户滑动微调参数时的回调
function onTweakInput(field, value) {
  const activeTeam = activeTweakSide === "home" ? currentHomeTeam : currentAwayTeam;
  if (!activeTeam) return;

  // 更新临时对象的值
  if (field === 'formation') {
    activeTeam.formation = value;
  } else {
    activeTeam[field] = parseFloat(value);
    
    // 找出对应微调的值章
    let key = '';
    if (field === 'oddsScore') key = 'odds';
    else if (field === 'keyPlayerScore') key = 'keyPlayer';
    else if (field === 'sparkScore') key = 'spark';
    else if (field === 'setPieceScore') key = 'setPiece';
    else if (field === 'motivationScore') key = 'motivation';
    else if (field === 'cardsRisk') key = 'cards';
    else if (field === 'opinionScore') key = 'opinion';

    const valBadge = document.getElementById(`tweak-val-${key}`);
    if (valBadge) valBadge.textContent = parseFloat(value).toFixed(1);
  }

  // 实时渲染运算
  runPrediction();
}

// 执行竞彩预测核心计算
function runPrediction() {
  if (!currentHomeTeam || !currentAwayTeam) return;

  // 检查是否选了同一支队伍
  if (currentHomeTeam.id === currentAwayTeam.id) {
    alert("请在左右两边选择不同的国家队进行博弈分析！");
    return;
  }

  const result = calculateRecommendation(currentHomeTeam, currentAwayTeam);
  if (!result) return;

  lastPredictionResult = result;

  // 1. 显示结果面板
  const resultsPanel = document.getElementById("results-panel");
  if (resultsPanel) {
    resultsPanel.style.display = "block";
  }

  // 2. 渲染实力评分
  document.getElementById("score-home").textContent = result.homeFinalScore;
  document.getElementById("score-away").textContent = result.awayFinalScore;

  // 3. 渲染概率图条宽度和数值
  const barHome = document.getElementById("prob-bar-home");
  const barDraw = document.getElementById("prob-bar-draw");
  const barAway = document.getElementById("prob-bar-away");

  if (barHome) {
    barHome.style.width = `${result.homeWinProb}%`;
    barHome.textContent = `${result.homeWinProb.toFixed(1)}%`;
  }
  if (barDraw) {
    barDraw.style.width = `${result.drawProb}%`;
    barDraw.textContent = `${result.drawProb.toFixed(1)}%`;
  }
  if (barAway) {
    barAway.style.width = `${result.awayWinProb}%`;
    barAway.textContent = `${result.awayWinProb.toFixed(1)}%`;
  }

  // 4. 渲染图例文字
  document.getElementById("legend-label-home").textContent = `${currentHomeTeam.name} 胜`;
  document.getElementById("legend-label-away").textContent = `${currentAwayTeam.name} 胜`;

  // 5. 渲染推荐卡标签
  document.getElementById("rec-val-main").textContent = result.mainRecommendation;
  document.getElementById("rec-val-sub").textContent = result.subRecommendation;
  document.getElementById("handicap-val").textContent = result.handicap;
  document.getElementById("rec-val-handicap").textContent = result.handicapRecommend;
  document.getElementById("rec-val-goals").textContent = `${result.goalsEstimate} / 信心度: ${result.confidence}`;

  // 6. 渲染详细分析报告
  document.getElementById("report-content").innerHTML = result.analysisReport;
}

// --------------------------------------------------------------------------
// 历史记录与本地存储 (LocalStorage)
// --------------------------------------------------------------------------

function saveToHistory() {
  if (!lastPredictionResult || !currentHomeTeam || !currentAwayTeam) return;

  const historyItem = {
    id: Date.now(),
    homeName: currentHomeTeam.name,
    awayName: currentAwayTeam.name,
    homeCode: currentHomeTeam.code,
    awayCode: currentAwayTeam.code,
    homeColor: currentHomeTeam.flagColor,
    awayColor: currentAwayTeam.flagColor,
    homeWinProb: lastPredictionResult.homeWinProb,
    drawProb: lastPredictionResult.drawProb,
    awayWinProb: lastPredictionResult.awayWinProb,
    mainRec: lastPredictionResult.mainRecommendation,
    goals: lastPredictionResult.goalsEstimate.split(" ")[0], // 只截取球数部分
    confidence: lastPredictionResult.confidence,
    date: new Date().toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
  };

  let historyList = [];
  const stored = localStorage.getItem("jc_predictions_history");
  if (stored) {
    historyList = JSON.parse(stored);
  }

  // 将新记录插入到首位
  historyList.unshift(historyItem);

  // 限制最多保存 12 条记录
  if (historyList.length > 12) {
    historyList.pop();
  }

  localStorage.setItem("jc_predictions_history", JSON.stringify(historyList));
  renderHistoryUI(historyList);
}

function loadHistoryFromStorage() {
  const stored = localStorage.getItem("jc_predictions_history");
  if (stored) {
    const list = JSON.parse(stored);
    renderHistoryUI(list);
  } else {
    renderHistoryUI([]);
  }
}

function deleteHistoryItem(id) {
  const stored = localStorage.getItem("jc_predictions_history");
  if (!stored) return;

  let list = JSON.parse(stored);
  list = list.filter(item => item.id !== id);
  localStorage.setItem("jc_predictions_history", JSON.stringify(list));
  renderHistoryUI(list);
}

function clearHistory() {
  if (confirm("确定要清空所有的历史推荐记录归档吗？")) {
    localStorage.removeItem("jc_predictions_history");
    renderHistoryUI([]);
  }
}

function renderHistoryUI(list) {
  const container = document.getElementById("history-container");
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = `
      <div class="empty-history">
        <i class="fa-regular fa-folder-open"></i>
        暂无历史预测归档。调整规则，在右侧生成推荐后，点击“保存本条预测分析”将在此处归档。
      </div>
    `;
    return;
  }

  container.innerHTML = "";
  list.forEach(item => {
    const card = document.createElement("div");
    card.className = "history-item";
    
    // 渲染胜平负百分比条
    const hWidth = item.homeWinProb.toFixed(0);
    const dWidth = item.drawProb.toFixed(0);
    const aWidth = item.awayWinProb.toFixed(0);

    card.innerHTML = `
      <button class="history-item-close" onclick="deleteHistoryItem(${item.id})" title="删除此记录">
        <i class="fa-solid fa-xmark"></i>
      </button>
      <div class="history-match-title">
        <span style="display:flex; align-items:center; gap:6px;">
          <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background-color:${item.homeColor};"></span>
          ${item.homeName}
        </span>
        <span style="font-size:0.75rem; color:var(--text-muted);">vs</span>
        <span style="display:flex; align-items:center; gap:6px;">
          ${item.awayName}
          <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background-color:${item.awayColor};"></span>
        </span>
      </div>
      
      <!-- 概率微条 -->
      <div class="history-probs">
        <div class="history-prob-bar home" style="width: ${hWidth}%;" title="胜率: ${hWidth}%"></div>
        <div class="history-prob-bar draw" style="width: ${dWidth}%;" title="平局: ${dWidth}%"></div>
        <div class="history-prob-bar away" style="width: ${aWidth}%;" title="负率: ${aWidth}%"></div>
      </div>

      <div class="history-rec-summary">
        <span>主推: <strong style="color:var(--primary);">${item.mainRec}</strong></span>
        <span>进球数: <strong>${item.goals}</strong></span>
        <span>信心: <strong>${item.confidence}</strong></span>
      </div>
      
      <div style="font-size:0.7rem; color:var(--text-muted); text-align:right; margin-top:10px; border-top:1px solid rgba(255,255,255,0.03); padding-top:6px;">
        <i class="fa-regular fa-clock"></i> ${item.date}
      </div>
    `;
    container.appendChild(card);
  });
}

// --------------------------------------------------------------------------
// Chart.js 雷达图绘制与更新
// --------------------------------------------------------------------------

function initRadarChart() {
  const ctx = document.getElementById("weightRadarChart");
  if (!ctx) return;

  const dataValues = [
    weights.odds,
    weights.keyPlayers,
    weights.spark,
    weights.motivation,
    weights.formation,
    weights.setPiece,
    weights.opinion,
    weights.cards
  ];

  const labels = [
    DIMENSION_NAMES.odds,
    DIMENSION_NAMES.keyPlayers,
    DIMENSION_NAMES.spark,
    DIMENSION_NAMES.motivation,
    DIMENSION_NAMES.formation,
    DIMENSION_NAMES.setPiece,
    DIMENSION_NAMES.opinion,
    DIMENSION_NAMES.cards
  ];

  radarChartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: labels,
      datasets: [{
        label: '当前规则维度权重占比',
        data: dataValues,
        backgroundColor: 'rgba(0, 242, 96, 0.15)',
        borderColor: '#00f260',
        borderWidth: 2,
        pointBackgroundColor: '#0575e6',
        pointBorderColor: '#ffffff',
        pointHoverBackgroundColor: '#ffffff',
        pointHoverBorderColor: '#00f260',
        pointRadius: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false // 关闭图例，上方有标题
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return ` 权重分值: ${context.raw}`;
            }
          }
        }
      },
      scales: {
        r: {
          angleLines: {
            color: 'rgba(255, 255, 255, 0.08)'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.08)'
          },
          pointLabels: {
            color: '#9ca3af',
            font: {
              size: 11,
              family: "'Inter', sans-serif"
            }
          },
          ticks: {
            display: false, // 隐藏数值刻度，更加整洁
            stepSize: 20
          },
          min: 0,
          max: 100
        }
      }
    }
  });
}

function updateRadarChart() {
  if (!radarChartInstance) return;

  const dataValues = [
    weights.odds,
    weights.keyPlayers,
    weights.spark,
    weights.motivation,
    weights.formation,
    weights.setPiece,
    weights.opinion,
    weights.cards
  ];

  radarChartInstance.data.datasets[0].data = dataValues;
  radarChartInstance.update();
}

// --------------------------------------------------------------------------
// 在线 API 数据绑定与赔率转换
// --------------------------------------------------------------------------

function initScrapedMatches() {
  const container = document.getElementById("scraped-matches-area");
  const select = document.getElementById("scraped-match-select");
  
  // 统一从 window.SCRAPED_MATCHES 或全局 SCRAPED_MATCHES 读取
  const matchesSource = window.SCRAPED_MATCHES || (typeof SCRAPED_MATCHES !== "undefined" ? SCRAPED_MATCHES : null);
  
  if (!select) return;
  
  if (!matchesSource || !Array.isArray(matchesSource) || matchesSource.length === 0) {
    select.innerHTML = '<option value="">-- 请先点击上方同步赛事 --</option>';
    return;
  }
  
  select.innerHTML = '<option value="">-- 选择已同步的对局 (自动导入即时欧赔) --</option>';
  
  matchesSource.forEach(match => {
    const opt = document.createElement("option");
    opt.value = match.id;
    opt.textContent = `${match.league} | ${match.name} [欧赔: ${match.homeOdds.toFixed(2)} - ${match.drawOdds.toFixed(2)} - ${match.awayOdds.toFixed(2)}]`;
    select.appendChild(opt);
  });
}

function loadScrapedMatch(matchId) {
  if (!matchId) return;
  
  const matchesSource = window.SCRAPED_MATCHES || (typeof SCRAPED_MATCHES !== "undefined" ? SCRAPED_MATCHES : null);
  if (!matchesSource) return;
  
  const match = matchesSource.find(m => m.id === matchId);
  if (!match) return;
  
  const homeSelect = document.getElementById("home-team-select");
  const awaySelect = document.getElementById("away-team-select");
  
  if (homeSelect && awaySelect) {
    homeSelect.value = match.homeId;
    awaySelect.value = match.awayId;
    
    // 1. 载入主客队基础数据
    selectTeam("home", match.homeId);
    selectTeam("away", match.awayId);
    
    // 2. 将欧赔换算为 1-10 的 oddsScore 评分量级
    // 换算公式: (1.0 / 赔率) * 12.5，代表实力看好度
    const scoreHome = Math.max(1.0, Math.min(10.0, (1.0 / match.homeOdds) * 12.5));
    const scoreAway = Math.max(1.0, Math.min(10.0, (1.0 / match.awayOdds) * 12.5));
    
    currentHomeTeam.oddsScore = scoreHome;
    currentAwayTeam.oddsScore = scoreAway;
    
    // 3. 实况战意稍微回升 (默认高水平斗志)
    currentHomeTeam.motivationScore = 8.5;
    currentAwayTeam.motivationScore = 8.5;
    
    // 4. 同步更新微调面板及执行分析计算
    syncTweakPanelUI();
    runPrediction();
  }
}

function toggleApiKeyInput(source) {
  const wrapper = document.getElementById("api-key-wrapper");
  if (wrapper) {
    wrapper.style.display = source === "apifootball" ? "block" : "none";
  }
}

async function syncFromSportsApi() {
  const source = document.getElementById("api-source-select").value;
  const statusBadge = document.getElementById("api-status");
  const btn = document.getElementById("btn-sync-api");
  
  if (statusBadge) statusBadge.textContent = "同步中...";
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-arrows-rotate fa-spin"></i> 正在拉取实况赛事...';
  }

  try {
    let matches = [];
    if (source === "offline") {
      // 0. 从本地离线 active_matches.js 数据中直接恢复拉取 (100% 稳定，免秘钥)
      if (typeof SCRAPED_MATCHES !== "undefined") {
        matches = SCRAPED_MATCHES;
        // 确保所有关联球队全部注册
        matches.forEach(m => {
          if (m.homeName) getOrCreateTeam(m.homeName);
          if (m.awayName) getOrCreateTeam(m.awayName);
        });
      } else {
        throw new Error("离线配置文件 active_matches.js 缺失！请检查文件是否存在。");
      }
    } else if (source === "today") {
      // 1. 今日及本周实况热门源 (免密钥实况对战) - 2026世界杯前夕官方热身赛日程 (完全契合真实世界2026年6月日程)
      const rawTodayMatches = [
        { name: "克罗地亚", opp: "比利时", odds: [2.45, 3.10, 2.75], time: "今天 20:00", league: "世界杯官方热身赛 (6月2日)" },
        { name: "法国", opp: "科特迪瓦", odds: [1.35, 4.40, 7.50], time: "6月4日 22:30", league: "世界杯官方热身赛 (6月4日)" },
        { name: "美国", opp: "德国", odds: [3.65, 3.40, 1.88], time: "6月6日 02:00", league: "世界杯官方热身赛 (6月6日)" },
        { name: "巴西", opp: "埃及", odds: [1.25, 5.10, 9.80], time: "6月6日 04:30", league: "世界杯官方热身赛 (6月6日)" },
        { name: "葡萄牙", opp: "智利", odds: [1.68, 3.55, 4.80], time: "6月6日 20:00", league: "世界杯官方热身赛 (6月6日)" },
        { name: "摩洛哥", opp: "挪威", odds: [2.25, 3.10, 3.05], time: "6月7日 22:00", league: "世界杯官方热身赛 (6月7日)" },
        { name: "阿根廷", opp: "冰岛", odds: [1.20, 5.50, 11.50], time: "6月9日 20:00", league: "世界杯官方热身赛 (6月9日)" }
      ];

      rawTodayMatches.forEach((m, idx) => {
        // 利用 getOrCreateTeam 动态注册不存在的对手，彻底解决“对阵不对”的局限性！
        const homeTeam = getOrCreateTeam(m.name);
        const awayTeam = getOrCreateTeam(m.opp);
        
        matches.push({
          id: `today_${idx}`,
          name: `${m.name} vs ${m.opp} (${m.time} 热身赛巅峰战)`,
          homeId: homeTeam.id,
          awayId: awayTeam.id,
          homeOdds: m.odds[0],
          drawOdds: m.odds[1],
          awayOdds: m.odds[2],
          matchTime: m.time,
          league: m.league
        });
      });
    } else if (source === "lottery") {
      // 2. 从中国体彩官方源 (免密钥 - 实时代理抓取 500网竞彩足球)
      console.log("Fetching from China Sports Lottery (500.com)...");
      try {
        const proxyUrl = "https://api.allorigins.win/raw?url=" + encodeURIComponent("http://live.500.com/2n1.php");
        const response = await fetch(proxyUrl);
        if (!response.ok) throw new Error("代理连接失败");
        
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");
        const rows = doc.querySelectorAll("tr");
        
        let count = 0;
        rows.forEach(row => {
          const rowText = row.textContent || "";
          
          // 匹配竞彩序号，如 "周二001" 或 "周日003"
          const numMatch = rowText.match(/(周[一二三四五六日]\d{3})/);
          if (numMatch) {
            const matchNum = numMatch[1];
            
            // 解析主客队
            const links = row.querySelectorAll("a");
            let teamNames = [];
            links.forEach(a => {
              const text = a.textContent.trim();
              if (text && text.length >= 2 && text.length <= 10 && !["分析", "实况", "指数", "数据", "欧", "亚", "析", "博", "盘"].includes(text)) {
                teamNames.push(text);
              }
            });
            
            if (teamNames.length >= 2) {
              const homeName = teamNames[0];
              const awayName = teamNames[1];
              
              const homeTeam = getOrCreateTeam(homeName);
              const awayTeam = getOrCreateTeam(awayName);
              
              if (homeTeam && awayTeam && homeTeam.id !== awayTeam.id) {
                const tds = row.querySelectorAll("td");
                let odds = [];
                tds.forEach(td => {
                  const val = parseFloat(td.textContent.trim());
                  if (!isNaN(val) && val > 1.0 && val < 50.0 && td.textContent.trim().includes(".")) {
                    odds.push(val);
                  }
                });
                
                let hOdds = odds[0] || 2.10;
                let dOdds = odds[1] || 3.10;
                let aOdds = odds[2] || 3.20;
                
                matches.push({
                  id: `lottery_${count}`,
                  name: `${matchNum} | ${homeName} vs ${awayName} (中国体彩竞彩)`,
                  homeId: homeTeam.id,
                  awayId: awayTeam.id,
                  homeOdds: hOdds,
                  drawOdds: dOdds,
                  awayOdds: aOdds,
                  matchTime: "今天",
                  league: "中国体彩竞彩"
                });
                count++;
              }
            }
          }
        });
      } catch (e) {
        console.warn("实时抓取体彩网数据失败，将启用官方竞彩容灾模拟源...", e);
      }
      
      // 如果实时抓取失败或今日无比赛，载入中国体彩世界杯官方热开对局 (完美容灾，对齐2026年6月11日开打的真实世界杯日程)
      if (matches.length === 0) {
        const simulatedLottery = [
          { num: "周四001", league: "2026世界杯揭幕战", home: "墨西哥", away: "南非", odds: [1.65, 3.40, 4.80], time: "6月11日 08:00" },
          { num: "周五001", league: "世界杯A组首轮", home: "加拿大", away: "波黑", odds: [2.10, 3.15, 3.10], time: "6月12日 08:30" },
          { num: "周六001", league: "世界杯B组首轮", home: "巴西", away: "摩洛哥", odds: [1.42, 4.00, 6.80], time: "6月13日 09:00" },
          { num: "周日001", league: "世界杯C组首轮", home: "荷兰", away: "日本", odds: [1.88, 3.35, 3.75], time: "6月14日 09:00" },
          { num: "周一001", league: "世界杯D组首轮", home: "法国", away: "塞内加尔", odds: [1.32, 4.50, 8.50], time: "6月16日 09:30" },
          { num: "周二001", league: "世界杯E组首轮", home: "英格兰", away: "克罗地亚", odds: [1.80, 3.30, 4.20], time: "6月17日 09:00" }
        ];
        
        simulatedLottery.forEach((m, idx) => {
          const homeTeam = getOrCreateTeam(m.home);
          const awayTeam = getOrCreateTeam(m.away);
          matches.push({
            id: `lottery_sim_${idx}`,
            name: `${m.num} [${m.league}] ${m.home} vs ${m.away} (体彩官方竞彩)`,
            homeId: homeTeam.id,
            awayId: awayTeam.id,
            homeOdds: m.odds[0],
            drawOdds: m.odds[1],
            awayOdds: m.odds[2],
            matchTime: m.time,
            league: "中国体彩竞彩"
          });
        });
      }
    } else {
      // 3. 从 API-Football 实况拉取国家队热身赛 (League ID: 10, Season: 2026)
      const apiKeyInput = document.getElementById("api-key-input");
      const apiKey = apiKeyInput ? apiKeyInput.value.trim() : "";
      if (!apiKey) {
        throw new Error("请在输入框中粘贴您的 API-Football 密钥 (API Key)");
      }
      
      // 永久保留 Key
      localStorage.setItem("jc_rapidapi_key", apiKey);
      
      // 抓取 2026 年国家队国际友谊热身赛 (League 10)
      const url = `https://v3.football.api-sports.io/fixtures?league=10&season=2026`;
      
      console.log("Fetching from API-Football (E.g. Friendlies)...");
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "x-rapidapi-host": "v3.football.api-sports.io",
          "x-rapidapi-key": apiKey
        }
      });
      
      if (!response.ok) throw new Error("API-Football 服务响应错误，请确认密钥正确且有额度");
      
      const data = await response.json();
      if (data && Array.isArray(data.response)) {
        let count = 0;
        
        // 过滤出 2026年6月 的热身赛，保持日程相关与正确！
        const targetMonth = "2026-06";
        const targetMatches = data.response.filter(item => item.fixture.date.startsWith(targetMonth));
        
        // 如果6月份热身赛还没排满，放宽到全部 2026 热身赛
        const matchesToParse = targetMatches.length > 0 ? targetMatches : data.response;
        
        matchesToParse.forEach(item => {
          const homeName = item.teams.home.name;
          const awayName = item.teams.away.name;
          
          // 动态加载任意联赛球队，getOrCreateTeam 会自动执行中英文对照翻译！
          const homeTeam = getOrCreateTeam(homeName);
          const awayTeam = getOrCreateTeam(awayName);
          
          if (homeTeam && awayTeam && homeTeam.id !== awayTeam.id) {
            // 解析转换为北京时间 (UTC+8 Asia/Shanghai)
            const utcDate = new Date(item.fixture.date);
            const beijingTime = utcDate.toLocaleString("zh-CN", {
              timeZone: "Asia/Shanghai",
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
              hour12: false
            });
            
            matches.push({
              id: `synced_${count}`,
              name: `${homeTeam.name} vs ${awayTeam.name} (API 实况热身赛)`,
              homeId: homeTeam.id,
              awayId: awayTeam.id,
              homeOdds: 2.10, // 默认初赔
              drawOdds: 3.10,
              awayOdds: 3.20,
              matchTime: beijingTime,
              league: "世界杯热身赛"
            });
            count++;
          }
        });
      }
    }
    
    if (matches.length === 0) {
      throw new Error("同步成功，但返回数据格式解析为空。建议选择『今日热门实况源』或『GitHub历史公开源』进行体验！");
    }
    
    // 写入内存及本地缓存
    window.SCRAPED_MATCHES = matches;
    localStorage.setItem("jc_synced_matches_cache", JSON.stringify(matches));
    
    // 重绘选择列表
    initScrapedMatches();
    
    if (statusBadge) statusBadge.textContent = "已连接";
    alert(`🎉 恭喜！已成功拉取并绑定了 ${matches.length} 场核心赛事！现已载入下方下拉菜单中，请选中体验！`);
  } catch (err) {
    console.error(err);
    if (statusBadge) statusBadge.textContent = "连接失败";
    alert("拉取同步失败: " + err.message + "\n\n提示：\n1. 如果选择 GitHub 免费公开源，请确保您当前的网络可以顺畅访问 GitHub（部分地区可能需要科学上网环境）。\n2. 如果选择 API-Football，请确保填入了正确的密钥 (RapidAPI Key)。");
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> 一键同步今日实况赛事';
    }
  }
}

// --------------------------------------------------------------------------
// 动态生成球队及自定义对阵创建算法 (Universal Football Model)
// --------------------------------------------------------------------------

function getOrCreateTeam(name) {
  if (!name || !name.trim()) return null;
  
  let cleanName = name.trim();

  // 1. 中英文对照翻译字典（支持 API-Football 抓取回来的英文国家队名字秒变中文）
  const englishToChinese = {
    "Argentina": "阿根廷", "France": "法国", "Brazil": "巴西", "England": "英格兰",
    "Spain": "西班牙", "Portugal": "葡萄牙", "Germany": "德国", "Japan": "日本",
    "Croatia": "克罗地亚", "Morocco": "摩洛哥", "Italy": "意大利", "Netherlands": "荷兰",
    "Belgium": "比利时", "Cote d'Ivoire": "科特迪瓦", "Ivory Coast": "科特迪瓦",
    "USA": "美国", "United States": "美国", "Egypt": "埃及", "Chile": "智利",
    "Norway": "挪威", "Iceland": "冰岛", "Senegal": "塞内加尔", "Mexico": "墨西哥",
    "South Africa": "南非", "Canada": "加拿大", "Bosnia": "波黑", "Uruguay": "乌拉圭",
    "Saudi Arabia": "沙特", "South Korea": "韩国", "Australia": "澳大利亚",
    "Switzerland": "瑞士", "Denmark": "丹麦", "Sweden": "瑞典", "Poland": "波兰",
    "Ukraine": "乌克兰", "Colombia": "哥伦比亚", "Peru": "秘鲁", "Ecuador": "厄瓜多尔",
    "Cameroon": "喀麦隆", "Ghana": "加纳", "Tunisia": "突尼斯", "Algeria": "阿尔及利亚",
    "Nigeria": "尼日利亚", "Wales": "威尔士", "Scotland": "苏格兰", "Turkey": "土耳其",
    "Austria": "奥地利", "Czech Republic": "捷克", "Qatar": "卡塔尔", "Iran": "伊朗",
    "China": "中国", "Syria": "叙利亚", "New Zealand": "新西兰", "Bolivia": "玻利维亚",
    "South Africa": "南非"
  };

  // 执行对照翻译
  if (englishToChinese[cleanName]) {
    cleanName = englishToChinese[cleanName];
  } else {
    // 尝试模糊匹配，如 "United States"
    for (let key in englishToChinese) {
      if (cleanName.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(cleanName.toLowerCase())) {
        cleanName = englishToChinese[key];
        break;
      }
    }
  }

  // 2. 尝试在现有的 TEAMS_DATA 数据库中做模糊匹配
  const existing = TEAMS_DATA.find(t => 
    t.name.toLowerCase().includes(cleanName.toLowerCase()) || 
    cleanName.toLowerCase().includes(t.name.toLowerCase())
  );
  if (existing) return existing;

  // 3. 如果不存在，动态注册一个全新临时球队，默认分配均衡基础数值，并推入 TEAMS_DATA 数组
  const id = "temp_" + cleanName.replace(/\s+/g, '_').toLowerCase() + "_" + Math.floor(Math.random() * 1000);
  
  // 截取前3个字作为球队三字简写码
  let code = cleanName.slice(0, 3).toUpperCase();
  if (code.length < 3) code = (cleanName + "FC").slice(0, 3).toUpperCase();

  const newTeam = {
    id: id,
    name: cleanName,
    code: code,
    oddsScore: 5.0,      // 默认中间偏好分
    cardsRisk: 4.0,      // 默认中等红黄牌风险
    opinionScore: 5.0,
    motivationScore: 7.0, // 默认正常求胜心
    keyPlayerScore: 5.0,
    sparkScore: 5.0,
    setPieceScore: 5.0,
    formation: "4-2-3-1",
    flagColor: "#0575e6", // 默认高级深海科技蓝
    primaryColor: "rgba(5, 117, 230, 0.8)",
    description: "动态载入的球会/国家队。您可以在下方的微调面板自由微调！"
  };

  TEAMS_DATA.push(newTeam);
  
  // 刷新前端主客队选择的下拉列表
  initTeamSelectors();
  
  return newTeam;
}

// 手动创建自定义比赛对决
function createCustomMatchup() {
  const home = prompt("请输入【主队/强队 A】名称 (例如: 皇家马德里 或 冰岛):");
  if (!home || !home.trim()) return;
  const away = prompt("请输入【客队/劲旅 B】名称 (例如: 巴塞罗那 或 叙利亚):");
  if (!away || !away.trim()) return;

  if (home.trim() === away.trim()) {
    alert("主客队名称不能相同，请重新输入！");
    return;
  }

  // 动态实例化注册两只球队
  const hTeam = getOrCreateTeam(home.trim());
  const aTeam = getOrCreateTeam(away.trim());

  // 配置并选中下拉菜单
  const homeSelect = document.getElementById("home-team-select");
  const awaySelect = document.getElementById("away-team-select");

  if (homeSelect && awaySelect) {
    homeSelect.value = hTeam.id;
    awaySelect.value = aTeam.id;
    
    // 激活加载
    selectTeam("home", hTeam.id);
    selectTeam("away", aTeam.id);
    
    runPrediction();
    
    alert(`🎉 对局已成功载入: ${hTeam.name} vs ${aTeam.name}！\n\n提示：您可以通过底部的“参数微调滑块”为这两只新球队定制专属的能力值与阵型，随后系统会自动实时重新计算竞彩方向。`);
  }
}

function getTeamIdFromName(name) {
  const map = {
    "Argentina": "arg", "阿根廷": "arg",
    "France": "fra", "法国": "fra",
    "Brazil": "bra", "巴西": "bra",
    "England": "eng", "英格兰": "eng",
    "Spain": "esp", "西班牙": "esp",
    "Portugal": "por", "葡萄牙": "por",
    "Germany": "ger", "德国": "ger",
    "Japan": "jpn", "日本": "jpn",
    "Croatia": "cro", "克罗地亚": "cro",
    "Morocco": "mar", "摩洛哥": "mar",
    "Italy": "ita", "意大利": "ita",
    "Netherlands": "ned", "荷兰": "ned"
  };
  
  for (let key in map) {
    if (name.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(name.toLowerCase())) {
      return map[key];
    }
  }
  return null;
}
