// Compile le CSS des démos qui ont leur propre thème Tailwind (une config par démo).
const { execFileSync } = require("node:child_process");
const { readdirSync } = require("node:fs");
const path = require("node:path");

const racine = path.join(__dirname, "..", "..");
const cli = require.resolve("tailwindcss/lib/cli.js");

for (const fichier of readdirSync(__dirname).filter((f) => f.endsWith(".config.js"))) {
  const demo = fichier.replace(".config.js", "");
  execFileSync(
    process.execPath,
    [cli, "-c", `src/demos/${fichier}`, "-i", "src/demos/base.css", "-o", `assets/css/demos/${demo}.css`, "--minify"],
    { cwd: racine, stdio: "inherit" }
  );
}
