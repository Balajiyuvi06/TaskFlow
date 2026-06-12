import React, { useEffect } from 'react';
import './Toast.css';

function Toast({ message, type = '', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [message, onClose]);

  const iconMap = {
    success: 'ti-circle-check',
    danger:  'ti-alert-circle',
    '':      'ti-info-circle',
  };

  return (
    <div className={`toast toast-${type}`}>
      <i className={`ti ${iconMap[type] || 'ti-info-circle'}`} />
      {message}
    </div>
  );
}

export default Toast;
