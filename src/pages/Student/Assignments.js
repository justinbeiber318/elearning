import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle,
  Download,
  FileText,
  Filter,
  Link2,
  Search,
  Upload,
} from 'lucide-react';
import StatCard from '../../components/common/display/StatCard';
import Button from '../../components/common/display/Button';
import Card from '../../components/common/display/Card';
import SectionTitle from '../../components/common/display/SectionTitle';
import { apiUrl } from '../../api';

const statusOrder = ['Quá hạn', 'Chưa nộp', 'Đã nộp', 'Đã chấm'];

const getAssignmentStatus = (assignment) => {
  if (assignment.submission_status === 'graded') return 'Đã chấm';
  if (assignment.submission_status === 'submitted') return 'Đã nộp';
  const dueDate = new Date(assignment.due_date);
  if (dueDate < new Date()) return 'Quá hạn';
  return 'Chưa nộp';
};

const getStatusPill = (status) => {
  switch (status) {
    case 'Đã chấm':
      return 'bg-emerald-400/10 text-emerald-200 border-emerald-400/20';
    case 'Đã nộp':
      return 'bg-sky-400/10 text-sky-200 border-sky-400/20';
    case 'Chưa nộp':
      return 'bg-amber-400/10 text-amber-200 border-amber-400/20';
    case 'Quá hạn':
      return 'bg-rose-400/10 text-rose-200 border-rose-400/20';
    default:
      return 'bg-white/5 text-slate-200 border-white/10';
  }
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

const formatDateTime = (iso) => new Date(iso).toLocaleString('vi-VN');

const daysLeftText = (iso) => {
  const now = new Date();
  const target = new Date(iso);
  const diff = target - now;
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Hôm nay';
  if (days === 1) return 'Ngày mai';
  if (days < 0) return `Trễ ${Math.abs(days)} ngày`;
  return `Còn ${days} ngày`;
};

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const userId = user?.id;

  useEffect(() => {
    const fetchAssignments = async () => {
      setError('');
      if (!userId) {
        setError('Vui lòng đăng nhập để xem bài tập.');
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(apiUrl(`assignments/student/${userId}`));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        setAssignments(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error fetching assignments:', error);
        setError('Không thể tải bài tập. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [userId]);

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    return assignments
      .map((a) => ({ ...a, _status: getAssignmentStatus(a) }))
      .filter((a) => (statusFilter === 'Tất cả' ? true : a._status === statusFilter))
      .filter((a) => {
        if (!normalizedQuery) return true;
        const haystack = `${a.title} ${a.course_title} ${a.description}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      })
      .sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
  }, [assignments, normalizedQuery, statusFilter]);

  const grouped = useMemo(() => {
    const groups = new Map();
    for (const status of statusOrder) groups.set(status, []);
    for (const item of filtered) groups.get(item._status)?.push(item);
    return groups;
  }, [filtered]);

  const pendingCount = assignments.filter((a) => getAssignmentStatus(a) === 'Chưa nộp').length;
  const submittedCount = assignments.filter((a) => a.submission_status === 'submitted' || a.submission_status === 'graded')
    .length;
  const gradedCount = assignments.filter((a) => a.submission_status === 'graded').length;

  const filterOptions = ['Tất cả', ...statusOrder];

  return (
    <div className="min-h-screen bg-[#020617] text-white p-6">
      <div className="mb-8">
        <SectionTitle title="Bài tập" subtitle="Theo dõi hạn nộp, trạng thái và kết quả chấm" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatCard label="Tổng bài tập" value={assignments.length} icon={<BookOpen className="w-8 h-8" />} />
        <StatCard label="Chưa nộp" value={pendingCount} icon={<AlertCircle className="w-8 h-8" />} />
        <StatCard label="Đã nộp" value={submittedCount} icon={<FileText className="w-8 h-8" />} />
        <StatCard label="Đã chấm" value={gradedCount} icon={<CheckCircle className="w-8 h-8" />} />
      </div>

      <Card className="p-5 mb-8 bg-white/5 border border-white/10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-full lg:w-[420px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm theo tên bài tập, khóa học, mô tả..."
                className="w-full rounded-xl bg-slate-950/50 border border-white/10 pl-10 pr-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/40 focus:ring-1 focus:ring-amber-400/30"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 text-xs text-slate-400 px-3">
              <Filter className="w-4 h-4" />
              Lọc
            </span>
            {filterOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setStatusFilter(opt)}
                className={`rounded-full px-4 py-2 text-xs font-medium border transition ${
                  statusFilter === opt
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {error ? (
        <Card className="p-6 border border-rose-400/20 bg-rose-400/5 text-rose-200">{error}</Card>
      ) : loading ? (
        <Card className="p-10 text-center text-slate-400">Đang tải dữ liệu...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-slate-300 font-semibold mb-1">Không có bài tập phù hợp</p>
          <p className="text-slate-400 text-sm">Thử đổi bộ lọc hoặc từ khóa tìm kiếm.</p>
        </Card>
      ) : (
        <div className="space-y-8">
          {statusOrder.map((status) => {
            const list = grouped.get(status) || [];
            if (list.length === 0) return null;
            return (
              <div key={status}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-[0.18em]">{status}</h3>
                  <span className="text-xs text-slate-500">{list.length} mục</span>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  {list.map((assignment) => (
                    <AssignmentCard key={assignment.id} assignment={assignment} onOpen={() => setSelectedAssignment(assignment)} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedAssignment && (
        <AssignmentDrawer
          assignment={selectedAssignment}
          userId={userId}
          onSubmitted={(submission) => {
            setAssignments((current) =>
              current.map((item) =>
                item.id === selectedAssignment.id
                  ? { ...item, submission_status: 'submitted', submitted_at: submission.submitted_at }
                  : item
              )
            );
            setSelectedAssignment(null);
          }}
          onClose={() => setSelectedAssignment(null)}
        />
      )}
    </div>
  );
}

function AssignmentCard({ assignment, onOpen }) {
  const status = assignment._status || getAssignmentStatus(assignment);
  const due = assignment.due_date;
  const dueText = formatDate(due);
  const hint = daysLeftText(due);

  return (
    <Card className="relative overflow-hidden border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.10),transparent_40%)]" />

      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${getStatusPill(status)}`}>
                {status}
              </span>
              <span className="text-xs text-slate-400">{hint}</span>
            </div>

            <h4 className="text-lg font-semibold text-white leading-snug line-clamp-2">{assignment.title}</h4>
            <p className="text-slate-400 text-sm mt-1 line-clamp-1">{assignment.course_title}</p>
          </div>

          <Button variant="secondary" size="sm" onClick={onOpen}>
            Xem
          </Button>
        </div>

        <p className="text-slate-300 text-sm mt-3 line-clamp-2">{assignment.description}</p>

        <div className="mt-4 flex items-center justify-between text-sm">
          <div className="inline-flex items-center gap-2 text-amber-300">
            <CalendarIcon className="w-4 h-4" />
            <span>Hạn nộp: {dueText}</span>
          </div>

          {assignment.score !== null && (
            <span className="text-emerald-300 font-semibold">
              Điểm: {assignment.score}/{assignment.max_score}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

function AssignmentDrawer({ assignment, userId, onSubmitted, onClose }) {
  const status = getAssignmentStatus(assignment);
  const [submitType, setSubmitType] = useState('file'); // file | link | text
  const [submitLink, setSubmitLink] = useState('');
  const [submitText, setSubmitText] = useState('');
  const [submitNote, setSubmitNote] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit =
    (submitType === 'file' && !!selectedFile) ||
    (submitType === 'link' && !!submitLink.trim()) ||
    (submitType === 'text' && !!submitText.trim());

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="absolute right-0 top-0 h-full w-full max-w-xl bg-[#061126] border-l border-white/10 shadow-2xl">
        <div className="p-6 border-b border-white/10">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${getStatusPill(status)}`}>
                  {status}
                </span>
                <span className="text-xs text-slate-400">Hạn: {formatDate(assignment.due_date)}</span>
              </div>
              <h2 className="text-xl font-bold text-white leading-snug">{assignment.title}</h2>
              <p className="text-slate-400 text-sm mt-1">{assignment.course_title}</p>
            </div>

            <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none">
              ×
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto h-[calc(100%-84px)]">
          <Card className="p-4 bg-white/5 border border-white/10">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-2">Tóm tắt</p>
            <p className="text-slate-200">{assignment.description}</p>
          </Card>

          <Card className="p-4 bg-white/5 border border-white/10">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-2">Hướng dẫn</p>
            <p className="text-slate-200 whitespace-pre-wrap">{assignment.instructions}</p>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4 bg-white/5 border border-white/10">
              <p className="text-slate-400 text-xs">Hạn nộp</p>
              <p className="text-white font-semibold mt-1">{formatDateTime(assignment.due_date)}</p>
            </Card>
            <Card className="p-4 bg-white/5 border border-white/10">
              <p className="text-slate-400 text-xs">Điểm tối đa</p>
              <p className="text-white font-semibold mt-1">{assignment.max_score} điểm</p>
            </Card>
          </div>

          {assignment.submission_status && (
            <Card className="p-4 bg-white/5 border border-white/10">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-2">Bài nộp của bạn</p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Thời gian nộp</span>
                  <span className="text-slate-200">{assignment.submitted_at ? formatDateTime(assignment.submitted_at) : '—'}</span>
                </div>
                {assignment.score !== null && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Điểm</span>
                    <span className="text-emerald-300 font-semibold">
                      {assignment.score}/{assignment.max_score}
                    </span>
                  </div>
                )}
                {assignment.feedback && (
                  <div className="pt-2 border-t border-white/10">
                    <p className="text-slate-400 text-xs mb-1">Nhận xét</p>
                    <p className="text-slate-200 whitespace-pre-wrap">{assignment.feedback}</p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {!assignment.submission_status && (
            <Card className="p-4 bg-white/5 border border-white/10">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-3">Nộp bài</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {[
                  { key: 'file', label: 'Tải tệp', icon: <Upload className="w-4 h-4" /> },
                  { key: 'link', label: 'Link', icon: <Link2 className="w-4 h-4" /> },
                  { key: 'text', label: 'Văn bản', icon: <FileText className="w-4 h-4" /> },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSubmitType(opt.key)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition ${
                      submitType === opt.key
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>

              {submitType === 'file' && (
                <div className="space-y-2">
                  <p className="text-slate-400 text-sm">Chọn tệp để nộp (PDF, Word, Excel, PowerPoint, ảnh, zip).</p>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.png,.jpg,.jpeg"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-slate-200 file:mr-4 file:rounded-lg file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-slate-200 hover:file:bg-white/15"
                  />
                  {selectedFile && (
                    <p className="text-xs text-slate-400">
                      Đã chọn: <span className="text-slate-200">{selectedFile.name}</span>
                    </p>
                  )}
                </div>
              )}

              {submitType === 'link' && (
                <div className="space-y-2">
                  <p className="text-slate-400 text-sm">Dán link bài làm (Google Drive, GitHub, OneDrive...).</p>
                  <input
                    value={submitLink}
                    onChange={(e) => setSubmitLink(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl bg-slate-950/50 border border-white/10 px-4 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/40 focus:ring-1 focus:ring-amber-400/30"
                  />
                </div>
              )}

              {submitType === 'text' && (
                <div className="space-y-2">
                  <p className="text-slate-400 text-sm">Nhập bài làm dạng văn bản.</p>
                  <textarea
                    value={submitText}
                    onChange={(e) => setSubmitText(e.target.value)}
                    placeholder="Nội dung bài làm..."
                    rows={6}
                    className="w-full rounded-xl bg-slate-950/50 border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/40 focus:ring-1 focus:ring-amber-400/30 resize-none"
                  />
                </div>
              )}

              <div className="mt-4 space-y-2">
                <p className="text-slate-400 text-sm">Ghi chú cho mentor (tuỳ chọn).</p>
                <textarea
                  value={submitNote}
                  onChange={(e) => setSubmitNote(e.target.value)}
                  placeholder="Ví dụ: em chưa kịp hoàn thiện phần 3..."
                  rows={3}
                  className="w-full rounded-xl bg-slate-950/50 border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400/40 focus:ring-1 focus:ring-amber-400/30 resize-none"
                />
              </div>
            </Card>
          )}

          <div className="flex gap-3">
            {!assignment.submission_status && (
              <Button
                variant="primary"
                className="flex-1"
                disabled={!canSubmit || submitting || !userId}
                onClick={async () => {
                  setSubmitting(true);
                  try {
                    const formData = new FormData();
                    formData.append('submission_notes', submitNote);
                    if (submitType === 'file' && selectedFile) {
                      formData.append('file', selectedFile);
                    } else if (submitType === 'link') {
                      formData.append('submitted_file_url', submitLink);
                    } else {
                      formData.append('submitted_code', submitText);
                    }

                    const response = await fetch(
                      apiUrl(`assignments/${assignment.id}/student/${userId}/submit`),
                      { method: 'POST', body: formData }
                    );
                    const data = await response.json();
                    if (!response.ok) throw new Error(data.error || data.message || 'Khong the nop bai');
                    onSubmitted(data.submission || { submitted_at: new Date().toISOString() });
                  } catch (error) {
                    console.error('Loi nop bai:', error);
                    alert(error.message);
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {submitting ? 'Dang nop...' : 'Nop bai'}
              </Button>
            )}
            {assignment.file_url && (
              <Button variant="secondary" className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Tải tệp
              </Button>
            )}
            <Button variant="secondary" onClick={onClose} className="flex-1">
              Đóng
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

