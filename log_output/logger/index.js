import crypto from "node:crypto";
import fs from "node:fs";
import { dirname } from "node:path";

const FILE = process.env.FILE || "/usr/src/app/files/output.txt";
const randomString = crypto.randomBytes(8).toString("hex");

fs.mkdirSync(dirname(FILE), { recursive: true });

function writeLine() {
  const line = `${new Date().toISOString()}: ${randomString}\n`;
  fs.appendFileSync(FILE, line);
  console.log(line.trimEnd());
}

writeLine();
setInterval(writeLine, 5000);
