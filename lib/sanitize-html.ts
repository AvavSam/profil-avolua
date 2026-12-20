const DANGEROUS_BLOCK_TAGS = [
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "applet",
  "svg",
  "math",
  "template",
  "noscript",
  "form",
  "input",
  "button",
  "textarea",
  "select",
  "meta",
  "link",
  "base",
];

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "ins",
  "sub",
  "sup",
  "small",
  "mark",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "blockquote",
  "pre",
  "code",
  "hr",
  "a",
  "img",
  "figure",
  "figcaption",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "span",
  "div",
]);

const VOID_TAGS = new Set(["br", "hr", "img"]);

const ALLOWED_ATTRIBUTES: Record<string, Set<string>> = {
  a: new Set(["href", "title", "target", "rel"]),
  img: new Set(["src", "alt", "title", "width", "height"]),
  th: new Set(["colspan", "rowspan"]),
  td: new Set(["colspan", "rowspan"]),
};

const DANGEROUS_BLOCK_REGEX = new RegExp(
  `<(${DANGEROUS_BLOCK_TAGS.join("|")})\\b[^>]*>[\\s\\S]*?<\\/\\1\\s*>`,
  "gi"
);

const DANGEROUS_UNCLOSED_REGEX = new RegExp(
  `<\\/?(${DANGEROUS_BLOCK_TAGS.join("|")})\\b[^<>]*>`,
  "gi"
);

const ATTRIBUTE_REGEX =
  /([^\s"'=<>`/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => {
      const codePoint = Number.parseInt(hex, 16);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : "";
    })
    .replace(/&#(\d+);?/g, (_, dec: string) => {
      const codePoint = Number.parseInt(dec, 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : "";
    })
    .replace(/&colon;/gi, ":")
    .replace(/&tab;/gi, "\t")
    .replace(/&newline;/gi, "\n")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function escapeAttributeValue(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function isSafeUrl(rawUrl: string, allowContactSchemes: boolean): boolean {
  const decoded = decodeHtmlEntities(rawUrl)
    .replace(/[\u0000-\u0020\u007f]+/g, "")
    .trim();

  if (!decoded) {
    return false;
  }

  if (decoded.startsWith("//")) {
    return false;
  }

  const schemeMatch = decoded.match(/^([a-z][a-z0-9+.-]*):/i);

  if (!schemeMatch) {
    return true;
  }

  const scheme = schemeMatch[1].toLowerCase();

  if (scheme === "http" || scheme === "https") {
    return true;
  }

  if (allowContactSchemes && (scheme === "mailto" || scheme === "tel")) {
    return true;
  }

  return false;
}

function sanitizeAttributes(tagName: string, rawAttributes: string): string {
  const allowed = ALLOWED_ATTRIBUTES[tagName];

  if (!allowed || !rawAttributes.trim()) {
    return "";
  }

  const cleanAttrs = new Map<string, string>();
  let match: RegExpExecArray | null;
  ATTRIBUTE_REGEX.lastIndex = 0;

  while ((match = ATTRIBUTE_REGEX.exec(rawAttributes)) !== null) {
    const attrName = match[1].toLowerCase();

    if (attrName.startsWith("on") || !allowed.has(attrName)) {
      continue;
    }

    const rawValue = match[2] ?? match[3] ?? match[4] ?? "";
    const trimmedValue = rawValue.trim();

    if (attrName === "href") {
      if (!isSafeUrl(trimmedValue, true)) {
        continue;
      }
      cleanAttrs.set("href", trimmedValue);
      continue;
    }

    if (attrName === "src") {
      if (!isSafeUrl(trimmedValue, false)) {
        continue;
      }
      cleanAttrs.set("src", trimmedValue);
      continue;
    }

    if (attrName === "target") {
      if (trimmedValue === "_blank" || trimmedValue === "_self") {
        cleanAttrs.set("target", trimmedValue);
      }
      continue;
    }

    if (attrName === "width" || attrName === "height" || attrName === "colspan" || attrName === "rowspan") {
      if (/^\d+$/.test(trimmedValue)) {
        cleanAttrs.set(attrName, trimmedValue);
      }
      continue;
    }

    cleanAttrs.set(attrName, trimmedValue);
  }

  if (tagName === "a" && cleanAttrs.get("target") === "_blank") {
    cleanAttrs.set("rel", "noopener noreferrer");
  }

  if (cleanAttrs.size === 0) {
    return "";
  }

  return Array.from(cleanAttrs.entries())
    .map(([name, value]) => ` ${name}="${escapeAttributeValue(value)}"`)
    .join("");
}

export function sanitizeHtml(input: string): string {
  if (!input) {
    return "";
  }

  let output = input;
  let previous: string;

  // Iterate until stable so nested/split dangerous tags cannot bypass stripping.
  do {
    previous = output;
    output = output
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(DANGEROUS_BLOCK_REGEX, "")
      .replace(DANGEROUS_UNCLOSED_REGEX, "");
  } while (output !== previous);

  return output.replace(
    /<\s*(\/?)\s*([a-z][a-z0-9-]*)\b([^<>]*)>/gi,
    (_, slash: string, rawTagName: string, rawAttributes: string) => {
      const tagName = rawTagName.toLowerCase();

      if (!ALLOWED_TAGS.has(tagName)) {
        return "";
      }

      const isClosing = slash === "/";

      if (isClosing) {
        return VOID_TAGS.has(tagName) ? "" : `</${tagName}>`;
      }

      const attrs = sanitizeAttributes(tagName, rawAttributes);

      return `<${tagName}${attrs}>`;
    }
  );
}
