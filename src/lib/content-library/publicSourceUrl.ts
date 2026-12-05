/**
 * The address a READER can open for a source the content cites.
 *
 * *** WHY (2026-09-30 accuracy audit) ***
 *
 * Content is verified against copies kept in the repository, and many entries
 * record the address that was actually read:
 *
 *   - e-Laws ".doc" downloads (https://www.ontario.ca/laws/docs/980258_e.doc).
 *     They resolve, but a reader who clicks "Source" gets a Word file instead
 *     of the law's page.
 *   - Supreme Court of Canada decisions saved as PDFs under docs/sources/.
 *     Rendered as a link, "docs/sources/grant-v-torstar-2009-SCC-61.pdf" is a
 *     relative path on this site and opens a 404 page. 49 catalogue entries
 *     linked that way.
 *
 * This keeps the verified address in the content (the verification log and
 * its checks depend on it) and translates only at the moment a link is shown.
 * An address it cannot translate to a public page returns undefined, so the
 * page shows no link rather than a broken one; the citation text still names
 * the decision.
 *
 * Decision addresses come from docs/sources/README.md ("Retrieved from"),
 * where each PDF's origin was recorded when it was downloaded.
 */

import verifiedCanlii from "./canliiVerifiedUrls.json";

const SCC = (id: number) => `https://decisions.scc-csc.ca/scc-csc/scc-csc/en/item/${id}/index.do`;
const ONCA = (year: number, number: string) => `https://www.ontariocourts.ca/decisions/${year}/${year}ONCA${number}.htm`;

/**
 * Court of Appeal for Ontario decisions that were stored with a coadecisions.ontariocourts.ca address (item or document id). On 6 Dec 2026 that
 * host answered 403 Forbidden to every one of them in a real browser (Playwright, a person's own user-agent), so none opens as that case; the
 * court's own ontariocourts.ca page for the same decision is used where it opens (title and neutral citation read), else nothing.
 * Not opening today, no page: Kaiman v. Graham, 2009 ONCA 77 (item 8644) and Jaffer v. York University, 2010 ONCA 654 (item 9970): ontariocourts.ca
 * has no page for decisions before 2011. NOT permanently dead: the 403s may be this laptop's address blocked after bulk fetching, not the court's host closed;
 * retry both from a different network (docs/status/places/not-fixed.md section 8) and restore them if their coadecisions pages open.
 */
const COA_ITEM_PAGE: Record<number, string | undefined> = {
  10962: ONCA(2012, "0032"), // Jones v. Tsige
  19170: ONCA(2020, "0714"), // Jesan Real Estate Ltd. v. Doyle
  15837: ONCA(2017, "0442"), // Letestu Estate v. Ritlyn Investments Limited
  15800: ONCA(2017, "0402"), // Brake v. PJ-M2R Restaurant Inc.
  18855: ONCA(2020, "0391"), // Waksdale v. Swegon North America Inc.
  8644: undefined,
  9970: undefined,
};
const COA_ADDRESS = /^https:\/\/coadecisions\.ontariocourts\.ca\/coa\/coa\/en\/(?:item\/(\d+)\/index\.do|(\d+)\/1\/document\.do)$/;

/** docs/sources/<file> -> the official page it was downloaded from. */
const DECISION_PAGES: Record<string, string> = {
  "clements-v-clements-2012-SCC-32.pdf": SCC(9992),
  "cooper-v-hobart-2001-SCC-79.pdf": SCC(1920),
  "ryan-v-victoria-city-1999-1-SCR-201.pdf": SCC(1679),
  "waldick-v-malcolm-1991-2-SCR-456.pdf": SCC(777),
  "myers-v-peel-county-board-of-education-1981-2-SCR-21.pdf": SCC(2521),
  "sattva-capital-corp-v-creston-moly-corp-2014-SCC-53.pdf": SCC(14302),
  "bhasin-v-hrynew-2014-SCC-71.pdf": SCC(14438),
  "cm-callow-inc-v-zollinger-2020-SCC-45.pdf": SCC(18613),
  "fidler-v-sun-life-assurance-co-2006-SCC-30.pdf": SCC(2303),
  "tercon-contractors-ltd-v-british-columbia-2010-SCC-4.pdf": SCC(7843),
  "uber-technologies-inc-v-heller-2020-SCC-16.pdf": SCC(18406),
  "queen-v-cognos-inc-1993-1-SCR-87.pdf": SCC(949),
  "red-deer-college-v-michaels-1976-2-SCR-324.pdf": SCC(2693),
  "southcott-estates-v-toronto-catholic-district-school-board-2012-SCC-51.pdf": SCC(12612),
  "whiten-v-pilot-insurance-2002-SCC-18.pdf": SCC(1956),
  "pecore-v-pecore-2007-SCC-17.pdf": SCC(2355),
  "machtinger-v-hoj-industries-1992-1-SCR-986.pdf": SCC(872),
  "honda-canada-v-keays-2008-SCC-39.pdf": SCC(5667),
  "grant-v-torstar-2009-SCC-61.pdf": SCC(7837),
  "hill-v-church-of-scientology-1995-2-SCR-1130.pdf": SCC(1285),
  "grant-thornton-v-new-brunswick-2021-SCC-31.pdf": SCC(18964),
  "pioneer-corp-v-godfrey-2019-SCC-42.pdf": SCC(17917),
  // Kerr's English text was re-fetched from the SCC site (item 7922), which is
  // the address crossForumNotes.ts already cites.
  "kerr-v-baranow-2011-SCC-10.pdf": SCC(7922),
  // Downloaded from CanLII, but linked to the court's own page (owner, 6 Dec 2026: a CanLII link nobody can check is not shown).
  // Each id was fetched (HTTP 200); the page title is the case, and the PDF at /en/<id>/1/document.do opens with its neutral
  // citation ("Neutral citation: 2004 SCC 25." and "2008 SCC 27.").
  "garland-v-consumers-gas-2004-SCC-25.pdf": SCC(2138),
  "mustapha-v-culligan-2008-SCC-27.pdf": SCC(4637),
  // moore-v-sweet-2018-SCC-52.pdf: no verified public address on record, so no link.
  // Saved as text or HTML only; addresses from docs/sources/README.md ("Retrieved from").
  "nelson-city-v-marchi-2021-SCC-41.pdf": SCC(19036),
  "snell-v-farrell-1990-2-SCR-311.pdf": SCC(634),
  "jones-v-tsige-2012-ONCA-32.pdf": COA_ITEM_PAGE[10962]!,
  "jesan-real-estate-v-doyle-2020-ONCA-714.pdf": COA_ITEM_PAGE[19170]!,
  "antrim-truck-centre-v-ontario-2013-SCC-13.pdf": SCC(12887),
  "non-marine-underwriters-v-scalera-2000-SCC-24.pdf": SCC(1786),
  "merrifield-v-canada-2019-ONCA-205.pdf": "https://www.ontariocourts.ca/decisions/2019/2019ONCA0205.htm",
  "tms-lighting-v-kjs-transport-2014-ONCA-1.pdf": "https://www.ontariocourts.ca/decisions/2014/2014ONCA0001.htm",
  // Every other saved decision, from its "Retrieved from" address in docs/sources/README.md (2026-10-07).
  "andrews-v-grand-and-toy-1978-2-SCR-229.pdf": SCC(2587),
  "barendregt-v-grebliunas-2022-SCC-22.pdf": SCC(19396),
  "bce-v-1976-debentureholders-2008-SCC-69.pdf": SCC(6238),
  "bracklow-v-bracklow-1999-1-SCR-420.pdf": SCC(1688),
  "brake-v-pj-m2r-restaurant-2017-ONCA-402.pdf": COA_ITEM_PAGE[15800]!,
  "colucci-v-colucci-2021-SCC-24.pdf": SCC(18909),
  "danyluk-v-ainsworth-2001-SCC-44.pdf": "https://decisions.scc-csc.ca/scc-csc/scc-csc/en/1882/1/document.do",
  "dbs-v-srg-2006-SCC-37.pdf": SCC(2311),
  "henry-v-british-columbia-2015-SCC-24.pdf": SCC(15329),
  "hryniak-v-mauldin-2014-SCC-7.pdf": SCC(13427),
  "letestu-estate-v-ritlyn-2017-ONCA-442.pdf": COA_ITEM_PAGE[15837]!,
  "matthews-v-ocean-nutrition-2020-SCC-26.pdf": SCC(18496),
  "miazga-v-kvello-estate-2009-SCC-51.pdf": SCC(7827),
  "michel-v-graydon-2020-SCC-24.pdf": SCC(18460),
  "miglin-v-miglin-2003-SCC-24.pdf": SCC(2055),
  "moge-v-moge-1992-3-SCR-813.pdf": SCC(946),
  "moore-v-british-columbia-education-2012-SCC-61.pdf": SCC(12680),
  "nelles-v-ontario-1989-2-SCR-170.pdf": SCC(499),
  "pintea-v-johns-2017-SCC-23.pdf": SCC(16589),
  "pointes-protection-2020-SCC-22.pdf": SCC(18458),
  "potter-v-nb-legal-aid-2015-SCC-10.pdf": SCC(14677),
  "rankin-v-jj-2018-SCC-19.pdf": SCC(17085),
  "rick-v-brandsema-2009-SCC-10.pdf": SCC(6396),
  "saadati-v-moorhead-2017-SCC-28.pdf": SCC(16664),
  "vancouver-city-v-ward-2010-SCC-27.pdf": SCC(7868),
  "vout-v-hay-1995-2-SCR-876.pdf": SCC(1273),
  "waksdale-v-swegon-2020-ONCA-391.pdf": COA_ITEM_PAGE[18855]!,
  "wic-radio-v-simpson-2008-SCC-40.pdf": SCC(5670),
};

/**
 * A decision's text derived from its PDF (`<name>.english.txt`,
 * `<name>.html.txt`, `<name>.txt`) is the same decision, so it opens the same
 * official page as `<name>.pdf`.
 */
function decisionPage(file: string): string | undefined {
  const base = file.replace(/\.(?:english\.txt|html\.txt|txt|pdf)$/, "");
  return DECISION_PAGES[`${base}.pdf`];
}

/**
 * Decisions we do not hold a saved copy of, linked to the court's own page. Each was fetched on 6 Dec 2026 (HTTP 200), its title is the
 * case, and its neutral citation was read in the decision's own header (an independent reader, three re-fetched by hand). Not here, and
 * so shown with no link until the owner clicks the CanLII address: 2018 SCC 5, 2010 ONCA 230 and the pre-neutral-citation ones
 * (1975 CanLII 15, 1994 CanLII 28 and 117, 1999 CanLII 2052, 2004 CanLII 14579): no official page could be tied to them.
 * Carey v. Laiken, 2015 SCC 17 (item 15289) is the page README.md records; its title was read but its header was not.
 */
const SCC_PAGES_BY_CITATION: Record<string, string> = {
  "2011 SCC 42": SCC(7957), // R. v. Imperial Tobacco Canada Ltd.
  "2011 SCC 64": SCC(7982), // L.M.P. v. L.S.
  "2015 SCC 17": SCC(15289), // Carey v. Laiken
};
const ONCA_PAGES_BY_CITATION: Record<string, string> = {
  "2013 ONCA 131": ONCA(2013, "0131"), // Enbridge Gas Distribution Inc. v. Froese
  "2014 ONCA 194": ONCA(2014, "0194"), // Mountain View Farms Ltd. v. McQueen
  "2015 ONCA 173": ONCA(2015, "0173"), // H.B. Fuller Company v. Rogers (Rogers Law Office)
  "2015 ONCA 450": ONCA(2015, "0450"), // Roberts v. Roberts
  "2018 ONCA 840": ONCA(2018, "0840"), // Beaver v. Hill
  "2018 ONCA 867": ONCA(2018, "0867"), // Mattina v. Mattina
  "2019 ONCA 316": ONCA(2019, "0316"), // Kawartha-Haliburton Children's Aid Society v. M.W.
};

/** "2008 SCC 27" -> the court's own page, from the lists above (a file name ending -2008-SCC-27.pdf, or a fetched page). */
const PAGE_BY_CITATION: Record<string, string> = { ...SCC_PAGES_BY_CITATION, ...ONCA_PAGES_BY_CITATION };
for (const [file, page] of Object.entries(DECISION_PAGES)) {
  const m = /-(\d{4})-(SCC|ONCA)-(\d+)\.pdf$/.exec(file);
  if (m) PAGE_BY_CITATION[`${m[1]} ${m[2]} ${m[3]}`] = page;
}

// A CanLII address: decision text lives there and nobody here may fetch it to check it (CanLII Terms of Use s. 5.1).
const CANLII = /^https?:\/\/(?:[a-z0-9-]+\.)*canlii\.(?:org|ca)\//i;
const CANLII_NEUTRAL = /\/doc\/\d{4}\/(\d{4})(scc|onca)(\d+)\/\1\2\3\.html?$/i;

/**
 * The one place a CanLII address becomes a link a person sees (owner, 6 Dec 2026): the court's own page for the same decision where
 * this file knows one (fetched, 200, title matching), else the address only if the owner has clicked it and listed it in
 * canliiVerifiedUrls.json, else nothing: the citation text still names the decision.
 */
function canliiLink(url: string): string | undefined {
  const m = CANLII_NEUTRAL.exec(url);
  const court = m ? PAGE_BY_CITATION[`${m[1]} ${m[2].toUpperCase()} ${m[3]}`] : undefined;
  if (court) return court;
  return (verifiedCanlii.verified as { url: string }[]).some((entry) => entry.url === url) ? url : undefined;
}

const ELAWS_DOC = /^https:\/\/www\.ontario\.ca\/laws\/docs\/(?:elaws_(?:statutes|regs)_)?([a-z0-9]+)_e\.doc$/;

export function publicSourceUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  const elaws = ELAWS_DOC.exec(url);
  if (elaws) {
    const code = elaws[1];
    // Regulations are numbered by year and number (980258, 000626); statutes
    // by year, letter and number (90c43, 02l24).
    return /^\d{6}$/.test(code)
      ? `https://www.ontario.ca/laws/regulation/${code}`
      : `https://www.ontario.ca/laws/statute/${code}`;
  }
  const local = /^(?:\.\/)?docs\/sources\/(?:decisions\/)?([^/]+)$/.exec(url);
  if (local) return decisionPage(local[1]);
  if (CANLII.test(url)) return canliiLink(url);
  const coa = COA_ADDRESS.exec(url);
  if (coa) return COA_ITEM_PAGE[Number(coa[1] ?? coa[2])];
  return /^https?:\/\//.test(url) ? url : undefined;
}
