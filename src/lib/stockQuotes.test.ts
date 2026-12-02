/// <reference types="node" />
import { test } from "node:test";
import { deepEqual, equal } from "node:assert/strict";
import { selectStockQuotes } from "./stockQuotes";

const nvidia = { symbol: "NVDA", price: 152.55, change: 1.37, marketCap: 3670000000000, currency: "USD" };

test("uses the supplied NVIDIA quote instead of the old 182.40 snapshot", () => {
  const stocks = selectStockQuotes([nvidia]);
  equal(stocks[0]?.price, 152.55);
  equal(stocks.length, 1);
});

test("missing quotes never acquire fixed fallback prices", () => {
  deepEqual(selectStockQuotes([]), []);
  equal(selectStockQuotes([nvidia]).some((stock) => stock.symbol === "AAPL"), false);
});

test("invalid quotes cannot enter the list or calculator", () => {
  for (const price of [0, -1, NaN, Infinity, "152.55", null]) {
    deepEqual(selectStockQuotes([{ ...nvidia, price }]), []);
  }
  deepEqual(selectStockQuotes([{ ...nvidia, currency: "SAR" }]), []);
});