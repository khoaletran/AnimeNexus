# ANIME NEXUS — ASSET MANIFEST

**Task ID:** S1-D1  
**Nguồn chuẩn:** `agent.md` (Mục 10.1, 19.1) & `docs/ART_BIBLE.md` (Quyết định D16)

> **Quy tắc bắt buộc:**
> 1. Mọi asset key phải tuân thủ quy ước đặt tên trung lập: `char_<family>_<form>`, `enemy_<world>_<archetype>`, `vfx_<type>_<variant>`, `icon_skill_<family>_<skill>`, `portrait_<family>_<form>`, `anim_<rig>_<action>`, `env_<world>_<module>`.
> 2. **KHÔNG** bịa đặt `robloxAssetId`. Để `NULL` hoặc `PLACEHOLDER` cho tới khi import thật và xác minh trong Roblox Studio.
> 3. **KHÔNG** bịa đặt giấy phép (`licenseProvenance`). Mọi asset phải qua `LEGAL_REVIEW` (đặc biệt tuân thủ D16: thiết kế 100% nguyên bản, không dùng thiết kế anime đổi tên).
> 4. Trạng thái hợp lệ: `TODO` | `PLACEHOLDER` | `WIP` | `LEGAL_REVIEW` | `APPROVED` | `BLOCKED`.
> 5. **Lưu ý tài nguyên prototype cũ:** Các file hiện có trong `assets/strawhat/` và `assets/studio/` là dữ liệu thử nghiệm cũ chưa qua kiểm duyệt nguyên bản D16, **không** được xem là asset production đã duyệt.

---

## 1. Bảng Đăng ký Asset Production

*(Chưa có asset nguyên bản nào được import/duyệt. Bảng dưới đây dùng để đăng ký khi triển khai từ Stage A01 trở đi.)*

| assetKey | type | familyOrFormId | sourcePath | robloxAssetId | licenseProvenance | author | version | rigId | triangles | textureSpec | animationKeys | legalReview | qaStatus | notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `TEMPLATE_ROW` | `CHARACTER` | `fam_example / form_example` | `PLACEHOLDER` | `NULL` | `UNVERIFIED` | `TODO` | `0.0.0` | `TODO` | `TODO` | `TODO` | `TODO` | `TODO` | `TODO` | Dòng mẫu minh họa schema, không phải asset thật |

---

## 2. Giải thích Trường Dữ liệu (Schema Reference)

- `assetKey`: Khóa duy nhất theo quy ước đặt tên trung lập (`snake_case`).
- `type`: `CHARACTER` | `ENEMY` | `BOSS` | `VFX` | `ICON` | `PORTRAIT` | `ANIMATION` | `ENVIRONMENT` | `AUDIO`.
- `familyOrFormId`: ID config tương ứng (`fam_*`, `form_*`, `enemy_*`).
- `sourcePath`: Đường dẫn file nguồn (`.blend`, `.png`, `.fbx`... theo chính sách lưu trữ của repo).
- `robloxAssetId`: ID thật sau khi upload/import vào Roblox (`NULL` hoặc `PLACEHOLDER` nếu chưa import).
- `licenseProvenance`: Nguồn gốc và giấy phép sử dụng thương mại (`Original in-house`, hoặc thông tin license xác thực).
- `legalReview`: `TODO` | `LEGAL_REVIEW` | `APPROVED` | `BLOCKED`.
- `qaStatus`: `TODO` | `WIP` | `APPROVED` | `BLOCKED`.
