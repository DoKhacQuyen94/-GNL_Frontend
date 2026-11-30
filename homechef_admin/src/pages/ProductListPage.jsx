import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import { useToast } from '../context/ToastContext';
import useProductSearch from '../hooks/useProductSearch';

const LIMIT = 15; // Đề yêu cầu: 15 sản phẩm mỗi trang (Mục 4.2.1 & 4.3.2)

// Hàm kiểm tra và chuẩn hoá số trang trên URL (xử lý trường hợp biên page=-3, page=abc)
function parseValidPage(rawPage) {
  const num = Number(rawPage);
  if (!Number.isInteger(num) || num < 1) {
    return 1;
  }
  return num;
}

export default function ProductListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();

  // 1. Đọc giá trị ban đầu từ URL (Mục 4.3.3: Mở thẳng URL hoặc bấm Back/Forward)
  const urlQ = searchParams.get('q') ?? '';
  const urlCategory = searchParams.get('category') ?? '';
  const urlStatus = searchParams.get('status') ?? '';
  const urlPage = parseValidPage(searchParams.get('page'));

  // State cho ô input tìm kiếm để người dùng gõ mượt mà, sau 450ms mới cập nhật URL & gọi API
  const [keywordInput, setKeywordInput] = useState(urlQ);
  // State lưu danh sách danh mục lấy từ GET /api/categories
  const [categories, setCategories] = useState([]);
  // State lưu sản phẩm đang được chọn để xoá (Mục 4.2.5: mở hộp xác nhận confirm-dialog)
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Khi người dùng bấm nút Back / Forward trên trình duyệt làm URL đổi,
  // đồng bộ lại giá trị trong ô tìm kiếm cho khớp với URL
  useEffect(() => {
    setKeywordInput(urlQ);
  }, [urlQ]);

  // Tải danh sách danh mục cho ô lọc category-filter (Mục 4.3.1)
  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        if (Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {
        // Bỏ qua nếu lỗi danh mục
      });
  }, []);

  // Hàm hỗ trợ tạo object query gọn gàng để ghi lên URL
  function buildSearchParamsObject(nextQ, nextCategory, nextStatus, nextPage) {
    const nextParams = {};
    const trimmedQ = nextQ.trim();
    if (trimmedQ !== '') nextParams.q = trimmedQ;
    if (nextCategory !== '') nextParams.category = nextCategory;
    if (nextStatus !== '') nextParams.status = nextStatus;
    if (nextPage > 1) {
      nextParams.page = String(nextPage);
    } else if (searchParams.has('page')) {
      nextParams.page = '1';
    }
    return nextParams;
  }

  // 2. Xử lý Debounce 450ms cho ô tìm kiếm (Mục 4.3.1):
  // Chỉ khi người dùng ngừng gõ 450ms thì mới cập nhật tham số q lên URL và về trang 1
  useEffect(() => {
    // Nếu từ khoá trong ô input(đã trim) giống với từ khoá đang có trên URL thì không làm gì cả
    if (keywordInput.trim() === urlQ.trim()) {
      return;
    }

    const timerId = setTimeout(() => {
      const nextParams = buildSearchParamsObject(keywordInput, urlCategory, urlStatus, 1);
      setSearchParams(nextParams);
    }, 450);

    // Nếu gõ tiếp khi chưa hết 450ms thì huỷ timer cũ
    return () => clearTimeout(timerId);
  }, [keywordInput, urlQ, urlCategory, urlStatus]);

  // 3. Gọi custom hook useProductSearch (Mục 4.3.4c) lấy dữ liệu sản phẩm theo tham số URL
  const {
    data: products,
    total,
    loading,
    error,
    retry,
    setData: setProducts,
    setTotal,
  } = useProductSearch({
    q: urlQ.trim(),
    category: urlCategory,
    status: urlStatus,
    page: urlPage,
    limit: LIMIT,
  });

  // Tính tổng số trang từ total (Mục 4.3.2: 15 sản phẩm mỗi trang)
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  // Xử lý trường hợp biên: nếu URL có page lớn hơn tổng số trang (ví dụ page=999), đưa về trang cuối hợp lệ
  useEffect(() => {
    if (!loading && total > 0 && urlPage > totalPages) {
      const nextParams = buildSearchParamsObject(urlQ, urlCategory, urlStatus, totalPages);
      setSearchParams(nextParams, { replace: true });
    }
  }, [loading, total, urlPage, totalPages]);

  // Khi đổi ô lọc danh mục -> cập nhật URL và quay về trang 1 (Mục 4.3.1)
  function handleCategoryChange(e) {
    const newCategory = e.target.value;
    const nextParams = buildSearchParamsObject(keywordInput, newCategory, urlStatus, 1);
    setSearchParams(nextParams);
  }

  // Khi đổi ô lọc trạng thái -> cập nhật URL và quay về trang 1 (Mục 4.3.1)
  function handleStatusChange(e) {
    const newStatus = e.target.value;
    const nextParams = buildSearchParamsObject(keywordInput, urlCategory, newStatus, 1);
    setSearchParams(nextParams);
  }

  // Khi bấm chuyển trang Trước / Sau (Mục 4.3.2)
  function handlePageChange(newPage) {
    if (newPage < 1 || newPage > totalPages) return;
    const nextParams = buildSearchParamsObject(urlQ, urlCategory, urlStatus, newPage);
    nextParams.page = String(newPage);
    setSearchParams(nextParams);
  }

  // 4. Xử lý khi người dùng bấm Đồng ý xoá sản phẩm (Mục 4.2.5)
  async function handleConfirmDelete() {
    if (!deletingProduct || isDeleting) return;
    setIsDeleting(true);

    try {
      await api.delete(`/products/${deletingProduct.id}`);
      // Xoá sản phẩm khỏi danh sách hiện tại trên giao diện
      setProducts((prev) => prev.filter((item) => item.id !== deletingProduct.id));
      setTotal((prev) => Math.max(0, prev - 1));
      setDeletingProduct(null);
      // Hiển thị thông báo toast thành công
      toast?.showToast('Đã xoá sản phẩm');
    } catch (err) {
      setDeletingProduct(null);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="product-page">
      {/* Tiêu đề trang và nút Thêm sản phẩm (Mục 4.1.1) */}
      <div className="page-header">
        <h1 className="sp">Sản phẩm</h1>
        <button
          type="button"
          className="add-button"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {/* Thanh công cụ Tìm kiếm và Lọc (Mục 4.3.1) */}
      <div className="filter-toolbar">
        <input
          type="text"
          className="search-input"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
        />

        <select
          className="filter-select"
          data-testid="category-filter"
          value={urlCategory}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          data-testid="status-filter"
          value={urlStatus}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang bày bán</option>
          <option value="inactive">Tạm ngưng bán</option>
        </select>
      </div>

      {/* Các trạng thái: Đang tải, Lỗi, Rỗng (Mục 4.2.1 - bắt buộc giữ ở Pha 2) */}
      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && error && (
        <div className="state-box error-box">
          <p data-testid="error-message">{error}</p>
          <button
            type="button"
            className="retry-button"
            data-testid="retry-button"
            onClick={retry}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào phù hợp.
        </div>
      )}

      {/* Bảng hiển thị danh sách sản phẩm và Phân trang */}
      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            onEdit={(product) => navigate(`/products/${product.id}/edit`)}
            onDelete={(product) => setDeletingProduct(product)}
          />

          {/* Vùng phân trang (Mục 4.3.2) */}
          <div className="pagination" data-testid="pagination">
            <button
              type="button"
              className="page-btn"
              data-testid="page-prev"
              disabled={urlPage <= 1}
              onClick={() => handlePageChange(urlPage - 1)}
            >
              Trước
            </button>

            <span className="page-current" data-testid="page-current">
              {urlPage} / {totalPages}
            </span>

            <button
              type="button"
              className="page-btn"
              data-testid="page-next"
              disabled={urlPage >= totalPages}
              onClick={() => handlePageChange(urlPage + 1)}
            >
              Sau
            </button>
          </div>
        </>
      )}

      {/* Hộp xác nhận xoá tự làm (Mục 4.2.5: confirm-dialog, confirm-no, confirm-yes) */}
      {deletingProduct && (
        <div className="modal-overlay">
          <div className="confirm-dialog" data-testid="confirm-dialog">
            <h3>Xác nhận xoá</h3>
            <p>
              Bạn có chắc chắn muốn xoá sản phẩm <strong>{deletingProduct.name}</strong> không?
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="edit"
                data-testid="confirm-no"
                onClick={() => setDeletingProduct(null)}
              >
                Huỷ
              </button>
              <button
                type="button"
                className="add-button"
                data-testid="confirm-yes"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
              >
                {isDeleting ? 'Đang xoá...' : 'Đồng ý'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

