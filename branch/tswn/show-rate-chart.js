import { escapeHtml } from "./show-utils.js";
import { createRateSummary } from "./show-rate-summary.js";

const WIDTH = 340;
const HEIGHT = 168;
const LINE_WIDTH = 258;
const sum = counts => counts.reduce((a, b) => a + b, 0);
const percent = (point, i) => point.counts[i] * 100 / sum(point.counts);
const roundLabel = round => round === 0 ? "开局" : `第 ${round} 回合`;

function describe(point) {
  const rates = ["第一组", "第二组"].map((name, i) => `${name} ${percent(point, i).toFixed(2)}%`);
  if (point.counts[2]) rates.push(`未决 ${percent(point, 2).toFixed(2)}%`);
  if (point.terminal) rates.push("实战结果");
  return [roundLabel(point.round), ...rates].join(" · ");
}

const y = point => 26 + (100 - percent(point, 0)) * 1.12;
const x = (round, last) => 67 + LINE_WIDTH * round / Math.max(1, last);

function accessibleLabel(point, samples) {
  return point.terminal ? describe(point) : `${describe(point)} · ${sum(point.counts)}/${samples} 场`;
}

function roundTicks(last) {
  const target = Math.max(1, last / 6);
  const power = 10 ** Math.floor(Math.log10(target));
  const step = [1, 2, 5, 10].find(unit => unit * power >= target) * power;
  const rounds = [0];
  for (let round = step; x(last, last) - x(round, last) >= 40; round += step) rounds.push(round);
  if (last > 0) rounds.push(last);
  return rounds.map(round => `<text x="${x(round, last)}" y="158" text-anchor="middle">${round}</text>`).join("");
}

function marker(point, last, line, samples) {
  const label = describe(point);
  const pos = `cx="${x(point.round, last)}" cy="${y(point)}"`;
  const current = point.round === last;
  return `<g class="rate-chart-node${current ? " is-current" : ""}" data-cursor="${point.cursor}" tabindex="0" role="button" aria-label="${accessibleLabel(point, samples)}"><title>${label}</title><circle ${pos} r="11" class="rate-chart-hit"/><circle ${pos} r="3.5" class="rate-chart-dot" fill="${line}"/></g>`;
}

// 折线保留每个顶点。用真实回合做内部坐标，只需改变视口即可缩放整条历史。
export function chartSvg(points, samples, { ink, line, paper, grid = ink }, interactive, icons = []) {
  const last = points.at(-1)?.round ?? 0;
  const coords = points.map(p => `${p.round},${y(p)}`).join(" ");
  const nodes = interactive ? points.map(p => marker(p, last, line, samples)).join("") :
    (points.length ? `<circle cx="${x(last, last)}" cy="${y(points.at(-1))}" r="3" fill="${line}"/>` : "");
  const axisIcon = (i, top) => icons[i] ? `<image href="${escapeHtml(icons[i])}" x="0" y="${top}" width="20" height="20" image-rendering="pixelated"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="group" aria-label="第一组胜率走势，横轴为引擎回合" font-size="11" fill="${ink}">
    <rect width="100%" height="100%" fill="${paper}"/>
    ${axisIcon(0,16)}<text x="24" y="30">100%</text>${axisIcon(1,128)}<text x="24" y="142">0%</text>
    <text x="24" y="86">50%</text><path d="M65 26H330 M65 82H330 M65 138H330" stroke="${grid}" fill="none" stroke-dasharray="3 3"/>
    <svg class="rate-series" x="67" width="${LINE_WIDTH}" height="${HEIGHT}" viewBox="0 0 ${Math.max(1, last)} ${HEIGHT}" preserveAspectRatio="none" overflow="visible">
      <polyline fill="none" stroke="${line}" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${coords}"/>
    </svg>
    <g class="rate-markers">${nodes}</g><g class="rate-ticks">${roundTicks(last)}</g>
    </svg>`;
}

export function createRateChart(host, samples, seek, teams = []) {
  const plot = host.querySelector(".rate-plot");
  const caption = host.querySelector(".rate-caption");
  const save = host.querySelector(".rate-save");
  const slider = host.querySelector(".rate-chart-nav input");
  const follow = host.querySelector(".rate-follow");
  const range = host.querySelector(".rate-chart-window");
  const updateSummary = createRateSummary(host.querySelector(".rate-summary"), teams, samples);
  const icons = teams.map(team => team[0]?.icon);
  let history = [];
  let length = 0;
  let error = "";
  let latestLabel = "";
  let pending = null;
  let inspectedLabel = "";
  let disposed = false;
  let preview = null;
  const lineColor = "#2484e4";
  plot.innerHTML = chartSvg([], samples, { ink: "currentColor", paper: "transparent", line: lineColor, grid: "var(--border)" }, true, icons);
  const svg = plot.firstElementChild;
  const series = svg.querySelector(".rate-series");
  const vertices = series.querySelector("polyline").points;
  const markers = svg.querySelector(".rate-markers");
  const ticks = svg.querySelector(".rate-ticks");
  let selected = 0;
  let manual = null;
  // 采样点达到 15 个时保留完整折线，用一个活动标记查看任一回合。
  const dense = () => length >= 15;

  const colors = () => {
    const css = getComputedStyle(host);
    return { ink: css.color, paper: css.getPropertyValue("--paper").trim(), line: lineColor, grid: css.getPropertyValue("--border").trim() };
  };
  function updateCaption() {
    const progress = pending
      ? `正在采样${roundLabel(pending.round)} · ${sum(pending.counts)}/${samples} 场` : "";
    caption.textContent = error || inspectedLabel || (manual !== null ? describe(history[manual]) : progress || latestLabel);
  }
  function updateRange() {
    slider.max = String(Math.max(0, length - 1));
    slider.disabled = length < 2;
    slider.value = String(manual ?? Math.max(0, length - 1));
    follow.disabled = !length;
    range.textContent = length ? `第 0–${history[length - 1].round} 回合 · ${manual === null ? "跟随回放" : "浏览历史"}` : "等待开局胜率";
  }
  function draw() {
    save.disabled = length === 0;
    const last = history[length - 1];
    const round = last?.round ?? 0;
    while (vertices.numberOfItems > length) vertices.removeItem(vertices.numberOfItems - 1);
    for (let index = vertices.numberOfItems; index < length; index++) {
      const vertex = svg.createSVGPoint();
      vertex.x = history[index].round;
      vertex.y = y(history[index]);
      vertices.appendItem(vertex);
    }
    series.setAttribute("viewBox", `0 0 ${Math.max(1, round)} ${HEIGHT}`);
    ticks.innerHTML = roundTicks(round);
    selected = Math.max(0, length - 1);
    const dots = dense() ? [last] : history.slice(0, length);
    markers.innerHTML = dots.map(p => marker(p, round, lineColor, samples)).join("");
    latestLabel = last ? describe(last) : "正在采样开局胜率…";
    inspectedLabel = "";
    if (manual !== null) selectPoint(manual);
    updateRange();
    updateCaption();
  }
  slider.oninput = () => {
    manual = Number(slider.value);
    selectPoint(manual);
    updateRange();
  };
  follow.onclick = () => {
    manual = null;
    selectPoint(length - 1);
    inspectedLabel = "";
    updateRange();
    updateCaption();
  };
  const nodeFrom = event => event.target.closest("[data-cursor]");
  function selectPoint(index) {
    selected = index;
    const point = history[index];
    const last = history[length - 1].round;
    if (!dense()) {
      markers.querySelector(".is-current")?.classList.remove("is-current");
      markers.children[index].classList.add("is-current");
      inspectedLabel = describe(point);
      updateCaption();
      return;
    }
    const dot = markers.firstElementChild;
    dot.dataset.cursor = String(point.cursor);
    inspectedLabel = describe(point);
    dot.setAttribute("aria-label", accessibleLabel(point, samples));
    dot.querySelector("title").textContent = inspectedLabel;
    for (const circle of dot.querySelectorAll("circle")) {
      circle.setAttribute("cx", x(point.round, last));
      circle.setAttribute("cy", y(point));
    }
    updateCaption();
  }
  function pointAtPointer(event) {
    // 浏览器把屏幕像素换回 SVG 坐标，浮窗缩放和手机触屏使用同一套命中规则。
    const local = new DOMPoint(event.clientX, event.clientY).matrixTransform(series.getScreenCTM().inverse());
    const round = local.x;
    const last = history[length - 1].round;
    const margin = last * 11 / LINE_WIDTH;
    if (round < -margin || round > last + margin || local.y < 15 || local.y > 149) return null;
    let low = 0, high = length - 1;
    while (low < high) {
      const mid = (low + high) >>> 1;
      if (history[mid].round < round) low = mid + 1;
      else high = mid;
    }
    return low > 0 && round - history[low - 1].round < history[low].round - round ? low - 1 : low;
  }
  plot.onpointermove = event => {
    if (!dense()) return;
    const index = pointAtPointer(event);
    if (index !== null && index !== selected) selectPoint(index);
  };
  function inspect(event) {
    const node = nodeFrom(event);
    if (node) {
      inspectedLabel = node.querySelector("title").textContent;
      updateCaption();
    }
  }
  plot.onpointerover = plot.onfocusin = inspect;
  plot.onpointerleave = plot.onfocusout = () => {
    if (length && selected !== (manual ?? length - 1)) selectPoint(manual ?? length - 1);
    inspectedLabel = "";
    updateCaption();
  };
  plot.onclick = event => {
    const node = nodeFrom(event);
    if (dense() && event.detail) {
      const index = pointAtPointer(event);
      if (index !== null) seek(history[index].cursor);
    } else if (node) seek(Number(node.dataset.cursor));
  };
  plot.onkeydown = event => {
    if (dense() && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (event.key === "Home") selectPoint(0);
      else if (event.key === "End") selectPoint(length - 1);
      else selectPoint(Math.max(0, Math.min(length - 1, selected + (event.key === "ArrowLeft" ? -1 : 1))));
      return;
    }
    if (nodeFrom(event) && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      plot.onclick(event);
    }
  };
  save.onclick = async () => {
    // 导出点击时已经完成且已播放到的节点。
    const points = history.slice(0, length);
    if (!points.length) return;
    try {
      const theme = colors();
      const svg = chartSvg(points, samples, theme, false, icons);
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 470;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = theme.paper;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = theme.ink;
      ctx.font = "bold 22px sans-serif";
      ctx.fillText("第一队实时胜率", 22, 30);
      ctx.drawImage(img, 0, 37, 960, 386);
      ctx.font = "18px sans-serif";
      ctx.fillText(describe(points.at(-1)), 22, 450);
      const blob = await new Promise(resolve => canvas.toBlob(resolve));
      if (!blob) throw new Error("浏览器无法生成 PNG");
      if (disposed) return;
      const url = URL.createObjectURL(blob);
      if (matchMedia("(any-pointer: coarse)").matches || navigator.maxTouchPoints > 0) {
        const dialog = document.querySelector("#rateExport");
        const image = dialog.querySelector("img");
        const link = dialog.querySelector("a");
        preview?.();
        image.src = link.href = url;
        preview = () => {
          dialog.removeEventListener("close", preview);
          image.removeAttribute("src");
          link.removeAttribute("href");
          URL.revokeObjectURL(url);
          preview = null;
        };
        dialog.addEventListener("close", preview);
        dialog.showModal();
        return;
      }
      const a = document.createElement("a");
      a.href = url;
      a.download = "实时胜率.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) { if (!disposed) caption.textContent = `导出失败 · ${e.message}`; }
  };
  return {
    render(points, count, problem, progress) {
      const pointsChanged = history !== points || length !== count;
      if (history !== points || count < length) manual = null;
      if (history !== points) vertices.clear();
      history = points;
      length = count;
      error = problem;
      pending = progress;
      updateSummary(history[length - 1], pending, error);
      if (pointsChanged) draw();
      else updateCaption();
    },
    dispose() {
      disposed = true;
      if (preview) {
        document.querySelector("#rateExport").close();
        preview();
      }
      history = [];
      plot.replaceChildren();
      slider.oninput = follow.onclick = save.onclick = null;
      plot.onpointermove = plot.onpointerover = plot.onpointerleave = plot.onfocusin = plot.onfocusout = plot.onclick = plot.onkeydown = null;
    },
  };
}
