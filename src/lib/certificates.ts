/**
 * Volunteer certificate helpers.
 *
 * Serials read FTR-<issue year>-<sequence>, e.g. FTR-2026-0042. The sequence
 * restarts each year and is assigned at issue time, so a serial maps to
 * exactly one certificate and can be looked up later to verify it.
 */

export type CertificateData = {
  /** Volunteer's name exactly as it should print. */
  name: string;
  serial: string;
  /** Outreach edition this certificate is for, e.g. 7 for the 2026 outreach. */
  edition: number;
  /** Year of the outreach this certificate is for. */
  eventYear: number;
  /** Every outreach year the volunteer served in, this one included. One star each. */
  yearsServed: number[];
  /** ISO date the certificate was issued. */
  issuedOn: string;
};

/** The first annual street outreach ran on 14 February 2020, so 2020 is edition 1. */
export const FIRST_OUTREACH_YEAR = 2020;

export const editionForYear = (year: number) => year - FIRST_OUTREACH_YEAR + 1;

export const formatSerial = (year: number, sequence: number) =>
  `FTR-${year}-${String(sequence).padStart(4, "0")}`;

export const ordinal = (n: number) => {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
};

/** "2020–2026" for an unbroken run, otherwise the years listed: "2021, 2023, 2026". */
export const formatYearsServed = (years: number[]) => {
  const sorted = [...new Set(years)].sort((a, b) => a - b);
  if (sorted.length === 0) return "";
  if (sorted.length === 1) return String(sorted[0]);
  const unbroken = sorted.every((year, i) => i === 0 || year === sorted[i - 1] + 1);
  return unbroken ? `${sorted[0]}–${sorted[sorted.length - 1]}` : sorted.join(", ");
};

/** "15th February, 2026", matching the date style on earlier certificates. */
export const formatIssueDate = (iso: string) => {
  const date = new Date(`${iso}T00:00:00`);
  const month = date.toLocaleDateString("en-GB", { month: "long" });
  return `${ordinal(date.getDate())} ${month}, ${date.getFullYear()}`;
};
