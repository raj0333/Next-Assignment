export interface Secret {
  id: string;
  name: string;
  username: string;
  password: string;
  notes?: string;
  createdAt: number;
}

export interface EncryptedVault {
  salt: string;
  testCipher: string; // Encrypted test string to verify password
  secrets: string; // Encrypted JSON string of secrets
}

export interface VaultState {
  isLocked: boolean;
  isInitialized: boolean;
  secrets: Secret[];
  encryptionKey: CryptoKey | null;
}
