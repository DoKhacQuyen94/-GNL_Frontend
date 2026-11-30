// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).
import { Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import HomeChef from './pages/HomeChef';
import ProductListPage from './pages/ProductListPage';
import ProductFormPage from './pages/ProductFormPage';
import './App.css';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<HomeChef />}>
          {/* Đường dẫn / tự động chuyển hướng sang /products */}
          <Route index element={<Navigate to="/products" replace />} />
          {/* Trang danh sách sản phẩm */}
          <Route path="products" element={<ProductListPage />} />
          {/* Trang thêm sản phẩm mới (Mục 4.2.2) */}
          <Route path="products/new" element={<ProductFormPage />} />
          {/* Trang sửa sản phẩm (Mục 4.2.4) */}
          <Route path="products/:id/edit" element={<ProductFormPage />} />
        </Route>
      </Routes>
    </ToastProvider>
  );
}


