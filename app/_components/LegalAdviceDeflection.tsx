"use client";

import { REFERRAL_RESOURCES, OUT_OF_SCOPE_MESSAGE } from "@/src/lib/content-library/referralResources";

/**
 * What a user sees when we cannot help them: the matter is outside Ontario, or outside the
 * three court paths. Say plainly that we cannot, then give somewhere real to go.
 *
 * (Until 29 Dec 2026 it had a second case, a request for legal advice, raised by the story
 * safety check. The site owner removed that check, and the case went with it.)
 *
 * *** EVERY WORD HERE IS FIXED ***
 *
 * The message is a constant from the content library and the resources are a
 * static list with verified URLs. Nothing a model wrote appears.
 *
 * *** WHAT THIS DELIBERATELY DOES NOT DO ***
 *
 * It does not hedge toward an answer, hint at one, or say "generally speaking".
 * A partial answer to a legal question is still a legal answer, and it is worse
 * than none because it sounds authoritative while being unreliable.
 */
export default function LegalAdviceDeflection(_props: { reason: "out-of-scope" }) {
  const heading = "This isn't something we cover";
  const message = OUT_OF_SCOPE_MESSAGE;

  return (
    <section
      role="note"
      aria-live="polite"
      data-testid="out-of-scope-deflection"
      className="rounded-3xl border-2 border-[#2f7d67] bg-[#f8fcfa] p-5"
    >
      <h3 className="text-lg font-bold text-[#10231f]">
        {heading}
      </h3>

      <p className="mt-2 text-[15px] leading-7 text-[#24463d]">
        {message}
      </p>

      <ul className="mt-4 space-y-3">
        {REFERRAL_RESOURCES.map((resource) => (
          <li key={resource.id} className="rounded-2xl border border-[#d8e6df] bg-white p-4">
            <a
              href={resource.url}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#2f7d67] underline"
            >
              {resource.name}
            </a>
            <p className="mt-1 text-sm leading-6 text-[#4d675f]">{resource.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
