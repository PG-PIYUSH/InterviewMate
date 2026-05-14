import { AnswerData, QuestionData, ScoreResponse } from "./types";

interface InterviewContentProps {
  isLoadingRedirect: boolean;
  callStatus: string;
  isFinished: boolean;
  questions: QuestionData[];
  currentIndex: number;
  isListening: boolean;
  currentTranscript: string;
  isCalling: boolean;
  startCall: () => void;
  moveToNextQuestion: () => void;
  stopInterview: () => void;
  isScoring: boolean;
  scoreData: ScoreResponse | null;
  answers: AnswerData[];
  onDownloadTranscript: () => void;
  onDownloadPDF: () => void;
  onBackToStart: () => void;
  getScoreColor: (score: number) => string;
}

export default function InterviewContent({
  isLoadingRedirect,
  callStatus,
  isFinished,
  questions,
  currentIndex,
  isListening,
  currentTranscript,
  isCalling,
  startCall,
  moveToNextQuestion,
  stopInterview,
  isScoring,
  scoreData,
  answers,
  onDownloadTranscript,
  onDownloadPDF,
  onBackToStart,
  getScoreColor,
}: InterviewContentProps) {
  return (
    <div style={{ padding: 28, fontFamily: "Inter, system-ui, sans-serif", position: "relative", minHeight: "100vh" }}>
      <style>{`
        .wrap{max-width:1100px;margin:0 auto}
        .box{border-radius:14px;padding:28px;background:#0b1220;color:#fff;min-height:240px;display:flex;flex-direction:column;justify-content:center;position:relative}
        .btn{padding:12px 16px;border-radius:12px;background:#111827;color:#fff;border:1px solid rgba(255,255,255,0.1);cursor:pointer;font-weight:700}
        .btn.secondary{background:transparent}
        .btn.primary{background:#2563eb; border:none;}
        .loader {
          border: 4px solid rgba(255,255,255,0.1);
          border-left-color: #3b82f6;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          animation: spin 1s linear infinite;
        }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

        .score-badge { display: inline-block; padding: 4px 8px; border-radius: 6px; font-weight: bold; font-size: 12px; color: #000; }
        .feedback-box { background: rgba(59, 130, 246, 0.1); border: 1px solid rgba(59, 130, 246, 0.2); border-radius: 8px; padding: 12px; margin-top: 10px; }
      `}</style>

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, #071032 0%, #071e3a 50%, #031028 100%)",
          zIndex: 0,
        }}
        aria-hidden
      />

      {isLoadingRedirect && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(11, 18, 32, 0.95)",
            zIndex: 999,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div className="loader"></div>
          <div style={{ color: "#fff", marginTop: 15, fontSize: 18 }}>Stopping Interview...</div>
        </div>
      )}

      <div className="wrap" style={{ position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
          <h2 style={{ margin: 0 }}>AI Voice Interview</h2>
          <div style={{ color: "#6b7280" }}>{callStatus}</div>
        </div>

        {!isFinished ? (
          <>
            <div style={{ display: "flex", gap: 20, marginBottom: 20 }}>
              <div className="box" style={{ flex: 1, alignItems: "center", textAlign: "center" }}>
                <div style={{ fontSize: 14, color: "#9ca3af", marginBottom: 10 }}>Interviewer</div>
                <div style={{ fontSize: 18, fontWeight: 600 }}>{questions[currentIndex]?.question || "..."}</div>
                {questions[currentIndex]?.suggested_points.length > 0 && (
                  <div
                    style={{
                      marginTop: 15,
                      fontSize: 13,
                      color: "#60a5fa",
                      background: "rgba(37,99,235,0.1)",
                      padding: "5px 10px",
                      borderRadius: 8,
                    }}
                  >
                    💡 Hint: {questions[currentIndex].suggested_points.join(", ")}
                  </div>
                )}
              </div>

              <div className="box" style={{ flex: 1, justifyContent: "flex-start" }}>
                <div style={{ display: "flex", justifyContent: "space-between", width: "100%", marginBottom: 10 }}>
                  <span style={{ color: "#9ca3af", fontSize: 14 }}>You</span>
                  <span style={{ fontSize: 12, color: isListening ? "#10b981" : "#ef4444" }}>
                    {isListening ? "● Listening" : "● Paused"}
                  </span>
                </div>
                <div
                  style={{
                    background: "rgba(0,0,0,0.3)",
                    padding: 15,
                    borderRadius: 8,
                    height: "100%",
                    width: "100%",
                    overflowY: "auto",
                  }}
                >
                  {currentTranscript || <span style={{ opacity: 0.4 }}>Speak now...</span>}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn" onClick={startCall} disabled={isCalling}>
                ▶ Start
              </button>
              <button className="btn secondary" onClick={moveToNextQuestion} disabled={!isCalling}>
                ⏭ Next (Skip)
              </button>
              <button className="btn secondary" onClick={stopInterview} disabled={!isCalling}>
                ⏹ Stop & Exit
              </button>
            </div>
          </>
        ) : (
          <div className="box" style={{ alignItems: "flex-start", justifyContent: "flex-start", height: "auto" }}>
            <h3 style={{ marginTop: 0 }}>Interview Results</h3>

            {isScoring ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: 20,
                  width: "100%",
                  justifyContent: "center",
                }}
              >
                <div className="loader"></div>
                <div>Analyzing your answers with AI...</div>
              </div>
            ) : scoreData ? (
              <div
                style={{
                  width: "100%",
                  background: "linear-gradient(90deg, #1e3a8a 0%, #1e40af 100%)",
                  borderRadius: 12,
                  padding: 20,
                  marginBottom: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-around",
                }}
              >
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 14, color: "#93c5fd" }}>Overall Score</div>
                  <div style={{ fontSize: 36, fontWeight: 800, color: "#fff" }}>{scoreData.summary.overallScore}/100</div>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: getScoreColor(scoreData.summary.overallScore),
                    }}
                  >
                    {scoreData.summary.performance}
                  </div>
                </div>

                <div style={{ height: 50, width: 1, background: "rgba(255,255,255,0.2)" }}></div>

                <div style={{ display: "flex", gap: 30 }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 24, fontWeight: 700 }}>{scoreData.averages.technical_accuracy}%</div>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>Technical</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 24, fontWeight: 700 }}>{scoreData.averages.communication_clarity}%</div>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>Clarity</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 24, fontWeight: 700 }}>{scoreData.averages.completeness}%</div>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>Completeness</div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: 10, color: "#ef4444" }}>Score generation failed or pending.</div>
            )}

            <div
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.05)",
                borderRadius: 8,
                padding: 20,
                marginTop: 10,
                maxHeight: 600,
                overflowY: "auto",
              }}
            >
              {answers.map((a, i) => {
                const result = scoreData?.scores.find((s) => s.questionIndex === i);
                const score = result?.scores;

                return (
                  <div
                    key={i}
                    style={{ marginBottom: 30, borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: 20 }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ color: "#60a5fa", fontWeight: 600, fontSize: 16 }}>
                        Q{i + 1}: {a.question}
                      </div>
                      {score && (
                        <span className="score-badge" style={{ background: getScoreColor(score.overall) }}>
                          Score: {score.overall}
                        </span>
                      )}
                    </div>

                    <div style={{ color: "#9ca3af", fontSize: 11, marginBottom: 8, marginTop: 4 }}>
                      Suggestions: {a.suggested_points.join(", ")}
                    </div>

                    <div style={{ color: "#e5e7eb", background: "rgba(0,0,0,0.2)", padding: 10, borderRadius: 6 }}>
                      <span style={{ opacity: 0.5, fontSize: 12, display: "block", marginBottom: 4 }}>Your Answer:</span>
                      {a.answer || "(No answer detected)"}
                    </div>

                    {score && (
                      <div className="feedback-box">
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#93c5fd", marginBottom: 5 }}>
                          AI Feedback:
                        </div>
                        <div style={{ fontSize: 13, lineHeight: 1.5, color: "#dbeafe" }}>{score.feedback}</div>
                        <div style={{ marginTop: 10, display: "flex", gap: 15, fontSize: 12, opacity: 0.8 }}>
                          <span>Tech: {score.technical_accuracy}%</span>
                          <span>Clarity: {score.communication_clarity}%</span>
                          <span>Complete: {score.completeness}%</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 20, display: "flex", gap: 12 }}>
              <button className="btn primary" onClick={onDownloadTranscript}>
                ⬇ Transcript (TXT)
              </button>
              <button className="btn primary" onClick={onDownloadPDF} disabled={isScoring}>
                📄 Download PDF (With Scores)
              </button>
              <button className="btn secondary" onClick={onBackToStart}>
                Back to Start
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
