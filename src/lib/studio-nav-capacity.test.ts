import assert from "node:assert/strict";
import test from "node:test";
import { splitStudioNav } from "./studio-nav-capacity.ts";

const mk = (labels: string[]) => labels.map((label, i) => ({ href: `/${i}`, label }));

test("kısa menü tamamen görünür", () => {
  const r = splitStudioNav(mk(["Ana Sayfa", "Tüm Ürünler", "İndirimli"]));
  assert.equal(r.overflow.length, 0);
  assert.equal(r.primary.length, 3);
});

test("uzun Türkçe etiketler taşma menüsüne gider ve hiçbiri kaybolmaz", () => {
  const links = mk([
    "Ana Sayfa",
    "Tüm Ürünler",
    "İndirimli Ürünler",
    "Araç İçi Yatak ve Kamp Ekipmanları",
    "Oto Bakım ve Temizlik Setleri",
    "Hakkımızda",
  ]);
  const r = splitStudioNav(links);
  assert.ok(r.overflow.length > 0);
  assert.equal(r.primary.length + r.overflow.length, links.length);
  assert.deepEqual([...r.primary, ...r.overflow], links);
});

test("görünür karakter bütçesi aşılmaz", () => {
  const links = mk(["Çok Uzun Bir Kategori Adı Örneği", "Bir Diğer Uzun Kategori İsmi", "Üçüncü"]);
  const r = splitStudioNav(links, 38, 4);
  const used = r.primary.reduce((n, l) => n + l.label.length + 3, 0);
  assert.ok(r.primary.length === 1 || used <= 38 + 12);
});
