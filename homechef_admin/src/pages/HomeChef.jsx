import React from 'react';
import { Outlet } from 'react-router-dom';

// Bố cục chung (Layout): gồm thẻ <header> và thẻ <main> theo đúng yêu cầu Mục 4.1.1
export default function HomeChef() {
  return (
    <div className="app-layout">
      <header className="title">HomeChef Admin</header>
      <main className="main-container">
        <Outlet />
      </main>
    </div>
  );
}

