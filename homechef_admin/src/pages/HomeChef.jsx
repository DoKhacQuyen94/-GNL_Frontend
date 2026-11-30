import React from 'react'
import { Outlet } from 'react-router-dom'

export default function HomeChef() {
  return (
    <div>
        <h1 className='title'>HomeChef Admin</h1>
        <div className='list-menu'>
            <h1 className='sp'>Sản phẩm</h1>
            <button className='add-button'>Thêm sản phẩm</button>
        </div>
        <div className='outlet'>
            <Outlet/>
        </div>
    </div>
  )
}
