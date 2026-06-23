import React, { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, API_BASE_URL } from "@/lib/api";
import { Play, SkipForward, AlertTriangle, CheckCircle2, Target } from "lucide-react";
import { useI18n } from "@/lib/i18n";

// Local video assets
import kneeVideo from "@/assets/KNEE Exercise.mp4";
import elbowVideo from "@/assets/ELBOW Exercise.mp4";

interface ExerciseTutorialProps {
  exerciseId: number;
  onComplete: () => void;
}

export function ExerciseTutorial({ exerciseId, onComplete }: ExerciseTutorialProps) {
  const { t, lang } = useI18n();
  const [videoFinished, setVideoFinished] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { data: tutorial, isLoading, isError } = useQuery({
    queryKey: ["exerciseTutorial", exerciseId],
    queryFn: () => api.getExerciseTutorial(exerciseId),
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 rounded-full border-4 border-sage border-t-transparent animate-spin mb-4" />
        <p className="text-navy font-semibold">{t("tut.loading")}</p>
      </div>
    );
  }

  if (isError || !tutorial) {
    return (
      <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200 flex flex-col items-center">
        <AlertTriangle className="w-10 h-10 mb-2 text-red-500" />
        <p className="font-bold">{t("tut.error")}</p>
        <button
          onClick={onComplete}
          className="mt-4 bg-red-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-red-700 transition"
        >
          {t("tut.skip.cont")}
        </button>
      </div>
    );
  }

  // Handle video URL formulation since it might be relative
  let videoSrc = tutorial.video_url || "";
  
  // Override with local assets based on exercise name
  const nameLower = tutorial.exercise_name.toLowerCase();
  if (nameLower.includes("knee")) {
    videoSrc = kneeVideo;
  } else if (nameLower.includes("bicep") || nameLower.includes("elbow") || nameLower.includes("curl")) {
    videoSrc = elbowVideo;
  } else if (videoSrc.startsWith("/")) {
    videoSrc = `${API_BASE_URL}${videoSrc}`;
  }

  const handleVideoEnded = () => {
    setVideoFinished(true);
  };

  const translatedName =
    lang === "ar"
      ? tutorial.exercise_name.toLowerCase().includes("knee")
        ? t("ses.knee")
        : tutorial.exercise_name.toLowerCase().includes("elbow") || tutorial.exercise_name.toLowerCase().includes("bicep") || tutorial.exercise_name.toLowerCase().includes("curl")
          ? t("ses.generic.title")
          : tutorial.exercise_name
      : tutorial.exercise_name;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-navy/5 max-w-4xl mx-auto font-sans">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-navy mb-2" dir="auto">{t("tut.title", { name: translatedName })}</h2>
        <p className="text-navy/70 text-sm">
          {t("tut.subtitle")}
        </p>
      </div>

      <div className="flex flex-col items-center max-w-2xl mx-auto gap-8">
        {/* Video Player */}
        <div className="flex flex-col w-full">
          <div className="relative rounded-2xl overflow-hidden bg-black w-full aspect-video shadow-md border-2 border-navy/10 flex items-center justify-center">
            {videoSrc ? (
              <video
                ref={videoRef}
                src={videoSrc}
                controls
                autoPlay
                className="w-full h-full object-cover"
                onEnded={handleVideoEnded}
              >
                Your browser does not support the video tag.
              </video>
            ) : (
              <div className="text-white/50 flex flex-col items-center">
                <Play className="w-12 h-12 mb-2 opacity-50" />
                <p>{t("tut.no.video")}</p>
              </div>
            )}
          </div>
          
          <div className="flex flex-col gap-3 mt-6 items-center">
            <button
              onClick={onComplete}
              disabled={!videoFinished && !!videoSrc}
              className={`inline-flex justify-center items-center gap-2 rounded-[2rem] px-10 py-3.5 text-lg font-semibold shadow-md transition ${
                videoFinished || !videoSrc
                  ? "bg-sage text-white hover:opacity-90"
                  : "bg-gray-200 text-gray-500 cursor-not-allowed"
              }`}
            >
              <Play className="w-5 h-5" /> {t("ses.start")}
            </button>
            <button
              onClick={onComplete}
              className="inline-flex justify-center items-center gap-2 text-navy/60 hover:text-navy text-sm font-semibold py-2 transition"
            >
              <SkipForward className="w-4 h-4" /> {t("tut.skip")}
            </button>
          </div>
        </div>

        {/* Instructions & Safety */}
        <div className="flex flex-col space-y-6 w-full text-start">
          {/* Target Angle */}
          {tutorial.target_angle && (
            <div className="bg-peach/60 rounded-xl p-4 flex items-center gap-4 border border-navy/5">
              <div className="w-10 h-10 rounded-full bg-navy text-white flex items-center justify-center shrink-0">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-navy text-sm">{t("tut.target")}</h4>
                <p className="text-navy/80 text-lg font-semibold" dir="auto">{t(tutorial.target_angle)}</p>
              </div>
            </div>
          )}

          {/* Instructions */}
          {tutorial.instructions && tutorial.instructions.length > 0 && (
            <div>
              <h3 className="font-bold text-navy text-lg mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-sage" />
                {t("tut.instructions")}
              </h3>
              <ol className="list-decimal list-inside space-y-2 text-navy/80 bg-gray-50 p-4 rounded-xl text-sm leading-relaxed" dir="auto">
                {tutorial.instructions.map((step, index) => (
                  <li key={index} className="ps-2">
                    {t(step)}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Safety Notes */}
          {tutorial.safety_notes && (
            <div className="bg-orange/10 border border-orange/30 p-4 rounded-xl">
              <h3 className="font-bold text-orange text-lg mb-2 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                {t("tut.safety")}
              </h3>
              <p className="text-navy/80 text-sm leading-relaxed" dir="auto">
                {t(tutorial.safety_notes)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
