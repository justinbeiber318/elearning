const { spawn } = require("child_process");
const path = require("path");

function cleanExecutablePath(value) {
  if (!value) return "";
  return String(value).trim().replace(/^["']|["']$/g, "");
}

function getPythonCandidates() {
  const fromEnv = cleanExecutablePath(process.env.PYTHON_EXECUTABLE);

  if (fromEnv) {
    return [fromEnv];
  }

  if (process.platform === "win32") {
    return ["py", "python", "python3"];
  }

  return ["python3", "python"];
}

function normalizeProbability(value) {
  let probability = Number(value);

  if (!Number.isFinite(probability)) {
    probability = 0;
  }

  if (probability > 1) {
    probability = probability / 100;
  }

  return Math.max(0, Math.min(1, probability));
}

function normalizePrediction(value, probability) {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    return value === 1;
  }

  if (typeof value === "string") {
    const text = value.toLowerCase().trim();

    if (
      text === "true" ||
      text === "1" ||
      text.includes("cao") ||
      text.includes("high")
    ) {
      return true;
    }

    if (
      text === "false" ||
      text === "0" ||
      text.includes("thap") ||
      text.includes("low")
    ) {
      return false;
    }
  }

  return probability >= 0.6;
}

function parsePythonResult(stdout, stderr) {
  const raw = stdout.trim();

  if (!raw) {
    throw new Error(`Python khong tra stdout. stderr="${stderr.trim()}"`);
  }

  const parsed = JSON.parse(raw);

  const rawProbability =
    parsed.ml_probability_high_risk_7d ??
    parsed.probability_high_risk_7d ??
    parsed.probability ??
    parsed.score ??
    0;

  const probability = normalizeProbability(rawProbability);

  // QUAN TRỌNG: xác suất >= 0.6 thì ép high risk
  const prediction = probability >= 0.6;

  const riskScore = Number(parsed.risk_score || parsed.current_risk_score || 0);
  const inactiveDays = Number(parsed.inactive_days || 0);
  const login7d = Number(parsed.login_7d || 0);
  const session7d = Number(parsed.session_7d || 0);
  const completionRate = Number(parsed.completion_rate || 0);
  const failedCount = Number(parsed.failed_count || 0);

  let reasons = Array.isArray(parsed.ai_reasons)
    ? parsed.ai_reasons
    : Array.isArray(parsed.reasons)
    ? parsed.reasons
    : [];

  // Nếu model không trả reasons thì tự sinh lý do từ features/model output
  if (!reasons.length) {
    if (probability >= 0.6) reasons.push("AI dự đoán nguy cơ cao trong 7 ngày tới");
    if (riskScore >= 60) reasons.push("Điểm rủi ro hiện tại cao");
    if (inactiveDays >= 7) reasons.push(`Không hoạt động ${inactiveDays} ngày`);
    if (login7d === 0) reasons.push("Không đăng nhập trong 7 ngày gần đây");
    if (session7d === 0) reasons.push("Không có phiên học trong 7 ngày gần đây");
    if (completionRate > 0 && completionRate < 40) reasons.push("Tỷ lệ hoàn thành bài thấp");
    if (failedCount >= 3) reasons.push("Có nhiều bài làm chưa đạt");

    if (!reasons.length) {
      reasons.push("Model không trả lý do chi tiết");
    }
  }

  return {
    ...parsed,

    ml_prediction_high_risk_7d: prediction,
    ml_probability_high_risk_7d: Number(probability.toFixed(4)),

    ai_prediction_7d: prediction ? "Có nguy cơ cao" : "Ít nguy cơ cao",
    ai_probability_7d: Number((probability * 100).toFixed(1)),
    ai_reasons: reasons,
    ai_reason_text: reasons.join(", "),
    ai_source: "ml-model",
  };
}

function runPythonPredict(pythonExecutable, scriptPath, aiDir, featurePayload) {
  return new Promise((resolve, reject) => {
    const py = spawn(pythonExecutable, [scriptPath], {
      cwd: aiDir,
      windowsHide: true,
      shell: false,
    });

    let stdout = "";
    let stderr = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;

      settled = true;
      py.kill("SIGKILL");

      reject(
        new Error(
          `Python predict timeout sau 15s bang command "${pythonExecutable}"`
        )
      );
    }, 15000);

    py.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    py.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    py.on("error", (error) => {
      if (settled) return;

      settled = true;
      clearTimeout(timer);

      reject(
        new Error(
          `Khong spawn duoc Python command "${pythonExecutable}": ${error.message}`
        )
      );
    });

    py.on("close", (code) => {
      if (settled) return;

      settled = true;
      clearTimeout(timer);

      if (code !== 0) {
        return reject(
          new Error(
            `Python command "${pythonExecutable}" exited ${code}. stderr: ${
              stderr.trim() || "(empty)"
            }`
          )
        );
      }

      try {
        const result = parsePythonResult(stdout, stderr);
        resolve(result);
      } catch (error) {
        reject(
          new Error(
            `Khong parse duoc JSON tu Python command "${pythonExecutable}". stdout="${stdout.trim()}" stderr="${stderr.trim()}". ${error.message}`
          )
        );
      }
    });

    py.stdin.write(JSON.stringify(featurePayload || {}));
    py.stdin.end();
  });
}

async function predictHighRisk7d(featurePayload) {
  const aiDir = path.resolve(__dirname, "../../ai");
  const scriptPath = path.resolve(aiDir, "predict_risk.py");
  const candidates = getPythonCandidates();

  let lastError = null;

  for (const pythonExecutable of candidates) {
    try {
      return await runPythonPredict(
        pythonExecutable,
        scriptPath,
        aiDir,
        featurePayload
      );
    } catch (error) {
      lastError = error;

      const message = error.message || "";

      const shouldTryNext =
        message.includes("ENOENT") ||
        message.includes("Khong spawn duoc Python") ||
        message.includes("not recognized") ||
        message.includes("not found");

      if (!shouldTryNext) {
        throw error;
      }
    }
  }

  throw lastError || new Error("Khong tim thay Python executable phu hop");
}

module.exports = {
  predictHighRisk7d,
};