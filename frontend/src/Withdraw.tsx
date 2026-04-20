import React, { useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram, Transaction, TransactionInstruction } from '@solana/web3.js';

const PROGRAM_ID = new PublicKey('37JW2t6WjSQmTGMuaJ1dJsDjvtEbxiWuCHvr2vAWnQ78');
const SUNSPOT_PROGRAM_ID = new PublicKey('Sunspot111111111111111111111111111111111111');

export default function Withdraw() {
    const { connection } = useConnection();
    const { publicKey, sendTransaction } = useWallet();
    const [secretPayload, setSecretPayload] = useState('');
    const [recipientStr, setRecipientStr] = useState('');
    const [status, setStatus] = useState('');

    const handleWithdraw = async () => {
        if (!publicKey) {
            setStatus("Please connect your wallet first.");
            return;
        }

        try {
            const payload = JSON.parse(secretPayload);
            const recipient = new PublicKey(recipientStr);

            setStatus("Requesting ZK proof from backend...");
            
            // Call the local backend API
            const res = await fetch('http://localhost:3001/generate-proof', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...payload,
                    merkle_proof: ["some_hash", "some_hash_2"],
                    is_even: [true, false],
                    root: "dummy_root",
                    nullifier_hash: "dummy_hash",
                    recipient: recipientStr
                })
            });
            const data = await res.json();

            if (!data.proof) {
                throw new Error("Failed to generate proof.");
            }

            setStatus("Sending withdraw transaction...");
            const transaction = new Transaction();
            
            const [vaultAddress] = PublicKey.findProgramAddressSync([Buffer.from('vault')], PROGRAM_ID);
            const [nullifierAddress] = PublicKey.findProgramAddressSync([Buffer.from('nullifier'), Buffer.from('dummy_hash')], PROGRAM_ID);

            transaction.add(
                new TransactionInstruction({
                    keys: [
                        { pubkey: publicKey, isSigner: true, isWritable: true },
                        { pubkey: nullifierAddress, isSigner: false, isWritable: true },
                        { pubkey: vaultAddress, isSigner: false, isWritable: true },
                        { pubkey: recipient, isSigner: false, isWritable: true },
                        { pubkey: SUNSPOT_PROGRAM_ID, isSigner: false, isWritable: false },
                        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
                    ],
                    programId: PROGRAM_ID,
                    data: Buffer.from([]), // discriminator + args
                })
            );

            const signature = await sendTransaction(transaction, connection);
            await connection.confirmTransaction(signature, 'processed');

            setStatus(`Withdrawal successful! Tx: ${signature}`);
        } catch (error: any) {
            console.error(error);
            setStatus(`Error: ${error.message}`);
        }
    };

    return (
        <div style={{ padding: '20px', border: '1px solid #aaa', borderRadius: '8px' }}>
            <h2>Withdraw SOL</h2>
            <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block' }}>Secret Payload JSON: </label>
                <textarea 
                    value={secretPayload} 
                    onChange={e => setSecretPayload(e.target.value)} 
                    style={{ width: '100%', height: '80px', marginTop: '5px' }}
                />
            </div>
            <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'block' }}>Recipient Address: </label>
                <input 
                    type="text" 
                    value={recipientStr} 
                    onChange={e => setRecipientStr(e.target.value)} 
                    style={{ width: '100%' }}
                />
            </div>
            <button onClick={handleWithdraw}>Withdraw Privately</button>
            <div style={{ marginTop: '10px', color: '#555' }}>{status}</div>
        </div>
    );
}
