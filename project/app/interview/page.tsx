"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import InterviewContent from "./interview-content";
import {
  MAX_ANSWER_DURATION_MS,
  SILENCE_DURATION_MS,
  downloadTranscript,
  generatePDF,
  getPromptedQuestionText,
  getScoreColor,
  getStoredMetadata,
  getStoredQuestions,
  getStoredUser,
  speakText,
  uploadTranscriptToServer,
} from "./helpers";
import { AnswerData, QuestionData, ScoreResponse } from "./types";

export default function InterviewPage() {
  const router = useRouter();

  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [answers, setAnswers] = useState<AnswerData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCalling, setIsCalling] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [callStatus, setCallStatus] = useState("Status: Idle");
  const [isLoadingRedirect, setIsLoadingRedirect] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isScoring, setIsScoring] = useState(false);
  const [scoreData, setScoreData] = useState<ScoreResponse | null>(null);

  const recognitionRef = useRef<any>(null);
  const hardLimitTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isInterviewActiveRef = useRef(false);
  const moveToNextQuestionRef = useRef<() => void>(() => {});

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        setIsListening(false);
      } catch {}
    }
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (hardLimitTimeoutRef.current) clearTimeout(hardLimitTimeoutRef.current);
  };

  const startListening = () => {
    if (recognitionRef.current) {
      try {
        setCurrentTranscript("");
        recognitionRef.current.start();
        setIsListening(true);
      } catch {}
    }
  };

  const moveToNextQuestion = () => {
    stopListening();
    setAnswers((prev) => [
      ...prev,
      {
        questionIndex: currentIndex,
        question: questions[currentIndex].question,
        suggested_points: questions[currentIndex].suggested_points,
        answer: currentTranscript,
        timestamp: Date.now(),
      },
    ]);
    setCurrentIndex((prev) => prev + 1);
  };

  const finishInterview = async () => {
    stopListening();
    setIsCalling(false);
    isInterviewActiveRef.current = false;
    window.speechSynthesis.cancel();
    setCallStatus("Interview Finished. Processing...");
    setTimeout(() => setIsFinished(true), 500);
  };

  const handleAskQuestion = (index: number) => {
    const qData = questions[index];
    setCallStatus(`Asking Question ${index + 1}/${questions.length}...`);
    stopListening();

    speakText(getPromptedQuestionText(qData), () => {
      if (!isInterviewActiveRef.current) return;

      setCallStatus("Listening...");
      startListening();

      if (hardLimitTimeoutRef.current) clearTimeout(hardLimitTimeoutRef.current);
      hardLimitTimeoutRef.current = setTimeout(moveToNextQuestion, MAX_ANSWER_DURATION_MS);
    });
  };

  const fetchScores = async (recordedAnswers: AnswerData[]) => {
    setIsScoring(true);
    try {
      const token = getStoredUser().token || null;
      const metadata = getStoredMetadata();
      const res = await fetch("/api/ttsinterview/score-answers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ answers: recordedAnswers, metadata }),
      });

      if (!res.ok) throw new Error("Scoring failed");

      const data: ScoreResponse = await res.json();
      if (data.analyticsSaved === false) {
        console.warn("Interview was scored but not saved to career analytics:", data.analyticsSaveError);
      }
      setScoreData(data);
    } catch (error) {
      console.error("Error fetching scores", error);
      setCallStatus("Scoring failed, showing transcript only.");
    } finally {
      setIsScoring(false);
    }
  };

  const startCall = () => {
    if (questions.length === 0) return alert("No questions loaded!");
    setAnswers([]);
    setCurrentIndex(0);
    setIsCalling(true);
    setIsFinished(false);
    setScoreData(null);
    isInterviewActiveRef.current = true;
  };

  const stopInterview = () => {
    setIsCalling(false);
    isInterviewActiveRef.current = false;
    stopListening();
    window.speechSynthesis.cancel();
    setCallStatus("Stopping...");
    setIsLoadingRedirect(true);
    setTimeout(() => router.push("/ai-interviews/start"), 1500);
  };

  const onDownloadPDF = async () => {
    const success = await generatePDF(answers, scoreData);
    if (!success) alert("Failed to generate PDF.");
  };

  useEffect(() => {
    setQuestions(getStoredQuestions());
    return () => {
      if (isInterviewActiveRef.current) {
        stopListening();
        window.speechSynthesis.cancel();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      const text = Array.from(event.results)
        .map((result: any) => result[0].transcript)
        .join("");

      setCurrentTranscript(text);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (text.trim().length > 2) {
        silenceTimerRef.current = setTimeout(() => moveToNextQuestionRef.current(), SILENCE_DURATION_MS);
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error === "network" && isInterviewActiveRef.current) {
        setTimeout(() => {
          try {
            recognition.start();
          } catch {}
        }, 1000);
      }
    };

    recognitionRef.current = recognition;
  }, []);

  useEffect(() => {
    moveToNextQuestionRef.current = moveToNextQuestion;
  });

  useEffect(() => {
    if (!isCalling) return;
    if (currentIndex < questions.length) handleAskQuestion(currentIndex);
    else finishInterview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, isCalling]);

  useEffect(() => {
    if (isFinished && answers.length > 0) {
      uploadTranscriptToServer(answers).catch(() => console.error("Upload failed"));
      fetchScores(answers);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFinished, answers]);

  return (
    <InterviewContent
      isLoadingRedirect={isLoadingRedirect}
      callStatus={callStatus}
      isFinished={isFinished}
      questions={questions}
      currentIndex={currentIndex}
      isListening={isListening}
      currentTranscript={currentTranscript}
      isCalling={isCalling}
      startCall={startCall}
      moveToNextQuestion={moveToNextQuestion}
      stopInterview={stopInterview}
      isScoring={isScoring}
      scoreData={scoreData}
      answers={answers}
      onDownloadTranscript={() => downloadTranscript(answers)}
      onDownloadPDF={onDownloadPDF}
      onBackToStart={() => router.push("/ai-interviews/start")}
      getScoreColor={getScoreColor}
    />
  );
}
