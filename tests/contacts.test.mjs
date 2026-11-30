import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const faq = JSON.parse(read("../data/faq.json"));
const { contacts } = JSON.parse(read("../data/contacts.json"));
const readme = read("../README.md");
const LANGS = ["ja", "en", "zh"];

test("contacts.json の拠点IDが faq.json の regions と過不足なく一致する", () => {
  const faqIds = faq.regions.map((r) => r.id).sort();
  const ids = contacts.map((c) => c.region).sort();
  assert.deepEqual(ids, faqIds);
});

test("全拠点で phone / email / timezone / hours(ja,en,zh) が空でない", () => {
  for (const c of contacts) {
    for (const k of ["phone", "email", "timezone"]) {
      assert.ok(typeof c[k] === "string" && c[k].trim(), `${c.region}.${k}`);
    }
    for (const l of LANGS) {
      assert.ok(typeof c.hours?.[l] === "string" && c.hours[l].trim(), `${c.region}.hours.${l}`);
    }
  }
});

test("電話は国際表記、メールは形式が正しく、timezone は有効な IANA 名", () => {
  for (const c of contacts) {
    assert.match(c.phone, /^\+\d{1,3}(-\d{1,6}){1,4}$/, `${c.region}.phone`);
    assert.match(c.email, /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/, `${c.region}.email`);
    assert.doesNotThrow(() => new Intl.DateTimeFormat("en-US", { timeZone: c.timezone }), `${c.region}.timezone`);
  }
});

test("schedule(days / open / close)が妥当である", () => {
  for (const c of contacts) {
    const s = c.schedule;
    assert.ok(Array.isArray(s?.days) && s.days.length > 0, `${c.region}.days`);
    assert.ok(s.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6), `${c.region}.days range`);
    assert.match(s.open, /^\d{1,2}:\d{2}$/);
    assert.match(s.close, /^\d{1,2}:\d{2}$/);
  }
});

test("1拠点につき窓口は1件", () => {
  assert.equal(new Set(contacts.map((c) => c.region)).size, contacts.length);
});

test("仮データである(example.com / 555-01)", () => {
  for (const c of contacts) {
    assert.ok(c.email.endsWith("@example.com"), `${c.region}.email`);
    assert.ok(c.phone.includes("555-01"), `${c.region}.phone`);
  }
});

test("README に contacts.json の差し替え手順が記載されている", () => {
  assert.match(readme, /## 窓口情報の差し替え手順/);
  assert.ok(readme.includes("data/contacts.json"));
});
