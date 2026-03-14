// Notification Bar 
import React, { useEffect } from 'react';

const NotificationBar = ({ notification, onClose }) => {
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification, onClose]);

  if (!notification) return null;

  const getIcon = (type) => {
    switch(type) {
      case 'warning': return '⚠️';
      case 'success': return '✅';
      case 'error': return '❌';
      default: return 'ℹ️';
    }
  };

  const getBackgroundColor = (type) => {
    switch(type) {
      case 'warning': return '#FFD166';
      case 'success': return '#A3E4C3';
      case 'error': return '#FF6B6B';
      default: return '#6C5B7B';
    }
  };

  return (
    <div 
      className={`notification-bar show`}
      style={{ backgroundColor: getBackgroundColor(notification.type) }}
    >
      <div className="notification-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '24px' }}>{getIcon(notification.type)}</span>
          <span style={{ fontWeight: '500' }}>{notification.message}</span>
        </div>
        <button 
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            fontSize: '20px',
            cursor: 'pointer',
            opacity: 0.8
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default NotificationBar;