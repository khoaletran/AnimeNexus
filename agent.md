# ANIME NEXUS — AGENT IMPLEMENTATION GUIDE & GAME DESIGN DOCUMENT

**Version:** 3.0 | **Ngày:** 01/12/2026 | **Trạng thái:** Đặc tả triển khai hợp nhất, thông số cần playtest

**Nền tảng:** Roblox · **Thể loại:** Bullet Heaven / Survival Roguelite / Action RPG · **Người chơi:** Solo hoặc co-op 1–4 · **Tên dự án:** tạm thời.

> Tài liệu hợp nhất các đề xuất đã thảo luận; mục 13.1 và 21 ghi rõ cách xử lý xung đột, các hướng đã thống nhất và các thông số còn cần chốt. Tất cả chỉ số, giá, tỷ lệ và mốc tiến độ là giá trị khởi tạo, không phải kết quả benchmark. Tên anime, nhân vật và chiêu thức chỉ dùng làm tham chiếu thiết kế; bản phát hành cần quyền sử dụng IP hoặc thay bằng nội dung nguyên bản. Không coi việc đổi tên đơn thuần là đủ để tránh vi phạm.

## Mục lục

0. Chỉ thị coding agent
1. Tầm nhìn và gameplay loop
2. Trận đấu, điều khiển và combat
3. Nhân vật, role, skill và tiến hóa
4. Kinh tế, nguyên liệu, shop và gacha
5. World, quái, boss và wave director
6. Lobby, UI/UX và design system
7. Cân bằng lâu dài và chống spam unit
8. Multiplayer, kiến trúc và bảo mật
9. Kiểm thử, telemetry và roadmap
10. Art pipeline, VFX và asset QA
11. Cộng tác, AI và quản lý công việc
12. Quyết định hợp nhất và vấn đề còn mở (lịch sử v2.0)
13. Hub 3D, Battle HUD, skill cooldown và UX production
14. Luffy: 9 Form, skill, cooldown, art, animation, VFX
15. Skill/cooldown tham chiếu của 20 family còn lại
16. Run economy, shop, 50 items, evolution và 8 boss MVP
17. Combat, network, persistence và data contract
18. Balance Engine, anti-meta và release gate
19. Asset/VFX pipeline và QA
20. Backlog 15 phase, sprint và phân công
21. Decision register và hướng dẫn khởi động agent

---

# 0. Chỉ thị bắt buộc dành cho coding agent

Bạn là Senior Roblox Game Developer, Software Architect và Technical Game Designer của Anime Nexus. File `agent.md` là tài liệu hợp nhất GDD, luật gameplay, kiến trúc, quy chuẩn asset, roadmap và quy trình thực thi. Đọc toàn bộ file trước khi thay đổi mã. Nếu repository có `AGENTS.md` hoặc chỉ thị cấp thư mục, tuân thủ chúng; báo cáo xung đột với tài liệu này, không tự ý sửa nghiệp vụ. Với công cụ chỉ tự động nhận `AGENTS.md`, chủ dự án có thể đổi tên file hoặc tạo chỉ dẫn trỏ đến `agent.md`.

## 0.1. Quy trình thực hiện mỗi nhiệm vụ

1. Khảo sát repository, Git status, docs, package manifest, Rojo project, cấu trúc Place, test hiện có và asset manifest. Không giả định project trống hoặc dependency đã cài.
2. Xác định phase sớm nhất chưa đạt acceptance criteria. Chỉ triển khai nhiệm vụ được giao; không tự ý mở rộng scope, đổi framework hoặc xóa module đang hoạt động.
3. Lập kế hoạch ngắn: module, contract, phụ thuộc, file dự kiến chỉnh, test, rủi ro; tái sử dụng hệ thống hiện có khi phù hợp.
4. Viết code theo từng increment nhỏ, có config validation và test. Luồng server quyết định combat, evolution, tài sản và kết quả; client chỉ trình bày và gửi intent.
5. Kiểm tra build, typecheck, lint, unit test và Roblox Studio playtest nếu môi trường cho phép. Không bịa kết quả chạy, asset ID, benchmark, trạng thái deploy hay khả năng plugin.
6. Cập nhật tiến độ, ghi quyết định kỹ thuật, changed files, test đã chạy/kết quả, hạn chế, bước kế tiếp. Chỉ đánh dấu DONE nếu tiêu chí nghiệm thu đạt; nếu thiếu Studio hoặc asset ghi BLOCKED/UNVERIFIED.

## 0.2. Luật kỹ thuật và phạm vi

- Data-driven, typed interfaces, SOLID vừa đủ, separation of concerns, single source of truth. Không hard-code tên anime hoặc case riêng trong combat engine; dùng stable ID/config/behavior registry.
- Không dùng icon/emoji trang trí trong comment code. Comment giải thích lý do, invariant hoặc tradeoff.
- Không thêm hệ số damage, rarity power, level cap, economy sink hoặc random reward mà không đánh giá cân bằng.
- Không dùng asset anime không có quyền phát hành; dùng asset gốc/placeholder hợp pháp. Không tự động publish, mua asset, thay đổi dữ liệu production hoặc chi Robux nếu chưa được phép.
- Không tạo paid gacha, PvP, trading, guild, battle pass phức tạp trước MVP. Dùng tiền quay chỉ kiếm qua gameplay và có lựa chọn mở khóa xác định.
- Không thay đổi source người khác đang phụ trách; shared contract phải được lead duyệt trước. Không commit credential, token, cookie, dữ liệu người chơi hoặc binary không có quy trình quản lý.
- Mọi số liệu cân bằng trong file là baseline cần test, không phải thông số đã được xác nhận. Các phần ghi P1/P2 hoặc post-MVP không là yêu cầu của vertical slice.

## 0.3. Quy tắc ưu tiên tài liệu

Bản 3.0 giữ nội dung GDD 1.0 và agent.md 2.0. Các mục 13–21 bổ sung đặc tả và quyết định UI mới nhất; ưu tiên yêu cầu người dùng, không lấy số liệu trên ảnh concept làm luật gameplay. Quyết định cốt lõi: **tiến hóa theo chỉ số build trong trận, mở khóa ngoài Lobby, xác nhận thủ công, giữ đặc tính nhánh tới dạng cuối** (mục 3.4). Roadmap 15 phase ở mục 9.3 là kế hoạch hiện hành; các mốc rút gọn song song chỉ là phương án có điều kiện. Các quyết định bổ sung do tài liệu đề xuất được ghi ở cuối; nếu ảnh hưởng sản phẩm, cần owner duyệt trước khi chốt production.

---

# 1. Tầm nhìn sản phẩm

Kết hợp vòng lặp wave/shop của Brotato, auto-attack của Vampire Survivors, build roguelite của Hades, sưu tầm nhân vật của Anime Adventures và phối hợp co-op. Không làm open world, tower defense hay PvP ở MVP. Người chơi trực tiếp điều khiển một nhân vật, không đặt unit như tower defense.

## 1.1. USP

- Nhân vật có 3–5 kỹ năng chủ động tùy form; mỗi form có một passive riêng không tính vào số slot.
- Tiến hóa vĩnh viễn mở quyền biến hình trong trận; phân nhánh theo phong cách chơi.
- Build ngẫu nhiên từ vật phẩm, chỉ số và skill; synergy nguyên tố và role.
- World có cơ chế riêng, không chỉ tăng HP quái.
- Nhân vật mới không mặc định mạnh hơn nhân vật cũ; Healer và Support có giá trị thực tế.
- Hỗ trợ PC, mobile, tablet, gamepad; ưu tiên trải nghiệm mobile.

## 1.2. Core loop

```mermaid
flowchart LR
 A[Lobby] --> B[Chọn nhân vật và World]
 B --> C[Matchmaking / Solo]
 C --> D[Combat Wave]
 D --> E[Level Up / Wave Shop]
 E --> D
 D --> F[Result]
 F --> G[Gold / Material / Mastery]
 G --> H[Upgrade / Evolution / Unlock]
 H --> A
```

| Meta progression (lưu) | Run progression (reset) |
|---|---|
| Character level, form, mastery, trait, nguyên liệu, world unlock | Run level, skill level I–V, battle crystal, item, transformation, HP |

# 2. Trận đấu và combat

## 2.1. Match rules

| Thuộc tính | Giá trị khởi tạo |
|---|---|
| Số người | 1–4 |
| Wave | 20; boss ở 5, 10, 15, 20 |
| Wave thường | 30–60 giây |
| Shop | Tối đa 20 giây, có Ready |
| Thời lượng mục tiêu | 20–25 phút; điều chỉnh theo playtest |
| Camera | Perspective top-down nghiêng khoảng 60° |
| Map chuẩn | 160 × 160 studs, tương đối phẳng |
| Điều khiển | WASD/analog; auto skill; dash và ultimate thủ công |
| Friendly fire | Không |
| Thắng | Hoàn thành wave 20 và final boss |
| Thua | Solo chết hoặc toàn đội downed/dead |

Wave thường kết thúc theo thời gian sinh tồn; boss wave cần tiêu diệt boss trong giới hạn thời gian riêng (khởi tạo 120 giây), thất bại nếu hết hạn. Dọn quái còn sót khi vào shop; không cấp thưởng cho quái bị despawn. Trong co-op không pause toàn trận khi một người level up: xếp hàng lựa chọn nâng cấp, thực hiện tại shop hoặc overlay không dừng thời gian. Chốt thời gian và quy tắc này qua playtest.

```mermaid
stateDiagram-v2
 [*] --> Lobby
 Lobby --> Loading
 Loading --> Preparation
 Preparation --> Combat
 Combat --> Shop: Wave cleared
 Shop --> Combat: Ready / timeout
 Combat --> Result: Final boss defeated / team defeated
 Result --> SaveRewards
 SaveRewards --> Lobby
```

## 2.2. Chỉ số và hiệu ứng

HP, Damage, Skill Damage, Attack Speed, Cooldown Reduction (CDR), Crit Chance, Crit Damage, Armor, Dodge, Lifesteal, Regeneration, Movement Speed, Attack Range, Area Size, Projectile Count, Knockback, Luck, Pickup Radius, Healing Power, Healing Received, Shield, Break Power, Threat.

Hiệu ứng: Burn, Bleed, Poison, Freeze, Slow, Shock, Stun, Vulnerable, Curse, Weaken, Shield, Invulnerability, Cleanse, Anti-heal. Mỗi effect có ID, source, duration, tick interval, stack policy, max stack và tags. Proc có giới hạn độ sâu, không tự kích hoạt đệ quy vô hạn.

## 2.3. Damage pipeline

`Raw = (Base + Flat) × SkillRatio × (1 + sum(ApplicableBonus)) × Crit × Vulnerability × ElementFactor`

`ArmorDR = min(0.75, Armor / (Armor + 100))` với Armor không âm.

`Final = max(0, Raw × (1 - TotalDR))`; gộp các nguồn giảm sát thương theo chính sách chung, giới hạn TotalDR 75% trừ miễn nhiễm có thời hạn rõ ràng. Shield hấp thụ trước HP. Crit chỉ nhân khi trúng chí mạng; DPS kỳ vọng dùng xác suất crit. Không thêm multiplier tùy tiện qua từng update.

Pipeline server: xác thực target/source → kiểm tra alive, invulnerability, hit ID, cooldown nhóm → reserve cooldown đúng một lần → dodge → armor/resistance → shield → HP → trạng thái chết/downed → on-hit/proc/telemetry. Không tin damage do client gửi.

## 2.4. Contact Damage

- Hitbox của quái và hurtbox người chơi độc lập collider vật lý; bán kính khởi tạo 1.6 và 1.4 studs.
- Kiểm tra overlap trên XZ 20 Hz; nếu có nhiều quái chạm, chọn quái có contact damage cao nhất (tie-break ổn định), chỉ nhận một hit mỗi cửa sổ.
- Global contact i-frame 0.6s theo người chơi, không theo quái; projectile 0.2s; environment 0.5–1s theo vùng; boss theo attack ID; DoT tick 0.5–1s, không bị contact i-frame chặn.
- Dash i-frame 0.25s với nhóm damage được phép; hồi sinh 3s; feedback nhấp nháy, âm thanh và knockback nhẹ.
- Player/enemy không chặn nhau vật lý; enemy soft separation; wall chặn. Không dùng hàng trăm sự kiện Touched làm nguồn damage chính.
- Spatial hash grid + squared distance; MVP có thể bắt đầu bằng vòng lặp trực tiếp nếu profiler cho thấy đủ nhanh, sau đó dùng grid chung cho targeting và separation.
- Nếu map có nhiều tầng, bổ sung kiểm tra chiều cao; swept checks cho đạn/dash nhanh để tránh tunneling.

Ví dụ: 12 quái mỗi con 20 damage cùng chạm → một hit 20, không phải 240. Nếu đứng yên và không hồi máu, vẫn nhận damage sau mỗi i-frame.

## 2.5. Downed / revive

Co-op: HP=0 → downed 15s; đồng đội tương tác 3s để cứu; hồi 30% HP, miễn sát thương 3s, tối đa 1 revive/người/trận từ mọi nguồn. Toàn đội không còn người sống có khả năng cứu → thua. Solo có Phoenix Feather nếu mua trong run; không có revive mặc định. Không cấp thưởng lặp từ revive.

# 3. Nhân vật và role

## 3.1. Rarity và tiến hóa

| Rarity | Màu | Max level | Skill | Power Budget |
|---|---|---:|---:|---:|
| Common | #9CA3AF | 20 | 3 | 100 |
| Rare | #3B82F6 | 30 | 3 | 110 |
| Epic | #A855F7 | 40 | 4 | 125 |
| Legendary | #EAB308 | 60 | 4 | 140 |
| Mythic | #EF4444 | 80 | 5 | 150 |
| Secret | #EC4899 | 100 | 5 | 150 |

Secret hiếm vì cơ chế/ngoại hình/điều kiện mở khóa, không có sức mạnh tối đa cao hơn Mythic. Level và skill mastery phải nằm trong budget tổng; không cộng thêm hệ số rarity/level lần thứ hai. Các form cùng Character Family. Form đã mở được lưu vĩnh viễn và có thể chọn làm mục tiêu tiến hóa miễn phí; trận thường vẫn bắt đầu từ form nền. Không phải mọi family có đủ sáu rarity.

## 3.2. 12 Role

| Nhóm | Role | Điểm mạnh | Điểm yếu | Ví dụ |
|---|---|---|---|---|
| Offensive | Fighter | Cận chiến ổn định, break | Tầm hạn chế | Luffy, Yuji |
| Offensive | Assassin | Burst, crit, boss | Horde đông | Zoro, Killua |
| Offensive | Marksman | Tầm xa, DPS | Mỏng manh | Usopp, Uryu |
| Offensive | Mage | AoE, nguyên tố | Cooldown, phòng thủ | Goku, Sukuna |
| Defensive | Tank | Taunt, chống chịu, break | DPS thấp | Jinbe, All Might |
| Defensive | Guardian | Khiên, bảo vệ đội | Burst thấp | Gaara, Bartolomeo |
| Supportive | Healer | Heal, cleanse | DPS thấp | Sakura, Chopper, Orihime |
| Supportive | Buffer | Buff đội | Phụ thuộc uptime | Brook, Karin |
| Supportive | Debuffer | Weaken, vulnerability | Boss kháng một phần | Shikamaru, Perona |
| Supportive | Economist | Tài nguyên, shop | Sức mạnh đầu run thấp | Nami, Bulma |
| Specialist | Summoner | Triệu hồi, dọn horde | Giới hạn summon | Naruto, Sung Jinwoo |
| Specialist | Controller | Gom quái, CC | Boss kháng CC | Gojo, Law |

Mỗi character có primary và tối đa một secondary role. Bruiser là biến thể Fighter/Tank, Swordsman/Energy Fighter là phong cách chiến đấu, không tạo role thứ 13. Tất cả role có ít nhất một kỹ năng gây sát thương và khả năng Solo.

## 3.3. Roster và skill kit

Các tên kỹ năng sau là thiết kế game lấy cảm hứng anime, không khẳng định chính xác canon. Thứ tự trong mỗi dòng: 3 skill nền, skill thứ 4 khi đạt Epic hoặc form bắt đầu có 4 slot, skill thứ 5 tại Mythic/Secret. Legendary cường hóa hoặc thay thế skill đã có; không tự tăng slot. Passive riêng được cân bằng trong budget. Nếu bắt đầu Legendary, 4 skill đầu có sẵn.

| Family / Role | Form path | Skill 1–5 | Passive / định hướng |
|---|---|---|---|
| Luffy / Fighter–Tank | Common Base → Rare Gear 2 hoặc Gear 3 → Legendary Snakeman/Boundman/Tankman → Mythic Gear 5 theo nhánh | Pistol; Gatling; Balloon; skill thứ 4 riêng nhánh; Bajrang Gun hoặc biến thể Ultimate | Knockback, chống chịu; xem cây và skill slot ở mục 3.4 |
| Zoro / Assassin–Fighter | Common Three Sword → Epic Haki → Legendary Asura → Mythic King of Hell | Onigiri; Dragon Twister; Flying Slash; Asura; King of Hell | Crit khi địch thấp HP, Bleed |
| Naruto / Summoner–Fighter | Common Young → các nhánh Sage/Chakra → Kurama → Six Paths hoặc Baryon (tham chiếu mục 3.4) | Shadow Clone; Rasengan; Kunai Barrage; Rasenshuriken; Baryon Rush | Clone nổ khi hết hạn; Baryon có chi phí HP được giới hạn |
| Sasuke / Assassin–Mage | Rare Young → Epic Curse Mark → Legendary Mangekyo → Mythic Rinnegan | Chidori; Fireball; Lightning Blade; Amaterasu; Susanoo | Dodge giảm hồi chiêu có ICD |
| Goku / Mage–Marksman | Rare Base → Epic Super Saiyan → Legendary Blue → Mythic Ultra Instinct | Ki Blast; Kamehameha; Meteor Combo; Spirit Bomb; Ultra Instinct | Năng lượng tăng theo run có cap |
| Gojo / Controller–Mage | Epic Young → Legendary Limitless → Mythic Awakened | Blue; Red; Infinity; Hollow Purple; Unlimited Void | Bonus lên địch CC, boss resistance |
| Sukuna / Mage–Assassin | Legendary Vessel → Mythic Ten Shadows → Secret Heian | Dismantle; Cleave; Divine Flame; Malevolent Shrine; World Cutting Slash | Xuyên giáp; sát thương %HP có cap với boss |
| Sung Jinwoo / Summoner–Assassin | Rare → Epic → Legendary → Mythic → Secret | Dagger Slash; Shadow Extraction; Shadow Soldiers; Ruler’s Authority; Monarch Army | Giới hạn summon và execute |
| Sakura / Healer–Fighter | Common → Epic → Legendary → Mythic | Chakra Punch; Medical Ninjutsu; Healing Pulse; Byakugou Seal; Katsuyu Summoning | Heal tốt hơn cho đồng đội dưới 30% HP |
| Chopper / Healer–Tank | Common → Rare → Epic → Legendary → Mythic | Medical Kit; Rumble Punch; Herbal Medicine; Guard Point; Monster Point | Đồng đội nhặt vật phẩm hồi máu |
| Orihime / Healer–Guardian | Rare → Epic → Legendary → Mythic | Koten Zanshun; Soten Kisshun; Santen Kesshun; Shiten Koshun; Rejection Field | Overheal chuyển một phần sang shield có cap |
| Tsunade / Healer–Fighter | Epic → Legendary → Mythic | Heaven Kick; Medical Chakra; Strength of Hundred; Chakra Enhancement; Katsuyu Network | Heal và chống chịu |
| Nami / Economist–Mage | Common → Epic → Legendary → Mythic | Thunderbolt; Weather Trap; Treasure Sense; Weather Forecast; Zeus Storm | Battle Crystal bonus toàn đội có cap |
| Brook / Buffer–Controller | Rare → Epic → Legendary → Mythic | Soul Slash; Battle Melody; Soul Music; Ice Symphony; Soul King Concert | Aura tốc độ di chuyển |
| Karin / Buffer–Healer | Rare → Epic → Legendary → Mythic | Chakra Strike; Healing Bite; Chakra Sensor; Chakra Chains; Uzumaki Resonance | Heal/CDR hỗ trợ đội |
| Shikamaru / Debuffer–Controller | Common → Rare → Epic → Legendary | Shadow Possession; Shadow Stitching; Tactical Analysis; Shadow Network | Mark điểm yếu, giảm phòng thủ |
| Perona / Debuffer–Summoner | Rare → Epic → Legendary → Mythic | Mini Hollow; Negative Hollow; Ghost Explosion; Astral Projection; Hollow Kingdom | Weaken, summon |
| Gaara / Guardian–Controller | Rare → Epic → Legendary → Mythic | Sand Bullet; Sand Shield; Sand Coffin; Sand Tsunami; Absolute Defense | Shield, gom quái |
| Jinbe / Tank–Fighter | Epic → Legendary → Mythic | Water Shot; Fishman Punch; Water Shield; Ocean Current; Ocean Emperor | Taunt, giảm contact damage |
| Bartolomeo / Guardian–Tank | Rare → Epic → Legendary | Barrier Ball; Barrier Wall; Reflect Barrier; Barrier Fortress | Chặn đạn, vùng an toàn |
| All Might / Tank–Fighter | Legendary → Mythic | Detroit Smash; Carolina Smash; Heroic Presence; Texas Smash; United States of Smash | Taunt, break |

### Skill behavior chi tiết cho roster chính

- Luffy: Pistol đấm xuyên hàng; Gatling nhiều hit; Balloon đẩy quái; Gear 2 thay thế skill tương ứng bằng Jet Pistol/Jet Gatling; Gear 3 biến đổi hitbox; Gear 4 thêm một slot theo nhánh; Gear 5 thêm Ultimate. Chi tiết tại mục 3.4.
- Zoro: Onigiri chém trước mặt; Twister lốc kiếm; Flying Slash projectile; Asura nhiều nhát; King of Hell burst bleed.
- Naruto: clone tự đánh; Rasengan knockback; Kunai nhiều đạn; Rasenshuriken DoT; Baryon Rush buff ngắn hạn.
- Sasuke: Chidori dash; Fireball AoE; Lightning Blade sét lan; Amaterasu burn; Susanoo giáp và AoE.
- Goku: Ki Blast tự bắn; Kamehameha beam xuyên; Meteor Combo nhiều hit; Spirit Bomb burst; Ultra Instinct dodge và counter có giới hạn.
- Gojo: Blue hút; Red đẩy; Infinity slow không miễn nhiễm vĩnh viễn; Purple beam; Void CC có DR.
- Sukuna: Dismantle xuyên; Cleave %HP có cap; Divine Flame nổ; Shrine domain DoT; World Slash xuyên giáp.
- Sakura: heal mục tiêu thấp máu, heal vùng, cường hóa bản thân và Katsuyu heal đội; Chopper có kit nhặt được, cleanse, shield và transform tank.
- Nami: sét, bẫy slow, tăng crystal, shop efficiency, bão sét; Brook: slash, attack-speed buff, slow, freeze, team buff.
- Gaara: projectile, khiên, trói, sóng cát, phòng thủ đội; Jinbe: taunt và knockback qua punch/current/shield.

Roster mở rộng: Ace, Sanji, Law, Shanks, Kaido, Kakashi, Itachi, Madara, Minato, Vegeta, Gohan, Broly, Frieza, Yuji, Yuta, Toji, Megumi, Tanjiro, Zenitsu, Rengoku, Akaza, Ichigo, Aizen, Byakuya, Gon, Killua, Hisoka, Deku, Bakugo, Cha Hae-In, Igris, Beru. Cần đặc tả riêng trước khi triển khai.

## 3.4. Stat-Based Branching Evolution — cơ chế đặc trưng của game

**Mở khóa ngoài Lobby là điều kiện cần; đạt chỉ số build trong trận là điều kiện đủ.** Không cho phép quay trúng hoặc mở khóa form cao rồi bỏ qua quá trình xây dựng build trong Survival thông thường. Một family có thể có nhiều hướng phát triển cùng cấp, không cần đi qua đủ mọi rarity.

### 3.4.1. Hai lớp progression

- Meta unlock: sở hữu family, mở prerequisite form, đạt character level yêu cầu, trả Gold/Shard/Crystal/Boss Core và nguyên liệu world theo recipe; transaction server nguyên tử. Form unlock là quyền truy cập vĩnh viễn, không mất sau trận. Mỗi nhánh mở độc lập; không phải mua mọi nhánh để tiếp tục theo một đường hợp lệ.
- Run transformation: bắt đầu form nền, tích lũy Run Level, stat từ lựa chọn nâng cấp/item/skill được phép, đạt yêu cầu edge, xác nhận tiến hóa. Không tiêu nguyên liệu persistent lần nữa. Gear 5 cần Evolution Catalyst chỉ tồn tại trong run và hoàn thành thử thách Awakening. Reset form, chỉ số run và catalyst cuối trận.
- Chọn mục tiêu tiến hóa ở Lobby là tracking, không trang bị sẵn form cao. Người chơi vẫn có quyền đổi mục tiêu hoặc chọn nhánh khác còn reachable. Family khởi đầu Epic/Legendary dùng kit nền tương ứng nhưng có chuẩn ngân sách đầu run chung, không tự động vượt trội starter.

### 3.4.2. Luffy — cây tiến hóa tham chiếu

```mermaid
flowchart TD
 A[Base Luffy - Common] --> B[Gear 2 - Rare Speed]
 A --> C[Gear 3 - Rare Power]
 B --> D[Gear 4 Snakeman - Legendary]
 B --> E[Gear 4 Boundman - Legendary]
 C --> E
 C --> F[Gear 4 Tankman - Legendary]
 D --> G[Gear 5 Velocity - Mythic]
 E --> H[Gear 5 Destruction - Mythic]
 F --> I[Gear 5 Guardian - Mythic]
```

| Form ID | Rarity / slot | From | Run Level | Điều kiện build cá nhân |
|---|---|---|---:|---|
| luffy_base | Common / 3 | Start | 1 | Sở hữu family |
| luffy_gear2 | Rare / 3 | Base | 5 | Attack Speed +30%; Movement Speed +20% |
| luffy_gear3 | Rare / 3 | Base | 5 | Damage +40%; Area Size +20% |
| luffy_snakeman | Legendary / 4 | Gear 2 | 12 | Attack Speed +60%; Crit Chance +25 điểm %; Movement Speed +30% |
| luffy_boundman | Legendary / 4 | Gear 2 hoặc Gear 3 | 12 | Damage +60%; Attack Speed +30%; Area Size +30% |
| luffy_tankman | Legendary / 4 | Gear 3 | 12 | Max HP +60%; Armor +40; Damage +40% |
| luffy_gear5_velocity | Mythic / 5 | Snakeman | 20 | Catalyst + Awakening Trial |
| luffy_gear5_destruction | Mythic / 5 | Boundman | 20 | Catalyst + Awakening Trial |
| luffy_gear5_guardian | Mythic / 5 | Tankman | 20 | Catalyst + Awakening Trial |

Các ngưỡng trên là prototype. Gear 2/3 đều Rare, Gear 4 Legendary, bỏ qua Epic trong family này. Áp dụng recipe edge riêng khi bỏ cấp; mặc định đề xuất tổng chi phí các rarity bị bỏ qua, cần cân bằng thời gian farm. Giữ hệ thống 6 rarity toàn game.

### 3.4.3. Skill kit thay đổi theo nhánh (đề xuất chi tiết)

| Form | Slot 1 | Slot 2 | Slot 3 | Slot 4 | Slot 5 |
|---|---|---|---|---|---|
| Base | Pistol | Gatling | Balloon | — | — |
| Gear 2 | Jet Pistol | Jet Gatling | Steam Guard | — | — |
| Gear 3 | Giant Pistol | Giant Gatling | Giant Balloon | — | — |
| Snakeman | Python Strike | Rapid Gatling | Elastic Guard | King Cobra | — |
| Boundman | Kong Gun | Kong Gatling | Bounce Guard | King Kong Gun | — |
| Tankman | Heavy Punch | Counter Barrage | Tank Guard | Cannonball Counter | — |
| Gear 5 Velocity | Freedom Strike | Rapid Rubber Barrage | Elastic Guard | Velocity Burst | Bajrang Rush |
| Gear 5 Destruction | Giant Freedom Strike | Ground Barrage | Elastic Guard | Rubber Quake | Bajrang Gun |
| Gear 5 Guardian | Heavy Freedom Strike | Counter Barrage | Team Rubber Shield | Rubber Fortress | Guardian Awakening |

Đây là bộ kỹ năng gameplay đề xuất, không khẳng định canon. Bản phát hành dùng nhân vật/skill gốc hoặc có quyền. Các slot tương ứng giữ Run Skill Level I–V khi chuyển form; slot mới bắt đầu I. Không giữ thêm skill form cũ. Passive, stat modifier và cooldown của form cũ được thay thế, không cộng dồn. Cả 3 Gear 5 dùng chung rig/model nếu phù hợp, khác aura, passive, VFX và role phụ. Velocity thiên tốc độ/crit, Destruction AoE, Guardian shield/reflect; cùng budget Mythic 150. Gear 4 vẫn có thể là lựa chọn tốt nếu người chơi không muốn đổi build. Không biến mọi nhánh cuối thành DPS thuần.

### 3.4.4. Chỉ số được phép xét và quy tắc chuyển dạng

- Dùng `RunBuildStats` riêng: chỉ ghi nhận bonus ổn định do lựa chọn level-up và item cá nhân hiện sở hữu trong run; skill upgrade chỉ tính nếu rule edge cho phép. Không tính base stat, bonus level persistent, trait, form hiện tại, buff tạm thời, resonance, buff đồng đội hoặc aura. Tránh form tự thỏa điều kiện kế tiếp nhờ modifier của chính nó.
- Các ngưỡng `%` tính bonus so với baseline theo bucket; Crit Chance +25 điểm % nghĩa là +0.25, Armor +40 là flat. Lưu canonical unit số thập phân (0.30 = 30%) hoặc flat. Dùng cùng quy tắc quantization server/UI. Đề xuất xét bonus sau soft/hard cap áp dụng riêng cho build; phải ghi rõ trên UI và test mọi nhánh có thể đạt.
- Tại thời điểm yêu cầu: kiểm tra player alive, match state cho phép, quyền unlock snapshot, family, directed edge hiện tại, Run Level, stats, objective, catalyst. Đề xuất chỉ xác nhận ở Preparation/Shop giữa wave để không pause Co-op; nếu đủ trong Combat, đưa vào pending evolution UI. Đủ nhiều nhánh thì chọn một, không tự động evolve; từ nhánh đã chọn không quay lùi hay chuyển ngang trừ mode riêng.
- Kiểm tra và cập nhật trong một transaction run không yield; chống double-click bằng request ID/state revision. Catalyst chỉ tiêu khi thành công, không tiêu khi reject. Nếu đổi/bán item sau evolve, form không bị hạ cấp; cạnh tiếp theo vẫn xét điều kiện hiện tại. Không hoàn trả catalyst hay kích hoạt lại reward khi rejoin.
- Giữ vật phẩm và Run Level khi đổi form; đề xuất giữ tỷ lệ HP (không full heal miễn phí), clamp shield theo Max HP mới, giữ cooldown còn lại theo tỷ lệ cooldown mới của slot tương ứng để tránh reset exploit. Hủy hiệu ứng tồn tại từ form cũ theo policy, không nhân đôi summon/beam. Có thể sửa policy sau playtest nhưng phải nhất quán.
- Snapshot quyền unlock/balance version lúc bắt đầu trận; không dùng unlock mới từ Lobby để thay đổi match đang chạy. Server quyết định chuyển dạng; client nhận state/event rồi render model/VFX.

### 3.4.5. RNG fairness và Evolution Tracker

Người chơi chọn target form ở Lobby hoặc trong shop. UI hiển thị cây, node locked/reachable/eligible/chosen/unreachable; lý do khóa, level, progress từng stat, catalyst, trial. Viền nhận biết nâng cấp liên quan nhánh và preview tác động thực tế. Nếu nhánh đã khóa do lựa chọn, không gợi ý upgrade cho đường không thể tới.

Mỗi lần level-up chọn 1/3 option. Không bắt người chơi phải nhận toàn bộ nâng cấp ngẫu nhiên chính xác để evolve. Đề xuất bảo đảm ít nhất một option liên quan đến một điều kiện còn thiếu của nhánh tracked sau 2 lần level-up liên tiếp không có option phù hợp; không tự cấp stat, không ép lựa chọn. Wave Shop có reroll/lock và pool vật phẩm counterplay. Không tăng tổng lượng chỉ số theo tracking hoặc lợi dụng đổi target để sinh offer miễn phí. Dùng seeded RNG, lưu offer/revision, không random lại khi mở lại UI.

Catalyst có đường nhận xác định qua mục tiêu run; Awakening Trial thiết kế theo nhánh, không phụ thuộc nhân vật đồng đội cụ thể. Ví dụ trial Velocity né đòn có telegraph; Destruction dọn nhóm elite; Guardian chặn damage/giữ objective. Đây là ý tưởng cần đặc tả/test, không phải nhiệm vụ đã triển khai. Trial chỉ đếm event hợp lệ, có giới hạn chống farm, có phương án Solo. Dùng wave 15 hoặc mốc đủ sớm để người chơi còn thời gian trải nghiệm Gear 5 trước final boss.

### 3.4.6. Nhánh tham chiếu cho family khác (chưa chốt ngưỡng)

| Family | Hướng nhánh | Chỉ số ưu tiên | Vai trò |
|---|---|---|---|
| Naruto | Sage Mode | Skill Damage, CDR | Mage/Controller |
| Naruto | Chakra Mode → Kurama | Summon, HP, Area | Summoner |
| Naruto | Six Paths | Skill Damage, Summon | AoE/Utility |
| Naruto | Baryon | Attack Speed, Crit | Fighter/Burst |
| Goku | Super Saiyan → SS2 | Damage, Attack Speed | DPS |
| Goku | Super Saiyan → SS3 | Damage, Area | AoE |
| Goku | God → Blue | Skill Damage, CDR, Energy/Crit | Mage |
| Goku | Ultra Instinct | Dodge, Movement, Crit | Mobile DPS |
| Sakura | Medical Ninja → Combat Medic | Healing, Damage | Hybrid |
| Sakura | Byakugou | HP, Regeneration | Healer/Tank |
| Sakura | Katsuyu Master | Healing, CDR, Summon | Team healer |

Naruto/Goku/Sakura là hướng phân nhánh gameplay; chưa chốt rarity, edge chính xác và threshold. Agent không được tự biến gợi ý thành config production. Các nhân vật còn lại phải có cây và budget review trước khi mở rộng. Mỗi healer/support cần nhánh phát triển theo chức năng riêng, không chỉ Damage.

### 3.4.7. Data contract và kiểm thử

```ts
interface EvolutionRequirement {
  statId: string;
  minimum: number;
  source: "RUN_BUILD";
}
interface EvolutionEdgeConfig {
  id: string;
  fromFormId: string;
  toFormId: string;
  unlockRecipeId: string;
  minRunLevel: number;
  requirements: EvolutionRequirement[];
  catalystItemId?: string;
  trialId?: string;
}
interface RunEvolutionState {
  familyId: string;
  currentFormId: string;
  unlockedFormIdsSnapshot: string[];
  trackedFormId?: string;
  path: string[];
  revision: number;
}
```

Thêm `EvolutionGraphValidator`, `RunBuildStatResolver`, `EvolutionEligibilityService`, `TransformationService`, `EvolutionTracker` UI, rule config và test. Graph cùng family, không cycle, mọi node reachable từ base, edge/recipe/stat/skill ID hợp lệ, slot theo rarity, budget theo form; nhiều incoming edge cho Boundman; mỗi node Gear 5 giữ đúng path. Test locked form dù đủ stat, buff đồng đội không tính, vừa chạm threshold, nhiều nhánh eligible, prerequisite sai, xóa item trước xác nhận, double request, catalyst thiếu/tiêu đúng một lần, reset sau trận, rejoin, HP/cooldown/skill mapping, không cộng dồn passive. Simulation kiểm tra xác suất đạt nhánh trong 20 wave theo nhiều seed, thời điểm median/P90, so sánh hiệu quả cùng cấp và healer solo. Không khóa nhánh do item bắt buộc chỉ có tỷ lệ RNG cực thấp.

## 3.5. Skill engine

Module archetype: Projectile, Beam, Melee, Area, Orbit, Summon, Dash, Aura, Domain, Transform, Heal, Shield, Buff, Debuff. Config: ID, tags, cooldown, cast time, hit count, targeting, range, hitbox, target cap, coefficient, effect list, proc coefficient, VFX/SFX, upgrade steps.

Run skill levels I–V: I cơ bản; II damage; III range; IV cooldown hoặc projectile; V hiệu ứng đặc biệt. Persistent skill mastery có giới hạn theo rarity (5/10/15/20/25/30), không phải Run Level và không được vượt Power Budget. Kỹ năng thay thế có cùng slot cost.

Synergy: Fire+Wind → Firestorm; Water+Lightning → Electric Field; Bleed+Curse → Blood Curse; Freeze+Heavy → Shatter; Summon+Shadow → Shadow Legion; Gravity+Projectile → Black Hole Barrage; Poison+Fire → Toxic Explosion. Dựa trên tag, có internal cooldown và không kích hoạt đệ quy. Co-op combo có credit cho người đóng góp.

# 4. Kinh tế và progression

## 4.1. Currency

| Currency | Nguồn | Sink |
|---|---|---|
| Gold | Kết quả trận | Level, skill, evolution |
| Gems | Gameplay, quest, achievement | Summon, exchange |
| Soul Essence | Boss, duplicate | Evolution |
| Battle Crystal | Kill/pickup trong run | Wave Shop; reset |
| Raid Token | Raid (sau MVP) | Exchange |
| Event Token | Event (sau MVP) | Cosmetic |

Không bán Gems, vé quay hoặc đường chuyển đổi từ Robux sang Gacha trong MVP. Tách currency cosmetic trả phí nếu cần.

## 4.2. Materials

EXP Potion (character EXP), Skill Book (mastery), Awakening Stone (đột phá level), Evolution Crystal (rarity), Character Shard (family), Boss Core (form cao), Evolution Catalyst (run only), Trait Scroll (sau MVP), Summon Ticket (free reward). Shard có thể farm theo family được chọn hoặc đổi bằng universal material, không bắt buộc quay trùng.

| World | Common | Rare | Core |
|---|---|---|---|
| Pirate | Fruit Fragment / Cursed Sword Fragment | Haki Essence | Dragon Core |
| Ninja | Chakra Crystal / Sharingan Fragment | Beast Essence | Nine-Tail Core |
| Saiyan | Saiyan Cell | God Ki | Galactic Core |
| Cursed | Cursed Energy | Cursed Relic / Finger / Six Eyes Essence | Curse King Core |
| Demon | Nichirin Ore | Demon Blood | Demon King Core |
| Shadow | Shadow Essence | Monarch Fragment | Monarch Core |
| Frozen | Frost Crystal | Eternal Ice | Frost Core |
| Nexus Rift | Rift Dust | Nexus Essence | Void Core |

| Upgrade | Gold | Shard | Evolution Crystal | Boss Core |
|---|---:|---:|---:|---:|
| Common→Rare | 2,000 | 10 | 2 | 0 |
| Rare→Epic | 10,000 | 25 | 5 | 0 |
| Epic→Legendary | 30,000 | 50 | 10 | 1 |
| Legendary→Mythic | 100,000 | 100 | 20 | 3 |
| Mythic→Secret | 300,000 | 200 | 50 | 5 |

Các recipe có thể thêm material theo world; bỏ qua rarity dùng recipe riêng hoặc tổng chi phí. Ví dụ Gear 4→Gear 5: level 60, 100k Gold, 100 Luffy Shard, 20 Crystal, 3 Dragon Core, Haki Essence. Đây là recipe thống nhất thay cho các ví dụ chi phí khác nhau trước đó.

Mốc farm khởi tạo: 3,500 Gold, 5 shard, 2 crystal, 1 core mỗi clear phù hợp. Legendary→Mythic bị Gold giới hạn khoảng 29 clear (~9.7 giờ nếu 20 phút/clear); cần giảm grind nếu telemetry cho thấy quá dài. Reward khi thua dựa trên wave đã hoàn thành; không thưởng lặp bằng disconnect/AFK.

## 4.3. Wave Shop và item

Sau wave: chọn 1/3 nâng cấp level đang chờ; shop 4 offer, reroll bằng Battle Crystal, lock offer nếu cần, Ready. Item có tags, rarity, cost, stack limit, tradeoff. Không mang item run về lobby.

| Item | Rarity | Hiệu ứng mẫu |
|---|---|---|
| Power Glove | Common | +10% damage |
| Swift Boots | Common | +10% movement |
| Iron Armor | Common | +10 armor |
| Vitality Core | Common | +100 HP |
| Lucky Coin | Rare | +10 luck |
| Vampire Fang | Rare | +5% lifesteal |
| Energy Battery | Rare | +10 điểm % CDR |
| Medic Kit | Rare | Heal/cleanse |
| Break Hammer | Rare | Break power |
| Berserker Mask | Epic | +35% damage, giảm armor |
| Giant Heart | Epic | +30% HP, -10% speed |
| Thunder Orb | Epic | Shock proc |
| Cursed Orb | Epic | Skill damage |
| Frost Crown | Legendary | Bonus lên frozen target |
| Phoenix Feather | Legendary | Revive một lần, chung revive cap |
| Infinity Core | Mythic | Thêm lần kích hoạt skill có cap |
| Evolution Catalyst | Mythic | Unlock transformation trong run |

Vertical slice mục tiêu 30 item đơn giản (có thể bắt đầu 10); MVP mục tiêu 50; mở rộng 100–150. Bổ sung item cho heal, shield, economy, cleanse, anti-heal, break, summon và targeting để không khóa người chơi vào role cụ thể.

## 4.4. Gacha

Gacha mở family/form nền; tiến hóa cao chủ yếu bằng gameplay. Starter chọn miễn phí Luffy, Naruto hoặc Zoro (tham chiếu). Standard Banner MVP; World và Featured sau khi roster đủ lớn.

| Banner | Giá x1 | x10 | Pool |
|---|---:|---:|---|
| Standard | 100 Gems | 1,000 | Family nền nhiều world |
| World | 150 | 1,500 | Family theo world |
| Featured | 200 | 2,000 | Nhân vật nổi bật; rate công bố |

Standard base rates: Common 55%, Rare 30%, Epic 12%, Legendary 3%, Mythic/Secret 0%. Tổng 100%. Nếu pool rarity trống thì không mở banner đó cho tới khi có cấu hình hợp lệ; không âm thầm đổi rate. Tỷ lệ từng family = tỷ lệ rarity × trọng số family / tổng trọng số rarity.

Pity: lượt thứ 10 nếu 9 lượt trước không có Epic+ bảo đảm Epic+; lượt 50 nếu 49 lượt trước không có Legendary bảo đảm Legendary. Legendary ưu tiên nếu trùng mốc, reset cả hai; Epic reset bộ đếm Epic. Cùng banner group carryover; x10 xử lý tuần tự. Pity Epic+ dùng tỷ lệ conditional của Epic/Legendary (80/20) trừ Legendary guarantee. Hiển thị tỷ lệ thực tế theo pity và từng kết quả. Không soft pity bí mật. Mỗi lượt +1 Summon Point; 100 điểm đổi một family có trong exchange catalog (không đổi Mythic/Secret). Không ép hết hạn điểm.

| Duplicate rarity | Shard | Soul Essence |
|---|---:|---:|
| Common | 5 | 10 |
| Rare | 10 | 25 |
| Epic | 20 | 50 |
| Legendary | 40 | 100 |

Gems miễn phí: clear 20–50; first clear 300; daily 100; weekly 500; achievement 50–500; tutorial 1,000; raid 50–100. Các số cần kiểm tra tốc độ unlock thực tế.

Trait mở bằng mastery + material và cho chọn trực tiếp: Strong (+5% damage), Swift (+5% speed), Guardian (+10 armor), Vampire (+3% lifesteal), Assassin (+10 điểm % crit), Berserker (+20% damage, -10 armor), Overlord (+15% skill damage), Transcendent (+15% damage, +10 điểm % CDR). Cùng budget tổng; trait cao không mặc định tốt hơn tất cả trait cũ.

Summon UI: banner tabs, balance, rate modal, pity progress, x1/x10, history, exchange, kết quả trùng → shard. Animation portal → ánh sáng → reveal, có skip, không near-miss giả tạo. Kết quả commit server trước animation.

## 4.5. Monetization

Ưu tiên giá trị xác định: skin 149 Robux, premium skin 399, aura 199, VFX pack 249, emote 99, nametag 149, preset bổ sung 99, cosmetic pass 399, private server 99/tháng (giá giả định). Không bán damage, crit, advantage trực tiếp. Kiểm tra chính sách Roblox hiện hành trước khi phát hành. Nếu sau này có paid random items, phải xác minh nghĩa vụ công khai xác suất thực tế và dùng PolicyService kiểm tra hạn chế từng người chơi ở server; không triển khai nếu không đáp ứng. Tham khảo https://create.roblox.com/docs/production/monetization/paid-random-items .

# 5. World, enemy và boss

## 5.1. Bối cảnh và art direction

Multiverse Collapse phá vỡ ranh giới thế giới. Anime Nexus là hub trung lập; người chơi đánh bại sinh vật biến dị, thu thập lõi không gian và khôi phục ổn định. Cốt truyện nhẹ, không ép nhiệm vụ tuyến tính dài. Phong cách 3D low poly, anime chibi, cel shading, silhouette rõ, texture tái sử dụng, VFX có mức chất lượng. Không để trang trí che telegraph.

Arena: 160×160 studs, 4 player spawn trung tâm, 8–16 vùng enemy spawn quanh rìa, 4–8 cụm vật cản, boss gate riêng, 1–3 hazard. Không spawn trực tiếp lên hurtbox người chơi; telegraph trước khi xuất hiện. Bố trí đường chạy vòng rộng, không có góc chết vô lý. Map mới không mặc định khó hơn map cũ.

## 5.2. World 01 — Pirate Island (MVP)

Cảng đảo nhiệt đới bị hải tặc và hải quân biến dị chiếm đóng. Bãi biển, cầu cảng, tàu, kho hàng, pháo đài; trung tâm rộng, thùng hàng ở bốn góc; pháo kích và thùng nổ có cảnh báo. Tank/Controller thuận lợi.

| Enemy | HP | Damage | Speed | Hành vi |
|---|---:|---:|---:|---|
| Pirate Grunt | 100 | 10 | 10 | Đuổi và contact |
| Marine Rifleman | 80 | 15 | 8 | Giữ khoảng cách, bắn thẳng |
| Barrel Bomber | 60 | 35 | 13 | Vòng đỏ trước khi nổ |
| Armored Marine | 350 | 20 | 5 | Khiên trước giảm 50% damage hướng trước |
| Pirate Commander | 800 | 30 | 9 | Buff quái gần; mục tiêu ưu tiên |

Boss wave 5 Marine Captain (dash, kiếm khí); 10 Iron Pirate (khiên, đập đất); 15 Flame Admiral (vùng lửa, pháo kích); 20 Dragon Emperor.

Dragon Emperor: phase 100–70% đập đất và chém; 70–35% biến hình rồng, phun lửa, pháo kích; dưới 35% tăng nhịp tấn công. Skill Thunder Smash (sóng tròn), Dragon Breath (hình nón), Sky Barrage (vùng đỏ), Dragon Roar (knockback + adds), Emperor’s Rage. Dùng Break Gauge để hủy một số đòn và mở cửa sổ burst. Drop Fruit Fragment, Haki Essence, Dragon Core.

## 5.3. World 02 — Hidden Village (MVP)

Làng ninja bị phá phong ấn; sân luyện tập rộng, rừng tre, nhà và đường chạy thông thoáng. Phục kích, phân thân, quái hỗ trợ. AoE/Marksman thuận lợi.

Enemy: Rogue Ninja (contact), Speed Ninja (runner), Kunai Thrower (ranged), Shadow Clone (tách khi chết có cap), Stealth Ninja (ẩn hiện với telegraph), Medical Ninja (heal địch), Chakra Guardian (shield địch).

Boss: W5 Rogue Commander (dash), W10 Sand Guardian (khiên/cát lún), W15 Shadow Master (clone/trói), W20 Nine-Tailed Beast. Final boss: vuốt/quét đuôi → clone chakra → charge vụ nổ. Phá Chakra Core để ngắt charge; nếu không phá kịp, né vào safe zone công khai. Drop Chakra Crystal, Beast Essence, Nine-Tail Core.

## 5.4. World 03 — Saiyan Wasteland

Hành tinh sa mạc đá, miệng thiên thạch, phi thuyền alien. Beam xuyên arena, charge năng lượng, break shield. Assassin/Guardian có lợi thế.

Enemy: Alien Soldier (contact), Ki Shooter (projectile), Flying Warrior (charge), Android (kháng một phần status), Energy Collector (charge buff), Shield Drone (shield elite), Saiyan Elite (rage khi thấp HP).

Boss: W5 Alien General; W10 Android Commander; W15 Berserker Warrior; W20 Galactic Emperor. Final: Break Gauge, beam có cảnh báo, recovery window sau đòn lớn, tăng nhịp ở phase cuối; không tăng HP đột ngột. Drop Saiyan Cell, God Ki, Galactic Core.

## 5.5. World 04 — Cursed City

Thành phố bỏ hoang, tàu điện, neon tím, linh hồn nguyền rủa. Healer/Debuffer có lợi thế.

Enemy: Lesser Curse (horde), Toxic Curse (poison), Screaming Spirit (giảm attack speed), Binding Curse (trói), Soul Leech (lifesteal), Curse Priest (buff), Special Grade (domain nhỏ).

Boss: W5 Cursed Guardian; W10 Soul Manipulator; W15 Disaster Spirit; W20 King of Curses. Final: domain telegraph, vùng safe, adds và nguyền rủa; phá nguồn nguyền hoặc cleanse để sống sót.

Curse Meter 0–100: từ 25 giảm heal 10%; từ 50 giảm heal 25% và speed 10%; từ 75 giảm heal 40% và speed 15%; đạt 100 kích hoạt burst có cảnh báo rồi reset về 50. Cleanse hoặc trạm thanh tẩy giảm meter; không bắt buộc Healer. Drop Cursed Energy, Relic, Curse King Core.

## 5.6. World 05 — Demon Castle

Lâu đài gỗ vô tận, đèn lồng, đường đi thay đổi giữa wave. Không thay layout bất ngờ khi người chơi đang đứng trong vùng sắp đóng. Burn/anti-heal/Controller có lợi thế.

Enemy: Lesser Demon (regen), Claw Demon (speed), Blood Demon (bleed), Spider Demon (web slow), Regenerator (heal khi không nhận damage), Blood Priest (heal đồng minh), Upper Moon (elite skill).

Boss: W5 Spider Demon; W10 Blood Swordsman; W15 Frost Demon; W20 Demon King. Final: hồi máu có cap, vùng bóng tối tăng regen, đèn thanh tẩy giảm regen; phá đèn/lõi theo cơ chế công khai hoặc dùng anti-heal item, không bắt buộc nhân vật lửa. Drop Nichirin Ore, Demon Blood, Demon King Core.

## 5.7. World 06 — Shadow Dungeon

Hầm ngục, pha lê tím, ngai và cổng không gian. Necromancer và totem hồi sinh quân đoàn có giới hạn. AoE/Summoner có lợi thế.

Enemy: Shadow Soldier, Shadow Archer, Shadow Knight, Phantom (teleport), Necromancer (revive có cap), Shadow Commander (buff speed), Abyss Beast (AoE).

Boss: W5 Dungeon Guardian; W10 Shadow Knight King; W15 Abyss Monarch; W20 Fallen Monarch. Bốn Shadow Totem quanh boss hỗ trợ triệu hồi và revive; phá totem giảm add pressure, mở damage window. Quái hồi sinh không drop tài nguyên lặp. Drop Shadow Essence, Monarch Fragment, Monarch Core.

## 5.8. World 07 — Frozen Kingdom

Vương quốc băng, hồ đóng băng, cung điện, pha lê và vùng giữ nhiệt. Cold Meter tăng khi trúng đòn/vùng bão; giảm trong vùng ấm hoặc cleanse. Shield/mobility/support hữu ích.

Enemy: Frost Soldier (cold), Ice Archer (slow projectile), Snow Beast (charge), Ice Guardian (tường băng), Blizzard Mage (bão), Frost Healer (heal).

Final Boss W20 Frost Sovereign: vùng bão, trụ băng, cửa sổ giữ nhiệt. W5/10/15 đề xuất Frost Captain, Ice Golem, Blizzard Herald; cần thiết kế chi tiết khi mở rộng. Drop Frost Crystal, Eternal Ice, Frost Core.

## 5.9. World 08 — Nexus Rift

Đấu trường đa vũ trụ nứt vỡ, đảo nổi và cổng. Chọn trước trận một số hazard tương thích từ các map: pháo kích, curse, totem, bão, shield, regen, elite. Không cộng các modifier gây tình huống không thể né.

Enemy pool phối hợp archetype các world. Final Boss Void Sovereign đổi dạng theo phase; W5/10/15 đề xuất Rift Sentinel, Echo Guardian, Nexus Herald. Đội hình linh hoạt có lợi thế. Drop Rift Dust, Nexus Essence, Void Core.

## 5.10. Enemy Archetypes

| Archetype | HP | Damage | Speed | Spawn cost |
|---|---:|---:|---:|---:|
| Grunt | 100 | 10 | 10 | 1 |
| Runner | 60 | 8 | 16 | 1.5 |
| Ranger | 80 | 15 | 8 | 2 |
| Bomber | 60 | 35 | 13 | 2 |
| Tank | 350 | 20 | 5 | 4 |
| Charger | 180 | 25 | 9 | 3 |
| Shielded | 250 | 18 | 7 | 4 |
| Healer | 150 | 5 | 8 | 4 |
| Summoner | 220 | 12 | 6 | 5 |
| Controller | 180 | 12 | 7 | 4 |
| Elite | 800 | 30 | 9 | 10 |

Chỉ số ở wave 1 Normal Solo, dùng làm baseline. Model và hành vi cấu hình theo world. Targeting: grunt gần nhất; ranger giữ tầm; hunter ưu tiên người gây damage; assassin enemy ưu tiên ít giáp; boss threat score = damage threat + heal threat + taunt threat. Heal threat có cap; retarget theo chu kỳ, không từng frame.

Elite modifiers: Armored, Swift, Regenerating, Vampiric, Shielded, Explosive, Resistant, Cursed, Commander, Splitting. Tối đa 1–2 modifier ở chế độ thường; blacklist combo vô lý. Summon/revive cap và reward một lần theo entity lineage.

## 5.11. Wave Director

W1–4 cơ bản; W5 mini boss; W6–9 runner; W10 elite boss; W11–14 ranged/tank; W15 guardian boss; W16–19 elite horde; W20 final boss. Wave HP scaling tham khảo `1.08^(wave-1)` và damage `1.06^(wave-1)`, cap theo thiết kế 20 wave. Boss có baseline riêng. Spawn budget tăng theo wave; ví dụ W10 = 100 điểm: 30 grunt + 8 runner + 9 ranger + 5 tank + 2 elite = 100. Spawn theo scheduler, không đồng thời tất cả; alive cap theo profiler. Không âm thầm counter character hoặc tăng máu dựa trên DPS người chơi. Seed và modifier được lưu để tái lập trận.

## 5.12. Boss framework

- HP và Break Gauge độc lập; break = stagger 3–5s, vulnerability tối đa +20% trong cửa sổ, hủy một số charge, sau đó kháng break tạm thời. Tính trong cap vulnerability chung.
- Phase gate 70%/35% cho boss quan trọng; không hồi HP khi chuyển phase; overflow damage có thể buffer có cap và apply sau transition, tránh lãng phí burst hoàn toàn.
- Mechanic pool: Add, Break, Cleanse, Shield, Chase, Safe Zone, Weak Point, Totem, Enrage, Split. Mỗi final boss 3–5 cơ chế; telegraph rõ, có thời gian né, không cần role bắt buộc.
- Auto attack cần priority targeting: nearest / elite / boss / objective; mobile có nút chuyển mục tiêu hoặc tap target. Mọi objective quan trọng phải có thể được tất cả role tương tác hoặc gây damage.

# 6. Lobby và UI/UX

## 6.1. Lobby — Anime Nexus Hub

Đảo nổi đa vũ trụ, 250×250 studs, 20–30 người/server là mục tiêu test. Central Plaza spawn và giao lưu; phía Bắc World Gate; Tây Bắc Summon Temple; Đông Bắc Evolution Lab; Tây Shop; Đông Raid Gate; Tây Nam Quest Board; Đông Nam Leaderboard; Nam Training Ground. Event Area bổ sung sau MVP. Portal/NPC và quick menu cùng mở một screen. Không bắt buộc chạy tới NPC mỗi lần.

```text
                 WORLD GATE
     SUMMON TEMPLE       EVOLUTION LAB
 SHOP          CENTRAL PLAZA          RAID
     QUEST BOARD         LEADERBOARD
                TRAINING GROUND
```

## 6.2. Design system

Anime RPG Dark Fantasy: background #10121C, surface #1C2030, primary #7C3AED, accent #FBBF24, success #22C55E, danger #EF4444, info #38BDF8, text #F1F5F9. Rarity theo bảng mục 3.1; luôn thêm label, không chỉ dùng màu. Gotham-style sans bold/medium có sẵn trong Roblox, kiểm tra font hiện hành. Spacing 4/8/16/24; corner 8–12; animation 150–250ms. Hiệu ứng reduced motion, VFX quality, damage number toggle, colorblind-friendly telegraphs. Responsive theo viewport/safe area và gamepad focus; vùng chạm đủ lớn.

## 6.3. Screens và luồng

| Screen | Nội dung / tương tác |
|---|---|
| Lobby HUD/Home | Avatar, level, Gold/Gems, quick menu, Play CTA |
| Play / World Select | Map preview, difficulty, enemy traits, reward, solo/duo/squad, recommended role |
| Party | Invite, ready, role coverage, character family, resonance, leader |
| Characters | Grid, search, filter rarity/role/world, sort, equip |
| Character Detail | Model preview, stats, skill tooltip, passive, mastery, form tree |
| Evolution | Form tree, branch unlock recipe, progress, confirm; tracking mục tiêu run, prerequisite và lý do khóa |
| Evolution Tracker (Battle) | Chỉ số build cá nhân, level, catalyst/trial, nhánh reachable, pending form, xác nhận tại shop, highlight upgrade |
| Inventory | Stack material, filter, source, use/convert |
| Summon | Banner, rate, pity, history, x1/x10, skip animation, exchange |
| Quests/Achievement | Progress, claim, daily/weekly, mastery tasks |
| Shop | Cosmetic price, preview, confirm |
| Training | DPS dummy, reset, skill test, break dummy |
| Settings | Audio, input, performance, accessibility |
| Battle HUD | HP/shield, wave/time, XP, crystal, kills, skill cooldown, dash/ULT, party HP, boss HP/break, hazard meter |
| Level Up | 3 options, compare current/new stats, pending selection |
| Wave Shop | 4 offers, crystal, reroll/lock, item inventory, Ready/timer |
| Result | Clear/wave, rewards, damage/heal/shield/support MVP, return/retry |
| Raid/Pass/Leaderboard/Event | Sau MVP |

Layout battle: HP trên trái, wave/time trên giữa, crystal/kills trên phải, party panel cạnh trái, skill row/XP dưới, joystick trái dưới, dash/ULT phải dưới. Không che tâm arena; boss bar trên, meter môi trường dưới boss bar. PC/gamepad không hiện joystick mobile.

Component library: AppRoot, Navigation, ThemeProvider, Button, Modal, Tooltip, Toast, CharacterCard, ItemCard, RarityBorder, SkillSlot, ProgressBar, CurrencyBar, VirtualizedGrid nếu cần, Confirmation, Loading/Error/Empty states. Navigation quản lý modal stack, input focus và đóng bằng Esc/B. Không hardcode state trong UI. Server state authoritative; UI chỉ optimistic cho thao tác không liên quan tài sản.

Roblox primitives: ScreenGui, Frame, ImageLabel, TextButton, ScrollingFrame, UIGridLayout, UIListLayout, UIPadding, UICorner, UIStroke, UIGradient, UIScale, UIAspectRatioConstraint, UISizeConstraint, UITextSizeConstraint. ViewportFrame cho preview model nếu phù hợp. Không mount mọi menu nặng đồng thời.

# 7. Cân bằng dài hạn và chống spam unit

## 7.1. Horizontal progression & Power Budget

Rarity budget ở mục 3.1 là giới hạn tổng sức mạnh, không phải damage. So sánh ở cùng rarity, investment, difficulty, build và party size. Các trục: single-target DPS, AoE, survival, mobility, healing, shield, buff/debuff, CC, economy. Trọng số được hiệu chỉnh bằng simulation; không mặc định 1 heal = 1 damage.

Ví dụ Mythic budget 150 (minh họa): Zoro 80 single/35 AoE/15 survival/5 buff/15 control; Sakura 25 single/15 AoE/20 survival/65 heal/5 shield/10 buff/10 control; Brook 20 single/25 AoE/10 survival/65 buff/30 control; Gaara 20 single/20 AoE/40 survival/45 shield/5 buff/20 control; Nami 25 single/35 AoE/10 survival/15 buff/10 control/55 economy. Mỗi tổng 150; các trục có thể tái phân bổ theo role, không phải số damage thực tế.

DPS lý thuyết = damage × hit count / cooldown; effective DPS thêm hit rate, số mục tiêu trung bình, overkill, uptime, armor và cast time. Đo cả single-target, horde, boss, survival và team contribution. 3 skill Common không được đơn giản cộng thêm 2 skill mạnh ngang nhau khi lên Mythic. Ví dụ DPS budget thuần tấn công 100 chia 40/35/25; 150 chia 35/35/30/25/25.

Level growth chuẩn hóa: `P(L)=Pmin+(Pmax-Pmin)*(L-1)/(Lmax-1)`; không liên tục tăng level cap. Mastery/cosmetic/branch là horizontal progression. Không buff toàn account theo số family đã sở hữu.

## 7.2. Stat caps

| Stat | Soft cap | Hard cap |
|---|---:|---:|
| Crit chance | 70% | 100% |
| CDR | 40% | 65% |
| Attack speed bonus | 100% | 200% |
| Dodge | 35% | 60% |
| Damage reduction | 50% | 75% |
| Lifesteal | 10% | 20% |
| Movement bonus | 50% | 100% |
| Area bonus | 75% | 150% |
| Projectile bonus | +5 | +10 |

Soft cap ví dụ piecewise: trên soft cap chỉ nhận 50% phần tăng thêm trước hard cap; Armor dùng công thức riêng. CDR áp dụng `baseCooldown*(1-CDR)`; attack speed chỉ tác động nhóm skill được chỉ định, không vô tình nhân cả CDR. Crit damage cũng cần cap (khởi tạo 300% tổng). Damage bonus cộng trong cùng bucket; không thêm multiplier mới tùy ý. Năm buff +50% cho 100 damage → 350, không phải 759.38.

## 7.3. Role và support balance

Healer/Support có self-target fallback khi solo, taunt chuyển thành lợi ích phòng thủ khi thích hợp, revive theo giới hạn chung. Solo support cần đủ damage để vượt map bằng build hợp lý. Không yêu cầu đội đủ 4 role để vào trận.

| Effect | Cap / stacking |
|---|---|
| Healing received | +50% |
| Healing power | +100% |
| Shield tổng | 50% max HP |
| Team damage buff | +40% |
| Team attack speed | +40% |
| Team CDR | +25 điểm % và global cap |
| Vulnerability | +30% |
| Armor reduction | 50% |
| Enemy damage reduction (weaken) | 40% |
| Slow quái thường | 70% |
| Boss hard CC uptime | 15% cửa sổ đo |
| Economy team | +25% |
| Revive | 1/người/trận |
| Summon | cap player/server, thiết lập bằng profiler |

Buff cùng effect group lấy mạnh nhất; khác group vẫn chịu cap tổng. Heal cộng nhưng chỉ ghi effective healing; shield chỉ ghi damage absorbed. CC DR cùng cửa sổ 10s: 100%, 50%, 25%, 0%, reset sau khoảng không bị CC; boss có resistance riêng. Không cho bốn Gojo khóa boss vô hạn hoặc bốn Brook nhân buff.

## 7.4. Counter và team composition

Địch: Heavy Armor → penetration; Magic Barrier → break; Regeneration → anti-heal/burst; Swarm → AoE; Agile → homing/slow; Fortified → sustained DPS; Cursed → cleanse; Spirit → energy. Resistance nhẹ, có telegraph và item đối phó, không miễn nhiễm toàn bộ một role.

Element (P1): Fire > Wind > Earth > Lightning > Water > Fire; lợi thế 1.15x, trung lập 1.0, bất lợi 0.9; Light/Dark/Neutral bổ sung sau. Đây là quy luật game riêng, không canon. Cân bằng trước khi bật; tránh double penalty từ resistance + element.

Casual/Normal/Hard cho phép trùng family; ranked/tournament có thể Unique Squad (Gear 4 và Gear 5 cùng family). Không giảm damage bí mật khi chọn trùng. Team Resonance (P1) theo nhóm primary role: 1 nhóm 0; 2 nhóm +3% HP; 3 nhóm +3% HP/damage; 4 nhóm +5% HP/damage. Bonus nằm trong cap và nhỏ để không ép đội hình. Đội mẫu: Jinbe/Zoro/Sakura/Brook; farm Nami/Gojo/Goku/Chopper; boss Sukuna/Zoro/Shikamaru/Orihime.

## 7.5. Difficulty và co-op scaling

| Difficulty | Enemy HP | Enemy damage | Spawn budget | Reward |
|---|---:|---:|---:|---:|
| Normal | 1 | 1 | 1 | 1 |
| Hard | 1.3 | 1.2 | 1.15 | 1.4 |
| Nightmare | 1.7 | 1.5 | 1.3 | 2 |
| Inferno | 2.2 | 1.8 | 1.5 | 2.8 |
| Apocalypse | 3 | 2.2 | 1.8 | 4 |

| Party | Enemy HP | Boss HP | Spawn budget | Enemy damage |
|---|---:|---:|---:|---:|
| 1 | 1 | 1 | 1 | 1 |
| 2 | 1.2 | 1.65 | 1.35 | 1.05 |
| 3 | 1.4 | 2.25 | 1.65 | 1.10 |
| 4 | 1.6 | 2.85 | 1.90 | 1.15 |

Khóa party size và balance version lúc start; xử lý disconnect qua grace/rejoin, không giảm boss HP tức thì để exploit. Scaling kết hợp với wave/difficulty, cần benchmark toàn tổ hợp để tránh HP sponge. Reward chia theo kết quả đội, không theo damage rank; kiểm tra participation hợp lý, kể cả heal/CC.

## 7.6. Mode, challenge và incentive

MVP Survival 20 wave. Sau MVP: Raid 5–10 phút, Endless, Core Defense, Time Attack, Challenge, Draft (3 lựa chọn kể cả family chưa sở hữu, normalized level). Challenge modifiers công bố trước chọn unit: Glass Cannon, Cursed Healing (-30%), Heavy Horde, Rapid Horde, Endless Night, Energy Shortage, Ultimate Restriction, Unstable Arena, Shield Invasion, Common Heroes, Equalized Battle, Unique Squad. Không ép áp dụng ở casual.

Mastery 5 material, 10 shard, 20 title, 30 skin, 40 VFX, 50 aura. Quest đa dạng role/family nhưng core reward vẫn farm bằng nhân vật yêu thích. Leaderboard theo survival, speedrun, family, Common, boss, support, solo/squad, difficulty và balance version. Support MVP dùng effective heal, shield absorbed, damage prevented, buff contribution, CC uptime; không double count damage bonus nếu nhiều buff. Không thưởng thêm theo spam heal trên mục tiêu đầy HP.

# 8. Kiến trúc kỹ thuật

## 8.1. Stack và lựa chọn

- Roblox Studio + Luau runtime; đề xuất roblox-ts (TypeScript biên dịch Luau), React Roblox UI vì nền tảng React đã quen; Rojo sync, VS Code, GitHub, Figma, Blender.
- State management: Charm hoặc state/hooks đơn giản trước; chọn package animation tương thích hoặc TweenService native. Fusion là lựa chọn thay thế nếu chuyển sang Luau thuần; Native UI đủ cho prototype. Không trộn nhiều framework UI. Kiểm tra phiên bản và compatibility thực tế trước khi khóa dependency.
- Roblox APIs: DataStoreService, MemoryStoreService, TeleportService, RemoteEvent/RemoteFunction (hạn chế blocking), PolicyService nếu cần, RunService, CollectionService, PhysicsService.
- Hai Place cùng Experience: Lobby Place và Battle Place. Lobby matchmaking/party, reserved server mỗi trận; battle quản lý combat, wave, reward. Client render/VFX/input; server authoritative combat và economy. Không truyền dữ liệu tài sản đáng tin qua TeleportData; dùng match ticket server-side có TTL và xác thực.

## 8.2. Source tree

```text
src/
  shared/
    types/  networking/  utils/
    configs/
      balance/ characters/ evolution/ skills/ items/ enemies/ bosses/
      worlds/ banners/ rarities/ elements/ modifiers/ game-modes/
    combat/
      DamageCalculator.ts StatCalculator.ts ModifierSystem.ts
      EffectResolver.ts ResistanceSystem.ts ElementSystem.ts
      BreakSystem.ts EffectStackingSystem.ts
  client/
    controllers/ effects/
    ui/
      App.tsx components/ screens/ hooks/ stores/ theme/
  server/
    services/
      PlayerDataService.ts CharacterService.ts EvolutionService.ts
      TransformationService.ts EvolutionEligibilityService.ts
      InventoryService.ts CurrencyService.ts SummonService.ts
      CombatService.ts WaveService.ts RewardService.ts
      MatchmakingService.ts WorldService.ts EnemyService.ts
      BossService.ts ChallengeService.ts TelemetryService.ts
    systems/
      wave/ enemy/ boss/ party/ spatial/ combat/
    simulation/
      CombatSimulator.ts BuildSimulator.ts WaveSimulator.ts BalanceValidator.ts
  tests/
    damage.test.ts stacking.test.ts skill.test.ts balance.test.ts
    economy.test.ts gacha.test.ts persistence.test.ts
```

## 8.3. Data contracts (minh họa TypeScript)

```ts
interface CharacterFormConfig {
  id: string;
  familyId: string;
  rarity: Rarity;
  primaryRole: Role;
  secondaryRole?: Role;
  maxLevel: number;
  skillIds: string[];
  passiveId: string;
  powerBudget: number;
  nextFormIds: string[];
  modelId: string;
}
interface WorldConfig {
  id: string;
  name: string;
  theme: string;
  arenaSize: number;
  enemyPool: string[];
  eliteModifiers: string[];
  environmentalHazards: string[];
  bossWaves: { wave: number; bossId: string }[];
  recommendedRoles: Role[];
  rewardTableId: string;
  waveProfileId: string;
}
interface GachaBanner {
  id: string;
  groupId: string;
  type: "STANDARD" | "WORLD" | "FEATURED";
  currencyId: string;
  singleCost: number;
  multiCost: number;
  startsAt?: number;
  endsAt?: number;
  pool: { characterId: string; rarity: Rarity; weight: number }[];
  pity: { epic: number; legendary: number };
}
interface PlayerGachaData {
  totalSummons: number;
  summonPoints: number;
  pityCounters: Record<string, { epic: number; legendary: number }>;
  history: SummonHistory[];
}
interface SummonHistory {
  requestId: string;
  drawIndex: number;
  bannerId: string;
  characterId: string;
  rarity: Rarity;
  isDuplicate: boolean;
  timestamp: number;
}
```

Profile: schemaVersion, revision, currencies, inventory stack by material ID, family ownership, unlocked form IDs, selected family, tracked evolution target, levels/EXP/mastery, equipped trait, quest progress, world unlocks, gacha data, settings, processed transaction IDs, pending/recent match rewards. History bounded; durable idempotency ledger retention must cover retry window. Run state separately in battle server, never overwrite permanent profile with stale snapshot.

## 8.4. Transaction và exploit prevention

Server checks: type/range, player ownership, banner time/version, currency, rate limit, request ID; lock per-player BEFORE validation of mutable balance; calculate server RNG/pity; apply currency deduction, grant, duplicate conversion and history in one profile mutation; persist before success/reveal; replay same request ID returns prior result, rejects payload mismatch. Cross-server session ownership/lease with fencing/revision; UpdateAsync callback must be retry-safe, no side effects or random reroll on retry. Do not claim mutex alone provides cross-server atomicity. Fail closed on save/ownership failure; bounded retry/reconciliation. Match reward idempotent by matchId + playerId. DataStore budget and autosave must be designed; no write per damage hit. Test teleport/logout/crash, retries and concurrent requests. Robux purchase receipts, if added, need separate idempotent handling.

RemoteEvents accept intent only (move/dash/ultimate/target/shop/evolve/summon), not authoritative HP/damage/reward. Validate range, cooldown, position/movement plausibility, match state and rate. Server controls enemy simulation/critical hit results. Client network ownership/movement may require reconciliation; log anomaly, do not ban solely from one noisy measurement. Admin tools permission server-side.

## 8.5. Performance

Spatial grid, pooled enemy/VFX, centralized scheduler, squared distance, batched updates, capped summons/projectiles/particles, LOD, avoid per-enemy Heartbeat and per-frame pathfinding. Use simple steering for flat arena; obstacle navigation only when needed. Server entity state can be decoupled from cosmetic models; client interpolation. Avoid unbounded replication and physics constraints. Profile mobile and server with increasing enemy count (50/100/200/300), 1–4 players; choose alive cap from results, not assumptions. Mục tiêu ban đầu 100 quái Solo và 200–300 Co-op chỉ khi profiler cho phép; AI decision 5–10 Hz, movement simulation 10–20 Hz, contact 20 Hz. Aim stable 30 FPS low-end mobile and 60 FPS capable devices, measure server frame/tick latency and network bandwidth. No guarantee until device testing.

# 9. Balance Engine, testing và roadmap

## 9.1. Automated simulation

Config-driven simulator with deterministic seeded RNG, reusable combat math, fixed time step. Test single-target 60s, small horde 20, large horde 100, boss, survival, movement, full 20-wave run, co-op, max build, synergy stress, duplicate squad, solo healer/support. Compare same investment and seeds; record distribution not just average. Include hit uptime, overkill, objective targeting, shield/heal and survivability. Simulator approximation cannot replace real playtest.

Normalized score benchmark by role and scenario, baseline 100: 95–105 target; 85–95 / 105–115 review; below 85 or above 115 investigate/block release. Not a universal DPS requirement; intended role can exceed in specialty and underperform elsewhere. Aggregate weighted metrics with confidence/sample sizes. Check old vs new units, difficulty and duplicate squads; use regression tests before release. Version balance configs; pin version per match; rollback plan.

Developer Balance Center: character/skill/item editor with validation, compare stats, run seeded batch, inspect strongest builds and outliers, export report, version diff, rollback, charts for pick/win rates. No production mutation without permission, audit and staged rollout.

## 9.2. Telemetry

Track pick rate, win rate, clear time, wave reached, DPS, boss DPS, kills/min, damage taken/prevented, effective heal, shield absorbed, buff incremental damage, CC uptime, break, survival time, item pick, build diversity, evolution rate, time to unlock, disconnects, FPS/server performance. Segment by level, rarity, difficulty, party size, build, player experience and balance version. Avoid collecting unnecessary personal data. Popularity alone is not a nerf signal. Evaluate actual clear rates and diverse builds.

## 9.3. Roadmap hiện hành — 15 phase

Lộ trình đầy đủ: Foundation → Core → Vertical Slice → Meta → Co-op/MVP → Alpha/Beta → Release. Mốc 27 tuần là kế hoạch tuần tự trước release (không tính live service), không phải cam kết. Phase nào chưa đạt gate thì chưa chuyển tiếp trừ task song song không phụ thuộc. Combat thiết kế multi-client từ đầu dù matchmaking hoàn thiện sau.

| Phase | Tuần | Mục tiêu / backlog | Acceptance gate |
|---|---|---|---|
| 0 Pre-production | 1 | GDD, scope, art bible, UI system, balance rules, IP, Git, backlog | Quy tắc thống nhất, phạm vi được owner duyệt |
| 1 Foundation | 2 | Roblox Studio, roblox-ts/Rojo, bootstrap client/server, typed networking, registry, logger, cleanup, UI root, test/CI | Build/sync thành công; multi-client smoke test |
| 2 Core Combat | 3–4 | Camera, movement, joystick, dash, health, damage/stat, hitbox, contact/i-frame, targeting, heal/shield/status, spatial grid, pooling | Contact đúng; server authoritative; thử tải 100 quái theo profiler |
| 3 Character & Skill | 5–6 | Family/form/role, skill archetype, passive, cooldown, summon/projectile/beam/AoE, graph/eligibility, ultimate, dummy, budget | 4 prototype family gồm DPS, healer, guardian; thêm skill bằng config; graph test |
| 4 Enemy/Wave/Boss | 7–8 | AI/aggro/taunt, separation, 6 archetype, spawn budget, scheduler, drops/hazard, boss phase/break/telegraph | Pirate greybox và boss chơi được, có counterplay |
| 5 Roguelite & Build | 9–10 | Run EXP, upgrade 1/3, currency, 4-offer shop, reroll/lock, items, stacking/caps, synergy, evolution tracker & transformation | Reset run đúng; ít nhất 3 hướng build; không proc vô hạn |
| 6 Vertical Slice | 11 | 1 arena, 4 family prototype, 10 wave, 2 boss, 6 quái, 12–16 skill, tối đa 30 item, Solo | Trận 8–12 phút hoàn chỉnh, vui và chạy được mobile; nếu chưa đạt quay lại 2–5 |
| 7 Data/Meta | 12–13 | Profile/session fencing, migration, autosave, currencies, ownership, level/mastery, inventory, reward, quests, idempotency | Retry/crash/rejoin không mất hoặc nhân đôi tài sản |
| 8 Evolution & Gacha | 14–15 | Unlock recipe/branch, full run graph integration, Standard banner, pity, duplicate/exchange/history, rate UI | Atomic transaction, valid pool, locked forms không kích hoạt; free-only gacha |
| 9 Lobby | 16–17 | Hub, NPC, world gate, summon/evolve/training, inventory, character, settings, quick menu | Hành trình chọn nhân vật → chơi → nhận thưởng trọn vẹn |
| 10 Multiplayer | 18–20 | Party/invite/ready, reserved server, matchmaking, co-op scaling, support, revive, stacking, disconnect/reward | 1–4 players, teleport/retry/rejoin, duplicate role stress test |
| 11 Content & UI | 21–23 | Hidden Village, 8 family, form/skill/item, 2 map, UI đầy đủ, asset polish, tutorial | MVP scope đạt; UI PC/mobile/gamepad; đủ vai trò đại diện |
| 12 Balance/Security/Optimization | 24–25 | Seeded simulation, DPS/heal/CC/support, build stress, balance version, network/physics/VFX profiling, exploit test | Không blocker data loss/exploit; benchmark và performance có bằng chứng |
| 13 Alpha/Beta | 26–27 | Alpha 10–30, Beta 50–200 nếu có tester, telemetry, bug triage, rollback, store page | Release candidate được owner duyệt; KPI đo thực tế |
| 14 Release/Live Service | Sau gate 13 | Publish có phê duyệt, hotfix, content update, telemetry, balance regression | Không tự publish; kiểm tra quyền IP/chính sách, backup và rollback |

### Milestone và phạm vi

- Prototype kỹ thuật: 3 family thử cơ chế, greybox, 1 boss, 10 wave, 10 item tối thiểu.
- Vertical Slice: 4 family Luffy/Goku/Sakura/Gaara (tham chiếu), 1 arena, 10 wave, 2 boss, 6 enemy type, 12–16 skill, hướng build thực sự khác nhau, 30 item mục tiêu. Chưa cần Gacha/Hub đẹp/DataStore phức tạp.
- MVP mục tiêu: 2 world Pirate Island/Hidden Village, 8 family Luffy/Zoro/Goku/Naruto/Sakura/Gaara/Brook/Nami, khoảng 16 form, 24–40 skill cốt lõi dùng chung, 14 enemy variant, tối đa 8 boss, 50 item, 5 elite modifier, 4 hazard, 1 lobby, Survival 20 wave, Solo/Co-op 1–4. Phạm vi form là trần lập kế hoạch mềm, không phải đủ cả 9 node Luffy và mọi cây khác ngay. Chọn vertical slice nhánh Gear 2/Gear 3 trước; hoàn thiện một đường đến dạng cao và mở rộng dần các nhánh còn lại; node chưa có asset/skill/test không mở cho người chơi. Nếu ưu tiên full tree Luffy, giảm số form family khác hoặc cập nhật scope có phê duyệt.
- Gacha Standard chỉ mở khi có đủ pool rarity hợp lệ. Roster 8 family trên thiếu Legendary base (có thể thiếu Epic); lựa chọn defer banner hoặc bổ sung family gốc có quyền phù hợp. Không tự sửa 55/30/12/3 hoặc cho quay form unlock cao để lấp pool.
- Post-MVP: 8 world tổng, 21+ family tham chiếu, 12 role đầy đủ, raid/endless/defense/time attack/challenge/draft, cosmetic, leaderboard mở rộng; thêm Jinbe, Shikamaru và marksman-focused family. Không tăng trần Mythic/Secret để bán nhân vật.

### Roadmap song song có điều kiện (2 người + AI)

| Tuần | Technical lead / owner | Technical artist / collaborator | Gate |
|---|---|---|---|
| 1 | Phase 0–1, contract, combat foundation | Art Bible, base rig, UI mock | Contract và style chốt |
| 2 | Damage, contact, movement, skill | 4 concept/model prototype, VFX library | Arena smoke test |
| 3 | Enemy, wave, branch graph, shop | Pirate greybox, enemy assets, animation | Run loop |
| 4 | Boss, build, vertical slice | Boss asset, skill VFX, telegraph | Prototype playable |
| 5 | Profile, reward, inventory | Lobby greybox, UI asset | Persistence test |
| 6 | Unlock/evolution, gacha nếu pool hợp lệ | Form asset, transform VFX, UI polish | Atomic transactions |
| 7 | Party, matchmaking, co-op | Hidden Village, boss asset | Multi-client test |
| 8 | Aggro/revive, role balance | Thêm 4 family, heal/shield VFX | Alpha nội bộ |
| 9–10 | Content integration, simulation/security | Asset/animation polish, mobile QA | MVP scope/quality gate |
| 11–12 | Regression, beta, release review | Joint visual QA, fix, tối ưu | Release candidate nếu đạt |

Mục tiêu rút gọn 8–12 tuần cho hai người có năng lực bổ trợ và làm việc đều đặn; một người điều phối nhiều AI có thể đặt mục tiêu 10–12 tuần nhưng nên dự phòng 16–20 tuần hoặc hơn. Các mốc là ước lượng, không có benchmark thực tế; 5 tài khoản AI không tương đương 5 nhân sự và không thay thế kiểm thử trực tiếp, IP review hoặc artist có kỹ năng. Cắt scope trước khi cắt quality gate. Không bắt buộc ra mắt đủ 8 boss nếu chưa đạt chất lượng; owner phải phê duyệt MVP đã giảm phạm vi.

### Live service

1.0 Nexus Awakening; 1.1 Pirate Expansion; 1.2 Ninja Awakening/Raid; 1.3 Galactic War; 1.4 Cursed Invasion; 1.5 Demon Night; 1.6 Shadow Rising; 1.7 Frozen Eternity; 2.0 Multiverse Collapse. Thứ tự là dự kiến. Mọi content mới phải qua balance regression, art QA và policy review. Không hứa lịch update khi chưa có dữ liệu năng suất.

KPI thử nghiệm nội bộ: tutorial completion ≥80%, first match completion ≥65%, D1 ≥25%, D7 ≥10%, crash-free ≥99%, reward transaction success ≥99.9%, không lỗi mất dữ liệu/exploit nghiêm trọng chưa xử lý. Không coi số mẫu nhỏ là bằng chứng đạt KPI.

## 9.4. Test checklist

- [ ] Contact overlap: one strongest hit per player window; projectile/boss/DoT independent; dodge, shield, downed, revive.
- [ ] Skill slots 3/4/5 per rarity, same family branching, locked forms cannot transform; thresholds run-only, path lock, Catalyst/Trial, offer fairness, no double evolve, no free HP/cooldown reset, all three Gear 5 variants.
- [ ] Buff caps, CC DR, proc recursion, summon cap, percent HP boss damage cap, overflow phase damage.
- [ ] Solo all available roles; duplicate DPS/Healer/Buffer/Controller parties; objectives solvable without specific unit.
- [ ] Shop reroll/lock/ready, insufficient currency, simultaneous purchase, level-up while co-op active.
- [ ] Gacha rates sum 100%, per-character rates, 10th/50th pity, reset/carryover, x10 sequential, duplicate conversion, exchange, retries, empty pool validation.
- [ ] Persistence and teleport: session fencing, crash recovery, no duplicate reward, profile migration, disconnect/rejoin.
- [ ] Boss telegraphs, break, phase gates, hazard safe paths, no inaccessible objective, no farm exploit from summoned adds.
- [ ] PC/mobile/gamepad UI, safe areas, reduced VFX, readable colors/text, audio settings.
- [ ] Performance at target enemy counts, profiler, memory leak and long-run tests.
- [ ] Balance regression for new vs old forms, same investment; telemetry and rollback.
- [ ] IP permission, Roblox policy review, monetization and accessibility review before publishing.

## 9.5. Definition of Done for new content

Every new character/world/item must have stable ID, config, art asset references, localization-ready descriptions, role/counterplay, budget justification, server-side validation, unit tests, simulation comparison, playtest and versioned release note. No new global damage multiplier or level cap increase without explicit balance review.

## 9.6. Implementation instructions for coding agent

Read existing repository before selecting exact dependency versions and architecture. Implement vertical slice in small milestones; reuse existing modules when sound, do not replace working code blindly. Define shared schemas and config validation first. Separate authoritative server logic from UI. For each milestone provide changed files, tests executed, results and unresolved issues. Do not invent Roblox asset IDs or assume unavailable plugins. Use placeholder original models until IP/art decisions are approved. Do not implement paid gacha, live trading or production data mutations in MVP. Keep comments in code free of decorative icons. Prioritize playability, mobile performance and data integrity over quantity of content.

---

# 10. Art pipeline, character asset và VFX

## 10.1. Art Bible và model production

Phong cách 3D stylized anime chibi, khoảng 4 đầu; silhouette dễ đọc từ camera top-down. Model gốc theo bộ tỷ lệ và rig chuẩn (R15-compatible nếu phù hợp hoặc custom rig thống nhất), modular hair/costume/weapon/accessory, 3.000–8.000 triangles cho hero là budget thử nghiệm; enemy thông thường cần nhẹ hơn theo profiler. Texture 512–1024 px ưu tiên atlas, palette đồng nhất, shading kiểu cel bằng vật liệu/texture/lighting phù hợp Roblox. Không giả định có shader tùy chỉnh nếu runtime không hỗ trợ.

Quy trình: concept → front/side/back turnaround → mesh Blender hoặc mesh nháp Image-to-3D → retopo/UV/texture → rig/weight → animation → export/import Roblox → attachment/hitbox → QA. ChatGPT Images tạo concept/portrait/icon/texture, không tự đảm bảo topology/rig/animation hoặc asset đã import. Công cụ ngoài như Meshy/Tripo/Mixamo là lựa chọn, phải kiểm tra license, compatibility và chi phí trước khi dùng. Không giả lập ID tài sản. Chỉ dùng asset có quyền và được duyệt.

Animation chuẩn: idle, run, dash, hit react, basic attack, skill, ultimate, transform, downed, death; tái sử dụng skeleton và animation tương thích. Form cùng family chia sẻ base rig, mesh phần thân nếu được, tách tóc/áo/vũ khí/aura; kiểm tra clipping, deformation, root motion và đồng bộ gameplay timing. Gear 5 variants dùng chung asset nền, khác VFX/palette/skill; không chỉ recolor nếu gameplay cần dấu hiệu rõ.

Asset manifest đề xuất: stable asset key, family/form ID, source file, author/license, triangles, texture dimensions, rig version, attachment names, Roblox asset ID khi đã import, animation list, LOD, QA state. Lưu nguồn Blender/texture theo chính sách Git hoặc LFS phù hợp, không commit file quá lớn tùy tiện. Exported asset và source art tách thư mục. Đặt tên `char_<family>_<form>`, `enemy_<world>_<archetype>`, `vfx_<type>_<variant>`; bản phát hành dùng ID nguyên bản.

## 10.2. Map và lobby art

Greybox trước, art pass sau. Map theo mục 5 và 6. Sử dụng modular kits: floor, cliff/wall, crate, tree/bamboo, roof, gate, pillar, lamp, rock, decal, portal. Vật trang trí không collision nếu không cần; gameplay collider độc lập visual. Dùng màu nền và contrast để phân biệt player, enemy, pickup, vùng heal và hazard. Đường đi không che khuất camera; test mọi góc spawn và đường chạy. Lobby portal/NPC có dấu hiệu nhận biết, shortcut bằng UI, không đặt shop quá xa.

## 10.3. VFX engine

| Module | Mục đích |
|---|---|
| Slash / Trail | Kiếm khí, melee |
| Shockwave / GroundCrack | Sóng chấn động, impact |
| Beam / Projectile | Tia và đạn năng lượng |
| Explosion / HitImpact | Nổ, trúng đòn |
| Lightning | Sét lan |
| Aura / Transform | Hào quang và biến hình |
| Heal / Shield | Vùng hồi máu và bảo vệ |
| Summon / Teleport | Triệu hồi, dịch chuyển |
| Domain | Lãnh địa, vùng hiệu ứng |

Dùng ParticleEmitter, Beam, Trail, Highlight, Attachment, mesh và texture có alpha. Texture thư viện trắng/grayscale cho slash, shockwave, smoke, lightning, spark, flame, circle, light burst; tint bằng config. VFX config: effectId, asset keys, duration, size, color, emission, attachment, layer, sound, quality tier, max instances, pooling policy; server gửi event xác thực với attack ID/origin/timing/seed cần thiết, client render; hitbox/damage không phụ thuộc particle hoặc animation client.

Skill VFX có anticipation → active → impact → recovery; telegraph boss đúng hitbox và thời điểm. Common đơn giản 1–2 lớp, Rare thêm trail/impact, Epic thêm lớp particle, Legendary nhiều giai đoạn, Mythic ultimate có thể camera effect nhẹ; Secret khác biệt chứ không nhất thiết nhiều particle. VFX rarity không quyết định damage.

Low/Medium/High/Ultra là preset chất lượng, có giảm particle, tắt decorative effects, giới hạn số VFX đồng thời, LOD, pooling, giảm camera shake và damage number. Telegraph, shield state, heal zone và thông tin gameplay bắt buộc luôn hiển thị. Co-op ưu tiên hiệu ứng bản thân, boss và vùng nguy hiểm; giảm opacity hiệu ứng đồng đội nếu cần. Không dùng flash mạnh liên tục; hỗ trợ reduced motion. QA với 1–4 người, nhiều ultimate cùng lúc, thiết bị mobile, không tăng memory liên tục.

## 10.4. Asset và UI acceptance

- Model đúng tỷ lệ, silhouette, rig, hitbox, attachment, animation; không clipping nghiêm trọng hoặc texture sai alpha.
- VFX có timing khớp gameplay, không che cảnh báo, có low-quality fallback và cleanup/pooling.
- UI có loading/error/empty/disabled/confirmation, responsive safe areas, keyboard/gamepad focus, touch, rarity text label và contrast. Dùng UI design system mục 6; không trộn React Roblox với Fusion nếu chưa quyết định chuyển stack.
- Mọi asset có nguồn/giấy phép, manifest, preview, QA reviewer; không được gọi asset hoàn thành nếu chỉ có ảnh concept hoặc script chưa chạy.

# 11. Cộng tác và quy trình AI-assisted development

## 11.1. Hai thành viên, năm luồng công việc

Owner/Technical Lead chịu trách nhiệm GDD, architecture, combat, networking, economy, security, balance, review/merge. Thành viên thứ hai ưu tiên Technical Artist/Level Designer phụ trách asset 3D, rig/animation, map/lobby, VFX, visual QA; có thể chia lại theo năng lực thực tế. Cả hai playtest và cùng góp ý. Thử hợp tác 1–2 tuần với một vertical slice nhỏ; thống nhất quyền sở hữu source, IP, chi phí, doanh thu và việc rời nhóm bằng văn bản trước khi phát hành. Không tự giả định tỷ lệ chia doanh thu hay lương.

| Luồng AI | Trách nhiệm | Mức reasoning đề xuất |
|---|---|---|
| Lead/Business | Architecture, shared contract, combat math, multiplayer, transaction, review | High; Extra High cho vấn đề khó nếu tài khoản hỗ trợ |
| Gameplay | Skill, character, branch graph, wave, enemy, boss, build | Medium/High |
| UI | React Roblox, screen/state, menu, responsiveness, polish | Medium; High cho architecture và debug |
| Character/Environment | Art Bible, concept/turnaround, asset list, Blender script, map kits | High cho design/code; image model cho concept/texture |
| VFX/QA | VFX library, animation, shader-like art, profiling, balance tests | High cho engine; Medium cho config lặp lại |

Dùng model coding mạnh nhất có sẵn cho lead, model cân bằng tốc độ/chất lượng cho tác vụ thường. Không khóa tên model/version/quota chưa xác minh; quyền sử dụng tùy gói và thời điểm. Image generation là công cụ riêng, tăng thinking không đảm bảo ảnh đẹp hơn. Không dùng account rotation để né hạn mức hoặc chia sẻ credential. AI không có quyền tự quyết publish, thay đổi production, mua asset, xóa source hay đánh dấu test thành công.

## 11.2. Phân quyền Git và integration

| Nhánh công việc | Owner | Phạm vi chính |
|---|---|---|
| feature/core-engine | Lead | shared contract, networking, combat core, data |
| feature/gameplay | Gameplay | skills, characters, evolution, wave/enemy/boss |
| feature/ui-system | UI | client/ui, theme/components/screens |
| feature/assets | Artist | asset source/manifest, map/model |
| feature/vfx-system | VFX | client/effects, effect configs, animation integration |

Dùng worktree riêng cho từng task/agent từ cùng develop commit, feature branch theo ticket, PR nhỏ. Không dùng các lệnh Git phá hủy thay đổi chưa commit. Không tự ý merge vào main. Lead review shared contract, test CI, Roblox Studio integration trước merge. Asset changes cần người phụ trách duyệt. Pin balance/config version. Giải quyết conflict có chủ module thay vì cho AI ghi đè code.

Cấu trúc quản lý đề xuất: `agent.md` (tài liệu hiện tại), `docs/PROGRESS.md`, `docs/DECISIONS.md`, `docs/API_CONTRACTS.md`, `docs/ART_BIBLE.md`, `docs/ASSET_MANIFEST.md`, `docs/TEST_REPORTS/`. Có thể tách tài liệu khi lớn, nhưng không để hai nguồn mâu thuẫn; dùng file này làm baseline và cập nhật có review.

## 11.3. Template giao task và báo cáo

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

Không đánh dấu phase hoàn thành chỉ vì code compile. Mỗi task cần edge case, server validation nếu liên quan, regression, cleanup, documentation và acceptance gate. Khi thiếu môi trường chạy Roblox Studio, chỉ ghi kết quả static/unit test đã thực hiện, để manual playtest là UNVERIFIED. Agent phải báo rõ phần chưa làm thay vì viết báo cáo thành công chung chung.

---

# 12. Quyết định hợp nhất và vấn đề còn mở — lịch sử bản 2.0

- Bản 2.0 dựa trên toàn bộ GDD 1.0 và các trao đổi mới về roadmap, cộng tác, AI, asset/VFX, Stat-Based Branching Evolution. Cơ chế mới mục 3.4 thay thế ví dụ tiến hóa cũ chỉ dựa level/Gatling IV. Luffy Gear 2 và Gear 3 là Rare; cây Gear 4 phân 3 nhánh; Gear 5 có 3 biến thể cùng budget 150. Đây là thiết kế gameplay, không khẳng định canon.
- Cố định ngưỡng prototype theo trao đổi mới nhất. Skill mapping chi tiết, stat source/cap, thời điểm xác nhận ở shop, chính sách HP/cooldown, bảo đảm offer, trial và data contract là các bổ sung đề xuất để agent có cơ sở triển khai nhất quán; cần owner duyệt và playtest. Ngưỡng cho Naruto/Goku/Sakura và các family khác chưa chốt.
- Giữ 21 family tham chiếu và 8 world trong GDD; MVP chỉ 8 family, 2 world, khoảng 16 form mục tiêu. Full tree Luffy và tất cả nhánh không bắt buộc có ngay trong MVP; feature-gate form chưa hoàn thiện. 30 item là mục tiêu vertical slice, 50 MVP theo roadmap mới; có thể giảm nếu owner duyệt.
- Roadmap hiện hành 15 phase/27 tuần tuần tự, có phương án song song 8–12 tuần cho hai người; không phải tiến độ đã đo. Không hạ quality gate vì timeline. Gacha chỉ bật khi đủ pool hợp lệ; nếu thiếu rarity phải defer hoặc điều chỉnh scope có phê duyệt, không tự đổi tỷ lệ.
- Giữ recipe bảng mục 4, slot theo rarity; Mythic/Secret chung trần; Casual cho phép trùng family, chống stack/counterplay; ranked/challenge có rule riêng sau MVP.
- Chưa có source Roblox được kiểm tra, model/animation/VFX thực tế, asset ID, test chạy trong Studio, giấy phép anime, benchmark hoặc ngân sách nhân sự. Không được coi file này là game đã hoàn thành. Mọi thông số là baseline, cần xác minh API/dependency/policy hiện hành trước khi thực hiện.

---

# 13. ĐẶC TẢ TRIỂN KHAI 3.0 — HUB, HUD VÀ TRẢI NGHIỆM NGƯỜI CHƠI

## 13.1. Phạm vi, mức xác nhận và nguồn hình ảnh

Các mục 0–12 giữ nội dung bản 2.0; các mục 13–21 mở rộng cách triển khai, không thay thế các nguyên tắc đã thống nhất. Quyết định thiết kế ưu tiên cao nhất: sinh tồn theo wave kiểu Brotato, auto-skill, 3–5 skill mỗi form, Dash/Ultimate thủ công, mở khóa form ngoài trận và tiến hóa theo build trong trận, hỗ trợ Solo/Co-op và hạn chế power creep. Yêu cầu giao diện mới nhất của chủ dự án: Hub là một không gian 3D thực tế trong game; HUD chiến đấu đặt toàn bộ icon skill và thời gian hồi ở góc dưới phải. Những chi tiết định lượng mới dưới đây là **BASELINE ĐỀ XUẤT**, chưa xác nhận bằng playtest; không tự coi là yêu cầu production cứng. Mọi task thực tế mặc định TODO vì chưa khảo sát repository game.

Hai hình concept được tạo trong cuộc trao đổi, không phải screenshot từ game đã chạy. Tên file trong gói tham chiếu đi kèm:

- `references/hub_concept.png`: quảng trường đá, cổng World Gate chính diện, Summon tím, Evolution Lab cyan, Training cam, Shop vàng, Quest Board, đảo nổi, thác nước, avatar Luffy dạng Roblox stylized.
- `references/battle_hud_concept.png`: Pirate Island, cảng biển, quái hải tặc, vùng pháo kích, thanh skill/cooldown góc phải dưới.

![Concept Hub — tham chiếu hình ảnh, không phải asset triển khai](references/hub_concept.png)

![Concept Battle HUD — tham chiếu bố cục, không phải số liệu cân bằng](references/battle_hud_concept.png)

Ảnh có số HP/damage rất lớn, keybind nhiều kỹ năng, minimap, logo HUB trong combat, avatar model và màu aura không nhất quán với form. Chỉ dùng làm visual reference; KHÔNG sao chép các số liệu này hoặc biến game thành manual-combo RPG. Battle HUD production không hiển thị chữ HUB; số skill phải đúng form; tất cả skill thường tự kích hoạt. King Kong Gun là skill Gear 4 Boundman, không phải Ultimate của Base Luffy. Nếu có keybind trên hình mockup nhưng trái điều khiển auto-skill, ưu tiên quy tắc gameplay. Layout công trình trong hình là tham chiếu phối cảnh; layout mặt bằng ở mục 6.1 là định hướng chức năng, Artist có thể mirror để đạt bố cục tốt với lead duyệt. Trong bản phát hành, hình/nhân vật/asset phải có quyền hoặc được thay bằng thiết kế gốc.

## 13.2. Hub 3D — thiết kế level và đường đi

Mục tiêu: khi spawn, người chơi thấy được ngay nút Play, cổng World Gate, avatar đang sở hữu và lối đi tới Summon/Evolution. Không biến Lobby thành maze, không bắt buộc đi bộ để thực hiện thao tác lặp lại. Hub không có damage, không có loot battle, không có va chạm cứng giữa người chơi. Đặt khu training ở một vùng riêng để thử kỹ năng mà không spam VFX toàn lobby.

| Zone | Kích thước greybox (stud, đề xuất) | Nhận diện | Tương tác chính |
|---|---:|---|---|
| Central Plaza | 70×70 | Vòng phù hiệu Nexus, tượng/đài trung tâm, cờ | Spawn, social, quick menu |
| World Gate | 48×38 | Vòm đá lớn, xoáy xanh, bậc thang có ramp | World Select → difficulty → solo/party |
| Summon Temple | 40×40 | Trụ tím, vòng triệu hồi, silhouette | Standard banner, rate, history, exchange |
| Evolution Lab | 42×38 | Cyan, hologram cây nhánh, pod trưng bày | Family detail, recipe, unlock, tracking |
| Training Ground | 45×40 | Vòng sân, dummy, bảng DPS | Thử form/skill trong sandbox, reset |
| Merchant | 30×30 | Mái che và biểu tượng cửa hàng vàng | Shop, preview, đổi nguyên liệu |
| Quest Board | 25×25 | Bảng nhiệm vụ, dấu chấm than | Daily/weekly/achievement |
| Raid Gate / Leaderboard | 32×32 mỗi khu | Cổng đỏ / bảng xếp hạng vàng | Có thể feature-gate hoặc trang trí khi chưa có mode |

Bản đồ mặt bằng 250×250 studs. Mốc tọa độ XZ lấy tâm quảng trường (0,0), hướng Bắc là Z âm: World Gate (0,-90); Summon (-75,-65); Evolution (+75,-65); Shop (-90,0); Raid (+90,0); Quest (-70,+65); Leaderboard (+70,+65); Training (0,+90). Các mốc là greybox, Artist chỉnh dựa trên camera, sightline, ramp, mobile navigation và khoảng trống. Lối chính rộng khoảng 12–18 studs, tránh bậc cao hoặc decor cản camera. Rìa đảo có barrier kín hợp lý; rơi ra ngoài đưa về safe spawn, không mất currency. Portal cần tương tác xác nhận, không teleport ngay chỉ vì vô tình bước ngang.

Luồng lobby: spawn → onboarding (nếu lần đầu) → chọn starter → Character/World Select → xác nhận mode/difficulty → Ready → chuyển battle. Sau trận về Hub phải nhận đúng reward trước khi thực hiện nâng cấp. Trạm tương tác ProximityPrompt hoặc UI shortcut cùng gọi một controller; server kiểm tra điều kiện nếu thao tác cần proximity, còn menu shortcut hợp lệ không phụ thuộc khoảng cách. Không có hai nghiệp vụ riêng cho NPC và nút UI.

### Hub asset kit và nghiệm thu

- Modular environment: tile sàn đá, 4–6 biến thể cột, lan can, bậc/ramp, vòm portal, mái, đèn, biển hiệu, cây, planter, cờ, đá nổi, thác và backdrop. Hạn chế dùng material/texture độc lập cho từng chi tiết. Decor không collider nếu không có mục đích gameplay.
- Mỗi khu có bảng tên đọc được ở khoảng cách thông thường; biểu tượng world/summon/evolve không chỉ phân biệt bằng màu. Hub lighting sáng, saturation vừa phải, nền không cạnh tranh với UI. Dùng ambient VFX nhẹ; tắt decor particle và giảm bóng ở Low.
- Spawn không đè nhau; người chơi mới đứng trong Hub nhìn thấy World Gate, truy cập Play trong không quá vài thao tác; mobile có thể đi tới mọi zone; 20–30 avatar chỉ là mục tiêu stress test. Không yêu cầu người chơi phải biết điều khiển camera để mở menu.
- Training: bật `TrainingContext`, không cấp reward/EXP/pity/quest progress; dummy có reset HP, armor, single/horde/boss preset, thống kê damage 10/60s, break, heal/shield dummy nếu cần. Cho xem thử form chưa mở nếu owner cho phép, nhưng không ghi ownership và không chuyển trạng thái test sang battle.

## 13.3. Battle HUD — bố cục chính thức để agent triển khai

Màn hình desktop tham chiếu 1920×1080, thiết kế responsive theo tỉ lệ, không lấy pixel tuyệt đối làm layout cho mọi thiết bị. Giữ vùng trung tâm khoảng 60% màn hình cho combat; không chiếm hết góc nhìn bằng quest/skill card. Camera chiến đấu top-down perspective nghiêng khoảng 60°, không dùng góc quay cinematic như ảnh concept khi điều khiển thực tế.

```text
┌─────────────────────────────────────────────────────────────────────┐
│ Avatar / Form / Run Lv     WAVE 12/20 · 00:42    Crystal · Kills   │
│ HP 180/220 | Shield        [ Boss HP ]            Pause / Settings │
│ Party portraits            [ Break Gauge ]        Hazard/Meter*    │
│ Objective nhỏ                                                      │
│                                                                     │
│                  VÙNG GAMEPLAY / TELEGRAPH / QUÁI                  │
│                                                                     │
│ Joystick (touch only)                   [AUTO1][AUTO2][AUTO3][AUTO4]│
│                         XP  Lv.12       [Evolve*] [ULT*] [DASH]     │
└─────────────────────────────────────────────────────────────────────┘
* chỉ hiển thị khi có trạng thái tương ứng
```

| Vị trí | Component | Dữ liệu và hành vi |
|---|---|---|
| Trái trên | PlayerStatus | Avatar đúng form, tên, Run Level, HP hiện/tối đa, shield overlay; không nhầm Character Level với Run Level |
| Dưới PlayerStatus | PartyStatus | Tối đa 3 đồng đội, role icon, HP, downed countdown, disconnect; thu gọn khi Solo |
| Giữa trên | WaveHeader | Wave hiện tại/tổng, timer, trạng thái Combat/Shop/Boss; timer dùng server deadline |
| Dưới WaveHeader | BossStatus | Tên boss, HP, phase marker, break, status quan trọng; ẩn khi không có boss |
| Phải trên | RunEconomy | Battle Crystal, kills, menu settings; Gold/Gems persistent không cần hiện giữa combat |
| Cạnh phải / dưới boss | HazardMeter | Curse/Cold/Break objective khi cần; warning bằng icon + text + màu |
| Trái giữa | ObjectiveTracker | Tối đa 2–3 dòng ngắn; thu gọn; ưu tiên cảnh báo boss |
| Dưới giữa | XPBar | Run Level và XP hiện tại/mốc kế; không nhấp nháy quá mức |
| **Phải dưới** | **SkillCooldownPanel** | 3–5 icon đúng form, cooldown, AUTO/ULT, skill level I–V, dash riêng |
| Trái dưới (touch) | Movement | Joystick Roblox hoặc custom có lý do rõ; không hiện trên PC/gamepad |
| Cạnh skill | EvolutionTracker | Mini progress; READY badge/tooltip; mở chi tiết khi shop, không chặn movement |

Minimap là tùy chọn P1 nếu arena nhỏ không cần định hướng; không bắt buộc MVP. Không dùng logo thương hiệu quá lớn trong match. Damage numbers có toggle, gộp multi-hit và giảm spam text. Trên PC, tooltip hover; mobile tap/hold mở detail không kích hoạt skill auto; gamepad focus không làm kẹt movement.

### SkillCooldownPanel và input

- Common/Rare: 3 slot auto. Epic/Legendary: 4 slot, mặc định auto. Mythic/Secret: 4 auto + 1 Ultimate manual. Nếu một skill thứ 4 là passive-like guard, vẫn có activation/cooldown hợp lệ hoặc phải hiển thị `PASSIVE` riêng, không giả vờ là skill bấm tay. Passive riêng của form không tính slot. Dash là utility, không tính vào 3–5; Evolution là menu/intent, không tính skill. Basic attack của Luffy chính là slot Pistol, không thêm M1 ngoài budget.
- Desktop icon đề xuất 56–64px, Ultimate 68–76px, gap 8–10px; anchor (1,1) ở safe area dưới phải, margin 16–24. Mobile icon khoảng 48–56px tùy viewport; auto row nhỏ, ULT/Dash vùng chạm ít nhất khoảng 48px và tách nhau. Trên màn hình hẹp dùng 2 hàng, không thu chữ đến mức không đọc được. Không đặt ULT/Dash lên joystick hoặc Roblox UI mặc định.
- Keybind mặc định đề xuất: WASD movement, Space hoặc Shift Dash (chọn một mapping tránh nhảy mặc định), F Ultimate, Tab hoặc nút UI mở thống kê, Esc đóng modal. Không gắn Q/E/R thành bắt buộc bấm skill thường. Target priority có phím hoặc menu riêng nếu implement; gamepad/mobile đều có phương án tương đương.
- Cooldown dùng server timestamps `readyAt`, `cooldownDuration`; UI nội suy client, không gửi Remote mỗi frame. State: READY, COOLDOWN, CASTING, DISABLED, LOCKED, ULT READY, QUEUED EVOLUTION. Cooldown overlay tối/radial, số giây còn lại làm tròn phù hợp (1 chữ số thập phân dưới 3s), tiến độ radial hoặc thanh; không hiển thị 0.0 khi đã ready. Auto skill ready nhưng không có target hiển thị READY hoặc waiting; không tiêu cooldown vô cớ.
- Khi evolve giữ vị trí slot và level I–V theo mapping; fade/transition icon 150–250ms, hiển thị tên skill mới; không xóa cooldown để spam. Sau revive/tạm downed, disable toàn bộ manual buttons; khi reconnect snapshot đầy đủ. Color rarity là viền, cooldown là trạng thái; không chỉ dùng màu đỏ/xanh để phân biệt.
- HUD data là projection của `RunState`/`PlayerCombatView`; không tái tính damage, cooldown hoặc tài sản trong React component như nguồn sự thật. Hooks selectors tách HP, timer, skill; không rerender cả HUD mỗi combat tick. Animation tween local, cleanup khi unmount.

### UI navigation và flow chi tiết

| Screen | Primary action | Edge cases |
|---|---|---|
| Lobby Home | Play, Characters, Inventory, Summon, Party, Settings | Đang load profile, profile lock, reconnect |
| Character Collection | Chọn family, lọc rarity/role/world, sort; model preview | Empty/new, locked, loading, family sở hữu nhưng form chưa mở |
| Character Detail | Skill tooltip, passive, mastery, tree, preview form | Chỉ tracking form cao; không equip để bypass progression |
| Evolution | Unlock bằng recipe, xem nguồn drop, theo dõi mục tiêu | Thiếu prerequisite/currency/level, pending transaction, retry idempotent |
| World Select | World, difficulty, quái, boss, hazard, reward, role đề xuất | Locked, party chưa ready, teleport fail |
| Summon | x1/x10, rate, pity, history, exchange, skip animation | Currency thiếu, empty pool, banner expired, result đã commit |
| Upgrade selection | Chọn 1/3; preview stat trước/sau; icon liên quan target | Timeout/co-op pending; không chọn được hai option |
| Wave Shop | Buy, reroll, lock, sell nếu feature bật, ready | Insufficient Crystal, stale offer/revision, expired timer |
| Result | Wave reached, reward, role contribution, Return | Save pending, retry, duplicate match receipt |

Accessibility: không dùng flash trắng màn hình liên tục; reduced motion giảm shake/zoom; cảnh báo đỏ có đường viền/pattern và icon, vùng heal không giống enemy damage. Audio sliders Music/SFX/UI, master volume, mute; text localization-ready; safe area cho notch. Tất cả error state phải nêu lý do và hành động khôi phục.

# 14. CHARACTER PRODUCTION SPEC — LUFFY REFERENCE FAMILY

Đây là family dùng để kiểm chứng full branching và pipeline art. Thiết kế nguyên bản tương đương cần có stable ID riêng khi phát hành nếu không có quyền sử dụng Luffy. Không bắt buộc dựng full tree trong vertical slice; hoàn thiện Base + Gear 2 + Gear 3, sau đó một đường tới Gear 4/5 trước khi mở phần còn lại. Không đặt các node chưa có model/skill/QA vào pool có thể chơi.

## 14.1. Art specification và animation

| Form | Silhouette / model | Màu và VFX | Animation đặc trưng |
|---|---|---|---|
| Base | Mũ rơm, tóc đen, áo đỏ, quần xanh, tay/chân blocky/chibi | Trắng kem, impact cam nhạt | Đấm kéo dài, barrage, phồng người |
| Gear 2 | Cùng rig, gọn, tư thế lao tới | Hơi trắng, đỏ hồng nhẹ, speed lines | Đòn Jet nhanh, run/dash có lean |
| Gear 3 | Base rig + mesh tay/nắm đấm phóng đại chỉ lúc cast | Impact vàng/cam, dust ring | Windup rõ, nắm đấm khổng lồ, recovery |
| Snakeman | Body thon, tay bọc đen/đỏ, tóc/vai silhouette rõ | Đỏ, đen, trail uốn cong | Punch homing, King Cobra có đường cong |
| Boundman | Thân trên lớn, vai/tay nặng, rig variant nếu cần | Đỏ/đen, shockwave, khói | Bounce, đòn Kong nặng, impact ring |
| Tankman | Thân tròn/lớn, trọng tâm thấp | Vàng đất, cyan shield đối với đồng đội | Guard, hấp thụ, counter đẩy lùi |
| Gear 5 Velocity | Tóc/trang phục trắng, silhouette sáng, model chung | Trắng + hồng/tím, trail cong | Đòn nhanh, bật nảy, dash |
| Gear 5 Destruction | Model Gear 5 chung | Trắng + vàng/cam, ground deformation illusion | Ground slam, giant fist |
| Gear 5 Guardian | Model Gear 5 chung | Trắng + cyan/xanh, vùng bảo vệ rõ | Shield bubble, fortress, counter |

Character sheet phải có front/side/back/3-quarter, neutral pose, palette, scale, phụ kiện tách module, thumbnail portrait, skill icon và VFX color reference. Rig chuẩn hóa để tái sử dụng idle/run/dash/hit/death; tạo custom animation cho stretch punch và transformation. Không biến mesh stretch thành hitbox vật lý: server tính hitbox riêng, cosmetic arm/mesh/trail chỉ minh họa. Không scale hurtbox theo animation phồng người trừ khi là cơ chế được config công khai và benchmark. Đòn đánh nhận diện tốt từ top-down ở khoảng cách combat. Không dùng AI concept như model 3D trực tiếp.

## 14.2. Chuẩn thông số skill để lập trình

Các giá trị dưới đây là đề xuất tuning để làm prototype, không phải dữ kiện anime hay cân bằng đã đo. `ratio` là phần nhân với Base Damage đã resolve, tính trên mỗi hit; `hits` là tối đa mỗi mục tiêu mỗi cast; `CD` là cooldown cơ sở tính giây trước CDR/attack speed theo nhóm skill; `range`/`radius` là studs. Một target không thể nhận thêm hit ngoài `hits` do overlap nhiều body parts. VFX không quyết định damage. Giá trị heal/shield dùng % MaxHP của mục tiêu hoặc caster theo mô tả; không crit mặc định. Guard/buff không có damage nếu ghi `—`. Các ratio toàn kit cần scale lại bằng simulator theo power budget mục 3.1, không tăng trực tiếp toàn bộ slot sau evolve. Tất cả cooldown bên dưới là cơ sở; HUD hiển thị cooldown còn lại thực tế.

| Form | Skill (slot) | CD | Ratio × hits | Hình học / mục tiêu | Hiệu ứng và chức năng |
|---|---|---:|---|---|---|
| Base | Pistol (1) | 1.5 | .95×1 | line 13, cap 3 | Đấm thẳng, xuyên nhẹ |
| Base | Gatling (2) | 6 | .30×6 | cone 9, cap 5 | Barrage, chia hit đều, proc coefficient thấp |
| Base | Balloon (3) | 10 | .65×1 | radius 7, cap 8 | Knockback, giảm contact 20% trong 1.5s, không miễn toàn bộ |
| Gear 2 | Jet Pistol (1) | 1.2 | .80×1 | line 14, cap 3 | Tốc độ cao, không teleport tới địch |
| Gear 2 | Jet Gatling (2) | 5 | .25×7 | cone 10, cap 5 | Nhiều hit nhanh; proc rate hạn chế |
| Gear 2 | Steam Guard (3) | 10 | .45×1 | radius 7, cap 8 | Knockback nhỏ, tăng move trong 2s |
| Gear 3 | Giant Pistol (1) | 2.5 | 1.65×1 | line rộng 16, cap 5 | Nắm đấm lớn, windup .35s |
| Gear 3 | Giant Gatling (2) | 7 | .65×3 | cone 13, cap 8 | AoE hit nặng, ít hit hơn |
| Gear 3 | Giant Balloon (3) | 11 | 1.00×1 | radius 10, cap 12 | Đẩy lùi, guard ngắn |
| Snakeman | Python Strike (1) | 1.2 | .75×1 | homing 18, cap 2 | Tìm mục tiêu sống, crit-oriented |
| Snakeman | Rapid Gatling (2) | 5 | .25×7 | cone 12, cap 5 | Rapid strikes |
| Snakeman | Elastic Guard (3) | 10 | .40×1 | radius 7, cap 8 | Knockback, mobility ngắn |
| Snakeman | King Cobra (4) | 16 | 3.10×1 | line curved 20, cap 3 | Auto burst ưu tiên elite/boss nếu targeting cho phép |
| Boundman | Kong Gun (1) | 2.2 | 1.30×1 | line 15, cap 4 | Impact và break cao |
| Boundman | Kong Gatling (2) | 7 | .45×5 | cone 12, cap 7 | Wave clear, knockback nhỏ |
| Boundman | Bounce Guard (3) | 10 | .55×1 | radius 8, cap 8 | Guard và đẩy lùi, không buộc người chơi tự di chuyển |
| Boundman | King Kong Gun (4) | 18 | 3.20×1 | radius 11, cap 14 | Auto AoE burst, windup rõ |
| Tankman | Heavy Punch (1) | 2.5 | 1.00×1 | line 12, cap 3 | Break và threat |
| Tankman | Counter Barrage (2) | 6 | .35×4 | cone 9, cap 5 | Damage ổn định, thêm counter có ICD |
| Tankman | Tank Guard (3) | 11 | — | self/ally radius 8 | Shield 12% caster MaxHP, duration 3s, team cap |
| Tankman | Cannonball Counter (4) | 16 | 1.50×1 | radius 10, cap 10 | Taunt 2s, knockback; boss có resistance |
| Gear 5 Velocity | Freedom Strike (1) | 1.1 | .72×1 | homing 18, cap 2 | Quick strike |
| Gear 5 Velocity | Rapid Rubber Barrage (2) | 5 | .22×8 | cone 12, cap 6 | Multi-hit, no proc chain |
| Gear 5 Velocity | Elastic Guard (3) | 10 | .40×1 | radius 8, cap 8 | Guard ngắn + mobility |
| Gear 5 Velocity | Velocity Burst (4) | 14 | 1.60×2 | line 18, cap 4 | Burst ưu tiên elite, không forced movement |
| Gear 5 Velocity | Bajrang Rush (5) | 40 | 1.20×4 | cone 18, cap 6 | Manual Ultimate, burst tốc độ, không reset dash |
| Gear 5 Destruction | Giant Freedom Strike (1) | 2.0 | 1.25×1 | line rộng 16, cap 5 | Heavy AoE |
| Gear 5 Destruction | Ground Barrage (2) | 7 | .55×4 | radius 12, cap 10 | Ground pulse |
| Gear 5 Destruction | Elastic Guard (3) | 10 | .45×1 | radius 8, cap 8 | Guard/knockback |
| Gear 5 Destruction | Rubber Quake (4) | 15 | 2.50×1 | radius 13, cap 12 | AoE, break |
| Gear 5 Destruction | Bajrang Gun (5) | 40 | 5.00×1 | radius 17, cap 18 | Manual Ultimate, big impact, telegraph trước cast |
| Gear 5 Guardian | Heavy Freedom Strike (1) | 2.2 | .95×1 | line 13, cap 4 | Threat/break |
| Gear 5 Guardian | Counter Barrage (2) | 6 | .32×4 | cone 10, cap 5 | Counter theo ICD riêng |
| Gear 5 Guardian | Team Rubber Shield (3) | 11 | — | radius 10 | Shield 12% caster MaxHP, 3s, cap chung |
| Gear 5 Guardian | Rubber Fortress (4) | 16 | .80×1 | radius 12, cap 10 | Taunt, vùng bảo vệ 3s; không chặn di chuyển đồng đội |
| Gear 5 Guardian | Guardian Awakening (5) | 40 | 1.50×1 | radius 14, cap 12 | Manual Ultimate, shield đội 25% caster MaxHP, 4s, cap chung |

### Passive và tuning hướng build

Base: contact resistance +15% trong cap chung (tham chiếu cũ), knockback dùng đúng stat. Gear 2 thiên mobility/attack speed; Gear 3 đổi tốc độ lấy phạm vi; Snakeman mạnh single-target/crit, Boundman mạnh AoE/break, Tankman giảm direct DPS để lấy shield/threat. Gear 5 Velocity kế thừa burst/speed, Destruction kế thừa AoE, Guardian kế thừa tank/utility. Passive và form modifiers phải nằm trong budget và bị thay thế khi evolve, không tự tạo điểm để đáp ứng threshold. Mức buff cụ thể của form chưa chốt; lead cân đối ratio, cooldown, target cap, HP, proc và utility trước khi publish.

Ví dụ với Base Damage 100, Pistol .95/1.5 cho khoảng 63.3 DPS lý thuyết lên một mục tiêu (chưa trừ giáp/crit/uptime); Gatling .30×6/6 cho 30 DPS; Balloon .65/10 cho 6.5 DPS nếu luôn trúng. Các con số chỉ cho thấy phương pháp tính, **không quy đổi trực tiếp thành 100 Power Budget**. Mô phỏng cùng điều kiện mới biết bộ kit có mạnh hơn hoặc yếu hơn các family khác.

## 14.3. Icon/VFX sheet và skill behavior acceptance

| Archetype Luffy | Icon phải nhìn rõ ở kích thước nhỏ | VFX layers | Cảnh báo/feedback |
|---|---|---|---|
| Pistol/Jet/Kong | Một nắm đấm, hướng chuyển động | Stretch mesh/arm, trail, spark | Impact ngắn, không che quái |
| Gatling | Nhiều nắm đấm | Ghost punches, trail, multi-hit flashes gộp | Không sinh 1 model vật lý mỗi hit |
| Balloon/Guard | Vòng bụng/guard hoặc shield | Ring, pulse, shield | Phân biệt shield với vùng damage |
| King Cobra | Nắm đấm uốn cong | Curved trail, impact | Targeting rõ, visual tracking không quyết định hit |
| King Kong/Bajrang | Nắm đấm khổng lồ, ground ring | Windup, mesh, shockwave, impact/dust | Camera shake tùy chọn; báo phạm vi rõ |
| Guardian | Biểu tượng shield/cầu bảo vệ | Bubble outline, ripple | Đồng đội thấy rõ vùng an toàn |
| Transformation | Silhouette form, icon nhánh | Flash nhẹ, aura, swap model | Chỉ phát một lần sau server accept |

Mỗi skill bàn giao: icon PNG có alpha, preview animation, VFX config, gameplay config, test damage/cooldown/hit count, low-quality fallback, asset license record. Mọi skill phải hoạt động với cùng animation rig chuẩn; nếu custom rig, ghi mapping attachment. Test cast khi không target, target chết giữa cast, overlap nhiều enemy, frame lag, đổi form khi skill còn cooldown, nhiều người cast đồng thời, Low graphics, disconnect.

# 15. THƯ VIỆN SKILL THAM CHIẾU CHO 20 FAMILY CÒN LẠI

Mục này mở rộng roster 21 family ở 3.3 (Luffy đã mô tả tại 14). Dùng để lập kế hoạch asset, skill archetype và cooldown baseline; không phải toàn bộ form đã được duyệt. Mỗi ô ghi **Tên — CD giây — hành vi**. Ba slot đầu tồn tại từ Common/Rare; Epic/Legendary có slot 4; Mythic/Secret slot 5 là Ultimate manual theo nguyên tắc chung. Với family bắt đầu Epic/Legendary, đủ 4 slot ngay ở form nền (chuẩn ngân sách đầu run). Shikamaru và Bartolomeo dừng Legendary nên không có slot 5. Không đồng nhất thứ tự chiêu thức với canon; mapping form/ratio, radius, target cap, status duration và passive phải được duyệt theo từng family trước khi mở cho người chơi. Kỹ năng không có target thích hợp có thể đợi, không tự tiêu cooldown; hồi máu/khiên/buff có fallback Solo và cap chung.

| Family | Slot 1 | Slot 2 | Slot 3 | Slot 4 | Slot 5 (ULT) |
|---|---|---|---|---|---|
| Zoro | Onigiri — 2s — cone slash | Dragon Twister — 7s — vòng xoáy kiếm | Flying Slash — 4s — kiếm khí xuyên | Asura — 16s — nhiều đường chém | King of Hell — 40s — burst bleed/break |
| Naruto | Shadow Clone — 8s — summon có lifetime/cap | Rasengan — 4s — AoE knockback | Kunai Barrage — 2s — projectile | Rasenshuriken — 12s — vùng DoT | Baryon Rush — 40s — buff burst ngắn, chi phí HP có giới hạn; nhánh Six Paths thay bằng ultimate summon/AoE |
| Sasuke | Chidori — 4s — lightning strike/dash có giới hạn | Fireball — 6s — AoE burn | Lightning Blade — 5s — chain lightning | Amaterasu — 14s — vùng burn | Susanoo — 45s — shield + AoE |
| Goku | Ki Blast — 1.5s — projectile | Kamehameha — 8s — beam | Meteor Combo — 5s — multi-hit | Spirit Bomb — 18s — burst AoE | Ultra Instinct — 45s — dodge/counter có cap, không bất tử |
| Gojo | Blue — 6s — pull | Red — 7s — knockback | Infinity — 12s — slow aura, không miễn nhiễm | Hollow Purple — 16s — beam | Unlimited Void — 50s — CC với DR/boss cap |
| Sukuna | Dismantle — 2s — line slash | Cleave — 5s — %HP có cap | Divine Flame — 9s — explosion | Malevolent Shrine — 18s — domain DoT | World Cutting Slash — 45s — xuyên giáp có giới hạn |
| Sung Jinwoo | Dagger Slash — 2s — melee | Shadow Extraction — 10s — summon có điều kiện và cap | Shadow Soldiers — 8s — duy trì quân | Ruler's Authority — 14s — pull/impact | Monarch Army — 50s — triệu hồi có ngân sách, không nhân bản reward |
| Sakura | Chakra Punch — 3s — AoE | Medical Ninjutsu — 5s — heal mục tiêu thấp máu | Healing Pulse — 10s — vùng heal | Byakugou Seal — 18s — regen/đấm cường hóa ngắn | Katsuyu Summoning — 45s — heal đội, cap summon |
| Chopper | Medical Kit — 7s — vật phẩm heal hợp lệ | Rumble Punch — 3s — melee | Herbal Medicine — 12s — cleanse | Guard Point — 15s — shield | Monster Point — 45s — tank tạm thời/taunt, không đổi form meta |
| Orihime | Koten Zanshun — 3s — energy projectile | Soten Kisshun — 6s — heal | Santen Kesshun — 10s — shield | Shiten Koshun — 16s — shield/counter có ICD | Rejection Field — 45s — heal + protection zone |
| Tsunade | Heaven Kick — 4s — ground impact | Medical Chakra — 6s — heal | Strength of Hundred — 12s — regen | Chakra Enhancement — 16s — defensive buff | Katsuyu Network — 45s — hồi phục đội |
| Nami | Thunderbolt — 3s — lightning | Weather Trap — 7s — slow | Treasure Sense — 12s — crystal bonus có cap | Weather Forecast — 18s hoặc shop trigger — utility trong run | Zeus Storm — 40s — bão sét |
| Brook | Soul Slash — 3s — sword projectile | Battle Melody — 10s — attack speed buff | Soul Music — 7s — slow | Ice Symphony — 16s — freeze | Soul King Concert — 45s — buff đội |
| Karin | Chakra Strike — 3s — damage | Healing Bite — 6s — heal | Chakra Sensor — 8s — mark priority | Chakra Chains — 16s — trói/slow | Uzumaki Resonance — 45s — heal/CDR buff |
| Shikamaru | Shadow Possession — 7s — root | Shadow Stitching — 4s — multi-target | Tactical Analysis — 10s — vulnerability | Shadow Network — 16s — lan mark có cap | — |
| Perona | Mini Hollow — 5s — summon | Negative Hollow — 8s — weaken | Ghost Explosion — 7s — AoE | Astral Projection — 16s — dodge buff có cap | Hollow Kingdom — 45s — debuff zone |
| Gaara | Sand Bullet — 2s — projectile | Sand Shield — 9s — ally/self shield | Sand Coffin — 7s — root/break | Sand Tsunami — 16s — wave AoE | Absolute Defense — 45s — shield vùng/defensive buff |
| Jinbe | Water Shot — 3s — projectile | Fishman Punch — 4s — knockback/taunt | Water Shield — 10s — self/ally protection | Ocean Current — 16s — push/pull | Ocean Emperor — 45s — taunt/break AoE |
| Bartolomeo | Barrier Ball — 5s — impact/shield | Barrier Wall — 9s — chặn projectile phù hợp, không block đồng đội | Reflect Barrier — 12s — phản damage có cap | Barrier Fortress — 18s — safe zone ngắn | — |
| All Might | Detroit Smash — 3s — melee | Carolina Smash — 5s — cone | Heroic Presence — 10s — taunt | Texas Smash — 16s — shockwave | United States of Smash — 45s — burst/break |

### Quy tắc đặc biệt cho utility kit

- Heal auto ưu tiên ally có tỷ lệ HP thấp nhất trong phạm vi; không heal mục tiêu chết/downed trừ revive riêng; Solo dùng self. Heal khi không thiếu máu không ghi contribution, có thể đợi target hợp lệ; nếu skill kết hợp damage/heal, vẫn cast khi có enemy.
- Shield có duration, source ID, cap 50% MaxHP của người nhận; shield nhiều nguồn không được tái tạo vô hạn. Khiên phản sát thương không reflect một damage có tag `REFLECTED` và không kích hoạt lifesteal/proc lặp.
- Summon có owner, lineage, TTL, cap và reward policy; không tạo clone từ clone; summon damage ghi cho owner, không cấp EXP/loot khi summon chết. Tối đa ban đầu đề xuất 4 đơn vị hoạt động/player và 16/server, cần profiler; swarm hiệu ứng có thể dùng visual group thay vì entity độc lập.
- Economist chỉ tăng tài nguyên trong run, không nhân persistent currency/gacha, có team cap +25%; không được làm tăng tỷ lệ nhận rarity khi không có budget. Weather Forecast dùng giá trị xác định, không reroll miễn phí bằng reconnect.
- CC/taunt không ép boss bỏ qua phase; pull/knockback có trọng số theo archetype; thêm break trong giới hạn khi boss không bị dịch chuyển. Không disable toàn bộ chức năng một role.
- Các form cao thay skill hoặc cường hóa, không giữ tất cả kit. Bảng 3.4.6 là hướng cho Naruto/Goku/Sakura, không tự khóa form threshold của các family khác. Mỗi family cần 1 design ticket xác định branch graph, recipe, stat source, VFX và budget trước khi implement các form còn lại.

# 16. CHI TIẾT RUN ECONOMY, SHOP, EVOLUTION VÀ BOSS TUNING

## 16.1. Mẫu tiến trình một trận 20 wave

Wave timer nên có bảng config thay vì tăng theo một công thức ngầm. Baseline đề xuất: W1–4 mỗi wave 30–35s; W6–9 40–45s; W11–14 45–50s; W16–19 50–60s; W5/10/15/20 boss có thời hạn tối đa 120s, mục tiêu hoàn thành trung bình 45–75s sau tuning. Shop tối đa 20s sau mỗi wave trừ wave cuối, tất cả ready thì bắt đầu sớm. Thời lượng 20–25 phút là target thực nghiệm, có thể lệch vì các cửa hàng và boss. Không chỉnh hệ số damage âm thầm để bắt người chơi chơi lâu hơn.

| Giai đoạn | Wave | Mục tiêu run | Nội dung |
|---|---|---|---|
| Setup | 1–4 | Đạt Run Lv5 vào khoảng W4–6 | Grunt/runner, 1–2 item/skill upgrade, nhánh Gear 2/3 bắt đầu có thể đạt |
| First test | 5 | Mini boss | Kiểm tra né đòn và targeting; không khóa theo rarity |
| Specialize | 6–10 | Phát triển stat theo nhánh | Quái ranged/shielded, shop counter-item, boss W10 |
| Branch | 11–14 | Đạt Run Lv12 khoảng W10–13 | Có cơ hội đạt Gear 4, quái heal/elite, xử lý mục tiêu phụ |
| Awakening | 15–19 | Lv20 vào khoảng W15–18 | Catalyst có đường nhận bảo đảm, trial theo nhánh, còn thời gian dùng form cuối |
| Finale | 20 | Đánh final boss | Reward và mastery theo đóng góp/kết quả đội |

XP curve khởi tạo: `xpToNext(L) = round(20 + 8*(L-1) + 0.7*(L-1)^2)` (đề xuất, cần chỉnh drop để đạt mốc trên); tách `xpToNext` với cumulative total. Không cộng XP trực tiếp theo số frame, không nhân XP từ quái hồi sinh. Kill XP/Crystal do server grant khi defeat hợp lệ, mỗi enemy lineage một lần. Co-op ưu tiên phân phối XP chung hoặc per-player grant độc lập theo participation thay vì giành loot; khuyến nghị XP chung trong phạm vi trận, Crystal mỗi người theo reward team (tuning scaling cần kiểm thử). Cơ chế pickup: client hiển thị gem/pickup cosmetic, server quyết định quyền nhận; magnet có bán kính, không tạo physical part cho từng pickup nếu số lượng lớn; dọn pool khi hết wave.

## 16.2. Level-up, shop và lựa chọn nâng cấp

Level-up queue một lần cấp level tạo đúng một `offerSet` gồm 3 option khác nhau nếu đủ pool; một lựa chọn thành công đóng set, giữ các set còn chờ. Trong co-op không pause toàn trận; gợi ý xử lý tại Wave Shop (không bỏ mất XP), ở Solo có thể dùng menu chọn giữa combat nếu pause được xác định rõ và test. Default MVP xử lý ở shop cho cả hai để đồng nhất. Ready cần xử lý lựa chọn bắt buộc; khi timeout có thể dùng fallback an toàn đã công bố (ví dụ chọn option đầu hoặc giữ pending sang shop sau), không random lại. Chính sách timeout cụ thể cần owner duyệt trước triển khai.

Pool upgrade khởi tạo: Damage +10%, Attack Speed +10–15%, Movement +8–10%, Area +10%, Crit Chance +5 điểm %, HP +15%, Armor +10, CDR +5 điểm %, Healing Power +10%, Summon Damage +10%, Break Power +10%, Regen +1 HP/s; đề xuất option theo rarity có trọng số, không cung cấp tất cả stat mạnh cùng lúc. Hiển thị stat trước/sau cap. Roll bằng seed server và `offerId`; client không gửi giá trị bonus.

Wave Shop: mỗi người có 4 offer riêng; item không gây tranh giành cùng slot giữa người chơi. Reroll đề xuất 15 Crystal lần đầu, +5 mỗi lần cùng shop; reset reroll count wave kế. Lock giữ offer sang wave sau, không giữ giá sai version; tối đa 1–2 khóa để tránh khóa hết shop. Mua item trừ Crystal và apply config trong một mutation không yield. Nếu hỗ trợ sell, giá thu lại đề xuất 40–50% giá mua, không cho bán Catalyst đã dùng hoặc item one-time triggered; tính lại `RunBuildStats`; form không bị hạ cấp. Mọi giá trị này cần economic simulation, chưa phải giá production.

### Item catalog bổ sung để có 50 item MVP

Giữ nguyên 17 item ở 4.3. Các item bổ sung dưới đây là đề xuất prototype; không bắt buộc hoàn tất cùng lúc. Mỗi item dùng stable ID, rarity, stack cap, category, base cost, modifier/effect ID; không thêm nhóm multiplier mới. Giá mẫu: Common 45–90 Crystal, Rare 90–150, Epic 150–230, Legendary 230–350, Mythic định giá riêng/quest; cần đo earn rate. Stack cap mặc định stat item 3, proc item 1–2, revive/catalyst 1. Không bán catalyst với giá làm người chơi buộc bỏ toàn bộ build; ưu tiên objective bảo đảm.

| # | Item | Rarity | Hiệu ứng đề xuất |
|---:|---|---|---|
| 18 | Quick Gloves | Common | +12% attack speed |
| 19 | Long Lens | Common | +15% attack range |
| 20 | Broad Charm | Common | +10% area |
| 21 | Focus Lens | Common | +5 điểm % crit |
| 22 | Water Flask | Common | +1 HP/s regeneration |
| 23 | Magnet Ring | Common | +25% pickup radius |
| 24 | Iron Buckle | Common | +8 armor |
| 25 | Energy Snack | Common | +5 điểm % CDR |
| 26 | Vital Seed | Common | +10% max HP |
| 27 | Swift Ribbon | Common | +8% movement |
| 28 | Battle Manual | Rare | +12% skill damage cùng bonus bucket |
| 29 | Sharpened Edge | Rare | +15% crit damage |
| 30 | Cleanse Talisman | Rare | Active/auto cleanse nhỏ mỗi 18s |
| 31 | Sun Oil | Rare | Anti-heal nhẹ khi hit, duration có cap |
| 32 | Shatter Spike | Rare | +15% break power |
| 33 | Spirit Badge | Rare | +15% summon damage |
| 34 | Medic Brooch | Rare | +15% healing power |
| 35 | Ward Charm | Rare | +15% shield amount, cap chung |
| 36 | Wind Charm | Rare | +10% movement, +5% dodge |
| 37 | Crystal Magnet | Rare | Pickup radius tăng, không tăng currency spawn |
| 38 | Tactical Lens | Rare | Mở/hỗ trợ ưu tiên target phụ, không yêu cầu sở hữu một hero |
| 39 | Glass Blade | Epic | +25% damage, -15% max HP |
| 40 | Heavy Plate | Epic | +25 armor, -10% movement |
| 41 | Clockwork Core | Epic | +15 điểm % CDR, -10% basic attack damage |
| 42 | Frost Orb | Epic | Slow proc có ICD |
| 43 | Ember Orb | Epic | Burn proc có ICD |
| 44 | Chain Charm | Epic | Projectile chain giới hạn, proc không đệ quy |
| 45 | Totem Lens | Epic | +20% damage lên mục tiêu phụ có tag Objective, cùng bucket |
| 46 | Rescue Bell | Epic | Giảm thời gian revive tương tác (không tăng số lần) |
| 47 | Echo Lantern | Legendary | Một summon/echo bổ sung có cap, không sao chép ULT |
| 48 | Guardian Crest | Legendary | Khi shield vỡ, giảm contact ngắn, ICD |
| 49 | Purification Seal | Legendary | Cleanse đồng đội gần theo cooldown, self fallback |
| 50 | Synergy Keystone | Mythic | Tăng một synergy đã chọn trong cap, không thêm multiplier global |

## 16.3. Evolution flow: xác thực, tính reachable, fairness

`unlockedForms` là quyền tài khoản; `eligibleEdges` là tập cạnh đạt điều kiện hiện tại; `reachableForms` là tập node còn đi tới được từ form đang chơi và đã unlock prerequisite. UI phân biệt: LOCKED (chưa mở ngoài trận), REACHABLE (có thể đi tới), INELIGIBLE (cạnh hiện tại nhưng thiếu stat), ELIGIBLE (đủ điều kiện), ACTIVE, UNREACHABLE (khác nhánh). Không chỉ check rarity lớn hơn hoặc `nextFormIds` rỗng. Với Boundman có 2 incoming edge, meta unlock recipe không bắt buộc mua cả Gear 2 lẫn Gear 3; yêu cầu ít nhất một prerequisite hợp lệ, run edge vẫn phải từ form hiện tại.

Ví dụ end-to-end: người chơi đã unlock Base, Gear 2, Gear 3, Snakeman, Boundman; chọn tracker Snakeman. W5 đạt AS 30%/MS 20% và Lv5 → Gear 2; W12 đạt AS 60%/Crit 25 điểm %/MS 30% → Snakeman. Không thể chuyển Tankman vì sai cạnh dù sau đó mua HP/Armor; nếu Gear 5 Velocity chưa unlock, hiển thị locked, không tiêu Catalyst. Nếu đã unlock Gear 5 Velocity và hoàn thành trial, Lv20 + Catalyst → Gear 5 Velocity; nếu vừa đủ điều kiện cả Snakeman và Boundman, người chơi quyết định một nhánh. Giữ item và tỉ lệ HP; không cộng passive/skill form cũ, không refresh cooldown. Sau trận quay về Base, quyền unlock giữ nguyên.

Trial khởi tạo để playtest: tại W15 hoàn thành Boss hoặc nhiệm vụ nhỏ nhận một Catalyst bảo đảm, trial mở khi đang Gear 4. Velocity: né 3–5 telegraph attack có threat hợp lệ (không farm quái đứng yên); Destruction: hạ nhóm elite/adds theo mục tiêu trong thời hạn rộng; Guardian: hấp thụ/giảm lượng damage hợp lệ qua shield hoặc bảo vệ objective, Solo có dummy objective/threat tự vệ. Không yêu cầu nhận sát thương cố tình đến mức bất tử hoặc heal đồng đội nếu chơi Solo. Trial có fallback rõ ràng khi hết cơ hội, không dựa vào Gacha hay item RNG hiếm. Đạt ngưỡng phải thông báo trước wave cuối; nếu playtest phần lớn run không đạt Gear 5 dù build đúng, điều chỉnh XP/offer/trial chứ không cấp form miễn phí.

## 16.4. Wave Director và Boss spec chi tiết MVP

Cấu hình `WaveProfile` có `duration`, `spawnBudget`, `allowedArchetypes`, `spawnWeights`, `eliteCap`, `spawnInterval`, `activeCap`, `bossId`, `hazardSchedule`, `victoryRule`. Budget tiêu theo spawn cost (mục 5.10); boss tính ngân sách riêng, adds giới hạn; không spawn nếu vùng quá gần người chơi hoặc vượt active cap. Seed do server tạo lúc start và log `matchId + balanceVersion`. Các con số boss HP tuyệt đối chưa chốt; calibrate theo DPS nhóm chuẩn, target fight length và mechanic uptime thay vì bơm HP theo rarity người chơi.

| Wave range | Pirate composition | Hidden composition | Hành vi học được |
|---|---|---|---|
| 1–2 | Grunt, ít runner variant | Rogue Ninja, ít Speed Ninja | Contact/i-frame và kiting |
| 3–4 | Rifleman, Bomber xuất hiện | Kunai Thrower, clone | Né projectile, tránh nổ |
| 5 | Marine Captain | Rogue Commander | Telegraph, dash timing |
| 6–9 | Armored Marine, Commander giới hạn | Medical Ninja, Chakra Guardian | Target priority, break, counter-item |
| 10 | Iron Pirate | Sand Guardian | Khiên và vùng hạn chế |
| 11–14 | Mix ranged/tank/runner, elite modifier | Stealth/clone/heal mix | AoE và support có giá trị |
| 15 | Flame Admiral | Shadow Master | Cơ chế môi trường và adds |
| 16–19 | Mix đầy đủ, 1–2 elite modifier theo độ khó | Mix đầy đủ, cap clone/guardian | Hoàn thiện build |
| 20 | Dragon Emperor | Nine-Tailed Beast | Phase, Break, objective, clear |

### 8 Boss MVP — attack kit baseline

Các thông số telegraph là khởi tạo (giây); damage là hệ số `bossAttackBase` được tune bằng benchmark, không cộng vào enemy contact damage. Không yêu cầu người chơi sở hữu unit nhất định; map cung cấp target priority, break/anti-heal item hoặc phương án di chuyển. Không để 2 telegraph kết hợp khiến toàn arena không còn đường an toàn.

| Boss | Attack / thời gian cảnh báo đề xuất | Cơ chế và counterplay |
|---|---|---|
| Marine Captain W5 | Sword Arc .8s; Charge Line 1.0s; Reinforce 1.2s | Né hình quạt/line, dọn adds; phase đơn giản |
| Iron Pirate W10 | Front Shield; Ground Slam 1.0s; Anchor Throw .9s | Tấn công từ cạnh/sau hoặc break; shield không miễn nhiễm tuyệt đối |
| Flame Admiral W15 | Flame Cone 1.0s; Cannon Rain 1.3s; Fire Trail .8s | Di chuyển theo vùng an toàn, ranged/cleanse hỗ trợ nhưng không bắt buộc |
| Dragon Emperor W20 | Thunder Smash .9s; Dragon Breath 1.2s; Sky Barrage 1.3s; Dragon Roar .9s | Phase 100–70/70–35/35–0, adds, break window, cuối tăng nhịp |
| Rogue Commander W5 | Kunai Fan .7s; Dash Strike .9s; Retreat Clone 1.0s | Né line, chọn mục tiêu chính; clone có marker phân biệt |
| Sand Guardian W10 | Sand Shield; Quicksand 1.0s; Sand Wave 1.1s | Thoát vùng slow, phá shield hoặc flank |
| Shadow Master W15 | Shadow Bind .9s; Clone Ring 1.2s; Stitching Line .8s | Di chuyển tránh trói; ưu tiên nguồn clone, cleanse tùy chọn |
| Nine-Tailed Beast W20 | Tail Sweep 1.0s; Chakra Clones 1.2s; Charged Burst 2.5s+ | Phá Core ngắt charge hoặc tới safe zone; boss không được khóa vĩnh viễn |

Boss state: `Idle → Telegraph → Active → Recovery → next attack`, `Broken`, `PhaseTransition`, `Dead`. Một attack instance có unique ID, server time, shape, target set/hit count, cancellation policy. Break về 0 cho cửa sổ 3–5s và +20% damage received trong cap; có break immunity sau đó (duration cần tune), không cho chain break liên tục. Phase gate chỉ dùng cho boss quan trọng, transition ngắn, overflow lưu có cap (đề xuất tối đa 10% boss maxHP; cần benchmark), không tự hồi full HP. Boss skill thường không cancel hết tất cả attack khi bị slow; hard CC resistance áp dụng. Khi boss chết, cancel telegraph/attack chưa phát, giữ hazard đã tạo theo policy rõ; reward idempotent. Break, shield, counterplay phải hiển thị trước khi boss gây damage.

### Hazard design MVP

Pirate: `CannonBarrage` chọn vùng có đường thoát, telegraph đỏ 1.3s, impact một lần theo Attack ID; `ExplosiveBarrel` spawn hữu hạn, model/telegraph rõ, kích hoạt bởi timer hoặc damage nếu được thiết kế, không chain vô hạn. Hidden: `ChakraSeal` vùng slow/charge có icon và thời hạn; `CloneAmbush` có marker trước spawn, không xuất hiện thẳng trong hurtbox. Các world khác giữ cơ chế ở mục 5; mở rộng sau MVP, mỗi world một document gồm layout, enemy pool, objective/hazard, 4 boss, reward table, counter items, visual kit và test seed.

# 17. KỸ THUẬT GAMEPLAY, NETWORK VÀ DATA — CONTRACT CHI TIẾT

## 17.1. Module ownership và data direction

| Module | Trách nhiệm | Không được làm |
|---|---|---|
| MatchService | Lifecycle, state, wave timers, pinned config, participant snapshot | Không tính từng skill damage |
| CombatService | Nhận damage/heal/shield intent từ server systems, resolve, emits | Không đọc UI; không ghi DataStore mỗi hit |
| EntityRegistry | Stable entity ID, owner, team, life state, spatial membership | Không quyết định reward |
| SkillScheduler | Auto target/cast/cooldown/hit schedule, manual validate | Không tin client cooldown/damage |
| WaveDirector / SpawnScheduler | Budget, pool, time, active cap | Không tăng độ khó dựa trên family bí mật |
| EvolutionService | Meta unlock transaction | Không tự transform run |
| TransformationService | Run edge eligibility, replace kit/model event | Không ghi form run vào permanent ownership |
| Item/ShopService | Run offers, purchase/reroll/lock, modifiers | Không trừ Gold/Gems persistent |
| RewardService | Match summary → grant receipt một lần | Không chấp nhận reward client |
| PlayerDataService | Profile/session, save/migration, idempotency | Không điều khiển combat animation |
| UI State / VFX | Render snapshot, local presentation | Không là nguồn sự thật của HP, currency, ownership |

Đề xuất phân layer: pure/shared math và type schema → server domain/service → networking adapter → client view. UI có thể render prediction đối với movement/cooldown animation nhưng state combat cuối cùng theo server. Không cần ECS framework phức tạp từ đầu; dùng registry có ID và hệ thống tick tập trung, đo rồi tối ưu. Không dùng nhiều Heartbeat listener per enemy. Exact package versions cần verify với repository và registry trước khi cài, không khóa model/quota hoặc dependency theo suy đoán.

## 17.2. Contract bổ sung (pseudocode TypeScript, không phải source đã chạy)

```ts
type EntityId = string;
type MatchId = string;
type DamageGroup = 'CONTACT' | 'PROJECTILE' | 'MELEE' | 'BOSS' | 'DOT' | 'ENVIRONMENT';
type StatBucket = 'BASE' | 'META' | 'RUN_BUILD' | 'FORM' | 'TEMPORARY' | 'TEAM';
type RunStateName = 'LOADING' | 'PREPARATION' | 'COMBAT' | 'SHOP' | 'RESULT' | 'CLOSED';
interface Modifier {
  id: string;
  sourceId: string;
  statId: string;
  bucket: StatBucket;
  operation: 'FLAT' | 'ADDITIVE' | 'BOUNDED_FACTOR';
  value: number;
  effectGroup?: string;
  expiresAt?: number;
}
interface SkillConfig {
  id: string;
  archetype: string;
  activation: 'AUTO' | 'MANUAL_ULTIMATE';
  cooldown: number;
  castTime: number;
  targetPolicyId: string;
  maxTargets: number;
  maxHitsPerTarget: number;
  damageRatio: number;
  range: number;
  hitboxId: string;
  cooldownGroup: 'ATTACK_SPEED' | 'CDR' | 'FIXED';
  effectIds: string[];
  procCoefficient: number;
  vfxId: string;
  animationId: string;
  soundId: string;
  upgradeIds: string[];
}
interface SkillRuntimeState {
  slot: number;
  skillId: string;
  runSkillLevel: number;
  readyAt: number;
  cooldownDuration: number;
  castId?: string;
}
interface DamageRequest {
  sourceId: EntityId;
  targetId: EntityId;
  attackId: string;
  group: DamageGroup;
  rawAmount: number;
  tags: string[];
  procDepth: number;
}
interface RunPlayerState {
  userId: number;
  familyId: string;
  currentFormId: string;
  unlockedFormIdsSnapshot: string[];
  trackedFormId?: string;
  path: string[];
  revision: number;
  runLevel: number;
  runXp: number;
  crystal: number;
  itemStacks: Record<string, number>;
  buildStats: Record<string, number>;
  skills: SkillRuntimeState[];
  hp: number;
  maxHp: number;
  shield: number;
  downedUntil?: number;
  revivesUsed: number;
}
interface MatchSnapshot {
  matchId: MatchId;
  worldId: string;
  difficultyId: string;
  balanceVersion: string;
  seed: number;
  partySizeAtStart: number;
  phase: RunStateName;
  wave: number;
  waveDeadline: number;
  revision: number;
}
interface IntentEnvelope<T> {
  requestId: string;
  revision?: number;
  payload: T;
}
```

Một schema không thay thế implementation. Runtime validate type/range/finiteness (NaN/infinity), length của string/array/table, ID phải có trong registry, user ID lấy từ sender. Không dùng toàn bộ object client để cập nhật server profile. Dynamic config validation lúc build/startup: unique ID, referenced keys tồn tại, slot count, cooldown >0, finite ratio, target cap >0 với skill damage, graph acyclic, valid recipe, nonempty Gacha rarity pool, no illegal cross-team heal/target.

## 17.3. Remote protocol và replication

| Intent | Client gửi | Server trả / kiểm tra |
|---|---|---|
| DashRequest | requestId, hướng normalized | Alive, phase, cooldown, plausible movement, collision; state/ack |
| UltimateRequest | requestId, slot, optional target ID | Manual slot hiện có, cooldown, valid target/range, cast state |
| SetTargetPriority | policy ID, optional target | Allowed policy/range/world objective; không tin vị trí target client |
| SelectUpgrade | offerSetId, optionId, revision | Pending đúng owner, một lựa chọn, consume once |
| Buy/Reroll/LockItem | offerId/slot, requestId, revision | Shop phase/deadline, cost, ownership, balance; commit run once |
| Transform | edgeId, requestId, revision | Current form, unlock snapshot, stats, level, trial, catalyst |
| UnlockForm | form/recipe ID, requestId | Persistent transaction, prerequisites, level, materials |
| Summon/Exchange | banner/catalog ID, count, requestId | Policy/pool/currency/pity, commit rồi reveal; không gửi seed |
| PartyReady/MatchStart | partyId, selected mode/world, revision | Membership/leader/readiness, server ticket |
| RewardStatus | match receipt ID | Owner, existing receipt; chỉ query/retry server settlement |

Server gửi `MatchSnapshot` khi join/rejoin; `StateDelta` có revision; `CombatPresentationEvent` chứa origin/target/castId/seed/timing cho VFX; `SkillCooldownUpdate` khi cast, đổi form hoặc thay modifier; `WavePhaseChanged`, `OfferSet`, `ShopState`, `EvolutionResult`, `BossTelegraph`, `RewardReceipt`. Client bỏ qua event stale/duplicate, request snapshot khi gap; không cần truyền mọi vị trí enemy từng frame, batch/interpolate phù hợp. Tách presentation có thể drop khỏi authoritative snapshot/reliable state. Rate limiting theo loại intent, reject stale requests, log thống kê, không làm mọi player lag vì spam một remote.

## 17.4. Contact, targeting và scheduler invariants

Tick contact ~20Hz; build/query grid XZ theo cell size thử nghiệm (ví dụ 12–16 studs), query bán kính player+enemy max radius, kiểm tra squared distance từng candidate, chọn strongest damage theo raw contact; tie ID ổn định. Reserve cooldown trong đúng một lớp. `DamageService` không reject lại do lớp gọi vừa reserve. Dodge hoặc shield vẫn consume contact window để tránh thử dodge vô hạn cùng tick. Projectile có collision sweep/raycast/hit set; boss và AoE có AttackID + hit budget; DoT có tick schedule riêng; Dash i-frame không miễn tất cả loại damage trừ config. Khi owner chết, cleanup attack/summon theo policy; không grant kill hai lần.

Auto targeting mặc định nearest viable enemy, có priority cho boss/elite/objective được người chơi chọn hoặc map thông báo; không yêu cầu người chơi aim thủ công. Nếu projectile hết target khi đang bay, policy `continue`, `retarget limited` hoặc `expire` theo skill; không teleport projectile vô lý. Objective Core/Totem cần tag targetable và đường tiếp cận/attack range. Healer dùng lowest health ratio, Guardian shield ally phù hợp, buffs self fallback; Tank taunt cap/duration, boss threat score có decay và hysteresis để tránh đổi target từng frame.

## 17.5. Persistence, matchmaking và reward recovery

Một profile chứa permanent currencies, ownership, unlocks, materials, gacha counters, receipts/revision. Không dùng một DataStore key riêng cho từng tài nguyên nếu transaction cần atomic trên tất cả. Session ownership có lease/fencing token và kiểm tra quyền ghi; tránh hai server load rồi ghi đè. `UpdateAsync` callback retry-safe: không phát side effect, không roll RNG lại hoặc grant ngoài callback; prepared result ổn định theo request. DataStore quota phải được đo; autosave batch theo policy, critical currency transaction có commit/receipt trước success. Bounded history và idempotency retention đủ retry window, pending reward reconciliation trên login. Không ghi per hit. Backup/migration test trên dữ liệu mẫu, không đụng production khi chưa owner approve.

Matchmaking: Lobby tạo `matchTicket` trong server-side transient store có TTL, danh sách participants, world/difficulty, balance version; teleport chỉ mang ticket pointer, Battle xác thực. Reserve server theo party; start barrier chờ expected players trong giới hạn, timeout có phương án return hoặc bắt đầu với size snapshot hợp lệ do server quyết định trước combat. Player disconnect trong trận: grace window đề xuất 60–120s; không tăng/giảm boss HP tức thì; trạng thái combat/reward giữ theo match server; rejoin cần ticket hợp lệ. MVP không hứa resume nếu toàn bộ battle server crash; ưu tiên durable reward receipt khi đã finalize và thông báo trận thất bại/không hoàn tất nếu chưa có kết quả. Không ghi dữ liệu nhạy cảm vào TeleportData.

Reward flow: kết thúc trận → server finalize immutable summary → tạo reward grant per participant → commit vào profile/session owner hợp lệ hoặc durable pending mechanism → receipt → result UI → return. Không cấp thưởng từ cả Lobby và Battle cho cùng match. Nếu save lỗi, trạng thái `PENDING` và retry có giới hạn; không giả hiển thị thành công. Nếu profile session đang thuộc server khác, cần transfer/settlement protocol rõ ràng; tránh stale snapshot. Gacha, unlock, exchange và receipt đều có request ID, payload hash/version, same request trả same result; payload mismatch reject.

# 18. BALANCE ENGINE — ĐẶC TẢ ANTI-META VÀ TEST RELEASE GATE

## 18.1. Tách sức mạnh khỏi rarity và level

Mục 3.1 là trần budget của form hoàn chỉnh (100/110/125/140/150/150). Meta character level, mastery và trait phân bổ trong trần; không lấy budget làm hệ số nhân damage. Run upgrades là một trục tăng trưởng chung giữa các family, được benchmark theo cùng thời điểm/wave, seed và lượng tài nguyên. Nếu form nền Epic/Legendary có nhiều slot, normalize starting power trong Survival để tránh ngay W1 mạnh vượt starter chỉ vì Gacha; xác định `startFormBudget` riêng hoặc giới hạn coefficient khi bắt đầu, cần owner duyệt trước tuning. Không cộng thêm rarity multiplier sau khi đã tune từng skill. Character level caps khác nhau chỉ là progression length, Secret Lv100 không tự có nhiều DPS hơn Mythic Lv80 đã tối đa. Các thiết kế đầu run normalization chưa được xác nhận bằng simulator; ghi trong balance decision log.

### Damage, healing và hỗ trợ

- Damage bonus hợp lệ cùng bucket cộng dồn, crit/vulnerability/element factor giới hạn; không nhân Attack Speed và CDR vào cùng một cooldown trừ skill được budget riêng. Hard cap áp dụng sau tất cả nguồn. Đơn vị `%` lưu decimal, crit chance +25 điểm % là +0.25; Armor flat. Area Size cần định nghĩa radius hoặc diện tích duy nhất (đề xuất bonus radius nhưng target cap/tuning theo bình phương vùng tác dụng; không vô tình tăng diện tích gấp nhiều lần không kiểm soát).
- Healing metric `effective = min(amountResolved, targetMaxHp-targetHp)`; shield metric lượng thực tế hấp thụ; prevented damage đo có baseline hợp lệ; buff contribution = incremental damage do effect đã được resolve, tránh double credit. CC uptime union thời gian target thật sự bị ảnh hưởng. Economist credit số Crystal tăng hợp lệ; không nhân vào reward persistent.
- Buff cùng group chọn hiệu ứng mạnh nhất, tie-break ổn định; global caps theo 7.2–7.3. Với 4 Healer, heal có opportunity cost DPS; shield cap, revive cap và encounter objective có timer hợp lý. Với 4 Buffer, cùng effect không stack; với 4 Controller, DR 100/50/25/0 và boss CC uptime cap; 4 DPS vẫn được phép casual nhưng thiếu heal/cleanse/control, không bị nerf bí mật. Team Resonance P1 chỉ bonus nhỏ.
- Counterplay là ưu/nhược rõ ràng theo world, không hard-lock. Armor/magic barrier/regen/stealth đều có item hoặc mechanic đối phó cho mọi family. Boss phases cần hành động, không chỉ tăng HP. Các modifier đã công bố trước trận.

## 18.2. Benchmark scenarios và release rule

Mỗi content config mới chạy cùng bộ seed và baseline version, cùng party size, difficulty, meta investment, shop budget. Ghi median/P10/P90, clear rate, time to clear, evolution timing, damage taken, effective heal/shield, break, objective completion, CPU/network cost. Không kết luận quá mạnh dựa chỉ vào raw DPS; role specialty có thể vượt 105% ở bài test sở trường nếu bù điểm yếu hợp lý. Mục tiêu tổng hợp chuẩn hóa 95–105, review 85–95 hoặc 105–115, investigate ngoài khoảng 85–115. Cần xác định trọng số và benchmark group trước khi dùng làm CI blocker cứng; simulator không thay thế playtest.

| Benchmark | Bài test | Invariant / tiêu chí kiểm tra |
|---|---|---|
| B01 | Dummy 60s, armor 0/50/100, cùng level | DPS khớp math, crit distribution hợp lý |
| B02 | Horde 20/100, mixed range | AoE cap, overkill, targeting, không một cast vượt hit budget |
| B03 | Boss single, phase/break | Không skip mechanic bất hợp lý, TTK theo role |
| B04 | Tank survival 60s | Damage reduction cap, contact i-frame, không bất tử ngoài buff ngắn |
| B05 | Solo healer/support full run | Có damage/counter item đủ dùng; self fallback; không softlock |
| B06 | 4 DPS giống nhau | Không nhân stack ngoài giới hạn, encounter vẫn có counterplay |
| B07 | 4 heal/4 buffer/4 controller/4 summoner | Không infinite heal exploit, buff, CC lock, entity explosion |
| B08 | Min/max stat và item combos | NaN/overflow/negative cooldown không xảy ra; proc recursion cap |
| B09 | Branch tracker với nhiều seed | Tỉ lệ đạt Gear 2/3, Gear 4, Gear 5 tại wave mục tiêu; không RNG dead end |
| B10 | Old vs new content version | Không tăng global power cap, normalized performance không power creep |
| B11 | Enemy HP/party scaling | 1–4 players có clear window phù hợp; không HP sponge |
| B12 | Exploit/transaction | Không double reward, summon, unlock hoặc Catalyst consume |

Data-driven simulator có thể chạy pure math/offline test nếu không cần Roblox APIs; adapter thay clock/RNG/geometry. Mô phỏng heuristic movement không phải người chơi thật, report phải ghi limitation. Live telemetry tách balance version, role, world, investment, party, skill level, play experience; dùng dữ liệu đủ mẫu, không thu thông tin cá nhân không cần thiết. Patch balance có changelog và rollback; trận đang chơi pin version, không hot swap giữa wave.

# 19. ASSET/VFX PRODUCTION VÀ KIỂM TRA CHẤT LƯỢNG

## 19.1. Pipeline bàn giao asset

Tạo Art Bible trước khi tạo hàng loạt: camera combat, body proportions, silhouette, 3–4 màu chủ đạo/family, shader-like material, icon format, texture packing, animation timing, VFX grammar và quality tiers. AI image tạo concept/turnaround/texture; artist vẫn phải chỉnh mesh, topology, UV, normals, rig, import, animation, QA. Image-to-3D chỉ mesh nháp; không coi là model production. Không bịa Roblox asset ID hay upload success. Không nhập model/plugin từ nguồn không rõ; kiểm tra license và script lạ trong asset trước khi dùng.

Ngân sách art tham chiếu cũ: nhân vật stylized chibi ~4 đầu, 3.000–8.000 triangles/character tùy độ phức tạp, texture 512–1024, rig R15-compatible hoặc custom thống nhất, enemy LOD đơn giản hơn. Đây là ngân sách đề xuất, profiler mobile mới quyết định cap. Với player avatar/model, tránh dùng quá nhiều MeshPart/SurfaceAppearance riêng; dùng atlas, shared materials, accessory mesh modular. Tạo bản low-poly/LOD nếu cần; VFX mesh không có collider, anchor/non-physical hoặc presentation-only phù hợp.

| Stage | Deliverable | Nghiệm thu |
|---|---|---|
| A01 Concept | Sheet 4 góc, palette, silhouette, form tree | Owner/artist duyệt style; không dùng concept không có quyền làm asset public |
| A02 Mesh | Blender source, exported mesh, UV/texture | Scale/origin thống nhất, topology, triangle budget, normals đúng |
| A03 Rig | Skeleton, weights, attachments | Idle/run/dash không clipping nghiêm trọng; retarget được |
| A04 Animation | Idle, Run, Dash, Hurt, Downed/Death, Attack/Cast, Transform | Key timing khớp skill config, marker chỉ presentation |
| A05 Integration | Roblox model, manifest, icon, preview | Asset ID thật đã verify, hitbox độc lập, server/client ownership đúng |
| A06 VFX/SFX | Recipe, texture, animation/impact audio | Low quality fallback, telemetry/cleanup, readable telegraph |
| A07 QA | Video/screenshot test, profiler evidence | 1–4 players, enemy cap, mobile, rejoin/swap form, không leak |

Manifest tối thiểu: `assetKey`, `type`, `sourcePath`, `robloxAssetId` (nullable đến lúc verify), `license/provenance`, `author`, `version`, `rigId`, `textureKeys`, `animationKeys`, `reviewStatus`, `preview`, `notes`. Asset original/copyright có trạng thái LEGAL_REVIEW hoặc approved; không đưa asset chưa quyền vào public release. Source art lưu riêng hoặc Git LFS/asset storage đã duyệt, không ghi binary lớn tùy tiện trong PR. `references/` là ảnh mockup, không phải runtime asset.

## 19.2. VFX Engine production contract

Mỗi VFX recipe có `effectId`, `layers[]`, `duration`, `attachmentKey`, `space`, `assetKeys`, `color`, `sizeCurve`, `transparencyCurve`, `emission`, `sound`, `qualityMin`, `priority`, `maxConcurrent`, `poolKey`. Client `VFXController` nhận event server và resolve recipe → lấy pool instance → set config → play → cleanup. Không tạo Part/Emitter vĩnh viễn mỗi cast, không kết nối per-effect Heartbeat không cleanup. Beam/Trail/ParticleEmitter/Highlight/mesh dùng chung; texture trắng/grayscale alpha giúp tint. VFX layer 1 telegraph/shape bắt buộc, layer 2 core visual, layer 3 embellishment optional. Animation, VFX và sound theo same castId/timestamps, không làm hit trễ vì lag client.

| VFX family | Dùng cho | Low tier |
|---|---|---|
| Slash/Trail | Zoro, melee, Luffy fist | Core trail + impact nhẹ |
| Shockwave/GroundCrack | Gear 3, Boss slam | Ground ring, không debris nhiều |
| Beam/Projectile | Goku, Gojo, ranger | Beam chính, ít particle |
| Lightning | Nami, Sasuke | Đường chain rõ, ít spark |
| Aura/Transform | Gear forms, buff | Outline/aura đơn, không full flash |
| Heal/Shield | Sakura, Gaara, Guardian | Vòng xanh/cyan hoặc shield outline luôn thấy |
| Domain | Sukuna, boss zones | Boundary/telegraph không tắt |
| Summon/Teleport | Naruto, Jinwoo | Vòng spawn + silhouette |

Horde readability: ưu tiên VFX người chơi, boss, cảnh báo damage; giảm opacity/particle của đồng đội; limit screen shake, damage number aggregate. Boss hazard tuyệt đối không biến mất ở Low/Medium. Tối ưu bằng culling/LOD theo khoảng cách camera, pooling, caps, batch, texture atlas; đo GPU/CPU trên thiết bị thật. Không dùng postprocessing làm mất khả năng đọc telegraph. Audio cue có thể hỗ trợ nhưng không thay thế cue hình ảnh. Test tất cả ULT đồng thời, combo elemental, boss phase, pooled effect reuse reset đầy đủ.

# 20. ROADMAP THỰC THI — TICKET BACKLOG VÀ PHÂN CÔNG

Giữ 15 Phase ở mục 9.3. Timeline tuần tự 27 tuần là baseline; 2 người + AI có thể thử sprint song song 8–12 tuần nếu có kỹ năng, thời gian và asset pipeline; dự phòng 16–20 tuần hoặc hơn. Không giảm quality gate để đạt lịch. Không có căn cứ kiểm tra source thực tế nên tất cả ticket dưới đây TODO. P0 là cốt lõi; P1 làm sau khi P0 của phase ổn; P2 sau MVP. Mỗi ticket có PR nhỏ, test và report. Không cần implement cả phase một lần.

| Phase | Ticket backlog P0/P1 | Acceptance gate |
|---|---|---|
| 0 Pre-production | P0-01 GDD/agent; 02 scope; 03 architecture; 04 data model; 05 balance rules; 06 Art Bible; 07 UI tokens; 08 convention; 09 Git; 10 backlog; 11 IP plan | Owner duyệt scope và quyết định mở |
| 1 Foundation | P1-01 setup; 02 client bootstrap; 03 server bootstrap; 04 shared configs; 05 network manager; 06 entity registry; 07 event system; 08 logger; 09 cleanup; 10 UI root; 11 debug tools; 12 tests/CI | Build/sync và multi-client smoke |
| 2 Combat | P2-01 camera; 02 movement; 03 mobile joystick; 04 dash; 05 entity; 06 stat; 07 damage; 08 health; 09 hitbox/hurtbox; 10 contact; 11 i-frame; 12 targeting; 13 auto attack; 14 crit; 15 armor/dodge; 16 heal; 17 shield; 18 status; 19 spatial grid; 20 pooling | Combat authoritative; 100 quái benchmark; HUD cơ bản |
| 3 Character & Skill | P3-01 registry; 02 config; 03 family; 04 forms/rarity; 05 roles; 06 skills; 07 executor; 08 cooldown; 09 passive; 10 projectile; 11 beam; 12 AoE; 13 summon; 14 buff/debuff; 15 skill upgrade; 16 Ultimate; 17 transform; 18 budget validator; 19 dummy | 4 prototype family, 3–5 slot đúng; skill thêm qua config |
| 4 Enemy/Wave/Boss | P4-01 factory; 02 movement; 03 target; 04 threat; 05 separation; 06 grunt; 07 runner; 08 ranger; 09 tank; 10 bomber; 11 healer; 12 elite; 13 wave FSM; 14 budget; 15 scheduler; 16 scaling; 17 active cap; 18 timer; 19 drops; 20 hazard; 21 boss controller; 22 pattern; 23 telegraph; 24 break; 25 phase; 26 CC resist; 27 BossHUD; 28 reward draft | Pirate arena và 2 boss slice hoạt động |
| 5 Roguelite | P5-01 XP; 02 run level; 03 level-up; 04 offer pool; 05 Crystal; 06 shop; 07 reroll; 08 purchase; 09 stacking; 10 item cap; 11 modifiers; 12 synergy; 13 element (P1); 14 DR; 15 stat caps; 16 in-run evolution; 17 inventory; 18 result | 3 build hướng khác, 30 item mục tiêu, reset/no infinite proc |
| 6 Vertical Slice | P6-01 4 family; 02 Pirate 10 wave; 03 2 boss; 04 6 enemy; 05 12–16 skills; 06 prototype HUD; 07 playtest; 08 fix loop | Trận 8–12 phút có thể chơi từ đầu tới cuối; mobile smoke |
| 7 Data & Meta | P7-01 profile; 02 DataStore; 03 session lock; 04 autosave; 05 migration; 06 currency; 07 ownership; 08 character level; 09 EXP; 10 mastery; 11 inventory; 12 material; 13 reward; 14 world unlock; 15 quests; 16 achievements; 17 transaction; 18 idempotency | Retry/rejoin/crash không nhân đôi tài sản; save failure rõ |
| 8 Evolution/Gacha | P8-01 tree; 02 recipe; 03 validate; 04 unlock; 05 branch selection; 06 shard; 07 standard banner; 08 server RNG; 09 x1; 10 x10; 11 pity; 12 duplicate; 13 exchange; 14 history; 15 odds UI; 16 summon animation | Form locked không evolve; valid pool; free-only; atomic result |
| 9 Lobby | P9-01 map; 02 NPC; 03 World Gate; 04 lab; 05 temple; 06 training; 07 quests; 08 merchant; 09 profile UI; 10 collection; 11 inventory; 12 world select; 13 quick navigation; 14 settings | Hub theo 13, luồng lobby→battle→return hoạt động |
| 10 Multiplayer | P10-01 create party; 02 invite; 03 ready; 04 matchmaking; 05 reserve; 06 teleport recovery; 07 combat; 08 scaling; 09 aggro; 10 shared buffs; 11 heal; 12 downed; 13 revive; 14 resonance (P1); 15 duplicate rule; 16 stacking; 17 network; 18 disconnect; 19 rewards; 20 return | 1–4 clients, stress duplicate squads, reconnect/receipt |
| 11 Content & UI | P11-01 Hidden Village; 02 8 family; 03 form scope; 04 14 enemy variants; 05 8 boss target; 06 50 items target; 07 character art; 08 VFX; 09 all menus; 10 tutorial; 11 mobile/gamepad | MVP scope được duyệt, UI và art QA, full 20 wave |
| 12 Balance/Security/Perf | P12-01 benchmark; 02 DPS sim; 03 horde sim; 04 boss sim; 05 healing sim; 06 support metrics; 07 build stress; 08 budget; 09 dashboard tối thiểu; 10 versioning; 11 pooling; 12 grid; 13 AI batching; 14 network batching; 15 VFX LOD; 16 damage numbers; 17 UI perf; 18 memory; 19 physics; 20 mobile; 21 rate limit; 22 damage validation; 23 movement; 24 currency; 25 gacha exploit; 26 duplicate; 27 concurrent; 28 recovery | Evidence test/profiler; không blocker mất dữ liệu/exploit |
| 13 Alpha/Beta | P13-01 invite testers; 02 tutorial test; 03 telemetry; 04 QA triage; 05 balance patch; 06 regression; 07 rollback rehearsal; 08 store page/legal review | Release candidate, KPI đo thật, owner duyệt |
| 14 Release/Live | P14-01 release approval; 02 backup/version; 03 publish; 04 monitor; 05 hotfix plan; 06 content calendar; 07 regression per update | Không tự publish; IP/policy/rollback checked |

## 20.1. Sprint đầu tiên — làm được game trước khi dựng đẹp toàn bộ

| Sprint/task | Technical Lead | Artist/Collaborator | Kết quả kiểm chứng |
|---|---|---|---|
| S1: repository/foundation | Kiểm tra project, build, Rojo, network/registry, shared schema | Art Bible, base dummy rig, ảnh tham chiếu hub/UI | Studio chạy, client/server smoke, repo conventions |
| S2: combat minimal | Movement, camera, contact, HP, auto Pistol, 1 enemy, timer | Base character placeholder, grunt, impact VFX | 1 người chơi sống/chết đúng i-frame |
| S3: progression minimal | Wave 1–5, XP, 3 upgrade, shop 4 offers, branch Gear 2/3 | Pirate greybox, Jet/Giant mock skill animation | Trận nhỏ, hai hướng evolve khác nhau |
| S4: vertical slice | Boss, 10 wave, result, 4 role prototypes, tests | Enemy variations, 2 boss visual, HUD polish, low VFX | Playtest hoàn chỉnh trước meta/gacha |

Nếu chỉ có 1 người, ưu tiên S1–S3 với greybox; không cố chạy 5 AI agents đồng thời khi shared contract chưa ổn. Bắt đầu bằng issue nhỏ có acceptance; agent không tự triển khai 15 phase. Dùng branch/worktree per ticket, kiểm tra dependency và diff trước khi merge. Lead duyệt shared types, artist duyệt asset/VFX; hai người cùng playtest. Về model/effort: Business/lead dùng model coding mạnh có sẵn và High/Extra High cho architecture/concurrency; gameplay/UI Medium/High; artist image tool cho concept, reasoning High cho pipeline; VFX High cho engine/Medium cho recipe. Không giả định tên model, quota hoặc quyền tài khoản nếu chưa kiểm tra. Không xoay vòng tài khoản để né hạn mức. 5 luồng AI không tương đương 5 người làm toàn thời gian.

## 20.2. Checklist Release Candidate

- [ ] Tất cả phase P0 và MVP scope được owner xác nhận hoặc có scope-change record.
- [ ] Character, skill, evolution, item, world/boss config validate; feature-gate content thiếu.
- [ ] Full run Solo và 2/3/4 player; healer/support solo; duplicate squads; đúng wave/shop/result.
- [ ] HUD skill icon/cooldown góc phải dưới đúng từng rarity/form; PC/mobile/gamepad safe areas; không che telegraph.
- [ ] Hub functional zones, quick menu, tutorial, training sandbox và teleport recovery.
- [ ] DataStore persistence/session fencing, transaction retry, gacha pity/exchange/duplicate, reward idempotency, reconnect.
- [ ] Balance regression, no hidden countering, skill proc/caps, evolution RNG fairness; số liệu có evidence.
- [ ] 50/100/200/300 enemy stress theo khả năng thực tế, VFX quality, long run memory; giảm cap khi cần.
- [ ] Asset license/provenance, policy review, free-only gacha, accessibility, privacy, error states.
- [ ] Release notes, version pinned, rollback plan, backup/migration, owner publish approval.

# 21. DECISION REGISTER — NHỮNG ĐIỀU CHƯA CHỐT VÀ QUY TẮC KHÔNG TỰ Ý SỬA

| ID | Trạng thái | Quyết định / điểm cần xử lý |
|---|---|---|
| D01 | Hướng đã thống nhất | Roblox survival roguelite giống Brotato, trực tiếp điều khiển, solo/co-op 1–4 |
| D02 | Hướng đã thống nhất | Auto skill, Dash/Ultimate manual, contact damage có i-frame |
| D03 | Yêu cầu người dùng | 3–5 skill theo rarity; một family nhiều biến thể, tiến hóa theo chỉ số trong trận và phải unlock ngoài trận |
| D04 | Hướng đã thống nhất | Luffy: Speed→Gear 2, Power→Gear 3, Gear 4 ba nhánh, Gear 5 kế thừa nhánh; ngưỡng level/stat là baseline |
| D05 | Yêu cầu người dùng | Hub 3D trong game và skill/cooldown ở góc dưới phải; concept là hình tham chiếu |
| D06 | Hướng đã thống nhất | Có Heal/Support/Tank và đa dạng role; không ép một đội hình hoặc một hero |
| D07 | Hướng đã thống nhất | Chống power creep, cùng ngân sách Mythic/Secret, không spam stacking/hidden scaling |
| D08 | Hướng đề xuất | 6 rarity, 12 role, 21 family, 8 world toàn dự án; MVP 8 family/2 world/~16 form/20 wave; scope cụ thể owner duyệt |
| D09 | Hướng đề xuất | Free-only Gacha, Pity và đổi trực tiếp; roster MVP chưa đủ pool Epic/Legendary base → feature-gate hoặc bổ sung family sau duyệt, không thay rate bí mật |
| D10 | Cần chốt | Lựa chọn package versions và architecture thực tế sau khi đọc repo; React Roblox + roblox-ts/Rojo là phương án đề xuất |
| D11 | Cần chốt | Ngưỡng damage/cooldown/XP/shop/drop/skill ratio, form budget normalize đầu run, heal/utility coefficients: mới là baseline thử nghiệm |
| D12 | Cần chốt | Các cây form đầy đủ ngoài Luffy; Naruto/Goku/Sakura có hướng nhánh, chưa chốt threshold/edge; 20 family có cooldown prototype không phải canon |
| D13 | Cần chốt | Meta recipe skip rarity, thời gian farm, drop rate, catalyst trial và offer fairness; kiểm thử với seed thực tế |
| D14 | Cần chốt | Full Luffy tree có trong MVP hay chỉ một nhánh hoàn chỉnh; không hứa đủ mọi form nếu scope vượt nguồn lực |
| D15 | Cần chốt | Owner/partner, thời gian làm, chi phí và doanh thu, quyền sở hữu game/IP; không giả định đã tuyển thành viên |
| D16 | Cần chốt | Quyền sử dụng nhân vật anime/asset; nếu không có quyền, chuyển thành thiết kế gốc với gameplay tương đương |
| D17 | Cần chốt | Kết quả profiling, thiết bị mục tiêu, khả năng đạt 200–300 quái, mốc 8–12 tuần; không có số đo thực tế |
| D18 | Cần chốt | Timeout upgrade choice, sell item, per-player XP/Crystal distribution, rejoin grace và max boss overflow: baseline mới cần review |

## 21.1. Cách đọc tài liệu cho coding agent

Đọc mục 0 và 21 trước khi sửa code; đọc các phần phụ thuộc cho phase hiện tại. Các mục 13–20 triển khai chi tiết hơn nhưng không tự mở rộng MVP hoặc thay gameplay đã thống nhất. Nếu phát hiện mâu thuẫn giữa hình concept và GDD, lấy yêu cầu của chủ dự án và luật gameplay làm chuẩn; ghi decision log. Không được bỏ qua evolution stat-based, auto skill, role support hoặc anti-power-creep để làm prototype nhanh hơn, nhưng có thể feature-gate nhánh chưa hoàn thành và dùng placeholder hợp pháp. Nếu chưa có asset thật, báo `BLOCKED_ASSET` hoặc `PLACEHOLDER`, không tạo ID giả.

Prompt khởi động đề xuất: “Đọc toàn bộ agent.md, khảo sát repository và xác định Phase sớm nhất chưa đạt gate. Trình bày ngắn trạng thái thực tế, task IDs, phụ thuộc và file dự kiến chỉnh. Triển khai đúng scope nhỏ nhất có thể chơi/kiểm thử, tuân thủ stat-based evolution và server authority. Không thay đổi nghiệp vụ hoặc framework tùy ý. Sau task, chạy test/build có thể chạy, ghi kết quả thật, những phần chưa test trong Roblox Studio và cập nhật tiến độ. Không dùng icon trong comment code.”

**Kết luận:** Đây là tài liệu thiết kế và kế hoạch triển khai, không phải game đã hoàn thành. Tài liệu không cung cấp source Roblox hoàn chỉnh, mesh/rig/animation/VFX thật, asset ID đã upload, quyền IP hoặc kết quả playtest. Giữ tính nhất quán của engine và UI/asset pipeline, sau đó mở rộng nội dung theo phase; mọi thay đổi sức mạnh phải có lý do và bằng chứng cân bằng.
