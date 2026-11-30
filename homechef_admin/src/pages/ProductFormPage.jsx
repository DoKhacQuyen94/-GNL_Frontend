import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

// Biểu thức chính quy kiểm tra SKU: 3 chữ cái in hoa viết liền 5 chữ số (ví dụ: ABC12345)
const SKU_REGEX = /^[A-Z]{3}\d{5}$/;

export default function ProductFormPage() {
  const { id } = useParams(); // Nếu có id trên URL (/products/:id/edit) thì là chế độ Sửa
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  // State lưu giá trị các ô nhập trong form (Mục 4.2.2: status mặc định là "active")
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active',
  });

  // State lưu danh sách danh mục từ GET /api/categories
  const [categories, setCategories] = useState([]);
  // State lưu lỗi của từng trường (ví dụ: { name: '...', sku: '...' })
  const [errors, setErrors] = useState({});
  // State khoá nút Lưu khi đang gửi request POST/PUT (Mục 4.2.3)
  const [saving, setSaving] = useState(false);
  // State khi tải dữ liệu sản phẩm để sửa (Mục 4.2.4)
  const [loadingProduct, setLoadingProduct] = useState(isEditMode);
  const [notFoundError, setNotFoundError] = useState('');

  // 1. Tải danh sách danh mục từ GET /api/categories (Mục 4.2.2)
  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        if (Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {});
  }, []);

  // 2. Nếu là trang Sửa (/products/:id/edit), gọi GET /api/products/:id để điền sẵn dữ liệu (Mục 4.2.4)
  useEffect(() => {
    if (!isEditMode) return;

    setLoadingProduct(true);
    setNotFoundError('');

    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name ?? '',
          sku: p.sku ?? '',
          category: p.category ?? '',
          price: p.price !== undefined ? String(p.price) : '',
          stock: p.stock !== undefined ? String(p.stock) : '',
          status: p.status ?? 'active',
        });
      })
      .catch((err) => {
        // Nếu API trả 404: hiển thị "Không tìm thấy sản phẩm" (Mục 4.2.4)
        if (err.response?.status === 404) {
          setNotFoundError('Không tìm thấy sản phẩm');
        } else {
          setNotFoundError(err.response?.data?.message || 'Không tìm thấy sản phẩm');
        }
      })
      .finally(() => {
        setLoadingProduct(false);
      });
  }, [id, isEditMode]);

  // Hàm cập nhật state khi người dùng gõ vào các ô input / select
  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // 3. Hàm kiểm tra dữ liệu theo bảng quy tắc ở Mục 4.2.2
  function validateForm() {
    const newErrors = {};

    // Kiểm tra name: Bắt buộc, từ 3 đến 100 ký tự sau khi bỏ khoảng trắng ở đầu và cuối
    const trimmedName = String(form.name).trim();
    if (trimmedName.length < 3 || trimmedName.length > 100) {
      newErrors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
    }

    // Kiểm tra sku: Bắt buộc, đúng dạng ABC12345 (3 chữ in hoa viết liền 5 chữ số)
    const rawSku = String(form.sku);
    if (!SKU_REGEX.test(rawSku)) {
      newErrors.sku = 'SKU phải đúng định dạng ABC12345 (3 chữ in hoa và 5 chữ số)';
    }

    // Kiểm tra category: Bắt buộc chọn
    if (!form.category) {
      newErrors.category = 'Vui lòng chọn danh mục';
    }

    // Kiểm tra price: Số lớn hơn 0
    const priceStr = String(form.price).trim();
    const priceNum = Number(priceStr);
    if (priceStr === '' || Number.isNaN(priceNum) || priceNum <= 0) {
      newErrors.price = 'Giá sản phẩm phải là số lớn hơn 0';
    }

    // Kiểm tra stock: Số nguyên, không âm (>= 0)
    const stockStr = String(form.stock).trim();
    const stockNum = Number(stockStr);
    if (stockStr === '' || !Number.isInteger(stockNum) || stockNum < 0) {
      newErrors.stock = 'Tồn kho phải là số nguyên không âm';
    }

    return newErrors;
  }

  // 4. Hàm xử lý khi bấm nút Lưu (submit-button)
  async function handleSubmit(e) {
    e.preventDefault();

    // Nếu đang chờ API thì không gửi thêm request (chặn bấm nhiều lần liên tiếp)
    if (saving) return;

    // Kiểm tra dữ liệu trước khi gọi API
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return; // Có lỗi thì dừng lại, không gọi API
    }

    setErrors({});
    setSaving(true);

    // Chuẩn bị dữ liệu gửi lên server
    const payload = {
      name: String(form.name).trim(),
      sku: String(form.sku),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status || 'active',
    };

    try {
      if (isEditMode) {
        // Mục 4.2.4: Gọi PUT /api/products/:id để cập nhật sản phẩm
        await api.put(`/products/${id}`, payload);
        toast?.showToast('Đã cập nhật sản phẩm');
        navigate('/products');
      } else {
        // Mục 4.2.3: Gọi POST /api/products để thêm sản phẩm mới
        await api.post('/products', payload);
        toast?.showToast('Đã thêm sản phẩm');
        navigate('/products');
      }
    } catch (err) {
      // Mục 4.2.3: Nếu API trả 409 (sku trùng) hoặc 400 có kèm field, hiển thị message của server ở field-error-<field>
      const status = err.response?.status;
      const serverData = err.response?.data;

      if (status === 409 || serverData?.field === 'sku') {
        setErrors((prev) => ({
          ...prev,
          sku: serverData?.message || 'SKU đã tồn tại',
        }));
      } else if (serverData?.field) {
        setErrors((prev) => ({
          ...prev,
          [serverData.field]: serverData.message || 'Dữ liệu không hợp lệ',
        }));
      } else if (status === 404) {
        setNotFoundError('Không tìm thấy sản phẩm');
      }
    } finally {
      setSaving(false);
    }
  }

  // Nếu đang tải dữ liệu sản phẩm ở trang Sửa
  if (loadingProduct) {
    return (
      <div className="state-box" data-testid="loading">
        Đang tải thông tin sản phẩm...
      </div>
    );
  }

  // Nếu id không tồn tại (API trả 404 ở Mục 4.2.4)
  if (notFoundError) {
    return (
      <div className="state-box error-box" data-testid="error-message">
        <p>{notFoundError}</p>
        <button
          type="button"
          className="edit"
          onClick={() => navigate('/products')}
        >
          Quay lại danh sách
        </button>
      </div>
    );
  }

  return (
    <div className="form-page">
      <h1>{isEditMode ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>

      {/* data-testid="product-form" bắt buộc cho thẻ form */}
      <form
        className="product-form"
        data-testid="product-form"
        onSubmit={handleSubmit}
        noValidate
      >
        {/* Trường Tên sản phẩm (name) */}
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && (
            <p className="field-error" data-testid="field-error-name">
              {errors.name}
            </p>
          )}
        </div>

        {/* Trường Mã SKU (sku) */}
        <div className="form-group">
          <label htmlFor="sku">Mã SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            placeholder="Ví dụ: NOC00001"
            value={form.sku}
            onChange={handleChange}
          />
          {errors.sku && (
            <p className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </p>
          )}
        </div>

        {/* Trường Danh mục (category) */}
        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="field-error" data-testid="field-error-category">
              {errors.category}
            </p>
          )}
        </div>

        {/* Trường Giá (price) */}
        <div className="form-group">
          <label htmlFor="price">Giá (₫)</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />
          {errors.price && (
            <p className="field-error" data-testid="field-error-price">
              {errors.price}
            </p>
          )}
        </div>

        {/* Trường Tồn kho (stock) */}
        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
          />
          {errors.stock && (
            <p className="field-error" data-testid="field-error-stock">
              {errors.stock}
            </p>
          )}
        </div>

        {/* Trường Trạng thái (status) */}
        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bày bán</option>
            <option value="inactive">Tạm ngưng bán</option>
          </select>
          {errors.status && (
            <p className="field-error" data-testid="field-error-status">
              {errors.status}
            </p>
          )}
        </div>

        {/* Nút Lưu và Huỷ */}
        <div className="form-actions">
          <button
            type="submit"
            className="add-button"
            data-testid="submit-button"
            disabled={saving}
          >
            {saving ? 'Đang lưu...' : 'Lưu'}
          </button>
          <button
            type="button"
            className="edit"
            onClick={() => navigate('/products')}
          >
            Huỷ
          </button>
        </div>
      </form>
    </div>
  );
}
