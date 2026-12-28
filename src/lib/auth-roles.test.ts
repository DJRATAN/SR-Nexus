import assert from "node:assert/strict";
import { test } from "node:test";
import { isAdminRole } from "./auth-roles";

test("only the admin role receives admin controls", () => {
  assert.equal(isAdminRole("admin"), true);
  assert.equal(isAdminRole("user"), false);
  assert.equal(isAdminRole(undefined), false);
  assert.equal(isAdminRole(null), false);
});