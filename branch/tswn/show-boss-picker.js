/** 四列 Boss 下拉表；隐藏 select 保留原有挑战参数与单选语义。 */
export function setupBossPicker(select, toggle, loadIcon) {
  // 来源：KODU16（614e7d78）。
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "boss-picker-trigger";
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  const previewIcon = document.createElement("img");
  previewIcon.alt = "";
  previewIcon.width = previewIcon.height = 24;
  const previewName = document.createElement("span");
  const arrow = document.createElement("span");
  arrow.textContent = "▾";
  arrow.className = "boss-picker-arrow";
  arrow.setAttribute("aria-hidden", "true");
  trigger.append(previewIcon, previewName, arrow);
  const list = document.createElement("div");
  list.className = "boss-choice-list";
  list.id = "bossChoiceList";
  list.hidden = true;
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-label", "挑战 Boss");
  trigger.setAttribute("aria-controls", list.id);
  select.hidden = true;
  select.insertAdjacentElement("afterend", trigger);
  // 弹层放到 body，避免右侧滚动栏裁掉向左展开的四列表格。
  document.body.append(list);
  const buttons = [...select.options].map(option => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "boss-choice";
    button.setAttribute("role", "option");
    button.dataset.boss = option.value;
    button.title = option.value + "@!";
    const icon = document.createElement("img");
    icon.alt = "";
    icon.width = icon.height = 24;
    const label = document.createElement("span");
    label.textContent = option.textContent;
    button.append(icon, label);
    button.addEventListener("click", () => {
      select.value = option.value;
      select.dispatchEvent(new Event("change", {bubbles:true}));
      close();
      trigger.focus();
    });
    list.append(button);
    return button;
  });
  // 第一次使用时读取图标，普通回放无需预渲染整个列表。
  function loadButtonIcon(button) {
    if (button.dataset.iconRequested) return;
    button.dataset.iconRequested = "true";
    const icon = button.querySelector("img");
    const name = button.dataset.boss;
    Promise.resolve().then(() => loadIcon(name)).then(url => {
      if (url) icon.src = url;
      if (select.value === name) sync();
    }).catch(() => { icon.hidden = true; });
  }
  function close() {
    list.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  }
  function position() {
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(520, Math.max(0, window.innerWidth - 24));
    list.style.width = width + "px";
    list.style.left = Math.max(12, Math.min(rect.right-width, window.innerWidth-width-12)) + "px";
    list.style.top = Math.max(12, Math.min(rect.bottom+6, window.innerHeight-180)) + "px";
    list.style.maxHeight = Math.max(100, window.innerHeight-parseFloat(list.style.top)-12) + "px";
  }
  function open() {
    if (!toggle.checked) return;
    buttons.forEach(loadButtonIcon);
    position();
    list.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
  }
  function sync() {
    select.disabled = !toggle.checked;
    trigger.disabled = !toggle.checked;
    const selected = buttons.find(button => button.dataset.boss === select.value);
    if (toggle.checked && selected) loadButtonIcon(selected);
    previewName.textContent = select.selectedOptions[0]?.textContent ?? "选择 Boss";
    trigger.title = select.value + "@!";
    const selectedSrc = selected?.querySelector("img")?.getAttribute("src");
    if (selectedSrc) {
      previewIcon.src = selectedSrc;
      previewIcon.hidden = false;
    } else previewIcon.hidden = true;
    for (const button of buttons) {
      button.disabled = !toggle.checked;
      button.setAttribute("aria-selected", String(button.dataset.boss === select.value));
    }
    if (!toggle.checked) close();
  }
  trigger.addEventListener("click", () => list.hidden ? open() : close());
  trigger.addEventListener("keydown", event => {
    if (event.key === "Escape" && !list.hidden) {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    open();
    buttons.find(button => button.dataset.boss === select.value)?.focus();
  });
  list.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      close(); trigger.focus(); return;
    }
    const current = buttons.indexOf(document.activeElement);
    if (current < 0 || !["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
    event.preventDefault();
    const columns = getComputedStyle(list).gridTemplateColumns.split(" ").length;
    const offsets = {ArrowUp:-columns,ArrowDown:columns,ArrowLeft:-1,ArrowRight:1};
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length-1 :
      Math.max(0, Math.min(buttons.length-1, current+offsets[event.key]));
    buttons[next]?.focus();
  });
  document.addEventListener("pointerdown", event => {
    if (!trigger.contains(event.target) && !list.contains(event.target)) close();
  });
  window.addEventListener("resize", close);
  document.addEventListener("scroll", event => {
    // 日志自动滚动不应打断选择；只有选择器自身祖先滚动时才关闭。
    if (event.target !== list && event.target.contains?.(trigger)) close();
  }, true);
  toggle.addEventListener("change", sync);
  select.addEventListener("change", sync);
  sync();
  return {element:list, trigger, sync, close};
}
