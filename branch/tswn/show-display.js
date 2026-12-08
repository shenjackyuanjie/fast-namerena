import { formatGlobalPlayerName, replayDisplayName } from "./show-utils.js?v=20261119-id-prefix";

/** 显示装饰绝不修改规范状态、片段、组成部分或结果。 */
export class BattleDisplay {
    constructor(players, loadIcon, nicknameForKey = () => "") {
        this.roots = new Map(players.map(player => [player.id, player]));
        this.loadIcon = loadIcon;
        this.nicknameForKey = nicknameForKey;
        this.iconClasses = new Map();
        this.iconBase64 = new Map();
        const leaders = new Map();
        this.teamLeaders = new Map();
        for (const player of players) {
            const team = player.input_team_index;
            if (team == null || player.owner_id != null) continue;
            const first = leaders.get(team);
            if (!first) {
                leaders.set(team, player);
            } else {
                // 实体 ID 按输入顺序分配，运行时的队伍和行动顺序可能被打乱。
                const leader = player.id < first.id ? player : first;
                leaders.set(team, leader);
                this.teamLeaders.set(team, leader);
            }
        }
    }

    nickname(actor) {
        if (actor.minion_kind != null && actor.minion_kind !== "clone") return "";
        const root = this.roots.get(actor.id) ?? this.roots.get(actor.owner_id) ?? actor;
        return this.nicknameForKey(root.id_name ?? root.display_name ?? "");
    }

    state(actor) {
        const root = this.roots.get(actor.root_owner_id ?? actor.owner_id ?? actor.id);
        const leader = this.teamLeaders.get(actor.input_team_index ?? root?.input_team_index);
        const iconActor = leader ?? actor;
        const iconKey = iconActor.icon_key ?? iconActor.id_name ?? `#${iconActor.id}`;
        if (!this.iconClasses.has(iconKey)) {
            const icon = this.loadIcon(iconKey);
            this.iconClasses.set(iconKey, this.iconClasses.size + 1);
            this.iconBase64.set(iconKey, icon);
        }
        const rawName = actor._raw_display_name ?? actor.display_name;
        const nickname = this.nickname(actor);
        const name = nickname || rawName;
        const displayLabel = nickname || rawName !== actor.display_name
            ? formatGlobalPlayerName(name, actor.id)
            : replayDisplayName(actor, actor.id);
        return {
            ...actor,
            _raw_display_name: rawName,
            display_name: name,
            display_label: displayLabel,
            icon_key: iconKey,
            icon_class_id: this.iconClasses.get(iconKey),
        };
    }

    states(states) { return (states ?? []).map(state => this.state(state)); }

    frame(frame) {
        const states = this.states(frame.states);
        const stateById = new Map(states.map(state => [state.id, state]));
        return {
            ...frame, states,
            rows: (frame.rows ?? []).map(row => ({
                ...row,
                clips: (row.clips ?? []).map(clip => {
                    const sidebar = this.states(clip.sidebar_states);
                    const byId = new Map([...stateById, ...sidebar.map(state => [state.id, state])]);
                    return {
                        ...clip,
                        sidebar_states: sidebar,
                        sidebar_previous_states: this.states(clip.sidebar_previous_states ?? clip.sidebar_states),
                        parts: (clip.parts ?? []).map(part => {
                            const actor = byId.get(part.player_id) ?? this.roots.get(part.player_id);
                            const nickname = part.kind === "player" && actor ? this.nickname(actor) : "";
                            if (part.kind !== "player") return { ...part };
                            const displayLabel = nickname
                                ? formatGlobalPlayerName(nickname, part.player_id ?? actor.id)
                                : actor ? replayDisplayName(actor, part.player_id) : part.display_label;
                            return { ...part, ...(nickname ? { text: nickname } : {}),
                                ...(displayLabel != null ? { display_label: displayLabel } : {}) };
                        }),
                    };
                }),
            })),
        };
    }

    battle(battle) {
        return {
            ...battle,
            players: this.states(battle.players),
            initial_states: this.states(battle.initial_states),
            final_states: this.states(battle.final_states),
        };
    }

    iconEntries() {
        return [...this.iconClasses].map(([key, id]) => ({
            icon_class_id: id, icon_png_base64: this.iconBase64.get(key),
        }));
    }
}
