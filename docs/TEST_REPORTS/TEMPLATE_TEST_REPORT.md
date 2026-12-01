# TEST REPORT — <TASK_ID> — <SCOPE>

## 1. Thông tin chung
- **Task / Phase:** `<Task ID / Phase>`
- **Branch:** `<feature/...>`
- **Commit SHA:** `<short-sha>`
- **Người thực hiện / Agent:** `<Tên>`
- **Ngày kiểm thử:** `<YYYY-MM-DD>`
- **Trạng thái tổng thể:** `TODO` | `PASS` | `FAIL` | `UNVERIFIED` | `BLOCKED`

---

## 2. Phạm vi & Mục tiêu kiểm thử
- **In scope:** `<Liệt kê module/luồng được kiểm tra>`
- **Out of scope:** `<Phần không thuộc đợt test này>`

---

## 3. Môi trường thực thi
- **CLI / Build Toolchain:** `<Node / roblox-ts / Rojo version thực tế hoặc N/A>`
- **Roblox Studio:** `<Đã chạy / Chưa chạy (UNVERIFIED)>`
- **Thiết bị / Viewport:** `<Desktop / Mobile / Gamepad hoặc N/A>`

---

## 4. Lệnh & Unit Test đã chạy thực tế
*(Chỉ ghi các lệnh đã thực thi và output quan sát trực tiếp.)*

```text
Command: <lệnh đã chạy>
Exit code: <mã thoát>
Result summary: <tóm tắt kết quả thật>
```

---

## 5. Kiểm tra Thủ công trong Roblox Studio
- [ ] Smoke test Client / Server khởi động sạch, không lỗi runtime.
- [ ] Kiểm tra hành vi theo Acceptance Criteria của Task.
- **Trạng thái Studio Check:** `UNVERIFIED` (cập nhật `PASS` / `FAIL` kèm bằng chứng sau khi chạy thật).

---

## 6. Quan sát Hiệu năng / Profiler (Nếu có)
- **Số lượng entity / client test:** `N/A` (hoặc ghi số đo thực tế)
- **Frame time / Memory / Network:** `N/A` (không suy đoán)

---

## 7. Lỗi, Rủi ro & Blocker
- `<Liệt kê bug, hạn chế hoặc lý do BLOCKED; nếu không có ghi "Không có">`

---

## 8. Bước tiếp theo
- `<Hành động kế tiếp hoặc tiêu chí còn lại để đạt DONE>`
