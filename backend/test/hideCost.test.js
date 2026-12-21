import { test } from "node:test";
import assert from "node:assert/strict";
import hideCost from "../../strapi/src/utils/hideCost.js";

const { isBackend, removeCost, queryUsesCost } = hideCost;

test("the public API returns products without their cost", () => {
  assert.deepEqual(removeCost([{ id: 1, price: 5, cost: 3 }]), [{ id: 1, price: 5 }]);
  assert.deepEqual(removeCost({ id: 1, cost: 3 }), { id: 1 });
  assert.equal(removeCost(null), null);
});

test("cost can't be guessed through filters or sorting", () => {
  assert.ok(queryUsesCost({ filters: { cost: { $gt: "100" } } }));
  assert.ok(queryUsesCost({ filters: { $or: [{ cost: { $gt: "1" } }] } }));
  assert.ok(queryUsesCost({ sort: "cost:asc" }));
  assert.ok(!queryUsesCost({ filters: { name: { $containsi: "cost" } }, sort: "createdAt:desc" }));
  assert.ok(!queryUsesCost());
});

test("only an API token counts as the backend", () => {
  assert.ok(isBackend({ state: { auth: { strategy: { name: "api-token" } } } }));
  assert.ok(!isBackend({ state: { auth: { strategy: { name: "users-permissions" } } } }));
  assert.ok(!isBackend({ state: {} }));
});
