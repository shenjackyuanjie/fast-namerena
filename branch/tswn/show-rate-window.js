/** 沿用 KODU16 的浮窗交互。移动端用战报区域作边界，给底部播放按钮留出空间。 */
export function setupRateWindow(panel) {
  const stage = panel.parentElement;
  const header = panel.querySelector(".rate-window-header");
  const handle = panel.querySelector(".rate-window-resize");
  const collapse = panel.querySelector(".rate-collapse");
  const content = panel.querySelector(".rate-window-content");
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let drag = null;
  let draggedTitle = false;

  function place(x, y, w, h) {
    const maxWidth = Math.max(1, stage.clientWidth - 16);
    const maxHeight = Math.max(1, stage.clientHeight - 16);
    const width = clamp(w, Math.min(280, maxWidth), maxWidth);
    const height = clamp(h, Math.min(180, maxHeight), maxHeight);
    Object.assign(panel.style, {
      left: clamp(x, 8, stage.clientWidth - width - 8) + "px",
      top: clamp(y, 8, stage.clientHeight - (content.hidden ? header.offsetHeight + 2 : height) - 8) + "px",
      bottom: "auto",
      width: width + "px",
      height: height + "px",
    });
  }
  function fit() {
    if (!panel.hidden && panel.style.top)
      place(panel.offsetLeft, panel.offsetTop, panel.offsetWidth, parseFloat(panel.style.height));
  }
  collapse.addEventListener("click", () => {
    if (draggedTitle) { draggedTitle = false; return; }
    content.hidden = !content.hidden;
    collapse.title = content.hidden ? "展开胜率面板" : "收起胜率面板";
    collapse.setAttribute("aria-expanded", String(!content.hidden));
    panel.classList.toggle("is-collapsed", content.hidden);
    fit();
  });
  header.querySelector(".rate-window-reset").addEventListener("click", () => panel.removeAttribute("style"));
  for (const element of [header, handle]) {
    element.addEventListener("pointerdown", event => {
      const button = event.target.closest("button");
      if (drag || event.button !== 0 || (button && button !== collapse)) return;
      draggedTitle = false;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: panel.offsetLeft,
        top: panel.offsetTop, width: panel.offsetWidth, height: parseFloat(panel.style.height) || panel.offsetHeight };
      (button || element).setPointerCapture(event.pointerId);
      if (!button) event.preventDefault();
    });
    element.addEventListener("pointermove", event => {
      if (drag?.id !== event.pointerId) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (collapse.hasPointerCapture(event.pointerId)) {
        if (!draggedTitle && Math.hypot(dx, dy) < 4) return;
        draggedTitle = true;
      }
      if (element === handle) {
        place(drag.left, drag.top, drag.width + dx, drag.height + dy);
      } else {
        place(drag.left + dx, drag.top + dy, drag.width, drag.height);
      }
    });
    element.addEventListener("lostpointercapture", event => { if (drag?.id === event.pointerId) drag = null; });
  }
  new ResizeObserver(fit).observe(stage);
  return fit;
}
