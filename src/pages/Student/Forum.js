import { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Send, Heart, Pin, Lock, Plus, Search, Sparkles, Flame } from 'lucide-react';
import Button from '../../components/common/display/Button';
import Card from '../../components/common/display/Card';
import SectionTitle from '../../components/common/display/SectionTitle';
import { apiUrl } from '../../api';

const mockCourses = [
  { id: 1, title: 'React cơ bản' },
  { id: 2, title: 'JavaScript nâng cao' },
  { id: 3, title: 'UI/UX cơ bản' },
];

const mockThreadsByCourse = {
  1: [
    {
      id: 'mock-t-1',
      title: 'Props và State: nên dùng khi nào?',
      description: 'Mình đang bị rối, khi nào cần lift state up và khi nào giữ local?',
      author_name: 'Học viên A',
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 10).toISOString(),
      replies_count: 2,
      likes_count: 3,
      is_pinned: true,
      is_locked: false,
      category: 'Hỏi đáp',
    },
  ],
  2: [
    {
      id: 'mock-t-2',
      title: 'Ví dụ reduce() để hiểu hơn',
      description: 'Mọi người cho mình vài bài toán thực tế dùng reduce được không?',
      author_name: 'Học viên B',
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      replies_count: 1,
      likes_count: 1,
      is_pinned: false,
      is_locked: false,
      category: 'Mẹo hay',
    },
  ],
  3: [],
};

const mockRepliesByThread = {
  'mock-t-1': [
    {
      id: 'mock-r-1',
      author_name: 'Mentor',
      content:
        'State là dữ liệu thay đổi theo thời gian. Props dùng để truyền dữ liệu xuống. Lift state khi nhiều component cần chung một nguồn sự thật.',
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 9).toISOString(),
      likes_count: 2,
    },
    {
      id: 'mock-r-2',
      author_name: 'Học viên C',
      content: 'Quy tắc đơn giản: để local cho đến khi bắt đầu cần chia sẻ thì mới lift.',
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
      likes_count: 1,
    },
  ],
  'mock-t-2': [
    {
      id: 'mock-r-3',
      author_name: 'Mentor',
      content: 'reduce = tích lũy. Ví dụ: tính tổng, group theo key, tạo lookup map.',
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      likes_count: 0,
    },
  ],
};

const formatShortDate = (iso) =>
  new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

const sortModes = [
  { key: 'new', label: 'Mới nhất', icon: <Sparkles className="w-4 h-4" /> },
  { key: 'hot', label: 'Sôi nổi', icon: <Flame className="w-4 h-4" /> },
];

export default function ForumPage() {
  const [courses, setCourses] = useState(mockCourses);
  const [courseId, setCourseId] = useState(mockCourses[0].id);
  const [refreshKey, setRefreshKey] = useState(0);

  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [replies, setReplies] = useState([]);

  const [loadingThreads, setLoadingThreads] = useState(false);
  const [loadingThreadDetail, setLoadingThreadDetail] = useState(false);

  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState('new');

  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [newThreadContent, setNewThreadContent] = useState('');
  const [replyText, setReplyText] = useState('');
  const [showNewThread, setShowNewThread] = useState(false);

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const res = await fetch(apiUrl(`courses/student/${userId}`));
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setCourses(data);
          if (data[0]?.id != null) setCourseId(data[0].id);
        }
      } catch (_) {
        // keep mocks
      }
    };

    loadCourses();
  }, [userId]);

  useEffect(() => {
    const fetchThreads = async () => {
      setLoadingThreads(true);
      try {
        const response = await fetch(apiUrl(`forum/course/${courseId}/threads`));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        setThreads(Array.isArray(data) ? data : []);
        setSelectedThread(null);
        setReplies([]);
      } catch (error) {
        console.error('Error fetching threads:', error);
        setThreads(mockThreadsByCourse[courseId] || []);
        setSelectedThread(null);
        setReplies([]);
      }
      setLoadingThreads(false);
    };

    fetchThreads();
  }, [courseId, refreshKey]);

  const fetchThreadDetail = async (threadId) => {
    setLoadingThreadDetail(true);
    try {
      const response = await fetch(apiUrl(`forum/thread/${threadId}`));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      setSelectedThread(data.thread || null);
      setReplies(Array.isArray(data.replies) ? data.replies : []);
    } catch (error) {
      console.error('Error fetching thread detail:', error);
      const localThread = (mockThreadsByCourse[courseId] || []).find((t) => t.id === threadId);
      setSelectedThread(localThread || null);
      setReplies(mockRepliesByThread[threadId] || []);
    }
    setLoadingThreadDetail(false);
  };

  const handleCreateThread = async (e) => {
    e.preventDefault();
    if (!newThreadTitle.trim() || !newThreadContent.trim()) return;

    try {
      const res = await fetch(apiUrl('forum/create'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId,
          title: newThreadTitle,
          description: newThreadContent,
          createdById: userId,
          category: 'general',
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      setNewThreadTitle('');
      setNewThreadContent('');
      setShowNewThread(false);
      setRefreshKey((k) => k + 1);
    } catch (error) {
      console.error('Error creating thread:', error);
      const localThread = {
        id: `local-${Date.now()}`,
        title: newThreadTitle,
        description: newThreadContent,
        author_name: 'Bạn',
        created_at: new Date().toISOString(),
        replies_count: 0,
        likes_count: 0,
        is_pinned: false,
        is_locked: false,
        category: 'Thảo luận',
      };
      setThreads((prev) => [localThread, ...prev]);
      setNewThreadTitle('');
      setNewThreadContent('');
      setShowNewThread(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedThread) return;

    try {
      const res = await fetch(apiUrl(`forum/thread/${selectedThread.id}/reply`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: replyText, createdById: userId }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setReplyText('');
      fetchThreadDetail(selectedThread.id);
    } catch (error) {
      console.error('Error posting reply:', error);
      const localReply = {
        id: `local-r-${Date.now()}`,
        author_name: 'Bạn',
        content: replyText,
        created_at: new Date().toISOString(),
        likes_count: 0,
      };
      setReplies((prev) => [...prev, localReply]);
      setReplyText('');
    }
  };

  const handleLikeReply = async (replyId) => {
    try {
      const res = await fetch(apiUrl(`forum/reply/${replyId}/user/${userId}/like`), { method: 'POST' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (selectedThread) fetchThreadDetail(selectedThread.id);
    } catch (error) {
      console.error('Error liking reply:', error);
      setReplies((prev) =>
        prev.map((r) => (r.id === replyId ? { ...r, likes_count: (r.likes_count || 0) + 1 } : r))
      );
    }
  };

  const normalizedQuery = query.trim().toLowerCase();

  const filteredThreads = useMemo(() => {
    const list = threads.filter((t) => {
      if (!normalizedQuery) return true;
      const hay = `${t.title} ${t.description} ${t.author_name} ${t.category || ''}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });

    if (sortMode === 'hot') {
      return [...list].sort((a, b) => {
        const aScore = (a.replies_count || 0) * 2 + (a.likes_count || 0) + (a.views || 0) / 10;
        const bScore = (b.replies_count || 0) * 2 + (b.likes_count || 0) + (b.views || 0) / 10;
        return bScore - aScore;
      });
    }

    return [...list].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }, [threads, normalizedQuery, sortMode]);

  return (
    <div className="min-h-screen bg-[#020617] text-white p-6">
      <div className="mb-8 flex flex-col items-center gap-4 text-center">
        <SectionTitle title="Cộng đồng" subtitle="Hỏi đáp, trao đổi và cùng nhau tiến bộ" />

        <div className="flex flex-wrap items-center justify-center gap-3">
          <select
            value={courseId}
            onChange={(e) => setCourseId(Number(e.target.value))}
            className="bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id} className="bg-slate-900">
                {c.title || `Khóa học ${c.id}`}
              </option>
            ))}
          </select>

          <Button variant="primary" onClick={() => setShowNewThread(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Tạo chủ đề
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 p-5 bg-white/5 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-[0.18em]">
              Chủ đề ({filteredThreads.length})
            </h3>
            <div className="flex items-center gap-2">
              {sortModes.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setSortMode(m.key)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition ${
                    sortMode === m.key
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {m.icon}
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm chủ đề..."
              className="w-full rounded-xl bg-slate-950/50 border border-white/10 pl-10 pr-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/40 focus:ring-1 focus:ring-amber-400/30"
            />
          </div>

          {loadingThreads ? (
            <div className="p-6 text-center text-slate-400">Đang tải...</div>
          ) : filteredThreads.length === 0 ? (
            <div className="p-6 text-center text-slate-400">
              <p className="font-semibold text-slate-300 mb-1">Chưa có chủ đề</p>
              <p className="text-sm">Hãy tạo chủ đề đầu tiên cho khóa học này.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredThreads.map((thread) => (
                <ThreadCard
                  key={thread.id}
                  thread={thread}
                  selected={selectedThread?.id === thread.id}
                  onSelect={() => fetchThreadDetail(thread.id)}
                />
              ))}
            </div>
          )}
        </Card>

        <div className="lg:col-span-2">
          {selectedThread ? (
            <div className="space-y-6">
              <Card className="p-6 bg-white/5 border border-white/10">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      {selectedThread.is_pinned && (
                        <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                          <Pin className="w-4 h-4" />
                          Ghim
                        </span>
                      )}
                      {selectedThread.is_locked && (
                        <span className="inline-flex items-center gap-1 text-xs text-rose-300">
                          <Lock className="w-4 h-4" />
                          Đã khóa
                        </span>
                      )}
                      {selectedThread.category && (
                        <span className="text-xs text-slate-400 border border-white/10 bg-white/5 rounded-full px-3 py-1">
                          {selectedThread.category}
                        </span>
                      )}
                    </div>

                    <h2 className="text-xl font-bold text-white leading-snug">{selectedThread.title}</h2>
                    <p className="text-slate-400 text-sm mt-1">
                      {selectedThread.author_name} • {formatShortDate(selectedThread.created_at)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 text-slate-200 whitespace-pre-wrap">{selectedThread.description}</div>
              </Card>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-[0.18em]">
                    Trả lời ({replies.length})
                  </h3>
                </div>

                {loadingThreadDetail ? (
                  <Card className="p-6 text-center text-slate-400 bg-white/5 border border-white/10">Đang tải...</Card>
                ) : replies.length === 0 ? (
                  <Card className="p-6 text-center text-slate-400 bg-white/5 border border-white/10">
                    Chưa có trả lời. Hãy là người đầu tiên!
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {replies.map((reply) => (
                      <ReplyCard key={reply.id} reply={reply} onLike={() => handleLikeReply(reply.id)} />
                    ))}
                  </div>
                )}
              </div>

              {!selectedThread.is_locked && (
                <Card className="p-6 bg-white/5 border border-white/10">
                  <form onSubmit={handleReply} className="space-y-3">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Viết trả lời của bạn..."
                      className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-amber-400"
                      rows="4"
                    />
                    <Button
                      variant="primary"
                      type="submit"
                      className="flex items-center gap-2"
                      disabled={!replyText.trim()}
                    >
                      <Send className="w-4 h-4" />
                      Gửi trả lời
                    </Button>
                  </form>
                </Card>
              )}
            </div>
          ) : (
            <Card className="p-12 text-center bg-white/5 border border-white/10">
              <MessageSquare className="w-12 h-12 mx-auto text-slate-600 mb-4" />
              <p className="text-slate-300 font-semibold">Chọn 1 chủ đề để xem nội dung</p>
              <p className="text-slate-400 text-sm mt-1">Bạn có thể tìm kiếm hoặc lọc theo “Mới nhất / Sôi nổi”.</p>
            </Card>
          )}
        </div>
      </div>

      {showNewThread && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl bg-[#061126] border border-white/10">
            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Tạo chủ đề mới</h2>
                <button onClick={() => setShowNewThread(false)} className="text-slate-400 hover:text-white text-2xl leading-none">
                  ×
                </button>
              </div>

              <form onSubmit={handleCreateThread} className="space-y-4">
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">Tiêu đề</label>
                  <input
                    type="text"
                    value={newThreadTitle}
                    onChange={(e) => setNewThreadTitle(e.target.value)}
                    placeholder="Ví dụ: Làm sao để giải bài này?"
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">Nội dung</label>
                  <textarea
                    value={newThreadContent}
                    onChange={(e) => setNewThreadContent(e.target.value)}
                    placeholder="Mô tả chi tiết câu hỏi hoặc chủ đề bạn muốn trao đổi..."
                    className="w-full bg-slate-950/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-amber-400"
                    rows="6"
                  />
                </div>

                <div className="flex gap-3">
                  <Button variant="primary" type="submit" className="flex-1" disabled={!newThreadTitle.trim() || !newThreadContent.trim()}>
                    Đăng chủ đề
                  </Button>
                  <Button variant="secondary" onClick={() => setShowNewThread(false)} className="flex-1">
                    Hủy
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function ThreadCard({ thread, selected, onSelect }) {
  const selectedStyle = selected ? 'bg-amber-400/10 border-amber-400/30' : 'bg-white/5 border-white/10 hover:bg-white/10';
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left rounded-2xl border p-4 transition ${selectedStyle}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-1 text-slate-500">
          <MessageSquare className="w-5 h-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {thread.is_pinned && <Pin className="w-4 h-4 text-amber-300" />}
                {thread.is_locked && <Lock className="w-4 h-4 text-rose-300" />}
                <p className="font-semibold text-white leading-snug line-clamp-2">{thread.title}</p>
              </div>
            </div>
          </div>

          <p className="text-slate-400 text-sm mt-2 line-clamp-2">{thread.description}</p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              {thread.author_name} • {formatShortDate(thread.created_at)}
            </span>
            <span className="text-slate-400">{thread.replies_count || 0} trả lời</span>
          </div>
        </div>
      </div>
    </button>
  );
}

function ReplyCard({ reply, onLike }) {
  return (
    <Card className="p-4 bg-white/5 border border-white/10">
      <div className="flex gap-4">
        <div className="w-10 h-10 rounded-full bg-amber-400/15 border border-amber-400/20 flex items-center justify-center flex-shrink-0">
          <span className="text-amber-300 font-bold text-sm">
            {reply.author_name?.charAt(0)?.toUpperCase() || '?'}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-2">
            <p className="font-semibold text-white">{reply.author_name}</p>
            <p className="text-slate-500 text-xs">{formatShortDate(reply.created_at)}</p>
          </div>

          <p className="text-slate-200 whitespace-pre-wrap">{reply.content}</p>

          <div className="mt-3 flex items-center gap-4">
            <button onClick={onLike} className="flex items-center gap-1 text-slate-400 hover:text-rose-300 transition">
              <Heart className="w-4 h-4" />
              <span className="text-xs">{reply.likes_count || 0}</span>
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
