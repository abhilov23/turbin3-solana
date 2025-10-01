import { createKeyPairSignerFromBytes, createSolanaRpc, createSolanaRpcSubscriptions, devnet, airdropFactory, lamports } from "@solana/kit";
const wallet = require("./id.json");
const LAMPORTS_PER_SOL = BigInt(1000000000);
// we're going to import our keypair from the wallet file
const keypair = await createKeyPairSignerFromBytes(new Uint8Array(wallet));
console.log(`Your solana public key is: ${keypair.address}`);
//create a RDP connection
const rpc = createSolanaRpc(devnet("https://api.devnet.solana.com"));
const rpcSubscriptions = createSolanaRpcSubscriptions(devnet("ws://api.devnet.solana.com/"));
//using the convenient airdropFactory from solana kit
const airdrop = airdropFactory({ rpc, rpcSubscriptions });
try {
    const sig = await airdrop({
        commitment: "confirmed",
        recipientAddress: keypair.address,
        lamports: lamports(2n * LAMPORTS_PER_SOL)
    });
    console.log(`Success! Check out your TX here: https://explorer.solana.com/tx/${sig}?cluster=devnet`);
}
catch (error) {
    console.error(`Airdrop failed: ${error}`);
}
