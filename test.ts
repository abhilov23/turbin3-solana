import bs58 from 'bs58'
import bs58 from 'bs58';
import promptSync from 'prompt-sync';

const prompt = promptSync();

function base58ToWallet() {
	const base58 = prompt('Enter base58 string: ');
	try {
		const wallet = bs58.decode(base58);
		console.log('Wallet bytes:', wallet);
	} catch (e) {
		console.error('Invalid base58 string');
	}
}

function walletToBase58() {
	const input = prompt('Enter wallet bytes as comma-separated numbers (e.g. 1,2,3): ');
	try {
		const wallet = Uint8Array.from(input.split(',').map(Number));
		const base58 = bs58.encode(wallet);
		console.log('Base58:', base58);
	} catch (e) {
		console.error('Invalid wallet bytes');
	}
}

 base58ToWallet();
 walletToBase58();