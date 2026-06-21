const storageKey = "modo-closet-v2";
const oldStorageKey = "ai-style-closet-v1";

const categoryOrder = ["全部", "上衣", "下装", "外套", "连衣裙", "鞋子", "包包", "配饰", "假发"];
const zodiacSigns = ["白羊座", "金牛座", "双子座", "巨蟹座", "狮子座", "处女座", "天秤座", "天蝎座", "射手座", "摩羯座", "水瓶座", "双鱼座"];
const themeIds = ["fresh", "clean", "dopamine", "korean", "future", "retro", "sketch", "light", "magazine", "cute"];

const colorMap = {
  粉色: "#ef7d9a",
  白色: "#f8f6ee",
  黑色: "#22242a",
  蓝色: "#5077c8",
  棕色: "#9b6a42",
  红色: "#d94e48",
  绿色: "#4c9a77",
  银色: "#aeb6bf"
};

const luckyColors = ["粉色", "蓝色", "绿色", "红色", "棕色", "银色"];

const demoItems = [
  item("粉色短针织", "上衣", "粉色", "甜妹", "拍摄"),
  item("白色短上衣", "上衣", "白色", "甜酷", "日常"),
  item("浅蓝牛仔裤", "下装", "蓝色", "韩系", "日常"),
  item("黑色高腰短裙", "下装", "黑色", "辣妹", "拍摄"),
  item("奶油白连衣裙", "连衣裙", "白色", "法式", "约会"),
  item("奶白小皮鞋", "鞋子", "白色", "甜妹", "约会"),
  item("银色耳环", "配饰", "银色", "清冷", "拍摄", {
    accessoryType: "耳饰"
  }),
  item("黑色蝴蝶结发夹", "配饰", "黑色", "甜酷", "拍摄", {
    accessoryType: "发夹"
  }),
  item("粉色腋下包", "包包", "粉色", "甜酷", "拍摄"),
  item("复古棕色外套", "外套", "棕色", "复古", "旅行"),
  item("粉棕长卷发", "假发", "粉色", "甜妹", "拍摄", {
    wigColor: "粉棕",
    wigShape: "长卷发"
  }),
  item("黑茶公主切", "假发", "黑色", "清冷", "直播", {
    wigColor: "黑茶",
    wigShape: "公主切"
  }),
  item("奶茶棕波波头", "假发", "棕色", "法式", "约会", {
    wigColor: "奶茶棕",
    wigShape: "波波头"
  })
];

const maleDemoItems = [
  item("白色牛津纺衬衫", "上衣", "白色", "通勤", "工作"),
  item("深灰针织上衣", "上衣", "黑色", "韩系", "日常"),
  item("深蓝直筒牛仔裤", "下装", "蓝色", "韩系", "日常"),
  item("黑色西装裤", "下装", "黑色", "通勤", "工作"),
  item("灰色休闲西装", "外套", "银色", "通勤", "工作"),
  item("棕色飞行夹克", "外套", "棕色", "复古", "旅行"),
  item("白色运动鞋", "鞋子", "白色", "韩系", "日常"),
  item("黑色皮鞋", "鞋子", "黑色", "通勤", "工作"),
  item("黑色双肩包", "包包", "黑色", "韩系", "日常"),
  item("银色手表", "配饰", "银色", "清冷", "工作", { accessoryType: "手表" }),
  item("黑色棒球帽", "配饰", "黑色", "甜酷", "旅行", { accessoryType: "帽子" })
];

const neutralDemoItems = [
  item("宽松白色T恤", "上衣", "白色", "韩系", "日常"),
  item("蓝色条纹衬衫", "上衣", "蓝色", "清冷", "日常"),
  item("黑色工装裤", "下装", "黑色", "甜酷", "旅行"),
  item("浅蓝宽松牛仔裤", "下装", "蓝色", "韩系", "日常"),
  item("鼠尾草绿夹克", "外套", "绿色", "韩系", "旅行"),
  item("黑色长风衣", "外套", "黑色", "清冷", "工作"),
  item("白色帆布鞋", "鞋子", "白色", "韩系", "日常"),
  item("黑色斜挎包", "包包", "黑色", "甜酷", "旅行"),
  item("银色细框眼镜", "配饰", "银色", "清冷", "日常", { accessoryType: "眼镜" }),
  item("绿色针织帽", "配饰", "绿色", "韩系", "旅行", { accessoryType: "帽子" })
];

function demoItemsForGender(gender) {
  if (gender === "male") return maleDemoItems;
  if (gender === "neutral") return neutralDemoItems;
  return demoItems;
}

function isDemoWardrobe(items) {
  const demoNames = new Set([...demoItems, ...maleDemoItems, ...neutralDemoItems].map((piece) => piece.name));
  return items.length > 0 && items.every((piece) => demoNames.has(piece.name));
}

let state = loadState();
let activeFilter = "全部";
let activeAccessoryFilter = "全部";
let currentLook = null;
let lookGenerationCount = 0;
let selectedPhoto = "";
let selectedPhotoName = "";
let pendingAiResult = null;
let photoProcessing = false;
let aiSuggestionAccepted = false;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function item(name, category, color, style, scene, extra = {}) {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    name,
    category,
    color,
    style,
    scene,
    image: "",
    used: 0,
    createdAt: new Date().toISOString(),
    ...extra
  };
}

function loadState() {
  const saved = localStorage.getItem(storageKey) || localStorage.getItem(oldStorageKey);
  if (saved) return normalizeState(JSON.parse(saved));
  return normalizeState({
    items: demoItems,
    savedLooks: [],
    profile: {
      zodiac: "天秤座",
      theme: "fresh",
      accentColor: "#98b98b",
      backgroundImage: "",
      weather: defaultWeather(),
      todayScene: "学校",
      tripPlan: null,
      growth: defaultGrowth(),
      gender: ""
    }
  });
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function normalizeState(rawState) {
  const seen = new Set();
  const items = (rawState.items || [])
    .filter((piece) => piece && piece.name && piece.category)
    .map((piece) => ({
      used: 0,
      image: "",
      style: "韩系",
      scene: "日常",
      ...piece
    }))
    .filter((piece) => {
      const key = [piece.name, piece.category, piece.color, piece.image || ""].join("|");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  const migratedTheme = migrateTheme(rawState.profile?.theme);
  return {
    items: items.length ? items : demoItems,
    savedLooks: rawState.savedLooks || [],
    profile: {
      zodiac: rawState.profile?.zodiac || "天秤座",
      theme: migratedTheme,
      accentColor: rawState.profile?.accentColor || "",
      backgroundImage: rawState.profile?.backgroundImage || "",
      weather: rawState.profile?.weather || defaultWeather(),
      todayScene: rawState.profile?.todayScene || "学校",
      tripPlan: rawState.profile?.tripPlan || null,
      growth: normalizeGrowth(rawState.profile?.growth),
      gender: rawState.profile?.gender || ""
    }
  };
}

function defaultWeather() {
  return {
    temp: 24,
    summary: "舒适",
    location: "未定位",
    updatedAt: "",
    wind: 2,
    rain: false
  };
}

function defaultGrowth() {
  return { score: 0, events: [] };
}

function normalizeGrowth(growth) {
  return {
    score: Number(growth?.score) || 0,
    events: Array.isArray(growth?.events) ? growth.events : []
  };
}

function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function awardScore(type, id, points, label) {
  const growth = state.profile.growth || defaultGrowth();
  const key = `${type}:${id}`;
  if (growth.events.some((event) => event.key === key)) return false;
  growth.events.push({
    key,
    type,
    points,
    label,
    createdAt: new Date().toISOString()
  });
  growth.score += points;
  state.profile.growth = growth;
  saveState();
  return true;
}

function hasCheckedInToday() {
  return (state.profile.growth?.events || []).some((event) => event.key === `checkin:${dateKey()}`);
}

function checkinStreak() {
  const dates = new Set((state.profile.growth?.events || [])
    .filter((event) => event.type === "checkin")
    .map((event) => event.key.split(":")[1]));
  let cursor = new Date();
  if (!dates.has(dateKey(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (dates.has(dateKey(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

function performDailyCheckin() {
  if (hasCheckedInToday()) return;
  awardScore("checkin", dateKey(), 2, "今日签到");
  const streak = checkinStreak();
  if (streak > 0 && streak % 7 === 0) {
    awardScore("checkin_bonus", dateKey(), 10, "连续签到 7 天奖励");
  }
  render();
}

function migrateTheme(theme) {
  const map = {
    cool: "future",
    elegant: "retro",
    street: "magazine"
  };
  const nextTheme = map[theme] || theme || "fresh";
  return themeIds.includes(nextTheme) ? nextTheme : "fresh";
}

function todayLuckyColor() {
  const today = new Date();
  const zodiacIndex = Math.max(0, zodiacSigns.indexOf(state.profile?.zodiac || "天秤座"));
  const seed = today.getFullYear() + today.getMonth() * 7 + today.getDate() + zodiacIndex * 3;
  return luckyColors[seed % luckyColors.length];
}

function nearestNamedColor(rgb) {
  const distance = (hex) => {
    const value = hex.replace("#", "");
    const target = [
      parseInt(value.slice(0, 2), 16),
      parseInt(value.slice(2, 4), 16),
      parseInt(value.slice(4, 6), 16)
    ];
    return Math.sqrt(
      (rgb.r - target[0]) ** 2 +
      (rgb.g - target[1]) ** 2 +
      (rgb.b - target[2]) ** 2
    );
  };

  return Object.entries(colorMap)
    .map(([name, hex]) => ({ name, score: distance(hex) }))
    .sort((a, b) => a.score - b.score)[0].name;
}

function inferByFileName(fileName) {
  const text = fileName.toLowerCase();
  const rules = [
    { words: ["wig", "hair", "假发", "发片", "头套"], category: "假发", style: "甜妹" },
    { words: ["shoe", "shoes", "boot", "sneaker", "鞋", "靴"], category: "鞋子", style: "韩系" },
    { words: ["bag", "purse", "包"], category: "包包", style: "甜酷" },
    { words: ["headband", "发箍"], category: "配饰", style: "甜妹", accessoryType: "发箍" },
    { words: ["hairclip", "hair clip", "发夹"], category: "配饰", style: "甜妹", accessoryType: "发夹" },
    { words: ["earring", "耳环", "耳饰"], category: "配饰", style: "清冷", accessoryType: "耳饰" },
    { words: ["necklace", "项链"], category: "配饰", style: "清冷", accessoryType: "项链" },
    { words: ["ring", "戒指"], category: "配饰", style: "清冷", accessoryType: "戒指" },
    { words: ["bracelet", "手链"], category: "配饰", style: "清冷", accessoryType: "手链" },
    { words: ["coat", "jacket", "blazer", "外套", "西装"], category: "外套", style: "通勤" },
    { words: ["dress", "裙", "连衣裙"], category: "连衣裙", style: "法式" },
    { words: ["pants", "jeans", "trousers", "裤", "牛仔"], category: "下装", style: "韩系" },
    { words: ["top", "shirt", "tee", "knit", "sweater", "上衣", "衬衫", "针织"], category: "上衣", style: "甜妹" }
  ];
  return rules.find((rule) => rule.words.some((word) => text.includes(word))) || null;
}

function inferStyleByColor(color, category) {
  if (category === "假发" && ["粉色", "棕色"].includes(color)) return "甜妹";
  if (["黑色", "银色"].includes(color)) return "清冷";
  if (["红色", "棕色"].includes(color)) return "复古";
  if (["粉色", "白色"].includes(color)) return "甜妹";
  if (color === "蓝色") return "韩系";
  return "韩系";
}

function buildAiName(result) {
  if (result.category === "假发") return `${result.color === "黑色" ? "黑茶" : result.color}造型假发`;
  if (result.category === "鞋子") return `${result.color}鞋子`;
  if (result.category === "包包") return `${result.color}包包`;
  if (result.category === "配饰") return `${result.color}配饰`;
  return `${result.color}${result.category}`;
}

function weatherStylingHint(weather = defaultWeather()) {
  if (weather.rain) return "有雨，优先推荐不怕水的鞋和外套。";
  if (weather.temp <= 10) return "天气偏冷，优先加入厚外套和保暖鞋。";
  if (weather.temp <= 18) return "气温偏凉，适合薄外套或针织叠穿。";
  if (weather.temp >= 30) return "天气较热，适合轻薄上衣、短裙或浅色单品。";
  return "温度舒适，适合轻薄外套或日常层次搭配。";
}

function weatherCodeToText(code) {
  if ([0, 1].includes(code)) return "晴朗";
  if ([2, 3].includes(code)) return "多云";
  if ([45, 48].includes(code)) return "有雾";
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "有雨";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "有雪";
  if ([95, 96, 99].includes(code)) return "雷雨";
  return "舒适";
}

function renderWeather() {
  const weather = state.profile.weather || defaultWeather();
  $("#weatherTitle").textContent = `${weather.location} · ${weather.temp}°C · ${weather.summary}`;
  $("#weatherHint").textContent = weatherStylingHint(weather);
}

function renderScenePlanner() {
  const scene = state.profile.todayScene || "学校";
  $$(".scene-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.scene === scene);
  });
  $("#travelFields").classList.toggle("visible", scene === "旅行");

  if (scene !== "旅行") {
    const descriptions = {
      学校: "优先舒适、轻便、方便活动的日常搭配。",
      工作: "优先利落、整洁、适合通勤的搭配。",
      约会: "优先精致、上镜，并用配饰或假发增加氛围感。"
    };
    $("#sceneResult").innerHTML = `<p>${descriptions[scene]}</p>`;
    return;
  }

  const plan = state.profile.tripPlan;
  if (!plan) {
    $("#sceneResult").innerHTML = `<p>填写目的地后，MODE 会结合当地天气生成每日穿搭。</p>`;
    return;
  }

  $("#tripDestination").value = plan.destination;
  $("#tripDays").value = String(plan.days.length);
  $("#sceneResult").innerHTML = `
    <div class="trip-summary">
      <strong>${plan.destination} · ${plan.days.length} 天穿搭</strong>
      <span>${plan.packing}</span>
    </div>
    <div class="trip-days">
      ${plan.days.map((day) => `
        <article>
          <time>${day.label}</time>
          <strong>${day.weather}</strong>
          <p>${day.look}</p>
        </article>
      `).join("")}
    </div>
  `;
}

function pickTripPiece(category, dayIndex) {
  const pieces = state.items.filter((piece) => piece.category === category);
  return pieces.length ? pieces[dayIndex % pieces.length] : null;
}

async function generateTripPlan() {
  const destination = $("#tripDestination").value.trim();
  const days = Number($("#tripDays").value);
  if (!destination) {
    $("#sceneResult").innerHTML = `<p>请先填写旅行目的地。</p>`;
    return;
  }

  $("#sceneResult").innerHTML = `<p>正在查询 ${destination} 的天气并整理衣橱...</p>`;
  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=zh&format=json`;
    const geoData = await fetch(geoUrl).then((response) => response.json());
    const location = geoData.results?.[0];
    if (!location) throw new Error("destination not found");
    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=${days}`;
    const forecast = await fetch(forecastUrl).then((response) => response.json());
    const planDays = Array.from({ length: days }, (_, index) => {
      const top = pickTripPiece("上衣", index);
      const bottom = pickTripPiece("下装", index);
      const dress = pickTripPiece("连衣裙", index);
      const shoes = pickTripPiece("鞋子", index);
      const outer = pickTripPiece("外套", index);
      const accessory = pickTripPiece("配饰", index);
      const minTemp = Math.round(forecast.daily.temperature_2m_min[index]);
      const maxTemp = Math.round(forecast.daily.temperature_2m_max[index]);
      const temperature = `${minTemp}~${maxTemp}°C`;
      const weather = weatherCodeToText(forecast.daily.weathercode[index]);
      const useDress = Boolean(dress && index % 3 === 0);
      const weatherOuter = maxTemp < 28 ? outer : null;
      const clothing = useDress
        ? [dress, weatherOuter, shoes, accessory]
        : [top, bottom, weatherOuter, shoes, accessory];
      return {
        label: `第 ${index + 1} 天`,
        weather: `${weather} · ${temperature}`,
        look: clothing.filter(Boolean).map((piece) => piece.name).join(" + ") || "衣橱单品不足"
      };
    });
    state.profile.tripPlan = {
      destination: location.name || destination,
      days: planDays,
      packing: `建议准备 ${Math.min(days, 3)} 件上衣、${Math.min(days, 2)} 件下装、1 件外套和 1~2 双鞋。`
    };
    awardScore("trip", `${dateKey()}:${state.profile.tripPlan.destination}`, 8, "生成旅行计划");
    saveState();
    renderScenePlanner();
  } catch (error) {
    $("#sceneResult").innerHTML = `<p>暂时无法获取目的地天气，请检查城市名称或网络。</p>`;
  }
}

function setSelectValue(selector, value) {
  const select = $(selector);
  const option = Array.from(select.options).find((entry) => entry.value === value || entry.textContent === value);
  if (option) select.value = option.value;
}

function updateAiCard(result) {
  pendingAiResult = result;
  $("#aiRecognition").classList.toggle("ready", Boolean(result));
  $("#applyAiResult").disabled = !result;
  if (!result) {
    $("#aiStatus").textContent = "上传图片后可自动识别";
    $("#aiHint").textContent = "先识别主颜色、类别和风格，确认后再保存。";
    return;
  }

  $("#aiStatus").textContent = `识别到：${result.name}`;
  const accessory = result.category === "配饰" && result.accessoryType !== "无" ? ` · ${result.accessoryType}` : "";
  $("#aiHint").textContent = `类别 ${result.category}${accessory} · 主色 ${result.color} · 风格 ${result.style} · 可信度 ${result.confidence}%`;
}

function analyzeImage(file, imageSrc) {
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    const size = 48;
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0, size, size);
    const data = context.getImageData(0, 0, size, size).data;
    let r = 0;
    let g = 0;
    let b = 0;
    let count = 0;

    for (let index = 0; index < data.length; index += 32) {
      const alpha = data[index + 3];
      if (alpha < 80) continue;
      const max = Math.max(data[index], data[index + 1], data[index + 2]);
      const min = Math.min(data[index], data[index + 1], data[index + 2]);
      if (max > 245 && min > 235) continue;
      r += data[index];
      g += data[index + 1];
      b += data[index + 2];
      count++;
    }

    const rgb = count
      ? { r: Math.round(r / count), g: Math.round(g / count), b: Math.round(b / count) }
      : { r: 248, g: 246, b: 238 };
    const fileGuess = inferByFileName(file.name);
    const color = nearestNamedColor(rgb);
    const category = fileGuess?.category || (image.width > image.height * 1.35 ? "下装" : "上衣");
    const style = fileGuess?.style || inferStyleByColor(color, category);
    const result = {
      name: buildAiName({ color, category }),
      category,
      accessoryType: fileGuess?.accessoryType || (category === "配饰" ? "其他配饰" : "无"),
      color,
      style,
      scene: category === "假发" || category === "配饰" ? "拍摄" : "日常",
      wigColor: category === "假发" ? (color === "黑色" ? "黑茶" : color) : "",
      wigShape: category === "假发" ? "长卷发" : "",
      confidence: fileGuess ? 86 : 68
    };

    updateAiCard(result);
  };
  image.src = imageSrc;
}

async function analyzeImageWithOpenAI(file, imageSrc) {
  const response = await fetch("/api/classify", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      image: imageSrc,
      fileName: file.name
    })
  });
  const payload = await response.json();
  if (!response.ok || !payload.ok) {
    throw new Error(payload.error || "AI 识别失败");
  }
  return payload.result;
}

async function classifyWardrobeImage(file, imageSrc) {
  try {
    $("#aiStatus").textContent = "ChatGPT 视觉识别中...";
    $("#aiHint").textContent = "正在识别类别、具体配饰、颜色、材质和风格。";
    const result = await analyzeImageWithOpenAI(file, imageSrc);
    updateAiCard(result);
  } catch (error) {
    $("#aiStatus").textContent = "大模型暂不可用，使用本地备用识别";
    $("#aiHint").textContent = "请重点确认类别和颜色；配置 API 密钥后会自动使用 ChatGPT。";
    analyzeImage(file, imageSrc);
  }
}

function optimizeImageForCloset(file, objectUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const maxSide = 900;
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    image.onerror = reject;
    image.src = objectUrl;
  });
}

function scoreItem(piece, category, luckyColor, styleHint = "") {
  if (!piece || piece.category !== category) return -1;
  let score = 0;
  if (piece.color === luckyColor) score += 5;
  if (piece.style === styleHint) score += 3;
  if (piece.scene === "拍摄") score += 2;
  const sceneMap = { 学校: "日常", 工作: "通勤", 约会: "约会", 旅行: "旅行" };
  if (piece.scene === sceneMap[state.profile.todayScene]) score += 4;
  score -= piece.used || 0;
  return score;
}

function pickBest(category, luckyColor, styleHint, excludedId = "") {
  let candidates = state.items
    .filter((piece) => piece.category === category)
    .map((piece) => ({ piece, score: scoreItem(piece, category, luckyColor, styleHint) + Math.random() * 0.8 }))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.piece);

  if (excludedId && candidates.length > 1) {
    candidates = candidates.filter((piece) => piece.id !== excludedId);
  }

  return candidates[0] || null;
}

function generateLook() {
  const luckyColor = todayLuckyColor();
  const styleOptions = ["甜酷", "甜妹", "韩系", "辣妹", "清冷", "复古", "法式"];
  const styleHint = styleOptions[Math.floor(Math.random() * styleOptions.length)];
  const previous = currentLook?.pieces || {};
  const dressCandidate = pickBest("连衣裙", luckyColor, styleHint, previous.连衣裙?.id);
  const hasSeparates = state.items.some((piece) => piece.category === "上衣") && state.items.some((piece) => piece.category === "下装");
  const useDress = Boolean(dressCandidate && (!hasSeparates || lookGenerationCount % 2 === 0));
  const dress = useDress ? dressCandidate : null;

  currentLook = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    luckyColor,
    style: styleHint,
    title: `${state.profile.todayScene} · ${styleHint}感`,
    pieces: {
      连衣裙: dress,
      上衣: dress ? null : pickBest("上衣", luckyColor, styleHint, previous.上衣?.id),
      下装: dress ? null : pickBest("下装", luckyColor, styleHint, previous.下装?.id),
      外套: pickBest("外套", luckyColor, styleHint, previous.外套?.id),
      鞋子: pickBest("鞋子", luckyColor, styleHint, previous.鞋子?.id),
      包包: pickBest("包包", luckyColor, styleHint, previous.包包?.id),
      配饰: pickBest("配饰", luckyColor, styleHint, previous.配饰?.id),
      假发: pickBest("假发", luckyColor, styleHint, previous.假发?.id)
    }
  };

  lookGenerationCount += 1;

  renderLook();
}

function renderLook() {
  const luckyColor = currentLook?.luckyColor || todayLuckyColor();
  $("#fortuneColor").textContent = luckyColor;
  $("#fortuneDot").style.background = colorMap[luckyColor] || "#ef7d9a";
  $("#lookTitle").textContent = currentLook?.title || "今日推荐";
  $("#lookReason").textContent = `${state.profile?.zodiac || "天秤座"}今日适合${luckyColor}。${weatherStylingHint(state.profile.weather)}`;

  const pieces = currentLook?.pieces || {};
  const slots = pieces.连衣裙
    ? ["连衣裙", "外套", "鞋子", "包包", "配饰", "假发"]
    : ["上衣", "下装", "外套", "鞋子", "包包", "配饰", "假发"];
  $("#lookBoard").innerHTML = slots
    .map((slot) => {
      const piece = pieces[slot];
      return `
        <div class="look-slot">
          <span>${slot}</span>
          <strong>${piece ? piece.name : "暂缺单品"}</strong>
        </div>
      `;
    })
    .join("");
}

function renderFilters() {
  const available = new Set(state.items.map((piece) => piece.category));
  const categories = categoryOrder.filter((category) => category === "全部" || available.has(category));
  if (!categories.includes(activeFilter)) activeFilter = "全部";
  $("#filterRow").innerHTML = categories
    .map((category) => `<button class="filter-chip ${category === activeFilter ? "active" : ""}" data-filter="${category}">${category}</button>`)
    .join("");

  $$(".filter-chip").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      render();
    });
  });
}

function itemCard(piece) {
  const color = colorMap[piece.color] || "#ef7d9a";
  const wigLine = piece.category === "假发" && piece.wigShape ? `<span>${piece.wigShape}</span>` : "";
  const accessoryLine = piece.category === "配饰" && piece.accessoryType ? `<span>${piece.accessoryType}</span>` : "";
  const visual = piece.image
    ? `<img src="${piece.image}" alt="${piece.name}" />`
    : `<div class="fashion-mark" style="color:${color}"></div>`;

  return `
    <article class="item-card">
      <div class="item-visual">${visual}</div>
      <div class="item-body">
        <h4>${piece.name}</h4>
        <div class="meta-row">
          <span>${piece.category}</span>
          <span>${piece.color}</span>
          <span>${piece.style}</span>
          ${wigLine}
          ${accessoryLine}
        </div>
      </div>
    </article>
  `;
}

function renderCloset() {
  const items = activeFilter === "全部" ? state.items : state.items.filter((piece) => piece.category === activeFilter);
  $("#itemCount").textContent = `${state.items.length} 件`;
  $("#itemGrid").innerHTML = items.length ? items.map(itemCard).join("") : `<div class="empty-state">这里还没有单品，先去录入一件吧。</div>`;
}

function renderWigs() {
  const wigs = state.items.filter((piece) => piece.category === "假发");
  $("#wigCount").textContent = `${wigs.length} 顶`;
  $("#wigGrid").innerHTML = wigs.length ? wigs.map(itemCard).join("") : `<div class="empty-state">还没有假发。可以录入发色、长度、发型和适合风格。</div>`;
}

function renderAccessories() {
  const accessories = state.items.filter((piece) => piece.category === "配饰");
  const types = ["全部", ...new Set(accessories.map((piece) => piece.accessoryType || "其他配饰"))];
  if (!types.includes(activeAccessoryFilter)) activeAccessoryFilter = "全部";
  const visible = activeAccessoryFilter === "全部"
    ? accessories
    : accessories.filter((piece) => (piece.accessoryType || "其他配饰") === activeAccessoryFilter);

  $("#accessoryCount").textContent = `${accessories.length} 件`;
  $("#accessoryFilterRow").innerHTML = types
    .map((type) => `<button class="filter-chip ${type === activeAccessoryFilter ? "active" : ""}" data-accessory-filter="${type}">${type}</button>`)
    .join("");
  $("#accessoryGrid").innerHTML = visible.length
    ? visible.map(itemCard).join("")
    : `<div class="empty-state">还没有这个类型的配饰。</div>`;

  $$("[data-accessory-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeAccessoryFilter = button.dataset.accessoryFilter;
      renderAccessories();
    });
  });
}

function renderTimeline() {
  const savedLooks = state.savedLooks;
  $("#timeline").innerHTML = savedLooks.length
    ? savedLooks
        .map((look) => {
          const names = Object.values(look.pieces)
            .filter(Boolean)
            .map((piece) => piece.name)
            .join(" + ");
          return `
            <article class="timeline-entry">
              <time>${look.date}</time>
              <strong>${look.title} · 幸运色 ${look.luckyColor}</strong>
              <p>${names}</p>
            </article>
          `;
        })
        .join("")
    : `<div class="empty-state">收藏一套今日搭配后，它会出现在这里。</div>`;
}

function render() {
  applyTheme();
  renderGenderOnboarding();
  renderSettings();
  renderWeather();
  renderScenePlanner();
  renderFilters();
  renderCloset();
  renderWigs();
  renderAccessories();
  renderTimeline();
}

function renderSettings() {
  $("#genderSelect").value = state.profile.gender || "neutral";
  $("#zodiacSelect").value = state.profile.zodiac;
  $("#accentColor").value = state.profile.accentColor || defaultAccentForTheme(state.profile.theme);
  $("#backgroundLabel").textContent = state.profile.backgroundImage ? "已选择背景图" : "选择图片";
  $$(".theme-card").forEach((card) => {
    card.classList.toggle("active", card.dataset.theme === state.profile.theme);
  });
  renderGrowthProfile();
}

function growthLevels() {
  return [
    { score: 0, name: "Style Seed" },
    { score: 100, name: "Daily Dresser" },
    { score: 300, name: "Outfit Explorer" },
    { score: 600, name: "Style Creator" },
    { score: 1000, name: "Trend Maker" },
    { score: 1800, name: "Fashion Icon" },
    { score: 3000, name: "Mode Master" }
  ];
}

function closetPersona() {
  const items = state.items.length;
  const looks = state.savedLooks.length;
  const styles = new Set(state.items.map((piece) => piece.style)).size;
  const colors = new Set(state.items.map((piece) => piece.color)).size;
  if (looks >= 20) return "OOTD Creator";
  if (items >= 40) return "衣橱整理师";
  if (colors >= 7) return "配色玩家";
  if (styles >= 7) return "风格探索者";
  if (items >= 15 && styles <= 3) return "极简生活家";
  return "风格探索者";
}

function modeDnaData() {
  const counts = {};
  state.items.forEach((piece) => {
    const style = piece.style || "其他";
    counts[style] = (counts[style] || 0) + 1;
  });
  const total = Math.max(1, state.items.length);
  return Object.entries(counts)
    .map(([name, count]) => ({ name, percent: Math.round((count / total) * 100) }))
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 5);
}

function renderGrowthProfile() {
  const growth = state.profile.growth || defaultGrowth();
  const levels = growthLevels();
  const currentIndex = Math.max(0, levels.findLastIndex((level) => growth.score >= level.score));
  const current = levels[currentIndex];
  const next = levels[currentIndex + 1];
  const progress = next
    ? Math.min(100, Math.round(((growth.score - current.score) / (next.score - current.score)) * 100))
    : 100;
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weeklyGrowth = growth.events
    .filter((event) => new Date(event.createdAt).getTime() >= weekAgo)
    .reduce((sum, event) => sum + event.points, 0);

  $("#modeScore").textContent = growth.score;
  $("#scoreGrowth").textContent = `本周成长 +${weeklyGrowth}`;
  $("#levelName").textContent = current.name;
  $("#closetPersona").textContent = closetPersona();
  $("#scoreProgress").style.width = `${progress}%`;
  $("#nextLevel").textContent = next ? `距离 ${next.name} 还差 ${next.score - growth.score}` : "已达成最高成长称号";

  const checkedIn = hasCheckedInToday();
  const streak = checkinStreak();
  $("#checkinTitle").textContent = checkedIn ? "今日已签到" : "今日签到";
  $("#checkinStreak").textContent = `连续 ${streak} 天`;
  $("#checkinHint").textContent = streak > 0 && streak % 7 === 6 && !checkedIn
    ? "今天签到可额外获得 +10"
    : "连续 7 天额外获得 ModeScore +10";
  $("#dailyCheckin").disabled = checkedIn;
  $("#dailyCheckin").textContent = checkedIn ? "已签到" : "签到 +2";

  const dna = modeDnaData();
  $("#modeDna").innerHTML = dna.length
    ? dna.map((item) => `
        <div class="dna-row">
          <span>${item.name}</span>
          <div><i style="width:${item.percent}%"></i></div>
          <strong>${item.percent}%</strong>
        </div>
      `).join("")
    : `<div class="empty-state">录入衣物后会生成你的 Mode DNA。</div>`;

  const today = dateKey();
  const todayTypes = new Set(growth.events
    .filter((event) => event.createdAt.slice(0, 10) === today)
    .map((event) => event.type));
  const tasks = [
    { type: "checkin", label: "完成今日签到", reward: 2 },
    { type: "item", label: "添加一件衣物", reward: 5 },
    { type: "look", label: "保存一套穿搭", reward: 7 },
    { type: "trip", label: "生成旅行计划", reward: 8 }
  ];
  $("#dailyTasks").innerHTML = tasks.map((task) => `
    <div class="task-row ${todayTypes.has(task.type) ? "done" : ""}">
      <span>${todayTypes.has(task.type) ? "完成" : "待完成"}</span>
      <strong>${task.label}</strong>
      <small>+${task.reward}</small>
    </div>
  `).join("");
}

function applyTheme() {
  document.body.className = "";
  document.body.classList.add(`theme-${state.profile.theme || "clean"}`);
  if (state.profile.gender) document.body.classList.add(`audience-${state.profile.gender}`);
  const accent = state.profile.accentColor || defaultAccentForTheme(state.profile.theme);
  document.documentElement.style.setProperty("--user-accent", accent);
  document.documentElement.style.setProperty("--custom-bg", state.profile.backgroundImage ? `url("${state.profile.backgroundImage}")` : "none");
}

function renderGenderOnboarding() {
  $("#genderOnboarding").classList.toggle("hidden", Boolean(state.profile.gender));
}

function selectGender(gender, fromSettings = false) {
  const wasUnset = !state.profile.gender;
  if (isDemoWardrobe(state.items)) {
    state.items = demoItemsForGender(gender).map((piece) => ({
      ...piece,
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random())
    }));
  }
  state.profile.gender = gender;
  if (wasUnset && !fromSettings) {
    const defaults = {
      female: { theme: "fresh", accent: "#98b98b" },
      male: { theme: "clean", accent: "#111111" },
      neutral: { theme: "light", accent: "#74b9ad" }
    };
    state.profile.theme = defaults[gender].theme;
    state.profile.accentColor = defaults[gender].accent;
  }
  currentLook = null;
  lookGenerationCount = 0;
  saveState();
  render();
  generateLook();
}

function defaultAccentForTheme(theme) {
  const accents = {
    fresh: "#98b98b",
    clean: "#111111",
    dopamine: "#ff8aa0",
    korean: "#b9a4cb",
    future: "#34448f",
    retro: "#9a6a3f",
    sketch: "#ed8a4b",
    light: "#74b9ad",
    magazine: "#c9ad8d",
    cute: "#ff7aa8",
  };
  return accents[theme] || accents.fresh;
}

function bindTabs() {
  $$(".tab").forEach((button) => {
    button.addEventListener("click", () => {
      $$(".tab").forEach((tab) => tab.classList.remove("active"));
      $$(".view").forEach((view) => view.classList.remove("active"));
      button.classList.add("active");
      $(`#${button.dataset.view}View`).classList.add("active");
    });
  });
}

function bindForm() {
  $("#itemCategory").addEventListener("change", (event) => {
    $("#wigFields").classList.toggle("visible", event.target.value === "假发");
    $("#accessoryFields").classList.toggle("visible", event.target.value === "配饰");
  });

  $("#photoInput").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    selectedPhoto = "";
    photoProcessing = true;
    selectedPhotoName = file.name;
    $("#photoPreview").src = objectUrl;
    $(".image-picker").classList.add("has-image");
    updateAiCard(null);
    $("#aiStatus").textContent = "正在快速识别...";
    $("#aiHint").textContent = "已先显示图片，后台压缩和识别不会阻塞操作。";

    window.requestAnimationFrame(() => {
      optimizeImageForCloset(file, objectUrl)
        .then((dataUrl) => {
          selectedPhoto = dataUrl;
          $("#photoPreview").src = dataUrl;
          classifyWardrobeImage(file, dataUrl);
        })
        .catch(() => {
          selectedPhoto = objectUrl;
          $("#aiStatus").textContent = "图片可保存，识别失败";
          $("#aiHint").textContent = "可以手动选择类别、颜色和风格。";
        })
        .finally(() => {
          photoProcessing = false;
          URL.revokeObjectURL(objectUrl);
        });
    });
  });

  $("#applyAiResult").addEventListener("click", () => {
    if (!pendingAiResult) return;
    aiSuggestionAccepted = true;
    $("#itemName").value = pendingAiResult.name;
    setSelectValue("#itemCategory", pendingAiResult.category);
    setSelectValue("#itemColor", pendingAiResult.color);
    setSelectValue("#itemStyle", pendingAiResult.style);
    setSelectValue("#itemScene", pendingAiResult.scene);
    $("#wigFields").classList.toggle("visible", pendingAiResult.category === "假发");
    $("#accessoryFields").classList.toggle("visible", pendingAiResult.category === "配饰");
    $("#wigColor").value = pendingAiResult.wigColor || "";
    $("#wigShape").value = pendingAiResult.wigShape || "";
    if (pendingAiResult.accessoryType && pendingAiResult.accessoryType !== "无") {
      setSelectValue("#accessoryType", pendingAiResult.accessoryType);
    }
  });

  $("#itemForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (photoProcessing) {
      $("#aiStatus").textContent = "图片还在处理中";
      $("#aiHint").textContent = "请稍等一秒，压缩完成后再保存。";
      return;
    }
    const category = $("#itemCategory").value;
    const newItem = item($("#itemName").value.trim(), category, $("#itemColor").value, $("#itemStyle").value, $("#itemScene").value, {
      image: selectedPhoto,
      wigColor: $("#wigColor").value.trim(),
      wigShape: $("#wigShape").value.trim(),
      accessoryType: category === "配饰" ? $("#accessoryType").value : ""
    });

    state.items.unshift(newItem);
    saveState();
    awardScore("item", newItem.id, 5, "添加衣物");
    if (aiSuggestionAccepted) awardScore("ai_accept", newItem.id, 3, "采用识别建议");
    event.target.reset();
    selectedPhoto = "";
    selectedPhotoName = "";
    pendingAiResult = null;
    photoProcessing = false;
    aiSuggestionAccepted = false;
    $("#photoPreview").removeAttribute("src");
    $(".image-picker").classList.remove("has-image");
    $("#wigFields").classList.remove("visible");
    $("#accessoryFields").classList.remove("visible");
    updateAiCard(null);
    activeFilter = category;
    render();
    switchTo(category === "配饰" ? "accessories" : "closet");
    generateLook();
  });
}

function bindSettings() {
  $("#dailyCheckin").addEventListener("click", performDailyCheckin);
  $("#genderSelect").addEventListener("change", (event) => selectGender(event.target.value, true));
  $("#zodiacSelect").addEventListener("change", (event) => {
    state.profile.zodiac = event.target.value;
    saveState();
    generateLook();
    render();
  });

  $$(".theme-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.profile.theme = card.dataset.theme;
      state.profile.accentColor = defaultAccentForTheme(state.profile.theme);
      saveState();
      render();
    });
  });

  $("#accentColor").addEventListener("input", (event) => {
    state.profile.accentColor = event.target.value;
    saveState();
    render();
  });

  $("#backgroundInput").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.profile.backgroundImage = reader.result;
      saveState();
      render();
    };
    reader.readAsDataURL(file);
  });

  $("#clearBackground").addEventListener("click", () => {
    state.profile.backgroundImage = "";
    $("#backgroundInput").value = "";
    saveState();
    render();
  });
}

function bindGenderOnboarding() {
  $$("[data-gender]").forEach((button) => {
    button.addEventListener("click", () => selectGender(button.dataset.gender));
  });
}

function bindWeather() {
  $("#updateWeather").addEventListener("click", () => {
    if (!navigator.geolocation) {
      $("#weatherHint").textContent = "当前设备不支持定位，已保留默认天气建议。";
      return;
    }

    $("#weatherTitle").textContent = "正在定位...";
    $("#weatherHint").textContent = "授权后会自动更新今日温度和穿搭建议。";
    navigator.geolocation.getCurrentPosition(
      (position) => updateWeatherByCoords(position.coords.latitude, position.coords.longitude),
      () => {
        $("#weatherTitle").textContent = "未开启定位 · 使用默认天气";
        $("#weatherHint").textContent = weatherStylingHint(state.profile.weather);
      },
      {
        enableHighAccuracy: false,
        maximumAge: 1000 * 60 * 20,
        timeout: 8000
      }
    );
  });
}

function bindScenePlanner() {
  $$(".scene-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.profile.todayScene = button.dataset.scene;
      if (button.dataset.scene !== "旅行") state.profile.tripPlan = null;
      saveState();
      renderScenePlanner();
      generateLook();
    });
  });
  $("#generateTrip").addEventListener("click", generateTripPlan);
}

function updateWeatherByCoords(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(4)}&longitude=${longitude.toFixed(4)}&current_weather=true`;
  fetch(url)
    .then((response) => response.json())
    .then((data) => {
      const current = data.current_weather;
      if (!current) throw new Error("missing weather");
      const summary = weatherCodeToText(current.weathercode);
      state.profile.weather = {
        temp: Math.round(current.temperature),
        summary,
        location: "当前位置",
        updatedAt: new Date().toISOString(),
        wind: Math.round(current.windspeed || 0),
        rain: ["有雨", "雷雨", "有雪"].includes(summary)
      };
      saveState();
      render();
      generateLook();
    })
    .catch(() => {
      $("#weatherTitle").textContent = "天气更新失败";
      $("#weatherHint").textContent = "网络不稳定时会继续使用上一次天气建议。";
    });
}

function switchTo(view) {
  const button = $(`.tab[data-view="${view}"]`);
  if (button) button.click();
}

function bindActions() {
  $("#generateLook").addEventListener("click", generateLook);
  $("#saveLook").addEventListener("click", () => {
    if (!currentLook) generateLook();
    state.savedLooks.unshift({
      ...currentLook,
      date: new Date().toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      })
    });
    awardScore("look", currentLook.id, 7, "保存穿搭");

    Object.values(currentLook.pieces).forEach((piece) => {
      if (piece) piece.used = (piece.used || 0) + 1;
    });

    saveState();
    render();
    switchTo("calendar");
  });

  $("#resetDemo").addEventListener("click", () => {
    state = {
      items: demoItemsForGender(state.profile?.gender || "female").map((piece) => ({ ...piece, id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()) })),
      savedLooks: [],
      profile: {
        zodiac: state.profile?.zodiac || "天秤座",
        theme: state.profile?.theme || "clean",
        accentColor: state.profile?.accentColor || defaultAccentForTheme(state.profile?.theme || "clean"),
        backgroundImage: state.profile?.backgroundImage || "",
        weather: state.profile?.weather || defaultWeather(),
        todayScene: state.profile?.todayScene || "学校",
        tripPlan: state.profile?.tripPlan || null,
        growth: state.profile?.growth || defaultGrowth(),
        gender: state.profile?.gender || ""
      }
    };
    activeFilter = "全部";
    saveState();
    render();
    generateLook();
  });
}

bindTabs();
bindGenderOnboarding();
bindForm();
bindSettings();
bindWeather();
bindScenePlanner();
bindActions();
render();
generateLook();
