import React from 'react';
import { categoryNames } from '../data/sample';

// Hàm định dạng giá tiền theo kiểu Việt Nam: ví dụ 890000 -> "890.000 ₫"
function formatPrice(price) {
  return `${Number(price).toLocaleString('vi-VN')} ₫`;
}

export default function ProductRow({ product, onEdit, onDelete }) {
  const isActive = product.status === 'active';
  const isOutOfStock = Number(product.stock) === 0;

  return (
    /* data-testid="product-row" bắt buộc cho mỗi dòng sản phẩm */
    <tr data-testid="product-row">
      <td data-label="Tên" className="cell-name">
        {product.name}
      </td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">
        {categoryNames[product.category] || product.category}
      </td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {isOutOfStock ? (
          <span className="out-of-stock">Cháy hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        {/* data-testid="product-status" bắt buộc cho nhãn trạng thái */}
        <span
          data-testid="product-status"
          className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
        >
          {isActive ? 'Đang bày bán' : 'Tạm ngưng bán'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="action-buttons">
          <button
            type="button"
            data-testid="edit-button"
            className="btn-edit edit"
            onClick={() => onEdit && onEdit(product)}
          >
            Sửa
          </button>
          <button
            type="button"
            data-testid="delete-button"
            className="btn-delete delete"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}

