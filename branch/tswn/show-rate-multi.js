import { escapeHtml } from "./show-utils.js";
import { createRateGif } from "./show-rate-gif.js";
import { formatMultiRate as formatRate, lineIndexAtPointer, markInspectedLinePoint, metricTitle, multiRateLineSvg, ratePointValue, roundTitle } from "./show-rate-lines.js?v=20261205-line-hover";

const lineColor = "#2484e4";

/** 按输入队伍计算胜率和有名次样本的平均名次。 */
export function multiRateRows(teams, point, metric, inputOrder = false) {
  if (!point) return [];
  const rows = teams.map((members, index) => ({ members, index, value: ratePointValue(point, index, metric) }));
  if (inputOrder) return rows;
  return rows.sort((a, b) => {
    if (a.value == null) return b.value == null ? a.index - b.index : 1;
    if (b.value == null) return -1;
    return (metric === "win" ? b.value - a.value : a.value - b.value) || a.index - b.index;
  });
}

function barFraction(value, best, metric) {
  if (value == null || !best) return 0;
  return metric === "rank" ? best / value : value / best;
}

/** 从 PNG 原始像素中取最常见的非透明、非纯白颜色。 */
function iconColor(icon) {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = icon.naturalWidth;
    canvas.height = icon.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(icon, 0, 0);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const counts = new Map();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      const color = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
      if (color === 0xffffff) continue;
      counts.set(color, (counts.get(color) ?? 0) + 1);
    }
    let bestColor = 0x2484e4;
    let bestCount = 0;
    for (const [color, count] of counts) {
      if (count > bestCount) {
        bestColor = color;
        bestCount = count;
      }
    }
    return '#' + bestColor.toString(16).padStart(6, '0');
  } catch {
    return '#2484e4';
  }
}

function radarIcon(members, x, y, size, label, team) {
  if (!members[0]?.icon) return "";
  const target = team == null ? "" : ' data-team="' + team + '"';
  return '<image href="' + escapeHtml(members[0].icon) + '" x="' + (x - size / 2).toFixed(2) +
    '" y="' + (y - size / 2).toFixed(2) + '" width="' + size + '" height="' + size +
    '"' + target + ' style="image-rendering:pixelated"><title>' + escapeHtml(label) + '</title></image>';
}

/** 按输入队伍顺序绘图，当前最优值位于外圈。 */
export function multiRateRadar(rows, metric, { aliveTeams, ink = "currentColor", interactive = false } = {}) {
  const ranking = metric === "rank";
  const title = ranking ? "排名期望雷达图" : "获胜概率雷达图";
  if (!rows.length) return { svg: "", caption: title };
  if (rows[0].value == null) return { svg: "", caption: title + " · 暂无名次" };
  if (ranking && aliveTeams == null) return { svg: "", caption: title + " · 暂无存活队伍数" };

  let lowest = Infinity;
  let highest = -Infinity;
  for (const { value } of rows) {
    lowest = Math.min(lowest, value);
    highest = Math.max(highest, value);
  }
  const inner = ranking ? aliveTeams : 0;
  const outer = ranking ? lowest : highest;
  const span = ranking ? inner - outer : outer - inner;
  const centerLabel = ranking ? inner + "（存活队伍数）" : formatRate(inner, metric);
  const caption = !ranking && span === 0 ? title + " · 各队均为 0.00%"
    : title + " · 中心 " + centerLabel + "，外圈 " + formatRate(outer, metric);

  const center = 180;
  const radius = 125;
  const position = (index, distance) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / rows.length;
    return [center + Math.cos(angle) * distance, center + Math.sin(angle) * distance];
  };
  const coords = distance => rows.map((_, index) => position(index, distance).map(n => n.toFixed(2)).join(",")).join(" ");
  const grid = [0.25, 0.5, 0.75, 1].map(level =>
    '<polygon points="' + coords(radius * level) + '" fill="none" stroke="' + ink + '" stroke-opacity=".2"/>'
  ).join("");
  const spokes = rows.map((row, index) => {
    const [x, y] = position(index, radius);
    const [lx, ly] = position(index, radius + 25);
    return '<line x1="180" y1="180" x2="' + x.toFixed(2) + '" y2="' + y.toFixed(2) +
      '" stroke="' + ink + '" stroke-opacity=".2"/>' + radarIcon(row.members, lx, ly, 24, row.members[0].name, interactive ? row.index : null);
  }).join("");
  const values = rows.map(({ value }, index) => {
    // 终局中心与最优名次可能重合，最优队仍在外圈；超出刻度的其他队收在中心。
    const fraction = span <= 0 ? Number(ranking && value === outer)
      : Math.max(0, (ranking ? inner - value : value - inner) / span);
    return position(index, radius * fraction);
  });
  const polygon = values.map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2)).join(" ");
  const dots = values.map(([x, y], index) => {
    const row = rows[index];
    return radarIcon(row.members, x, y, 18, row.members[0].name + " · " + formatRate(row.value, metric), interactive ? row.index : null);
  }).join("");
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" role="img" aria-label="' + escapeHtml(caption) + '">' +
    grid + spokes + '<polygon points="' + polygon + '" fill="#2484e4" fill-opacity=".28" stroke="#2484e4" stroke-width="2.5"/>' + dots + '</svg>';
  return { svg, caption };
}

function teamNames(members) { return members.map(member => member.name).join("、"); }

function teamButton(members, index, selected) {
  const team = escapeHtml(teamNames(members));
  const pressed = selected == null ? "" : ` aria-pressed="${selected}"`;
  return `<button type="button" class="rate-multi-team" data-team="${index}" aria-label="查看 ${team} 的走势" title="${team}"${pressed}>
    <img class="rate-multi-avatar" src="${escapeHtml(members[0].icon)}" alt=""></button>`;
}

function pointSummary(point, metric) {
  return roundTitle(point.round) + (point.terminal ? " · 实战结果" : "") +
    (point.unresolved ? " · 未决 " + point.unresolved + " 场" : "") +
    (metric === "rank" ? " · 仅按已决局计算，并列按相同名次" : " · 未决局计入总场数");
}

async function decodeImage(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

function decodeSvg(svg) {
  return decodeImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
}

async function exportLine(points, team, metric, teams, theme, icon) {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 562;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = theme.paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = theme.ink;
  ctx.font = "bold 24px sans-serif";
  ctx.imageSmoothingEnabled = false;
  if (icon) ctx.drawImage(icon, 22, 16, 28, 28);
  ctx.fillText(`${teamNames(teams[team])} · ${metricTitle(metric)}走势`, 60, 38, 878);
  const svg = multiRateLineSvg(points, points.length, team, metric, teams.length, theme);
  ctx.drawImage(await decodeSvg(svg), 0, 50, 960, 474);
  ctx.font = "17px sans-serif";
  const last = points.at(-1);
  ctx.fillText(pointSummary(last, metric) + " · " + formatRate(ratePointValue(last, team, metric), metric), 22, 544, 916);
  const blob = await new Promise(resolve => canvas.toBlob(resolve));
  if (!blob) throw new Error("浏览器无法生成 PNG");
  return blob;
}

async function exportAnimation(points, teams, metric, radar, theme, icons, colors, report) {
  const canvas = document.createElement("canvas");
  const width = 480, chartHeight = radar ? 320 : 0;
  const height = 90 + chartHeight + teams.length * 32;
  const scale = Math.min(1, 1440 / height);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.scale(canvas.width / width, canvas.height / height);
  ctx.imageSmoothingEnabled = false;
  let animation;
  // 过长的对战在整个区间均匀抽帧，首尾均保留。
  const frameCount = Math.min(points.length, 120);
  for (let frame = 0; frame < frameCount; frame++) {
    const index = frameCount === 1 ? 0 : Math.round(frame * (points.length - 1) / (frameCount - 1));
    const point = points[index];
    const rows = multiRateRows(teams, point, metric, radar);
    const radarView = radar ? multiRateRadar(rows, metric, { aliveTeams: point.aliveTeams, ink: theme.ink }) : null;
    ctx.fillStyle = theme.paper;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = theme.ink;
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(radarView?.caption ?? `多方${metricTitle(metric)} · 条长以第一名为基准`, 12, 26, width - 24);
    ctx.font = "14px sans-serif";
    ctx.fillText(pointSummary(point, metric), 12, 50, width - 24);
    if (radarView?.svg) ctx.drawImage(await decodeSvg(radarView.svg), 84, 60, 312, 312);
    rows.forEach((row, i) => {
      const y = 62 + chartHeight + i * 32;
      if (icons[row.index]) ctx.drawImage(icons[row.index], 12, y, 24, 24);
      const length = 347 * barFraction(row.value, rows[0].value, metric);
      if (!radar && length > 0) {
        ctx.fillStyle = colors[row.index];
        ctx.beginPath();
        ctx.roundRect(36, y, length, 24, 5);
        ctx.fill();
      }
      ctx.fillStyle = theme.ink;
      if (radar) ctx.fillText(teamNames(row.members), 44, y + 18, 326);
      ctx.textAlign = "right";
      ctx.fillText(formatRate(row.value, metric), 468, y + 18);
      ctx.textAlign = "left";
    });
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    animation ??= createRateGif(canvas.width, canvas.height, data, colors);
    animation.addFrame(data, frame === frameCount - 1 ? 100 : 14);
    if (!report(frame + 1, frameCount)) return null;
    // 分帧让出主线程，导出时仍可操作回放与面板。
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  return animation.finish();
}

/** 多队图表随已播放的完整采样边界更新。 */
export function createMultiRateChart(host, samples, teams, seek) {
  const summary = host.querySelector(".rate-summary");
  const chart = host.querySelector(".rate-chart");
  const save = host.querySelector(".rate-save");
  chart.hidden = true;
  summary.innerHTML = '<div class="rate-multi-progress" role="status"></div>' +
    '<div class="rate-multi-modes" role="group" aria-label="多方统计方式">' +
    '<button type="button" data-mode="win" aria-pressed="true">获胜概率</button>' +
    '<button type="button" data-mode="win-line" aria-pressed="false">胜率折线</button>' +
    '<button type="button" data-mode="win-radar" aria-pressed="false">胜率雷达</button>' +
    '<button type="button" data-mode="rank" aria-pressed="false">排名期望</button>' +
    '<button type="button" data-mode="rank-line" aria-pressed="false">期望折线</button>' +
    '<button type="button" data-mode="rank-radar" aria-pressed="false">排名雷达</button></div>' +
    '<div class="rate-multi-axis"></div><div class="rate-multi-bars"></div><small class="rate-multi-note"></small>';
  const progress = summary.querySelector(".rate-multi-progress");
  const axis = summary.querySelector(".rate-multi-axis");
  const bars = summary.querySelector(".rate-multi-bars");
  const note = summary.querySelector(".rate-multi-note");
  const buttons = summary.querySelectorAll("[data-mode]");
  let mode = "win";
  let selectedTeam = 0;
  let history = [];
  let length = 0;
  let inspectedIndex = null;
  let point = null;
  let problem = "";
  let disposed = false;
  let preview = null;
  let exporting = false;
  const iconsReady = Promise.all(teams.map(team => decodeImage(team[0].icon).catch(() => null)));
  const colorsReady = iconsReady.then(icons => icons.map(iconColor));
  colorsReady.then(colors => {
    if (!disposed) colors.forEach((color, index) => bars.style.setProperty("--rate-team-" + index, color));
  });

  function updateExportButton() {
    save.disabled = !point || exporting;
    if (!exporting) save.textContent = mode.endsWith("-line") ? "导出 PNG" : "导出 GIF";
  }

  function updateNote(metric, svg) {
    const inspected = inspectedIndex === null ? null : history[inspectedIndex];
    const value = inspected ? ratePointValue(inspected, selectedTeam, metric) : null;
    markInspectedLinePoint(svg, inspected?.round, point?.round, value, metric, teams.length);
    note.textContent = inspected ? `${roundTitle(inspected.round)} · ${metricTitle(metric)} ${formatRate(value, metric)}`
      : point ? pointSummary(point, metric) : problem ? "" : "正在采样开局胜率…";
  }

  function draw() {
    const [metric, kind] = mode.split("-");
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
    updateExportButton();
    if (kind === "line") {
      const name = teamNames(teams[selectedTeam]);
      const value = point ? " · " + formatRate(ratePointValue(point, selectedTeam, metric), metric) : "";
      axis.textContent = `${name} · ${metricTitle(metric)}走势${value}`;
      const theme = { ink: "currentColor", grid: "var(--border)", line: lineColor };
      const picker = '<div class="rate-multi-picker" role="group" aria-label="选择队伍">' +
        teams.map((members, index) => teamButton(members, index, index === selectedTeam)).join("") + '</div>';
      bars.innerHTML = picker + '<div class="rate-multi-line">' + multiRateLineSvg(history, length, selectedTeam, metric, teams.length, theme, true) + '</div>';
      updateNote(metric, inspectedIndex === null ? null : bars.querySelector(".rate-multi-line svg"));
      return;
    }
    updateNote(metric);
    const radar = kind === "radar";
    const rows = multiRateRows(teams, point, metric, Boolean(radar));
    const radarView = radar ? multiRateRadar(rows, metric, { aliveTeams: point?.aliveTeams, interactive: true }) : null;
    const best = rows[0]?.value;
    axis.textContent = radarView?.caption ?? "条长以第一名为基准";
    bars.innerHTML = (radarView?.svg ? '<div class="rate-multi-radar">' + radarView.svg + '</div>' : "") + rows.map(({ members, index, value }) => {
      const formatted = formatRate(value, metric);
      if (radar) {
        const names = members.map(member => '<span class="rate-member"><img alt="" src="' +
          escapeHtml(member.icon) + '">' + escapeHtml(member.name) + '</span>').join("");
        return '<div class="rate-multi-row"><div class="rate-multi-label"><div>' + names +
          '</div><strong>' + formatted + '</strong></div></div>';
      }
      const width = barFraction(value, best, metric) * 100;
      return '<div class="rate-multi-row rate-multi-bar-row">' +
        teamButton(members, index) +
        '<div class="rate-multi-track" aria-hidden="true">' +
        '<div class="rate-multi-bar" style="width:' + width + '%;background:var(--rate-team-' + index + ',#2484e4)' +
        '"></div></div><strong>' + formatted + '</strong></div>';
    }).join("");
  }
  for (const button of buttons) {
    button.onclick = () => { mode = button.dataset.mode; inspectedIndex = null; draw(); };
  }
  bars.onpointermove = event => {
    if (!mode.endsWith("-line")) return;
    const svg = event.target.closest(".rate-multi-line svg");
    const index = lineIndexAtPointer(svg, event, history, length);
    if (index === inspectedIndex) return;
    inspectedIndex = index;
    updateNote(mode.split("-")[0], svg ?? bars.querySelector(".rate-multi-line svg"));
  };
  bars.onpointerleave = () => {
    if (inspectedIndex === null) return;
    inspectedIndex = null;
    updateNote(mode.split("-")[0], bars.querySelector(".rate-multi-line svg"));
  };
  bars.onclick = event => {
    const team = event.target.closest("[data-team]");
    if (team) {
      selectedTeam = Number(team.dataset.team);
      mode = mode.split("-")[0] + "-line";
      inspectedIndex = null;
      draw();
      bars.querySelector(`[data-team="${selectedTeam}"]`)?.focus({ preventScroll: true });
    } else if (mode.endsWith("-line")) {
      const svg = event.target.closest(".rate-multi-line svg");
      const index = event.detail ? lineIndexAtPointer(svg, event, history, length) : null;
      const cursor = index === null ? event.target.closest("[data-cursor]")?.dataset.cursor : history[index].cursor;
      if (cursor != null) seek(Number(cursor));
    }
  };
  bars.onkeydown = event => {
    if (!["Enter", " "].includes(event.key)) return;
    const marker = event.target.closest("[data-cursor]");
    if (!marker) return;
    event.preventDefault();
    seek(Number(marker.dataset.cursor));
  };

  save.onclick = async () => {
    if (!point || exporting) return;
    const [metric, kind] = mode.split("-");
    const line = kind === "line";
    const radar = kind === "radar";
    const team = selectedTeam;
    const points = history.slice(0, length);
    const format = line ? "PNG" : "GIF";
    exporting = true;
    updateExportButton();
    save.textContent = "正在导出…";
    try {
      const css = getComputedStyle(host);
      const theme = { ink: css.color, paper: css.getPropertyValue("--paper").trim(), grid: css.getPropertyValue("--border").trim(), line: lineColor };
      const icons = await iconsReady;
      if (disposed) return;
      const blob = line ? await exportLine(points, team, metric, teams, theme, icons[team])
        : await exportAnimation(points, teams, metric, radar, theme, icons, await colorsReady, (frame, total) => {
          if (disposed) return false;
          save.textContent = `导出 GIF ${Math.floor(frame * 100 / total)}%`;
          return true;
        });
      if (disposed || !blob) return;
      const url = URL.createObjectURL(blob);
      const filename = `${metricTitle(metric)}${line ? "折线图.png" : radar ? "雷达图.gif" : "条形图.gif"}`;
      if (matchMedia("(any-pointer: coarse)").matches || navigator.maxTouchPoints > 0) {
        const dialog = document.querySelector("#rateExport");
        const image = dialog.querySelector("img");
        const link = dialog.querySelector("a");
        preview?.();
        const oldFilename = link.download;
        const oldLabel = link.textContent;
        link.download = filename;
        link.textContent = `下载 ${format}`;
        image.src = link.href = url;
        preview = () => {
          dialog.removeEventListener("close", preview);
          image.removeAttribute("src");
          link.removeAttribute("href");
          link.download = oldFilename;
          link.textContent = oldLabel;
          URL.revokeObjectURL(url);
          preview = null;
        };
        dialog.addEventListener("close", preview);
        if (!dialog.open) dialog.showModal();
      } else {
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      }
    } catch (error) {
      if (!disposed) progress.textContent = "导出失败 · " + error.message;
    } finally {
      exporting = false;
      if (!disposed) updateExportButton();
    }
  };

  return {
    render(points, count, error, pending) {
      const previous = point;
      const previousProblem = problem;
      const historyChanged = history !== points || length !== count;
      if (history !== points || (inspectedIndex !== null && inspectedIndex >= count)) inspectedIndex = null;
      history = points;
      length = count;
      point = points[count - 1] ?? null;
      problem = error;
      const completed = pending?.completed ?? point?.completed ?? 0;
      progress.textContent = error || (point?.terminal && !pending ? "实战结果" :
        Math.floor(completed * 100 / samples) + "% · " + completed.toLocaleString() + " / " + samples.toLocaleString() + " 场");
      if (historyChanged || previous !== point || previousProblem !== problem || !axis.textContent) draw();
    },
    dispose() {
      disposed = true;
      if (preview) {
        document.querySelector("#rateExport").close();
        preview?.();
      }
      for (const button of buttons) button.onclick = null;
      save.onclick = null;
      save.textContent = "导出 PNG";
      bars.onclick = bars.onkeydown = bars.onpointermove = bars.onpointerleave = null;
      summary.replaceChildren();
      chart.hidden = false;
    },
  };
}
