import { useEffect, useMemo, useState } from "react";
import { apiUrl } from "../api";

export default function CodePracticePanel({ practice, lessonId }) {
  const starterCode = practice?.starterCode || practice?.starter_code || "";
  const expectedKeyword =
    practice?.expectedKeyword || practice?.expected_keyword || "";
  const testCases = practice?.testCases || practice?.test_cases || [];

  const [code, setCode] = useState(starterCode);
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    setCode(starterCode);
    setOutput("");
    setStatus("idle");
  }, [starterCode]);

  const normalizedCode = useMemo(() => code.replace(/\s/g, "").toLowerCase(), [code]);

  const runCode = async () => {
    if (!practice) return;

    const expected = expectedKeyword.replace(/\s/g, "").toLowerCase();

    if (!code.trim()) {
      setStatus("error");
      setOutput("Vui lòng nhập code trước khi chạy.");
      return;
    }

    if (lessonId) {
      const user = JSON.parse(localStorage.getItem("user") || "null");
      if (!user?.id) {
        setStatus("error");
        setOutput("Vui lòng đăng nhập để lưu kết quả thực hành.");
        return;
      }

      try {
        const response = await fetch(apiUrl(`practice/${lessonId}/check`), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.id, code }),
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || `HTTP ${response.status}`);
        }
        setStatus(data.passed ? "accepted" : "wrong");
        setOutput(data.message);
      } catch (error) {
        console.error("Loi luu ket qua thuc hanh:", error);
        setStatus("error");
        setOutput("Không thể kiểm tra và lưu kết quả. Vui lòng thử lại.");
      }
      return;
    }

    const passed = Boolean(expected && normalizedCode.includes(expected));
    if (passed) {
      setStatus("accepted");
      setOutput(
        testCases?.map(
          (test, index) =>
            `Test ${index + 1}\nInput: ${test.input || test.input_text}\nOutput: ${
              test.expected || test.expected_text
            }\nExpected: ${test.expected || test.expected_text}\nResult: Passed`
        ).join("\n\n") || "Accepted"
      );
    } else {
      setStatus("wrong");
      setOutput(
        testCases?.map(
          (test, index) =>
            `Test ${index + 1}\nInput: ${test.input || test.input_text}\nOutput: Sai kết quả\nExpected: ${
              test.expected || test.expected_text
            }\nResult: Failed`
        ).join("\n\n") || "Wrong Answer"
      );
    }
  };

  const resetCode = () => {
    setCode(starterCode);
    setOutput("");
    setStatus("idle");
  };

  if (!practice) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h3 className="text-lg font-semibold text-white">Thực hành code</h3>
        <p className="mt-3 text-slate-400">
          Bài học này chưa có phần thực hành.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-white">Thực hành code</h3>

        <div
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            status === "accepted"
              ? "bg-emerald-500/15 text-emerald-400"
              : status === "wrong"
              ? "bg-red-500/15 text-red-400"
              : status === "error"
              ? "bg-amber-500/15 text-amber-400"
              : "bg-white/10 text-slate-300"
          }`}
        >
          {status === "accepted"
            ? "Accepted"
            : status === "wrong"
            ? "Wrong Answer"
            : status === "error"
            ? "Error"
            : "Chưa chạy"}
        </div>
      </div>

      <div className="mt-5 grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-[#020617] p-3">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="min-h-[320px] w-full resize-none bg-transparent p-3 font-mono text-sm text-slate-200 outline-none"
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={runCode}
              className="rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-3 font-semibold text-white transition hover:scale-[1.03]"
            >
              Run Code
            </button>

            <button
              onClick={resetCode}
              className="rounded-lg border border-white/10 px-5 py-3 text-white transition hover:border-amber-400"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <h4 className="font-semibold text-white">Test cases</h4>

            <div className="mt-3 space-y-3">
              {testCases?.map((test, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-white/10 bg-white/5 p-3"
                >
                  <p className="text-sm text-slate-300">
                    <span className="font-medium text-white">
                      Test {index + 1}
                    </span>
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    Input: {test.input || test.input_text}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Expected: {test.expected || test.expected_text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <h4 className="font-semibold text-white">Output</h4>
            <pre className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">
              {output || "Chạy code để xem kết quả..."}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}