import { after, before, beforeEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import express from "express";
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";

const PRODUCTS = [
  { id: 1, productCode: "A1", name: "Avize", price: 1500, cost: 900, imageUrl: "a.jpg", imagePublicId: "old" },
  { id: 2, productCode: "B2", name: "Lamba", price: 200, cost: 90, imageUrl: "b.jpg" },
];

// A small fake Strapi that remembers the last write.
let saved;
let failWrites;
const strapi = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://strapi");
  const send = (status, body) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  let text = "";
  for await (const chunk of req) text += chunk;

  if (req.method !== "GET") {
    if (failWrites) return send(500, {});
    saved = JSON.parse(text).data;
    return send(200, { data: saved });
  }
  if (url.pathname === "/api/users/me") return send(200, { id: 1 });
  if (url.pathname === "/api/products/p1") return send(200, { data: PRODUCTS[0] });
  if (url.pathname === "/api/products") {
    const codes = [...url.searchParams].filter(([k]) => k.startsWith("filters[productCode]")).map(([, v]) => v);
    return send(200, { data: PRODUCTS.filter((p) => !codes.length || codes.includes(p.productCode)) });
  }
  if (url.pathname === "/api/orders") {
    return send(200, { data: [{ documentId: "o1", productCode: "B2", cost: 90, itemsList: [{ price: 200, cost: 90 }] }] });
  }
  return send(404, {});
});

const listen = (server) =>
  new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(`http://127.0.0.1:${server.address().port}`));
  });

let app;
let base;
const destroy = mock.method(cloudinary.uploader, "destroy", async () => ({}));

before(async () => {
  process.env.JWT_SECRET = "test-secret";
  process.env.STRAPI_API_TOKEN = "strapi-token";
  process.env.STRAPI_URL = await listen(strapi);
  const { default: router } = await import("../router/adminProxy.js");
  app = http.createServer(express().use(express.json()).use("/api/admin", router));
  base = await listen(app);
});

after(() => {
  for (const server of [app, strapi]) {
    server.closeAllConnections();
    server.close();
  }
});

beforeEach(() => {
  saved = undefined;
  failWrites = false;
  destroy.mock.resetCalls();
});

const admin = () => jwt.sign({ email: "admin@test.com" }, "test-secret");
const call = (method, path, body, token = "user-1") =>
  fetch(`${base}/api/admin${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify({ data: body }),
  });

test("prices sent by the browser are ignored", async () => {
  const res = await call("POST", "/orders", {
    total: 1,
    itemsList: [
      { productCode: "A1", quantity: 2, price: 0.5, total: 1 },
      { productCode: "B2", quantity: 1, price: 0 },
    ],
  });
  assert.equal(res.status, 200);
  assert.equal(saved.total, 3200);
  assert.deepEqual(saved.itemsList.map((i) => [i.price, i.quantity, i.total]), [[1500, 2, 3000], [200, 1, 200]]);
});

const badCarts = {
  "an empty cart": [],
  "no cart": undefined,
  "an unknown product": [{ productCode: "X", quantity: 1 }],
  "a zero quantity": [{ productCode: "A1", quantity: 0 }],
  "a fraction": [{ productCode: "A1", quantity: 0.1 }],
  "a negative quantity hidden by another line": [{ productCode: "A1", quantity: 5 }, { productCode: "A1", quantity: -4 }],
};
for (const [name, itemsList] of Object.entries(badCarts)) {
  test(`an order with ${name} is refused`, async () => {
    assert.equal((await call("POST", "/orders", { itemsList })).status, 400);
    assert.equal(saved, undefined);
  });
}

test("changing the quantity recalculates the total", async () => {
  assert.equal((await call("PUT", "/orders/o1", { quantity: 3, total: 1 })).status, 200);
  assert.deepEqual(saved, { quantity: 3, total: 600 });
});

test("customers never receive the cost price", async () => {
  const text = await (await call("GET", "/orders")).text();
  assert.match(text, /"price":200/);
  assert.doesNotMatch(text, /cost/);
});

test("only an admin can read products with their cost", async () => {
  assert.equal((await call("GET", "/products", undefined, null)).status, 401);
  assert.equal((await call("GET", "/products", undefined, "user-1")).status, 403);
  const { data } = await (await call("GET", "/products/p1?populate=*", undefined, admin())).json();
  assert.equal(data.cost, 900);
});

test("a failed edit keeps the product's current image", async () => {
  failWrites = true;
  assert.equal((await call("PUT", "/products/p1", { name: "A", imagePublicId: "old" }, admin())).status, 500);
  assert.equal(destroy.mock.callCount(), 0);
});

test("a failed edit removes only the new image", async () => {
  failWrites = true;
  await call("PUT", "/products/p1", { name: "A", imagePublicId: "new" }, admin());
  assert.deepEqual(destroy.mock.calls.map((c) => c.arguments[0]), ["new"]);
});

test("a successful edit removes the replaced image", async () => {
  assert.equal((await call("PUT", "/products/p1", { name: "A", imagePublicId: "new" }, admin())).status, 200);
  assert.deepEqual(destroy.mock.calls.map((c) => c.arguments[0]), ["old"]);
});
