import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import express from "express";
import jwt from "jsonwebtoken";

// A small fake Strapi, so the tests don't need a real one.
// order-1 belongs to user 1. Tokens "user-1" and "user-2" are two customers.
let changes = [];
const strapi = http.createServer((req, res) => {
  const url = new URL(req.url, "http://strapi");
  const send = (status, body) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  req.resume();
  if (req.method !== "GET") {
    changes.push(`${req.method} ${url.pathname}`);
    return send(200, { data: {} });
  }
  if (url.pathname === "/api/users/me") {
    const match = /^Bearer user-(\d)$/.exec(req.headers.authorization || "");
    return match ? send(200, { id: Number(match[1]) }) : send(401, {});
  }
  if (url.pathname === "/api/orders") {
    const mine =
      url.searchParams.get("filters[documentId][$eq]") === "order-1" &&
      url.searchParams.get("filters[users_permissions_user][id][$eq]") === "1";
    return send(200, { data: mine ? [{ documentId: "order-1", productCode: "A1" }] : [] });
  }
  if (url.pathname === "/api/products") {
    return send(200, { data: [{ id: 1, productCode: "A1", price: 10 }] });
  }
  return send(200, { data: {} });
});

const listen = (server) =>
  new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () =>
      resolve(`http://127.0.0.1:${server.address().port}`),
    );
  });

let app;
let base;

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
  changes = [];
});

const call = (method, path, token) =>
  fetch(`${base}/api/admin${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: method === "PUT" ? JSON.stringify({ data: { quantity: 2, total: 20 } }) : undefined,
  });

test("deleting a product needs an admin token", async () => {
  assert.equal((await call("DELETE", "/products/p1")).status, 401);
  assert.equal((await call("DELETE", "/products/p1", "user-1")).status, 403);
  assert.deepEqual(changes, []);
});

test("an admin can delete a product", async () => {
  const token = jwt.sign({ email: "admin@test.com" }, "test-secret");
  assert.equal((await call("DELETE", "/products/p1", token)).status, 200);
  assert.deepEqual(changes, ["DELETE /api/products/p1"]);
});

for (const method of ["PUT", "DELETE"]) {
  test(`${method} order needs a valid login`, async () => {
    assert.equal((await call(method, "/orders/order-1")).status, 401);
    assert.equal((await call(method, "/orders/order-1", "wrong")).status, 401);
    assert.deepEqual(changes, []);
  });

  test(`${method} order is refused for another customer`, async () => {
    assert.equal((await call(method, "/orders/order-1", "user-2")).status, 404);
    assert.deepEqual(changes, []);
  });

  test(`${method} order works for its owner`, async () => {
    assert.equal((await call(method, "/orders/order-1", "user-1")).status, 200);
    assert.deepEqual(changes, [`${method} /api/orders/order-1`]);
  });
}
