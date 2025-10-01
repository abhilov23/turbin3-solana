const fs = require("fs");
const bip39 = require("bip39");
const { derivePath } = require("ed25519-hd-key");
const { Keypair } = require("@solana/web3.js");
const bs58 = require("bs58");

async function main() {
  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.error("Usage: node recover-from-mnemonic.js \"<mnemonic>\" [accountIndex] [outfile]");
    process.exit(1);
  }

  const mnemonic = args[0].trim();
  const accountIndex = args[1] ? parseInt(args[1], 10) : 0; // default 0
  const outFile = args[2] || "./id.json";
  const passphrase = ""; // If you have a passphrase for the mnemonic, set it here or modify the script to read from env

  if (!bip39.validateMnemonic(mnemonic)) {
    console.error("Invalid mnemonic. Check your 12/24 words.");
    process.exit(1);
  }

  // Standard Solana derivation path:
  // m/44'/501'/{accountIndex}'/0'
  const derivationPath = `m/44'/501'/${accountIndex}'/0'`;

  // 1) get seed from mnemonic
  const seed = await bip39.mnemonicToSeed(mnemonic, passphrase); // returns Buffer

  // 2) derive key using ed25519-hd-key
  const derived = derivePath(derivationPath, seed.toString("hex"));

  // derived.key is Buffer (32 bytes) - the private key seed for ed25519
  const seedKey = derived.key; // Buffer(32)

  // 3) create Keypair from seed
  const keypair = Keypair.fromSeed(seedKey);

  // 4) Write Solana CLI compatible JSON file: full secretKey (64 bytes) as array of numbers
  const secretKeyArray = Array.from(keypair.secretKey); // 64 bytes: secret + public
  fs.writeFileSync(outFile, JSON.stringify(secretKeyArray));
  console.log("Wrote keypair to:", outFile);

  // 5) Print public key and base58 secret (if you need)
  console.log("Public Key:", keypair.publicKey.toBase58());
  // If you ever need base58 of secretKey:
  // console.log("Base58 SecretKey:", bs58.encode(Buffer.from(secretKeyArray)));

  console.log("Done.");
}

main().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
