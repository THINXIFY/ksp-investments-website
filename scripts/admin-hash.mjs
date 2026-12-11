#!/usr/bin/env node
// Creates the ADMIN_PASSWORD_HASH value for the admin dashboard (scrypt). The password is read from the terminal
// without echo (or from stdin when piped) and is never written anywhere; only the hash is printed.
//   node scripts/admin-hash.mjs
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";

const N = 32768, r = 8, p = 1;

function readPassword(prompt) {
  return new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      let data = "";
      process.stdin.setEncoding("utf8");
      process.stdin.on("data", (c) => (data += c));
      process.stdin.on("end", () => resolve(data.replace(/\r?\n$/, "")));
      return;
    }
    const rl = createInterface({ input: process.stdin, output: process.stderr, terminal: true });
    rl._writeToOutput = (s) => { if (s.includes(prompt)) process.stderr.write(prompt); };
    rl.question(prompt, (answer) => { rl.close(); process.stderr.write("\n"); resolve(answer); });
  });
}

const password = await readPassword("Admin password: ");
if (password.length < 12) { console.error("Use at least 12 characters."); process.exit(1); }
if (process.stdin.isTTY) {
  const again = await readPassword("Repeat password: ");
  if (again !== password) { console.error("The passwords do not match."); process.exit(1); }
}
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N, r, p, maxmem: 256 * N * r });
console.log(`scrypt:${N}:${r}:${p}:${salt.toString("base64url")}:${hash.toString("base64url")}`);
