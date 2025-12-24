import { useState } from 'react';
import { Shield, Lock, Eye, EyeOff, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useVault } from '@/contexts/VaultContext';
import { useToast } from '@/hooks/use-toast';

export function LockScreen() {
  const { isInitialized, initializeVault, unlockVault } = useVault();
  const { toast } = useToast();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!isInitialized) {
        // Creating new vault
        if (password.length < 8) {
          toast({
            title: "Password too short",
            description: "Master password must be at least 8 characters",
            variant: "destructive"
          });
          return;
        }
        if (password !== confirmPassword) {
          toast({
            title: "Passwords don't match",
            description: "Please make sure both passwords are identical",
            variant: "destructive"
          });
          return;
        }
        await initializeVault(password);
        toast({
          title: "Vault created",
          description: "Your secure vault is ready to use"
        });
      } else {
        // Unlocking existing vault
        const success = await unlockVault(password);
        if (!success) {
          toast({
            title: "Invalid password",
            description: "The master password is incorrect",
            variant: "destructive"
          });
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
      setPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-accent mb-4 shadow-glow">
            <Shield className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">SecureVault</h1>
          <p className="text-muted-foreground">
            {isInitialized ? 'Enter your master password to unlock' : 'Create a master password to get started'}
          </p>
        </div>

        {/* Lock Card */}
        <div className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-muted-foreground" />
                Master Password
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter master password"
                  className="pr-10 bg-background/50 border-border/50 focus:border-primary h-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {!isInitialized && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Confirm Password
                </label>
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm master password"
                  className="bg-background/50 border-border/50 focus:border-primary h-12"
                  required
                />
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold"
              variant="vault"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  {isInitialized ? 'Unlocking...' : 'Creating vault...'}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  {isInitialized ? 'Unlock Vault' : 'Create Vault'}
                </span>
              )}
            </Button>
          </form>

          {/* Security note */}
          <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-border/30">
            <p className="text-xs text-muted-foreground text-center">
              🔒 Your vault is encrypted with AES-256-GCM. We never store your master password.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
