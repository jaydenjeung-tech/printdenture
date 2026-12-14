"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CtaLink } from "@/components/marketing/primitives";
import { JB_TRAY_GUIDE_PATH } from "@/lib/guides/jb-tray-guide";
import { IMPRESSION_TRAINING_PATH } from "@/lib/guides/impression-training";
import {
  TRAINING_CASES,
  TRAINING_COURSES,
  TRAINING_LECTURES,
  trainingCourseById,
  type TrainingCourse,
} from "@/lib/guides/training-courses";
import { cn } from "@/lib/utils";

type Choice = { text: string; correct: boolean };
type QuizRound = {
  items: readonly number[];
  options: Record<number, Choice[]>;
  answers: Record<number, boolean>;
  picked: Record<number, number>;
};

function fmt(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function shuffle<T>(list: readonly T[]): T[] {
  const next = list.slice();
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function lessonIndexAt(lessons: readonly { start: number }[], time: number) {
  let index = 0;
  lessons.forEach((lesson, i) => {
    if (time >= lesson.start) index = i;
  });
  return index;
}

/** 0–1 across the lessons in this video, with each lesson an equal slice of the gauge. */
function lessonGauge(lessons: readonly { start: number; end: number }[], index: number, time: number) {
  const lesson = lessons[index];
  const span = Math.max(1, lesson.end - lesson.start);
  const within =
    time >= lesson.start ? Math.min(1, Math.max(0, (time - lesson.start) / span)) : 0;
  return (index + within) / lessons.length;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildQuiz(quiz: TrainingCourse["quiz"], indexes: readonly number[]): QuizRound {
  const options: Record<number, Choice[]> = {};
  for (const index of indexes) {
    const question = quiz[index];
    options[index] = shuffle([
      { text: question.a, correct: true },
      ...question.w.map((text) => ({ text, correct: false })),
    ]);
  }
  return { items: indexes, options, answers: {}, picked: {} };
}

function printCheatSheet(course: TrainingCourse) {
  const blocks = course.cheat
    .map((section) => {
      const tag = "ordered" in section && section.ordered ? "ol" : "ul";
      const items = section.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
      return `<section><h2>${escapeHtml(section.title)}</h2><${tag}>${items}</${tag}></section>`;
    })
    .join("");
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(course.cheatTitle)}</title>
<style>
  body{font:14px/1.45 system-ui,sans-serif;color:#16302a;margin:24px}
  h1{font-size:22px;margin:0 0 4px}
  .lead{margin:0 0 16px;color:#4a6a60}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  h2{font-size:15px;margin:0 0 4px}
  ul,ol{margin:0;padding-left:1.2em}
</style></head><body>
<h1>${escapeHtml(course.cheatTitle)}</h1>
<p class="lead">${escapeHtml(course.cheatLead)}</p>
<div class="grid">${blocks}</div>
<p class="lead" style="margin-top:16px">${escapeHtml(course.attribution)}</p>
</body></html>`;
  const popup = window.open("", "_blank");
  if (!popup) return;
  popup.document.open();
  popup.document.write(html);
  popup.document.close();
  popup.focus();
  popup.print();
}

function CourseSession({ course }: { course: TrainingCourse }) {
  const COURSE = course;
  const LESSONS = course.lessons;
  const videoRef = useRef<HTMLVideoElement>(null);
  const layoutRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const curRef = useRef(0);
  const autopauseRef = useRef(true);
  const captionsRef = useRef(true);
  const seekingRef = useRef(false);
  const pendingRef = useRef<{ t: number; play: boolean } | null>(null);
  const wrongSet = useRef(new Set<number>());
  const setActiveRef = useRef<(index: number, opts?: { seek?: boolean; play?: boolean }) => void>(() => {});

  const [cur, setCur] = useState(0);
  const [completed, setCompleted] = useState<string[]>([]);
  const [gauge, setGauge] = useState(0);
  const [quizBest, setQuizBest] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [autopause, setAutopause] = useState(true);
  const [endBanner, setEndBanner] = useState<{ text: string; showNext: boolean } | null>(null);
  const [activeCue, setActiveCue] = useState(-1);
  const [checkOpts, setCheckOpts] = useState<Choice[] | null>(null);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [quiz, setQuiz] = useState<QuizRound | null>(null);
  const [quizResult, setQuizResult] = useState<{ score: number; passed: boolean } | null>(null);

  const lesson = LESSONS[cur];
  const lessonCues = COURSE.cues.filter((cue) => cue.s >= lesson.start && cue.s < lesson.end);
  const lessonNumber = cur + 1;
  const progress = Math.round(gauge * 100);

  function noteProgress(index: number, time: number) {
    const ratio = lessonGauge(LESSONS, index, time);
    setGauge((prev) => (Math.abs(prev - ratio) < 0.004 ? prev : ratio));
  }

  function applyCaptionMode() {
    const track = videoRef.current?.textTracks[0];
    if (track) track.mode = captionsRef.current ? "showing" : "hidden";
  }

  function seek(time: number, play: boolean) {
    const video = videoRef.current;
    setEndBanner(null);
    if (!video) return;
    seekingRef.current = true;
    if (video.readyState === 0) {
      pendingRef.current = { t: time, play };
      video.load();
      return;
    }
    video.currentTime = time;
    if (play) void video.play().catch(() => {});
  }

  function setActive(index: number, opts?: { seek?: boolean; play?: boolean }) {
    const next = Math.max(0, Math.min(LESSONS.length - 1, index));
    curRef.current = next;
    setCur(next);
    noteProgress(next, LESSONS[next].start);
    setEndBanner(null);
    if (!opts?.seek) return;
    const layoutTop = layoutRef.current?.getBoundingClientRect().top ?? 0;
    if (layoutTop < 76) {
      window.scrollTo({ top: window.scrollY + layoutTop - 76, behavior: "smooth" });
    }
    seek(LESSONS[next].start, Boolean(opts.play));
  }

  setActiveRef.current = setActive;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(COURSE.storageKey) || "null") as {
        completed?: unknown;
        quizBest?: unknown;
      } | null;
      if (saved && Array.isArray(saved.completed)) {
        const ids = new Set<string>(LESSONS.map((item) => item.id));
        setCompleted(saved.completed.filter((id): id is string => typeof id === "string" && ids.has(id)));
        setQuizBest(typeof saved.quizBest === "number" ? saved.quizBest : 0);
      }
    } catch {
      /* keep the empty course state */
    }
    setHydrated(true);
    setQuiz(buildQuiz(COURSE.quiz, COURSE.quiz.map((_, index) => index)));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(
      COURSE.storageKey,
      JSON.stringify({ completed, quizBest }),
    );
  }, [completed, quizBest, hydrated]);

  useEffect(() => {
    const current = LESSONS[cur];
    setCheckOpts(
      shuffle(current.check.opts.map((text, index) => ({ text, correct: index === current.check.a }))),
    );
    setWrongPicks([]);
    setSolved(false);
    setActiveCue(-1);
    panelRef.current?.scrollTo({ top: 0 });
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>(`[data-lesson="${cur}"]`);
    if (!strip || !chip) return;
    const stripBox = strip.getBoundingClientRect();
    const chipBox = chip.getBoundingClientRect();
    const pad = 8;
    if (chipBox.left >= stripBox.left && chipBox.right <= stripBox.right) return;
    const within = chipBox.left - stripBox.left + strip.scrollLeft;
    const target =
      chipBox.left < stripBox.left ? within - pad : within + chipBox.width - strip.clientWidth + pad;
    strip.scrollTo({ left: Math.max(0, target), behavior: "auto" });
  }, [cur]);

  useEffect(() => {
    captionsRef.current = captions;
    applyCaptionMode();
  }, [captions]);

  useEffect(() => {
    autopauseRef.current = autopause;
  }, [autopause]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTime = () => {
      const time = video.currentTime;
      const index = curRef.current;
      const current = LESSONS[index];
      const cues = COURSE.cues.filter((cue) => cue.s >= current.start && cue.s < current.end);
      const cueIndex = cues.findIndex((cue) => time >= cue.s && time < cue.e + 0.4);
      setActiveCue((prev) => (prev === cueIndex ? prev : cueIndex));
      if (!seekingRef.current) noteProgress(index, time);

      if (!video.paused && time >= current.end - 0.05 && index < LESSONS.length - 1) {
        if (autopauseRef.current) {
          video.pause();
          video.currentTime = Math.max(current.start, current.end - 0.05);
          setEndBanner({
            text: `End of lesson ${index + 1}. Try the check question below.`,
            showNext: true,
          });
        } else {
          setActiveRef.current(index + 1);
        }
        return;
      }

      if (!video.paused && (time < current.start - 0.5 || time >= current.end + 0.5)) {
        const next = lessonIndexAt(LESSONS, time);
        if (next !== index) setActiveRef.current(next);
      }
    };

    const onEnded = () => {
      setEndBanner({ text: "End of the video. Take the final check.", showNext: false });
    };

    const onPlay = () => {
      if (seekingRef.current) return;
      const index = curRef.current;
      const current = LESSONS[index];
      if (video.currentTime >= current.end - 0.3 && index < LESSONS.length - 1) {
        setActiveRef.current(index + 1);
      }
      setEndBanner(null);
    };

    const onSeeked = () => {
      seekingRef.current = false;
    };

    const onMeta = () => {
      const pending = pendingRef.current;
      if (pending) {
        pendingRef.current = null;
        seekingRef.current = true;
        video.currentTime = pending.t;
        if (pending.play) void video.play().catch(() => {});
      }
      applyCaptionMode();
    };

    video.addEventListener("timeupdate", onTime);
    video.addEventListener("ended", onEnded);
    video.addEventListener("play", onPlay);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("loadedmetadata", onMeta);
    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("loadedmetadata", onMeta);
    };
  }, []);

  useEffect(() => {
    if (!quiz || Object.keys(quiz.answers).length < quiz.items.length) return;
    for (const index of quiz.items) {
      if (quiz.answers[index]) wrongSet.current.delete(index);
      else wrongSet.current.add(index);
    }
    const score = COURSE.quiz.length - wrongSet.current.size;
    setQuizBest((best) => Math.max(best, score));
    setQuizResult({ score, passed: score >= COURSE.passScore });
  }, [quiz]);

  function answerCheck(option: Choice, optionIndex: number) {
    if (solved || wrongPicks.includes(optionIndex)) return;
    if (option.correct) {
      setSolved(true);
      setCompleted((prev) => (prev.includes(lesson.id) ? prev : [...prev, lesson.id]));
      return;
    }
    setWrongPicks((prev) => [...prev, optionIndex]);
  }

  function answerQuiz(questionIndex: number, optionIndex: number, correct: boolean) {
    setQuiz((current) => {
      if (!current || current.picked[questionIndex] !== undefined) return current;
      return {
        ...current,
        answers: { ...current.answers, [questionIndex]: correct },
        picked: { ...current.picked, [questionIndex]: optionIndex },
      };
    });
  }

  function retryMissed() {
    setQuizResult(null);
    setQuiz(buildQuiz(COURSE.quiz, [...wrongSet.current]));
    document.getElementById("finalcheck")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <article>
      <header className="mb-3">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-teal-dark)]">
            {COURSE.eyebrow}
          </p>
          <div className="flex items-center gap-3 text-[14px] font-semibold text-[var(--pd-teal-dark)]" aria-live="polite">
            <span>
              {lessonNumber} of {LESSONS.length} lessons
            </span>
            <div
              className="h-2.5 w-28 overflow-hidden bg-[var(--pd-teal)]/15"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              aria-label="Lesson progress"
            >
              <div className="h-full bg-[var(--pd-teal-dark)]" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
        <h1 className="mt-1 text-[clamp(1.45rem,2.2vw,1.85rem)] font-semibold tracking-[-0.03em] text-[var(--pd-navy)] leading-tight">
          {COURSE.subtitle}
        </h1>
        <p className="mt-1.5 max-w-4xl text-[14px] leading-relaxed text-[var(--pd-slate)]">{COURSE.description}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {COURSE.pills.map((pill) => (
            <span
              key={pill}
              className="border border-[var(--pd-border)] bg-white px-2.5 py-1 text-[12px] font-semibold text-[var(--pd-teal-dark)]"
            >
              {pill}
            </span>
          ))}
        </div>
      </header>

      <div
        ref={stripRef}
        className="relative mb-4 flex gap-2 overflow-x-auto pb-2"
        aria-label="Lessons"
      >
        {LESSONS.map((item, index) => {
          const done = completed.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              data-lesson={index}
              aria-current={index === cur ? "true" : undefined}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setActive(index, { seek: true, play: true })}
              className={cn(
                "w-[220px] shrink-0 border-2 bg-white px-3 py-2 text-left",
                index === cur ? "border-[var(--pd-teal-dark)] bg-[var(--pd-teal)]/10" : "border-[var(--pd-border)]",
                done && index !== cur && "bg-[#f3faf6]",
              )}
            >
              <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--pd-navy)]">
                {index + 1}. {item.title}
                {done ? " ✓" : ""}
              </span>
              <span className="mt-1 block text-[12px] font-medium text-[var(--pd-muted)]">
                {fmt(item.start)}–{fmt(item.end)}
              </span>
            </button>
          );
        })}
      </div>

      <div ref={layoutRef} className="lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-5">
        <div className="z-10 bg-[var(--pd-bg)] lg:sticky lg:top-[4.75rem]">
          <div className="overflow-hidden border border-[var(--pd-border)] bg-[var(--pd-navy)]">
            <video
              ref={videoRef}
              controls
              playsInline
              preload="metadata"
              className="aspect-video w-full bg-[var(--pd-navy)]"
              aria-label={COURSE.videoLabel}
            >
              <source src={COURSE.videoSrc} type="video/mp4" />
              {"captionsSrc" in COURSE && COURSE.captionsSrc ? (
                <track kind="captions" srcLang="en" label="English" src={COURSE.captionsSrc} default />
              ) : null}
            </video>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[var(--pd-muted)]">
            <span>
              Lesson {cur + 1} · {fmt(lesson.start)}–{fmt(lesson.end)}
            </span>
            <span className="flex flex-wrap gap-4">
              {"captionsSrc" in COURSE && COURSE.captionsSrc ? (
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={captions}
                    onChange={(event) => setCaptions(event.target.checked)}
                  />
                  Captions
                </label>
              ) : null}
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={autopause}
                  onChange={(event) => setAutopause(event.target.checked)}
                />
                Pause at the end of each lesson
              </label>
            </span>
          </div>
          {endBanner && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 bg-[var(--pd-teal-dark)] px-3.5 py-3 text-[14px] text-white" role="status">
              <span>{endBanner.text}</span>
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => seek(lesson.start, true)}
                  className="bg-white px-3 py-1.5 text-[13px] font-semibold text-[var(--pd-teal-dark)]"
                >
                  Replay lesson
                </button>
                {endBanner.showNext && (
                  <button
                    type="button"
                    onClick={() => setActive(cur + 1, { seek: true, play: true })}
                    className="bg-white px-3 py-1.5 text-[13px] font-semibold text-[var(--pd-teal-dark)]"
                  >
                    Next lesson →
                  </button>
                )}
              </span>
            </div>
          )}
        </div>

        <article
          ref={panelRef}
          aria-live="polite"
          className="mt-4 border border-[var(--pd-border)] bg-white p-4 sm:p-5 lg:sticky lg:top-[4.75rem] lg:mt-0 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto"
        >
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--pd-teal-dark)]">
            Lesson {cur + 1} of {LESSONS.length} · {fmt(lesson.start)}–{fmt(lesson.end)}
          </p>
          <h2 className="mt-1 text-[1.45rem] leading-tight text-[var(--pd-navy)]">{lesson.title}</h2>
          <p className="mt-2 text-[16px] text-[var(--pd-navy)]">Goal: {lesson.goal}</p>

          {"need" in lesson && lesson.need && (
            <>
              <h3 className="mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--pd-muted)]">
                What you need
              </h3>
              <ul className="mt-2 list-disc pl-5 text-[14px] leading-relaxed text-[var(--pd-slate)]">
                {lesson.need.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          )}

          <h3 className="mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--pd-muted)]">
            Follow along
          </h3>
          <ol className="mt-1">
            {lesson.steps.map((step, index) => (
              <li
                key={`${step.t}-${step.h}`}
                className="grid grid-cols-[28px_minmax(0,1fr)] items-start gap-2.5 border-t border-[var(--pd-border)] py-2.5 first:border-t-0 sm:grid-cols-[28px_minmax(0,1fr)_auto]"
              >
                <span className="flex h-7 w-7 items-center justify-center bg-[var(--pd-teal-dark)] text-[13px] font-semibold text-white">
                  {index + 1}
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-[var(--pd-navy)]">{step.h}</p>
                  <p className="text-[14px] leading-relaxed text-[var(--pd-slate)]">{step.d}</p>
                </div>
                <button
                  type="button"
                  onClick={() => seek(step.t, true)}
                  aria-label={`Play from ${fmt(step.t)}: ${step.h}`}
                  className="col-start-2 w-fit border border-[var(--pd-border)] px-2 py-1 text-[12px] font-semibold text-[var(--pd-teal-dark)] sm:col-start-auto"
                >
                  ▶ {fmt(step.t)}
                </button>
              </li>
            ))}
          </ol>

          {"parts" in lesson && lesson.parts && (
            <>
              <h3 className="mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--pd-muted)]">
                Parts to know
              </h3>
              <div className="mt-2 grid gap-2">
                {lesson.parts.map((part) => (
                  <div key={part.h} className="border border-[var(--pd-border)] bg-[var(--pd-surface)] px-3 py-2.5">
                    <h4 className="text-[14px] text-[var(--pd-navy)]">{part.h}</h4>
                    <ul className="mt-1 list-disc pl-5 text-[14px] leading-relaxed text-[var(--pd-slate)]">
                      {part.l.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}

          {"look" in lesson && lesson.look && (
            <>
              <h3 className="mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--pd-muted)]">
                What to look for
              </h3>
              <ul className="mt-2 list-disc pl-5 text-[14px] leading-relaxed text-[var(--pd-slate)]">
                {lesson.look.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          )}

          {"tips" in lesson && lesson.tips && (
            <>
              <h3 className="mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--pd-muted)]">
                Tips from the lecture
              </h3>
              <div className="mt-2 grid gap-2">
                {lesson.tips.map((tip) => (
                  <div key={tip} className="border-l-4 border-[#58b47a] bg-[#eef6f1] px-3 py-2.5 text-[14px] text-[var(--pd-navy)]">
                    {tip}
                  </div>
                ))}
              </div>
            </>
          )}

          {"recap" in lesson && lesson.recap && (
            <>
              <h3 className="mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--pd-muted)]">
                The whole workflow
              </h3>
              <ol className="mt-1">
                {lesson.recap.map(([time, label]) => (
                  <li
                    key={`${time}-${label}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 border-t border-[var(--pd-border)] py-2.5 first:border-t-0"
                  >
                    <p className="text-[14px] font-semibold text-[var(--pd-navy)]">{label}</p>
                    <button
                      type="button"
                      onClick={() => seek(time, true)}
                      aria-label={`Play from ${fmt(time)}: ${label}`}
                      className="border border-[var(--pd-border)] px-2 py-1 text-[12px] font-semibold text-[var(--pd-teal-dark)]"
                    >
                      ▶ {fmt(time)}
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}

          {"ifthen" in lesson && lesson.ifthen && (
            <>
              <h3 className="mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--pd-muted)]">
                If this happens
              </h3>
              <div className="mt-2 grid gap-2">
                {lesson.ifthen.map(([when, then]) => (
                  <div key={when} className="border-l-4 border-[#e0a040] bg-[#fff4e0] px-3 py-2.5 text-[14px]">
                    <p>
                      <span className="font-semibold text-[#8a4b00]">If: </span>
                      {when}
                    </p>
                    <p className="mt-1 text-[var(--pd-navy)]">Then: {then}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {lessonCues.length > 0 && (
          <details className="mt-4 border border-[var(--pd-border)] bg-[var(--pd-surface)]">
            <summary className="cursor-pointer px-3 py-2.5 text-[14px] font-medium text-[var(--pd-navy)]">
              Read along with the narration
            </summary>
            <ol className="max-h-80 overflow-auto px-2 pb-2">
              {lessonCues.map((cue, index) => (
                <li key={`${cue.s}-${cue.t}`}>
                  <button
                    type="button"
                    onClick={() => seek(cue.s, true)}
                    className={cn(
                      "grid w-full grid-cols-[52px_minmax(0,1fr)] gap-2 px-2 py-1.5 text-left text-[13px]",
                      index === activeCue && "bg-[var(--pd-teal)]/15 font-medium",
                    )}
                  >
                    <time className="font-semibold tabular-nums text-[var(--pd-teal-dark)]">{fmt(cue.s)}</time>
                    <span className="text-[var(--pd-slate)]">{cue.t}</span>
                  </button>
                </li>
              ))}
            </ol>
          </details>
          )}

          <h3 className="mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--pd-muted)]">
            Check yourself
          </h3>
          <div className="mt-2 border-2 border-[var(--pd-teal)]/20 bg-[#fbfdfc] p-3.5">
            <h4 className="text-[15px] text-[var(--pd-navy)]">{lesson.check.q}</h4>
            <div className="mt-2 grid gap-2">
              {checkOpts?.map((option, index) => {
                const wrong = wrongPicks.includes(index);
                const right = solved && option.correct;
                return (
                  <button
                    key={option.text}
                    type="button"
                    disabled={solved || wrong}
                    onClick={() => answerCheck(option, index)}
                    className={cn(
                      "border-2 bg-white px-3 py-2.5 text-left text-[14px] font-medium text-[var(--pd-navy)] hover:border-[var(--pd-teal)]",
                      right && "border-[#58b47a] bg-[#e3f5e9] text-[#116b3a]",
                      wrong && "border-[#e08a8a] bg-[#fdeaea] text-[#9b2323]",
                    )}
                  >
                    {option.text}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 min-h-6 text-[14px] font-semibold" aria-live="polite">
              {solved ? (
                <span className="text-[#116b3a]">Correct. {lesson.check.why}</span>
              ) : wrongPicks.length > 0 ? (
                <span className="text-[#9b2323]">Not quite. Try again, or replay the clip.</span>
              ) : completed.includes(lesson.id) ? (
                <span className="text-[#116b3a]">You already completed this lesson.</span>
              ) : null}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-2">
            <button
              type="button"
              disabled={cur === 0}
              onClick={() => setActive(cur - 1, { seek: true, play: true })}
              className="border border-[var(--pd-border)] bg-[var(--pd-surface)] px-3.5 py-2 text-[14px] font-semibold text-[var(--pd-teal-dark)] disabled:opacity-40"
            >
              ← Previous
            </button>
            <button
              type="button"
              onClick={() => {
                if (cur < LESSONS.length - 1) setActive(cur + 1, { seek: true, play: true });
                else document.getElementById("finalcheck")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="bg-[var(--pd-teal-dark)] px-3.5 py-2 text-[14px] font-semibold text-white"
            >
              {cur < LESSONS.length - 1 ? "Next lesson →" : "Go to final check ↓"}
            </button>
          </div>
        </article>
      </div>

      <section id="glossary" className="mt-8 scroll-mt-28 border border-[var(--pd-border)] bg-white p-5">
        <h2 className="text-[1.35rem] text-[var(--pd-navy)]">{COURSE.glossaryTitle}</h2>
        <dl className="mt-2">
          {COURSE.glossary.map((entry) => (
            <div key={entry.term} className="mt-3">
              <dt className="font-semibold text-[var(--pd-navy)]">{entry.term}</dt>
              <dd className="text-[14px] leading-relaxed text-[var(--pd-slate)]">{entry.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="finalcheck" className="mt-5 scroll-mt-28 border border-[var(--pd-border)] bg-white p-5" aria-labelledby="final-check-heading">
        <h2 id="final-check-heading" className="text-[1.35rem] text-[var(--pd-navy)]">
          Final check
        </h2>
        <p className="mt-1 text-[14px] text-[var(--pd-slate)]">
          {COURSE.quiz.length} questions. Answer options change order each time. You need {COURSE.passScore} correct to finish.
          {quizBest > 0 ? ` Best score so far: ${quizBest} / ${COURSE.quiz.length}.` : ""}
        </p>
        <div className="mt-3">
          {quiz?.items.map((questionIndex) => {
            const question = COURSE.quiz[questionIndex];
            const picked = quiz.picked[questionIndex];
            const answered = picked !== undefined;
            return (
              <div key={question.q} className="mt-3 border border-[var(--pd-border)] p-3.5">
                <h3 className="text-[15px] text-[var(--pd-navy)]">
                  {questionIndex + 1}. {question.q}
                </h3>
                <div className="mt-2 grid gap-2">
                  {quiz.options[questionIndex]?.map((option, optionIndex) => {
                    const showRight = answered && option.correct;
                    const showWrong = answered && picked === optionIndex && !option.correct;
                    return (
                      <button
                        key={option.text}
                        type="button"
                        disabled={answered}
                        onClick={() => answerQuiz(questionIndex, optionIndex, option.correct)}
                        className={cn(
                          "border-2 bg-white px-3 py-2.5 text-left text-[14px] font-medium text-[var(--pd-navy)] hover:border-[var(--pd-teal)]",
                          showRight && "border-[#58b47a] bg-[#e3f5e9] text-[#116b3a]",
                          showWrong && "border-[#e08a8a] bg-[#fdeaea] text-[#9b2323]",
                        )}
                      >
                        {option.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-4" aria-live="polite">
          {quizResult && (
            <>
              <p className="text-[1.25rem] font-semibold text-[var(--pd-navy)]">
                Score: {quizResult.score} / {COURSE.quiz.length}
              </p>
              {quizResult.passed ? (
                <div className="mt-3 border-2 border-[#58b47a] bg-[#e3f5e9] p-4">
                  <h3 className="text-[1.05rem] text-[var(--pd-navy)]">{COURSE.readyTitle}</h3>
                  <p className="mt-1 text-[14px] text-[var(--pd-slate)]">Print the cheat sheet and keep it at the chair.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <CtaLink href={COURSE.ctaHref}>{COURSE.ctaLabel}</CtaLink>
                    <button
                      type="button"
                      onClick={() => printCheatSheet(COURSE)}
                      className="border border-[var(--pd-navy)] px-4 text-[14px] font-medium text-[var(--pd-navy)]"
                    >
                      Print cheat sheet
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3">
                  <p className="text-[14px] text-[var(--pd-slate)]">
                    You need {COURSE.passScore} correct. Review the lessons, then retry the questions you missed.
                  </p>
                  <button
                    type="button"
                    onClick={retryMissed}
                    className="mt-3 bg-[var(--pd-teal-dark)] px-3.5 py-2 text-[14px] font-semibold text-white"
                  >
                    Retry missed questions
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <section className="mt-5 border border-[var(--pd-border)] bg-white p-5">
        <h2 className="text-[1.35rem] text-[var(--pd-navy)]">Chairside cheat sheet</h2>
        <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-[var(--pd-slate)]">
          One page with the numbers and the order of steps. Print it or save it as a PDF and keep it at the chair.
        </p>
        <button
          type="button"
          onClick={() => printCheatSheet(COURSE)}
          className="mt-3 bg-[var(--pd-teal-dark)] px-3.5 py-2 text-[14px] font-semibold text-white"
        >
          Print cheat sheet
        </button>
      </section>

      <p className="mt-8 max-w-3xl text-[13px] leading-relaxed text-[var(--pd-muted)]">
        {COURSE.attribution}{" "}
        <a href={JB_TRAY_GUIDE_PATH} className="font-medium text-[var(--pd-teal-dark)] hover:underline">
          Tray reference
        </a>
      </p>
    </article>
  );
}

export default function ImpressionTrainingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const course = trainingCourseById(searchParams.get("course"));

  function selectCourse(id: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (id === TRAINING_COURSES[0].id) params.delete("course");
    else params.set("course", id);
    const query = params.toString();
    router.replace(query ? `${IMPRESSION_TRAINING_PATH}?${query}` : IMPRESSION_TRAINING_PATH, { scroll: false });
  }

  return (
    <div className="lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      <nav aria-label="Training videos" className="mb-4 space-y-4 lg:sticky lg:top-[5.25rem] lg:mb-0">
        <CoursePicker label="101" items={TRAINING_LECTURES} currentId={course.id} onSelect={selectCourse} />
        <CoursePicker label="Cases" items={TRAINING_CASES} currentId={course.id} onSelect={selectCourse} />
      </nav>
      <CourseSession key={course.id} course={course} />
    </div>
  );
}

function CoursePicker({
  label,
  items,
  currentId,
  onSelect,
}: {
  label: string;
  items: readonly TrainingCourse[];
  currentId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pd-teal-dark)]">{label}</p>
      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((item) => {
          const selected = item.id === currentId;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={selected ? "true" : undefined}
              onClick={() => onSelect(item.id)}
              className={cn(
                "w-[11.5rem] shrink-0 border-2 bg-white px-3 py-2 text-left lg:w-full",
                selected ? "border-[var(--pd-teal-dark)] bg-[var(--pd-teal)]/10" : "border-[var(--pd-border)]",
              )}
            >
              <span className="block text-[14px] font-semibold text-[var(--pd-navy)]">{item.pickerTitle}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-[var(--pd-slate)]">{item.pickerDetail}</span>
              <span className="mt-1 block text-[11px] font-medium text-[var(--pd-muted)]">
                {item.pills[0]} · {item.pills[1].replace("About ", "")}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
