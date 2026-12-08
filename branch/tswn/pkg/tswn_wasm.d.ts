/* tslint:disable */
/* eslint-disable */

export interface ScoreSkillFrequency {
    message: string;
    count: number;
    frequency: number;
}

export interface ScoreTestProgress {
    completed: number;
    total: number;
    wins: number;
    score: number;
    truncated: number;
    done: boolean;
    skills: ScoreSkillFrequency[];
}


/**
 * CLI 口径 namer-pf 结果：分组、模式与各项分数。
 */
export interface CliNamerPfResult {
    group: string[];
    modes: string[];
    scores: number[];
    total_score: number;
}

/**
 * CLI 口径分组胜率：对手与对应结果。
 */
export interface CliGroupWinRateResult {
    opponent: string;
    result: CliWinRateResult;
}

/**
 * CLI 口径图标信息：边框样式、形状与背景色。
 */
export interface CliIconInfo {
    border_style: number;
    shapes: number[];
    bg_color_idx: number;
    bg_color: [number, number, number];
    fg_color_indices: number[];
    fg_colors: [number, number, number][];
    colors_consumed: number;
}

/**
 * CLI 口径批量胜率：标签、平均与聚合胜率。
 */
export interface CliBatchRateResult {
    label: string;
    avg_win_rate: number;
    aggregate_win_rate: number;
    wins: number;
    total: number;
    valid_matchups: number;
    skipped_matchups: number;
    init_nanos: number;
    fight_nanos: number;
}

/**
 * CLI 口径胜率结果：胜场、总数、胜率与耗时。
 */
export interface CliWinRateResult {
    wins: number;
    total: number;
    win_rate: number;
    init_nanos: number;
    fight_nanos: number;
}

/**
 * CLI 口径评分结果：分数、胜场、总数与错误数。
 */
export interface CliScoreResult {
    score: number;
    wins: number;
    total: number;
    errors: number;
    init_nanos: number;
    fight_nanos: number;
}

/**
 * CLI 口径配对条目：名字与比率。
 */
export interface CliPairRateEntry {
    name: string;
    rate: number;
}

/**
 * CLI 口径配对结果：标签、最终分数与入选数。
 */
export interface CliPairRateResult {
    label: string;
    final_score: number;
    head: number;
    selected: number;
    top_pairs: CliPairRateEntry[];
    aggregate_win_rate: number;
    wins: number;
    total: number;
    valid_matchups: number;
    skipped_matchups: number;
    init_nanos: number;
    fight_nanos: number;
}

/**
 * 一个回合的帧：完成标记、胜者与更新列表。
 */
export interface RoundFrame {
    finished: boolean;
    winner_ids: number[];
    updates: UpdateView[];
    rows?: ReplayRow[];
    states: PlayerState[];
    /**
     * 帧内所有可见 update 的原始等待总和（毫秒），按混淆版 md5.js 的 delay 规则计算，未按角色数量缩放。
     */
    total_delay: number;
}

/**
 * 分批/同步胜率选项；eval_rq 默认胜率口径，thread 缺失或为 0/1 均使用当前线程。
 */
export interface WinRateOptions {
    eval_rq?: number;
    thread?: number;
}

/**
 * 动作边界记录：回合、行动者、目标与数值。
 */
export interface RuntimeActionBoundaryView {
    round: number;
    actor: number;
    target: number;
    amount: number;
}

/**
 * 单个对手的胜率结果。
 */
export interface GroupWinRateResult {
    opponent: string;
    result: WinRateResult;
}

/**
 * 单回合的规范化结局：胜者、回合、总分与 RNG 状态。
 */
export interface RuntimeNormalizedOutcomeView {
    winner_team: number | undefined;
    round: number;
    total_score: number;
    rng_i: number;
    rng_j: number;
    entity_ids: number[];
    teams: number[];
    hp: number[];
    magic_point: number[];
    defense: number[];
    resistance: number[];
    alive: boolean[];
    round_order: number[];
    flat_alive: number[];
    team_alive: number[][];
    alive_group_count: number;
    actions: RuntimeActionBoundaryView[];
    frames: RuntimeUpdateFrameView[];
}

/**
 * 单条更新的展示视图：分数、延迟、目标与消息片段。
 */
export interface UpdateView {
    score: number;
    delay0: number;
    delay1: number;
    caster_id: number;
    target_id: number;
    target_ids: number[];
    update_type: UpdateTypeView;
    message_template: string;
    message_rendered: string;
    param?: number;
    hp_delta?: number;
    status_change_tokens: string[];
    /**
     * 消息色调，由 WASM 根据模板内容判定，JS 无需再通过关键词反推。
     */
    tone: MessageTone;
}

/**
 * 召唤物类型视图：clone/summon/shadow/zombie。
 */
export type MinionKindView = "clone" | "summon" | "shadow" | "zombie";

/**
 * 回合内的更新帧：消息、施法者与目标列表。
 */
export interface RuntimeUpdateFrameView {
    message: string;
    caster: number;
    target: number;
    targets: number[];
    param?: number;
    score: number;
    delay0: number;
    delay1: number;
    update_type: UpdateTypeView;
}

/**
 * 回放文本片段类型：text/highlight/player/data。
 */
export type ReplayTextPartKind = "text" | "highlight" | "player" | "data";

/**
 * 回放文本片段：类型、文本与可选玩家 ID。
 */
export interface ReplayTextPart {
    kind: ReplayTextPartKind;
    text: string;
    player_id?: number;
    show_hp: boolean;
    hp_before: number;
    hp_after: number;
    death_effect: boolean;
    emoji: string | undefined;
}

/**
 * 回放行中的一个片段：延迟、颜色与语气。
 */
export interface ReplayClip {
    delay: number;
    color: string;
    tone: MessageTone;
    parts?: ReplayTextPart[];
    caster_ids?: number[];
    target_ids?: number[];
    sidebar_states?: PlayerState[];
    sidebar_previous_states?: PlayerState[];
    winner: boolean;
}

/**
 * 回放行：缩进标记与片段列表。
 */
export interface ReplayRow {
    indent: boolean;
    clips: ReplayClip[];
}

/**
 * 完整回放：玩家、帧序列、胜者与终态。
 */
export interface FightReplay {
    players: PlayerMeta[];
    frames: RoundFrame[];
    winner_ids: number[];
    final_states: PlayerState[];
}

/**
 * 战斗摘要：完成标记、玩家、胜者与终态。
 */
export interface FightSummary {
    finished: boolean;
    players: PlayerMeta[];
    winner_ids: number[];
    final_states: PlayerState[];
}

/**
 * 旧页面兼容对局选项；capture_replay 只控制完整回放是否保存帧，默认保存。
 */
export interface FightOptions {
    eval_rq?: number;
    include_icons?: boolean;
    capture_replay?: boolean;
}

/**
 * 更新类型视图：win/none/next_line。
 */
export type UpdateTypeView = "win" | "none" | "next_line";

/**
 * 消息语气：用于回放展示的分级。
 */
export type MessageTone = "dialogue" | "normal" | "damage" | "recover" | "knockout" | "status_exit";

/**
 * 玩家元数据：ID、队伍索引、id_name 与图标键等。
 */
export interface PlayerMeta {
    id: number;
    team_index: number;
    id_name: string;
    icon_key: string;
    display_name: string;
    icon_png_base64?: string;
}

/**
 * 玩家展示状态：属性、技能与图标信息。
 */
export interface PlayerState {
    id: number;
    team_index: number;
    id_name: string;
    icon_key: string;
    display_name: string;
    display_index: number;
    icon_png_base64?: string;
    owner_id?: number;
    minion_kind?: MinionKindView;
    hp: number;
    max_hp: number;
    /**
     * 剩余吸收护盾，合计常规蓄盾与 ShieldValue；不含铁壁，死亡时为 0。
     */
    shield: number;
    /**
     * 当前护盾技能熟练度，随吞噬等技能变化更新；不是实际盾值的硬上限。
     */
    max_shield: number;
    magic_point: number;
    move_point: number;
    attack: number;
    defense: number;
    speed: number;
    agility: number;
    magic: number;
    resistance: number;
    wisdom: number;
    point: number;
    all_sum: number;
    name_factor: number;
    at_boost: number;
    attract: number;
    frozen: boolean;
    alive: boolean;
    status_labels?: string[];
}

/**
 * 胜率结果：进度、计时与汇总。
 */
export interface WinRateResult {
    done: boolean;
    rounds_done: number;
    total_rounds: number;
    wins: number;
    percent: number;
    timing?: WinRateTiming;
}

/**
 * 胜率进度：完成标记、轮次与胜场计数。
 */
export interface WinRateProgress {
    done: boolean;
    rounds_done: number;
    total_rounds: number;
    wins: number;
    percent: number;
}

/**
 * 胜者 ID 列表（透明包装）。
 */
export type WinnerIds = number[];

/**
 * 规范化运行结果：各回合结局、胜者队伍与 guard 状态。
 */
export interface RuntimeNormalizedRunView {
    rounds: RuntimeNormalizedOutcomeView[];
    winner_team: number | undefined;
    guard_exhausted: boolean;
    total_score: number;
}

/**
 * 规范战斗会话与完整回放共用选项；缺失字段使用 core 默认值。
 * max_rounds 为正数回合预算，不是可见帧数；include_icons 会在快照中附图标 data URL，
 * include_skills 会在快照中附技能熟练度。
 */
export interface BattleOptions {
    eval_rq?: number;
    include_icons?: boolean;
    max_rounds?: number;
    include_skills?: boolean;
    /**
     * 由外部驱动的队伍编号；设定后该队伍的本体/分身缺指令时暂停。
     */
    controlled_team?: number;
    /**
     * 开局体力倍率（只作用于受控队伍），1.25 = 125%
     */
    start_hp_pct?: number;
}

/**
 * 计时信息：初始化与战斗耗时（纳秒）。
 */
export interface WinRateTiming {
    init_nanos: number;
    fight_nanos: number;
}

// 规范 core DTO 形状。没有单独的 Rust 绑定 schema。
export type BattleStatus = "running" | "finished" | "truncated";
export type BattleStopReason = "winner" | "max_rounds" | "no_progress" | "paused";
export type BattleMinionKind = "clone" | "summon" | "shadow" | "zombie";
export type BattleUpdateType = "win" | "none" | "next_line";
export type BattleTone = "normal" | "damage" | "recover" | "knockout" | "status_exit" | "dialogue";
export type BattleReplayTextPartKind = "text" | "highlight" | "player" | "data";
export type BattleReplayOptions = BattleOptions;

/** 各队名次的计数与百分比。行按输入队伍排列，第 0 列是第一名。 */
export interface RankDistribution {
    teams: string[][];
    counts: number[][];
    percentages: number[][];
    total: number;
    unresolved: number;
}

export interface BattleReplay {
    /** 受控单位逼停回放时是等待指令的实体 id；非暂停时不出现。 */
    paused_actor?: number | null;
    status: BattleStatus;
    stop_reason: BattleStopReason;
    rounds_advanced: number;
    frames_emitted: number;
    finished: boolean;
    truncated: boolean;
    initial_states: Array<BattlePlayerState>;
    frames: Array<BattleReplayFrame>;
    final_states: Array<BattlePlayerState>;
    winner_ids: Array<number>;
    winner_team_indices: Array<number>;
    state_granularity: "round";
}

export interface BattlePlayerState {
    /** 技能导出名与当前熟练度。 */
    skills: Array<[string, number]>;
    id: number;
    team_index: number;
    input_team_index: number | null;
    owner_id: number | null;
    root_owner_id: number | null;
    id_name: string;
    id_key_name: string;
    icon_key: string;
    display_name: string;
    display_index: number;
    base_name: string;
    player_type: string;
    minion_kind: BattleMinionKind | null;
    icon_png_base64: string | null;
    hp: number;
    max_hp: number;
    /** 剩余吸收护盾，合计常规蓄盾与 ShieldValue；不含铁壁，死亡时为 0。 */
    shield: number;
    /** 当前护盾技能熟练度，随吞噬等技能变化更新；不是实际盾值的硬上限。 */
    max_shield: number;
    magic_point: number;
    move_point: number;
    attack: number;
    defense: number;
    speed: number;
    agility: number;
    magic: number;
    resistance: number;
    wisdom: number;
    point: number;
    all_sum: number;
    name_factor: number;
    at_boost: number;
    attract: number;
    frozen: boolean;
    alive: boolean;
    active: boolean;
    status_labels: Array<string>;
    /** 技能熟练度；仅在选项 include_skills 为 true 时出现，或为空时省略。 */
    skills?: Array<SkillSnapshot>;
    /** 主动技能及其行动扫描顺序；仅在 include_skills 为 true 时出现。 */
    active_skills?: Array<SkillSnapshot>;
}

/** 单个技能的熟练度投影；同名技能合并为最高等级。 */
export interface SkillSnapshot {
    export_name: string;
    level: number;
}

export interface BattleReplayFrame {
    frame_index: number;
    round_index: number;
    finished: boolean;
    winner_ids: Array<number>;
    updates: Array<BattleUpdate>;
    rows: Array<BattleReplayRow>;
    states: Array<BattlePlayerState>;
    total_delay: number;
}

export interface BattleUpdate {
    update_type: BattleUpdateType;
    tone: BattleTone;
    message_template: string;
    message_rendered: string;
    caster_id: number | null;
    target_id: number | null;
    target_ids: Array<number>;
    animation_target_ids?: Array<number>;
    param: number | null;
    param_payload?: { damage: number };
    score: number;
    delay0: number;
    delay1: number;
    hp_delta: number | null;
    is_win: boolean;
    is_next_line: boolean;
}

export interface BattleReplayRow {
    indent: boolean;
    clips: Array<BattleReplayClip>;
}

export interface BattleReplayClip {
    delay: number;
    color: string;
    tone: BattleTone;
    parts: Array<BattleReplayTextPart>;
    caster_ids: Array<number>;
    target_ids: Array<number>;
    sidebar_states: Array<BattlePlayerState>;
    sidebar_previous_states: Array<BattlePlayerState>;
    winner: boolean;
}

export interface BattleReplayTextPart {
    kind: BattleReplayTextPartKind;
    text: string;
    player_id: number | null;
    show_hp: boolean;
    hp_before: number;
    hp_after: number;
    death_effect: boolean;
    emoji: string | null;
}

export interface BattleResult {
    status: BattleStatus;
    stop_reason: BattleStopReason;
    finished: boolean;
    truncated: boolean;
    rounds_advanced: number;
    frames_emitted: number;
    winner_ids: Array<number>;
    winner_team_indices: Array<number>;
    final_states: Array<BattlePlayerState>;
}




/**
 * 持有 core 运行时的 wasm-bindgen 对局对象，按需同步取帧。
 *
 * JS 宿主在 finally 中调用生成的 free()；释放前返回的普通 DTO 可继续读取。
 * Runtime 失败不等同于正常终止，is_done 为 false 时也应检查 is_failed。
 */
export class BattleSession {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * 返回未决数与按输入队伍、名次展开的计数。
     */
    current_rank_batch(start: number, count: number): Uint32Array;
    /**
     * 返回当前边界的规范玩家快照数组。
     */
    current_states(): BattlePlayerState[];
    /**
     * 克隆当前边界分批续局，返回输入第一队胜、第二队胜、未决的次数。
     */
    current_win_rate_batch(start: number, count: number): Uint32Array;
    /**
     * 在推进前启用队伍淘汰顺序记录。
     */
    enable_rank_tracking(): void;
    /**
     * 已发出的可见帧数。
     */
    frames_emitted(): number;
    /**
     * 返回创建时的规范玩家快照数组。
     */
    initial_states(): BattlePlayerState[];
    /**
     * 只表示正常结束或截断；失败应另查 is_failed，不属于正常结果。
     */
    is_done(): boolean;
    /**
     * 是否发生 sticky Runtime 失败。
     */
    is_failed(): boolean;
    /**
     * 是否正常结束。
     */
    is_finished(): boolean;
    /**
     * 是否被安全截断。
     */
    is_truncated(): boolean;
    /**
     * 解析空行分队的 raw 和可选 options；max_rounds 为正数回合预算。
     * 未提供选项时使用 core 默认值；错误抛出 `{code, message}`，不是 Error 实例。
     */
    constructor(raw_input: string, options?: BattleOptions | null);
    /**
     * 同步推进至下一可见帧；正常结束或截断后返回 JS null，可重复调用。
     * Runtime 失败会保留 sticky error 并重复抛错，应停止推进并释放会话。
     */
    next_frame(): BattleReplayFrame | null;
    /**
     * 当前等待指令的实体；暂停不是终局。
     */
    paused_actor(): number | undefined;
    /**
     * 读取正常 terminal 结果，运行中或失败时返回 JS null。
     */
    result(): BattleResult | null;
    /**
     * 已推进的回合数。
     */
    rounds_advanced(): number;
    /**
     * 大逃杀在开局设置各角色当前 HP，最大 HP 保持原始构建值。
     */
    set_initial_hp(packet: Uint32Array | number[]): void;
    /**
     * 单个开局或帧末边界的采样上限。
     */
    static state_rate_max_samples(): number;
    /**
     * 当前战斗状态（序列化为 JS 值）。
     */
    status(): BattleStatus;
    /**
     * 停止原因；无原因时返回 JS null。
     */
    stop_reason(): BattleStopReason | null;
    /**
     * 为暂停实体提交与批量接口相同的指令，再调用 next_frame 继续。
     */
    submit_action(actor: number, skill: number, packed_mp: number): void;
}

/**
 * 持有规范会话的兼容包装；capture_replay 仅控制批量收集是否保存帧，不阻止计算。
 */
export class FightSession {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * 是否已终止（含截断）。
     */
    is_done(): boolean;
    /**
     * 是否正常结束。
     */
    is_finished(): boolean;
    /**
     * JS 构造函数：创建战斗会话并安装 panic hook。
     */
    constructor(raw_input: string, options?: FightOptions | null);
    /**
     * 玩家元数据列表。
     */
    players(): PlayerMeta[];
    /**
     * 运行到结束（可限制轮数），返回完整回放。
     */
    run_to_end(limit?: number | null): FightReplay;
    /**
     * 当前玩家状态列表。
     */
    state(): PlayerState[];
    /**
     * 推进一个可见回合并返回该帧。
     */
    step(): RoundFrame;
    /**
     * 胜者 ID 列表。
     */
    winner_ids(): WinnerIds;
}

/**
 * 多队名次表的分批采样会话，每次 step 返回全部已采样对局的累计表。
 */
export class RankDistributionSession {
    free(): void;
    [Symbol.dispose](): void;
    constructor(raw_input: string, eval_rq?: number | null);
    /**
     * 从下一局开始追加 count 场，可在 Worker 中按需读取中途结果。
     */
    step(count: number): RankDistribution;
}

/**
 * 可步进的 10000 场交互评分。宿主负责调度与释放，长批次建议在 Worker 中执行。
 */
export class ScoreTestSession {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * 传入剥掉指令后的单队名字文本；enhanced 默认 false，仅控制陪测角色。
     */
    constructor(raw_input: string, enhanced?: boolean | null);
    /**
     * 复制当前累计评分和技能／动作频率。
     */
    progress(): ScoreTestProgress;
    /**
     * 同步推进至多 batch_size 场，场次数达到 10000 后不再推进。
     */
    step(batch_size: number): void;
}

/**
 * 保存准备阵容与累计统计的分批胜率对象，不自行创建 Worker 或异步调度。
 *
 * 宿主在 step 之间让出事件循环，并在结束或失败后 free；total_rounds=0 时立即完成。
 * 只有 thread=0/1 可用，其他值返回 UNSUPPORTED_OPTION。
 */
export class WinRateSession {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * 会话使用的评估口径。
     */
    eval_rq(): number;
    /**
     * 是否已完成全部轮数。
     */
    is_finished(): boolean;
    /**
     * JS 构造函数：创建胜率会话并安装 panic hook。
     */
    constructor(raw_input: string, total_rounds: number, options?: WinRateOptions | null);
    /**
     * 当前进度快照。
     */
    progress(): WinRateProgress;
    /**
     * 复制当前累计结果，不要求已完成；宿主应检查 done，percent 的分母是 rounds_done。
     */
    result(): WinRateResult;
    /**
     * 同步执行至多 batch_size 次剩余试验；省略为 100，0 按 1 处理，完成后不再新增试验。
     */
    step(batch_size?: number | null): WinRateProgress;
}

/**
 * 批量计算选手组对靶子组的平均胜率，按标签返回汇总。
 */
export function batch_rate(target_groups: string[], player_groups: string[], total_rounds: number, player_labels?: string[] | null, keep_rq?: boolean | null, thread?: number | null): CliBatchRateResult[];

/**
 * 以正且有限的 target_factors 加权目标组；权重数组必须与目标组等长。
 */
export function batch_rate_factored(target_groups: string[], target_factors: Float64Array | number[], player_groups: string[], total_rounds: number, player_labels?: string[] | null, keep_rq?: boolean | null, thread?: number | null): CliBatchRateResult[];

/**
 * 同步收集规范回放为普通 JS 对象，并不是 JSON 字符串。
 *
 * max_rounds 为正数回合预算；正常截断仍返回结果，Runtime 失败抛出带 code 的值。
 * 完整帧和快照保存在内存中，长对局可用 BattleSession 按需取帧。
 */
export function battle_replay(raw_input: string, options?: BattleOptions | null): BattleReplay;

/**
 * 卡牌前端的兼容入口：入参校验与 [`battle_replay_with_actions`] 相同，运行时语义更宽松。
 *
 * 点名的技能放不出来（未装备、MP 不足）时降级为普通攻击，并在战报里写
 * 「\[1\]的指定技能无法生效，改为普通攻击」；选不出目标时暂停并保留这一手。
 * 非法三元组、编号越界与不存在的行动者仍然抛 INVALID_ARGUMENT。
 */
export function battle_replay_forced(raw_input: string, actions: Uint32Array | number[], options?: BattleOptions | null): BattleReplay;

/**
 * 用外部行动脚本收集回放；`actions` 是 `[actor, skill, packed]` 三元组。
 *
 * skill 用 overlay 的公开编号 0..24，255 表示普通攻击；packed 低字节是抽牌时掷好的
 * MP 消耗（传 0 表示由引擎现场掷），高字节是药水编号。受控单位缺指令时返回
 * `paused_actor`，此时 `stop_reason` 为 `"paused"`，但 `status` 仍是 `"running"`、
 * `finished` 为 false；追加指令后重新调用即可。脚本为空时与 [`battle_replay`] 等价。
 */
export function battle_replay_with_actions(raw_input: string, actions: Uint32Array | number[], options?: BattleOptions | null): BattleReplay;

/**
 * 返回 tswn_core 的版本号。
 */
export function core_version(): string;

/**
 * 用默认 custom runtime 运行一次规范化对局，返回标准化运行结果。
 */
export function default_custom_runtime_normalized_run(raw_input: string, max_rounds: number): RuntimeNormalizedRunView;

/**
 * 返回普通对局的默认评估口径。
 */
export function default_eval_rq(): number;

/**
 * 同步收集旧页面格式回放；options.capture_replay=false 时仍推进，但不保存 frames。
 * 需要明确截断原因与规范 DTO 时使用 battle_replay 或 BattleSession。
 */
export function fight(raw_input: string, options?: FightOptions | null): FightReplay;

/**
 * 同步运行旧页面兼容对局并返回最终摘要；整个调用完成前不让出事件循环。
 */
export function fight_summary(raw_input: string, options?: FightOptions | null): FightSummary;

/**
 * 返回 forced action 的命中计数（诊断用）。
 */
export function forced_hits(): number;

/**
 * 返回 forced action 的触发计数（诊断用）。
 */
export function forced_taken(): number;

/**
 * 按 against 顺序同步比较 target 与每个对手，每项文本表示一个多行队伍。
 * 任一对局失败则整次调用抛错，不返回已完成的数组前缀。
 */
export function group_win_rate(target: string, against: string[], total_rounds: number, options?: WinRateOptions | null): GroupWinRateResult[];

/**
 * 计算 target 对多个 against 的胜率汇总，可指定总轮数与 eval_rq。
 */
export function group_win_rate_summary(target: string, against: string[], total_rounds: number, eval_rq?: number | null, thread?: number | null): CliGroupWinRateResult[];

/**
 * 返回图标形状和颜色索引的普通 JS 对象，不含 PNG 像素数据。
 */
export function icon_info(name: string): CliIconInfo;

/**
 * 返回按行排列的 RGBA 像素，可用于 ImageData。普通图标为 16×16，咦的徽章为 32×32。
 */
export function name_to_icon_rgba(name: string): Uint8Array;

/**
 * 返回带 `data:image/png;base64,` 前缀的图标文本，可直接作为图片 URL。
 */
export function name_to_png_base64(name: string): string;

/**
 * 返回独立的 PNG 文件字节，JS 侧为字节数组；不含 Base64/data URL 前缀。
 */
export function name_to_png_bytes(name: string): Uint8Array;

/**
 * 按行解析名字组合并计算选定模式；keep_rq 为真使用普通构建口径。
 */
export function namer_pf(raw_input: string, total_rounds: number, modes?: string[] | null, keep_rq?: boolean | null, thread?: number | null): CliNamerPfResult[];

/**
 * 计算选手与队友组合的配对表现，返回逐项结果。
 */
export function pair_rate(target_groups: string[], players: string[], teammates: string[], head: number, total_rounds: number, keep_rq?: boolean | null, thread?: number | null): CliPairRateResult[];

/**
 * 对带靶子权重的搭档组合评分；head 控制最终汇总的头部搭档数量。
 */
export function pair_rate_factored(target_groups: string[], target_factors: Float64Array | number[], players: string[], teammates: string[], head: number, total_rounds: number, keep_rq?: boolean | null, thread?: number | null): CliPairRateResult[];

/**
 * 逐行解析名字组为多行队伍文本数组；double_plus 为真使用 ++，否则使用 +。
 */
export function parse_group_lines(content: string, double_plus?: boolean | null): string[];

/**
 * 用同一批对局统计各输入队伍的名次，百分比以总场数为分母。
 */
export function rank_distribution(raw_input: string, total_rounds: number, eval_rq?: number | null): RankDistribution;

/**
 * 以 mode 指定单项评分，省略时用 normal；返回分数、胜场/总场、失败统计和耗时。
 */
export function score(raw_input: string, total_rounds: number, mode?: string | null, eval_rq?: number | null, thread?: number | null): CliScoreResult;

/**
 * 比较两个多行队伍并返回 CLI 胜率摘要；所有计算同步完成后才返回。
 */
export function team_win_rate_summary(team1: string, team2: string, total_rounds: number, eval_rq?: number | null, thread?: number | null): CliWinRateResult;

/**
 * 将单名转换为 DIY 文本；old/minions 省略时为 false，冲突选项由 core 校验。
 */
export function to_diy(name: string, old?: boolean | null, minions?: boolean | null): string;

/**
 * 按输入顺序返回 DIY 文本数组；任一名字失败则抛错，不返回部分结果。
 */
export function to_diy_batch(names: string[], old?: boolean | null, minions?: boolean | null): string[];

/**
 * 返回本 crate 的版本号。
 */
export function version(): string;

/**
 * WASM 模块入口：安装 panic hook。
 */
export function wasm_start(): void;

/**
 * 返回胜率计算的评估口径。
 */
export function win_rate_eval_rq(): number;

/**
 * 以 core CLI 口径计算第一组的计数、百分比胜率与纳秒耗时；省略 eval_rq 使用胜率默认值。
 */
export function win_rate_summary(raw_input: string, total_rounds: number, eval_rq?: number | null, thread?: number | null): CliWinRateResult;

/**
 * 同步执行全部试验，返回第一组的百分比胜率；输入按空行分队。
 * total_rounds=0 返回已完成的零试验结果；thread 只接受 0/1，大批任务优先分步执行。
 */
export function win_rate_sync(raw_input: string, total_rounds: number, options?: WinRateOptions | null): WinRateResult;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_battlesession_free: (a: number, b: number) => void;
    readonly __wbg_fightsession_free: (a: number, b: number) => void;
    readonly __wbg_rankdistributionsession_free: (a: number, b: number) => void;
    readonly __wbg_scoretestsession_free: (a: number, b: number) => void;
    readonly __wbg_winratesession_free: (a: number, b: number) => void;
    readonly batch_rate: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number) => [number, number, number, number];
    readonly batch_rate_factored: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number) => [number, number, number, number];
    readonly battle_replay: (a: number, b: number, c: number) => [number, number, number];
    readonly battle_replay_forced: (a: number, b: number, c: number, d: number, e: number) => [number, number, number];
    readonly battle_replay_with_actions: (a: number, b: number, c: number, d: number, e: number) => [number, number, number];
    readonly battlesession_current_rank_batch: (a: number, b: number, c: number) => [number, number, number, number];
    readonly battlesession_current_states: (a: number) => [number, number, number];
    readonly battlesession_current_win_rate_batch: (a: number, b: number, c: number) => [number, number, number, number];
    readonly battlesession_enable_rank_tracking: (a: number) => [number, number];
    readonly battlesession_frames_emitted: (a: number) => number;
    readonly battlesession_initial_states: (a: number) => [number, number, number];
    readonly battlesession_is_done: (a: number) => number;
    readonly battlesession_is_failed: (a: number) => number;
    readonly battlesession_is_finished: (a: number) => number;
    readonly battlesession_is_truncated: (a: number) => number;
    readonly battlesession_new: (a: number, b: number, c: number) => [number, number, number];
    readonly battlesession_next_frame: (a: number) => [number, number, number];
    readonly battlesession_paused_actor: (a: number) => number;
    readonly battlesession_result: (a: number) => [number, number, number];
    readonly battlesession_rounds_advanced: (a: number) => number;
    readonly battlesession_set_initial_hp: (a: number, b: number, c: number) => [number, number];
    readonly battlesession_state_rate_max_samples: () => number;
    readonly battlesession_status: (a: number) => [number, number, number];
    readonly battlesession_stop_reason: (a: number) => [number, number, number];
    readonly battlesession_submit_action: (a: number, b: number, c: number, d: number) => [number, number];
    readonly core_version: () => [number, number];
    readonly default_custom_runtime_normalized_run: (a: number, b: number, c: number) => [number, number, number];
    readonly default_eval_rq: () => number;
    readonly fight: (a: number, b: number, c: number) => [number, number, number];
    readonly fight_summary: (a: number, b: number, c: number) => [number, number, number];
    readonly fightsession_is_done: (a: number) => number;
    readonly fightsession_is_finished: (a: number) => number;
    readonly fightsession_new: (a: number, b: number, c: number) => [number, number, number];
    readonly fightsession_players: (a: number) => [number, number, number, number];
    readonly fightsession_run_to_end: (a: number, b: number) => [number, number, number];
    readonly fightsession_state: (a: number) => [number, number, number, number];
    readonly fightsession_step: (a: number) => [number, number, number];
    readonly fightsession_winner_ids: (a: number) => [number, number, number];
    readonly forced_hits: () => number;
    readonly forced_taken: () => number;
    readonly group_win_rate: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number, number];
    readonly group_win_rate_summary: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => [number, number, number, number];
    readonly icon_info: (a: number, b: number) => [number, number, number];
    readonly name_to_icon_rgba: (a: number, b: number) => [number, number];
    readonly name_to_png_base64: (a: number, b: number) => [number, number];
    readonly name_to_png_bytes: (a: number, b: number) => [number, number];
    readonly namer_pf: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => [number, number, number, number];
    readonly pair_rate: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number) => [number, number, number, number];
    readonly pair_rate_factored: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number) => [number, number, number, number];
    readonly parse_group_lines: (a: number, b: number, c: number) => [number, number];
    readonly rank_distribution: (a: number, b: number, c: number, d: number, e: number) => [number, number, number];
    readonly rankdistributionsession_new: (a: number, b: number, c: number, d: number) => [number, number, number];
    readonly rankdistributionsession_step: (a: number, b: number) => [number, number, number];
    readonly score: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => [number, number, number];
    readonly scoretestsession_new: (a: number, b: number, c: number) => [number, number, number];
    readonly scoretestsession_progress: (a: number) => [number, number, number];
    readonly scoretestsession_step: (a: number, b: number) => [number, number];
    readonly team_win_rate_summary: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => [number, number, number];
    readonly to_diy: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly to_diy_batch: (a: number, b: number, c: number, d: number) => [number, number, number, number];
    readonly version: () => [number, number];
    readonly wasm_start: () => void;
    readonly win_rate_eval_rq: () => number;
    readonly win_rate_summary: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number];
    readonly win_rate_sync: (a: number, b: number, c: number, d: number) => [number, number, number];
    readonly winratesession_eval_rq: (a: number) => number;
    readonly winratesession_is_finished: (a: number) => number;
    readonly winratesession_new: (a: number, b: number, c: number, d: number) => [number, number, number];
    readonly winratesession_progress: (a: number) => [number, number, number];
    readonly winratesession_result: (a: number) => [number, number, number];
    readonly winratesession_step: (a: number, b: number) => [number, number, number];
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __externref_table_alloc: () => number;
    readonly __externref_drop_slice: (a: number, b: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
