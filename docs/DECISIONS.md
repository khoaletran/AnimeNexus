# ANIME NEXUS — DECISION REGISTER

**Task ID:** S1-D1  
**Nguồn chuẩn:** `agent.md` (Mục 0.3, 12, 13.1, 21)  
**Quy tắc:** Không tự ý thay đổi quyết định nghiệp vụ, thiết kế hoặc kiến trúc đã chốt. Mọi thay đổi ảnh hưởng sản phẩm hoặc phạm vi MVP phải được Owner duyệt và ghi vào nhật ký dưới đây.

---

## 1. Quyết định Đã Chốt bởi Owner (01/12/2026)

### D10 — Tech Stack UI & Build
- **Trạng thái:** `CHỐT` (Owner approved 01/12/2026) · **Triển khai:** `TODO`
- **Nội dung:** Giao diện UI sử dụng **React Roblox + roblox-ts + Rojo + Charm**.
- **Ghi chú thực tế repository:** Kiểm tra `package.json` hiện tại mới chỉ có `roblox-ts` (`3.0.0`) và các package `@rbxts/*` cơ bản; React Roblox và Charm chưa được cài đặt. Cần xác minh phiên bản tương thích thực tế giữa `roblox-ts`, React Roblox và Charm trước khi khóa dependency và viết UI mới.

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
| **D10** | **CHỐT** | **UI sử dụng React Roblox + roblox-ts + Rojo + Charm** (cần kiểm tra version tương thích khi cài) | `TODO` |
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
