import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BrandGlyph } from "@/components/BrandMark";
import {
  type CertificateData,
  formatIssueDate,
  formatYearsServed,
  ordinal,
} from "@/lib/certificates";

/* The certificate is drawn on a fixed A4-landscape canvas (297 × 210 mm at
   96 dpi) so it prints and exports at one size. On screen, CertificateFrame
   scales that canvas down to fit its container. Colours come from the raw
   brand ramp, not the semantic tokens, so the certificate looks the same on
   any surface. */
export const CERTIFICATE_WIDTH = 1123;
export const CERTIFICATE_HEIGHT = 794;

const Star = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
    <path d="M12 2.6l2.83 5.73 6.32.92-4.57 4.46 1.08 6.3L12 17.03l-5.66 2.98 1.08-6.3L2.85 9.25l6.32-.92Z" />
  </svg>
);

/* The name prints as large as fits on one line, between these sizes. A name
   still too wide at the smallest size wraps onto a second line. */
const NAME_MAX_PX = 62;
const NAME_MIN_PX = 38;

const useFittedFontSize = (text: string) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const [size, setSize] = useState(NAME_MAX_PX);
  const [wrap, setWrap] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.whiteSpace = "nowrap";
      let px = NAME_MAX_PX;
      el.style.fontSize = `${px}px`;
      while (px > NAME_MIN_PX && el.scrollWidth > el.clientWidth) {
        px -= 2;
        el.style.fontSize = `${px}px`;
      }
      const fits = el.scrollWidth <= el.clientWidth;
      el.style.whiteSpace = "";
      setSize(px);
      setWrap(!fits);
    };
    fit();
    // Widths change once the web font finishes loading.
    document.fonts?.ready.then(fit);
  }, [text]);

  return { ref, size, wrap };
};

type CertificateProps = CertificateData & {
  /** Transparent PNG of the convener's signature. The line is left blank without one. */
  signatureSrc?: string;
};

export const Certificate = ({
  name,
  serial,
  edition,
  eventYear,
  yearsServed,
  issuedOn,
  signatureSrc,
}: CertificateProps) => {
  const years = [...new Set(yearsServed)].sort((a, b) => a - b);
  const starCount = years.length;
  const fittedName = useFittedFontSize(name);

  return (
    <div
      className="certificate-canvas relative flex overflow-hidden bg-brand-paper font-sans text-brand-ink"
      style={{ width: CERTIFICATE_WIDTH, height: CERTIFICATE_HEIGHT }}
    >
      {/* Navy band: identity on top, years of service at the foot. */}
      <aside className="relative flex w-[300px] shrink-0 flex-col justify-between bg-gradient-ground px-10 py-12 text-brand-paper">
        <div>
          <BrandGlyph className="h-16 w-16" tone="onGround" />
          <p className="mt-5 text-[28px] font-extrabold leading-none tracking-tight">Feed to Rise</p>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-lead-soft">
            Nourish. Equip. Rise.
          </p>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-paper/70">Years of service</p>
          <div className="mt-3 flex flex-wrap gap-1" aria-label={`${starCount} ${starCount === 1 ? "star" : "stars"}`}>
            {years.map((year) => (
              <Star key={year} className="h-6 w-6 fill-brand-lead" />
            ))}
          </div>
          <p className="mt-3 text-[44px] font-extrabold leading-none tracking-tight">
            {starCount}
            <span className="ml-2 text-[18px] font-bold tracking-normal text-brand-paper/80">
              {starCount === 1 ? "year" : "years"}
            </span>
          </p>
          <p className="mt-1.5 text-[13px] font-medium text-brand-paper/70">{formatYearsServed(years)}</p>
        </div>
      </aside>

      {/* Lead-coloured rule where the band meets the paper. */}
      <div className="w-[6px] shrink-0 bg-brand-lead" />

      <main className="flex min-w-0 flex-1 flex-col px-16 pb-10 pt-14">
        <p className="text-[13px] font-bold uppercase tracking-[0.3em] text-primary-ink">Certificate of Appreciation</p>
        <p className="mt-10 text-[17px] text-brand-ink/70">This certificate is presented to</p>
        <p
          ref={fittedName.ref}
          className="mt-3 font-extrabold leading-[1.02] text-brand-ground"
          style={{
            fontSize: fittedName.size,
            letterSpacing: "-0.035em",
            whiteSpace: fittedName.wrap ? "normal" : "nowrap",
          }}
        >
          {/* Lines break only between names, never at a hyphen inside one. */}
          {name.split(/\s+/).map((part, i) => (
            <span key={i}>
              {i > 0 && " "}
              <span className="whitespace-nowrap">{part}</span>
            </span>
          ))}
        </p>
        <div className="mt-6 h-[3px] w-20 rounded-full bg-brand-lead" />
        <p className="mt-6 max-w-[620px] text-[19px] leading-relaxed text-brand-ink/80">
          in recognition of your volunteer contribution to the success of the{" "}
          <span className="font-semibold text-brand-ink">{ordinal(edition)} Feed to Rise Annual Street Outreach</span>{" "}
          <span className="whitespace-nowrap">({eventYear})</span>.
        </p>

        <div className="mt-auto grid grid-cols-2 gap-14">
          <div>
            <div className="flex h-16 items-end">
              {signatureSrc && <img src={signatureSrc} alt="" className="max-h-16 w-auto" />}
            </div>
            <div className="border-t-2 border-brand-ink/80 pt-2.5">
              <p className="text-[14px] font-bold uppercase tracking-[0.08em]">Mmesoma Anita Ogbuagu</p>
              <p className="text-[13px] text-brand-ink/70">Convener, Feed to Rise</p>
            </div>
          </div>
          <div>
            <div className="flex h-16 items-end pb-2">
              <p className="text-[20px] font-semibold">{formatIssueDate(issuedOn)}</p>
            </div>
            <div className="border-t-2 border-brand-ink/80 pt-2.5">
              <p className="text-[14px] font-bold uppercase tracking-[0.08em]">Date</p>
            </div>
          </div>
        </div>

        <div className="mt-9 flex items-end justify-between border-t border-brand-ink/15 pt-4 text-[11px] text-brand-ink/60">
          <p>Feed to Rise · Registered with the CAC, Nigeria · Reg. No. 6904063</p>
          <p>
            Certificate No.{" "}
            <span className="font-mono text-[13px] font-semibold tracking-wide text-brand-ink">{serial}</span>
          </p>
        </div>
      </main>
    </div>
  );
};

/** Scales the fixed-size certificate to the width of its container. */
export const CertificateFrame = (props: CertificateProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / CERTIFICATE_WIDTH));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="w-full">
      <div className="certificate-frame overflow-hidden rounded-lg shadow-glow" style={{ height: CERTIFICATE_HEIGHT * scale }}>
        <div className="certificate-scale origin-top-left" style={{ transform: `scale(${scale})` }}>
          <Certificate {...props} />
        </div>
      </div>
    </div>
  );
};
