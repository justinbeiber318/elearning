import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiUrl } from '../../api';

export default function NotificationCenter() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const userId = localStorage.getItem('userId');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUnreadAndRecent = async () => {
      try {
        const response = await fetch(apiUrl(`notifications/${userId}/unread-count`));
        const data = await response.json();
        setUnreadCount(data.unread_count || 0);

        const notificationsResponse = await fetch(apiUrl(`notifications/${userId}?limit=5`));
        const notificationsData = await notificationsResponse.json();
        setNotifications(Array.isArray(notificationsData?.notifications) ? notificationsData.notifications : []);
      } catch (error) {
        console.error('Error fetching notifications:', error);
      }
    };

    fetchUnreadAndRecent();
    const interval = setInterval(fetchUnreadAndRecent, 30000);
    return () => clearInterval(interval);
  }, [userId]);

  return (
    <div className="relative">
      <button onClick={() => setShowDropdown((v) => !v)} className="relative p-2 text-slate-400 hover:text-white transition">
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-96 bg-[#0d1424] border border-white/10 rounded-xl shadow-2xl z-50">
          <div className="p-4 border-b border-white/10">
            <h3 className="font-semibold text-white">Thông báo</h3>
            {unreadCount > 0 && <p className="text-xs text-gray-400">{unreadCount} chưa đọc</p>}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-400">
                <Bell size={24} className="mx-auto mb-2 opacity-50" />
                <p>Không có thông báo</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-3 border-b border-white/5 hover:bg-white/5 transition cursor-pointer ${!notification.is_read ? 'bg-white/5' : ''}`}
                  onClick={() => {
                    navigate('/student/notifications');
                    setShowDropdown(false);
                  }}
                >
                  <p className="text-sm font-medium text-white line-clamp-2">{notification.title}</p>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-1">{notification.message}</p>
                  <p className="text-xs text-gray-600 mt-1">{new Date(notification.created_at).toLocaleString('vi-VN')}</p>
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-white/10">
            <button
              onClick={() => {
                navigate('/student/notifications');
                setShowDropdown(false);
              }}
              className="w-full text-center text-sm text-amber-400 hover:text-amber-300 font-medium transition"
            >
              Xem tất cả thông báo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

