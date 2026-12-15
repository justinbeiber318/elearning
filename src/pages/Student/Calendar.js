import { useEffect, useState } from 'react';
import {
  AlarmClock,
  AlertCircle,
  Bookmark,
  Calendar as CalendarIcon,
  CheckSquare,
  ClipboardList,
  Clock,
  FileText,
  MapPin,
  Pin,
  Users,
} from 'lucide-react';
import Button from '../../components/common/display/Button';
import Card from '../../components/common/display/Card';
import SectionTitle from '../../components/common/display/SectionTitle';
import { apiUrl } from '../../api';

const mockCalendar = {
  deadlines: [
    {
      id: 'mock-d-1',
      type: 'assignment',
      title: 'Nộp bài: Button component',
      course_title: 'React cơ bản',
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString(),
      status: 'pending',
    },
  ],
  upcomingEvents: [
    {
      id: 'mock-e-1',
      type: 'class',
      title: 'Buổi học trực tuyến',
      course_title: 'JavaScript nâng cao',
      start_date: new Date(Date.now() + 1000 * 60 * 60 * 6).toISOString(),
      end_date: new Date(Date.now() + 1000 * 60 * 60 * 8).toISOString(),
      location: 'Zoom',
      description: 'Ôn tập và giải đáp thắc mắc.',
      is_mandatory: true,
    },
  ],
  events: [],
};

const getEventIcon = (type, className = 'w-5 h-5') => {
  switch (type) {
    case 'class':
      return <Users className={className} />;
    case 'assignment':
      return <ClipboardList className={className} />;
    case 'quiz':
      return <CheckSquare className={className} />;
    case 'exam':
      return <FileText className={className} />;
    case 'deadline':
      return <AlarmClock className={className} />;
    case 'other':
    default:
      return <Pin className={className} />;
  }
};

const formatDateTime = (date) =>
  new Date(date).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const formatTime = (date) =>
  new Date(date).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });

const daysUntil = (date) => {
  const now = new Date();
  const target = new Date(date);
  const diff = target - now;
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Hôm nay';
  if (days === 1) return 'Ngày mai';
  if (days < 0) return 'Quá hạn';
  return `Còn ${days} ngày`;
};

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [deadlines, setDeadlines] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchCalendarData = async () => {
      setLoading(true);
      try {
        const [eventsRes, upcomingRes, deadlinesRes] = await Promise.all([
          fetch(apiUrl(`calendar/student/${userId}/events`)),
          fetch(apiUrl(`calendar/student/${userId}/upcoming`)),
          fetch(apiUrl(`calendar/student/${userId}/deadlines`)),
        ]);

        if (!eventsRes.ok || !upcomingRes.ok || !deadlinesRes.ok) throw new Error('HTTP error');

        setEvents(await eventsRes.json());
        setUpcomingEvents(await upcomingRes.json());
        setDeadlines(await deadlinesRes.json());
      } catch (error) {
        console.error('Error fetching calendar data:', error);
        setEvents(mockCalendar.events);
        setUpcomingEvents(mockCalendar.upcomingEvents);
        setDeadlines(mockCalendar.deadlines);
      }
      setLoading(false);
    };

    fetchCalendarData();
  }, [userId]);

  const pendingDeadlines = deadlines.filter((d) => d.status === 'pending').length;

  return (
    <div className="min-h-screen bg-[#020617] text-white p-6">
      <div className="mb-12">
        <SectionTitle title="Lịch học" subtitle="Theo dõi lịch học và các hạn quan trọng" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <AlertCircle className="w-6 h-6 text-red-400" />
              <h3 className="text-xl font-semibold text-red-400">Hạn sắp tới</h3>
            </div>

            <div className="space-y-3">
              {loading ? (
                <Card className="p-6 text-center text-gray-400">Đang tải...</Card>
              ) : deadlines.length === 0 ? (
                <Card className="p-6 text-center text-gray-400">Không có hạn sắp tới</Card>
              ) : (
                deadlines.slice(0, 5).map((deadline) => (
                  <Card
                    key={`${deadline.type}-${deadline.id}`}
                    className="p-4 hover:bg-white/10 transition cursor-pointer border-l-4 border-red-500"
                    onClick={() => setSelectedEvent(deadline)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <span className="text-amber-300">{getEventIcon(deadline.type, 'w-5 h-5')}</span>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white mb-1">{deadline.title}</h4>
                          <p className="text-gray-400 text-sm">{deadline.course_title}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className={deadline.status === 'pending' ? 'text-red-400' : 'text-green-400'}>
                              {deadline.status === 'pending' ? 'Chưa xong' : 'Đã xong'}
                            </span>
                            <span className="text-gray-500">{formatDateTime(deadline.deadline)}</span>
                            <span className="font-semibold text-amber-400">{daysUntil(deadline.deadline)}</span>
                          </div>
                        </div>
                      </div>
                      <Button variant="secondary" size="sm">
                        Xem
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-3 mb-6">
              <CalendarIcon className="w-6 h-6 text-blue-400" />
              <h3 className="text-xl font-semibold text-blue-400">Sự kiện sắp diễn ra</h3>
            </div>

            <div className="space-y-3">
              {loading ? (
                <Card className="p-6 text-center text-gray-400">Đang tải...</Card>
              ) : upcomingEvents.length === 0 ? (
                <Card className="p-6 text-center text-gray-400">Không có sự kiện sắp tới</Card>
              ) : (
                upcomingEvents.slice(0, 5).map((event) => (
                  <Card
                    key={`${event.type}-${event.id}`}
                    className="p-4 hover:bg-white/10 transition cursor-pointer border-l-4 border-blue-500"
                    onClick={() => setSelectedEvent(event)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <span className="text-sky-300">{getEventIcon(event.type, 'w-5 h-5')}</span>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white mb-1">{event.title}</h4>
                          <p className="text-gray-400 text-sm">{event.course_title}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className="text-gray-500">{formatDateTime(event.start_date)}</span>
                            <span className="text-amber-400 font-semibold">
                              {formatTime(event.start_date)} - {formatTime(event.end_date)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Button variant="secondary" size="sm">
                        Xem
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="p-6 bg-white/5">
            <h3 className="text-lg font-semibold text-white mb-4">Tóm tắt</h3>
            <div className="space-y-3 text-sm text-gray-300">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Tổng sự kiện</span>
                <span className="font-semibold text-white">{(events?.length || 0) + (upcomingEvents?.length || 0)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Sự kiện sắp tới</span>
                <span className="font-semibold text-white">{upcomingEvents.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Hạn chưa xong</span>
                <span className="font-semibold text-white">{pendingDeadlines}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white/5">
            <h3 className="text-lg font-semibold text-white mb-4">Loại sự kiện</h3>
            <div className="space-y-3 text-sm">
              <LegendItem icon={<Users className="w-5 h-5" />} label="Buổi học" />
              <LegendItem icon={<ClipboardList className="w-5 h-5" />} label="Bài tập" />
              <LegendItem icon={<CheckSquare className="w-5 h-5" />} label="Bài kiểm tra" />
              <LegendItem icon={<FileText className="w-5 h-5" />} label="Thi" />
              <LegendItem icon={<AlarmClock className="w-5 h-5" />} label="Deadline" />
              <LegendItem icon={<Pin className="w-5 h-5" />} label="Khác" />
            </div>
          </Card>

          <Button variant="primary" className="w-full flex items-center justify-center gap-2">
            <Bookmark className="w-4 h-4" />
            Thêm nhắc nhở
          </Button>
        </div>
      </div>

      {selectedEvent && <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </div>
  );
}

function LegendItem({ icon, label }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-slate-300">{icon}</span>
      <span className="text-gray-400">{label}</span>
    </div>
  );
}

function EventDetailModal({ event, onClose }) {
  const isDeadline = Object.prototype.hasOwnProperty.call(event, 'deadline');
  const start = event.start_date || event.deadline;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <div className="p-8">
          <div className="flex items-start justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">{event.title}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl">
              ×
            </button>
          </div>

          <div className="space-y-4">
            {event.course_title && (
              <div>
                <h3 className="text-amber-400 font-semibold mb-2">Khóa học</h3>
                <p className="text-gray-300">{event.course_title}</p>
              </div>
            )}

            {event.description && (
              <div>
                <h3 className="text-amber-400 font-semibold mb-2">Mô tả</h3>
                <p className="text-gray-300">{event.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 p-4 rounded-lg">
                <p className="text-gray-400 text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {isDeadline ? 'Thời gian' : 'Bắt đầu'}
                </p>
                <p className="text-white font-semibold mt-1">{formatDateTime(start)}</p>
              </div>
              {!isDeadline && (
                <div className="bg-white/5 p-4 rounded-lg">
                  <p className="text-gray-400 text-sm flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Kết thúc
                  </p>
                  <p className="text-white font-semibold mt-1">{formatDateTime(event.end_date)}</p>
                </div>
              )}
            </div>

            {event.location && (
              <div className="bg-white/5 p-4 rounded-lg">
                <p className="text-gray-400 text-sm flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Địa điểm
                </p>
                <p className="text-white font-semibold mt-1">{event.location}</p>
              </div>
            )}

            {event.is_mandatory && (
              <div className="bg-red-900/30 p-4 rounded-lg border border-red-700">
                <p className="text-red-400 font-semibold">Sự kiện bắt buộc</p>
              </div>
            )}
          </div>

          <div className="flex gap-3 mt-8">
            <Button variant="primary" className="flex-1">
              Đặt nhắc nhở
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Đóng
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
