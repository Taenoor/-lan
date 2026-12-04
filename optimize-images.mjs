import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const folders = [
  "public/products",
  "public/collections",
  "public/About",
  "public/advertisment",
];

const quality = 82;
let converted = 0;
let originalSize = 0;
let optimizedSize = 0;

async function processFolder(folder) {
  let files;

  try {
    files = await fs.readdir(folder, { withFileTypes: true });
  } catch {
    return;
  }

  for (const file of files) {
    const fullPath = path.join(folder, file.name);

    if (file.isDirectory()) {
      await processFolder(fullPath);
      continue;
    }

    if (!/\.(png|jpe?g)$/i.test(file.name)) continue;

    const outputPath = fullPath.replace(/\.(png|jpe?g)$/i, ".webp");

    try {
      const inputStats = await fs.stat(fullPath);

      await sharp(fullPath)
        .webp({ quality, effort: 5 })
        .toFile(outputPath);

      const outputStats = await fs.stat(outputPath);

      if (outputStats.size >= inputStats.size) {
        await fs.unlink(outputPath);
        continue;
      }

      originalSize += inputStats.size;
      optimizedSize += outputStats.size;
      converted++;

      console.log(
        `${file.name}: ${(inputStats.size / 1024).toFixed(0)} KB → ${(outputStats.size / 1024).toFixed(0)} KB`
      );
    } catch (error) {
      console.error(`Failed: ${fullPath}`, error.message);
    }
  }
}

for (const folder of folders) {
  await processFolder(folder);
}

console.log("\nOptimization complete!");
console.log(`Converted: ${converted} images`);
console.log(`Original total: ${(originalSize / 1024 / 1024).toFixed(2)} MB`);
console.log(`Optimized total: ${(optimizedSize / 1024 / 1024).toFixed(2)} MB`);
console.log(
  `Saved: ${((originalSize - optimizedSize) / 1024 / 1024).toFixed(2)} MB`
);