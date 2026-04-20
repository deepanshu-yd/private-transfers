const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/generate-proof', async (req, res) => {
    const { nullifier, secret, merkle_proof, is_even, root, nullifier_hash, recipient, amount } = req.body;

    // In a real application, you would:
    // 1. Write the Prover.toml file with the inputs
    // 2. Call the Noir 'nargo prove' CLI program
    // 3. Read the generated proof and return it
    
    // Example pseudocode:
    /*
    const proverToml = `
    nullifier = "${nullifier}"
    secret = "${secret}"
    merkle_proof = [${merkle_proof.map(p => `"${p}"`).join(", ")}]
    is_even = [${is_even.join(", ")}]
    root = "${root}"
    nullifier_hash = "${nullifier_hash}"
    recipient = "${recipient}"
    amount = "${amount}"
    `;
    fs.writeFileSync('../circuits/withdrawal/Prover.toml', proverToml);
    
    exec('cd ../circuits/withdrawal && nargo prove p', (error, stdout, stderr) => {
        if (error) {
            return res.status(500).json({ error: stderr });
        }
        const proof = fs.readFileSync('../circuits/withdrawal/proofs/p.proof');
        res.json({ proof: proof.toString('hex') });
    });
    */

    // Returning dummy proof for now
    res.json({
        success: true,
        proof: Buffer.from("dummy-groth16-proof-payload").toString("hex")
    });
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Backend API running on http://localhost:${PORT}`);
});
