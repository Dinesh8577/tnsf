// Unit tests for the HTML sanitiser used on imported WordPress content and admin edits. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanContent, localMedia, toText } from "../src/app/api/utils/cleanContent.ts";

test("removes scripts, styles, event handlers and inline styling", () => {
  const out = cleanContent('<div class="elementor"><style>.a{}</style><script>alert(1)</script><p style="color:red" onclick="x()">Hello</p></div>');
  assert.equal(out, "<p>Hello</p>");
});

test("blocks javascript: links and untrusted iframes", () => {
  assert.ok(!cleanContent('<a href="javascript:alert(1)">x</a>').includes("javascript:"));
  assert.ok(!cleanContent('<iframe src="https://evil.example/x"></iframe>').includes("iframe"));
  assert.ok(cleanContent('<iframe src="https://www.youtube.com/embed/abc"></iframe>').includes("youtube.com"));
});

test("demotes h1 to h2 so the page template owns the single h1", () => {
  assert.equal(cleanContent("<h1>Title</h1>"), "<h2>Title</h2>");
});

test("makes internal links relative, points uploads at local storage, leaves external links alone", () => {
  assert.ok(cleanContent('<a href="https://tnsf.co.in/aboutus/">a</a>').includes('href="/aboutus/"'));
  assert.ok(cleanContent('<a href="https://tnsf.co.in/wp-content/uploads/2024/x.pdf">p</a>').includes('href="/uploads/2024/x.pdf"'));
  assert.ok(cleanContent('<img src="//tnsf.co.in/wp-content/uploads/a.jpg" alt="">').includes('src="/uploads/a.jpg"'));
  assert.equal(localMedia("https://example.org/wp-content/uploads/a.jpg"), "https://example.org/wp-content/uploads/a.jpg", "other hosts are untouched");
  assert.ok(cleanContent('<a href="https://example.org/">e</a>').includes('rel="noopener noreferrer"'));
});

test("picks the widest image from srcset", () => {
  const out = cleanContent('<img src="/a-150.jpg" srcset="/a-150.jpg 150w, /a-460.jpg 460w, /a-300.jpg 300w" alt="">');
  assert.ok(out.includes('src="/a-460.jpg"'));
  assert.ok(cleanContent('<img src="https://tnsf.co.in/wp-content/uploads/a-150.jpg" srcset="https://tnsf.co.in/wp-content/uploads/a-150.jpg 150w, https://tnsf.co.in/wp-content/uploads/a-460.jpg 460w">').includes('src="/uploads/a-460.jpg"'));
});

test("points PDF Embedder iframes straight at the PDF", () => {
  const out = cleanContent('<iframe src="https://tnsf.co.in/wp-admin/admin-ajax.php?action=get_viewer&amp;file=https%3A%2F%2Ftnsf.co.in%2Fwp-content%2Fuploads%2Fq.pdf&amp;x=1"></iframe>');
  assert.ok(out.includes('src="/uploads/q.pdf"'));
  assert.ok(!out.includes("get_viewer"));
});

test("keeps Tamil text intact and drops empty paragraphs", () => {
  assert.equal(cleanContent("<p></p><p>தமிழ்நாடு அறிவியல் இயக்கம்</p>"), "<p>தமிழ்நாடு அறிவியல் இயக்கம்</p>");
});

test("toText strips all markup", () => {
  assert.equal(toText("<p>Hello <b>world</b></p>"), "Hello world");
});
