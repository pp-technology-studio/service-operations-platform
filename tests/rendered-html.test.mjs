import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

test("production bundle contains the product identity", async () => {
  const assets = await readdir("dist/client/assets");
  const pageBundle = assets.find((name) => name.startsWith("page-") && name.endsWith(".js"));
  assert.ok(pageBundle, "page bundle should exist");
  const bundle = await readFile("dist/client/assets/" + pageBundle, "utf8");
  assert.match(bundle, /Work requiring attention/);
  assert.match(bundle, /Good morning, team/);
  assert.match(bundle, /Sample operational data/);
  assert.match(bundle, /P&P Technology Studio/);
  assert.doesNotMatch(bundle, /Pablozxch Studios/);
  assert.match(bundle, /Relationship management/);
  assert.match(bundle, /Workflow orchestration/);
  assert.match(bundle, /Operational intelligence/);
});
