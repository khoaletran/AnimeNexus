# ANIME NEXUS — PROGRESS TRACKER

**Task ID:** S1-D1  
**Nguồn chuẩn:** `agent.md` (Mục 0, 9.3, 11.3, 20)  
**Quy tắc trạng thái:** Mọi hạng mục mặc định là `TODO`. Chỉ chuyển sang `DONE` khi toàn bộ acceptance criteria đã được kiểm chứng thực tế. Nếu thiếu môi trường Roblox Studio hoặc asset thật, ghi `UNVERIFIED` hoặc `BLOCKED`. Không đánh dấu hoàn thành chỉ vì code compile.

---

## 1. Tiến độ 15 Phase (Roadmap Mục 9.3)

| Phase | Tên Phase | Tuần (Baseline) | Trạng thái | Verification | Ghi chú |
|---|---|---:|---|---|---|
| Phase 0 | Pre-production | 1 | `TODO` | `UNVERIFIED` | Chờ duyệt phạm vi, Art Bible, hợp đồng chia sẻ |
| Phase 1 | Foundation | 2 | `TODO` | `UNVERIFIED` | Khảo sát repo, setup cấu trúc chuẩn, typed network |
| Phase 2 | Core Combat | 3–4 | `TODO` | `UNVERIFIED` | Camera, movement, contact/i-frame, spatial grid |
| Phase 3 | Character & Skill | 5–6 | `TODO` | `UNVERIFIED` | 4 family nguyên bản, skill archetype, branch graph |
| Phase 4 | Enemy / Wave / Boss | 7–8 | `TODO` | `UNVERIFIED` | AI/aggro, budget, 6 archetype, 2 boss slice |
| Phase 5 | Roguelite & Build | 9–10 | `TODO` | `UNVERIFIED` | XP, 1/3 upgrade, 4-offer shop, stacking/caps, evolve |
| Phase 6 | Vertical Slice | 11 | `TODO` | `UNVERIFIED` | 1 arena, 10 wave, 2 boss, Solo 8–12 phút |
| Phase 7 | Data & Meta | 12–13 | `TODO` | `UNVERIFIED` | Profile, session lock, idempotency, rewards |
| Phase 8 | Evolution & Gacha | 14–15 | `TODO` | `UNVERIFIED` | Unlock recipe, Standard banner (khi đủ pool), pity |
| Phase 9 | Lobby | 16–17 | `TODO` | `UNVERIFIED` | Hub 3D, portals, quick menu, training sandbox |
| Phase 10 | Multiplayer | 18–20 | `TODO` | `UNVERIFIED` | Party, reserved server, co-op scaling, revive |
| Phase 11 | Content & UI | 21–23 | `TODO` | `UNVERIFIED` | 2 world, 8 family, 50 items, UI PC/mobile/gamepad |
| Phase 12 | Balance / Security / Optimization | 24–25 | `TODO` | `UNVERIFIED` | Seeded simulation, profiler, exploit test |
| Phase 13 | Alpha / Beta | 26–27 | `TODO` | `UNVERIFIED` | Telemetry, bug triage, release candidate review |
| Phase 14 | Release / Live Service | Sau gate 13 | `TODO` | `UNVERIFIED` | Chỉ publish khi có phê duyệt của owner |

---

## 2. Sprint 1 — Active Task Backlog

| Task ID | Branch | Owner | Phạm vi chính | Trạng thái | Ghi chú |
|---|---|---|---|---|---|
| `S1-C1 / P0-06` | `feature/assets` | Artist / Planner | `docs/ART_BIBLE.md` (Art Bible nguyên bản) | `TODO` | Đang chờ Lead duyệt |
| `S1-D1` | `feature/docs-skeleton` | Executor | Khung tài liệu `docs/` và templates (giữ nguyên `docs/API_CONTRACTS.md` của `S1-A1`) | `TODO` | Đang chờ review |
| `S1-A1` | `feature/contracts` | Lead | Shared contracts (`docs/API_CONTRACTS.md`, `ConfigValidator`) | `TODO` | Đang chờ Lead duyệt |
| `S1-B1 / P1-01` | `feature/repo-setup` | Engineer | Nền roblox-ts, Rojo, React Roblox và Charm | `DONE` | Build, typecheck, lint, test và đồng bộ nóng trong Studio đã qua |
| `S1-A2` | `TODO` | Lead | Chốt shared contracts & dependency stack (D10) | `TODO` | Chưa bắt đầu |
| `S1-B4 / P1-08, P1-09` | `feature/logger-cleanup` | Engineer | Logger theo module, cleanup tài nguyên runtime | `REVIEW` | Test Logger và fixture cleanup trên Studio Server đã qua |

Để kiểm tra lại cleanup, chạy `npm run build` và `rojo build tests/cleanup.project.json -o NexusCleanupCheck.rbxl`. Mở Place vừa tạo trong Studio, bấm **Play**, rồi chạy từ Command Bar của Server.

```luau
local storage = game:GetService("ServerStorage")
require(storage.CleanupSpec)(require(storage.Cleanup).Cleanup)
```

---

## 3. Mẫu Giao Task & Báo Cáo (Mục 11.3)

### 3.1. Template Giao Task
```text
Task ID: Pxx-nn
Owner / branch:
Phase / priority:
Goal:
In scope:
Out of scope:
Dependencies / shared contracts:
Acceptance criteria:
Tests / required Studio checks:
Asset dependencies:
Status: TODO | IN_PROGRESS | REVIEW | DONE | BLOCKED
```

### 3.2. Template Báo Cáo Hoàn Thành
```text
Task / Phase:
Implemented:
Files changed:
Decisions and reasons:
Commands/tests actually executed:
Results / evidence:
Manual checks still required:
Known issues / blockers:
Remaining acceptance criteria:
Next task:
```
