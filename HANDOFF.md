# HANDOFF.md: running log, newest entry first

Each entry: date, tool, what changed, what is half-finished, what to do next, decisions made.

## 2026-12-10 (later) · Claude Code

**What changed**

- The owner tested `1.0.2-test.2` and approved it ("It all works").
- `package.json` and the manifest are set to **1.0.2**; on merge, `store-tag.yaml` tags `v1.0.2`.
- Production is now 1.0.2. `CHANGELOG.md`, `WHATS_NEW.md`, `AGENTS.md` and `STATUS.md` are updated to match.

**Half-finished**

- The owner still has to submit `v1.0.2` in the Bitfocus Developer Portal.
- Still open from the review: M3, L3, L5, L7.

**Next**

1. Owner: Developer Portal → My Connections → iConnectivity Interfaces → Submit Version → v1.0.2.
2. Later: M3 (with an upgrade script), L3, L5 and L7, then the recovery/endurance checklist.

**Decisions**

- Production is 1.0.2.

## 2026-12-10 · Claude Code

**What changed**

- Fixed six of the non-blocking findings from the Bitfocus 1.0.0 review, each with a test that fails on 1.0.1 and passes now:
  - M1: fixed-local-port reconnect after saving settings;
  - M2: stale preset name after a recall outside regular-RTP monitoring;
  - L1: repeated live-monitoring log lines;
  - L2: every RTP packet republished all variables;
  - L4: the module could not start without ALSA;
  - L6: the upgrade reset a custom configuration port.
- 110 tests pass. `package.json` stays at 1.0.1, so the download page publishes this as `1.0.2-test.N`.
- Records updated: `CHANGELOG.md` (1.0.2 unreleased), `WHATS_NEW.md`, `AGENTS.md`, `STATUS.md` (Candidate and testing scope).

**Half-finished**

- The 1.0.2 Candidate needs the owner's live test (scope in `STATUS.md`).
- Still open from the review: M3, L3, L5, L7.

**Next**

1. The owner tests the `1.0.2-test.N` download on a Sunday.
2. If good: set `package.json` and the manifest to 1.0.2 (`store-tag.yaml` tags `v1.0.2`). The owner submits it in the Developer Portal and promotes it to Production.
3. Later: M3 (with an upgrade script), L3, L5 and L7, then the recovery/endurance checklist.

**Decisions**

- No version bump until the owner approves the test build.

## 2026-11-19 (later) · Claude Code

**What changed**

- The owner answered the open questions from the first entry:
  - 1.0.1 is approved and published in Companion's module list.
  - 1.0.1 is the version trusted for live use.
  - Codex and Claude keep separate branches (`codex/...`, `claude/...`).
  - The older notes `PROJECT_CONTEXT.md` and `README_AI.md` are retired. Their content is in git history if ever needed.
  - Other connections probably kept their settings in the Companion 5.1 update.
- `AGENTS.md` and `STATUS.md` were updated to match: Production 1.0.1, Candidate none.

**Half-finished**

- The review findings M1–M3 and L1–L7 are still open.
- The Companion 5.1 settings loss is unexplained. It seems specific to this module (likely the manually imported version), but this is not confirmed.

**Next**

1. Fix M1, M2 and L6 as a test build for the owner to run on a Sunday. Then submit 1.0.2 when he approves.
2. At the next Companion update, ask the owner whether this module kept its settings.

**Decisions**

- Production is 1.0.1.
- `AGENTS.md`, `HANDOFF.md` and `STATUS.md` are the only handoff records.

## 2026-11-19 · Claude Code

**What changed**

- Added the shared hand-off setup so Claude Code and Codex can take turns:
  - `AGENTS.md` was rewritten as the single source of truth.
  - `CLAUDE.md` points Claude to `AGENTS.md` and this file.
  - This log was started.
- The owner's copy (`mikecreates86/companion-module-iconnectivity-interfaces`) was brought up to date with this repository on 2026-11-18. Its hourly download workflow is now running, and 1.0.1 is published there as Latest.
- That earlier pending step in `STATUS.md` is now done.

**Where the project stands**

- Store versions:
  - 1.0.0 was submitted on 2026-11-10. The Bitfocus review asked for 5 template changes.
  - 1.0.1 has those changes (2026-11-12) and was submitted by the owner. Its review result is not yet known.
- The module code is unchanged since 0.15.3, which the owner runs in live use.
- 102 automated tests pass.

**Half-finished**

- The 1.0.1 review is pending in the Bitfocus Developer Portal.
- The non-blocking review findings M1–M3 and L1–L7 (listed in `AGENTS.md`) are not fixed. They change module behaviour, so they need a test build that the owner runs on the real equipment.
- A settings-loss report after updating Companion 5.0.7 → 5.1.0 is unresolved. It is waiting on the owner: did other connections keep their settings?
- Old branches `codex/claude-handoff`, `codex/record-0.14.22` and `unifi-recovery-test` remain on the owner's copy. The cloud workspace could not delete them. They are harmless.

**Next**

1. The owner answers the TODOs in `AGENTS.md`: 1.0.1 review status, trusted-for-live-use version, branch naming, whether to retire `PROJECT_CONTEXT.md` and `README_AI.md`, and the Companion 5.1 question.
2. Update `STATUS.md` (Production/Candidate) to match the owner's answer.
3. After 1.0.1 is approved, fix M1, M2 and L6 first as a test build (`1.0.2-test.N`), for the owner to run on a Sunday before submitting 1.0.2.

**Decisions**

- `AGENTS.md` wins over any other document.
- This Bitfocus repository is the only place to develop. The owner's copy is only the download page.
