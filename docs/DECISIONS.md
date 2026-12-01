# ANIME NEXUS — DECISION REGISTER

**Task ID:** S1-D1  
**Nguồn chuẩn:** `agent.md` (Mục 0.3, 12, 13.1, 21)  
**Quy tắc:** Không tự ý thay đổi quyết định nghiệp vụ, thiết kế hoặc kiến trúc đã chốt. Mọi thay đổi ảnh hưởng sản phẩm hoặc phạm vi MVP phải được Owner duyệt và ghi vào nhật ký dưới đây.

---

## 1. Quyết định Đã Chốt bởi Owner (01/12/2026)

### D10 — Tech Stack UI & Build
- **Trạng thái:** `CHỐT` (Owner approved 01/12/2026) · **Triển khai:** Đã cài và xác minh nền S1-B1
- **Nội dung:** Giao diện UI sử dụng **React Roblox + roblox-ts + Rojo + Charm**.

| Thành phần | Phiên bản | Lý do |
| --- | --- | --- |
| `@rbxts/react` | `17.3.13-ts.1` | Binding React Roblox cho roblox-ts. |
| `@rbxts/react-roblox` | `17.3.13-ts.1` | Peer dependency yêu cầu `@rbxts/react@^17.3.13-ts.1`. Cặp cùng bản dùng runtime `@rbxts-js`, được Rojo ánh xạ vào `rbxts_include/node_modules`. |
| `@rbxts/charm` | `0.11.1` | Gói state Luau có khai báo TypeScript, không khai báo dependency runtime hoặc peer dependency. |
| `roblox-ts` / TypeScript | `3.0.0` / `5.5.3` | Giữ compiler của prototype và dùng đúng bản TypeScript mà compiler khóa. |
| Rojo | `7.6.1` | Giữ bản đã khóa trong `rokit.toml` và dùng cùng bản cho CLI và plugin khi kiểm tra. |
| ESLint / typescript-eslint / Prettier | `10.16.0` / `8.74.0` / `3.10.1` | typescript-eslint khai báo tương thích với ESLint 10 và TypeScript 5.5.3. ESLint 10 dùng được trên Node 24 đã kiểm tra. |

Phiên bản npm được đối chiếu qua `npm view`, manifest đã cài và `package-lock.json`. Các hướng dẫn ánh xạ thư viện và đồng bộ Studio theo tài liệu của nhà phát hành. [React Roblox](https://github.com/littensy/rbxts-react) · [Charm](https://github.com/littensy/charm) · [Rojo trên Roblox Creator Hub](https://create.roblox.com/docs/projects/rojo)

S1-B1 dùng một Place trống theo phạm vi ticket. `default.project.json` đồng bộ `src/shared`, `src/client` và `src/server` qua đầu ra roblox-ts. `src/tests` dành cho kiểm tra ngoài Place. Prototype dùng dự án Rojo và đầu ra riêng.

TypeScript bật `skipLibCheck` vì `@rbxts/types@1.0.963` báo lỗi trong các tệp khai báo khi chạy `tsc` trực tiếp. `strict` tiếp tục áp dụng cho mã dự án.

### D16 — Thiết kế Nguyên bản & Quyền IP
- **Trạng thái:** `CHỐT` (Owner approved 01/12/2026) · **Triển khai:** `TODO`
- **Nội dung:** Giữ nguyên cơ chế gameplay trong `agent.md`, nhưng toàn bộ nhân vật, model 3D, trang phục, hình dáng skill, VFX và tên gọi phải **100% NGUYÊN BẢN**.
  - **KHÔNG** dùng nguyên thiết kế anime có bản quyền rồi chỉ đổi tên.
  - Sử dụng định danh trung lập (ví dụ: `fam_rubber_brawler`, `form_rubber_base`).
  - Ảnh concept trong `agent.md` (`references/hub_concept.png`, `references/battle_hud_concept.png`) chỉ là tham chiếu bố cục không gian/HUD; không sao chép số liệu và không dùng làm asset triển khai.

---

## 2. Bảng Tổng Hợp Decision Register (`D01`–`D18`)

| ID | Trạng thái | Quyết định / Điểm cần xử lý | Trạng thái triển khai |
|---|---|---|---|
| D01 | Hướng đã thống nhất | Roblox survival roguelite giống Brotato, trực tiếp điều khiển, solo/co-op 1–4 | `TODO` |
| D02 | Hướng đã thống nhất | Auto skill, Dash/Ultimate manual, contact damage có i-frame | `TODO` |
| D03 | Yêu cầu người dùng | 3–5 skill theo rarity; một family nhiều biến thể, tiến hóa theo chỉ số trong trận và phải unlock ngoài trận | `TODO` |
| D04 | Hướng đã thống nhất | Nhánh tiến hóa tham chiếu (Rubber Brawler): Speed → Gear 2-like, Power → Gear 3-like, nhánh 4 ba hướng, nhánh 5 kế thừa nhánh; ngưỡng level/stat là baseline | `TODO` |
| D05 | Yêu cầu người dùng | Hub 3D trong game và skill/cooldown ở góc dưới phải; ảnh concept chỉ là hình tham chiếu | `TODO` |
| D06 | Hướng đã thống nhất | Có Heal/Support/Tank và đa dạng role; không ép một đội hình hoặc một hero | `TODO` |
| D07 | Hướng đã thống nhất | Chống power creep, cùng ngân sách Mythic/Secret, không spam stacking/hidden scaling | `TODO` |
| D08 | Hướng đề xuất | 6 rarity, 12 role, 21 family, 8 world toàn dự án; MVP 8 family/2 world/~16 form/20 wave; phạm vi cụ thể cần owner duyệt | `TODO` |
| D09 | Hướng đề xuất | Free-only Gacha, Pity và đổi trực tiếp; roster MVP chưa đủ pool Epic/Legendary base → feature-gate hoặc bổ sung family sau duyệt, không thay rate bí mật | `TODO` |
| **D10** | **CHỐT** | **UI sử dụng React Roblox + roblox-ts + Rojo + Charm** (phiên bản nền ghi ở mục D10) | Đã xác minh nền S1-B1 |
| D11 | Cần chốt | Ngưỡng damage/cooldown/XP/shop/drop/skill ratio, form budget normalize đầu run, heal/utility coefficients (mới là baseline thử nghiệm) | `TODO` |
| D12 | Cần chốt | Các cây form đầy đủ ngoài nhánh tham chiếu đầu tiên; cooldown các family khác là prototype | `TODO` |
| D13 | Cần chốt | Meta recipe skip rarity, thời gian farm, drop rate, catalyst trial và offer fairness (cần test seeded) | `TODO` |
| D14 | Cần chốt | Full 9-form tree có trong MVP hay chỉ hoàn thiện một nhánh trước | `TODO` |
| D15 | Cần chốt | Owner/partner, thời gian làm, chi phí, doanh thu, quyền sở hữu game/IP | `TODO` |
| **D16** | **CHỐT** | **Thiết kế 100% nguyên bản, ID trung lập (`fam_*`, `form_*`), không dùng thiết kế anime đổi tên** | `TODO` |
| D17 | Cần chốt | Kết quả profiling, thiết bị mục tiêu, khả năng đạt 200–300 quái, mốc 8–12 tuần | `TODO` |
| D18 | Cần chốt | Timeout upgrade choice, sell item, per-player XP/Crystal distribution, rejoin grace và max boss overflow | `TODO` |

---

## 3. Mẫu Ghi Nhận Quyết Định Mới (ADR Template)

```markdown
### Dxx — <Tiêu đề ngắn>
- **Ngày:** <YYYY-MM-DD>
- **Trạng thái:** `PROPOSED` | `CHỐT` | `SUPERSEDED`
- **Người đề xuất / Người duyệt:** `<Tên>` / `<Owner/Lead>`
- **Bối cảnh:** <Vấn đề cần giải quyết>
- **Quyết định:** <Phương án được chọn>
- **Hệ quả / Phạm vi ảnh hưởng:** <Tác động tới code, UI, balance hoặc asset>
```
