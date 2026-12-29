/**
 * Where the donations go. The card stays hidden while the key is empty.
 * Only fill it with a key already registered in the bank: a wrong one can pay a stranger.
 */
export const PIX_RECEIVER = {
  /** Exactly as registered. A phone needs +55, and a CPF or CNPJ has only the digits. */
  key: '',
  /** The holder of the bank account, who appears to the donor. Up to 25 characters in the code. */
  name: '',
  /** The city of the holder. Up to 15 characters in the code. */
  city: '',
};
