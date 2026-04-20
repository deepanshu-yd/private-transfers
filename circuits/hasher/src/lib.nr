use dep::std;

pub fn hash(a: Field, b: Field) -> Field {
    std::hash::poseidon::bn254::hash_2([a, b])
}
