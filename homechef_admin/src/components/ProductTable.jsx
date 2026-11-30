
import { useEffect, useState } from 'react'
import ProductRow from './ProductRow'
import api from '../api/axiosClient'

export default function ProductTable({products:[]}) {
  return (
    <table className='product-table'>
      <thead>
        <th>Tên</th>
        <th>SKU</th>
        <th>Danh mục</th>
        <th>Giá</th>
        <th>Tồn kho</th>
        <th>Trạng thái</th>
        <th>Thao tác</th>
      </thead>
      <tbody data-testid="product-row">
        {products.map(element=><ProductRow product={element}/>)}
      </tbody>
    </table>
  )
}
