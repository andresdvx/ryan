// Utilidades de publicación: solo Node.js. La instalación/verificación en Ryan la hace el plugin oficial.
import { createHash, createPublicKey, verify } from "node:crypto";
import { readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";

export const REPOSITORY = "andresdvx/ryan";
export function validVersion(value) {
  if (typeof value !== "string" || value.trim() !== value || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.test(value)) return false;
  const prerelease = value.split("+")[0].split("-").slice(1).join("-");
  return !prerelease || prerelease.split(".").every(id => !/^\d+$/.test(id) || id === "0" || !id.startsWith("0"));
}
export async function readVersion(root, tag) {
  const config = JSON.parse(await readFile(path.join(root, "src-tauri/tauri.conf.json"), "utf8"));
  const cargo = await readFile(path.join(root, "src-tauri/Cargo.toml"), "utf8");
  const packageBlock = cargo.split("[package]")[1]?.split(/\n\[/)[0];
  const crateVersion = packageBlock?.match(/^version\s*=\s*"([^"]+)"/m)?.[1];
  if (!validVersion(config.version) || crateVersion !== config.version) throw new Error("Las versiones de Cargo.toml y tauri.conf.json deben coincidir y usar SemVer.");
  if (tag && tag !== `v${config.version}`) throw new Error(`El tag debe ser v${config.version}, no ${tag}.`);
  return config.version;
}
export function names(version) {
  if (!validVersion(version)) throw new Error("Versión inválida.");
  return { installer: `Ryan-v${version}-windows-x64-setup.exe`, standalone: `Ryan-v${version}-windows-x64.exe` };
}
function decode(text) {
  const value = text.trim();
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value) || value.length % 4 !== 0) throw new Error("La clave/firma debe contener el texto base64 generado por Tauri.");
  return Buffer.from(value, "base64");
}
export function publicKeyBytes(text) {
  const lines = decode(text).toString("utf8").trim().split(/\r?\n/);
  const raw = decode(lines[1] || "");
  if (raw.length !== 42 || !["Ed", "ED"].includes(raw.subarray(0, 2).toString())) throw new Error("Clave pública de Tauri inválida.");
  return raw;
}
export function verifySignature(bytes, signature, pubkey, version) {
  const key = publicKeyBytes(pubkey);
  const lines = decode(signature).toString("utf8").trim().split(/\r?\n/);
  if (lines.length !== 4 || !lines[2].startsWith("trusted comment: ")) throw new Error("Firma de actualización inválida.");
  const raw = decode(lines[1]), global = decode(lines[3]);
  const algorithm = raw.subarray(0, 2).toString();
  if (raw.length !== 74 || global.length !== 64 || !["ED", "Ed"].includes(algorithm) || !raw.subarray(2, 10).equals(key.subarray(2, 10))) throw new Error("La firma no corresponde a la clave pública configurada.");
  const publicKey = createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), key.subarray(10)]), format: "der", type: "spki" });
  const detached = raw.subarray(10);
  const comment = lines[2].slice("trusted comment: ".length);
  const digest = algorithm === "ED" ? createHash("blake2b512").update(bytes).digest() : bytes;
  if (!verify(null, digest, publicKey, detached) || !verify(null, Buffer.concat([detached, Buffer.from(comment)]), publicKey, global)) throw new Error("Falló la verificación criptográfica del instalador.");
  if (comment.split("\t").find(field => field.startsWith("version:")) !== `version:${version}`) throw new Error("La firma no está vinculada a la versión publicada.");
}
export async function manifest(directory, version, pubkey) {
  const files = names(version);
  const bytes = await readFile(path.join(directory, files.installer));
  const signature = (await readFile(path.join(directory, `${files.installer}.sig`), "utf8")).trim();
  verifySignature(bytes, signature, pubkey, version);
  const metadata = {
    version,
    notes: `Ryan ${version}. Consulta las notas completas en GitHub Releases.`,
    pub_date: new Date().toISOString(),
    platforms: { "windows-x86_64": {
      url: `https://github.com/${REPOSITORY}/releases/download/${encodeURIComponent(`v${version}`)}/${encodeURIComponent(files.installer)}`,
      signature,
    } },
  };
  await writeFile(path.join(directory, "latest.json"), JSON.stringify(metadata, null, 2) + "\n");
  return metadata;
}
export async function checksums(directory) {
  const files = (await readdir(directory)).filter(file => file !== "SHA256SUMS.txt").sort();
  const result = [];
  for (const file of files) {
    if (!/\.exe(?:\.sig)?$|^latest\.json$/.test(file)) continue;
    result.push(`${createHash("sha256").update(await readFile(path.join(directory, file))).digest("hex")}  ${file}`);
  }
  await writeFile(path.join(directory, "SHA256SUMS.txt"), result.join("\n") + "\n");
}
