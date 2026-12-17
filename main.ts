// Boost-X entry: hand the house our four quote posts.
// The scorer reads POSTS.json from the repository itself; this program
// only has to copy it into the output directory, byte for byte, twice.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ??
  process.env.MAKEFUN_BOT_DIR ??
  join(here, "out");

// Fail loudly here rather than hand in a malformed list: the file must
// name between one and four posts, each an x.com status address.
const parsed = JSON.parse(readFileSync(source, "utf8")) as {
  posts?: unknown;
};
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must list 1 to 4 posts");
}
for (const post of parsed.posts) {
  if (typeof post !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(post)) {
    throw new Error(`not a post address: ${String(post)}`);
  }
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
