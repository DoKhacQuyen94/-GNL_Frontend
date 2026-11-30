import React from 'react';
import ProductRow from './ProductRow';

// Nhận prop products (mặc định là mảng rỗng [] để không bị lỗi khi chưa có dữ liệu)
export default function ProductTable({ products = [], onEdit, onDelete }) {
  return (
    /* data-testid="product-table" bắt buộc ở thẻ table */
    <table className="product-table" data-testid="product-table">
      <thead>
        <tr>
          <th>Tên</th>
          <th>SKU</th>
          <th>Danh mục</th>
          <th>Giá</th>
          <th>Tồn kho</th>
          <th>Trạng thái</th>
          <th>Thao tác</th>
        </tr>
      </thead>
      <tbody>
        {products.map((element) => (
          <ProductRow
            key={element.id}
            product={element}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </table>
  );
}

