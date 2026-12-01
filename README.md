# Nexus

## Place nền S1-B1

Dùng Node.js 24 và Rojo 7.6.1. Chạy các lệnh sau từ thư mục gốc.

```powershell
npm.cmd ci
rokit install
npm.cmd run build
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
rojo build default.project.json -o NexusFoundation.rbxl
```

Để đồng bộ vào Studio, chạy `rojo plugin install` nếu chưa có plugin. Mở một Place mới, chạy `rojo serve default.project.json`, rồi bấm **Connect** trong plugin Rojo ở địa chỉ `localhost:34872`. Explorer sẽ có `NexusShared` và `rbxts_include` trong ReplicatedStorage, `NexusServer` trong ServerScriptService và `NexusClient` trong StarterPlayerScripts. Dùng `npm.cmd run watch` ở terminal thứ hai để biên dịch khi sửa source.

Dùng `npm.cmd run format` để định dạng mã nền và `npm.cmd run format:check` để kiểm tra.

### Unit test và kiểm tra PR

Chạy `npm ci` một lần, rồi dùng `npm test` để build và chạy toàn bộ test Node trong `src/` và `tests/` có tên `*.test.mjs`. Với mã thuần như combat, networking, `ConfigValidator` và logic UI, đặt test theo quy ước này để runner tự tìm. Dùng `npm run test:unit` khi đã có output build hiện tại.

Trên GitHub, mở thẻ **Checks** của PR và chọn **PR checks / verify**. Job chạy typecheck, lint, kiểm tra định dạng các file thay đổi theo `.prettierignore`, build và unit test. Mở bước đỏ để xem lỗi. Bước **Unit tests** liệt kê tên test và nguyên nhân lỗi. Có thể kiểm tra phạm vi định dạng tương tự bằng `npm run format:check -- --changed <base-commit-sha>` với các thay đổi đã commit.

Playtest Roblox Studio là kiểm tra thủ công.

## Prototype cục bộ

Mở `AnimeNexusPlaytest.rbxl` trong Roblox Studio và bấm **Play**. Đây là bản thử solo 10 wave. Di chuyển bằng WASD, cần analog hoặc cần cảm ứng. Shift/B để lướt. Từ wave 3, Q/X hoặc nút Khổng lồ để tung đòn. Hai đòn còn lại tự chọn mục tiêu trong tầm.

Trong màn nghỉ, chọn một thẻ rồi bấm **Tiếp tục**. Mỗi nhánh cần hai thẻ tương ứng và cấp trận 5. Xác nhận tiến hóa ngay trong màn nghỉ. Chơi lại bắt đầu một build mới.

### Build và sửa prototype trong Studio

```powershell
npm.cmd ci
rokit install
npm.cmd run place
```

`rokit install` cài Rojo đã khóa trong `rokit.toml`. Nếu đã có đúng Rojo 7.6.1 ở một đường dẫn riêng, đặt biến `NEXUS_ROJO` trỏ vào file thực thi trước khi build. `npm.cmd run watch:prototype` và `rojo serve prototype.project.json` dùng cho đồng bộ mã. Kết nối Rojo trong cửa sổ **AnimeNexusPlaytest** để áp dụng thay đổi. Lệnh `npm.cmd run place` tạo `NexusPrototype.rbxl` từ các model cục bộ `SurvivorArena.rbxmx` và `StarterCharacter.rbxmx` trong `assets/studio/`. Để chạy các lệnh prototype từ checkout khác, cần có mã nguồn cục bộ trong `game/` và nhận hai model qua quy trình asset của dự án.

`game/` là nguồn đang chạy của bản TypeScript. Các file `.luau` trực tiếp trong `src/` và `AnimeSurvivorPrototype.rbxl` là bản đối chiếu Luau 3 wave. File place mới đóng gói riêng mã biên dịch, đấu trường và rig. Chỉ dùng một bộ script điều khiển trận trong mỗi place.

Nhân vật dùng rig R6 và hoạt ảnh chuẩn Roblox, phối màu riêng và tái sử dụng hai phụ kiện có sẵn của Roblox. [Mũ lưỡi trai đeo sau lưng](https://www.roblox.com/catalog/607702162/Roblox-Baseball-Cap), [tóc](https://www.roblox.com/catalog/16630147/Beautiful-Hair-for-Beautiful-People). Phần tay kéo dài tái sử dụng module VFX của prototype, với cấu hình thời điểm va chạm dùng chung cho client và server.

### Kiểm tra prototype

- `tests/NexusProtection.server.luau` chạy trong Server DataModel của Studio để giữ nhân vật sống trong bài kiểm tra luồng chơi.
- `tests/NexusSolo.client.luau` chạy trong Client DataModel. Thêm `local TARGET_BRANCH = "Speed"` hoặc `local TARGET_BRANCH = "Power"` trước nội dung test. Chạy hai lần trên hai phiên riêng để kiểm tra cả hai nhánh.
- Fixture chỉ chạy trong phiên test. Bản place dùng thời lượng wave và máu bình thường khi mở Play.

Hai lượt kiểm tra luồng 10 wave đã hoàn thành trong 410 giây (Tốc độ) và 425 giây (Sức mạnh). Fixture giữ máu để kiểm tra đủ các wave, đồng thời tiếp tục ngay sau khi chọn thẻ ở phần lớn màn nghỉ. Các lượt này chưa xác nhận thời lượng hay độ khó cho người chơi.

Trong hai cửa sổ Studio chạy song song, đỉnh quan sát là 22 và 15 kẻ địch. Phân vị 95 của khoảng cách khung hình quanh liên hoàn lần lượt là 68 ms và 67 ms. Kết quả phụ thuộc tải của Studio và cửa sổ đang hoạt động. Cần đo lại với một client và trên thiết bị thật trước khi chốt ngân sách VFX.
