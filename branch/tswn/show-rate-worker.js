import { formatError } from "./show-utils.js";

function sampleBoundary(session, frameIndex, round, samples, teamCount) {
  const terminal = session.is_done();
  // 终局的胜负已经确定，一次查询即可得到结论；在界面上明确标为实战结果。
  const total = terminal ? 1 : samples;
  if (teamCount > 2) {
    const wins = Array(teamCount).fill(0);
    const rankSums = Array(teamCount).fill(0);
    let unresolved = 0;
    let reportedAt = 0;
    for (let start = 0; start < total;) {
      const count = Math.min(32, total - start);
      const batch = session.current_rank_batch(start, count);
      unresolved += batch[0];
      for (let team = 0; team < teamCount; team++) {
        wins[team] += batch[1 + team * teamCount];
        for (let rank = 0; rank < teamCount; rank++) {
          rankSums[team] += batch[1 + team * teamCount + rank] * (rank + 1);
        }
      }
      start += count;
      const done = start === total;
      const now = performance.now();
      if (start === count || done || now - reportedAt >= 200) {
        self.postMessage({ frameIndex, round, wins, rankSums, unresolved, completed: start, done, terminal });
        reportedAt = now;
      }
    }
    return;
  }
  const counts = [0, 0, 0];
  let reportedAt = 0;
  for (let start = 0; start < total;) {
    const count = Math.min(32, total - start);
    const batch = session.current_win_rate_batch(start, count);
    for (let i = 0; i < counts.length; i++) counts[i] += batch[i];
    start += count;
    const done = start === total;
    const now = performance.now();
    if (start === count || done || now - reportedAt >= 200) {
      self.postMessage({ frameIndex, round, counts, done, terminal });
      reportedAt = now;
    }
  }
}

// 两个会话沿用同一输入、seed 和选项；Worker 推进和采样不等待播放端。
self.onmessage = async ({ data }) => {
  self.onmessage = null;
  let session;
  try {
    const api = await import(data.wasmFiles.moduleUrl);
    await api.default({ module_or_path: data.wasmFiles.wasmUrl });
    const { samples, teamCount = 2 } = data;
    if (!Number.isInteger(samples) || samples < 1 || samples > api.BattleSession.state_rate_max_samples()) {
      throw new Error("每回合采样场数超出范围");
    }
    session = new api.BattleSession(data.rawInput, data.sessionOptions);
    if (teamCount > 2) session.enable_rank_tracking();
    sampleBoundary(session, -1, 0, samples, teamCount);
    while (!session.is_done()) {
      const frame = session.next_frame();
      if (frame == null) {
        if (!session.is_done()) throw new Error("胜率会话未到终局却无法继续推进");
        break;
      }
      sampleBoundary(session, frame.frame_index, frame.round_index + 1, samples, teamCount);
    }
    self.postMessage({ complete: true });
  } catch (error) {
    self.postMessage({ error: formatError(error) });
  } finally {
    session?.free();
    self.close();
  }
};
