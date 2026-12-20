import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sanitizeHtml } from "@/lib/sanitize-html";

describe("sanitizeHtml", () => {
  it("returns an empty string for empty input", () => {
    assert.equal(sanitizeHtml(""), "");
  });

  it("preserves safe formatting tags and allowed attributes", () => {
    const html =
      '<h2>Judul Berita</h2><p>Halo <strong>Desa Avolua</strong>, baca <a href="https://avolua.desa.id" title="Portal">tautan ini</a>.</p><table><tr><th colspan="2">Data</th></tr><tr><td rowspan="2">Nilai</td></tr></table>';

    assert.equal(sanitizeHtml(html), html);
  });

  it("strips dangerous block tags and their inner content", () => {
    const html =
      '<p>Aman</p><script>alert("xss")</script><style>body{display:none}</style><iframe src="https://evil.test"></iframe><svg><onload></svg><form><input type="text"><button>Go</button></form><p>Tetap ada</p>';

    assert.equal(sanitizeHtml(html), "<p>Aman</p><p>Tetap ada</p>");
  });

  it("strips split or nested dangerous tags and HTML comments", () => {
    const nested =
      "<p>Info</p><!-- secret --><scr<script>ipt>alert(1)</scr</script>ipt>";
    const split =
      "<p>Info</p><scr<script></script>ipt>alert(1)</scr<script></script>ipt>";

    assert.equal(sanitizeHtml(nested), "<p>Info</p>");
    assert.equal(sanitizeHtml(split), "<p>Info</p>alert(1)");
    assert.doesNotMatch(sanitizeHtml(split), /<\/?script/i);
  });

  it("removes event handlers and disallowed attributes", () => {
    const html =
      '<p class="hero" style="color:red" onclick="alert(1)">Teks</p><img src="https://example.com/a.jpg" onerror="alert(1)" width="640" height="auto" alt="Foto">';

    assert.equal(
      sanitizeHtml(html),
      '<p>Teks</p><img src="https://example.com/a.jpg" width="640" alt="Foto">'
    );
  });

  it("blocks dangerous URL schemes including entity-encoded javascript URLs", () => {
    const html = [
      '<a href="javascript:alert(1)">JS</a>',
      '<a href="&#106;avascript:alert(1)">Encoded</a>',
      '<a href="data:text/html,<script>alert(1)</script>">Data</a>',
      '<a href="//evil.example/path">ProtoRel</a>',
      '<img src="mailto:admin@example.com" alt="BadImg">',
    ].join("");

    assert.equal(
      sanitizeHtml(html),
      '<a>JS</a><a>Encoded</a><a>Data</a><a>ProtoRel</a><img alt="BadImg">'
    );
  });

  it("allows safe contact schemes on links and enforces rel on _blank targets", () => {
    const html =
      '<a href="mailto:desa@avolua.id">Email</a><a href="tel:+628123456">Telp</a><a href="https://avolua.id" target="_blank">Eksternal</a><a href="/berita" target="_top">Internal</a>';

    assert.equal(
      sanitizeHtml(html),
      '<a href="mailto:desa@avolua.id">Email</a><a href="tel:+628123456">Telp</a><a href="https://avolua.id" target="_blank" rel="noopener noreferrer">Eksternal</a><a href="/berita">Internal</a>'
    );
  });

  it("drops closing tags for void elements and strips unknown tags", () => {
    const html = "<custom-tag>Isi</custom-tag><br></br></img>";

    assert.equal(sanitizeHtml(html), "Isi<br>");
  });
});
