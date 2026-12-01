# ANIME NEXUS — ART BIBLE NGUYÊN BẢN (ORIGINAL ART DIRECTION)

**Task ID:** S1-C1 / P0-06  
**Trạng thái:** DRAFT (Chờ Lead duyệt)  
**Áp dụng cho:** Nhân vật, kẻ địch, boss, môi trường (Hub 3D & Arena), UI visual alignment, VFX  
**Quyết định liên quan:** D05, D10, D16 (xem `docs/DECISIONS.md` và `agent.md` mục 6, 10, 13, 19, 21)

> **Lưu ý phạm vi:** Tài liệu này chỉ định nghĩa quy chuẩn mỹ thuật, quy ước đặt tên, mẫu thiết kế và cổng kiểm duyệt nguyên bản. Không tạo model 3D, không sử dụng ảnh AI hoặc ảnh concept trong `agent.md` làm asset triển khai trực tiếp, không giả lập Roblox Asset ID hay giấy phép. Mọi ngân sách hình học/texture trong tài liệu là **BASELINE ĐỀ XUẤT**, cần xác nhận lại qua profiler trên thiết bị thật (đặc biệt mobile).

---

## 1. Tầm nhìn mỹ thuật & Phong cách 3D

### 1.1. Tỷ lệ nhân vật & Ngôn ngữ hình khối
- **Phong cách:** 3D Stylized Chibi hành động (cảm hứng anime hiện đại nhưng **100% thiết kế nguyên bản**), hướng tới sự sắc nét, tương phản rõ và dễ nhận diện nhanh trong combat đông quái.
- **Tỷ lệ chuẩn:** Khoảng **4 đầu (4-head proportion)**.
  - Đầu: ~1.0 đơn vị đầu (khuôn mặt rõ nét, tóc tạo hình khối lớn theo cụm, tránh sợi mảnh li ti gây nhiễu).
  - Thân trên + vai: ~1.2 đơn vị đầu (vai/áo khoác/giáp tạo khối đọc rõ từ trên cao).
  - Chân + giày: ~1.8 đơn vị đầu (bàn chân và tay hơi phóng đại có chủ đích để đọc hướng tấn công và tư thế chạy/lướt).
- **Camera tham chiếu (Gameplay Readability):**
  - Battle Arena: Perspective top-down nghiêng khoảng **60°** (arena chuẩn 160 × 160 studs, giữ khoảng 60% vùng trung tâm cho combat).
  - Hub 3D: Góc nhìn thứ ba tiêu chuẩn trong đảo nổi 250 × 250 studs, ánh sáng sáng hơn arena, độ bão hòa vừa phải để không cạnh tranh với UI.
- **Nguyên tắc đọc Silhouette từ Top-Down:**
  - Mọi nhân vật, form tiến hóa và archetype quái phải phân biệt được ngay cả khi chuyển thành bóng đen (silhouette test) ở góc nghiêng 60°.
  - Đọc rõ ở 3 điểm neo thị giác trên cùng: **đầu/phụ kiện đầu**, **vai/áo khoác/lưng**, và **tay/vũ khí/vòng năng lượng**.
  - Không dùng chi tiết nhỏ dày đặc trên bề mặt phẳng; ưu tiên hình khối lớn, vạt sắc nét và tách mảng màu rõ.
  - **Tách biệt hình ảnh và vật lý:** Hitbox/hurtbox combat (khởi tạo 1.6 / 1.4 studs) và collider arena chạy độc lập trên server. Mesh tay kéo dài, hiệu ứng phồng người, áo choàng hay VFX tuyệt đối không được dùng làm collider tính sát thương.

### 1.2. Ngân sách kỹ thuật & Pipeline (Baseline đề xuất — cần đo Profiler)
| Hạng mục | Baseline đề xuất | Ghi chú kiểm chứng |
|---|---|---|
| Hero Model | 3,000 – 8,000 triangles | Giới hạn thử nghiệm; giảm nếu mobile FPS dưới mục tiêu |
| Enemy thường | Nhẹ hơn hero (ưu tiên low-poly + LOD) | Chốt trần qua stress test 50/100/200/300 quái |
| Boss Model | Tối ưu theo số bộ phận tách biệt | Không lạm dụng quá nhiều MeshPart riêng lẻ |
| Texture | 512 × 512 đến 1024 × 1024 px | Ưu tiên Texture Atlas và vật liệu dùng chung |
| Shading | Stylized cel-like bằng texture + lighting Roblox | Không giả định custom shader không được runtime hỗ trợ |
| Rig chuẩn | Rig thống nhất (R15-compatible hoặc custom rig chuẩn) | Tái sử dụng animation chung giữa các form cùng family; bản prototype hiện dùng R6 chỉ là `PLACEHOLDER` |
| Animation chuẩn | `Idle`, `Run`, `Dash`, `HitReact`, `BasicAttack`, `SkillCast`, `Ultimate`, `Transform`, `Downed`, `Death` | Đồng bộ mốc thời gian với config server; marker animation chỉ phục vụ presentation |

### 1.3. Quy định về Ảnh Concept & AI
- Ảnh concept nêu ở mục 13.1 của `agent.md` (`references/hub_concept.png`, `references/battle_hud_concept.png`) chỉ dùng để tham khảo bố cục không gian/HUD; **không** sao chép số liệu HUD, **không** dùng làm asset game, **không** sao chép tạo hình nhân vật trong ảnh.
- Công cụ tạo ảnh AI hoặc Image-to-3D (nếu dùng) chỉ được xem là bản nháp tham khảo ý tưởng/mesh thô; mọi asset đưa vào game phải được dựng sạch topology/UV/rig/texture nguyên bản, có nguồn gốc rõ ràng và vượt qua cổng `LEGAL_REVIEW` + QA.

---

## 2. Bảng màu & Hệ thống Thị giác (Design System mục 6.2 & 3.1)

### 2.1. Bảng màu nền & Ngữ nghĩa (UI + Lighting Accent)
| Vai trò | Mã Hex | Ứng dụng chuẩn |
|---|---|---|
| Background | `#10121C` | Nền tối sâu cho màn hình UI, khung nền HUD |
| Surface | `#1C2030` | Thẻ bài, panel modal, nền thanh kỹ năng |
| Primary | `#7C3AED` | Hành động chính, điểm nhấn thương hiệu Nexus, khu Summon |
| Accent | `#FBBF24` | Nhấn mạnh CTA, thưởng, khu Merchant/Leaderboard, trạng thái nổi bật |
| Success | `#22C55E` | Hồi máu (Heal), vùng có lợi, xác nhận sẵn sàng |
| Danger | `#EF4444` | Telegraph nguy hiểm của quái/boss, vùng sát thương địch, cảnh báo |
| Info | `#38BDF8` | Khiên (Shield), tiện ích, khu Evolution Lab, thông báo trạng thái |
| Text Primary | `#F1F5F9` | Chữ chính, thông số HUD độ tương phản cao |

### 2.2. Bảng màu Rarity (Mục 3.1)
> **Bắt buộc:** Không bao giờ chỉ dùng màu sắc để phân biệt rarity hay trạng thái gameplay. Luôn đi kèm nhãn chữ (text label), hình dạng viền hoặc biểu tượng rõ ràng.

| Rarity | Mã Hex | Lưu ý hiển thị |
|---|---|---|
| Common | `#9CA3AF` | Viền mảnh, VFX 1–2 lớp đơn giản |
| Rare | `#3B82F6` | Viền rõ, thêm trail/impact |
| Epic | `#A855F7` | Thêm lớp particle có kiểm soát |
| Legendary | `#EAB308` | VFX nhiều giai đoạn (anticipation/impact) |
| Mythic | `#EF4444` | Ultimate có thể thêm nhấn nhẹ camera (tôn trọng reduced motion) |
| Secret | `#EC4899` | Khác biệt nhận diện thẩm mỹ, không đồng nghĩa spam nhiều particle hơn |

### 2.3. Quy tắc phân tầng tương phản (Combat Readability)
1. **Lớp 1 — Mặt sàn & Môi trường (Tương phản thấp):** Độ bão hòa thấp đến trung bình, tránh hoa văn gây rối mắt để mọi đạn/vòng cảnh báo nổi bật ngay lập tức.
2. **Lớp 2 — Quái thường (Tương phản trung bình):** Palette đồng nhất theo World, silhouette rõ archetype (Grunt, Runner, Ranger, Tank, Bomber, Healer).
3. **Lớp 3 — Nhân vật người chơi (Tương phản cao):** Tối đa **3–4 màu chủ đạo/family** theo tỷ lệ 60-30-10 (màu nền trang phục / màu cấu trúc phụ / màu điểm nhấn năng lượng), giữ độ tách nền trên cả map sáng (Harbor) lẫn map tối (Dungeon).
4. **Lớp 4 — Telegraph, Heal, Shield & Hazard (Tương phản cao nhất):**
   - Vùng nguy hiểm địch: `#EF4444` kèm viền sắc nét + hoa văn/icon cảnh báo (hỗ trợ người mù màu).
   - Vùng hồi máu: `#22C55E` kèm biểu tượng chữ thập/nhịp sóng mềm, khác hoàn toàn hình dạng cảnh báo địch.
   - Khiên bảo vệ: `#38BDF8` dạng viền cầu/lục giác sạch.
   - Ở mức đồ họa **Low**: tuyệt đối không ẩn telegraph boss, hazard, trạng thái shield hoặc vùng heal; chỉ giảm particle trang trí, debris và opacity VFX đồng đội.
   - Không dùng hiệu ứng chớp trắng toàn màn hình liên tục; hỗ trợ chế độ `Reduced Motion`.

---

## 3. Quy ước Đặt tên & Định danh Trung lập

Mọi định danh kỹ thuật và tên file phải **trung lập, nguyên bản, chữ thường dùng dấu gạch dưới (`snake_case`)**. Tuyệt đối không dùng tên nhân vật, thương hiệu hay chiêu thức anime có bản quyền trong ID, tên file, thư mục hay manifest.

### 3.1. Định danh Config ổn định (Data Contracts)
- **Character Family ID:** `fam_<archetype>` — Ví dụ: `fam_rubber_brawler`, `fam_blade_duelist`, `fam_combat_medic`, `fam_sand_warden`.
- **Character Form ID:** `form_<family_short>_<variant>` — Ví dụ: `form_rubber_base`, `form_rubber_overdrive`, `form_rubber_colossus`.
- **Skill ID:** `skill_<family_short>_<action>` — Ví dụ: `skill_rubber_snap_punch`, `skill_rubber_flurry`, `skill_rubber_rebound_guard`.

### 3.2. Quy ước Asset Key & File (Mục 10.1)
| Loại Asset | Quy ước bắt buộc | Ví dụ hợp lệ | Không hợp lệ |
|---|---|---|---|
| Character Model | `char_<family>_<form>` | `char_rubber_brawler_base`, `char_rubber_brawler_velocity` | `char_luffy_gear2`, `StrawHatFighter` |
| Enemy Model | `enemy_<world>_<archetype>` | `enemy_corsair_harbor_grunt`, `enemy_mist_village_ranger` | `enemy_marine_01`, `pirate_op` |
| Boss Model | `enemy_<world>_boss_<archetype>` | `enemy_corsair_harbor_boss_dreadnought`, `enemy_mist_village_boss_warden` | `boss_kaido`, `boss_kurama` |
| VFX Recipe / Asset | `vfx_<type>_<variant>` | `vfx_slash_arc_cyan`, `vfx_shockwave_ring_amber`, `vfx_aura_steam_coral` | `vfx_gomu_pistol`, `vfx_kamehameha` |
| Skill Icon | `icon_skill_<family>_<skill>` | `icon_skill_rubber_brawler_snap_punch` | `icon_jet_pistol` |
| Form Portrait | `portrait_<family>_<form>` | `portrait_rubber_brawler_base` | `portrait_luffy` |
| Animation | `anim_<rig>_<action>` | `anim_chibi4_run`, `anim_chibi4_elastic_punch` | `anim_luffy_attack` |
| Environment Kit | `env_<world>_<module>` | `env_nexus_hub_arch_gate`, `env_corsair_harbor_crate_stack` | `onepiece_ship` |

> **Ghi chú về tài nguyên prototype cũ trong repo:** Thư mục `assets/strawhat/` hiện có trong repository là tài nguyên thử nghiệm cũ, **không** tuân thủ quy ước nguyên bản D16 và **không** được đưa vào manifest production. Cần thay thế bằng asset nguyên bản khi triển khai.

---

## 4. Mẫu Character Sheet (Character Production Sheet Template)

Mỗi form nhân vật trước khi dựng mesh (Stage A02) phải có một Character Sheet hoàn chỉnh theo mẫu sau và đạt duyệt Stage A01.

```markdown
# CHARACTER SHEET — <char_<family>_<form>>

## 1. Thông tin định danh & Kiểm soát
- **Asset Key:** `char_<family>_<form>`
- **Family ID / Form ID:** `fam_<...>` / `form_<...>`
- **Rarity / Role:** `<Common|Rare|Epic|Legendary|Mythic|Secret>` · `<Primary Role>` / `<Secondary Role hoặc None>`
- **Tác giả / Ngày:** `<Tên Artist>` · `<YYYY-MM-DD>`
- **Trạng thái:** `CONCEPT` | `WIP` | `LEGAL_REVIEW` | `APPROVED` | `BLOCKED`
- **Giấy phép / Nguồn gốc:** `Original in-house work` (hoặc ghi rõ license nếu có tài nguyên hợp pháp đi kèm)

## 2. Bốn góc nhìn chuẩn (Turnaround — Neutral Pose)
- **Tư thế chuẩn:** A-Pose hoặc T-Pose thống nhất theo rig chuẩn (không tạo dáng hành động che khuất khớp).
- **Front View (Mặt trước):** Rõ tỷ lệ ~4 đầu, biểu cảm trung tính, lớp trang phục, phụ kiện ngực/tay/chân.
- **Side View (Mặt bên):** Độ dày thân, góc nghiêng tóc/mũ, độ nhô phụ kiện lưng, vị trí khớp vai/hông.
- **Back View (Mặt sau):** Silhouette lưng (quan trọng nhất với góc nhìn top-down 60°), điểm neo áo choàng/ba lô/vũ khí.
- **3-Quarter View (Góc 3/4 trên cao ~60°):** Kiểm tra trực tiếp khả năng đọc nhân vật dưới camera gameplay.

## 3. Tỷ lệ & Scale
- **Chiều cao tổng:** `<X.X studs>` (quy chuẩn 4 đầu).
- **Lớp phủ tham chiếu Hitbox/Hurtbox:** Minh họa bán kính hurtbox gameplay (1.4 studs) chỉ để artist kiểm tra khoảng hở — không gắn collider trực tiếp lên mesh trang trí.
- **Ngân sách mục tiêu:** `<3,000–8,000>` triangles (baseline); Texture `<512–1024 px>` atlas.

## 4. Bảng màu (Palette Swatches)
- **Primary (60%):** `<Tên màu>` — `#XXXXXX` (vùng áp dụng)
- **Secondary (30%):** `<Tên màu>` — `#XXXXXX` (vùng áp dụng)
- **Accent (10%):** `<Tên màu>` — `#XXXXXX` (viền, khuy, chi tiết nổi)
- **Skin / Material trung tính:** `#XXXXXX`
- **VFX / Aura Accent:** `#XXXXXX` (khác biệt rõ với màu cảnh báo `#EF4444` nếu không phải đòn nổ rõ chủ thể)

## 5. Phụ kiện tách Module & Điểm neo (Modular Attachments)
- **Base Body / Rig:** Dùng chung rig chuẩn `<rig_id>` (liệt kê phần tái sử dụng từ form nền).
- **Module Tóc / Đầu:** `<tên module>` — Attachment: `HeadAttachment`
- **Module Áo khoác / Lưng:** `<tên module>` — Attachment: `BackAttachment`
- **Module Tay / Vũ khí:** `<tên module>` — Attachment: `LeftGrip` / `RightGrip`
- **Module Aura / Biến hình:** Attachment: `RootAttachment` / `TorsoCenter`

## 6. Portrait & Skill Icons
- **Portrait Thumbnail:** 1:1 (khuyến nghị nguồn 512×512 px, đọc rõ ở 48–96 px), nền trong suốt (PNG alpha), nhìn rõ mặt + đặc điểm nhận diện của đúng form.
- **Skill Icon Set (3–5 slot tùy Rarity + 1 Passive):**
  - Nguồn 256×256 px PNG alpha, kiểm tra độ đọc ở kích thước hiển thị 48–64 px trên mobile/desktop.
  - Hình khối biểu tượng tối giản (1–2 nét nhấn chính), không chèn chữ lên icon.
  - Danh sách slot:
    - Slot 1 (`AUTO`): `icon_skill_<family>_<s1>` — mô tả hình tượng
    - Slot 2 (`AUTO`): `icon_skill_<family>_<s2>` — mô tả hình tượng
    - Slot 3 (`AUTO`): `icon_skill_<family>_<s3>` — mô tả hình tượng
    - Slot 4 (`AUTO`, Epic+): `icon_skill_<family>_<s4>` — mô tả hình tượng
    - Slot 5 (`MANUAL_ULT`, Mythic/Secret): `icon_skill_<family>_<s5>` — mô tả hình tượng
    - Passive (không tính slot): `icon_skill_<family>_<passive>` — mô tả hình tượng

## 7. VFX Color & Grammar Reference
- **Bộ màu VFX chính / phụ:** `#XXXXXX` / `#XXXXXX`
- **Texture thư viện dùng chung (grayscale tint):** Slash / Shockwave / Ring / Spark / Smoke / Trail
- **4 pha trình diễn:** Anticipation → Active → Impact → Recovery (khớp thời điểm server, không quyết định hit)
- **Low-Tier Fallback:** Mô tả lớp tối giản giữ lại ở cấu hình đồ họa Low (luôn giữ shape cốt lõi).

## 8. Cổng kiểm duyệt Nguyên bản (Originality Gate)
- [ ] Đã vượt qua toàn bộ Checklist Mục 5 (Không giống nhân vật có bản quyền).
- **Người duyệt (Artist / Lead):** `TODO`
```

---

## 5. Quy tắc Thiết kế Nguyên bản & Checklist "Không giống nhân vật có bản quyền"

### 5.1. Nguyên tắc bắt buộc (Quyết định D16)
- **Giữ nguyên cơ chế gameplay** (tiến hóa phân nhánh theo chỉ số build trong trận, auto-skill 3–5 slot, vai trò đa dạng, cân bằng power budget), nhưng **sáng tạo hoàn toàn mới** về thế giới quan, ngoại hình nhân vật, trang phục, biểu tượng, tên gọi và hình tượng chiêu thức/VFX.
- **Cấm "đổi tên hình thức":** Không lấy tạo hình của nhân vật anime/manga/game có bản quyền rồi chỉ đổi tên, đổi nhẹ màu áo hoặc bỏ một chi tiết nhỏ.
- **Tách nguồn cảm hứng thành đặc tính cơ học:** Khi chuyển thể một ý tưởng, chỉ giữ lại *archetype cơ học* (ví dụ: võ sĩ cận chiến tầm trung linh hoạt có chiêu vươn dài, người tạo khiên địa chất, kiếm sĩ áp sát tốc độ cao) rồi thiết kế ngoại hình từ thế giới gốc của Anime Nexus.

### 5.2. Checklist Kiểm duyệt Nguyên bản (Bắt buộc ký duyệt ở Stage A01 & A05)
Nếu **bất kỳ** mục nào đánh dấu **FAIL**, trạng thái asset bắt buộc đặt là `BLOCKED` và phải thiết kế lại trước khi dựng 3D hoặc tích hợp.

| # | Tiêu chí kiểm tra | Tiêu chuẩn PASS | Dấu hiệu FAIL (Cấm) | Kết quả |
|---|---|---|---|---|
| 1 | **Silhouette khác biệt** | Khi tô đen 100%, không gợi nhớ ngay tới một nhân vật anime nổi tiếng cụ thể (kiểu tóc, mũ, dáng vũ khí, tư thế đặc trưng). | Giữ nguyên bóng mũ rơm, kiểu tóc nhọn thương hiệu, băng trán biểu tượng hoặc vũ khí nhận diện đặc thù của IP khác. | `[ ] PASS / [ ] FAIL` |
| 2 | **Trang phục khác biệt** | Phom dáng, lớp áo, chất liệu, giày và phụ kiện được thiết kế theo văn hóa/phe phái nguyên bản của game. | Sao chép bộ đồ đặc trưng (áo gile hở ngực + quần đùi + đai vải; bộ đồ võ cam-xanh; áo khoác cổ cao đặc trưng IP). | `[ ] PASS / [ ] FAIL` |
| 3 | **Bảng màu khác biệt** | Tổ hợp 3–4 màu chủ đạo độc lập, không lặp lại bộ màu nhận diện kinh điển của nhân vật tham chiếu. | Giữ nguyên tổ hợp màu thương hiệu (ví dụ vàng rơm + đỏ tươi + xanh dương + đai vàng cho võ sĩ co giãn). | `[ ] PASS / [ ] FAIL` |
| 4 | **Biểu tượng & Chi tiết khác biệt** | Hoa văn, vết sẹo, huy hiệu, cờ, hình xăm và ký tự trên trang phục/vũ khí đều sáng tạo mới. | Dùng cờ hải tặc, gia huy, ký tự kanji, vết sẹo dưới mắt/trán giống nhân vật có bản quyền. | `[ ] PASS / [ ] FAIL` |
| 5 | **Tên gọi & Hình tượng Skill/VFX khác biệt** | Tên nhân vật, tên form, ID (`fam_*`, `form_*`), tên kỹ năng, hoạt ảnh và hình tượng VFX hoàn toàn nguyên bản. | Đặt tên na ná/viết tắt từ tên bản quyền, dùng tên chiêu thức hoặc tư thế biến hình gắn liền IP khác (ví dụ tư thế quỳ bơm hơi, mây trắng vòng vai bản quyền). | `[ ] PASS / [ ] FAIL` |
| 6 | **Nguồn gốc & Giấy phép sạch** | Tự sáng tác hoàn toàn hoặc dùng tài nguyên có giấy phép thương mại rõ ràng ghi trong `docs/ASSET_MANIFEST.md`. | Ảnh rip, model tải không rõ nguồn, ảnh AI đưa thẳng vào game chưa qua dựng nguyên bản và rà soát pháp lý. | `[ ] PASS / [ ] FAIL` |

---

## 6. Template Brief Archetype giao cho Artist

### 6.1. Mẫu Brief Chuẩn (Blank Template)

```markdown
# ARCHETYPE ART BRIEF — <fam_<archetype>>

- **Mã Archetype (Neutral ID):** `fam_<archetype>`
- **Form phạm vi của Brief:** `form_<...>` (nêu rõ form nào làm trong đợt này; form chưa làm ghi `OUT OF SCOPE`)
- **Role Gameplay:** `<Primary>` / `<Secondary>`
- **World xuất xứ (Original):** `<Tên world nguyên bản / tạm>`
- **Khái niệm lõi (1–2 câu):** Mô tả nghề nghiệp, cá tính và nguồn sức mạnh nguyên bản.
- **Từ khóa tạo hình (3–5 từ):** Ví dụ: cơ khí hàng hải, năng động, góc cạnh gọn, thực dụng.
- **Định hướng Silhouette:** Đầu/mũ, vai/áo, tay/vũ khí — cách phân biệt từ góc 60°.
- **Định hướng Trang phục & Chất liệu:** Các lớp trang phục nguyên bản, phụ kiện module có thể nâng cấp khi đổi form.
- **Định hướng Bảng màu (60-30-10):** 3–4 mã màu hex đề xuất (kiểm tra tương phản với nền arena).
- **Tiến hóa thị giác giữa các Form (nếu có):** Cách silhouette và VFX thay đổi theo nhánh build (Speed / Power / Defense...) trên cùng base rig.
- **Hình tượng VFX cho bộ Skill (3–5 slot):** Mô tả hình dạng đọc được từ top-down (line, cone, ring, shield, ultimate) và màu sắc.
- **Danh sách CẤM (Anti-Reference — Bắt buộc tránh):** Liệt kê cụ thể các yếu tố dễ đụng bản quyền không được xuất hiện.
- **Bàn giao đợt này (Deliverables):** Stage A01 Concept Sheet (4 góc + palette + icon draft + Checklist Mục 5). Không dựng mesh cho tới khi A01 được duyệt.
```

---

### 6.2. Ví dụ Minh họa — Brief Archetype "Thiếu niên hải tặc tay co giãn" (Bản Nguyên Bản)

> **Trạng thái ví dụ:** `TEMPLATE EXAMPLE` — Dùng để minh họa cách chuyển đổi ý tưởng gameplay *"võ sĩ hải tặc tay co giãn"* thành thiết kế **100% nguyên bản** đáp ứng D16. Chưa phải thiết kế chốt production cho tới khi Owner/Lead duyệt; không tạo model từ ví dụ này.

- **Mã Archetype (Neutral ID):** `fam_rubber_brawler`
- **Form phạm vi đợt đầu (Vertical Slice):**
  - `form_rubber_base` (`char_rubber_brawler_base` — Common, 3 slot)
  - `form_rubber_velocity` (`char_rubber_brawler_velocity` — Rare nhánh Speed, 3 slot)
  - `form_rubber_colossus` (`char_rubber_brawler_colossus` — Rare nhánh Power, 3 slot)
  - *(Các form cấp cao nhánh 4/5: `OUT OF SCOPE` ở brief đợt đầu, chỉ phác hướng mở rộng)*
- **Role Gameplay:** Fighter (Primary) / Tank (Secondary)
- **Khái niệm lõi (Original):** Một thủy thủ trẻ chuyên trục vớt phế liệu ở vùng vịnh bão tố, sử dụng đôi **vòng cuộn dây đàn hồi hợp kim – cao su áp suất (Kinetic Coil Gauntlets)** để phóng đòn đấm tầm trung, tung chuỗi đấm áp suất cao và bung màng giảm chấn bảo vệ bản thân.
- **Từ khóa tạo hình:** Hàng hải thực dụng, năng lượng đàn hồi, khỏe khoắn, vui tươi, gọn gàng.
- **Định hướng Silhouette (đọc rõ ở camera 60°):**
  - **Đầu:** Tóc ngắn xoăn nhẹ màu nâu đồng, đeo **kính bảo hộ hàng hải gác trên trán** kết hợp khăn buộc gáy mảnh (tạo điểm nhấn chuyển động nhỏ sau gáy).
  - **Vai & Lưng:** Áo khoác ngắn tay kiểu thủy thủ có cổ bẻ cứng và túi đồ nghề gọn ngang hông, tạo khối vai rõ ràng.
  - **Tay:** Điểm nhận diện chính là **đôi găng tay – ống cuộn áp suất lớn ở hai cẳng tay** phát sáng nhẹ theo nhánh build, giúp người chơi đọc ngay cơ chế tấn công tay co giãn từ trên cao.
- **Định hướng Trang phục & Chất liệu:**
  - Áo lót vải thô sáng, áo khoác lửng không cúc kiểu bảo hộ boong tàu, quần ống lửng có dây đai giữ đồ nghề, ủng da đế dày chống trượt.
  - Phụ kiện tách module: kính bảo hộ (Head), áo khoác (Torso/Back), găng cuộn áp suất (Left/Right Forearm) để dễ hoán đổi khi tiến hóa.
- **Định hướng Bảng màu (60-30-10 — tách biệt hoàn toàn bảng màu IP cũ):**
  - Primary (60%): Xanh hải quân trầm `#1E3A5F` & vải bạt sáng `#E2E8F0`
  - Secondary (30%): Nâu da thuộc `#6B4423` & kim loại đồng xỉn `#B45309`
  - Accent (10%): Cam san hô / hổ phách `#F59E0B` (vòng áp suất trên găng)
  - VFX Accent theo nhánh: Base `#FBBF24` (vàng hổ phách) → Nhánh Speed `#38BDF8` (xanh điện áp suất cao) → Nhánh Power `#FB923C` (cam xung kích nặng).
- **Tiến hóa thị giác giữa các Form (trên cùng Base Rig):**
  - `form_rubber_base`: Găng cuộn áp suất gọn, VFX tia đàn hồi màu hổ phách mảnh.
  - `form_rubber_velocity` (Speed): Kính kéo xuống mắt, ống xả khí động lực mở ở vai/găng tạo vệt gió xanh `#38BDF8`, dáng chạy nghiêng về trước.
  - `form_rubber_colossus` (Power): Khóa áp suất bung tấm giáp cẳng tay to hơn khi tung đòn, mặt đất có vòng sóng xung kích cam `#FB923C` (chỉ là hiệu ứng trình diễn, không đổi hurtbox vật lý).
- **Hình tượng VFX đọc rõ cho 3 Slot nền:**
  - Slot 1 (`AUTO` — đòn đấm xuyên đường thẳng): Dải năng lượng đàn hồi + nắm đấm phóng nhanh theo đường line 13 studs, có tia spark ngắn lúc chạm.
  - Slot 2 (`AUTO` — chuỗi liên hoàn hình quạt): Cụm bóng nắm đấm bán trong suốt (ghost impact meshes, không sinh Part vật lý từng hit) trong vùng quạt.
  - Slot 3 (`AUTO` — phòng thủ đẩy lùi): Vòng sóng giảm chấn hình tròn màu sáng quanh nhân vật kèm hiệu ứng bật nảy đàn hồi.
- **Danh sách CẤM (Anti-Reference — Bắt buộc tránh tuyệt đối):**
  - **KHÔNG** đội mũ rơm hoặc mũ rộng vành màu vàng có dải ruy băng đỏ.
  - **KHÔNG** mặc áo gile đỏ hở ngực, quần đùi xanh dương, đai vải vàng hoặc dép xăng-đan rơm.
  - **KHÔNG** có vết sẹo khâu dưới mắt trái hoặc sẹo chữ X trên ngực.
  - **KHÔNG** sử dụng tên chiêu thức, tư thế bơm tay vào miệng, vòng mây trắng đặc trưng hoặc hình tượng đầu lâu mũ rơm của IP khác.
  - **KHÔNG** biến cánh tay kéo dài thành vật thể có collider vật lý hay dùng ảnh AI làm texture trực tiếp.
- **Bàn giao yêu cầu cho Stage A01:**
  - 1 Character Sheet hoàn chỉnh theo Mục 4 cho `char_rubber_brawler_base` (4 góc + bảng màu + 3 icon skill nháp + bảng màu VFX).
  - Đã điền và ký nháy Checklist Nguyên bản Mục 5 để Lead duyệt trước khi sang Stage A02 (Blender mesh).

---

## 7. Cổng Nghiệm thu Art & Asset (Summary Gate)

1. **A01 Concept:** Đủ 4 góc, palette, tỷ lệ ~4 đầu, tách module, đạt 6/6 mục Checklist Nguyên bản (Mục 5), Lead duyệt.
2. **A02–A04 Mesh/Rig/Anim:** Đúng ngân sách baseline, topology sạch, rig chuẩn, animation khớp thời điểm gameplay, không clipping nặng.
3. **A05–A07 Integration/VFX/QA:** Đăng ký đầy đủ trong `docs/ASSET_MANIFEST.md` (không bịa Asset ID), hitbox độc lập visual, có Low-tier fallback, kiểm tra đọc tốt ở camera 60° trên desktop và mobile.
