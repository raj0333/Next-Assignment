import { useState } from 'react';
import { Shield, Lock, Search, KeyRound, FolderLock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useVault } from '@/contexts/VaultContext';
import { SecretCard } from './SecretCard';
import { AddSecretForm } from './AddSecretForm';

export function VaultDashboard() {
  const { secrets, lockVault, searchSecrets } = useVault();
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredSecrets = searchSecrets(searchQuery);

  return (
    <div className="min-h-screen bg-background">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">SecureVault</h1>
              <p className="text-xs text-muted-foreground">{secrets.length} secrets stored</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={lockVault}
            className="gap-2 border-border/50 hover:border-destructive/50 hover:text-destructive"
          >
            <Lock className="w-4 h-4" />
            Lock Vault
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8 relative z-10">
        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search secrets..."
              className="pl-10 h-12 bg-card/50 border-border/50 focus:border-primary"
            />
          </div>
          <AddSecretForm />
        </div>

        {/* Secrets List */}
        {filteredSecrets.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredSecrets.map(secret => (
              <SecretCard key={secret.id} secret={secret} />
            ))}
          </div>
        ) : secrets.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-muted/50 mb-6">
              <FolderLock className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Your vault is empty</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Start by adding your first secret. All data is encrypted with AES-256-GCM before storage.
            </p>
            <AddSecretForm />
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-muted/50 mb-6">
              <KeyRound className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">No secrets found</h2>
            <p className="text-muted-foreground">
              Try a different search term
            </p>
          </div>
        )}

        {/* Security Footer */}
        <div className="mt-16 p-6 bg-card/30 backdrop-blur-sm rounded-2xl border border-border/30 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Shield className="w-5 h-5 text-primary" />
            <span className="font-semibold text-foreground">Security Information</span>
          </div>
          <div className="grid gap-4 md:grid-cols-3 text-sm text-muted-foreground">
            <div className="p-3 bg-muted/20 rounded-lg">
              <strong className="text-foreground block mb-1">AES-256-GCM</strong>
              Military-grade encryption
            </div>
            <div className="p-3 bg-muted/20 rounded-lg">
              <strong className="text-foreground block mb-1">PBKDF2</strong>
              100,000 iterations key derivation
            </div>
            <div className="p-3 bg-muted/20 rounded-lg">
              <strong className="text-foreground block mb-1">Zero Knowledge</strong>
              Master password never stored
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
