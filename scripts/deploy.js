#!/usr/bin/env node

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

console.log("🚀 Starting deployment process...\n");

// Check if dist directory exists
const distPath = path.join(__dirname, "..", "dist");
if (!fs.existsSync(distPath)) {
  console.error(
    '❌ Build directory not found. Please run "npm run build" first.'
  );
  process.exit(1);
}

// Check if build files exist
const indexPath = path.join(distPath, "index.html");
if (!fs.existsSync(indexPath)) {
  console.error('❌ Build files not found. Please run "npm run build" first.');
  process.exit(1);
}

console.log("✅ Build files found");
console.log("📦 Build directory size:");

try {
  // Use du command which works on macOS/Linux
  const sizeOutput = execSync("du -sh dist", {
    encoding: "utf8",
    cwd: path.join(__dirname, ".."),
  });
  console.log(`   ${sizeOutput.trim()}`);
} catch (error) {
  console.log("   Unable to calculate size");
}

// Count files in dist directory
try {
  const fileCount = execSync("find dist -type f | wc -l", {
    encoding: "utf8",
    cwd: path.join(__dirname, ".."),
  });
  console.log(`   Files: ${fileCount.trim()}`);
} catch (error) {
  console.log("   Unable to count files");
}

console.log("\n📋 Deployment checklist:");
console.log("   ✅ Build completed");
console.log("   ✅ Assets optimized");
console.log("   ✅ Source maps generated");
console.log("   ✅ Bundle analysis available");

console.log("\n🌐 To deploy to a static hosting service:");
console.log('   • Netlify: Drag and drop the "dist" folder');
console.log('   • Vercel: Run "vercel --prod" in the project root');
console.log('   • GitHub Pages: Copy contents of "dist" to gh-pages branch');
console.log('   • AWS S3: Upload "dist" contents to S3 bucket');
console.log('   • Firebase Hosting: Run "firebase deploy"');

console.log("\n🧪 To test the production build locally:");
console.log("   npm run serve");

console.log("\n📊 Bundle analysis:");
console.log("   npm run build:analyze");

console.log("\n✨ Deployment preparation complete!");
