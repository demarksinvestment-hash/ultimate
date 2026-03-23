const config = {
  youtubeEmbedUrl: "https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=0&rel=0",
  newsEmbedUrl: "https://www.youtube.com/embed/live_stream?channel=UCBi2mrWuNuyYy4gbM6fU18Q&autoplay=0",
  newsExternalUrl: "https://www.youtube.com/@ABCNews/live",
  sportsEmbedUrl: "https://sports.yahoo.com/",
  sportsExternalUrl: "https://sports.yahoo.com/",
  splitPrimaryUrl: "https://www.youtube.com/embed/live_stream?channel=UCBi2mrWuNuyYy4gbM6fU18Q&autoplay=0",
  splitSecondaryUrl: "https://www.youtube.com/embed/videoseries?list=PL8F6B0753B2CCA128",
  musicModes: {
    executive: {
      title: "Executive Mode",
      description: "Smooth jazz, neo-soul, and refined lounge vibes for executive rides.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PL8F6B0753B2CCA128",
      externalUrl: "https://music.youtube.com/search?q=smooth+jazz+playlist"
    },
    vibe: {
      title: "Vibe Mode",
      description: "Afrobeats, R&B, and chill global sounds for everyday luxury rides.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI",
      externalUrl: "https://music.youtube.com/search?q=afrobeats+r%26b+playlist"
    },
    party: {
      title: "Party Mode",
      description: "Hip hop, afrobeats hits, and high-energy mixes for nightlife and group rides.",
      embedUrl: "https://www.youtube.com/embed/videoseries?list=PLFgquLnL59amEA53azfP6qWD5F3eVQfmx",
      externalUrl: "https://music.youtube.com/search?q=hip+hop+afrobeats+mix"
    }
  },
  defaultMusicMode: "executive",
  bookUrl: "https://stylblackcar.com/",
  wifiName: "STYL-Guest",
  wifiPassword: "RideInSTYL",
  chauffeurName: "Ayo",
  vehicleName: "Cadillac Escalade",
  fallbackLocationName: "Dallas",
  weatherFallback: { temp: "--", icon: "☀️", text: "Weather unavailable" }
};

const views = {
  home: document.getElementById("homeView"),
  youtube: document.getElementById("youtubeView"),
  news: document.getElementById("newsView"),
  sports: document.getElementById("sportsView"),
  music: document.getElementById("musicView"),
  book: document.getElementById("bookView")
};

const orderedViews = ["home","youtube","news","sports","music","book"];
let currentView = "home";
let currentMusicMode = config.defaultMusicMode;
let clockIntervalId = null;
let weatherRefreshId = null;

function setActiveTopTab(id) {
  document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
  const el = document.getElementById(id);
  if (el) el.classList.add("active");
}
function showView(name, title, activeTabId, subtitle = "Swipe left or right to switch sections.") {
  Object.values(views).forEach(v => v.classList.remove("active"));
  views[name].classList.add("active");
  currentView = name;
  document.getElementById("panelTitle").textContent = title;
  document.getElementById("panelSubtitle").textContent = subtitle;
  setActiveTopTab(activeTabId);
}
function nextView(delta) {
  const idx = orderedViews.indexOf(currentView);
  const next = (idx + delta + orderedViews.length) % orderedViews.length;
  const target = orderedViews[next];
  const mapping = {
    home: ["STYL Ultra Home","homeBtn"],
    youtube: ["YouTube Lounge","youtubeBtn"],
    news: ["Watch News","newsBtn"],
    sports: ["Watch Sports","sportsBtn"],
    music: ["STYL Music","musicBtn"],
    book: ["Book Your Ride","bookBtn"]
  };
  showView(target, mapping[target][0], mapping[target][1]);
}
function setMusicMode(key) {
  currentMusicMode = key;
  const mode = config.musicModes[key];
  document.getElementById("musicModeTitle").textContent = mode.title;
  document.getElementById("musicModeCopy").textContent = mode.description;
  document.getElementById("musicFrame").src = mode.embedUrl;
  document.querySelectorAll(".music-mode-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.musicMode === key);
  });
}
function updateClock() {
  const now = new Date();
  document.getElementById("clockTime").textContent = now.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"});
  document.getElementById("clockDate").textContent = now.toLocaleDateString([], {weekday:"long", month:"long", day:"numeric"});
  const hour = now.getHours();
  let greeting = "Welcome aboard";
  let sub = "Enjoy your STYL experience.";
  if (hour < 12) { greeting = "Good morning"; sub = "Start your ride in comfort."; }
  else if (hour < 18) { greeting = "Good afternoon"; sub = "Relax and enjoy the journey."; }
  else { greeting = "Good evening"; sub = "Ride in comfort and style tonight."; }
  document.getElementById("greetingText").textContent = greeting;
  document.getElementById("greetingSub").textContent = sub;
}
function weatherCodeToText(code) {
  const map = {0:["Clear skies","☀️"],1:["Mostly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],45:["Foggy","🌫️"],48:["Foggy","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Heavy drizzle","🌧️"],56:["Freezing drizzle","🌧️"],57:["Freezing drizzle","🌧️"],61:["Light rain","🌧️"],63:["Rain","🌧️"],65:["Heavy rain","🌧️"],66:["Freezing rain","🌨️"],67:["Freezing rain","🌨️"],71:["Light snow","🌨️"],73:["Snow","🌨️"],75:["Heavy snow","❄️"],77:["Snow grains","❄️"],80:["Rain showers","🌦️"],81:["Rain showers","🌦️"],82:["Heavy showers","⛈️"],85:["Snow showers","🌨️"],86:["Heavy snow showers","❄️"],95:["Thunderstorm","⛈️"],96:["Storm with hail","⛈️"],99:["Storm with hail","⛈️"]};
  return map[code] || ["Weather unavailable","☀️"];
}
function setWeatherDisplay(temp, icon, text) {
  document.getElementById("weatherTemp").textContent = temp;
  document.getElementById("weatherIcon").textContent = icon;
  document.getElementById("weatherText").textContent = text;
}
async function fetchWeatherForPosition(latitude, longitude, locationName = "") {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&current=temperature_2m,weather_code&temperature_unit=fahrenheit`;
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("Weather request failed");
  const data = await response.json();
  const current = data.current || {};
  const temp = current.temperature_2m;
  const weatherCode = current.weather_code;
  const [textBase, icon] = weatherCodeToText(weatherCode);
  const tempText = (temp === undefined || temp === null) ? "--" : `${Math.round(temp)}°F`;
  const text = locationName ? `${textBase} · ${locationName}` : textBase;
  setWeatherDisplay(tempText, icon, text);
}
async function fetchWeatherFromIP() {
  const geoResponse = await fetch("https://ipapi.co/json/", { cache: "no-store" });
  if (!geoResponse.ok) throw new Error("IP geo failed");
  const geo = await geoResponse.json();
  if (geo.latitude == null || geo.longitude == null) throw new Error("Missing IP coords");
  const locationName = geo.city || geo.region || geo.country_name || "";
  await fetchWeatherForPosition(geo.latitude, geo.longitude, locationName);
}
async function fetchWeatherByCityFallback() {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(config.fallbackLocationName)}&count=1&language=en&format=json`;
  const response = await fetch(geoUrl, { cache: "no-store" });
  if (!response.ok) throw new Error("City geocoding failed");
  const data = await response.json();
  const result = (data.results || [])[0];
  if (!result) throw new Error("No city result");
  await fetchWeatherForPosition(result.latitude, result.longitude, result.name || config.fallbackLocationName);
}
function loadFallbackWeather() {
  const fb = config.weatherFallback;
  setWeatherDisplay(fb.temp, fb.icon, fb.text);
}
async function requestBrowserWeather() {
  if ("geolocation" in navigator) {
    const geoResult = await new Promise(resolve => {
      navigator.geolocation.getCurrentPosition(
        position => resolve({ok:true, latitude:position.coords.latitude, longitude:position.coords.longitude}),
        () => resolve({ok:false}),
        {enableHighAccuracy:false, timeout:10000, maximumAge:30*60*1000}
      );
    });
    if (geoResult.ok) {
      try { await fetchWeatherForPosition(geoResult.latitude, geoResult.longitude); return; } catch {}
    }
  }
  try { await fetchWeatherFromIP(); return; } catch {}
  try { await fetchWeatherByCityFallback(); return; } catch {}
  loadFallbackWeather();
}
function refreshCurrentView() {
  if (currentView === "youtube") document.getElementById("youtubeFrame").src = config.youtubeEmbedUrl;
  if (currentView === "news") document.getElementById("newsFrame").src = config.newsEmbedUrl;
  if (currentView === "sports") document.getElementById("sportsFrame").src = config.sportsEmbedUrl;
  if (currentView === "music") document.getElementById("musicFrame").src = config.musicModes[currentMusicMode].embedUrl;
  if (currentView === "book") document.getElementById("bookFrame").src = config.bookUrl;
}
function initSwipe() {
  const panel = document.getElementById("panelBody");
  let startX = 0;
  let startY = 0;
  panel.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].clientX;
    startY = e.changedTouches[0].clientY;
  }, {passive:true});
  panel.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) nextView(1);
      if (dx > 0) nextView(-1);
    }
  }, {passive:true});
}
function fillConfig() {
  document.getElementById("wifiName").textContent = config.wifiName;
  document.getElementById("wifiPassword").textContent = config.wifiPassword;
  document.getElementById("chauffeurName").textContent = config.chauffeurName;
  document.getElementById("vehicleName").textContent = config.vehicleName;
  document.getElementById("wifiCardName").textContent = config.wifiName;
  document.getElementById("wifiCardPass").textContent = config.wifiPassword;
  document.getElementById("driverCard").textContent = config.chauffeurName;
  document.getElementById("vehicleCard").textContent = config.vehicleName;
  document.getElementById("youtubeFrame").src = config.youtubeEmbedUrl;
  document.getElementById("newsFrame").src = config.newsEmbedUrl;
  document.getElementById("sportsFrame").src = config.sportsEmbedUrl;
  document.getElementById("bookFrame").src = config.bookUrl;
  document.getElementById("splitPrimaryFrame").src = config.splitPrimaryUrl;
  document.getElementById("splitSecondaryFrame").src = config.splitSecondaryUrl;
  setMusicMode(currentMusicMode);
  updateClock();
  requestBrowserWeather();
  if (clockIntervalId) clearInterval(clockIntervalId);
  clockIntervalId = setInterval(updateClock, 30000);
  if (weatherRefreshId) clearInterval(weatherRefreshId);
  weatherRefreshId = setInterval(requestBrowserWeather, 30 * 60 * 1000);
  setInterval(() => {
    if (currentView === "news") document.getElementById("newsFrame").src = config.newsEmbedUrl;
    if (currentView === "sports") document.getElementById("sportsFrame").src = config.sportsEmbedUrl;
  }, 8 * 60 * 1000);
}

document.getElementById("homeBtn").addEventListener("click", () => showView("home", "STYL Ultra Home", "homeBtn"));
document.getElementById("youtubeBtn").addEventListener("click", () => showView("youtube", "YouTube Lounge", "youtubeBtn"));
document.getElementById("newsBtn").addEventListener("click", () => showView("news", "Watch News", "newsBtn"));
document.getElementById("sportsBtn").addEventListener("click", () => showView("sports", "Watch Sports", "sportsBtn", "Yahoo Sports embedded inside the dashboard."));
document.getElementById("musicBtn").addEventListener("click", () => showView("music", "STYL Music", "musicBtn"));
document.getElementById("bookBtn").addEventListener("click", () => showView("book", "Book Your Ride", "bookBtn"));
document.getElementById("returnHomeBtn").addEventListener("click", () => showView("home", "STYL Ultra Home", "homeBtn"));
document.getElementById("openMusicBtn").addEventListener("click", () => window.open(config.musicModes[currentMusicMode].externalUrl, "_blank"));
document.getElementById("tryEmbeddedBtn").addEventListener("click", () => document.getElementById("sportsOverlay").classList.add("hidden"));
document.getElementById("openYahooFullBtn").addEventListener("click", () => window.open(config.sportsExternalUrl, "_blank"));
document.getElementById("splitToggleBtn").addEventListener("click", () => document.getElementById("splitPanel").classList.remove("hidden"));
document.getElementById("closeSplitBtn").addEventListener("click", () => document.getElementById("splitPanel").classList.add("hidden"));
document.getElementById("refreshMediaBtn").addEventListener("click", refreshCurrentView);

document.querySelectorAll(".music-mode-btn").forEach(btn => btn.addEventListener("click", () => setMusicMode(btn.dataset.musicMode)));

document.getElementById("openExternalBtn").addEventListener("click", () => {
  const currentTitle = document.getElementById("panelTitle").textContent;
  if (currentTitle === "YouTube Lounge") window.open("https://www.youtube.com/", "_blank");
  else if (currentTitle === "Watch News") window.open(config.newsExternalUrl, "_blank");
  else if (currentTitle === "Watch Sports") window.open(config.sportsExternalUrl, "_blank");
  else if (currentTitle === "STYL Music") window.open(config.musicModes[currentMusicMode].externalUrl, "_blank");
  else if (currentTitle === "Book Your Ride") window.open(config.bookUrl, "_blank");
  else window.open(config.bookUrl, "_blank");
});

window.addEventListener("load", function () {
  fillConfig();
  initSwipe();
  showView("home", "STYL Ultra Home", "homeBtn");
  const splash = document.getElementById("welcomeSplash");
  setTimeout(() => splash.classList.add("hide"), 2400);
  setTimeout(() => splash.style.display = "none", 3400);
});
