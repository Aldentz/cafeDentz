'use client';

import { useEffect, useRef } from 'react';
import flatpickr from 'flatpickr';
import 'flatpickr/dist/flatpickr.min.css';

export default function DatePickerComponent({ value, onChange, mode = 'single', placeholder = 'Pilih tanggal' }) {
  const inputRef = useRef(null);
  const fpRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      fpRef.current = flatpickr(inputRef.current, {
        mode,
        dateFormat: 'Y-m-d',
        defaultDate: value,
        onChange: (selectedDates) => {
          if (onChange) onChange(selectedDates);
        },
      });
    }
    return () => {
      if (fpRef.current) fpRef.current.destroy();
    };
  }, []);

  return (
    <input
      ref={inputRef}
      placeholder={placeholder}
      className="w-full px-4 py-2.5 bg-white border border-border rounded-xl text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
      readOnly
    />
  );
}
