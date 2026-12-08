// 点 0 是开局，点 n 对应第 n 个可见帧的末尾。空回合只影响横轴。
export function revealedFrames(frames, cursor) {
  if (cursor === 0) return 0;
  let left = 0;
  let right = frames.length;
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (frames[mid].end <= cursor) left = mid + 1;
    else right = mid;
  }
  return left;
}

/** Worker 独立跑完整场，播放游标只决定哪些已算完的结果可见。 */
export function startLiveRate(source, samples, worker, render) {
  const points = [];
  let frames = [];
  let visible = 0;
  let linked = 0;
  let pending = null;
  let workerStopped = false;
  let disposed = false;
  let error = "";

  function draw() {
    const count = Math.min(visible + 1, points.length);
    // 后台结果可能早于回放帧到达，等该帧可见后再绑定游标和队伍状态。
    for (; linked < count; linked++) {
      const point = points[linked];
      const frame = frames[linked - 1];
      if (linked > 0 && frame?.frame.round_index !== point.round - 1) {
        points.length = linked;
        fail("胜率会话与播放回合不一致");
        break;
      }
      point.cursor = frame?.end ?? 0;
      if (source.teamCount > 2) {
        const states = frame ? frame.frame.states : source.initialStates;
        point.aliveTeams = new Set(states.filter(state => state.alive).map(state => state.team_index)).size;
      }
    }
    render(points, Math.min(count, linked), error, pending && pending.frameIndex < visible ? pending : null);
  }
  function stopWorker() {
    if (workerStopped) return;
    workerStopped = true;
    worker.terminate();
  }
  function fail(message) {
    error = message;
    pending = null;
    stopWorker();
  }
  worker.onerror = event => {
    if (workerStopped) return;
    fail(event.message || "胜率 Worker 运行失败");
    draw();
  };
  worker.onmessage = ({ data }) => {
    if (workerStopped) return;
    if (data.complete) { stopWorker(); return; }
    if (data.error || data.frameIndex !== points.length - 1) {
      fail(data.error || "胜率采样边界错位");
      draw();
      return;
    }
    // 分批报告只更新场数。采样完成后才把该回合写入可回看、可导出的节点历史。
    if (data.done) {
      points.push(data);
      pending = null;
    } else {
      pending = data;
    }
    if (data.frameIndex < visible) draw();
  };
  draw();
  worker.postMessage({ frameIndex: -1, rawInput: source.raw_input, sessionOptions: source.sessionOptions, wasmFiles: source.wasmFiles, samples,
    ...(source.teamCount > 2 ? { teamCount: source.teamCount } : {}) });
  return {
    dispose() {
      disposed = true;
      stopWorker();
    },
    seek(plan, cursor) {
      if (disposed) return;
      frames = plan.frames;
      const next = revealedFrames(frames, cursor);
      if (next !== visible) {
        visible = next;
        draw();
      }
    },
  };
}
