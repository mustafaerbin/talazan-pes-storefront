import assert from "node:assert/strict";
import test from "node:test";
import { htmlToPlainText, normalizePlainText } from "./plain-text.ts";

test("nbsp ve fazla boşluk temizlenir", () => {
  assert.equal(normalizePlainText("Merhaba&nbsp;dünya"), "Merhaba dünya");
});

test("sayısal entity çözülür", () => {
  assert.equal(normalizePlainText("A&#160;B"), "A B");
});

test("htmlToPlainText nbsp ve etiketleri temizler", () => {
  const raw = "<p>Tesla kuştüyü&nbsp;sünger</p>";
  assert.equal(htmlToPlainText(raw), "Tesla kuştüyü sünger");
});

test("Türkçe karakterler korunur", () => {
  assert.equal(normalizePlainText("Şişme yatak özel çözüm"), "Şişme yatak özel çözüm");
});

test("htmlToPlainText script içeriğini atlar", () => {
  assert.equal(htmlToPlainText('<script>alert(1)</script>Merhaba'), "Merhaba");
});