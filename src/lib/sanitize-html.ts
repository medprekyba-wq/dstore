import sanitizeHtml from "sanitize-html";
export function sanitizeFaqHtml(html: string): string {
  return sanitizeHtml(html || "", {
    allowedTags: ["p","br","strong","b","em","i","u","s","h2","h3","h4","h5","h6","ul","ol","li","a","blockquote","hr","table","thead","tbody","tfoot","tr","th","td","img","span","div","pre","code"],
    allowedAttributes: { a: ["href","title","target","rel"], img: ["src","alt","title","width","height"], td: ["colspan","rowspan"], th: ["colspan","rowspan","scope"], ol: ["start"], table: ["class"] },
    allowedClasses: { table: ["technical-specs","not-prose"] },
    allowedSchemes: ["http","https","mailto","tel"],
    allowedSchemesByTag: { img: ["http","https"] },
    allowProtocolRelative: false,
    transformTags: { a: (tagName, attribs) => {
      const attributes = { ...attribs };
      if (attributes.target === "_blank") attributes.rel = [...new Set([...(attributes.rel || "").split(/\s+/).filter(Boolean), "noopener", "noreferrer"])].join(" ");
      else delete attributes.target;
      return { tagName, attribs: attributes };
    } },
  });
}
