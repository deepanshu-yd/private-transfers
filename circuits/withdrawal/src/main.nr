use dep::hasher::hash;
use dep::merkle_hasher::compute_merkle_root;

fn main(
    root: pub Field,
    nullifier_hash: pub Field,
    recipient: pub Field,
    amount: pub Field,
    nullifier: Field,
    secret: Field,
    merkle_proof: [Field; 2],
    is_even: [bool; 2]
) {
    // 1. Verify nullifier hash
    // Standard approach: hash(nullifier, nullifier)
    let calculated_nullifier_hash = hash(nullifier, nullifier);
    assert(calculated_nullifier_hash == nullifier_hash);

    // 2. Calculate commitment = hash(hash(nullifier, secret), amount)
    let nullifier_secret_hash = hash(nullifier, secret);
    let commitment = hash(nullifier_secret_hash, amount);

    // 3. Verify merkle proof
    let calculated_root = compute_merkle_root(commitment, merkle_proof, is_even);
    assert(calculated_root == root);

    // Ensure recipient is included in the proof to prevent tampering
    // We can just constrain it to itself in the public inputs mathematically,
    // though in Noir just declaring it public makes it part of the public inputs
    // but typically we might assert recipient == recipient to avoid unused variable warnings.
    assert(recipient == recipient);
}
