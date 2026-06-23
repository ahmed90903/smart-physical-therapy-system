import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { ExerciseTutorial } from "@/components/ExerciseTutorial";
import { Play, Square, Repeat, Target, Clock, Flame, Cpu, AlertTriangle } from "lucide-react";
import posePlaceholder from "@/assets/exercise-pose.jpg";
import { useI18n } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { api, WS_BASE_URL } from "@/lib/api";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";

type ExerciseSearch = {
  exerciseId?: number;
};

export const Route = createFileRoute("/exercise")({
  validateSearch: (search: Record<string, unknown>): ExerciseSearch => {
    return {
      exerciseId: search.exerciseId ? Number(search.exerciseId) : undefined,
    };
  },
  head: () => ({ meta: [{ title: "Start Exercise — Shifa AI" }] }),
  component: ExercisePage,
});

function ExercisePage() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const { exerciseId } = Route.useSearch();

  // Fetch exercises to find current one
  const { data: exercises, isLoading: loadingExercises } = useQuery({
    queryKey: ["exercises"],
    queryFn: api.getExercises,
    retry: false,
  });

  const exercise = exercises?.find((e) => e.id === exerciseId) || exercises?.[0];

  // Component States
  const [tutorialCompleted, setTutorialCompleted] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [repCount, setRepCount] = useState(0);
  const [sessionAccuracy, setSessionAccuracy] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [annotatedFrame, setAnnotatedFrame] = useState("");
  const [duration, setDuration] = useState(0);
  const [maxAngle, setMaxAngle] = useState(0);
  const [loading, setLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  // Refs for tracking
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const timerRef = useRef<any>(null);
  const frameIntervalRef = useRef<any>(null);
  const sessionIdRef = useRef<number | null>(null);
  const lastSpokenRef = useRef<{ msg: string; time: number; lang: "en" | "ar" }>({ msg: "", time: 0, lang: "en" });

  // Authenticate user on load
  useEffect(() => {
    const token = localStorage.getItem("shifa_token");
    if (!token) {
      navigate({ to: "/login" });
    }
  }, [navigate]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSessionCleanly(false);
    };
  }, []);

  const startSession = async () => {
    if (!exercise) return;
    setLoading(true);
    setCameraError(null);
    setRepCount(0);
    setSessionAccuracy(0);
    setFeedbackMessage("Calibrating camera...");
    setAnnotatedFrame("");
    setDuration(0);
    setMaxAngle(0);

    try {
      // 1. Get webcam access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, frameRate: { ideal: 15 } },
        audio: false,
      });
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // 2. Start session on the backend
      const sessionData = await api.startSession(exercise.id);
      sessionIdRef.current = sessionData.session_id;

      // 3. Setup WebSocket connection
      const token = localStorage.getItem("shifa_token") || "";
      const wsUrl = `${WS_BASE_URL}/api/sessions/ws/${sessionData.exercise_key}?token=${encodeURIComponent(token)}&session_id=${sessionData.session_id}`;
      
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connected.");
        setIsActive(true);
        setLoading(false);
        
        // Start duration timer
        timerRef.current = setInterval(() => {
          setDuration((prev) => prev + 1);
        }, 1000);

        // Send the very first frame to kick off the loop
        setTimeout(captureAndSendFrame, 100);
      };

      ws.onmessage = (event) => {
        try {
          const res = JSON.parse(event.data);
          
          if (res.rep_count !== undefined) setRepCount(res.rep_count);
          if (res.session_accuracy !== undefined) setSessionAccuracy(res.session_accuracy);
          if (res.feedback_message !== undefined) setFeedbackMessage(res.feedback_message);
          if (res.annotated_frame) setAnnotatedFrame(res.annotated_frame);
          if (res.max_angle_achieved !== undefined) setMaxAngle(res.max_angle_achieved);
          if (res.progress !== undefined) setProgress(res.progress);
          
          // Request the next frame only AFTER receiving the current response (Ping-Pong)
          // This entirely prevents queue buildup and latency.
          setTimeout(captureAndSendFrame, 10); // Faster polling for lower latency
        } catch (err) {
          console.error("Error parsing WebSocket response:", err);
        }
      };

      ws.onclose = (e) => {
        console.log("WebSocket closed", e);
        if (e.code === 4001) {
          toast.error("Authentication session expired. Please log in again.");
          navigate({ to: "/login" });
        } else if (e.code !== 1000 && isActive) {
          toast.error("Connection lost. Please try again.");
          stopSessionCleanly(false);
        }
      };

      ws.onerror = (err) => {
        console.error("WebSocket error:", err);
      };

    } catch (err: any) {
      console.error("Failed to start session:", err);
      setLoading(false);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setCameraError("Camera permission was denied. Please allow camera access in your browser settings.");
      } else {
        setCameraError(err.message || "Failed to initialize tracking session.");
      }
      stopSessionCleanly(false);
    }
  };

  // Helper to translate AI messages, including dynamic ones like "Rep 1 complete!"
  const translateAiMessage = (msg: string) => {
    if (!msg) return t("AI is waiting for camera stream. Make sure you are in view of the camera.");
    
    if (msg.startsWith("Rep ") && msg.includes("complete!")) {
      const match = msg.match(/Rep (\d+) complete!/);
      if (match) return lang === "ar" ? `اكتمل التكرار ${match[1]}! أداء رائع` : msg;
    }
    if (msg.startsWith("Rep ") && msg.includes("done")) {
      const match = msg.match(/Rep (\d+) done/);
      if (match) return lang === "ar" ? `التكرار ${match[1]} انتهى - حسن أداءك` : msg;
    }
    
    return t(msg);
  };

  // Web Speech API for voice feedback
  useEffect(() => {
    if (!isActive || !feedbackMessage) return;

    // Skip neutral or calibrating messages to avoid spam
    if (feedbackMessage === "Calibrating camera...") return;

    const now = Date.now();
    const { msg, time, lang: lastLang } = lastSpokenRef.current;

    // Throttle: don't repeat the same message within 4 seconds,
    // and wait at least 2 seconds between any messages.
    if (feedbackMessage === msg && now - time < 4000 && lastLang === lang) return;
    if (now - time < 2000 && lastLang === lang) return;

    const translatedMsg = translateAiMessage(feedbackMessage).trim();
    if (!translatedMsg) return;

    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) return;

    const utterance = new SpeechSynthesisUtterance(translatedMsg);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    utterance.lang = lang === "ar" ? "ar-SA" : "en-US";

    const voices = synth.getVoices();
    const preferredVoice = voices.find((voice) => {
      const voiceLang = voice.lang.toLowerCase();
      return lang === "ar" ? voiceLang.startsWith("ar") : voiceLang.startsWith("en");
    });

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    try {
      synth.cancel();
      synth.speak(utterance);
    } catch (e) {
      if (lang === "ar") {
        try {
          const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&q=${encodeURIComponent(translatedMsg)}&tl=ar`;
          const audio = new Audio(url);
          audio.play().catch(() => undefined);
        } catch {
          console.warn("Arabic TTS fallback failed");
        }
      }
    }

    lastSpokenRef.current = { msg: feedbackMessage, time: now, lang };
  }, [feedbackMessage, isActive, lang, t]);

  const captureAndSendFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ws = wsRef.current;

    if (!video || !canvas || !ws || ws.readyState !== WebSocket.OPEN) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Draw video frame onto canvas (maintaining 4:3 size)
    canvas.width = 480;
    canvas.height = 360;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Compress canvas image to base64 JPEG
    const dataUrl = canvas.toDataURL("image/jpeg", 0.3);
    const base64Data = dataUrl.split(",")[1];

    if (base64Data) {
      ws.send(JSON.stringify({ frame: base64Data }));
    }
  };

  const stopSessionCleanly = (shouldSave = true) => {
    setIsActive(false);
    
    // 1. Clear timers
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }

    // 2. Stop camera stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // 3. Close websocket
    if (wsRef.current) {
      wsRef.current.close(1000);
      wsRef.current = null;
    }

    // 4. Save results if session was active
    const activeSessionId = sessionIdRef.current;
    sessionIdRef.current = null;

    if (shouldSave && activeSessionId) {
      setLoading(true);
      api.completeSession(activeSessionId, repCount, sessionAccuracy, maxAngle, duration)
        .then(() => {
          toast.success("Session saved successfully!");
          navigate({ to: "/dashboard" });
        })
        .catch((err) => {
          console.error("Failed to save session:", err);
          toast.error("Failed to save session results.");
          navigate({ to: "/dashboard" });
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  if (loadingExercises) {
    return (
      <AppShell title="Loading..." subtitle="Initializing session">
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="text-lg text-navy font-semibold animate-pulse">Loading exercise details...</div>
        </div>
      </AppShell>
    );
  }

  if (!exercise) {
    return (
      <AppShell title="Exercise Not Found" subtitle="Please select an exercise">
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200">
          <p className="font-bold">No exercise found</p>
          <Link to="/sessions" className="text-sm font-semibold underline mt-2 block">
            Go back to Sessions
          </Link>
        </div>
      </AppShell>
    );
  }

  const subtitle =
    lang === "ar"
      ? (exercise as typeof exercise & { description_ar?: string }).description_ar ||
        (exercise.name?.toLowerCase().includes("knee")
          ? t("ses.knee.desc")
          : exercise.name?.toLowerCase().includes("elbow")
            ? t("ses.elbow.desc")
            : t("ses.generic.desc"))
      : exercise.description || "";

  const title =
    lang === "ar"
      ? exercise.name?.toLowerCase().includes("knee")
        ? t("ses.knee")
        : exercise.name?.toLowerCase().includes("elbow")
          ? t("ses.elbow")
          : exercise.name?.toLowerCase().includes("bicep") || exercise.name?.toLowerCase().includes("curl")
            ? t("ses.generic.title")
            : exercise.name
      : exercise.name;

  return (
    <AppShell title={title} subtitle={subtitle}>
      {!tutorialCompleted ? (
        <ExerciseTutorial 
          exerciseId={exercise.id} 
          onComplete={() => setTutorialCompleted(true)} 
        />
      ) : (
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl font-sans">
          <div className="md:col-span-2 bg-peach/60 rounded-3xl p-4 flex flex-col items-center justify-between min-h-[420px]">
          
          {/* Canvas for processing in background */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Camera Frame / Skeleton View */}
          <div className="relative rounded-2xl overflow-hidden w-full bg-black flex items-center justify-center min-h-[320px] max-h-[480px] aspect-video shadow-md border-2 border-navy/10">
            {/* Hidden Video element for capture */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={isActive && annotatedFrame ? "hidden" : "w-full h-full object-cover transform scale-x-[-1]"}
            />
            {/* Overlay Annotated Frame from Backend */}
            {isActive && annotatedFrame && (
              <img
                src={`data:image/jpeg;base64,${annotatedFrame}`}
                alt="AI Tracking Feed"
                className="w-full h-full object-cover"
              />
            )}

            {/* Inactive State Display */}
            {!isActive && !loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy/80 text-white p-6 text-center">
                <img src={posePlaceholder} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none" />
                <h3 className="text-2xl font-bold z-10">{lang === "ar" ? t("ex.start.title") : t("ex.start.title")}</h3>
                <p className="text-sm max-w-md mt-2 z-10 text-white/80">
                  {lang === "ar" ? t("ex.start.desc") : t("ex.start.desc")}
                </p>
              </div>
            )}

            {/* Loading / Calibration State Display */}
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy/90 text-white p-6 text-center z-10">
                <div className="w-12 h-12 rounded-full border-4 border-sage border-t-transparent animate-spin" />
                <h3 className="text-xl font-bold mt-4 animate-pulse">Initializing AI Session...</h3>
                <p className="text-xs text-white/70 mt-1">Starting camera and establishing secure WebSocket...</p>
              </div>
            )}

            {/* Camera Error Display */}
            {cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/95 text-white p-6 text-center z-10">
                <AlertTriangle className="w-12 h-12 text-red-400 mb-2" />
                <h3 className="text-lg font-bold">Camera Access Error</h3>
                <p className="text-xs text-red-200 mt-1 max-w-md">{cameraError}</p>
                <button
                  onClick={startSession}
                  className="mt-4 bg-white text-red-950 px-5 py-2 rounded-full text-xs font-bold shadow-md hover:bg-red-100"
                >
                  Try Again
                </button>
              </div>
            )}
            
            {/* Live Badge */}
            {isActive && (
              <span className="absolute top-3 start-3 inline-flex items-center gap-2 bg-black/70 text-white text-xs px-3 py-1 rounded-full z-20">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                Live AI Analysis
              </span>
            )}
          </div>

          {/* Action Button */}
          <div className="flex justify-center mt-4 w-full">
            {!isActive ? (
              <button
                onClick={startSession}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-[2rem] bg-sage text-white text-lg font-semibold px-10 py-3.5 shadow-md hover:opacity-90 disabled:opacity-50 transition"
              >
                <Play className="w-5 h-5 fill-white" /> {t("ses.start")}
              </button>
            ) : (
              <button
                onClick={() => stopSessionCleanly(true)}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-[2rem] bg-red-600 text-white text-lg font-semibold px-10 py-3.5 shadow-md hover:bg-red-700 transition"
              >
                <Square className="w-5 h-5 fill-white text-white" /> Finish & Save
              </button>
            )}
          </div>
        </div>

        {/* Right Stats Sidebar */}
        <div className="space-y-4">
          <div className="bg-peach/60 rounded-2xl p-5 grid grid-cols-2 gap-4">
            <Tile Icon={Repeat} label={t("ex.reps")} value={String(repCount).padStart(2, "0")} sub={`/${exercise.target_reps}`} hint="" />
            <Tile Icon={Target} label={t("ex.acc")} value={`${Math.round(sessionAccuracy)}%`} sub="" hint={t("ex.acc.h")} />
            <Tile Icon={Clock} label={t("ex.time")} value={formatTime(duration)} sub="" hint={t("ex.time.h")} />
            <Tile Icon={Flame} label={t("ex.cal")} value={String(Math.round(repCount * 1.2))} sub="" hint={t("ex.cal.h")} />
          </div>
          
          <div className="bg-peach/60 rounded-2xl p-5 border border-navy/5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-lg bg-navy text-white flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-xl text-navy font-bold">{t("ex.ai")}</h3>
            </div>
            
            <div className="bg-card rounded-xl p-4 border border-navy/5 shadow-sm">
              <p className="text-sm font-semibold text-navy/90 leading-relaxed min-h-[48px]">
                {translateAiMessage(feedbackMessage)}
              </p>
              
              {isActive && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs font-semibold text-navy/70 mb-1.5">
                    <span>Range of Motion</span>
                    <span>{Math.round(progress * 100)}%</span>
                  </div>
                  <div className="w-full bg-navy/10 rounded-full h-2.5 overflow-hidden">
                    <div 
                      className="bg-sage h-2.5 rounded-full transition-all duration-150 ease-out" 
                      style={{ width: `${progress * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
            
            <ul className="text-xs text-navy/70 space-y-1.5 list-disc ps-5 mt-4">
              <li>{t("ex.ai.1")}</li>
              <li>{t("ex.ai.2")}</li>
              <li>{t("ex.ai.3")}</li>
            </ul>
          </div>
        </div>
      </div>
      )}
    </AppShell>
  );
}

function Tile({ Icon, label, value, sub, hint }: { Icon: any; label: string; value: string; sub: string; hint: string }) {
  return (
    <div className="bg-card rounded-xl p-3 border border-navy/5 shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between text-navy/70 text-xs font-semibold">
          <span>{label}</span>
          <Icon className="w-4 h-4 text-navy/55" />
        </div>
        <p className="text-2xl font-bold text-navy mt-1.5">
          {value}<span className="text-sm text-navy/40 font-normal">{sub}</span>
        </p>
      </div>
      {hint && <p className="text-[10px] text-orange font-semibold mt-1">{hint}</p>}
    </div>
  );
}