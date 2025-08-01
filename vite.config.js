import { defineConfig } from "vite";
import path from "path";
import fs from "fs-extra";
import { exec } from "child_process";

const assetsDir = path.resolve("assets");
const outputDir = path.resolve("theming");
const scssDir = path.join(outputDir, "scss");
const jsDir = path.join(outputDir, "js");
const otherScssDir = path.join(scssDir, "other"); // New directory for uncategorized CSS files

fs.ensureDirSync(scssDir);
fs.ensureDirSync(jsDir);
fs.ensureDirSync(otherScssDir); // Ensure "other" directory exists

const convertCSSToSCSS = (filePath) => {
  let fileName = path.basename(filePath, ".css").replace(/^-/, "").trim();
  let subDir = otherScssDir; // Default to "other"

  if (/section/.test(fileName)) {
    subDir = path.join(scssDir, "section");
    fileName = fileName.replace("section-", "").trim();
  } else if (/component/.test(fileName)) {
    subDir = path.join(scssDir, "component");
    fileName = fileName.replace("component-", "").trim();
  }

  fs.ensureDirSync(subDir);
  const scssFilePath = path.join(subDir, `${fileName}.scss`);
  const scssContent = `/* Converted from ${path.basename(
    filePath
  )} */\n${fs.readFileSync(filePath, "utf8")}`;

  fs.writeFileSync(scssFilePath, scssContent);
  console.log(`✅ CSS → SCSS: ${filePath} → ${scssFilePath}`);
};

const copyJS = (filePath) => {
  const outputFilePath = path.join(jsDir, path.basename(filePath));
  fs.copyFileSync(filePath, outputFilePath);
  console.log(`✅ JS Copied: ${filePath} → ${outputFilePath}`);
};

const compileSCSS = (file) => {
  const outputCSS = path.join(assetsDir, path.basename(file, ".scss") + ".css");
  exec(`npx sass ${file} ${outputCSS} --style=compressed`, (err) => {
    if (err) {
      console.error(`❌ SCSS Compilation Error: ${err}`);
    } else {
      console.log(`🎨 SCSS → CSS: ${file} → ${outputCSS}`);
    }
  });
};

// Process all existing files in "assets"
fs.readdirSync(assetsDir).forEach((file) => {
  const filePath = path.join(assetsDir, file);
  file.endsWith(".css")
    ? convertCSSToSCSS(filePath)
    : file.endsWith(".js") && copyJS(filePath);
});

export default defineConfig({
  root: assetsDir,
  build: {
    outDir: outputDir,
    rollupOptions: {
      input: fs
        .readdirSync(assetsDir)
        .filter((file) => file.endsWith(".js"))
        .map((file) => path.join(assetsDir, file)),
      output: { entryFileNames: "js/[name].js" },
    },
  },
  server: {
    watch: { persistent: true },
  },
  plugins: [
    {
      name: "watch-assets",
      configureServer(server) {
        server.watcher.on("change", (file) => {
          file.endsWith(".css")
            ? convertCSSToSCSS(file)
            : file.endsWith(".js") && copyJS(file);
        });
      },
    },
    {
      name: "watch-scss",
      configureServer(server) {
        server.watcher.on("change", (file) => {
          if (file.endsWith(".scss")) {
            compileSCSS(file);
          }
        });
      },
    },
  ],
});
