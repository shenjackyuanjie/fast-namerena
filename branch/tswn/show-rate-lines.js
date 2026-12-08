import { escapeHtml } from "./show-utils.js";

const left = 44, right = 327, top = 16, bottom = 136;
const densePointCount = 15;
const xFor = (round, last) => left + (right - left) * round / Math.max(1, last);
const yFor = (value, ranking, teamCount) => top + (bottom - top) * (ranking ? (value - 1) / (teamCount - 1) : (100 - value) / 100);
export const metricTitle = metric => metric === "rank" ? "排名期望" : "获胜概率";
export const roundTitle = round => round === 0 ? "开局" : `第 ${round} 回合`;

export function ratePointValue(point, index, metric) {
  if (metric === "win") return point.wins[index] * 100 / point.completed;
  const resolved = point.completed - point.unresolved;
  return resolved ? point.rankSums[index] / resolved : null;
}

export function formatMultiRate(value, metric) {
  if (value == null) return "暂无名次";
  return value.toFixed(2) + (metric === "win" ? "%" : "");
}

export function multiRateLineSvg(points, count, team, metric, teamCount, { ink, grid, line }, interactive = false) {
  const ranking = metric === "rank";
  const last = points[count - 1]?.round ?? 0;
  const ticks = ranking ? [...new Set([1, Math.round((teamCount + 1) / 2), teamCount])] : [100, 50, 0];
  const guides = ticks.map(value => {
    const y = yFor(value, ranking, teamCount);
    return `<path d="M${left} ${y}H${right}" stroke="${grid}" fill="none" stroke-dasharray="3 3"/>
      <text x="${left - 5}" y="${y + 4}" text-anchor="end">${value}${ranking ? "" : "%"}</text>`;
  }).join("");

  let segments = [];
  let active = [];
  const dots = [];
  for (let i = 0; i < count; i++) {
    const point = points[i];
    const value = ratePointValue(point, team, metric);
    if (value == null) {
      active = [];
      continue;
    }
    if (!active.length) segments.push(active);
    const x = xFor(point.round, last).toFixed(2);
    const y = yFor(value, ranking, teamCount).toFixed(2);
    active.push(`${x},${y}`);
    // 少于 15 个采样点才画普通标记；孤立点始终可见。
    dots.push({ point, value, x, y, index: i, segment: active });
  }
  const paths = segments.map(segment => `<polyline points="${segment.join(" ")}" fill="none" stroke="${line}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  const markers = dots.map(({ point, value, x, y, index, segment }) => {
    const current = index === count - 1;
    if (!current && segment.length > 1 && (count >= densePointCount || !interactive)) return "";
    const circle = `<circle cx="${x}" cy="${y}" r="${current ? 5 : 3.5}" fill="${line}" stroke="white" stroke-width="1.3"/>`;
    if (!interactive) return circle;
    const label = `${roundTitle(point.round)} · ${formatMultiRate(value, metric)}`;
    return `<g data-cursor="${point.cursor}" data-line-index="${index}" tabindex="0" role="button" aria-label="${label}"><title>${label}</title><circle cx="${x}" cy="${y}" r="9" fill="transparent"/>${circle}</g>`;
  }).join("");
  const inspected = interactive ? '<circle class="rate-multi-inspected" r="5" fill="#0856b6" stroke="white" stroke-width="1.3" visibility="hidden" pointer-events="none" aria-hidden="true"/>' : "";

  const step = Math.max(1, Math.ceil(last / 5));
  const rounds = [0];
  for (let round = step; round < last && xFor(last, last) - xFor(round, last) >= 38; round += step) rounds.push(round);
  if (last) rounds.push(last);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 168" role="${interactive ? "group" : "img"}" aria-label="${escapeHtml(metricTitle(metric))}走势，横轴为回合" font-size="11" font-family="sans-serif" fill="${ink}">
    ${guides}${paths}${markers}${inspected}${rounds.map(round => `<text x="${xFor(round, last)}" y="154" text-anchor="middle">${round}</text>`).join("")}
    </svg>`;
}

/** 密集折线按实际回合命中最近的点，避免末点的点击范围挡住前面的回合。 */
export function lineIndexAtPointer(svg, event, points, count) {
  if (!svg || !count) return null;
  const matrix = count >= densePointCount ? svg.getScreenCTM() : null;
  if (matrix) {
    const pointer = svg.createSVGPoint();
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    const pos = pointer.matrixTransform(matrix.inverse());
    if (pos.x >= left && pos.x <= right && pos.y >= top - 8 && pos.y <= bottom + 8) {
      const round = points[count - 1].round * (pos.x - left) / (right - left);
      let low = 0, high = count - 1;
      while (low < high) {
        const mid = (low + high) >>> 1;
        if (points[mid].round < round) low = mid + 1;
        else high = mid;
      }
      return low > 0 && round - points[low - 1].round < points[low].round - round ? low - 1 : low;
    }
  }
  const index = event.target.closest("[data-line-index]")?.dataset.lineIndex;
  return index === undefined ? null : Number(index);
}

export function markInspectedLinePoint(svg, round, last, value, metric, teamCount) {
  const marker = svg?.querySelector(".rate-multi-inspected");
  if (!marker) return;
  marker.setAttribute("visibility", value == null ? "hidden" : "visible");
  if (value == null) return;
  marker.setAttribute("cx", xFor(round, last));
  marker.setAttribute("cy", yFor(value, metric === "rank", teamCount));
}
