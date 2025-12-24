import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Secret, EncryptedVault, VaultState } from '@/types/vault';
import {
  deriveKey,
  encrypt,
  decrypt,
  generateSalt,
  saltToBase64,
  base64ToSalt,
  verifyMasterPassword
} from '@/lib/crypto';

const STORAGE_KEY = 'secure_vault_data';
const TEST_STRING = 'vault_verification_token';

interface VaultContextType extends VaultState {
  initializeVault: (masterPassword: string) => Promise<void>;
  unlockVault: (masterPassword: string) => Promise<boolean>;
  lockVault: () => void;
  addSecret: (secret: Omit<Secret, 'id' | 'createdAt'>) => Promise<void>;
  deleteSecret: (id: string) => Promise<void>;
  searchSecrets: (query: string) => Secret[];
}

const VaultContext = createContext<VaultContextType | null>(null);

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<VaultState>({
    isLocked: true,
    isInitialized: false,
    secrets: [],
    encryptionKey: null
  });

  // Check if vault exists on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setState(prev => ({ ...prev, isInitialized: true }));
    }
  }, []);

  // Save encrypted secrets to localStorage
  const saveToStorage = useCallback(async (secrets: Secret[], key: CryptoKey, salt: Uint8Array) => {
    const encryptedSecrets = await encrypt(JSON.stringify(secrets), key);
    const testCipher = await encrypt(TEST_STRING, key);
    
    const vault: EncryptedVault = {
      salt: saltToBase64(salt),
      testCipher,
      secrets: encryptedSecrets
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vault));
  }, []);

  // Initialize new vault with master password
  const initializeVault = useCallback(async (masterPassword: string) => {
    const salt = generateSalt();
    const key = await deriveKey(masterPassword, salt);
    
    await saveToStorage([], key, salt);
    
    setState({
      isLocked: false,
      isInitialized: true,
      secrets: [],
      encryptionKey: key
    });
  }, [saveToStorage]);

  // Unlock existing vault
  const unlockVault = useCallback(async (masterPassword: string): Promise<boolean> => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return false;

    try {
      const vault: EncryptedVault = JSON.parse(stored);
      const salt = base64ToSalt(vault.salt);
      
      const isValid = await verifyMasterPassword(masterPassword, salt, vault.testCipher);
      if (!isValid) return false;

      const key = await deriveKey(masterPassword, salt);
      const decryptedSecrets = await decrypt(vault.secrets, key);
      const secrets: Secret[] = JSON.parse(decryptedSecrets);

      setState({
        isLocked: false,
        isInitialized: true,
        secrets,
        encryptionKey: key
      });

      return true;
    } catch {
      return false;
    }
  }, []);

  // Lock vault and clear sensitive data from memory
  const lockVault = useCallback(() => {
    setState(prev => ({
      ...prev,
      isLocked: true,
      secrets: [],
      encryptionKey: null
    }));
  }, []);

  // Add new secret
  const addSecret = useCallback(async (secretData: Omit<Secret, 'id' | 'createdAt'>) => {
    if (!state.encryptionKey) throw new Error('Vault is locked');

    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) throw new Error('Vault not found');

    const vault: EncryptedVault = JSON.parse(stored);
    const salt = base64ToSalt(vault.salt);

    const newSecret: Secret = {
      ...secretData,
      id: crypto.randomUUID(),
      createdAt: Date.now()
    };

    const updatedSecrets = [...state.secrets, newSecret];
    await saveToStorage(updatedSecrets, state.encryptionKey, salt);

    setState(prev => ({
      ...prev,
      secrets: updatedSecrets
    }));
  }, [state.encryptionKey, state.secrets, saveToStorage]);

  // Delete secret
  const deleteSecret = useCallback(async (id: string) => {
    if (!state.encryptionKey) throw new Error('Vault is locked');

    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) throw new Error('Vault not found');

    const vault: EncryptedVault = JSON.parse(stored);
    const salt = base64ToSalt(vault.salt);

    const updatedSecrets = state.secrets.filter(s => s.id !== id);
    await saveToStorage(updatedSecrets, state.encryptionKey, salt);

    setState(prev => ({
      ...prev,
      secrets: updatedSecrets
    }));
  }, [state.encryptionKey, state.secrets, saveToStorage]);

  // Search secrets (decryption happens in memory via state)
  const searchSecrets = useCallback((query: string): Secret[] => {
    if (!query.trim()) return state.secrets;
    const lowerQuery = query.toLowerCase();
    return state.secrets.filter(secret =>
      secret.name.toLowerCase().includes(lowerQuery) ||
      secret.username.toLowerCase().includes(lowerQuery) ||
      secret.notes?.toLowerCase().includes(lowerQuery)
    );
  }, [state.secrets]);

  return (
    <VaultContext.Provider value={{
      ...state,
      initializeVault,
      unlockVault,
      lockVault,
      addSecret,
      deleteSecret,
      searchSecrets
    }}>
      {children}
    </VaultContext.Provider>
  );
}

export function useVault() {
  const context = useContext(VaultContext);
  if (!context) {
    throw new Error('useVault must be used within a VaultProvider');
  }
  return context;
}
