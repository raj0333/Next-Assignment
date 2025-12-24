import { useState, useEffect } from 'react';
import { User, Key, FileText, Copy, Trash2, Eye, EyeOff, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Secret } from '@/types/vault';
import { useVault } from '@/contexts/VaultContext';
import { useToast } from '@/hooks/use-toast';

interface SecretCardProps {
  secret: Secret;
}

export function SecretCard({ secret }: SecretCardProps) {
  const { deleteSecret } = useVault();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Auto-clear copied state after 2 seconds
  useEffect(() => {
    if (copiedField) {
      const timer = setTimeout(() => setCopiedField(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [copiedField]);

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      
      // Auto-clear clipboard after 30 seconds for security
      setTimeout(async () => {
        try {
          const currentClipboard = await navigator.clipboard.readText();
          if (currentClipboard === text) {
            await navigator.clipboard.writeText('');
          }
        } catch {
          // Clipboard access might be denied
        }
      }, 30000);

      toast({
        title: "Copied!",
        description: `${field} copied to clipboard. Auto-clears in 30s.`
      });
    } catch {
      toast({
        title: "Failed to copy",
        description: "Please copy manually",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteSecret(secret.id);
      toast({
        title: "Secret deleted",
        description: "The secret has been permanently removed"
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to delete secret",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="group bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
            <Key className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{secret.name}</h3>
            <p className="text-xs text-muted-foreground">
              Added {new Date(secret.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleDelete}
          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-3">
        {/* Username */}
        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="text-sm text-foreground truncate">{secret.username}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => copyToClipboard(secret.username, 'Username')}
            className="flex-shrink-0 h-8 w-8"
          >
            {copiedField === 'Username' ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4 text-muted-foreground" />
            )}
          </Button>
        </div>

        {/* Password */}
        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Key className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="text-sm text-foreground font-mono truncate">
              {showPassword ? secret.password : '••••••••••••'}
            </span>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowPassword(!showPassword)}
              className="h-8 w-8"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4 text-muted-foreground" />
              ) : (
                <Eye className="w-4 h-4 text-muted-foreground" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => copyToClipboard(secret.password, 'Password')}
              className="h-8 w-8"
            >
              {copiedField === 'Password' ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4 text-muted-foreground" />
              )}
            </Button>
          </div>
        </div>

        {/* Notes */}
        {secret.notes && (
          <div className="p-3 bg-muted/30 rounded-lg">
            <div className="flex items-start gap-3">
              <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">{secret.notes}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
