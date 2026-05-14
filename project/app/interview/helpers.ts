import {
  AnswerData,
  QuestionData,
  ScoreResponse,
  StoredMetadata,
  StoredUser,
} from "./types";

export const MAX_ANSWER_DURATION_MS = 60_000;
export const SILENCE_DURATION_MS = 4_000;

const QUESTION_INTROS = [
  "To help you answer, mention",
  "Consider discussing",
  "Include details about",
];

const parseStoredJson = <T,>(raw: string | null, fallback: T): T => {
  try {
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const getStoredUser = (): StoredUser => {
  if (typeof window === "undefined") return {};
  return parseStoredJson<StoredUser>(window.localStorage.getItem("user"), {});
};

export const getStoredMetadata = (): StoredMetadata => {
  if (typeof window === "undefined") return {};
  return parseStoredJson<StoredMetadata>(window.sessionStorage.getItem("metadata"), {});
};

export const getStoredQuestions = (): QuestionData[] => {
  if (typeof window === "undefined") return [];

  const parsed = parseStoredJson<any[]>(window.sessionStorage.getItem("aiInterviewQuestions"), []);
  if (!Array.isArray(parsed)) return [];

  return parsed.map((q: any) => ({
    question: typeof q === "string" ? q : q.question,
    suggested_points: Array.isArray(q?.suggested_points) ? q.suggested_points : [],
  }));
};

export function speakText(text: string, onEnd?: () => void) {
  try {
    if (!text) {
      onEnd?.();
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    utter.pitch = 1;
    utter.onend = () => onEnd?.();
    window.speechSynthesis.speak(utter);
    return utter;
  } catch (err) {
    console.warn("speakText error", err);
    onEnd?.();
    return null;
  }
}

export const getPromptedQuestionText = (qData: QuestionData): string => {
  if (!qData?.suggested_points?.length) return qData.question;

  const randomIntro = QUESTION_INTROS[Math.floor(Math.random() * QUESTION_INTROS.length)];
  const pointsString = qData.suggested_points.slice(0, 3).join(", ");
  return `${qData.question} ... ${randomIntro}: ${pointsString}.`;
};

const buildTranscript = (answers: AnswerData[], includeSuggestions: boolean): string =>
  answers
    .map((a, i) =>
      includeSuggestions
        ? `Q${i + 1}: ${a.question}\n(Suggested: ${a.suggested_points.join(", ")})\nA: ${a.answer || "(No answer recorded)"}\n----------------\n`
        : `Q${i + 1}: ${a.question}\nA: ${a.answer || "(No answer)"}\n\n`
    )
    .join("");

export const downloadTranscript = (answers: AnswerData[]) => {
  const blob = new Blob([buildTranscript(answers, false)], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `interview_${Date.now()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

export async function uploadTranscriptToServer(answers: AnswerData[]) {
  try {
    const file = new File([buildTranscript(answers, true)], `transcript_${Date.now()}.txt`, {
      type: "text/plain",
    });
    const formData = new FormData();
    formData.append("file", file);

    const user = getStoredUser();
    const metadata = getStoredMetadata();
    formData.append(
      "metadata",
      JSON.stringify({
        userId: user.id || null,
        userName: user.name || null,
        jobTitle: metadata.jobTitle || "unknown",
        timestamp: Date.now(),
      })
    );

    const res = await fetch("/api/ttsinterview/upload-transcript", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Upload failed");
    return true;
  } catch (error) {
    console.error("Error uploading transcript:", error);
    return false;
  }
}

export async function generatePDF(answers: AnswerData[], scoreData?: ScoreResponse | null) {
  try {
    const user = getStoredUser();
    const metadata = getStoredMetadata();

    const res = await fetch("/api/ttsinterview/generate-pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers,
        metadata: {
          userId: user.id || null,
          userName: user.name || null,
          jobTitle: metadata.jobTitle || "unknown",
          jobDescription: metadata.jobDescription || "SDE",
          timestamp: Date.now(),
        },
        scores: scoreData,
      }),
    });

    if (!res.ok) throw new Error("PDF generation failed");

    const data = await res.json();
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(data.htmlContent);
      printWindow.document.close();
      printWindow.onload = () => printWindow.print();
    }
    return true;
  } catch (error) {
    console.error("Error generating PDF:", error);
    return false;
  }
}

export const getScoreColor = (score: number) => {
  if (score >= 80) return "#10b981";
  if (score >= 60) return "#f59e0b";
  return "#ef4444";
};
