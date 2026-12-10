import { execSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
process.chdir(root);

const envPath = join(root, ".env");
if (!existsSync(envPath)) {
  writeFileSync(
    envPath,
    'DATABASE_URL="file:./dev.db"\nSESSION_SECRET="emerald-windows-local-demo-secret"\n',
    "utf8",
  );
  console.log("• Created .env with local SQLite settings");
}

function run(command) {
  console.log(`\n> ${command}`);
  execSync(command, { stdio: "inherit", cwd: root, env: process.env });
}

try {
  run("npx.cmd prisma generate");
  run("npx.cmd prisma db push --skip-generate");
  run("npx.cmd prisma db seed");
  console.log("\n🌿 Emerald Windows HRM is ready.");
  console.log("   Run `npm.cmd run dev` and open http://localhost:3000");
  console.log("   HR login: hr@emeraldwindows.com / emerald123");
} catch (error) {
  console.error("\nSetup failed. Check the output above for details.");
  process.exitCode = 1;
}
