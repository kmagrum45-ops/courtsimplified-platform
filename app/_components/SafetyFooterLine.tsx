import Link from "next/link";

/**
 * THE SAFETY LINE IN EVERY PAGE'S FOOTER (site owner, 2026-10-29, verbatim): "always one
 * small-print line in the footer, 'If you feel you are in immediate danger, call 911',
 * with a link to the other support lines." Rendered once, by the root layout, so every
 * page has it by construction and no page can be missed off. Since 29 Dec 2026 (site owner)
 * it is the one place the site gives these resources: the story safety check and every
 * safety, crisis and emergency panel were removed, in all three courts.
 */
export const SAFETY_FOOTER_LINE = "If you feel you are in immediate danger, call 911";
export const SUPPORT_LINES_HREF = "/support";

export default function SafetyFooterLine() {
  return (
    <p data-testid="safety-footer-line" className="text-xs leading-5 text-[#7B8491]">
      {SAFETY_FOOTER_LINE}.{" "}
      <Link href={SUPPORT_LINES_HREF} className="font-semibold underline transition hover:text-[#2FB8AC]">
        Other support lines
      </Link>
    </p>
  );
}
