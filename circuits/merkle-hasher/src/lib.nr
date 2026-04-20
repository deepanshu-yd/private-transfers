use dep::hasher::hash;

pub fn compute_merkle_root(leaf: Field, merkle_proof: [Field; 2], is_even: [bool; 2]) -> Field {
    let mut current_node = leaf;
    for i in 0..2 {
        if is_even[i] {
            current_node = hash(current_node, merkle_proof[i]);
        } else {
            current_node = hash(merkle_proof[i], current_node);
        }
    }
    current_node
}
