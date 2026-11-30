// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).

import { Route, Routes } from "react-router-dom";
import ProductTable from "./components/ProductTable";
import HomeChef from "./pages/HomeChef";

// Xoá đoạn return bên dưới khi bắt đầu làm bài.
export default function App() {
  return (
  <Routes>
    <Route path="/" element={<HomeChef/>}>
      <Route path="/products" element={<ProductTable/>}/>
    </Route>
  </Routes>
  );
}
