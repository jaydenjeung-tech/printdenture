import {
  JB_TRAY_ATTRIBUTION,
  JB_TRAY_GUIDE_PATH,
  JB_TRAY_VIDEOS,
} from "@/lib/guides/jb-tray-guide";
import { IMPRESSION_TRAINING, type FollowStep } from "@/lib/guides/impression-training";
import {
  GuideAttribution,
  GuideHero,
  GuideNavPills,
  GuideSectionHeader,
  GuideTip,
} from "@/components/marketing/guide-ui";
import { CtaLink } from "@/components/marketing/primitives";

const chairsideVideo = JB_TRAY_VIDEOS[0];

function FollowSteps({ steps }: { steps: readonly FollowStep[] }) {
  return (
    <ol className="border border-[var(--pd-border)] bg-white divide-y divide-[var(--pd-border)] mb-16">
      {steps.map((step, index) => (
        <li key={step.title} className="flex gap-4 p-5 sm:p-6">
          <span className="w-8 h-8 border border-[var(--pd-teal)]/30 bg-[var(--pd-teal)]/5 text-[var(--pd-teal-dark)] text-sm font-semibold flex items-center justify-center shrink-0">
            {index + 1}
          </span>
          <div className="min-w-0">
            <p className="text-[16px] font-semibold text-[var(--pd-navy)]">{step.title}</p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pd-muted)]">
              Do this
            </p>
            <p className="mt-1 text-[15px] leading-relaxed text-[var(--pd-slate)]">{step.do}</p>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pd-teal-dark)]">
              Done when
            </p>
            <p className="mt-1 text-[15px] leading-relaxed text-[var(--pd-navy)]">{step.done}</p>
            {step.again && (
              <>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pd-muted)]">
                  If it is not done
                </p>
                <p className="mt-1 text-[15px] leading-relaxed text-[var(--pd-slate)]">{step.again}</p>
              </>
            )}
            {step.note && <GuideTip>{step.note}</GuideTip>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function CheckList({
  items,
}: {
  items: readonly { title: string; detail: string }[];
}) {
  return (
    <ul className="border border-[var(--pd-border)] bg-white divide-y divide-[var(--pd-border)] mb-16">
      {items.map((item) => (
        <li key={item.title} className="flex gap-4 px-5 py-4">
          <span
            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-[var(--pd-teal)] text-[12px] font-semibold text-[var(--pd-teal-dark)]"
            aria-hidden
          >
            ✓
          </span>
          <div>
            <p className="text-[15px] font-medium text-[var(--pd-navy)]">{item.title}</p>
            <p className="mt-1 text-[14px] leading-relaxed text-[var(--pd-slate)]">{item.detail}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function ImpressionTrainingContent() {
  return (
    <article>
      <GuideHero
        eyebrow={IMPRESSION_TRAINING.eyebrow}
        title={IMPRESSION_TRAINING.title}
        subtitle={IMPRESSION_TRAINING.subtitle}
        description={IMPRESSION_TRAINING.description}
        image="/images/jb-tray/product.jpg"
        imageAlt="JB Tray — Just Border impression tray"
        nav={<GuideNavPills sections={IMPRESSION_TRAINING.lessons.map((lesson) => ({ id: lesson.id, label: lesson.nav }))} />}
      >
        <CtaLink href="#setup">Start at the tray table</CtaLink>
      </GuideHero>

      <div className="border border-[var(--pd-border)] bg-white mb-16">
        <p className="px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--pd-teal-dark)] border-b border-[var(--pd-border)]">
          You finish with
        </p>
        <ul className="grid grid-cols-1 md:grid-cols-3">
          {IMPRESSION_TRAINING.finishWith.map((item, index) => (
            <li
              key={item}
              className={`px-5 py-4 text-[15px] leading-relaxed text-[var(--pd-slate)] ${
                index > 0 ? "border-t md:border-t-0 md:border-l border-[var(--pd-border)]" : ""
              }`}
            >
              {item}
            </li>
          ))}
        </ul>
      </div>

      {IMPRESSION_TRAINING.lessons.map((lesson, lessonIndex) => (
        <section key={lesson.id}>
          <GuideSectionHeader
            id={lesson.id}
            num={lessonIndex + 1}
            title={lesson.title}
            description={lesson.lead}
          />
          {lesson.know && (
            <p className="mb-6 text-[15px] leading-relaxed text-[var(--pd-slate)] max-w-3xl">{lesson.know}</p>
          )}
          {lesson.video && (
            <div className="max-w-3xl border border-[var(--pd-border)] bg-white overflow-hidden mb-16">
              <div className="relative aspect-video bg-[var(--pd-navy)]">
                <iframe
                  src={`https://www.youtube.com/embed/${chairsideVideo.youtubeId}?rel=0`}
                  title={chairsideVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0"
                />
              </div>
              <div className="p-4 border-t border-[var(--pd-border)]">
                <p className="text-sm font-semibold text-[var(--pd-navy)]">{chairsideVideo.title}</p>
                <p className="text-[13px] text-[var(--pd-muted)] mt-1 leading-relaxed">
                  Watch it once. Then do the upper tray.
                </p>
              </div>
            </div>
          )}
          {lesson.steps && <FollowSteps steps={lesson.steps} />}
          {lesson.checks && <CheckList items={lesson.checks} />}
        </section>
      ))}

      <div className="flex flex-wrap gap-3 mb-10">
        <CtaLink href="/first-case">Start the first case</CtaLink>
        <CtaLink href={JB_TRAY_GUIDE_PATH} variant="secondary">
          Tray reference
        </CtaLink>
      </div>

      <GuideAttribution
        text={JB_TRAY_ATTRIBUTION.note}
        link={{ href: `${JB_TRAY_GUIDE_PATH}#videos`, label: "laboratory video" }}
      />
    </article>
  );
}
