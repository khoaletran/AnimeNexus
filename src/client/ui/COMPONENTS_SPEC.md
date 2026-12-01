# UI Basic Components Spec (S1-D2)

**Nguồn chuẩn:** `agent.md` mục 6.2, 6.3, 10.4 · `src/client/ui/theme/tokens.ts`  
**Phạm vi giao Hydrogen (`feature/ui-components`):** Chỉ implement 8 component cơ bản dưới `src/client/ui/components/` + unit test pure logic. **Không** tạo màn hình game, **không** tạo Battle HUD, **không** viết logic sát thương/cooldown/tài sản trong component.

---

## Quy tắc chung bắt buộc
1. Mọi màu sắc, spacing (`4/8/16/24`), corner (`8/10/12`), font, touch target (`minTouchSize = 48`) và animation timing (`150/200/250ms`) phải lấy từ `useTheme()`.
2. Mọi component chỉ là projection của props hoặc Charm selector hooks (`useReducedMotion()`, `useToasts()`).
3. Rarity **không bao giờ** chỉ dùng màu — luôn hiển thị nhãn chữ (`theme.rarity[rarity].label`).
4. Mọi trạng thái `loading`, `disabled`, `error` phải có phản hồi trực quan rõ ràng và chặn thao tác kích hoạt trùng.

---

## 1. `Button` (`Button.tsx`)
- **Props:**
  - `label: string`
  - `onClick?: () => void`
  - `variant?: "primary" | "secondary" | "accent" | "danger" | "ghost"` (default `"primary"`)
  - `size?: "sm" | "md" | "lg"` (default `"md"`, chiều cao tối thiểu `>= 48` với `md`/`lg` cho touch)
  - `disabled?: boolean`
  - `loading?: boolean`
  - `error?: boolean`
  - `layoutOrder?: number`
  - `width?: UDim`
- **Trạng thái:**
  - `disabled` hoặc `loading`: `Active = false`, giảm độ sáng/độ đục, không gọi `onClick`.
  - `loading`: hiển thị text `"..."` hoặc hậu tố đang xử lý bên cạnh `label`.
  - `error`: viền `theme.colors.danger` (`UIStroke`) để báo thao tác vừa lỗi.

## 2. `Modal` (`Modal.tsx`)
- **Props:**
  - `title: string`
  - `onClose?: () => void`
  - `dismissible?: boolean` (default `true`)
  - `size?: UDim2` (default `UDim2.fromOffset(520, 360)`)
  - `errorText?: string`
  - `loading?: boolean`
  - `children?: React.ReactNode`
- **Trạng thái:**
  - Anchor giữa màn hình (`AnchorPoint = (0.5, 0.5)`, `Position = (0.5, 0.5)`), nền `theme.colors.surface`, viền `theme.colors.border`, `UICorner` `theme.corner.lg`.
  - Nút đóng `[X]` ở góc trên phải (chỉ hiện khi `dismissible !== false`, kích thước chạm `>= 48x48`, disable khi `loading`).
  - Khi có `errorText`: hiển thị banner lỗi màu `theme.colors.danger` ngay dưới header.

## 3. `ProgressBar` (`ProgressBar.tsx` + pure `progressMath.ts`)
- **Pure helper (`progressMath.ts`):** `computeProgressRatio(value: number, max: number): number` (clamp `[0, 1]`, trả `0` nếu `max <= 0` hoặc `NaN`/`Infinity`, không dùng `Math.*`).
- **Props:**
  - `value: number`
  - `max: number`
  - `label?: string`
  - `showPercent?: boolean`
  - `tone?: "primary" | "accent" | "success" | "danger" | "info"` (default `"primary"`)
  - `loading?: boolean`
  - `error?: boolean`
  - `height?: number` (default `20`)
- **Trạng thái:**
  - `loading`: fill dùng màu trung tính `theme.colors.textMuted`, hiển thị `"..."`.
  - `error`: viền và fill dùng `theme.colors.danger`.

## 4. `RarityBorder` (`RarityBorder.tsx`)
- **Props:**
  - `rarity: RarityName`
  - `disabled?: boolean`
  - `selected?: boolean`
  - `children?: React.ReactNode`
- **Trạng thái:**
  - Dùng `theme.rarity[rarity]`.
  - Bắt buộc render cả `UIStroke` theo màu rarity VÀ badge nhãn chữ (`Common`..`Secret`) ở góc trên trái để đảm bảo accessibility (mục 3.1 & 6.2).
  - `disabled`: làm mờ viền và nhãn.

## 5. `Tooltip` (`Tooltip.tsx`)
- **Props:**
  - `visible: boolean`
  - `title: string`
  - `description?: string`
  - `errorText?: string`
  - `position?: UDim2`
- **Trạng thái:**
  - Khi `visible === false`, không render (`undefined`).
  - Nền `theme.colors.surfaceElevated`, viền `theme.colors.border`, `UICorner` `theme.corner.sm`.
  - Nếu có `errorText`, hiển thị dòng cảnh báo màu `theme.colors.danger`.

## 6. `Toast` & `ToastHost` (`Toast.tsx`)
- **`Toast` Props:**
  - `message: string`
  - `tone?: ToastTone` (default `"info"`)
  - `onDismiss?: () => void`
- **`ToastHost`:**
  - Subscribe `useToasts()` từ `../hooks/useAtom` (tách nhỏ, không rerender AppRoot).
  - Neo góc trên phải trong `SafeAreaRoot`, mỗi toast có nút đóng hoặc bấm để gọi `dismissUiToast(id)`.

## 7. `StateView` (`StateView.tsx`)
- **Props:**
  - `state: "loading" | "error" | "empty"`
  - `title: string`
  - `message?: string`
  - `retryLabel?: string`
  - `onRetry?: () => void`
  - `disabled?: boolean`
- **Trạng thái:**
  - Dùng cho mọi màn hình khi đang tải, rỗng dữ liệu hoặc lỗi có hướng khôi phục (`onRetry` render `Button` khi `state === "error"`).

## 8. `Confirmation` (`Confirmation.tsx`)
- **Props:**
  - `title: string`
  - `message: string`
  - `confirmLabel?: string`
  - `cancelLabel?: string`
  - `danger?: boolean`
  - `loading?: boolean`
  - `disabled?: boolean`
  - `errorText?: string`
  - `onConfirm: () => void`
  - `onCancel: () => void`
- **Trạng thái:**
  - Dựng trên `Modal` + 2 `Button`.
  - Khi `loading` hoặc `disabled`: khóa cả nút Confirm và Cancel để chống double-click.
  - Khi có `errorText`: truyền xuống `Modal` để người dùng thấy lý do lỗi.
