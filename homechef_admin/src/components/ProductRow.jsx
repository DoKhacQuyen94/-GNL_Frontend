import React from 'react'
import { categoryNames } from '../data/sample'
function formatPrice(price) {
  return `${Number(price).toLocaleString('vi-VN')} đ`;
}
export default function ProductRow({product}) {
    const isActive = product.status === 'active';
    const isOutOfStock = Number(product.stock) === 0;
    return (
      /* data-testid="product-row" bắt buộc cho file tu_kiem_tra.test.jsx */
      <tr key={product.id} data-testid="product-row">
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
            <span className="out-of-stock">Hết hàng</span>
          ) : (
            product.stock
          )}
        </td>
        <td data-label="Trạng thái">
          {/* data-testid="product-status" bắt buộc cho file tu_kiem_tra.test.jsx */}
          <span
            data-testid="product-status"
            className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
          >
            {isActive ? 'Đang bán' : 'Ngừng bán'}
          </span>
        </td>
        <td data-label="Thao tác">
          <div className="action-buttons">
            <button
              type="button"
              className="btn-edit"
              onClick={() => onEdit?.(product)}
            >
              Sửa
            </button>
            <button
              type="button"
              className="btn-delete"
              onClick={() => onDelete?.(product)}
            >
              Xoá
            </button>
          </div>
        </td>
      </tr>
  )
}
