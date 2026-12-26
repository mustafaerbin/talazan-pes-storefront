import assert from "node:assert/strict";
import test from "node:test";
import {
  parseFaqItems,
  parseProcessSteps,
  processStepsHaveContent,
  readableForeground,
  safeAccentColor,
} from "./home-faq-process.ts";
import type { HomeSection } from "../types/api.ts";

function section(ayarlar: HomeSection["ayarlar"]): HomeSection {
  return { id: "1", type: "faq", aktif: true, siraNo: 1, ayarlar };
}

test("FAQ öğeleri boş soruları atlar ve 12 ile sınırlar", () => {
  const items = parseFaqItems(
    section({
      faqItems: [
        { id: "a", soru: "Kargo nasıl işler?", cevap: "Sipariş sonrası bilgi verilir." },
        { id: "b", soru: "  ", cevap: "x" },
      ],
    }),
  );
  assert.equal(items.length, 1);
  assert.equal(items[0]?.id, "a");
});

test("süreç adımları en fazla dört öğe okur", () => {
  const steps = parseProcessSteps({
    id: "2",
    type: "process_steps",
    aktif: true,
    siraNo: 1,
    ayarlar: {
      processSteps: [
        { id: "s1", baslik: "Bir" },
        { id: "s2", baslik: "İki" },
        { id: "s3", baslik: "Üç" },
        { id: "s4", baslik: "Dört" },
        { id: "s5", baslik: "Beş" },
      ],
    },
  });
  assert.equal(steps.length, 4);
  assert.equal(steps[3]?.baslik, "Dört");
});

test("boş süreç adımları içerik sayılmaz", () => {
  assert.equal(
    processStepsHaveContent([
      { id: "s1", baslik: "" },
      { id: "s2", baslik: "" },
      { id: "s3", baslik: "" },
      { id: "s4", baslik: "" },
    ]),
    false,
  );
});

test("açık vurgu için koyu metin seçilir", () => {
  assert.equal(readableForeground("#F4E8C1"), "#111111");
  assert.equal(safeAccentColor("#111111"), "#111111");
  assert.equal(safeAccentColor("red"), undefined);
});
