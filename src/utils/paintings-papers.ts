// "paintings and papers" — read from a tab of the Google Doc when the site builds.
//
// Writing in the doc (the tab linked in src/data/worlds.ts):
//
//   Paintings                          ← a line that just says "Paintings" starts that section
//   1. The Birth of Venus by Sandro Botticelli (1485)      ← one line per item: title, by, year
//   Why I love it, in as many sentences as you like.      ← the lines after it are the description
//   (paste the painting's image into the doc under its title, or link the title)
//
//   Papers                             ← and "Papers" starts the other one
//   1. The Market for "Lemons" by George Akerlof (1970)   ← link the title to the paper
//   What it argues and why it stuck with me.
//
// Each item's first line can be written any of these ways:
//   Title by Artist (1885)  ·  Title — Artist, 1885  ·  Title, Artist, 1885  ·  just the title
// Numbering, bullets, bold or headings for item titles all work.
// Images: an image pasted in the doc is used first; otherwise a Wikimedia Commons
// link on the title; otherwise the build looks the painting up on Wikimedia Commons.
// Details can be written on their own lines under any item:
//   Authors: Emir Kamenica & Matthew Gentzkow   Year: 2011   Venue: American Economic Review   DOI: 10.1257/aer.101.6.2590
// Papers: anything not written out is filled in by the rules under "paper details" below.

export type Curio = {
  kind: "painting" | "paper";
  title: string;
  by?: string;
  year?: string;
  where?: string;
  url?: string;
  image?: string;
  imageLarge?: string;
  width?: number;
  height?: number;
  note?: string;
  doi?: string;
};

const named: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", hellip: "…"
};

export function decode(text: string) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const value = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(value) ? String.fromCodePoint(value) : match;
    }
    if (named[code.toLowerCase()]) return named[code.toLowerCase()];
    const accent = code.match(/^([a-z])(acute|grave|circ|uml|tilde|cedil|ring)$/i);
    if (accent) {
      const mark = { acute: "\u0301", grave: "\u0300", circ: "\u0302", uml: "\u0308", tilde: "\u0303", cedil: "\u0327", ring: "\u030A" }[accent[2].toLowerCase() as "acute"];
      return (accent[1] + mark).normalize("NFC");
    }
    return match;
  });
}

const textOf = (html: string) =>
  decode(decode(html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""))).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

function unwrap(href: string) {
  try {
    const url = new URL(decode(href));
    if (/(^|\.)google\.[a-z.]+$/.test(url.hostname) && url.pathname === "/url") return url.searchParams.get("q") || url.href;
    return url.href;
  } catch {
    return decode(href);
  }
}

const academic = /arxiv\.org|doi\.org|ssrn\.com|nber\.org|jstor\.org|scholar\.google|semanticscholar|aeaweb\.org|sciencedirect|springer|wiley\.com|tandfonline|journals\.|academic\.oup|cambridge\.org\/core|pnas\.org|nature\.com\/articles|science\.org\/doi|acm\.org|ieee\.org|researchgate|openreview\.net|proceedings\.|aclanthology|papers\.|\.pdf(\?|$)|econstor|repec|philpapers|uchicago\.edu\/doi|muse\.jhu\.edu/i;
const imagey = /\.(jpe?g|png|webp|gif)(\?|$)|commons\.wikimedia\.org|upload\.wikimedia\.org|wikiart\.org|artsandculture\.google|metmuseum\.org|nga\.gov|artic\.edu|rijksmuseum|tate\.org\.uk|louvre\.fr|musee-orsay|moma\.org|nationalgallery|uffizi|museodelprado/i;

const yearRe = /\b(1[0-9]{3}|20[0-9]{2})(?:\s?[–-]\s?(?:1[0-9]{3}|20[0-9]{2}|[0-9]{2}))?\b/;

// "Title by Artist (1885)", "Title — Artist, 1885", "Title, Artist, 1885", "“Title,” Author (2019)"
const connectors = /\b(the|of|with|and|in|on|at|a|an|for|to|from|under|by|as|is|after|study|portrait|self|landscape|still|life)\b/i;
function looksLikeName(value: string) {
  const words = value.trim().split(/\s+/);
  if (words.length < 2 || words.length > 4 || /[-:;'"“”]/.test(value) || connectors.test(value)) return false;
  return words.every((word) => /^[\p{Lu}][\p{L}.'’]*$/u.test(word) || /^(van|von|de|da|del|der|di|le|la|y)$/i.test(word));
}

// artistFirst: lines in the paintings section are read as "Artist, Title, Year" when unclear.
export function parseHeadline(raw: string, artistFirst = false) {
  let line = raw.replace(/^\s*(?:\d+[.)]|[-*•●◦▪︎])\s+/, "").trim();
  let where: string | undefined;
  const yearMatch = line.match(new RegExp(`[(,\\s]*(${yearRe.source})\\)?\\s*\\.?\\s*$`));
  let year: string | undefined;
  if (yearMatch) {
    year = yearMatch[1].replace(/\s/g, "");
    line = line.slice(0, yearMatch.index).trim();
  } else {
    const inner = line.match(new RegExp(`\\((${yearRe.source})\\)`));
    if (inner) { year = inner[1].replace(/\s/g, ""); line = line.replace(inner[0], "").trim(); }
  }
  line = line.replace(/[,.;:\s]+$/, "");

  let title = line;
  let by: string | undefined;
  const quoted = line.match(/^["“'‘](.+?)[,.]?["”'’][,.]?\s*(?:by\s+)?(.*)$/i);
  if (quoted) {
    title = quoted[1];
    by = quoted[2] || undefined;
  } else {
    const dash = line.split(/\s+[—–|]\s+|\s+-\s+/);
    if (dash.length > 1) {
      title = dash[0];
      by = dash.slice(1).join(", ");
    } else {
      const at = line.toLowerCase().lastIndexOf(" by ");
      if (at > 0) { title = line.slice(0, at); by = line.slice(at + 4); }
      else {
        const comma = line.split(/,\s+/);
        if (comma.length >= 2) {
          // "Artist, Title" or "Title, Artist": the part that reads like a name is the artist.
          const first = comma[0];
          const rest = comma.slice(1).join(", ");
          const firstIsName = looksLikeName(first);
          const restIsName = looksLikeName(rest);
          if ((artistFirst && !(restIsName && !firstIsName)) || (firstIsName && !restIsName)) { by = first; title = rest; }
          else { title = first; by = rest; }
        }
      }
    }
  }
  if (by) {
    // "Artist, Musée d'Orsay" → keep the place separately
    const parts = by.split(/,\s+/);
    if (parts.length > 1 && /museum|musée|museo|gallery|galleria|collection|institute|louvre|tate|prado|uffizi|journal|review|quarterly|press|proceedings|working paper|nber|econometrica|economica|economic|letters|annals|science|nature|conference/i.test(parts.slice(1).join(", "))) {
      by = parts[0];
      where = parts.slice(1).join(", ");
    }
    by = by.replace(/^by\s+/i, "").replace(/[,.;:\s]+$/, "").trim() || undefined;
  }
  title = title.replace(/^["“'‘]+|["”'’]+$/g, "").trim();
  return { title, by, year, where };
}

function boldClasses(html: string) {
  const css = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i)?.[1] || "";
  const set = new Set<string>();
  for (const m of css.matchAll(/\.([a-z0-9_-]+)\{[^}]*font-weight:\s*(700|bold)[^}]*\}/gi)) set.add(m[1]);
  return set;
}

// forceKind: every item in this tab is that kind (the papers tab), and items
// only start at a list item, heading or linked title, so short comments stay comments.
export function parseDoc(html: string, forceKind?: Curio["kind"]): Curio[] {
  const bold = boldClasses(html);
  const body = html.replace(/<head[\s\S]*?<\/head>/i, "");
  const blocks = [...body.matchAll(/<(h[1-6]|p|li)\b([^>]*)>([\s\S]*?)<\/\1>/gi)].map((m) => {
    const inner = m[3];
    const text = textOf(inner);
    const links = [...inner.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)].map((a) => ({ href: unwrap(a[1]), text: textOf(a[2]) }));
    const images = [...inner.matchAll(/<img\b[^>]*src="([^"]+)"[^>]*>/gi)].map((i) => {
      const tag = i[0];
      const w = Number(tag.match(/width:\s*([\d.]+)px/)?.[1] || 0);
      const h = Number(tag.match(/height:\s*([\d.]+)px/)?.[1] || 0);
      return { src: decode(i[1]), w, h };
    });
    const spans = [...inner.matchAll(/<span\b[^>]*class="([^"]*)"[^>]*>([\s\S]*?)<\/span>/gi)];
    const boldText = spans.filter((s) => s[1].split(/\s+/).some((c) => bold.has(c))).map((s) => textOf(s[2])).join(" ").trim();
    const isBold = Boolean(text) && boldText.length >= Math.min(text.length * 0.6, 12);
    return { tag: m[1].toLowerCase(), text, links, images, isBold };
  });

  const items: Curio[] = [];
  let kind: Curio["kind"] | undefined = forceKind;
  let current: (Curio & { kindKnown: boolean }) | undefined;
  let pendingImage: { src: string; w: number; h: number } | undefined;

  const push = () => { if (current) items.push(current); current = undefined; };

  const isLabelled = (text: string) => /^(url|link|image|img|source|picture|pdf|paper|authors?|by|year|venue|journal|doi)\s*[:\-–]/i.test(text);
  let afterBlank = true;

  for (let index = 0; index < blocks.length; index++) {
    const block = blocks[index];
    const wasAfterBlank = afterBlank;
    afterBlank = !block.text && !block.images.length;
    if (!block.text && block.images.length) {
      if (current && !current.image) setImage(current, block.images[0]);
      else pendingImage = block.images[0];
      continue;
    }
    if (!block.text) continue;

    const plain = block.text.replace(/[:\s]+$/, "");
    if (!block.links.length && plain.length <= 40) {
      if (/^(paintings?|art|artworks?|art i love|paintings i love)$/i.test(plain)) { push(); kind = "painting"; continue; }
      if (/^(papers?|academic papers?|readings?|research|papers i love|articles?)$/i.test(plain)) { push(); kind = "paper"; continue; }
    }

    // "Authors: …", "Year: …", "Venue: …", "DOI: …" set that detail of the item above
    const field = block.text.match(/^(authors?|by|artist|year|date|venue|journal|published in|publication|museum|where|doi)\s*:\s*(.+)$/i);
    if (field && current) {
      const [, label, value] = field;
      const key = label.toLowerCase();
      if (/^(authors?|by|artist)$/.test(key)) current.by = value.trim();
      else if (/^(year|date)$/.test(key)) current.year = value.match(yearRe)?.[0] || value.trim();
      else if (key === "doi") current.doi = doiFrom(block.links[0]?.href || value) || value.trim();
      else current.where = value.trim();
      continue;
    }

    // "URL: https://…" / "Image: …" / "Link: …" belong to the item above
    const labelled = block.text.match(/^(url|link|image|img|source|picture|pdf|paper)\s*[:\-–]\s*(\S+)?/i);
    if (labelled && current) {
      const href = block.links[0]?.href || labelled[2];
      if (href && /^https?:/i.test(href)) {
        const isImage = /^(image|img|picture)$/i.test(labelled[1]) || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(href) || /cdn\.sanity\.io\/images|upload\.wikimedia\.org|googleusercontent|images?\.|\/images?\//i.test(href);
        if (isImage && current.kind !== "paper") { current.image = href; current.imageLarge = href; }
        else current.url = current.url || href;
      }
      continue;
    }

    const numbered = /^\s*(?:\d+[.)]|[-*•●◦▪︎])\s+/.test(block.text);
    const nextText = blocks.slice(index + 1).find((b) => b.text)?.text || "";
    const shortTitleLike = block.text.length <= 140 && !/[.!?…]["”’)]?$/.test(block.text.replace(/\(?\b(1[0-9]{3}|20[0-9]{2})\)?\.?$/, "").trim());
    const linkedTitle = block.links.length > 0 && block.links[0].text.length >= block.text.replace(/^\s*(?:\d+[.)]|[-*•●◦▪︎])\s+/, "").length * 0.5;
    const startsEntry = forceKind ?
      block.tag === "li" || /^h[1-6]$/.test(block.tag) || numbered || linkedTitle || !current :
      block.tag === "li" || /^h[1-6]$/.test(block.tag) || numbered || block.isBold || linkedTitle ||
      (shortTitleLike && isLabelled(nextText)) ||
      (shortTitleLike && wasAfterBlank) ||
      (shortTitleLike && Boolean(current?.note)) ||
      !current;

    if (startsEntry && block.text.length <= 220) {
      push();
      // A linked title is taken exactly as linked; "by …" or a year outside the link still count.
      let head = parseHeadline(block.text, (kind || "painting") === "painting");
      if (linkedTitle) {
        const linkText = block.links[0].text.replace(/^["“'‘]+|["”'’]+$/g, "").trim();
        const rest = block.text.replace(/^\s*(?:\d+[.)]|[-*•●◦▪︎])\s+/, "").replace(block.links[0].text, " ").replace(/\s+/g, " ").trim();
        const extra = rest ? parseHeadline(`x ${/^by\s/i.test(rest) ? rest : rest.replace(/^[—–|,-]\s*/, "by ")}`) : { by: undefined, year: undefined, where: undefined };
        head = { title: linkText, by: extra.by, year: extra.year, where: extra.where };
      }
      if (!head.title) continue;
      const url = block.links[0]?.href;
      current = { kind: kind || "painting", kindKnown: Boolean(kind), ...head, url };
      if (current.kind === "paper") { current.image = undefined; }
      if (block.images[0]) setImage(current, block.images[0]);
      else if (pendingImage) setImage(current, pendingImage);
      pendingImage = undefined;
    } else if (current) {
      current.note = current.note ? `${current.note}\n${block.text}` : block.text;
      if (!current.url && block.links[0]) current.url = block.links[0].href;
      if (!current.image && block.images[0] && current.kind !== "paper") setImage(current, block.images[0]);
    }
  }
  push();

  return items.map((item) => {
    const { kindKnown, ...rest } = item as Curio & { kindKnown?: boolean };
    if (!kindKnown) {
      if (rest.url && academic.test(rest.url)) rest.kind = "paper";
      else if (rest.image || (rest.url && imagey.test(rest.url))) rest.kind = "painting";
      else if (/\bet al\.?|journal|working paper|econometrica|quarterly|review of/i.test(`${rest.by} ${rest.where}`)) rest.kind = "paper";
    }
    return rest;
  });
}

function setImage(item: Curio, image: { src: string; w: number; h: number }) {
  item.image = image.src;
  item.imageLarge = image.src;
  if (image.w && image.h) { item.width = image.w; item.height = image.h; }
}

// ---------- filling in images and paper details ----------

const ua = "shambhavisinha.github.io site build (https://shambhavisinha.github.io)";

async function commonsInfo(fileTitle: string) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|size&iiurlwidth=900&titles=${encodeURIComponent(fileTitle)}`;
  const data = await (await fetch(api, { headers: { "user-agent": ua }, signal: AbortSignal.timeout(12000) })).json();
  const page: any = Object.values(data?.query?.pages || {})[0];
  const info = page?.imageinfo?.[0];
  return info ? { image: info.thumburl || info.url, imageLarge: info.url, width: info.width, height: info.height } : null;
}

async function commonsSearch(query: string) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=6&gsrsearch=${encodeURIComponent(query)}&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=900`;
  const data = await (await fetch(api, { headers: { "user-agent": ua }, signal: AbortSignal.timeout(12000) })).json();
  const pages: any[] = Object.values(data?.query?.pages || {}).sort((a: any, b: any) => (a.index ?? 0) - (b.index ?? 0));
  const best = pages.find((p) => /image\/(jpeg|png|webp)/.test(p.imageinfo?.[0]?.mime || ""));
  const info = best?.imageinfo?.[0];
  return info ? { image: info.thumburl || info.url, imageLarge: info.url, width: info.width, height: info.height } : null;
}

// ---------- paper details ----------
//
// Authors, venue and year for each paper are settled by these rules, in order.
// A field that is already known is never replaced by a later step.
//
//   1. Written in the doc. Lines under the paper such as "Authors: …",
//      "Year: …", "Venue: …" (or "Journal:"/"Published in:") and "DOI: …".
//   2. The paper's DOI. Taken from the doc's "DOI:" line, from the link itself
//      (doi.org/…, …/doi/…/10.xxxx/…), from an arXiv link (arXiv's DOI is
//      10.48550/arXiv.<id>), or from the linked page's citation_doi tag. The
//      DOI's registration record is the source of truth: it's read with DOI
//      content negotiation (works for Crossref, DataCite and the other agencies),
//      falling back to the Crossref API.
//   3. The linked page's citation tags (citation_author, citation_journal_title,
//      citation_publication_date …), the metadata Google Scholar reads.
//   4. A Crossref title search, accepted only when a record's title is exactly
//      the paper's title (ignoring case and punctuation) and it lists authors.
//      If several do, a journal article beats other record types, then the most
//      cited wins.
//   If none of these finds anything, the field stays empty (nothing is guessed)
//   and the build log names the paper so the details can be written in the doc.
//
// Display: one author "A", two "A & B", three or more "A et al."; the year is
// the year of publication; the venue is the journal or proceedings, or the
// repository/publisher for preprints and working papers (e.g. "arXiv").

export type PaperFields = { by?: string; year?: string; where?: string; doi?: string };

const contactHeaders = { "user-agent": "shambhavisinha.github.io site build (mailto:shambhavi.sinha@duke.edu)" };

const authorLine = (names: string[]) =>
  names.length === 0 ? undefined : names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} & ${names[1]}` : `${names[0]} et al.`;

const yearOf = (value?: string | number) => String(value ?? "").match(/\b(1[5-9][0-9]{2}|20[0-9]{2})\b/)?.[1];

// Crossref's recommended DOI pattern, with landing-page suffixes removed.
export function doiFrom(text?: string) {
  if (!text) return undefined;
  let value = text;
  try { value = decodeURIComponent(text); } catch {}
  const doi = value.match(/\b(10\.\d{4,9}\/[-._;()/:a-z0-9]+)/i)?.[1];
  if (!doi) return undefined;
  return doi.replace(/(\.pdf|\/(?:e?pdf|pdfplus|pdfdirect|full|abstract|summary|meta|fulltext|html|epub|suppl(?:ementary)?))+$/i, "").replace(/[.;,)]+$/, "");
}

export function arxivDoi(url?: string) {
  const id = url?.match(/arxiv\.org\/(?:abs|pdf|html)\/(\d{4}\.\d{4,5})(?:v\d+)?/i)?.[1];
  return id ? `10.48550/arXiv.${id}` : undefined;
}

// Reads a CSL-JSON or Crossref record into the three displayed fields.
function fromRecord(work: any): PaperFields {
  const names = (work?.author || [])
    .map((a: any) => a.literal || a.name || [a.given, a.family].filter(Boolean).join(" "))
    .filter(Boolean);
  const dateParts = (key: string) => work?.[key]?.["date-parts"]?.[0]?.[0];
  const year = yearOf(dateParts("issued") ?? dateParts("published-print") ?? dateParts("published-online") ?? dateParts("published"));
  const where = [work?.["container-title"]].flat().find(Boolean) || work?.publisher || undefined;
  return { by: authorLine(names), year, where };
}

async function recordForDoi(doi: string) {
  try {
    const response = await fetch(`https://doi.org/${doi}`, {
      headers: { ...contactHeaders, accept: "application/vnd.citationstyles.csl+json" },
      redirect: "follow",
      signal: AbortSignal.timeout(15000)
    });
    if (response.ok) return fromRecord(await response.json());
  } catch {}
  const response = await fetch(`https://api.crossref.org/works/${doi}`, { headers: contactHeaders, signal: AbortSignal.timeout(15000) });
  if (!response.ok) return null;
  return fromRecord((await response.json())?.message);
}

const metaTags = (html: string) => {
  const tags: Record<string, string[]> = {};
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const key = tag.match(/\b(?:name|property)=["']([^"']+)["']/i)?.[1]?.toLowerCase();
    const content = tag.match(/\bcontent=["']([^"']*)["']/i)?.[1];
    if (key && content) (tags[key] ||= []).push(decode(content).trim());
  }
  return tags;
};

async function pageTags(url: string): Promise<PaperFields | null> {
  const response = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36", accept: "text/html" },
    redirect: "follow",
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok || !/html/i.test(response.headers.get("content-type") || "")) return null;
  const tags = metaTags((await response.text()).slice(0, 1_500_000));
  const first = (...keys: string[]) => keys.map((k) => tags[k]?.[0]).find(Boolean);
  const flip = (name: string) => (/,/.test(name) ? name.split(/,\s*/).reverse().join(" ") : name);
  const authors = (tags["citation_author"] || tags["dc.creator"] || []).map(flip);
  return {
    by: authorLine(authors),
    year: yearOf(first("citation_publication_date", "citation_date", "citation_online_date", "dc.date", "prism.publicationdate")),
    where: first("citation_journal_title", "citation_conference_title", "citation_inbook_title", "citation_technical_report_institution", "citation_dissertation_institution", "prism.publicationname"),
    doi: doiFrom(first("citation_doi", "prism.doi", "dc.identifier"))
  };
}

const simplify = (t: string) => decode(t).toLowerCase().replace(/<[^>]+>/g, "").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

async function titleSearch(title: string): Promise<PaperFields | null> {
  const response = await fetch(`https://api.crossref.org/works?rows=20&query.title=${encodeURIComponent(title)}&select=DOI,title,author,issued,published-print,published-online,container-title,publisher,type,is-referenced-by-count`, { headers: contactHeaders, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Crossref search failed with ${response.status}`);
  const want = simplify(title);
  const exact = ((await response.json())?.message?.items || []).filter((w: any) => simplify(w.title?.[0] || "") === want && (w.author || []).length > 0);
  exact.sort((a: any, b: any) =>
    Number(b.type === "journal-article") - Number(a.type === "journal-article") ||
    (b["is-referenced-by-count"] || 0) - (a["is-referenced-by-count"] || 0));
  return exact[0] ? { ...fromRecord(exact[0]), doi: exact[0].DOI } : null;
}

async function resolvePaper(item: Curio) {
  const missing = () => !item.by || !item.year || !item.where;
  const fill = (found?: PaperFields | null) => {
    if (!found) return;
    item.by ||= found.by;
    item.year ||= found.year;
    item.where ||= found.where;
    item.doi ||= found.doi;
  };
  const sources: string[] = [];
  const attempt = async (label: string, step: () => Promise<PaperFields | null | undefined>) => {
    if (!missing()) return;
    try {
      const before = JSON.stringify([item.by, item.year, item.where]);
      fill(await step());
      if (JSON.stringify([item.by, item.year, item.where]) !== before) sources.push(label);
    } catch (error) {
      console.warn(`  ${item.title}: ${label} failed (${(error as Error).message})`);
    }
  };

  if (!missing()) return;
  item.doi ||= doiFrom(item.url) || arxivDoi(item.url);
  let page: PaperFields | null = null;
  if (!item.doi && item.url) {
    try { page = await pageTags(item.url); } catch {}
    item.doi ||= page?.doi;
  }
  if (item.doi) await attempt(`DOI ${item.doi}`, () => recordForDoi(item.doi!));
  await attempt("the linked page's citation tags", async () => page ?? (item.url ? pageTags(item.url) : null));
  await attempt("a Crossref exact-title match", () => titleSearch(item.title));

  const still = [!item.by && "authors", !item.where && "venue", !item.year && "year"].filter(Boolean);
  console.log(`  paper "${item.title}": ${sources.length ? `from ${sources.join(", ")}` : "no details found"}${still.length ? ` — missing ${still.join(", ")}; add "Authors:", "Venue:", "Year:" or "DOI:" lines under it in the doc` : ""}`);
}

// Sentence case for titles: "Group with Parasols" → "Group with parasols".
// Titles already written in sentence case are left alone. Words in `keep`
// (names, places, acronyms) keep their capital letter.
const keepWords = new Set(
  "I Bayes Bayesian Moulin Galette Madame Gautreau Pierre Boit Edward Darley Fournaise Maison Phillips Tate Orsay Louvre Nash Markov Gaussian Euclidean Bernoulli Poisson Dada Dadaist English French American American's European Africa African Asia Asian India Indian Indians China Chinese Japan Japanese Paris London Rome Venice Florence Venus Mars Christ Madonna Virgin Mary Emily Greg Lakisha Jamal Coase Coasean Keynes Keynesian Darwin Darwinian Marx Marxist Monet Sargent Bacon Magritte Bazille Renoir Hopper Botticelli Vermeer Rembrandt Picasso Montmartre Seine Thames Sunday Monday Tuesday Wednesday Thursday Friday Saturday January February March April May June July August September October November December".split(" ")
);

const smallWords = new Set("a an and as at but by de del der des di du for from in into la le les nor of on or per the to und upon van via von vs with y".split(" "));

export function sentenceCase(title: string, extraKeep: string[] = []) {
  const keep = new Set([...keepWords, ...extraKeep].map((w) => w.toLowerCase()));
  // split into words, keeping spaces and hyphens so "Self-Portrait" is two words
  const tokens = title.split(/(\s+|[-‐–—])/);
  const words = tokens.filter((t) => /\p{L}/u.test(t));
  const letters = title.replace(/[^\p{L}]/gu, "");
  const allCaps = letters.length > 3 && letters === letters.toUpperCase();
  const bareOf = (w: string) => w.replace(/^[^\p{L}]+|[^\p{L}'’]+$/gu, "");
  const content = words.slice(1).filter((w) => !smallWords.has(bareOf(w).toLowerCase()));
  const capitalised = content.filter((w) => /^\p{Lu}/u.test(bareOf(w))).length;
  const titleCase = content.length > 0 && capitalised / content.length >= 0.5;
  if (!allCaps && !titleCase) return title;

  let startOfSentence = true;
  return tokens.map((token, i) => {
    if (!/\p{L}/u.test(token)) return token;
    const bare = bareOf(token);
    const lowerBare = bare.toLowerCase().replace(/['’]s$/, "");
    const isAcronym = !allCaps && bare === bare.toUpperCase() && /\p{Lu}/u.test(bare) && (bare.length > 1 || bare !== "A");
    // "Le" in "Le Moulin" belongs to the name that follows it
    const next = tokens.slice(i + 1).find((t) => /\p{L}/u.test(t));
    const isKept = keep.has(lowerBare) || (/^(le|la|les|el|los|las)$/.test(lowerBare) && /^\p{Lu}/u.test(bare) && !!next && keep.has(bareOf(next).toLowerCase()));
    let out: string;
    if (isAcronym) out = token;
    else {
      const lower = token.toLowerCase();
      out = startOfSentence || isKept ? lower.replace(/\p{L}/u, (c) => c.toUpperCase()) : lower;
    }
    startOfSentence = /[:?!.]["”’)]?$/.test(token);
    return out;
  }).join("");
}

export async function enrich(items: Curio[]) {
  return Promise.all(items.map(async (item) => {
    try {
      if (item.kind === "painting" && !item.image) {
        const file = item.url?.match(/commons\.wikimedia\.org\/wiki\/(File:[^?#]+)/)?.[1];
        if (item.url && /\.(jpe?g|png|webp|gif)(\?|$)/i.test(item.url)) { item.image = item.url; item.imageLarge = item.url; }
        else if (file) Object.assign(item, await commonsInfo(decodeURIComponent(file)) || {});
        else Object.assign(item, await commonsSearch(`${item.title} ${item.by || ""} painting`.trim()) || {});
      }
      if (item.kind === "paper") await resolvePaper(item);
    } catch (error) {
      console.warn(`Couldn't fill in details for "${item.title}":`, (error as Error).message);
    }
    return item;
  }));
}

async function fetchTab(documentId: string, tabId: string) {
  const response = await fetch(`https://docs.google.com/document/d/${documentId}/export?format=html&tab=${encodeURIComponent(tabId)}`, {
    headers: { accept: "text/html, */*" }
  });
  if (!response.ok) throw new Error(`Request failed with ${response.status}`);
  return response.text();
}

// Paintings come from one tab; papers from their own tab when papersTabId is set
// (a "Papers" section inside the paintings tab still works too).
// `written` holds details typed by hand outside the doc (src/data/worlds.ts),
// keyed by title; they count as written in the doc (rule 1 above).
export async function loadPaintingsAndPapers(documentId: string, tabId: string, papersTabId?: string, written: Record<string, PaperFields> = {}) {
  const [paintingsHtml, papersHtml] = await Promise.all([
    fetchTab(documentId, tabId).catch((error) => { console.error("Unable to load the paintings tab:", error.message); return ""; }),
    papersTabId ? fetchTab(documentId, papersTabId).catch((error) => { console.error("Unable to load the papers tab:", error.message); return ""; }) : Promise.resolve("")
  ]);
  const parsed = [
    ...(paintingsHtml ? parseDoc(paintingsHtml) : []),
    ...(papersHtml ? parseDoc(papersHtml, "paper") : [])
  ];
  const byTitle = new Map(Object.entries(written).map(([title, fields]) => [simplify(title), fields]));
  for (const item of parsed) {
    const fields = byTitle.get(simplify(item.title));
    if (fields) {
      item.by ||= fields.by;
      item.year ||= fields.year;
      item.where ||= fields.where;
      item.doi ||= fields.doi;
    }
  }
  const items = await enrich(parsed);
  console.log(`paintings and papers: ${items.filter((i) => i.kind === "painting").length} paintings, ${items.filter((i) => i.kind === "paper").length} papers from the doc`);
  return items;
}
