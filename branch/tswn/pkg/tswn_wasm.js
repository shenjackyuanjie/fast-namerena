/* @ts-self-types="./tswn_wasm.d.ts" */

/**
 * 持有 core 运行时的 wasm-bindgen 对局对象，按需同步取帧。
 *
 * JS 宿主在 finally 中调用生成的 free()；释放前返回的普通 DTO 可继续读取。
 * Runtime 失败不等同于正常终止，is_done 为 false 时也应检查 is_failed。
 */
export class BattleSession {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        BattleSessionFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_battlesession_free(ptr, 0);
    }
    /**
     * 返回当前边界的规范玩家快照数组。
     * @returns {BattlePlayerState[]}
     */
    current_states() {
        const ret = wasm.battlesession_current_states(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 已发出的可见帧数。
     * @returns {number}
     */
    frames_emitted() {
        const ret = wasm.battlesession_frames_emitted(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * 返回创建时的规范玩家快照数组。
     * @returns {BattlePlayerState[]}
     */
    initial_states() {
        const ret = wasm.battlesession_initial_states(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 只表示正常结束或截断；失败应另查 is_failed，不属于正常结果。
     * @returns {boolean}
     */
    is_done() {
        const ret = wasm.battlesession_is_done(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * 是否发生 sticky Runtime 失败。
     * @returns {boolean}
     */
    is_failed() {
        const ret = wasm.battlesession_is_failed(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * 是否正常结束。
     * @returns {boolean}
     */
    is_finished() {
        const ret = wasm.battlesession_is_finished(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * 是否被安全截断。
     * @returns {boolean}
     */
    is_truncated() {
        const ret = wasm.battlesession_is_truncated(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * 解析空行分队的 raw 和可选 options；max_rounds 为正数回合预算。
     * 未提供选项时使用 core 默认值；错误抛出 `{code, message}`，不是 Error 实例。
     * @param {string} raw_input
     * @param {BattleOptions | null} [options]
     */
    constructor(raw_input, options) {
        const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.battlesession_new(ptr0, len0, isLikeNone(options) ? 0 : addToExternrefTable0(options));
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        BattleSessionFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * 同步推进至下一可见帧；正常结束或截断后返回 JS null，可重复调用。
     * Runtime 失败会保留 sticky error 并重复抛错，应停止推进并释放会话。
     * @returns {BattleReplayFrame | null}
     */
    next_frame() {
        const ret = wasm.battlesession_next_frame(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 当前等待指令的实体；暂停不是终局。
     * @returns {number | undefined}
     */
    paused_actor() {
        const ret = wasm.battlesession_paused_actor(this.__wbg_ptr);
        return ret === Number.MAX_SAFE_INTEGER ? undefined : ret;
    }
    /**
     * 读取正常 terminal 结果，运行中或失败时返回 JS null。
     * @returns {BattleResult | null}
     */
    result() {
        const ret = wasm.battlesession_result(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 已推进的回合数。
     * @returns {number}
     */
    rounds_advanced() {
        const ret = wasm.battlesession_rounds_advanced(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * 大逃杀在开局设置各角色当前 HP，最大 HP 保持原始构建值。
     * @param {Uint32Array} packet
     */
    set_initial_hp(packet) {
        const ptr0 = passArray32ToWasm0(packet, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.battlesession_set_initial_hp(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * 当前战斗状态（序列化为 JS 值）。
     * @returns {BattleStatus}
     */
    status() {
        const ret = wasm.battlesession_status(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 停止原因；无原因时返回 JS null。
     * @returns {BattleStopReason | null}
     */
    stop_reason() {
        const ret = wasm.battlesession_stop_reason(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 为暂停实体提交与批量接口相同的指令，再调用 next_frame 继续。
     * @param {number} actor
     * @param {number} skill
     * @param {number} packed_mp
     */
    submit_action(actor, skill, packed_mp) {
        const ret = wasm.battlesession_submit_action(this.__wbg_ptr, actor, skill, packed_mp);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
}
if (Symbol.dispose) BattleSession.prototype[Symbol.dispose] = BattleSession.prototype.free;

/**
 * 持有规范会话的兼容包装；capture_replay 仅控制批量收集是否保存帧，不阻止计算。
 */
export class FightSession {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        FightSessionFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_fightsession_free(ptr, 0);
    }
    /**
     * 是否已终止（含截断）。
     * @returns {boolean}
     */
    is_done() {
        const ret = wasm.fightsession_is_done(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * 是否正常结束。
     * @returns {boolean}
     */
    is_finished() {
        const ret = wasm.fightsession_is_finished(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * JS 构造函数：创建战斗会话并安装 panic hook。
     * @param {string} raw_input
     * @param {FightOptions | null} [options]
     */
    constructor(raw_input, options) {
        const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.fightsession_new(ptr0, len0, isLikeNone(options) ? 0 : addToExternrefTable0(options));
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        FightSessionFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * 玩家元数据列表。
     * @returns {PlayerMeta[]}
     */
    players() {
        const ret = wasm.fightsession_players(this.__wbg_ptr);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 运行到结束（可限制轮数），返回完整回放。
     * @param {number | null} [limit]
     * @returns {FightReplay}
     */
    run_to_end(limit) {
        const ret = wasm.fightsession_run_to_end(this.__wbg_ptr, isLikeNone(limit) ? Number.MAX_SAFE_INTEGER : (limit) >>> 0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 当前玩家状态列表。
     * @returns {PlayerState[]}
     */
    state() {
        const ret = wasm.fightsession_state(this.__wbg_ptr);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * 推进一个可见回合并返回该帧。
     * @returns {RoundFrame}
     */
    step() {
        const ret = wasm.fightsession_step(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 胜者 ID 列表。
     * @returns {WinnerIds}
     */
    winner_ids() {
        const ret = wasm.fightsession_winner_ids(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
}
if (Symbol.dispose) FightSession.prototype[Symbol.dispose] = FightSession.prototype.free;

/**
 * 可步进的 10000 场交互评分。宿主负责调度与释放，长批次建议在 Worker 中执行。
 */
export class ScoreTestSession {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ScoreTestSessionFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_scoretestsession_free(ptr, 0);
    }
    /**
     * 传入剥掉指令后的单队名字文本；enhanced 默认 false，仅控制陪测角色。
     * @param {string} raw_input
     * @param {boolean | null} [enhanced]
     */
    constructor(raw_input, enhanced) {
        const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.scoretestsession_new(ptr0, len0, isLikeNone(enhanced) ? 0xFFFFFF : enhanced ? 1 : 0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        ScoreTestSessionFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * 复制当前累计评分和技能／动作频率。
     * @returns {ScoreTestProgress}
     */
    progress() {
        const ret = wasm.scoretestsession_progress(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 同步推进至多 batch_size 场，场次数达到 10000 后不再推进。
     * @param {number} batch_size
     */
    step(batch_size) {
        const ret = wasm.scoretestsession_step(this.__wbg_ptr, batch_size);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
}
if (Symbol.dispose) ScoreTestSession.prototype[Symbol.dispose] = ScoreTestSession.prototype.free;

/**
 * 保存准备阵容与累计统计的分批胜率对象，不自行创建 Worker 或异步调度。
 *
 * 宿主在 step 之间让出事件循环，并在结束或失败后 free；total_rounds=0 时立即完成。
 * 只有 thread=0/1 可用，其他值返回 UNSUPPORTED_OPTION。
 */
export class WinRateSession {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WinRateSessionFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_winratesession_free(ptr, 0);
    }
    /**
     * 会话使用的评估口径。
     * @returns {number}
     */
    eval_rq() {
        const ret = wasm.winratesession_eval_rq(this.__wbg_ptr);
        return ret;
    }
    /**
     * 是否已完成全部轮数。
     * @returns {boolean}
     */
    is_finished() {
        const ret = wasm.winratesession_is_finished(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * JS 构造函数：创建胜率会话并安装 panic hook。
     * @param {string} raw_input
     * @param {number} total_rounds
     * @param {WinRateOptions | null} [options]
     */
    constructor(raw_input, total_rounds, options) {
        const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.winratesession_new(ptr0, len0, total_rounds, isLikeNone(options) ? 0 : addToExternrefTable0(options));
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WinRateSessionFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * 当前进度快照。
     * @returns {WinRateProgress}
     */
    progress() {
        const ret = wasm.winratesession_progress(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 复制当前累计结果，不要求已完成；宿主应检查 done，percent 的分母是 rounds_done。
     * @returns {WinRateResult}
     */
    result() {
        const ret = wasm.winratesession_result(this.__wbg_ptr);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
    /**
     * 同步执行至多 batch_size 次剩余试验；省略为 100，0 按 1 处理，完成后不再新增试验。
     * @param {number | null} [batch_size]
     * @returns {WinRateProgress}
     */
    step(batch_size) {
        const ret = wasm.winratesession_step(this.__wbg_ptr, isLikeNone(batch_size) ? Number.MAX_SAFE_INTEGER : (batch_size) >>> 0);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return takeFromExternrefTable0(ret[0]);
    }
}
if (Symbol.dispose) WinRateSession.prototype[Symbol.dispose] = WinRateSession.prototype.free;

/**
 * 批量计算选手组对靶子组的平均胜率，按标签返回汇总。
 * @param {string[]} target_groups
 * @param {string[]} player_groups
 * @param {number} total_rounds
 * @param {string[] | null} [player_labels]
 * @param {boolean | null} [keep_rq]
 * @param {number | null} [thread]
 * @returns {CliBatchRateResult[]}
 */
export function batch_rate(target_groups, player_groups, total_rounds, player_labels, keep_rq, thread) {
    const ptr0 = passArrayJsValueToWasm0(target_groups, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArrayJsValueToWasm0(player_groups, wasm.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN;
    var ptr2 = isLikeNone(player_labels) ? 0 : passArrayJsValueToWasm0(player_labels, wasm.__wbindgen_malloc);
    var len2 = WASM_VECTOR_LEN;
    const ret = wasm.batch_rate(ptr0, len0, ptr1, len1, total_rounds, ptr2, len2, isLikeNone(keep_rq) ? 0xFFFFFF : keep_rq ? 1 : 0, isLikeNone(thread) ? Number.MAX_SAFE_INTEGER : (thread) >>> 0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v4 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v4;
}

/**
 * 以正且有限的 target_factors 加权目标组；权重数组必须与目标组等长。
 * @param {string[]} target_groups
 * @param {Float64Array} target_factors
 * @param {string[]} player_groups
 * @param {number} total_rounds
 * @param {string[] | null} [player_labels]
 * @param {boolean | null} [keep_rq]
 * @param {number | null} [thread]
 * @returns {CliBatchRateResult[]}
 */
export function batch_rate_factored(target_groups, target_factors, player_groups, total_rounds, player_labels, keep_rq, thread) {
    const ptr0 = passArrayJsValueToWasm0(target_groups, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArrayF64ToWasm0(target_factors, wasm.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN;
    const ptr2 = passArrayJsValueToWasm0(player_groups, wasm.__wbindgen_malloc);
    const len2 = WASM_VECTOR_LEN;
    var ptr3 = isLikeNone(player_labels) ? 0 : passArrayJsValueToWasm0(player_labels, wasm.__wbindgen_malloc);
    var len3 = WASM_VECTOR_LEN;
    const ret = wasm.batch_rate_factored(ptr0, len0, ptr1, len1, ptr2, len2, total_rounds, ptr3, len3, isLikeNone(keep_rq) ? 0xFFFFFF : keep_rq ? 1 : 0, isLikeNone(thread) ? Number.MAX_SAFE_INTEGER : (thread) >>> 0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v5 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v5;
}

/**
 * 同步收集规范回放为普通 JS 对象，并不是 JSON 字符串。
 *
 * max_rounds 为正数回合预算；正常截断仍返回结果，Runtime 失败抛出带 code 的值。
 * 完整帧和快照保存在内存中，长对局可用 BattleSession 按需取帧。
 * @param {string} raw_input
 * @param {BattleOptions | null} [options]
 * @returns {BattleReplay}
 */
export function battle_replay(raw_input, options) {
    const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.battle_replay(ptr0, len0, isLikeNone(options) ? 0 : addToExternrefTable0(options));
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * 卡牌前端的兼容入口：入参校验与 [`battle_replay_with_actions`] 相同，运行时语义更宽松。
 *
 * 点名的技能放不出来（未装备、MP 不足）时降级为普通攻击，并在战报里写
 * 「\[1\]的指定技能无法生效，改为普通攻击」；选不出目标时暂停并保留这一手。
 * 非法三元组、编号越界与不存在的行动者仍然抛 INVALID_ARGUMENT。
 * @param {string} raw_input
 * @param {Uint32Array} actions
 * @param {BattleOptions | null} [options]
 * @returns {BattleReplay}
 */
export function battle_replay_forced(raw_input, actions, options) {
    const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArray32ToWasm0(actions, wasm.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.battle_replay_forced(ptr0, len0, ptr1, len1, isLikeNone(options) ? 0 : addToExternrefTable0(options));
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * 用外部行动脚本收集回放；`actions` 是 `[actor, skill, packed]` 三元组。
 *
 * skill 用 overlay 的公开编号 0..24，255 表示普通攻击；packed 低字节是抽牌时掷好的
 * MP 消耗（传 0 表示由引擎现场掷），高字节是药水编号。受控单位缺指令时返回
 * `paused_actor`，此时 `stop_reason` 为 `"paused"`，但 `status` 仍是 `"running"`、
 * `finished` 为 false；追加指令后重新调用即可。脚本为空时与 [`battle_replay`] 等价。
 * @param {string} raw_input
 * @param {Uint32Array} actions
 * @param {BattleOptions | null} [options]
 * @returns {BattleReplay}
 */
export function battle_replay_with_actions(raw_input, actions, options) {
    const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArray32ToWasm0(actions, wasm.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.battle_replay_with_actions(ptr0, len0, ptr1, len1, isLikeNone(options) ? 0 : addToExternrefTable0(options));
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * 返回 tswn_core 的版本号。
 * @returns {string}
 */
export function core_version() {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.core_version();
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * 用默认 custom runtime 运行一次规范化对局，返回标准化运行结果。
 * @param {string} raw_input
 * @param {number} max_rounds
 * @returns {RuntimeNormalizedRunView}
 */
export function default_custom_runtime_normalized_run(raw_input, max_rounds) {
    const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.default_custom_runtime_normalized_run(ptr0, len0, max_rounds);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * 返回普通对局的默认评估口径。
 * @returns {number}
 */
export function default_eval_rq() {
    const ret = wasm.default_eval_rq();
    return ret;
}

/**
 * 同步收集旧页面格式回放；options.capture_replay=false 时仍推进，但不保存 frames。
 * 需要明确截断原因与规范 DTO 时使用 battle_replay 或 BattleSession。
 * @param {string} raw_input
 * @param {FightOptions | null} [options]
 * @returns {FightReplay}
 */
export function fight(raw_input, options) {
    const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.fight(ptr0, len0, isLikeNone(options) ? 0 : addToExternrefTable0(options));
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * 同步运行旧页面兼容对局并返回最终摘要；整个调用完成前不让出事件循环。
 * @param {string} raw_input
 * @param {FightOptions | null} [options]
 * @returns {FightSummary}
 */
export function fight_summary(raw_input, options) {
    const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.fight_summary(ptr0, len0, isLikeNone(options) ? 0 : addToExternrefTable0(options));
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * 返回 forced action 的命中计数（诊断用）。
 * @returns {number}
 */
export function forced_hits() {
    const ret = wasm.forced_hits();
    return ret >>> 0;
}

/**
 * 返回 forced action 的触发计数（诊断用）。
 * @returns {number}
 */
export function forced_taken() {
    const ret = wasm.forced_taken();
    return ret >>> 0;
}

/**
 * 按 against 顺序同步比较 target 与每个对手，每项文本表示一个多行队伍。
 * 任一对局失败则整次调用抛错，不返回已完成的数组前缀。
 * @param {string} target
 * @param {string[]} against
 * @param {number} total_rounds
 * @param {WinRateOptions | null} [options]
 * @returns {GroupWinRateResult[]}
 */
export function group_win_rate(target, against, total_rounds, options) {
    const ptr0 = passStringToWasm0(target, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArrayJsValueToWasm0(against, wasm.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.group_win_rate(ptr0, len0, ptr1, len1, total_rounds, isLikeNone(options) ? 0 : addToExternrefTable0(options));
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * 计算 target 对多个 against 的胜率汇总，可指定总轮数与 eval_rq。
 * @param {string} target
 * @param {string[]} against
 * @param {number} total_rounds
 * @param {number | null} [eval_rq]
 * @param {number | null} [thread]
 * @returns {CliGroupWinRateResult[]}
 */
export function group_win_rate_summary(target, against, total_rounds, eval_rq, thread) {
    const ptr0 = passStringToWasm0(target, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArrayJsValueToWasm0(against, wasm.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.group_win_rate_summary(ptr0, len0, ptr1, len1, total_rounds, !isLikeNone(eval_rq), isLikeNone(eval_rq) ? 0 : eval_rq, isLikeNone(thread) ? Number.MAX_SAFE_INTEGER : (thread) >>> 0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * 返回图标形状和颜色索引的普通 JS 对象，不含 PNG 像素数据。
 * @param {string} name
 * @returns {CliIconInfo}
 */
export function icon_info(name) {
    const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.icon_info(ptr0, len0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * 返回按行排列的 16×16 RGBA 像素，共 1024 字节，可用于 ImageData。
 * @param {string} name
 * @returns {Uint8Array}
 */
export function name_to_icon_rgba(name) {
    const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.name_to_icon_rgba(ptr0, len0);
    var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v2;
}

/**
 * 返回带 `data:image/png;base64,` 前缀的图标文本，可直接作为图片 URL。
 * @param {string} name
 * @returns {string}
 */
export function name_to_png_base64(name) {
    let deferred2_0;
    let deferred2_1;
    try {
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.name_to_png_base64(ptr0, len0);
        deferred2_0 = ret[0];
        deferred2_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
    }
}

/**
 * 返回独立的 PNG 文件字节，JS 侧为字节数组；不含 Base64/data URL 前缀。
 * @param {string} name
 * @returns {Uint8Array}
 */
export function name_to_png_bytes(name) {
    const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.name_to_png_bytes(ptr0, len0);
    var v2 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v2;
}

/**
 * 按行解析名字组合并计算选定模式；keep_rq 为真使用普通构建口径。
 * @param {string} raw_input
 * @param {number} total_rounds
 * @param {string[] | null} [modes]
 * @param {boolean | null} [keep_rq]
 * @param {number | null} [thread]
 * @returns {CliNamerPfResult[]}
 */
export function namer_pf(raw_input, total_rounds, modes, keep_rq, thread) {
    const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    var ptr1 = isLikeNone(modes) ? 0 : passArrayJsValueToWasm0(modes, wasm.__wbindgen_malloc);
    var len1 = WASM_VECTOR_LEN;
    const ret = wasm.namer_pf(ptr0, len0, total_rounds, ptr1, len1, isLikeNone(keep_rq) ? 0xFFFFFF : keep_rq ? 1 : 0, isLikeNone(thread) ? Number.MAX_SAFE_INTEGER : (thread) >>> 0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
}

/**
 * 计算选手与队友组合的配对表现，返回逐项结果。
 * @param {string[]} target_groups
 * @param {string[]} players
 * @param {string[]} teammates
 * @param {number} head
 * @param {number} total_rounds
 * @param {boolean | null} [keep_rq]
 * @param {number | null} [thread]
 * @returns {CliPairRateResult[]}
 */
export function pair_rate(target_groups, players, teammates, head, total_rounds, keep_rq, thread) {
    const ptr0 = passArrayJsValueToWasm0(target_groups, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArrayJsValueToWasm0(players, wasm.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN;
    const ptr2 = passArrayJsValueToWasm0(teammates, wasm.__wbindgen_malloc);
    const len2 = WASM_VECTOR_LEN;
    const ret = wasm.pair_rate(ptr0, len0, ptr1, len1, ptr2, len2, head, total_rounds, isLikeNone(keep_rq) ? 0xFFFFFF : keep_rq ? 1 : 0, isLikeNone(thread) ? Number.MAX_SAFE_INTEGER : (thread) >>> 0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v4 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v4;
}

/**
 * 对带靶子权重的搭档组合评分；head 控制最终汇总的头部搭档数量。
 * @param {string[]} target_groups
 * @param {Float64Array} target_factors
 * @param {string[]} players
 * @param {string[]} teammates
 * @param {number} head
 * @param {number} total_rounds
 * @param {boolean | null} [keep_rq]
 * @param {number | null} [thread]
 * @returns {CliPairRateResult[]}
 */
export function pair_rate_factored(target_groups, target_factors, players, teammates, head, total_rounds, keep_rq, thread) {
    const ptr0 = passArrayJsValueToWasm0(target_groups, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArrayF64ToWasm0(target_factors, wasm.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN;
    const ptr2 = passArrayJsValueToWasm0(players, wasm.__wbindgen_malloc);
    const len2 = WASM_VECTOR_LEN;
    const ptr3 = passArrayJsValueToWasm0(teammates, wasm.__wbindgen_malloc);
    const len3 = WASM_VECTOR_LEN;
    const ret = wasm.pair_rate_factored(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, head, total_rounds, isLikeNone(keep_rq) ? 0xFFFFFF : keep_rq ? 1 : 0, isLikeNone(thread) ? Number.MAX_SAFE_INTEGER : (thread) >>> 0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v5 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v5;
}

/**
 * 逐行解析名字组为多行队伍文本数组；double_plus 为真使用 ++，否则使用 +。
 * @param {string} content
 * @param {boolean | null} [double_plus]
 * @returns {string[]}
 */
export function parse_group_lines(content, double_plus) {
    const ptr0 = passStringToWasm0(content, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.parse_group_lines(ptr0, len0, isLikeNone(double_plus) ? 0xFFFFFF : double_plus ? 1 : 0);
    var v2 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v2;
}

/**
 * 以 mode 指定单项评分，省略时用 normal；返回分数、胜场/总场、失败统计和耗时。
 * @param {string} raw_input
 * @param {number} total_rounds
 * @param {string | null} [mode]
 * @param {number | null} [eval_rq]
 * @param {number | null} [thread]
 * @returns {CliScoreResult}
 */
export function score(raw_input, total_rounds, mode, eval_rq, thread) {
    const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    var ptr1 = isLikeNone(mode) ? 0 : passStringToWasm0(mode, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    var len1 = WASM_VECTOR_LEN;
    const ret = wasm.score(ptr0, len0, total_rounds, ptr1, len1, !isLikeNone(eval_rq), isLikeNone(eval_rq) ? 0 : eval_rq, isLikeNone(thread) ? Number.MAX_SAFE_INTEGER : (thread) >>> 0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * 比较两个多行队伍并返回 CLI 胜率摘要；所有计算同步完成后才返回。
 * @param {string} team1
 * @param {string} team2
 * @param {number} total_rounds
 * @param {number | null} [eval_rq]
 * @param {number | null} [thread]
 * @returns {CliWinRateResult}
 */
export function team_win_rate_summary(team1, team2, total_rounds, eval_rq, thread) {
    const ptr0 = passStringToWasm0(team1, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passStringToWasm0(team2, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len1 = WASM_VECTOR_LEN;
    const ret = wasm.team_win_rate_summary(ptr0, len0, ptr1, len1, total_rounds, !isLikeNone(eval_rq), isLikeNone(eval_rq) ? 0 : eval_rq, isLikeNone(thread) ? Number.MAX_SAFE_INTEGER : (thread) >>> 0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * 将单名转换为 DIY 文本；old/minions 省略时为 false，冲突选项由 core 校验。
 * @param {string} name
 * @param {boolean | null} [old]
 * @param {boolean | null} [minions]
 * @returns {string}
 */
export function to_diy(name, old, minions) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.to_diy(ptr0, len0, isLikeNone(old) ? 0xFFFFFF : old ? 1 : 0, isLikeNone(minions) ? 0xFFFFFF : minions ? 1 : 0);
        var ptr2 = ret[0];
        var len2 = ret[1];
        if (ret[3]) {
            ptr2 = 0; len2 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred3_0 = ptr2;
        deferred3_1 = len2;
        return getStringFromWasm0(ptr2, len2);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * 按输入顺序返回 DIY 文本数组；任一名字失败则抛错，不返回部分结果。
 * @param {string[]} names
 * @param {boolean | null} [old]
 * @param {boolean | null} [minions]
 * @returns {string[]}
 */
export function to_diy_batch(names, old, minions) {
    const ptr0 = passArrayJsValueToWasm0(names, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.to_diy_batch(ptr0, len0, isLikeNone(old) ? 0xFFFFFF : old ? 1 : 0, isLikeNone(minions) ? 0xFFFFFF : minions ? 1 : 0);
    if (ret[3]) {
        throw takeFromExternrefTable0(ret[2]);
    }
    var v2 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v2;
}

/**
 * 返回本 crate 的版本号。
 * @returns {string}
 */
export function version() {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.version();
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * WASM 模块入口：安装 panic hook。
 */
export function wasm_start() {
    wasm.wasm_start();
}

/**
 * 返回胜率计算的评估口径。
 * @returns {number}
 */
export function win_rate_eval_rq() {
    const ret = wasm.win_rate_eval_rq();
    return ret;
}

/**
 * 以 core CLI 口径计算第一组的计数、百分比胜率与纳秒耗时；省略 eval_rq 使用胜率默认值。
 * @param {string} raw_input
 * @param {number} total_rounds
 * @param {number | null} [eval_rq]
 * @param {number | null} [thread]
 * @returns {CliWinRateResult}
 */
export function win_rate_summary(raw_input, total_rounds, eval_rq, thread) {
    const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.win_rate_summary(ptr0, len0, total_rounds, !isLikeNone(eval_rq), isLikeNone(eval_rq) ? 0 : eval_rq, isLikeNone(thread) ? Number.MAX_SAFE_INTEGER : (thread) >>> 0);
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}

/**
 * 同步执行全部试验，返回第一组的百分比胜率；输入按空行分队。
 * total_rounds=0 返回已完成的零试验结果；thread 只接受 0/1，大批任务优先分步执行。
 * @param {string} raw_input
 * @param {number} total_rounds
 * @param {WinRateOptions | null} [options]
 * @returns {WinRateResult}
 */
export function win_rate_sync(raw_input, total_rounds, options) {
    const ptr0 = passStringToWasm0(raw_input, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.win_rate_sync(ptr0, len0, total_rounds, isLikeNone(options) ? 0 : addToExternrefTable0(options));
    if (ret[2]) {
        throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg_Error_30c8987f7c2ed4e2: function(arg0, arg1) {
            const ret = Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_Number_14af1003b8dd5ead: function(arg0) {
            const ret = Number(arg0);
            return ret;
        },
        __wbg_String_8564e559799eccda: function(arg0, arg1) {
            const ret = String(arg1);
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_bigint_get_as_i64_a2383202b9353e4c: function(arg0, arg1) {
            const v = arg1;
            const ret = typeof(v) === 'bigint' ? v : undefined;
            getDataViewMemory0().setBigInt64(arg0 + 8 * 1, isLikeNone(ret) ? BigInt(0) : ret, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, !isLikeNone(ret), true);
        },
        __wbg___wbindgen_boolean_get_5b446f51afd21013: function(arg0) {
            const v = arg0;
            const ret = typeof(v) === 'boolean' ? v : undefined;
            return isLikeNone(ret) ? 0xFFFFFF : ret ? 1 : 0;
        },
        __wbg___wbindgen_debug_string_4687d8d8c2017d52: function(arg0, arg1) {
            const ret = debugString(arg1);
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_in_92f62ee1427d9e49: function(arg0, arg1) {
            const ret = arg0 in arg1;
            return ret;
        },
        __wbg___wbindgen_is_bigint_b123553bed3bb382: function(arg0) {
            const ret = typeof(arg0) === 'bigint';
            return ret;
        },
        __wbg___wbindgen_is_object_3c45d4f2dde4e749: function(arg0) {
            const val = arg0;
            const ret = typeof(val) === 'object' && val !== null;
            return ret;
        },
        __wbg___wbindgen_is_undefined_8865fb403f8fe9d8: function(arg0) {
            const ret = arg0 === undefined;
            return ret;
        },
        __wbg___wbindgen_jsval_eq_02babf21faa37971: function(arg0, arg1) {
            const ret = arg0 === arg1;
            return ret;
        },
        __wbg___wbindgen_jsval_loose_eq_677f21e468d6b461: function(arg0, arg1) {
            const ret = arg0 == arg1;
            return ret;
        },
        __wbg___wbindgen_number_get_2e0e7dee9f701a71: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'number' ? obj : undefined;
            getDataViewMemory0().setFloat64(arg0 + 8 * 1, isLikeNone(ret) ? 0 : ret, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, !isLikeNone(ret), true);
        },
        __wbg___wbindgen_string_get_0380ccaa2f57f0d9: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_error_757e9472f8410341: function(arg0, arg1) {
            let deferred0_0;
            let deferred0_1;
            try {
                deferred0_0 = arg0;
                deferred0_1 = arg1;
                console.error(getStringFromWasm0(arg0, arg1));
            } finally {
                wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
            }
        },
        __wbg_get_with_ref_key_6412cf3094599694: function(arg0, arg1) {
            const ret = arg0[arg1];
            return ret;
        },
        __wbg_instanceof_ArrayBuffer_a99f175873e5d9b8: function(arg0) {
            let result;
            try {
                result = arg0 instanceof ArrayBuffer;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_instanceof_Uint8Array_828cef2aaacafc31: function(arg0) {
            let result;
            try {
                result = arg0 instanceof Uint8Array;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_isSafeInteger_717808ad6a54bd9e: function(arg0) {
            const ret = Number.isSafeInteger(arg0);
            return ret;
        },
        __wbg_length_7f3c00c40364105e: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_new_1dbf7428bba60a42: function(arg0) {
            const ret = new Uint8Array(arg0);
            return ret;
        },
        __wbg_new_227d7c05414eb861: function() {
            const ret = new Error();
            return ret;
        },
        __wbg_new_617a8cdb8bb1130e: function() {
            const ret = new Object();
            return ret;
        },
        __wbg_new_ee2291f50781bf1d: function() {
            const ret = new Array();
            return ret;
        },
        __wbg_now_aa4ccb83129e9e55: function() {
            const ret = Date.now();
            return ret;
        },
        __wbg_prototypesetcall_bc27214492979395: function(arg0, arg1, arg2) {
            Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
        },
        __wbg_set_6be42768c690e380: function(arg0, arg1, arg2) {
            arg0[arg1] = arg2;
        },
        __wbg_set_bea140a88be9b277: function(arg0, arg1, arg2) {
            arg0[arg1 >>> 0] = arg2;
        },
        __wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {
            const ret = arg1.stack;
            const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            const len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
            getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
        },
        __wbindgen_generic_0000000000000001: function(arg0) {
            // Cast intrinsic for `F64 -> Externref`.
            const ret = arg0;
            return ret;
        },
        __wbindgen_generic_0000000000000002: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000003: function(arg0) {
            // Cast intrinsic for `U64 -> Externref`.
            const ret = BigInt.asUintN(64, arg0);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            const offset = table.grow(4);
            table.set(0, undefined);
            table.set(offset + 0, undefined);
            table.set(offset + 1, null);
            table.set(offset + 2, true);
            table.set(offset + 3, false);
        },
    };
    return {
        __proto__: null,
        "./tswn_wasm_bg.js": import0,
    };
}

const BattleSessionFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_battlesession_free(ptr, 1));
const FightSessionFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_fightsession_free(ptr, 1));
const ScoreTestSessionFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_scoretestsession_free(ptr, 1));
const WinRateSessionFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_winratesession_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

function debugString(val) {
    // primitive types
    const type = typeof val;
    if (type == 'number' || type == 'boolean' || val == null) {
        return  `${val}`;
    }
    if (type == 'string') {
        return `"${val}"`;
    }
    if (type == 'symbol') {
        const description = val.description;
        if (description == null) {
            return 'Symbol';
        } else {
            return `Symbol(${description})`;
        }
    }
    if (type == 'function') {
        const name = val.name;
        if (typeof name == 'string' && name.length > 0) {
            return `Function(${name})`;
        } else {
            return 'Function';
        }
    }
    // objects
    if (Array.isArray(val)) {
        const length = val.length;
        let debug = '[';
        if (length > 0) {
            debug += debugString(val[0]);
        }
        for(let i = 1; i < length; i++) {
            debug += ', ' + debugString(val[i]);
        }
        debug += ']';
        return debug;
    }
    // Test for built-in
    const builtInMatches = /\[object ([^\]]+)\]/.exec(toString.call(val));
    let className;
    if (builtInMatches && builtInMatches.length > 1) {
        className = builtInMatches[1];
    } else {
        // Failed to match the standard '[object ClassName]'
        return toString.call(val);
    }
    if (className == 'Object') {
        // we're a user defined class or Object
        // JSON.stringify avoids problems with cycles, and is generally much
        // easier than looping through ownProperties of `val`.
        try {
            return 'Object(' + JSON.stringify(val) + ')';
        } catch (_) {
            return 'Object';
        }
    }
    // errors
    if (val instanceof Error) {
        return `${val.name}: ${val.message}\n${val.stack}`;
    }
    // TODO we could test for more things here, like `Set`s and `Map`s.
    return className;
}

function getArrayJsValueFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    const mem = getDataViewMemory0();
    const result = [];
    for (let i = ptr; i < ptr + 4 * len; i += 4) {
        result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));
    }
    wasm.__externref_drop_slice(ptr, len);
    return result;
}

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
        cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
}

function getStringFromWasm0(ptr, len) {
    return decodeText(ptr >>> 0, len);
}

let cachedUint32ArrayMemory0 = null;
function getUint32ArrayMemory0() {
    if (cachedUint32ArrayMemory0 === null || cachedUint32ArrayMemory0.byteLength === 0) {
        cachedUint32ArrayMemory0 = new Uint32Array(wasm.memory.buffer);
    }
    return cachedUint32ArrayMemory0;
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function isLikeNone(x) {
    return x === undefined || x === null;
}

function passArray32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getUint32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayF64ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 8, 8) >>> 0;
    getFloat64ArrayMemory0().set(arg, ptr / 8);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passArrayJsValueToWasm0(array, malloc) {
    const ptr = malloc(array.length * 4, 4) >>> 0;
    for (let i = 0; i < array.length; i++) {
        const add = addToExternrefTable0(array[i]);
        getDataViewMemory0().setUint32(ptr + 4 * i, add, true);
    }
    WASM_VECTOR_LEN = array.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(ptr, len) {
    numBytesDecoded += len;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true, fatal: true });
        cachedTextDecoder.decode();
        numBytesDecoded = len;
    }
    return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedFloat64ArrayMemory0 = null;
    cachedUint32ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;


    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('tswn_wasm_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
