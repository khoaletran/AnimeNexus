# Shared contracts · S1-A1 (P1-04)

**S1-A1 (P1-04) — DONE.** Ngày 2026-12-01, Lead đã duyệt contract tại commit `50f196b` trên nhánh `feature/contracts`. Các card phụ thuộc có thể sử dụng phiên bản này.

Nguồn định nghĩa là [shared types](../src/shared/types/index.ts) và [ConfigValidator](../src/shared/ConfigValidator.ts). Các trường bám theo mục 3.4.7 và 8.3 của `agent.md`. Snapshot của run dùng cùng ý nghĩa với mục 17.2.

## Kiểu dùng chung

| Kiểu                   | Trường và ý nghĩa                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Rarity`               | Một trong sáu giá trị ở bảng slot bên dưới. Rarity xác định số slot của form.                                                                                                                                                                                                                                                                                       |
| `Role`                 | `Fighter`, `Assassin`, `Marksman`, `Mage`, `Tank`, `Guardian`, `Healer`, `Buffer`, `Debuffer`, `Economist`, `Summoner`, `Controller`.                                                                                                                                                                                                                               |
| `CharacterFormConfig`  | `id`, `familyId`, `rarity`, một `primaryRole` và tối đa một `secondaryRole`. `skillIds` theo thứ tự slot. `passiveId` và `modelId` trỏ tới registry tương ứng. `nextFormIds` liệt kê các đích trực tiếp. `maxLevel` và `powerBudget` là baseline của form.                                                                                                          |
| `EvolutionRequirement` | `statId` xác định chỉ số và đơn vị của `minimum`. Ngưỡng đạt khi giá trị lớn hơn hoặc bằng `minimum`. `source` chỉ nhận `RUN_BUILD`, tức bonus build cá nhân hợp lệ trong run theo mục 3.4.4.                                                                                                                                                                       |
| `EvolutionEdgeConfig`  | `id` định danh cạnh có hướng từ `fromFormId` tới `toFormId`. `unlockRecipeId` tham chiếu recipe mở khóa meta. `minRunLevel`, toàn bộ `requirements` và các điều kiện tùy chọn `catalystItemId`, `trialId` mô tả điều kiện trong run.                                                                                                                                |
| `RunEvolutionState`    | `familyId`, `currentFormId`, snapshot quyền `unlockedFormIdsSnapshot` lấy lúc bắt đầu trận, mục tiêu tùy chọn `trackedFormId`, lịch sử form theo thứ tự `path` và phiên bản trạng thái `revision`. Path bắt đầu từ base và kết thúc ở form hiện tại. Chọn mục tiêu chỉ đổi tracking. Đây là kiểu trạng thái để service quản lý, nằm ngoài đầu vào validator config. |
| `WorldConfig`          | `id`, `name`, `theme`, kích thước arena `arenaSize`, danh sách ID `enemyPool`, `eliteModifiers`, `environmentalHazards`, lịch boss `bossWaves[{wave, bossId}]`, gợi ý `recommendedRoles`, `rewardTableId` và `waveProfileId`.                                                                                                                                       |
| `GachaBanner`          | `id`, `groupId` cho carryover pity, `type` thuộc `STANDARD / WORLD / FEATURED`, `currencyId`, giá `singleCost` và `multiCost`, mốc thời gian tùy chọn `startsAt` và `endsAt`. Mỗi mục trong `pool` có `characterId`, `rarity` và trọng số tương đối `weight`. `pity.epic` và `pity.legendary` là mốc lượt quay.                                                     |

Giá trị phần trăm dùng decimal. Ví dụ, bonus 30% ghi `0.30`, tăng 25 điểm phần trăm ghi `0.25`, armor cộng 40 ghi `40`. Đơn vị thuộc về định nghĩa stat. Các giá trị cấu hình là baseline. Ticket này chỉ ấn định số slot theo bảng ở mục 3.1.

| Rarity                    | Common | Rare | Epic | Legendary | Mythic | Secret |
| ------------------------- | -----: | ---: | ---: | --------: | -----: | -----: |
| Số phần tử của `skillIds` |      3 |    3 |    4 |         4 |      5 |      5 |

## Invariant của ConfigValidator

`validateConfig(catalog: ConfigCatalog): ConfigIssue[]` nhận catalog đã có đúng cấu trúc TypeScript. Kết quả rỗng nghĩa là tất cả invariant dưới đây đạt. Mỗi lỗi gồm `code`, `id` của bản ghi và `detail` để định vị tham chiếu hoặc giá trị. Caller có thể dựa vào `code` để xử lý lỗi.

| Mã lỗi                 | Invariant                                                                                                                                                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DUPLICATE_ID`         | Mỗi ID định nghĩa chỉ xuất hiện một lần trong toàn catalog, kể cả các registry ngoài. Nhiều bản ghi có thể tham chiếu cùng một ID. Truyền danh sách định nghĩa vào validator trước khi chuyển thành map để giữ được bản ghi trùng. |
| `INVALID_REFERENCE`    | Mỗi tham chiếu bắt buộc, và mỗi tham chiếu tùy chọn khi có giá trị, phải tồn tại đúng loại. Ví dụ, một enemy ID dùng ở `bossWaves[].bossId` vẫn báo lỗi dù enemy đó tồn tại.                                                       |
| `SKILL_SLOT_COUNT`     | Độ dài `skillIds` khớp rarity. Passive có trường riêng.                                                                                                                                                                            |
| `POOL_RARITY_MISMATCH` | Với mỗi mục trong pool, `characterId` xác định family và `baseFormId` của family xác định form nền. Rarity của mục phải bằng rarity của form nền đó. Lỗi ghi ID banner, ID family, rarity kỳ vọng và rarity đã khai báo.           |
| `CROSS_FAMILY`         | Base thuộc family khai báo nó. Hai đầu của mỗi cạnh thuộc cùng một family.                                                                                                                                                         |
| `EDGE_LIST_MISMATCH`   | Tập `nextFormIds` bằng tập đích từ các cạnh đi ra của form. Cấu hình cạnh giữ recipe và điều kiện chuyển dạng.                                                                                                                     |
| `CYCLE`                | Graph có hướng phải acyclic, kể cả các component tách khỏi base. Nhiều cạnh đi vào một form từ các nhánh khác nhau là hợp lệ.                                                                                                      |
| `UNREACHABLE`          | Từ `baseFormId` đã khai báo phải đi tới được mọi form của family theo chiều cạnh. Family chỉ có base là hợp lệ.                                                                                                                    |

### Quy ước đã duyệt

- `ConfigCatalog.families` chứa các cặp `{ id, baseFormId }`. Base được chỉ định tường minh vì family có thể bắt đầu ở nhiều rarity và ID trung lập không mang nghĩa nghiệp vụ.
- `forms`, `edges`, `worlds` và `banners` chứa các config có kiểu tương ứng. `references` nhận mảng ID theo từng registry ngoài. Registry chưa có nội dung dùng mảng rỗng. Các khóa là `skill`, `passive`, `model`, `recipe`, `stat`, `item`, `trial`, `enemy`, `modifier`, `hazard`, `boss`, `rewardTable`, `waveProfile`, `bannerGroup` và `currency`.
- `GachaBanner.pool[].characterId` tham chiếu family. Quy ước này giữ tên trường của mục 8.3 và phù hợp với kết quả quay mở family nền ở mục 4.4. `weight` là trọng số trong rarity. Tỷ lệ quay, tính pity, eligibility và tiêu catalyst thuộc các card nghiệp vụ sau.

## Kiểm tra

- `npm.cmd run typecheck` kiểm tra mã dự án ở chế độ strict.
- `npm.cmd run test:contracts` chạy unit test với fixture tổng hợp bằng Node có hỗ trợ chạy TypeScript trực tiếp (đã thử trên Node 24.22.3).
- `npm.cmd run build` biên dịch sang Luau. Trong cây Rojo, validator nằm tại `ReplicatedStorage.NexusShared.ConfigValidator`.

## Networking · S1-A2 (P1-05)

Server đăng ký hai remote chẩn đoán trong `ReplicatedStorage.IntentNetwork`. [Protocol.ts](../src/shared/networking/Protocol.ts) định nghĩa kiểu, schema và config dùng chung, được re-export tập trung qua [index.ts](../src/shared/networking/index.ts). `startPingServer()` trong [Server.ts](../src/shared/networking/Server.ts) trả về `{ folder, dispose }` để dọn connection và `IntentNetwork` một cách idempotent khi teardown. `connectPingClient()` trong [Client.ts](../src/shared/networking/Client.ts) trả về ba hàm sau.

| API client      | Remote và chiều truyền                                                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `send(intent)`  | Gửi RemoteEvent `PingEvent` tới server. `onReply(listener)` đăng ký nhận phản hồi trên cùng event và trả về connection để caller ngắt khi xong. Đăng ký listener trước khi gửi. |
| `query(intent)` | Gọi `PingQuery.InvokeServer` và nhận `PingReply`. Chỉ coroutine gọi trên client chờ kết quả. Server chỉ phục vụ `OnServerInvoke`.                                               |

Mỗi lần gửi có đúng một đối số dạng `{ requestId: string, payload: { sequence: number } }`. ID dài 1–64 byte. Sequence là số nguyên hữu hạn trong khoảng đóng từ 0 đến 2 147 483 647. Mọi khóa ngoài schema đều bị từ chối. Server lấy danh tính từ `Player` do Roblox chuyển vào callback. Các intent gameplay ở mục 17.3 cần schema và handler riêng khi card nghiệp vụ triển khai.

Kết quả thành công có dạng `{ ok: true, requestId, result: { sequence, serverTime } }`. `serverTime` là giây từ đồng hồ đơn điệu của server tại lần xử lý đầu tiên. Kết quả từ chối có dạng `{ ok: false, code, requestId? }`. Phản hồi trước khi xác thực xong envelope sẽ thiếu `requestId`. Với `PingEvent`, server bỏ phản hồi khi bị rate limit để hạn chế traffic chiều về. Client dùng event cần tự giới hạn thời gian chờ phản hồi.

| Mã                  | Ý nghĩa                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `INVALID_PAYLOAD`   | Sai số đối số, khóa, kiểu, độ dài hoặc khoảng giá trị.                                     |
| `RATE_LIMITED`      | Hết token trong bucket của người chơi hoặc bucket riêng của remote. Retry cũng tiêu token. |
| `REQUEST_CONFLICT`  | ID đang được giữ cho một route hoặc payload khác của cùng người chơi.                      |
| `IN_PROGRESS`       | Lần xử lý đầu chưa hoàn tất. Caller có thể thử lại cùng ID và payload.                     |
| `REPLAY_CACHE_FULL` | Cache đã đầy và các bản ghi còn hiệu lực. Request mới chưa chạy handler.                   |
| `HANDLER_ERROR`     | Handler ném lỗi. Server lưu phản hồi lỗi cho lần thử lại cùng ID.                          |

**Giới hạn và replay.** [IntentGate.ts](../src/shared/networking/IntentGate.ts) kiểm tra bucket tổng rồi bucket theo remote trước khi đọc payload. Baseline trong `networkConfig` là 16 token tổng, nạp 8/giây. Event có 8 token, nạp 4/giây. Query có 4 token, nạp 2/giây. Mỗi request tiêu một token ở mỗi bucket mà nó đi qua. Handler chỉ nhận payload đã dựng lại từ các trường hợp lệ.

Server giữ chỗ theo cặp `(UserId, requestId)` trước khi gọi handler. Trong cửa sổ replay, request qua rate limit với cùng route và cùng giá trị payload nhận đúng kết quả đã lưu. Tối đa 256 bản ghi mỗi người. Bản ghi hoàn tất hết hạn sau 30 giây. Sau thời hạn đó, ID có thể được xử lý như request mới. `PlayerRemoving` giải phóng toàn bộ trạng thái người chơi. Phạm vi bảo đảm là phiên trên một server.

**Log.** Mỗi lần từ chối được đếm theo người chơi, route và mã lỗi. Ở lần thứ 3 trong cửa sổ 10 giây, server ghi một cảnh báo chứa `UserId`, route, mã và số lần. Hệ thống chỉ ghi thống kê. Các ngưỡng, TTL và dung lượng cache đều nằm trong config.

Chạy `node --test src/tests/network.test.mjs` để kiểm tra lõi trong Node. Trong Studio Play, dùng `connectPingClient()` để gửi hai lần cùng ID và sequence qua `query`; cả hai phải trả cùng `serverTime`. Đổi sequence trong cửa sổ replay phải trả `REQUEST_CONFLICT`. Dùng một ID mới với `send` để kiểm tra listener nhận ACK.

### MoveIntentEvent (M0 Subtask 1)

- RemoteEvent `ReplicatedStorage.IntentNetwork.MoveIntentEvent` do [MoveProtocol.ts](../src/shared/networking/MoveProtocol.ts) định nghĩa.
- Payload intent: `{ requestId: string, payload: { x: number, z: number } }`, trong đó `x` và `z` thuộc khoảng `[-1, 1]` và hữu hạn; mọi khóa thừa hoặc `NaN`/`Infinity` bị `readMoveIntent` từ chối với `INVALID_PAYLOAD`. Server áp dụng rate limit qua `moveNetworkConfig` và chuẩn hóa hướng di chuyển ở [PlayerCharacterService.ts](../src/server/services/PlayerCharacterService.ts).

### CombatPresentationEvent (M0 Subtask 2)

- RemoteEvent `ReplicatedStorage.CombatNetwork.CombatPresentationEvent` (Server → Client, chỉ trình bày) do [CombatPresentationProtocol.ts](../src/shared/networking/CombatPresentationProtocol.ts) định nghĩa và [CombatService.ts](../src/server/services/CombatService.ts) phát.
- Các bản tin trình bày: `PlayerDamaged`, `PlayerDied`, `PlayerRespawned`, `EnemyDamaged`, `EnemyDied`. Client ([CombatFeedbackController.ts](../src/client/controllers/CombatFeedbackController.ts)) chỉ dùng để hiển thị hiệu ứng phản hồi (flash `Highlight`), không giữ hoặc tính toán HP/damage/cooldown.
