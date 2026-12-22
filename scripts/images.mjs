import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

import sharp from "sharp";

const USAGE = `Usage: node scripts/images.mjs <check|fix> [options] [files...]

  check  Fail if any image contains EXIF, XMP, or IPTC metadata. Large images
         only cause a warning.
  fix    Remove metadata and optimize images, in place.

Options:
  --staged        Use the images staged in git
  --all           Use every image tracked by git
  --max-size <n>  Longest side in pixels, larger images are shrunk (default 2000)`;

const IMAGE_PATTERN = /\.(jpe?g|png|webp|avif|gif|tiff?|hei[cf])$/i;
const LARGE_FILE_BYTES = 500 * 1024;
// Don't re-encode images without metadata for less than this, since lossy
// formats lose quality each time
const MIN_SAVINGS = 0.1;

const git = (...args) =>
  execFileSync("git", args, { maxBuffer: 1024 * 1024 * 1024 });

// Paths from git, relative to the current directory
const gitPaths = (...args) =>
  git(...args, "-z")
    .toString()
    .split("\0")
    .filter((file) => IMAGE_PATTERN.test(file));

const formatSize = (bytes) => `${Math.round(bytes / 1024)} KB`;
const shellQuote = (file) => `'${file.replaceAll("'", `'\\''`)}'`;

const findMetadata = (metadata) =>
  ["exif", "xmp", "iptc"].filter((type) => metadata[type]);

const check = async (files, { staged, maxSize }) => {
  const rejected = [];

  for (const file of files) {
    try {
      // Read staged images from the index, since that is what gets committed
      const input = staged
        ? git("cat-file", "blob", `:./${file}`)
        : fs.readFileSync(file);
      const metadata = await sharp(input).metadata();

      const found = findMetadata(metadata);
      if (found.length > 0) {
        rejected.push(file);
        console.error(
          `✖ ${file}: contains ${found.join(", ").toUpperCase()} metadata`,
        );
      }

      const { width, height } = metadata;
      if (input.length > LARGE_FILE_BYTES || Math.max(width, height) > maxSize)
        console.warn(
          `⚠ ${file}: large image (${width}x${height}, ${formatSize(input.length)})`,
        );
    } catch (error) {
      rejected.push(file);
      console.error(`✖ ${file}: could not be checked: ${error.message}`);
    }
  }

  if (rejected.length > 0) {
    const paths = rejected.map(shellQuote).join(" ");
    console.error(
      `\nRemove metadata and optimize with:\n  pnpm fix:images ${paths}` +
        (staged ? `\n  git add ${paths}` : ""),
    );
    process.exitCode = 1;
  }
};

const fix = async (files, { maxSize }) => {
  for (const file of files) {
    try {
      const input = fs.readFileSync(file);
      const metadata = await sharp(input).metadata();
      const hasMetadata = findMetadata(metadata).length > 0;
      const oversized = Math.max(metadata.width, metadata.height) > maxSize;

      // sharp drops metadata and converts to sRGB by default. Orientation is
      // stored in EXIF, so it has to be applied to the pixels first.
      const image = sharp(input, { animated: metadata.pages > 1 }).autoOrient();
      if (oversized)
        image.resize(maxSize, maxSize, {
          fit: "inside",
          withoutEnlargement: true,
        });

      if (metadata.format === "jpeg")
        image.jpeg({ quality: 80, mozjpeg: true });
      if (metadata.format === "png")
        image.png({ compressionLevel: 9, effort: 10 });

      const output = await image.toBuffer();

      if (
        !hasMetadata &&
        !oversized &&
        output.length > input.length * (1 - MIN_SAVINGS)
      ) {
        console.log(`- ${file}: already optimized`);
        continue;
      }

      fs.writeFileSync(file, output);
      console.log(
        `✔ ${file}: ${formatSize(input.length)} → ${formatSize(output.length)}`,
      );
    } catch (error) {
      console.error(`✖ ${file}: ${error.message}`);
      process.exitCode = 1;
    }
  }
};

const fail = (message) => {
  console.error(`${message}\n\n${USAGE}`);
  process.exit(2);
};

let args;
try {
  args = parseArgs({
    allowPositionals: true,
    options: {
      staged: { type: "boolean", default: false },
      all: { type: "boolean", default: false },
      "max-size": { type: "string", default: "2000" },
    },
  });
} catch (error) {
  fail(error.message);
}

const [mode, ...paths] = args.positionals;
const { staged, all } = args.values;
const maxSize = Number(args.values["max-size"]);

if (mode !== "check" && mode !== "fix") fail("Expected a mode: check or fix");
if (!Number.isInteger(maxSize) || maxSize < 1)
  fail("--max-size must be a positive integer");
if ([staged, all, paths.length > 0].filter(Boolean).length !== 1)
  fail("Expected one of: files, --staged, or --all");

const unsupported = paths.filter((file) => !IMAGE_PATTERN.test(file));
if (unsupported.length > 0)
  fail(`Unsupported image type: ${unsupported.map((f) => path.basename(f))}`);

let files = paths;
if (staged)
  files = gitPaths(
    "diff",
    "--cached",
    "--name-only",
    "--relative",
    "--diff-filter=d",
  );
if (all) files = gitPaths("ls-files");

await (mode === "check" ? check : fix)(files, { staged, maxSize });
