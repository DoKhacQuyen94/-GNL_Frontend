import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

// Mục 4.3.4c: Hook tải danh sách sản phẩm đã sửa lỗi Race Condition bằng AbortController
export default function useProductSearch(params) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Biến reloadKey dùng để gọi lại API khi người dùng bấm nút "Thử lại" (retry-button)
  const [reloadKey, setReloadKey] = useState(0);

  const q = params?.q ?? '';
  const category = params?.category ?? '';
  const status = params?.status ?? '';
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 15;

  useEffect(() => {
    // 1. Tạo đối tượng AbortController để quản lý và huỷ request khi tham số thay đổi
    const controller = new AbortController();
    let isCancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        // Tạo object tham số gửi lên GET /api/products
        const queryParams = {
          page,
          limit,
        };
        if (q.trim() !== '') queryParams.q = q.trim();
        if (category !== '') queryParams.category = category;
        if (status !== '') queryParams.status = status;

        // 2. Truyền signal của controller vào axios để có thể huỷ request
        const res = await api.get('/products', {
          params: queryParams,
          signal: controller.signal,
        });

        // Chỉ cập nhật state nếu request này chưa bị huỷ
        if (!isCancelled) {
          setData(res.data.data || []);
          setTotal(res.data.total || 0);
        }
      } catch (err) {
        // 3. Nếu lỗi là do chính mình chủ động huỷ request cũ thì bỏ qua, không báo lỗi
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.code === 'ERR_CANCELED' || isCancelled) {
          return;
        }
        // Lấy thông báo lỗi từ server trả về (hoặc err.message nếu lỗi mạng)
        const serverMessage = err.response?.data?.message || err.message || 'Có lỗi xảy ra';
        setError(serverMessage);
      } finally {
        // Chỉ tắt trạng thái loading nếu request này là request mới nhất chưa bị huỷ
        if (!isCancelled) {
          setLoading(false);
        }
      }
    }

    load();

    // 4. Hàm dọn dẹp (cleanup) của useEffect: chạy khi tham số (q, category, status, page) đổi
    // Nó sẽ huỷ ngay request cũ đang chạy dở để kết quả cũ không ghi đè lên kết quả mới
    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey]);

  // Hàm retry để nút "Thử lại" gọi lại API
  function retry() {
    setReloadKey((prev) => prev + 1);
  }

  return { data, total, loading, error, retry, setData, setTotal };
}
