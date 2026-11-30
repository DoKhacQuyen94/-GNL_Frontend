import React, { createContext, useContext, useState } from 'react';

// Tạo Context đơn giản để hiển thị thông báo thành công (toast) khi chuyển trang
const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toastMessage, setToastMessage] = useState('');

  // Hàm hiển thị thông báo và tự động ẩn sau 3 giây
  function showToast(message) {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((current) => (current === message ? '' : current));
    }, 3000);
  }

  return (
    <ToastContext.Provider value={{ toastMessage, showToast }}>
      {children}
      {/* data-testid="toast" bắt buộc cho thông báo thành công (Mục 4.2.3 & 4.2.5) */}
      {toastMessage && (
        <div className="toast-notification" data-testid="toast">
          {toastMessage}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
