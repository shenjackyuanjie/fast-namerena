# tswn_wasm 示例

本目录提供 `tswn_wasm` 的浏览器示例页面。

## Streaming 结构

- `show-stream.js`：observer、完整 canonical history、最多 2 帧的预取和 source 生命周期。
- `show-display.js`：昵称派生、统一多人队伍头像并缓存图标；不修改原始 DTO。
- `show-metrics.js`：TTIS / TTFE、拉帧和渲染计时；`?perf=1` 才输出统计。
- `show.js` / `show-replay.js`：可增长的播放计划、暂停/单步/历史检查点/重播。
- `show-theme-compat.js`：原生主题声明与 Dark Reader 注入提醒，不参与战斗和播放状态。
- `show.css`：样式入口，按原始层叠顺序导入 `show-base.css`、`show-players.css`、`show-replay.css`、`show-panels.css`。

前端回归测试位于源码仓库的 `crates/tswn_wasm/tests/`，不随示例分发。在仓库根目录执行 `bun test ./crates/tswn_wasm/tests` 或 `node --test crates/tswn_wasm/tests/show-*.test.mjs`；页面行为测试和浏览器基线命令见 [性能基线](../../../docs/perf/reports/web-streaming-baseline.md)。

## 示例一览

### `demo.html` — 快速功能验证

- 提供输入区、战斗控制区和胜率控制区。
- 使用 `fight_summary()` 获取摘要，通过 `FightSession` 逐帧推进对局，通过 `WinRateSession` 分批统计胜率。
- 适合快速测试 wasm 是否正确构建、核心战斗逻辑是否正常。

### `index.html` — 完整对局动画展示

- 全功能对战回放播放器，支持逐帧动画、分段推进。
- 包含多文件模块：
  - `show-wasm.js` — WASM 加载、`BattleSession` source、Emoji/原图 Boss 图标解析（`loadBattleIcon`）与显式释放
  - `show-utils.js` — DOM 渲染工具函数（头像、状态标签、`replayDisplayName()` 等）
  - `show-render.js` — 玩家状态 / 头像 / 状态标签渲染，seed 行展示
  - `show-replay.js` — 回放计划、介绍和结算表的纯渲染
  - `show-playback.js` — 句子级播放、步进、跳转和检查点，共用入口的会话状态
  - `show-ui.js` — 原生主题、焦点判定、剪贴板和角色悬浮高亮
  - `show-detail.js` — 当前角色详情的纯渲染
  - `show-types.js` — 共用回放类型说明
  - `show-routing.js` — URL 输入与分享链接参数处理
- 支持 normal / fast / turbo 三种播放速度。
- 盾条不再提供隐藏按钮、`B` 快捷键或持久化开关，旧隐藏设置不会生效；护盾归零（当前与上一片段都是 0）时不留空条。
- 右侧消息的两条条形各按自己的变化出现：只有护盾变化时**只画盾条**，直接占用体力条的位置；体力与护盾同时变化时体力条在下、盾条紧贴其上叠放（左端对齐、不重叠），消息 token 此时同时带 `has-hp has-shield` 并为两行留出行高。非扣血消息不会额外制造 HP 变化动画。
- 盾条为 2px 高的青色条（不加描边或高光），按每 4 点 1px 展示新增/消耗区段；浅色模式新增区段使用深青色，能与底轨及已有护盾区段区分。
- 盾条满格长度取当前快照的 `max_shield`（护盾技能熟练度），不是 `max_hp`；吞噬等改变熟练度后随快照扩展或收缩。实际盾值超过熟练度时由当前盾值撑开，完整显示而不截断；旧数据缺少 `max_shield` 时退回前后盾值，不借用 HP。
- 有护盾时，名字下方的状态标签与角色详情的「状态」均显示 `护盾 +剩余值`；消耗时更新，破盾或死亡时移除标签，保留其他状态。
- 盾值来自 core 输出的 `shield` 快照，包含实际吸收护盾，不包含铁壁的单次伤害阈值；旧数据缺省和死亡态按零处理。现有护盾快照为回合级，同回合内多次护盾变化展示净变化。
- 支持从原始输入中提取 `seed:` 行并显示在玩家列表顶部。
- 支持通过 URL 参数直接传入对局输入并自动播放：`index.html?input=<url-safe-base64>`。参数值按 UTF-8 解码，Base64 使用 URL-safe 字符集（`+`→`-`、`/`→`_`，可省略末尾 `=`）。`replay` 和 `data` 可作为输入参数兼容别名；参数为空、Base64 非法或 UTF-8 解码失败时会停留在输入面板并显示错误。
- 页面按需拉取公共 `BattleSession` 的 canonical replay view；历史 `engine` / `runtime` 参数会从分享链接中清理，不再提供 `FightSession` fallback。
- 支持在右下角控制栏复制当前对局的分享链接，链接会使用同一套 `input` 参数格式。
- 全部角色使用 `#全局实体id 原名`（从 0 开始）。分身和召唤物使用自己的编号，同一实体在不同视角和排序下保留原编号。适配器通过 `display_label` 传入已格式化的标签，原名中的 `#数字` 原样保留。
- 左侧玩家列表按**输入顺序**排列：分组用输入的队伍序号（`input_team_index`，即空行/`@队名` 分出的第几组），组内按对象 id 排列，`Team N` 标签也对应输入的第 N 组。运行时分队号由对局内部分配（可能与输入相反），只用于胜负判定，不再影响列表顺序；召唤单位仍紧跟其主人，缺输入序号的旧数据退回运行时分队号。
- 只消费 `BattleReplayFrame.rows[].clips[]` 结构化 replay view，由 WASM 提供延迟、文本片段、血条变化、死亡特效和侧栏快照信息；战斗正文不再从 `message_template` / `message_rendered` / `hp_delta` 反推展示语义。
- normal 播放模式下，对战结束后等待 `1500ms` 再显示底部结算表；fast / turbo / 单步跳转保持即时显示。左侧玩家 HP 条变化使用较慢动画，方便观察血量变化。
- 页面与角色详情面板跟随明暗主题切换。深色模式的名字（侧栏 `.name`、正文 `.actor-name`）保持原有蓝灰底色但不描边，只靠底色与页面区分，死亡名字和状态标签保持可读；像素图标保留原图配色，通过浅色衬底区分原图的深色描边。
- `show-wasm.js` 通过 `createBattleStreamSource()` 创建 `BattleSession`；页面先展示初始状态，再由 `BattleStreamController` 按需获取 core 提供的 `rows/clips/parts`。

#### 对局设置与 Boss 挑战

开始对战时「对局设置」自动收起，打开名字输入面板时自动展开。桌面端可用右上角箭头手动收展，收起后战报自动变宽。手机端在输入框下方展开设置，也可从播放控制栏打开。勾选「挑战 Boss」后，点头像从菜单中选择对手，再开始对战。所选 Boss 作为单独一队加入，分享链接包含实际参战阵容。编辑框保留原来的名字，`!test!` 按输入的队伍测评。

#### 实时胜率

在「对局设置」勾选「实时胜率」，即可为两队或多队自动对战显示浮窗。两队对战的上半部按输入顺序列出成员和头像，色块显示各队最近一次完整采样的胜率。下方蓝线显示第一组走势，滑块可逐点查看历史。

三队及以上的获胜概率和排名期望均有条形图、折线图和雷达图。点条形图或雷达图中的队伍头像可打开该队的同类折线，在折线图上方可直接切换队伍。折线保留开局到当前播放位置的完整采样历史，横轴为实际回合。排名期望在全未决回合留空，不连过缺失值。

两种雷达图都按输入顺序排列队伍，轴端及数据点使用队伍头像。胜率雷达以 0% 为中心、以当前最高胜率为外圈。排名雷达以当前存活队伍数为中心、以最好的排名期望为外圈。超过中心刻度的名次画在中心，下方保留实际数值。回放前进或后退时，图表和刻度随播放位置更新。

获胜概率按全部采样场数计算，条形图从高到低排序。排名期望是各队已决场次名次的平均值，从小到大排序。两种条形图都以榜首为满宽，其他条按胜率或排名期望的倒数缩放。彩条紧贴队伍头像，颜色取头像中最常见的非透明、非纯白颜色。并列采用相同名次并跳过占用的名次，例如 1、2、2、4。未决场次不参与排名期望，全部未决时显示「暂无名次」。

多人队伍在战报、左侧状态栏及实时胜率中共用输入第一位成员的头像。

浮窗默认位于左下角，点标题可收起或展开，拖标题可移动，拖右下角可缩放，「复位」恢复大小和位置。每个采样点默认模拟 10,000 场，可设为 1～10,000 的整数。折线图导出 PNG；多方条形图和雷达图导出从开局到当前统计位置的 GIF。超过 120 个采样点时，GIF 在整个区间均匀抽帧并保留首尾。手机可长按预览图片或点下载链接。

第 0 回合是这一局已完成初始化的开局。开始对战后，Worker 在后台依次对开局及每个可见帧末采样，暂停时也会继续算到终局。图表随回放逐帧显示已经算好的结果。双队折线节点可查看双方胜率、未决比例和已采样场数。播放到终局后，面板标为「实战结果」。

采样期间，图上方显示当前回合已完成的场数。该回合采满后，图表才更新，PNG 只包含当前已播放且完成采样的结果。

双队折线图的横轴从开局延伸到当前已完成采样的回合，按引擎回合号自动缩放，空回合保留相应间距。纵轴固定为 0%～100%。点按节点可跳转到对应的播放位置。节点密集时，沿横轴移动指针可查看各点，也可以用键盘聚焦标记，按左右键逐点查看，再按 Enter 跳转。后退会收回游标之后的节点，快退只留下开局，再次前进会复用已算出的结果。「导出 PNG」导出当前播放位置之前、已经取得的全部采样点。

#### `!test!` 交互评分

在完整回放页的输入框中，将 `!test!` 写在首个非空行，随后输入名字。不支持自定义 seed。

| 模式 | 示例（`\n` 表示换行） |
| --- | --- |
| 普通评分（`pp`，2 对 2） | `!test!\nalpha` |
| 普通单挑（`pd`，1 对 1） | `!test!\nalpha\nalpha` |
| 强化评分（`qp`，2 对 2） | `!test!\n!\nalpha` |
| 强化单挑（`qd`，1 对 1） | `!test!\n!\nalpha\nalpha` |

单名评分会为被测角色配一名陪测队友，对阵两名陪测角色；单挑评分只保留一个被测角色。不同名字连续输入是**组队评分**，整队对阵陪测队，不是彼此对战。强化只改变陪测角色，不改变被测名字的属性或出招策略。

要测**多支队伍同场的名次概率**，在队伍之间加空行。下面是三方混战的输入。

```text
!test!

alpha

beta

gamma
```

两队或更多队共用同一批对局，在累计 1000 和 10000 场时显示每队从第一名到末名的概率。悬停单元格可查看场数。单队评分在相同检查点显示评分与技能／动作频率，频率按被测本体每百场产生的对应消息次数计，可超过 100%。两种测试都在 Worker 中运行，可以停止并保留已显示的结果。

#### 控制栏快捷键

右下角控制栏支持以下快捷键。字母键不区分大小写，仅在焦点不位于输入框、文本域或可编辑元素，且没有按下 Ctrl、Alt、Meta 修饰键时生效。

循环箭头打开输入面板。三个向左的三角形将回放退到开局并暂停。底部结算表的「再播一次」会从头自动播放。

| 按键 | 操作 |
| --- | --- |
| `C` | 收起/展开控制栏 |
| `P` | 普通速度播放 |
| `F` | 快进播放 |
| `T` | 极速播放至结束 |
| `I` | 打开输入面板 |
| `R` | 快退到开局并暂停 |
| `S` | 复制当前对局分享链接 |
| `D` | 切换明暗主题 |
| `Space` | 暂停/恢复播放或进入逐帧状态 |
| `←` / `→` | 后退/前进一个事件 |
| `↑` / `↓` | 后退/前进一帧 |

生成参数示例：

```js
const rawInput = "云剑狄卡敢\n白胡子\n\n史莱姆\n田一人";
const bytes = new TextEncoder().encode(rawInput);
const base64 = btoa(String.fromCharCode(...bytes));
const input = base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const url = `index.html?input=${input}`;
```

## 运行方式

在源码仓库根目录执行 `uv run scripts/serve_wasm.py` 即可构建并启动本地网页。已经拿到分发包时，可从下文的静态服务器步骤开始。

如需单独生成分发目录，执行：

```powershell
uv run scripts/build_wasm.py --release
```

默认会生成：

```text
crates/tswn_wasm/dist/wasm/
  pkg/
  raw/
  examples/
```

进入包含 `pkg/` 和 `examples/` 的分发目录，启动本地静态服务器：

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

然后在浏览器打开：

- `http://127.0.0.1:8000/examples/demo.html`
- `http://127.0.0.1:8000/examples/`

## 说明

- 两套页面都优先从 `../pkg/tswn_wasm.js` 加载 wasm glue，推荐按上述分发目录启动。
- `demo.js` 还会尝试 `../dist/wasm/pkg/tswn_wasm.js`，支持从源码示例目录调试；`show-wasm.js` 的另一个候选是 `./pkg/tswn_wasm.js`，用于页面与 `pkg/` 同级的扁平部署。
- 由于浏览器的 ES module / wasm 加载要求，示例需要通过 HTTP 服务访问，不能直接双击本地文件运行。

## Dark Reader 与原生主题

show 页面已有原生明暗主题。页面使用 `color-scheme` 元数据同步当前主题，并按 [Dark Reader 官方约定](https://github.com/darkreader/darkreader/blob/main/CONTRIBUTING.md#disabling-dark-reader-on-your-site) 放置 `darkreader-lock`，请求插件不要再次转换本页；不删除插件样式、不改插件设置，也不强制改变用户保存的页面主题。

若插件仍在本页启用 Dynamic 深色转换，页面根据它写入的 `data-darkreader-mode` / `data-darkreader-scheme` 显示提醒，关闭转换后自动收起；这些标记的来源见 [官方 Dynamic 引擎](https://github.com/darkreader/darkreader/blob/main/src/inject/dynamic-theme/index.ts)。

**识别边界**：插件被 lock 成功跳过本站时不会写入启用标记，网页也无法知道它是否在其他站点或全局开启。当前提醒针对带有这些标记的 Dynamic 模式，无法保证能识别所有旧版本、Filter/Static 模式或其他深色插件。遇到文字重影，应先关闭本站的插件转换，再核对原生主题。

## 外观验收截图

2026-10-17 使用隔离 Edge、release WASM `0.5.11` 和真实 `seed:7@!` 护盾帧验收。正文同时覆盖生成盾值和破盾后的 HP 变化；只有护盾变化时只画 2px 盾条并占用体力条槽位，两条同时变化时盾条叠在体力条正上方（左端对齐、紧贴不重叠），80 熟练度对应 20px 底轨。详情图来自页面实际步进后的当前快照，状态中的护盾与侧栏一致。这批截图未改动原始状态、护盾计算或回放规则。

- [深色盾条](../../../docs/images/wasm-show/shield-dark.png)
- [浅色盾条](../../../docs/images/wasm-show/shield-light.png)
- [当前快照的护盾详情](../../../docs/images/wasm-show/shield-details.png)
- [移动布局与提醒](../../../docs/images/wasm-show/shield-mobile.png)：提醒由注入标记模拟触发。
- [真实 Dynamic 引擎提醒](../../../docs/images/wasm-show/darkreader-notice.png)：隔离页加载官方 `4.9.133` npm API；先验证 lock 生效，再仅在验收页移除 lock 触发转换，最后 disable 验证提醒消失。测试未向本机 Edge 安装或修改扩展。


## 全局实体编号验收

截图展示角色表和战报中的 `#编号 原名`。例如 `#0 星河#23` 保留了昵称自带的数字。
手机上省略长昵称时，开头的实体编号仍然可见。

- [桌面编号](../../../docs/images/wasm-show/global-entity-ids-desktop.png)
- [移动长昵称编号](../../../docs/images/wasm-show/global-entity-ids-mobile.png)
