import { useState } from 'react';
import { Plus, RefreshCw, Eye, EyeOff, X, Settings2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { useVault } from '@/contexts/VaultContext';
import { useToast } from '@/hooks/use-toast';
import { generatePassword } from '@/lib/crypto';

export function AddSecretForm() {
  const { addSecret } = useVault();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    notes: ''
  });

  const [genOptions, setGenOptions] = useState({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true
  });

  const handleGeneratePassword = () => {
    const newPassword = generatePassword(genOptions.length, {
      uppercase: genOptions.uppercase,
      lowercase: genOptions.lowercase,
      numbers: genOptions.numbers,
      symbols: genOptions.symbols
    });
    setFormData(prev => ({ ...prev, password: newPassword }));
    setShowPassword(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.username.trim() || !formData.password.trim()) {
      toast({
        title: "Missing fields",
        description: "Name, username, and password are required",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      await addSecret({
        name: formData.name.trim(),
        username: formData.username.trim(),
        password: formData.password,
        notes: formData.notes.trim() || undefined
      });
      
      toast({
        title: "Secret saved",
        description: "Your secret has been encrypted and stored securely"
      });
      
      setFormData({ name: '', username: '', password: '', notes: '' });
      setOpen(false);
    } catch {
      toast({
        title: "Error",
        description: "Failed to save secret",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="vault" size="lg" className="gap-2">
          <Plus className="w-5 h-5" />
          Add Secret
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border-border/50">
        <DialogHeader>
          <DialogTitle className="text-xl">Add New Secret</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Name *</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="e.g., Gmail, GitHub, Netflix"
              className="bg-background/50"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Username *</label>
            <Input
              value={formData.username}
              onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
              placeholder="Email or username"
              className="bg-background/50"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Password *</label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowGenerator(!showGenerator)}
                className="text-xs gap-1 h-7"
              >
                <Settings2 className="w-3 h-3" />
                Generator
              </Button>
            </div>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                placeholder="Enter or generate password"
                className="pr-20 bg-background/50 font-mono"
              />
              <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPassword(!showPassword)}
                  className="h-8 w-8"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleGeneratePassword}
                  className="h-8 w-8"
                  title="Generate password"
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Password Generator Options */}
          {showGenerator && (
            <div className="p-4 bg-muted/30 rounded-lg space-y-4 border border-border/30">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Length</span>
                  <span className="font-mono text-primary">{genOptions.length}</span>
                </div>
                <Slider
                  value={[genOptions.length]}
                  onValueChange={([value]) => setGenOptions(prev => ({ ...prev, length: value }))}
                  min={8}
                  max={64}
                  step={1}
                  className="w-full"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'uppercase', label: 'A-Z' },
                  { key: 'lowercase', label: 'a-z' },
                  { key: 'numbers', label: '0-9' },
                  { key: 'symbols', label: '!@#$' }
                ].map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={genOptions[key as keyof typeof genOptions] as boolean}
                      onCheckedChange={(checked) => 
                        setGenOptions(prev => ({ ...prev, [key]: checked }))
                      }
                    />
                    <span className="text-sm font-mono">{label}</span>
                  </label>
                ))}
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={handleGeneratePassword}
                className="w-full gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Generate Password
              </Button>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">Notes (optional)</label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Additional notes..."
              className="bg-background/50 resize-none"
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="vault"
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Saving...' : 'Save Secret'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
