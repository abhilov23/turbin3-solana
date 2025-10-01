import { signature } from './node_modules/@solana/web3.js/src/layout';
import {
  address,
  appendTransactionMessageInstructions,
  assertIsTransactionWithinSizeLimit,
  createKeyPairSignerFromBytes,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  createTransactionMessage,
  devnet,
  getSignatureFromTransaction,
  pipe,
  sendAndConfirmTransactionFactory,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signTransactionMessageWithSigners,
  addSignersToTransactionMessage,
  getProgramDerivedAddress,
  generateKeyPairSigner,
  getAddressEncoder,
} from "@solana/kit";
import wallet from "./id.json";
import { getInitializeInstruction, getSubmitTsInstruction } from "./clients/js/src/generated/index";

const MPL_CORE_PROGRAM = address("CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d");
const PROGRAM_ADDRESS = address("TRBZyQHB3m68FGeVsqTK39Wm4xejadjVhP5MAZaKWDM");
const SYSTEM_PROGRAM = address("11111111111111111111111111111111");
const COLLECTION = address("5ebsp5RChCGK7ssRZMVMufgVZhd2kFbNaotcZ5UvytN2");

const rpc = createSolanaRpc(devnet("https://api.devnet.solana.com"));
const rpcSubscriptions = createSolanaRpcSubscriptions(devnet("ws://api.devnet.solana.com"));

const addressEncoder = getAddressEncoder();
const keypair = await createKeyPairSignerFromBytes(new Uint8Array(wallet));

// Fix: Use addressEncoder.encode() for address seeds
const accountSeeds = [Buffer.from("prereqs"), addressEncoder.encode(keypair.address)];
const [account, _bump] = await getProgramDerivedAddress({
  programAddress: PROGRAM_ADDRESS,
  seeds: accountSeeds,
});

const mintKeyPair = await generateKeyPairSigner();

const initializeIx = getInitializeInstruction({
  github: 'abhilov23',
  user: keypair.address,
  account,
  systemProgram: SYSTEM_PROGRAM,
});

console.log(initializeIx);

const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();

const transactionMessageInit = pipe(
  createTransactionMessage({ version: 0 }),
  tx => setTransactionMessageFeePayerSigner(keypair, tx),
  tx => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
  tx => appendTransactionMessageInstructions([initializeIx], tx)
);

const signedTxInit = await signTransactionMessageWithSigners(transactionMessageInit);
assertIsTransactionWithinSizeLimit(signedTxInit);
const sendAndConfirmTransaction = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });

try {
  const result = await sendAndConfirmTransaction(signedTxInit, { commitment: 'confirmed', skipPreflight: false });
  console.log(result);
  const signatureInit = getSignatureFromTransaction(signedTxInit);
  console.log(`Success! Check out your TX here: https://explorer.solana.com/tx/${signatureInit}?cluster=devnet`);
} catch (e) {
  console.error(`Oops, something went wrong: ${e}`);
}

// Fix: Use addressEncoder.encode() for account address seeds  
const authoritySeeds = [Buffer.from("authority"), addressEncoder.encode(account)];
const [authority, _authorityBump] = await getProgramDerivedAddress({
  programAddress: PROGRAM_ADDRESS,
  seeds: authoritySeeds,
});

const submitIx = getSubmitTsInstruction({
  user: keypair,
  account,
  mint: mintKeyPair.address,
  collection: COLLECTION,
  authority,
  mplCoreProgram: MPL_CORE_PROGRAM,
  systemProgram: SYSTEM_PROGRAM,
});

const transactionMessageSubmit = pipe(
  createTransactionMessage({ version: 0 }),
  tx => setTransactionMessageFeePayerSigner(keypair, tx),
  tx => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
  tx => appendTransactionMessageInstructions([submitIx], tx),
  tx => addSignersToTransactionMessage([mintKeyPair], tx)
);

const signedTxSubmit = await signTransactionMessageWithSigners(transactionMessageSubmit);
console.log(signedTxSubmit);
assertIsTransactionWithinSizeLimit(signedTxSubmit);

try {
  const result = await sendAndConfirmTransaction(signedTxInit, { 
    commitment: 'confirmed', 
    skipPreflight: true 
  });
  console.log(result);
  const signatureInit = getSignatureFromTransaction(signedTxInit);
  console.log(`Success! Check out your TX here: https://explorer.solana.com/tx/${signatureInit}?cluster=devnet`);
} catch (e) {
  console.error(`Initialize failed: ${e.message}`);
  console.error('Error logs:', e.logs || 'No logs available');
  console.error('Full error:', JSON.stringify(e, null, 2));
}

