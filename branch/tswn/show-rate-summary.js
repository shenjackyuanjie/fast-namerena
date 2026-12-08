import { escapeHtml, iconSrc } from "./show-utils.js";

/** 胜场数组按输入组排序，名单和坐标轴头像也必须沿用这个顺序。 */
export function rateTeams(players, display) {
  const groups = [...new Set(players.map(p => p.input_team_index))].sort((a, b) => a - b);
  if (groups.length < 2 || groups.some((group, index) => group !== index)) return [];
  return groups.map(group => players.filter(p => p.input_team_index === group).map(player => {
    const state = display.state(player);
    const key = state.icon_key ?? state.id_name ?? ("#" + state.id);
    return { name: player.id_name ?? state.display_name, icon: iconSrc(display.iconBase64.get(key)) };
  }));
}

/** KODU16 的成员名单和红黄绿胜率徽标；只有完整采样点可以更新徽标。 */
export function createRateSummary(host, teams, samples) {
  const rows = teams.map(team => {
    const members = team.map(p => '<span class="rate-member" title="' + escapeHtml(p.name) + '">' +
      (p.icon ? '<img alt="" src="' + escapeHtml(p.icon) + '">' : '') + escapeHtml(p.name) + '</span>').join("");
    return '<div class="rate-team"><div>' + members + '</div><strong class="rate-value is-pending">等待测算</strong></div>';
  });
  host.innerHTML = '<div class="rate-progress" title="当前回合的采样完成进度"></div>' + rows.join("") + '<small hidden></small>';
  const progress = host.querySelector(".rate-progress");
  const badges = host.querySelectorAll(".rate-value");
  const unresolved = host.querySelector("small");
  let previous;
  return (point, pending, error) => {
    const total = point?.counts.reduce((a, b) => a + b, 0) ?? 0;
    const completed = pending?.counts.reduce((a, b) => a + b, 0) ?? 0;
    if (point?.terminal) progress.textContent = "实战结果";
    else if (pending) progress.textContent = `${Math.floor(100 * completed / samples)}% · ${completed.toLocaleString()} / ${samples.toLocaleString()} 场`;
    else if (point) progress.textContent = `100% · ${total.toLocaleString()} 场`;
    else progress.textContent = error ? "" : `0% · 0 / ${samples.toLocaleString()} 场`;
    if (point === previous) return;
    previous = point;
    badges.forEach((badge, group) => {
      badge.classList.toggle("is-pending", !point);
      if (point) {
        const percent = point.counts[group] * 100 / total;
        badge.textContent = percent.toFixed(2) + "%";
        badge.style.setProperty("--rate-hue", (percent * 1.2).toFixed(2));
      } else {
        badge.textContent = "等待测算";
        badge.style.removeProperty("--rate-hue");
      }
    });
    const undecided = point?.counts[teams.length];
    unresolved.hidden = !undecided;
    unresolved.textContent = unresolved.hidden ? "" : `未决 ${undecided} 场（计入总场数）`;
  };
}
