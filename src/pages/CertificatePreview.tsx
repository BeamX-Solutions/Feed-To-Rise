import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CertificateFrame } from "@/components/Certificate";
import { FIRST_OUTREACH_YEAR, editionForYear, formatSerial } from "@/lib/certificates";

/* Internal preview of the volunteer certificate. Not linked from the nav;
   it exists so the team can review the design and test print/PDF output
   before certificates are issued from real volunteer records. */
const EVENT_YEAR = 2026;
const MAX_YEARS = EVENT_YEAR - FIRST_OUTREACH_YEAR + 1;

const clampYears = (value: string | null) => {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isNaN(n) ? MAX_YEARS : Math.min(MAX_YEARS, Math.max(1, n));
};

export default function CertificatePreview() {
  // ?name=...&years=... prefill the form, so a preview can be shared as a link.
  const [params] = useSearchParams();
  const [name, setName] = useState(params.get("name") ?? "Full Name");
  const [yearCount, setYearCount] = useState(clampYears(params.get("years")));

  // Internal page: keep it out of search results.
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const yearsServed = Array.from({ length: yearCount }, (_, i) => EVENT_YEAR - yearCount + 1 + i);

  return (
    <div className="min-h-screen py-12 md:py-16 print:min-h-0 print:p-0">
      <div className="container mx-auto px-4 print:max-w-none print:p-0">
        <div className="mx-auto max-w-5xl space-y-8 print:max-w-none print:space-y-0">
          <div className="space-y-3 print:hidden">
            <p className="eyebrow">Internal preview</p>
            <h1 className="text-3xl md:text-4xl">Volunteer certificate</h1>
            <p className="max-w-2xl text-muted-foreground">
              Adjust the name and years of service to check the layout. Print saves an A4 landscape PDF.
            </p>
          </div>

          <div className="grid gap-6 rounded-xl border border-border bg-card p-6 md:grid-cols-[1fr_1fr_auto] md:items-end print:hidden">
            <div className="space-y-2">
              <Label htmlFor="cert-name">Name</Label>
              <Input id="cert-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-3">
              <Label htmlFor="cert-years">Years of service: {yearCount}</Label>
              <Slider
                id="cert-years"
                min={1}
                max={MAX_YEARS}
                step={1}
                value={[yearCount]}
                onValueChange={([value]) => setYearCount(value)}
              />
            </div>
            <Button onClick={() => window.print()}>
              <Printer className="mr-2 h-4 w-4" />
              Print / save PDF
            </Button>
          </div>

          <CertificateFrame
            name={name || "Full Name"}
            serial={formatSerial(EVENT_YEAR, 1)}
            edition={editionForYear(EVENT_YEAR)}
            eventYear={EVENT_YEAR}
            yearsServed={yearsServed}
            issuedOn="2026-02-15"
          />
        </div>
      </div>
    </div>
  );
}
