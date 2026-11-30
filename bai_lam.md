# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:*Đỗ Khắc Quyền*
- **Lớp:*KS24-CNTT4*
- **Link repository:*https://github.com/DoKhacQuyen94/-GNL_Frontend*
- **Hệ điều hành (Windows/macOS):*Windows*
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy server API ở chế độ chậm bằng lệnh: npm run api:cham (chế độ này làm request có từ khoá bắt đầu bằng "noi" bị trễ 2,5 giây, còn các từ khoá khác chỉ trễ 0,1 giây).
2. Mở trang /products, tại ô tìm kiếm gõ từ khoá "noi" để kích hoạt request thứ nhất (GET /api/products?q=noi).
3. Ngay lập tức (trong vòng chưa đến 2 giây, khi request "noi" chưa trả về), xoá hoặc sửa nhanh ô tìm kiếm thành "dao" để kích hoạt request thứ hai (GET /api/products?q=dao).
```

Kết quả hiển thị:

```text
Ban đầu sau khoảng 0,1 giây, bảng hiển thị danh sách sản phẩm khớp với từ khoá "dao". Tuy nhiên sau khoảng 2,5 giây, khi request "noi" (gửi trước nhưng về sau) hoàn tất, bảng sản phẩm lại bị ghi đè thành danh sách các loại "Nồi..." dù ô tìm kiếm và URL hiện tại đang là "dao".
```

Kết quả đúng:

```text
Khi tham số tìm kiếm đã đổi sang "dao", request cũ với từ khoá "noi" phải bị huỷ (hoặc bị bỏ qua kết quả), trên màn hình danh sách sản phẩm phải luôn hiển thị các sản phẩm khớp với từ khoá mới nhất là "dao".
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` không có hàm dọn dẹp (cleanup function) trong `useEffect` và không dùng `AbortController` để huỷ request cũ khi tham số `params` thay đổi. Do đó xảy ra lỗi tranh chấp thứ tự bất đồng bộ (Race Condition): request gửi đi trước (`q=noi`, trễ 2,5 giây) trả về muộn hơn request gửi đi sau (`q=dao`, trễ 0,1 giây) và vẫn gọi `setData(res.data.data)`, dẫn đến dữ liệu cũ ghi đè lên dữ liệu mới nhất.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Giải thích nguyên nhân hook `useProductSearch_ai.js` hiển thị sai khi mạng chậm và viết lại hook trong `src/hooks/useProductSearch.js` có dùng `AbortController` để huỷ request cũ. | Gợi ý tạo `new AbortController()` trong `useEffect`, truyền `signal: controller.signal` vào `api.get('/products')`, bỏ qua lỗi `axios.isCancel(err)` trong `catch` và gọi `controller.abort()` trong hàm return cleanup của `useEffect` (`src/hooks/useProductSearch.js`). | Sửa (giữ phần `AbortController`, bổ sung thêm cờ `isCancelled` và hàm `retry` cùng chuẩn hoá thông báo lỗi từ `err.response?.data?.message`). | Bản gốc của AI chỉ lấy `err.message` và chưa chặn `setLoading(false)` của request đã bị huỷ; thêm `isCancelled` và đọc `err.response?.data?.message` giúp hiển thị đúng lỗi từ server ở Mục 4.2.1. | Chạy `npm run api:cham`, gõ `"noi"` rồi đổi nhanh sang `"dao"`. Trong tab Network của Chrome DevTools thấy request `q=noi` có trạng thái `(canceled)` và bảng giữ nguyên danh sách của `"dao"`. |
| 2 | Hướng dẫn viết chức năng tìm kiếm debounce 450ms kết hợp lọc danh mục, trạng thái, phân trang và đồng bộ 2 chiều với URL bằng `useSearchParams` trong trang danh sách sản phẩm. | Đề xuất dùng `useSearchParams` đọc `q, category, status, page` từ URL, dùng `setTimeout` 450ms cho ô `search-input` để cập nhật URL và đặt lại `page=1` khi đổi từ khoá hoặc bộ lọc (`src/pages/ProductListPage.jsx`). | Sửa (bổ sung hàm `parseValidPage` và `useEffect` kiểm tra biên khi `page` trên URL âm hoặc lớn hơn `totalPages`, đồng thời trim khoảng trắng của `q`). | Nếu người dùng mở thẳng URL có `page=-3` hoặc `page=999` hay gõ toàn dấu cách, code AI gợi ý ban đầu vẫn giữ số trang sai hoặc gửi request thừa. | Mở thử `/products?q=dao&category=knife&status=active&page=2`, bấm nút Back/Forward của trình duyệt và gõ liền chữ `"noi"`: tab Network chỉ gửi 1 request sau 450ms, các ô lọc và số trang khớp hoàn toàn với URL. |

## Ghi chú (không tính điểm)

Đã xử lý các trường hợp biên trong `src/pages/ProductListPage.jsx` và `src/hooks/useProductSearch.js`:
- **Từ khoá chỉ có khoảng trắng:** Dùng `.trim()` trước khi so sánh với `urlQ` và trước khi đưa lên URL / gọi API, nên nếu chỉ gõ dấu cách sẽ được coi là chuỗi rỗng và không gửi tham số `q` thừa.
- **Số trang trên URL không hợp lệ (`page=-3`, `page=abc`):** Hàm `parseValidPage` kiểm tra nếu không phải số nguyên dương (`< 1` hoặc `NaN`) thì tự động quy về trang `1`.
- **Số trang vượt quá tổng số trang (`page=999`):** Khi API trả về `total`, nếu `urlPage > totalPages` thì tự động dùng `setSearchParams(..., { replace: true })` để đưa URL và danh sách về trang cuối hợp lệ (`totalPages`).
