import { useEffect, useMemo, useState } from 'react';
import { Clock, CheckCircle, AlertCircle, TrendingUp, Play, ListChecks } from 'lucide-react';
import StatCard from '../../components/common/display/StatCard';
import Button from '../../components/common/display/Button';
import Card from '../../components/common/display/Card';
import SectionTitle from '../../components/common/display/SectionTitle';
import { apiUrl } from '../../api';

const getQuizStatus = (quiz) => {
  const now = new Date();
  const startDate = new Date(quiz.start_date);
  const endDate = new Date(quiz.end_date);

  if (now < startDate) return 'upcoming';
  if (now > endDate) return 'closed';
  return 'active';
};

const formatStatusVi = (status) => {
  if (status === 'active') return 'Đang mở';
  if (status === 'upcoming') return 'Sắp tới';
  return 'Đã đóng';
};

const mockQuizzes = [
  {
    id: 'mock-q-1',
    title: 'Kiểm tra nhanh: React Hooks',
    course_title: 'React cơ bản',
    description: 'Một bài kiểm tra ngắn để ôn lại useState, useEffect và tư duy tách component.',
    duration_minutes: 12,
    total_questions: 6,
    passing_score: 70,
    attempts_count: 1,
    best_score: 5,
    max_score: 6,
    start_date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    end_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 2).toISOString(),
    questions: [
      {
        id: 'q1',
        text: 'Trong React, useState dùng để làm gì?',
        options: [
          { id: 'a', text: 'Tạo state và cập nhật state trong function component', correct: true },
          { id: 'b', text: 'Gọi API thay cho fetch', correct: false },
          { id: 'c', text: 'Tối ưu render như memo', correct: false },
          { id: 'd', text: 'Điều hướng route', correct: false },
        ],
      },
      {
        id: 'q2',
        text: 'useEffect sẽ chạy khi nào nếu dependency array là []?',
        options: [
          { id: 'a', text: 'Sau mỗi lần render', correct: false },
          { id: 'b', text: 'Chỉ chạy 1 lần sau lần render đầu tiên', correct: true },
          { id: 'c', text: 'Chạy trước khi render', correct: false },
          { id: 'd', text: 'Chạy khi state thay đổi bất kỳ', correct: false },
        ],
      },
      {
        id: 'q3',
        text: 'Vì sao cần “cleanup” trong useEffect?',
        options: [
          { id: 'a', text: 'Để tăng FPS', correct: false },
          { id: 'b', text: 'Để tránh memory leak (unsubscribe, clearInterval, abort fetch...)', correct: true },
          { id: 'c', text: 'Để đổi theme', correct: false },
          { id: 'd', text: 'Để tránh re-render hoàn toàn', correct: false },
        ],
      },
      {
        id: 'q4',
        text: 'Khi nào nên “lift state up”?',
        options: [
          { id: 'a', text: 'Khi nhiều component cần chung một nguồn dữ liệu', correct: true },
          { id: 'b', text: 'Khi muốn dùng CSS module', correct: false },
          { id: 'c', text: 'Khi muốn render nhanh hơn', correct: false },
          { id: 'd', text: 'Khi component có ít props', correct: false },
        ],
      },
      {
        id: 'q5',
        text: 'Trong React, “key” trong list dùng để làm gì?',
        options: [
          { id: 'a', text: 'Giúp React nhận diện phần tử khi diff list để update đúng', correct: true },
          { id: 'b', text: 'Đổi màu UI', correct: false },
          { id: 'c', text: 'Bật strict mode', correct: false },
          { id: 'd', text: 'Tạo id trong database', correct: false },
        ],
      },
      {
        id: 'q6',
        text: 'Cách nào dưới đây là đúng để cập nhật state dựa trên state trước đó?',
        options: [
          { id: 'a', text: 'setCount(count + 1)', correct: false },
          { id: 'b', text: 'setCount((prev) => prev + 1)', correct: true },
          { id: 'c', text: 'count = count + 1', correct: false },
          { id: 'd', text: 'setCount(++count)', correct: false },
        ],
      },
    ],
  },
  {
    id: 'mock-q-2',
    title: 'JavaScript - Array Methods',
    course_title: 'JavaScript nâng cao',
    description: 'map/filter/reduce và các tình huống thường gặp.',
    duration_minutes: 18,
    total_questions: 5,
    passing_score: 60,
    attempts_count: 0,
    best_score: null,
    max_score: 5,
    start_date: new Date(Date.now() + 1000 * 60 * 60 * 6).toISOString(),
    end_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4).toISOString(),
    questions: [
      {
        id: 'q1',
        text: 'filter() trả về gì?',
        options: [
          { id: 'a', text: 'Một mảng mới gồm các phần tử thỏa điều kiện', correct: true },
          { id: 'b', text: 'Một số', correct: false },
          { id: 'c', text: 'Một object', correct: false },
          { id: 'd', text: 'Một promise', correct: false },
        ],
      },
      {
        id: 'q2',
        text: 'reduce() thường dùng để làm gì?',
        options: [
          { id: 'a', text: 'Tích lũy: sum, group, lookup map...', correct: true },
          { id: 'b', text: 'Tạo random', correct: false },
          { id: 'c', text: 'Chuyển string sang number', correct: false },
          { id: 'd', text: 'Đổi route', correct: false },
        ],
      },
    ],
  },
];

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [takeMode, setTakeMode] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const userId = user?.id;

  useEffect(() => {
    const fetchQuizzes = async () => {
      if (!userId) {
        setLoadError('Vui lòng đăng nhập để xem bài kiểm tra.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError('');
      try {
        const response = await fetch(apiUrl(`quizzes/student/${userId}`));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        setQuizzes(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error fetching quizzes:', error);
        setQuizzes(mockQuizzes);
        setLoadError('Không thể tải bài kiểm tra từ máy chủ; đang hiển thị dữ liệu minh họa.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, [userId]);

  const completedCount = quizzes.filter((q) => (q.attempts_count || 0) > 0).length;
  const activeCount = quizzes.filter((q) => getQuizStatus(q) === 'active').length;
  const avgScore =
    quizzes.length > 0
      ? Math.round(quizzes.reduce((sum, q) => sum + (q.best_score || 0), 0) / quizzes.length)
      : 0;

  const active = useMemo(() => quizzes.filter((q) => getQuizStatus(q) === 'active'), [quizzes]);
  const upcoming = useMemo(() => quizzes.filter((q) => getQuizStatus(q) === 'upcoming'), [quizzes]);
  const closed = useMemo(() => quizzes.filter((q) => getQuizStatus(q) === 'closed'), [quizzes]);

  return (
    <div className="min-h-screen bg-[#020617] text-white p-6">
      <div className="mb-10">
        <SectionTitle title="Bài kiểm tra" subtitle="Làm bài kiểm tra để củng cố kiến thức" />
      </div>

      {loadError && (
        <Card className="mb-6 border border-amber-400/20 bg-amber-400/5 p-4 text-amber-200">
          {loadError}
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard label="Tổng số" value={quizzes.length} icon={<AlertCircle className="w-8 h-8" />} />
        <StatCard label="Đã làm" value={completedCount} icon={<CheckCircle className="w-8 h-8" />} />
        <StatCard label="Đang mở" value={activeCount} icon={<Clock className="w-8 h-8" />} />
        <StatCard label="Điểm TB" value={`${avgScore}%`} icon={<TrendingUp className="w-8 h-8" />} />
      </div>

      {loading ? (
        <Card className="p-10 text-center text-slate-400">Đang tải dữ liệu...</Card>
      ) : (
        <div className="space-y-8">
          <QuizSection title="Đang mở" quizzes={active} emptyText="Hiện chưa có bài kiểm tra đang mở" onSelect={setSelectedQuiz} />
          <QuizSection title="Sắp tới" quizzes={upcoming} emptyText="Chưa có bài kiểm tra sắp tới" onSelect={setSelectedQuiz} disabled />
          <QuizSection title="Đã đóng" quizzes={closed} emptyText="Chưa có bài kiểm tra đã đóng" onSelect={setSelectedQuiz} disabled />
        </div>
      )}

      {selectedQuiz && (
        <QuizDetailModal
          quiz={selectedQuiz}
          takeMode={takeMode}
          onClose={() => {
            setSelectedQuiz(null);
            setTakeMode(false);
          }}
        />
      )}
    </div>
  );
}

function QuizSection({ title, quizzes, emptyText, onSelect, disabled }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-[0.18em] mb-3">{title}</h3>
      <div className="space-y-3">
        {quizzes.length === 0 ? (
          <Card className="p-6 text-center text-gray-400">{emptyText}</Card>
        ) : (
          quizzes.map((quiz) => <QuizCard key={quiz.id} quiz={quiz} onSelect={onSelect} disabled={disabled} />)
        )}
      </div>
    </div>
  );
}

function QuizCard({ quiz, onSelect, disabled }) {
  const status = getQuizStatus(quiz);
  const statusColor =
    status === 'active' ? 'bg-emerald-400/10 text-emerald-200 border-emerald-400/20' : status === 'upcoming' ? 'bg-sky-400/10 text-sky-200 border-sky-400/20' : 'bg-white/5 text-slate-200 border-white/10';

  return (
    <Card
      className={`p-6 border border-white/10 bg-white/5 ${!disabled ? 'hover:bg-white/10 transition cursor-pointer' : 'opacity-60'}`}
      onClick={() => !disabled && onSelect(quiz)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${statusColor}`}>
              {formatStatusVi(status)}
            </span>
            <span className="text-xs text-slate-400">{quiz.course_title}</span>
          </div>

          <h4 className="text-lg font-semibold text-white leading-snug line-clamp-2">{quiz.title}</h4>
          <p className="text-slate-400 text-sm mt-2 line-clamp-2">{quiz.description}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-300">
            <span className="inline-flex items-center gap-2 text-amber-300">
              <Clock className="w-4 h-4" />
              {quiz.duration_minutes} phút
            </span>
            <span className="inline-flex items-center gap-2 text-slate-300">
              <ListChecks className="w-4 h-4" />
              {quiz.total_questions} câu
            </span>
            <span className="text-slate-400">Đạt {quiz.passing_score}% để qua</span>
          </div>

          {quiz.best_score !== null && (
            <div className="mt-3 text-emerald-300 font-semibold">
              Điểm cao nhất: {quiz.best_score}/{quiz.max_score}
            </div>
          )}
        </div>

        {!disabled && (
          <Button
            variant="primary"
            size="sm"
            className="ml-2 flex items-center gap-2"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(quiz);
            }}
          >
            <Play className="w-4 h-4" />
            Bắt đầu
          </Button>
        )}
      </div>
    </Card>
  );
}

function QuizDetailModal({ quiz, takeMode, onClose }) {
  const [detail, setDetail] = useState(quiz);
  const mockQuestions = Array.isArray(quiz.questions) ? quiz.questions : [];
  const [submissionError, setSubmissionError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      if (String(quiz.id).startsWith('mock-')) {
        setDetail(quiz);
        return;
      }
      try {
        const response = await fetch(apiUrl(`quizzes/${quiz.id}/detail`));
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Khong the tai cau hoi');
        if (!active) return;
        setDetail({
          ...quiz,
          ...data.quiz,
          questions: (data.questions || []).map((question) => ({
            id: question.id,
            text: question.question_text,
            options: (question.options || []).map((option) => ({
              id: option.id,
              text: option.option_text,
              correct: Boolean(option.is_correct),
            })),
          })),
        });
      } catch (error) {
        console.error('Loi tai chi tiet quiz:', error);
        if (active) setSubmissionError(error.message);
      }
    }
    loadDetail();
    return () => {
      active = false;
    };
  }, [quiz]);

  const questions = Array.isArray(detail.questions) ? detail.questions : mockQuestions;
  const [mode, setMode] = useState(takeMode ? 'take' : 'preview'); // preview | take | result
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState(() => ({})); // { [questionId]: optionId }
  const [result, setResult] = useState(null); // { score, maxScore, correctCount }

  useEffect(() => {
    setMode(takeMode ? 'take' : 'preview');
    setCurrentIndex(0);
    setAnswers({});
    setResult(null);
    setSubmissionError('');
  }, [quiz.id, takeMode]);

  const canTake = questions.length > 0 && questions.every((q) => Array.isArray(q.options) && q.options.length > 0);
  const currentQuestion = questions[currentIndex];

  const handleSubmit = async () => {
    if (!canTake) return;
    setSubmissionError('');
    let correctCount = 0;
    for (const q of questions) {
      const selected = answers[q.id];
      const correct = q.options.find((o) => o.correct)?.id;
      if (selected && correct && selected === correct) correctCount += 1;
    }
    const score = correctCount;

    if (!String(quiz.id).startsWith('mock-')) {
      try {
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        if (!user?.id) throw new Error('Vui long dang nhap lai truoc khi nop bai');

        const startResponse = await fetch(apiUrl(`quizzes/${quiz.id}/student/${user.id}/start`), {
          method: 'POST',
        });
        const startData = await startResponse.json();
        if (!startResponse.ok || !startData.attempt?.id) {
          throw new Error(startData.error || 'Khong the bat dau luot lam bai');
        }

        const submitResponse = await fetch(apiUrl(`quizzes/${startData.attempt.id}/submit`), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            answers: questions.map((question) => ({
              question_id: question.id,
              selected_option_id: answers[question.id],
            })),
          }),
        });
        const submitData = await submitResponse.json();
        if (!submitResponse.ok) {
          throw new Error(submitData.error || 'Khong the luu ket qua bai kiem tra');
        }
      } catch (error) {
        console.error('Loi luu ket qua quiz:', error);
        setSubmissionError(error.message);
        return;
      }
    }

    setResult({ score, maxScore: questions.length, correctCount });
    setMode('result');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl bg-[#061126] border border-white/10">
        <div className="p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">{quiz.title}</h2>
              <p className="text-slate-400 text-sm mt-1">{quiz.course_title}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none">
              ×
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <InfoBox label="Thời lượng" value={`${quiz.duration_minutes} phút`} />
            <InfoBox label="Số câu" value={`${quiz.total_questions}`} />
            <InfoBox label="Điểm qua" value={`${quiz.passing_score}%`} />
          </div>

          <Card className="p-4 bg-white/5 border border-white/10 mb-6">
            <p className="text-slate-200">{quiz.description}</p>
          </Card>

          {submissionError && (
            <p className="mb-4 rounded-xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-300">
              {submissionError}
            </p>
          )}

          {mode === 'preview' && (
            <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-1">
              {questions.length === 0 ? (
                <Card className="p-6 text-center text-slate-400 bg-white/5 border border-white/10">
                  Chưa có dữ liệu câu hỏi cho bài kiểm tra này.
                </Card>
              ) : (
                questions.map((q, idx) => (
                  <Card key={q.id} className="p-5 bg-white/5 border border-white/10">
                    <p className="text-slate-300 text-xs uppercase tracking-[0.18em] mb-2">Câu {idx + 1}</p>
                    <p className="text-white font-semibold mb-3">{q.text}</p>
                    <div className="space-y-2">
                      {q.options.map((opt) => (
                        <div key={opt.id} className="flex items-start gap-3 p-3 rounded-xl border border-white/10 bg-slate-950/40">
                          <div className="mt-1 h-4 w-4 rounded-full border border-white/20" />
                          <span className="text-slate-200">{opt.text}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}

          {mode === 'take' && (
            <div className="space-y-4">
              {!canTake ? (
                <Card className="p-6 text-center text-slate-400 bg-white/5 border border-white/10">
                  Bài kiểm tra này chưa có dữ liệu câu hỏi đầy đủ để làm.
                </Card>
              ) : (
                <Card className="p-5 bg-white/5 border border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-slate-300 text-xs uppercase tracking-[0.18em]">
                      Câu {currentIndex + 1}/{questions.length}
                    </p>
                    <p className="text-xs text-slate-400">Chọn 1 đáp án</p>
                  </div>
                  <p className="text-white font-semibold mb-4">{currentQuestion.text}</p>
                  <div className="space-y-2">
                    {currentQuestion.options.map((opt) => {
                      const checked = answers[currentQuestion.id] === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`flex items-start gap-3 p-3 rounded-xl border transition cursor-pointer ${
                            checked ? 'border-amber-400/40 bg-amber-400/10' : 'border-white/10 bg-slate-950/40 hover:bg-white/5'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q-${currentQuestion.id}`}
                            checked={checked}
                            onChange={() => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt.id }))}
                            className="mt-1"
                          />
                          <span className="text-slate-200">{opt.text}</span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="mt-5 flex gap-3">
                    <Button variant="secondary" disabled={currentIndex === 0} onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}>
                      Trước
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={currentIndex >= questions.length - 1}
                      onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                    >
                      Tiếp
                    </Button>
                    <div className="flex-1" />
                    <Button
                      variant="primary"
                      disabled={Object.keys(answers).length < questions.length}
                      onClick={handleSubmit}
                    >
                      Nộp bài
                    </Button>
                  </div>
                </Card>
              )}
            </div>
          )}

          {mode === 'result' && result && (
            <div className="space-y-4">
              <Card className="p-6 bg-white/5 border border-white/10">
                <p className="text-slate-300 text-xs uppercase tracking-[0.18em] mb-2">Kết quả</p>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-white text-3xl font-bold">
                      {result.correctCount}/{result.maxScore}
                    </p>
                    <p className="text-slate-400 text-sm mt-1">Số câu đúng</p>
                  </div>
                  <div className="text-right">
                    <p className="text-amber-300 text-3xl font-bold">
                      {Math.round((result.correctCount / result.maxScore) * 100)}%
                    </p>
                    <p className="text-slate-400 text-sm mt-1">Tỷ lệ đúng</p>
                  </div>
                </div>

                <div className="mt-4 text-sm text-slate-300">
                  {Math.round((result.correctCount / result.maxScore) * 100) >= quiz.passing_score ? (
                    <span className="text-emerald-300 font-semibold">Đạt</span>
                  ) : (
                    <span className="text-rose-300 font-semibold">Chưa đạt</span>
                  )}{' '}
                  (mốc qua bài: {quiz.passing_score}%)
                </div>
              </Card>

              <Card className="p-5 bg-white/5 border border-white/10">
                <p className="text-slate-300 text-xs uppercase tracking-[0.18em] mb-3">Đáp án đúng</p>
                <div className="space-y-3 max-h-[35vh] overflow-y-auto pr-1">
                  {questions.map((q, idx) => {
                    const correct = q.options.find((o) => o.correct);
                    const selected = q.options.find((o) => o.id === answers[q.id]);
                    const ok = selected && correct && selected.id === correct.id;
                    return (
                      <div key={q.id} className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
                        <p className="text-slate-400 text-xs mb-1">Câu {idx + 1}</p>
                        <p className="text-white font-semibold mb-2">{q.text}</p>
                        <p className={`text-sm ${ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                          Bạn chọn: {selected ? selected.text : 'Chưa chọn'}
                        </p>
                        <p className="text-sm text-amber-300 mt-1">Đúng: {correct ? correct.text : '—'}</p>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            {mode !== 'take' && (
              <Button
                variant="primary"
                className="flex-1 flex items-center justify-center gap-2"
                disabled={!canTake}
                onClick={() => setMode('take')}
              >
                <Play className="w-4 h-4" />
                Bắt đầu làm bài
              </Button>
            )}
            {mode === 'result' && (
              <Button variant="secondary" className="flex-1" onClick={() => setMode('preview')}>
                Xem lại câu hỏi
              </Button>
            )}
            <Button variant="secondary" onClick={onClose} className="flex-1">
              Đóng
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function InfoBox({ label, value }) {
  return (
    <Card className="p-4 bg-white/5 border border-white/10">
      <p className="text-slate-400 text-xs">{label}</p>
      <p className="text-white font-semibold mt-1">{value}</p>
    </Card>
  );
}
