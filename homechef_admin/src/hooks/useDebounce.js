import { useEffect, useState } from 'react';

// Custom hook trì hoãn cập nhật giá trị (debounce)
// Chỉ trả về giá trị mới sau khi người dùng ngừng gõ đủ thời gian delay (450ms)
export default function useDebounce(value, delay = 450) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Đặt hẹn giờ cập nhật giá trị sau khoảng thời gian delay
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Nếu người dùng gõ tiếp trước khi hết 450ms, huỷ hẹn giờ cũ đi
    return () => {
      clearTimeout(timerId);
    };
  }, [value, delay]);

  return debouncedValue;
}
