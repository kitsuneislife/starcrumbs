> **Summary.** Charter for P11, the review and polish round after P9 and P10: six parallel lotes (L17–L22), one per act, review their act end to end and fix or fill what they find; then one lote (L23) reviews the vertical integration of all six acts after the merge. It reuses the P9 and P10 models ([expansion-p9.md](expansion-p9.md), [expansion-p10.md](expansion-p10.md)) and states only what changes. Written by the orchestrator on 2026-12-13 from kitsuneislife's brief.

# P11 Review charter

## kitsuneislife's brief (2026-12-13)
Two expansion rounds are in. Now one agent per act, then one for the whole climb, focused on **review and improvement**:
- Everything coherent, consistent, robust and whole.
- Each mod used to its full potential in its act.
- Recipes and items in a progression that makes sense; recipes **connected** (modified to use items from other mods, following the pack's progression).
- Quests and branches that make sense and make the player **want** to chase them.
- The pack's unique mechanics well integrated; the progression itself **fun**.
- Gaps found may be filled with new content, made graceful. It must impress kitsuneislife and the player.

## What every act lote (L17–L22) delivers
1. **Playthrough review in thought.** Walk the act as a new player, from the gate that opens it to the gate that closes it, with JEI, the quest book and the console tests. Write a findings table in the research note: id, area (recipe, quest, mechanic, config, text, balance, robustness), severity (break, friction, missed potential, polish), finding, fix or reason left.
2. **Fix every break and friction** in the lote's scope; fix the best of the missed potential. Things outside the scope go to the report for L23.
3. **Recipe connection pass.** Every key item of the act (tools, machines, gate items, alloys) is checked: does its recipe use the act's other mods where it makes sense, and nothing from a later act? Add cross-mod ingredients where the link is natural, keeping the audit at 0 skips. Each new link is one line `A (thing) → B (what it unlocks)` in the report.
4. **Mod depth check.** Re-read the P10 depth audit for the act's mods; put any strong feature still unused to work, or say why it stays out.
5. **Quest pass.** Every quest of the act chapter and the lote's hub fragments: clear title and text in English and Portuguese, a reason to do it (story beat, a reward that pays into the next step, a teaser of what it unlocks), sensible dependencies (no dead ends, no orphan branch, optional branches marked as optional), rewards balanced across the act. Fill quest gaps for mechanics the book never teaches.
6. **Robustness.** KubeJS scripts load with no warning, tags and ids exist, events are safe for the island guard and co-op, every new mechanic has a console test in `tools/tests/act<N>.txt`.
7. **Graceful gap filling.** New content only where the review shows a hole, through the customization ladder (config, datapack, KubeJS). At most one new content mod per lote, only if no shipped mod can do it (pillar 6), with a research row; zero is the expected answer.
8. **Purpose text** for anything new, following D-106 (below).

## The integration lote (L23, after the merge)
Starts from main once L17–L22 are merged and green. It reads every lote report and the whole chain map, then reviews the climb as one: act transitions (what each act hands to the next), cross-act recipe links, item tiers and stats across acts (Tinkers materials, armor, Apotheosis, Iron's), economy (Market, contracts, coins) across acts, hub chapters versus act chapters, the moon calendar and seasons, terminology across EN and PT, and the items the act lotes flagged for it. It owns every shared file not owned by an act lote and may touch any act file for a cross-act fix.

## The six act lotes

| Lote | Act | Act chapter | Hubs it owns | Scripts it owns (besides `act<N>_*`) | Free moon phase if it adds a night event |
|---|---|---|---|---|---|
| L17 | 1 Spark | `act1_spark` | `welcome`, `seasons_kitchen` | `seasons_*` | 1 |
| L18 | 2 Smeltery | `act2_smeltery` | `coop`, `workshop` | `coop_*`, `island_teams.js`, `nether_seal.js` | 3 |
| L19 | 3 Slime & Brass | `act3_slime_brass` | `bestiary` | `creatures_*` | 5 |
| L20 | 4 Nether | `act4_nether` | `dungeons` | `dungeons_loot.js` | 6 |
| L21 | 5 Blaze | `act5_blaze` | `market` | none | 7 |
| L22 | 6 End | `act6_end` | `finale`, `ascension` | none | none left (Ascension is daytime or event-driven) |

`mod_entry_gates.js`, `tools/strings.jsonc`, `progression.jsonc` and `kubejs/config` stay shared: small localized edits only, under a comment naming the lote. A config file belongs to the lote whose act introduces the mod ([mods-acts3-6.md](mods-acts3-6.md)); another lote names a needed config change in its report.

## Ownership and reserved ranges
As in P10, with new numbers:
- Decisions: L17 D-164–D-173, L18 D-174–D-183, L19 D-184–D-193, L20 D-194–D-203, L21 D-204–D-213, L22 D-214–D-223, L23 D-224–D-233.
- Hub fragment bands (any hub, through `tools/quests/<chapter>.l<n>.jsonc` with `"extends"`): L17 y 51–53, L18 y 54.5–56.5, L19 y 58–60, L20 y 61.5–63.5, L21 y 65–67, L22 y 68.5–70.5. A hub's owner may also use free space in its own file.
- Task ids `P11-L<n>-T<k>`, branches `p11/l<n>-<slug>`.
- Text, audit maps, tests, docs: `tools/strings.d/l<n>.jsonc`, `tools/audit/progression.d/l<n>.jsonc`, `tools/tests/act<N>.txt`, own act doc section `## Review (P11, L<n>)`, research note `docs/knowledge/research/notes/2026-12-13-p11-l<n>-<slug>.md`, own section of [ideas.md](ideas.md).
- Orchestrator only: `docs/status.md`, `docs/index.md`, `docs/roadmap.md`, `CHANGELOG.md`, `docs/log/`, this charter, `progression-chains.md` (lotes report chain lines; the orchestrator compiles them).

## Purpose tooltip pattern (D-106, paste into every brief)
Locked items: one gold line "Act N: how to unlock it". Intermediates: one dark aqua line "Used for: ...". Hidden mechanics: a JEI information page, or a gray tooltip line when short. Portuguese: "Ato N:" and "Serve para:"; the End is "Fim", ender items "do Ender", Draconic items "draconium". Keys `starcrumbs.purpose.act<N>.*` and `starcrumbs.jei.act<N>.*`, one client script per act.

## Gates
As in P10: `pwsh tools/build-quests.ps1`, `packwiz refresh`, `pwsh tools/smoke-server.ps1 -AcceptEula -Fresh -Dump -Tests` (one server at a time; the script queues on a mutex), then `pwsh tools/audit/audit.ps1`: 0 crashes, 0 ERROR/FATAL lines, all tests pass, 0 skips, 0 late or unreachable items, 0 unmapped recipe types. In a worktree, copy `run/cache` from the main checkout before the first `-Fresh` run.

## Outcome (2026-12-13)
All seven lotes merged into main; record in [log/2026-12-13.md](../log/2026-12-13.md#p11-review), chains in [progression-chains.md](progression-chains.md), the whole climb in [integration-review.md](integration-review.md).
- 127 findings across the seven lotes (12 break, 38 friction, 38 missed potential, 39 polish); every break and friction was fixed or recorded with its reason.
- Every merge conflicted only in generated files and `decisions.md`; rebuilding the generated files and sorting the decisions was enough. Lesson for a next round: reserve a quests-builder rerun and a decisions sort in the merge script.
- The act lotes' "for L23" lists worked well: the integration lote started with 14 concrete cross-act items instead of a blank review.
