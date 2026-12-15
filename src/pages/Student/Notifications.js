import { useEffect, useState } from 'react';
import {
  AlarmClock,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle,
  CheckSquare,
  ClipboardList,
  FileText,
  MessageCircle,
  MessagesSquare,
  Trash2,
} from 'lucide-react';
import Button from '../../components/common/display/Button';
import Card from '../../components/common/display/Card';
import SectionTitle from '../../components/common/display/SectionTitle';
import { apiUrl } from '../../api';

const filterLabels = {
  all: 'Tất cả',
  unread: 'Chưa đọc',
  read: 'Đã đọc',
};

const mockNotifications = [
  {
    id: 'mock-n-1',
    notification_type: 'assignment_due',
    title: 'Sắp đến hạn nộp bài',
    message: 'Bài tập React cơ bản sẽ đến hạn trong 2 ngày.',
    created_at: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    is_read: false,
  },
  {
    id: 'mock-n-2',
    notification_type: 'discussion_reply',
    title: 'Có phản hồi mới trong thảo luận',
    message: 'Mentor đã trả lời câu hỏi của bạn trong mục cộng đồng.',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    is_read: true,
  },
];

const getNotificationIcon = (type) => {
  switch (type) {
    case 'assignment_due':
      return <ClipboardList className="w-6 h-6" />;
    case 'quiz_available':
      return <CheckSquare className="w-6 h-6" />;
    case 'grade_posted':
      return <BarChart3 className="w-6 h-6" />;
    case 'course_update':
      return <BookOpen className="w-6 h-6" />;
    case 'deadline_approaching':
      return <AlarmClock className="w-6 h-6" />;
    case 'new_message':
      return <MessageCircle className="w-6 h-6" />;
    case 'discussion_reply':
      return <MessagesSquare className="w-6 h-6" />;
    case 'assignment_feedback':
      return <FileText className="w-6 h-6" />;
    default:
      return <Bell className="w-6 h-6" />;
  }
};

const getNotificationColor = (type) => {
  const colorMap = {
    assignment_due: 'bg-amber-900/30 border-amber-700',
    quiz_available: 'bg-green-900/30 border-green-700',
    grade_posted: 'bg-blue-900/30 border-blue-700',
    course_update: 'bg-purple-900/30 border-purple-700',
    deadline_approaching: 'bg-red-900/30 border-red-700',
    new_message: 'bg-cyan-900/30 border-cyan-700',
    discussion_reply: 'bg-pink-900/30 border-pink-700',
    assignment_feedback: 'bg-indigo-900/30 border-indigo-700',
  };
  return colorMap[type] || 'bg-gray-900/30 border-gray-700';
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      try {
        const response = await fetch(apiUrl(`notifications/${userId}`));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const list = Array.isArray(data?.notifications) ? data.notifications : [];
        setNotifications(list);
        setUnreadCount(list.filter((n) => !n.is_read).length);
      } catch (error) {
        console.error('Error fetching notifications:', error);
        setNotifications(mockNotifications);
        setUnreadCount(mockNotifications.filter((n) => !n.is_read).length);
      }
      setLoading(false);
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [userId]);

  const markAsRead = async (notificationId) => {
    try {
      await fetch(apiUrl(`notifications/${notificationId}/read`), { method: 'PUT' });
      setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch(apiUrl(`notifications/${userId}/read-all`), { method: 'PUT' });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const deleteNotification = async (notificationId) => {
    const removeLocal = () => {
      setNotifications((prev) => {
        const target = prev.find((n) => n.id === notificationId);
        if (target && !target.is_read) setUnreadCount((c) => Math.max(0, c - 1));
        return prev.filter((n) => n.id !== notificationId);
      });
    };

    try {
      await fetch(apiUrl(`notifications/${notificationId}`), { method: 'DELETE' });
      removeLocal();
    } catch (error) {
      console.error('Error deleting notification:', error);
      removeLocal();
    }
  };

  const filteredNotifications =
    filter === 'unread'
      ? notifications.filter((n) => !n.is_read)
      : filter === 'read'
        ? notifications.filter((n) => n.is_read)
        : notifications;

  return (
    <div className="min-h-screen bg-[#020617] text-white p-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <SectionTitle title="Thông báo" subtitle="Cập nhật tất cả thông báo về khóa học" />
        </div>
        {unreadCount > 0 && (
          <div className="flex items-center gap-4">
            <div className="bg-red-600 text-white px-4 py-2 rounded-full font-semibold">{unreadCount} chưa đọc</div>
            <Button variant="secondary" size="sm" onClick={markAllAsRead}>
              Đánh dấu tất cả đã đọc
            </Button>
          </div>
        )}
      </div>

      <div className="flex gap-4 mb-8">
        {['all', 'unread', 'read'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              filter === f ? 'bg-amber-400 text-black' : 'bg-white/10 text-gray-300 hover:bg-white/20'
            }`}
          >
            {filterLabels[f]}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          <Card className="p-12 text-center">
            <p className="text-gray-400 text-lg">Đang tải...</p>
          </Card>
        ) : filteredNotifications.length === 0 ? (
          <Card className="p-12 text-center">
            <Bell className="w-12 h-12 mx-auto text-gray-600 mb-4" />
            <p className="text-gray-400 text-lg">
              {filter === 'unread' ? 'Không có thông báo chưa đọc' : 'Không có thông báo'}
            </p>
          </Card>
        ) : (
          filteredNotifications.map((notification) => (
            <Card
              key={notification.id}
              className={`p-4 border transition hover:bg-white/5 ${
                !notification.is_read ? 'bg-white/10 border-white/20' : 'bg-white/5 border-white/10'
              } ${getNotificationColor(notification.notification_type)}`}
            >
              <div className="flex items-start gap-4">
                <div className="text-amber-300 flex-shrink-0 mt-1">{getNotificationIcon(notification.notification_type)}</div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className={`font-semibold mb-1 ${!notification.is_read ? 'text-white' : 'text-gray-300'}`}>
                        {notification.title}
                      </h3>
                      <p className="text-gray-400 text-sm mb-2">{notification.message}</p>
                      <p className="text-gray-500 text-xs">{new Date(notification.created_at).toLocaleString('vi-VN')}</p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!notification.is_read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          title="Đánh dấu đã đọc"
                          className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-green-400 transition"
                        >
                          <CheckCircle className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notification.id)}
                        title="Xóa"
                        className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-red-400 transition"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>

                {!notification.is_read && <div className="flex-shrink-0 w-2 h-2 rounded-full bg-amber-400 mt-2"></div>}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

