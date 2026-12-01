import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, randomBytes, createHash, sign } from "node:crypto";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { validVersion, readVersion, names, verifySignature, manifest, checksums } from "./release-utils.mjs";

function signedFixture(version = "0.2.0") {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const id = randomBytes(8);
  const rawKey = Buffer.concat([Buffer.from("Ed"), id, publicKey.export({ format: "der", type: "spki" }).subarray(-32)]);
  const key = Buffer.from(`untrusted comment: test key\n${rawKey.toString("base64")}\n`).toString("base64");
  const bytes = Buffer.from("instalador ficticio: no ejecutable");
  const signature = sign(null, createHash("blake2b512").update(bytes).digest(), privateKey);
  const raw = Buffer.concat([Buffer.from("ED"), id, signature]);
  const comment = `timestamp:1234\tfile:app-setup.exe\tversion:${version}`;
  const global = sign(null, Buffer.concat([signature, Buffer.from(comment)]), privateKey);
  const encoded = Buffer.from(`untrusted comment: test signature\n${raw.toString("base64")}\ntrusted comment: ${comment}\n${global.toString("base64")}\n`).toString("base64");
  return { bytes, key, signature: encoded };
}
test("versiones y nombres de activos inequívocos", () => {
  for (const v of ["0.1.0", "1.2.3-beta.1", "1.2.3+build.7"]) assert(validVersion(v));
  for (const v of ["v1.0.0", "1.2", "01.2.3", "1.0.0-beta.01", "../1.2.3", "1.0.0\n"]) assert(!validVersion(v));
  assert.equal(names("0.2.0").installer, "Ryan-v0.2.0-windows-x64-setup.exe");
  assert.notEqual(names("0.2.0").installer, names("0.2.0").standalone);
});
test("verifica el instalador y la firma del comentario confiable", () => {
  const f = signedFixture();
  verifySignature(f.bytes, f.signature, f.key, "0.2.0");
  assert.throws(() => verifySignature(Buffer.from("cambiado"), f.signature, f.key, "0.2.0"));
  assert.throws(() => verifySignature(f.bytes, f.signature, signedFixture().key, "0.2.0"));
  const text = Buffer.from(f.signature, "base64").toString().replace("version:0.2.0", "version:0.3.0");
  assert.throws(() => verifySignature(f.bytes, Buffer.from(text).toString("base64"), f.key, "0.3.0"));
});
test("no permite anunciar una versión nueva con un instalador antiguo", () => {
  const f = signedFixture("0.1.0");
  assert.throws(() => verifySignature(f.bytes, f.signature, f.key, "0.2.0"), /versión/);
});
test("rechaza claves/firma que no sean el contenido base64 de Tauri", () => {
  const f = signedFixture();
  assert.throws(() => verifySignature(f.bytes, "firma.sig", f.key, "0.2.0"));
  assert.throws(() => verifySignature(f.bytes, f.signature, "C:/private.key.pub", "0.2.0"));
});
test("manifiesto enlaza solo el instalador firmado y crea checksums", async () => {
  const parent = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "Temp/opencode") : tmpdir();
  await mkdir(parent, { recursive: true });
  const dir = await mkdtemp(path.join(parent, "ryan-release-test-"));
  try {
    const f = signedFixture();
    const file = names("0.2.0");
    await writeFile(path.join(dir, file.installer), f.bytes);
    await writeFile(path.join(dir, file.installer + ".sig"), f.signature);
    await writeFile(path.join(dir, file.standalone), "standalone ficticio");
    const data = await manifest(dir, "0.2.0", f.key);
    assert.equal(data.platforms["windows-x86_64"].url, "https://github.com/andresdvx/ryan/releases/download/v0.2.0/Ryan-v0.2.0-windows-x64-setup.exe");
    assert.equal(data.platforms["windows-x86_64"].signature, f.signature);
    await checksums(dir);
    const sum = await readFile(path.join(dir, "SHA256SUMS.txt"), "utf8");
    assert(sum.includes("latest.json") && sum.includes(file.standalone));
    await mkdir(path.join(dir, "src-tauri"));
    await writeFile(path.join(dir, "src-tauri/tauri.conf.json"), '{"version":"0.2.0"}');
    await writeFile(path.join(dir, "src-tauri/Cargo.toml"), '[package]\nversion = "0.2.0"\n[dependencies]\n');
    assert.equal(await readVersion(dir, "v0.2.0"), "0.2.0");
    await assert.rejects(readVersion(dir, "v0.3.0"));
    await writeFile(path.join(dir, "src-tauri/Cargo.toml"), '[package]\nversion = "0.3.0"\n');
    await assert.rejects(readVersion(dir));
  } finally {
    // Solo elimina el directorio temporal de prueba creado arriba.
    await rm(dir, { recursive: true });
  }
});
test("interoperabilidad con la CLI real de Tauri: clave y firma temporales", async () => {
  const parent = process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "Temp/opencode") : tmpdir();
  await mkdir(parent, { recursive: true });
  const dir = await mkdtemp(path.join(parent, "ryan-signer-test-"));
  const cli = fileURLToPath(new URL("./release/node_modules/@tauri-apps/cli/tauri.js", import.meta.url));
  const run = promisify(execFile);
  try {
    const key = path.join(dir, "test.key"), file = path.join(dir, "test-setup.exe");
    await writeFile(file, "archivo ficticio; no es un ejecutable");
    // Esta clave existe solo durante la prueba. No se imprime ni se publica.
    const env = { ...process.env, TAURI_SIGNING_PRIVATE_KEY_PASSWORD: "test-only" };
    delete env.TAURI_SIGNING_PRIVATE_KEY;
    delete env.TAURI_SIGNING_PRIVATE_KEY_PATH;
    await run(process.execPath, [cli, "signer", "generate", "--ci", "--password", "test-only", "--write-keys", key], { env });
    await run(process.execPath, [cli, "signer", "sign", "--private-key-path", key, "--password", "test-only", "--app-version", "0.2.0", file], { env });
    verifySignature(await readFile(file), await readFile(file + ".sig", "utf8"), await readFile(key + ".pub", "utf8"), "0.2.0");
  } finally {
    await rm(dir, { recursive: true });
  }
});
