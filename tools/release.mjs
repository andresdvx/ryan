import { fileURLToPath } from "node:url";
import path from "node:path";
import { readVersion, manifest, checksums, publicKeyBytes } from "./release-utils.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
try {
  const [command, arg, extra] = process.argv.slice(2);
  if (command === "version") {
    console.log(await readVersion(root, arg));
  } else if (command === "validate-key") {
    publicKeyBytes(process.env.RYAN_UPDATER_PUBLIC_KEY || "");
    console.log("Clave pública válida.");
  } else if (command === "manifest") {
    await manifest(path.resolve(arg), extra, process.env.RYAN_UPDATER_PUBLIC_KEY || "");
    await checksums(path.resolve(arg));
    console.log("Firma, clave y versión verificadas; latest.json y checksums preparados.");
  } else if (command === "checksums") {
    await checksums(path.resolve(arg));
  } else {
    throw new Error("Uso: node tools/release.mjs version [tag] | validate-key | manifest <dist> <versión> | checksums <dist>");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
