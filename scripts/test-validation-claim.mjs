import test from "node:test";
import { execFileSync } from "node:child_process";
import { lstatSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../", import.meta.url));
const localFile = execFileSync("git", ["rev-parse", "--git-path", "vime-validation.json"],
  { cwd: repo, encoding: "utf8" }).trimEnd();
const present = lstatSync(resolve(repo, localFile), { throwIfNoEntry: false });
test("verify the recorded website result against this checkout", { skip: present ? false : "no local claim" }, () => {
  const product = process.env.VIME_PRODUCT_REPO;
  if (!product) throw new Error("A local claim requires VIME_PRODUCT_REPO");
  execFileSync(process.execPath, [resolve(product, "tools/validation-evidence.mjs"), repo, "website", "--recorded"],
    { cwd: repo, stdio: "inherit" });
});
