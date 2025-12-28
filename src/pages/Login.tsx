import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChefHat, Eye, EyeOff, User, Lock, Hash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type LoginMode = 'credentials' | 'shortcode';

export default function LoginPage() {
  const { login, loginWithCode } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [mode, setMode] = useState<LoginMode>('credentials');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const success = await login(username, password);
    
    if (success) {
      toast({
        title: 'Bem-vindo!',
        description: 'Login realizado com sucesso.',
      });
      navigate('/');
    } else {
      setError('Usuário ou senha inválidos');
    }
    setLoading(false);
  };

  const handleShortCodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const success = await loginWithCode(shortCode);
    
    if (success) {
      toast({
        title: 'Bem-vindo!',
        description: 'Login realizado com sucesso.',
      });
      navigate('/');
    } else {
      setError('Código inválido ou usuário inativo');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-scale-in">
        {/* Logo Card */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-primary mx-auto flex items-center justify-center shadow-lg mb-4">
            <ChefHat className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">Churrascaria</h1>
          <p className="text-muted-foreground mt-1">Sistema de Gestão</p>
        </div>

        {/* Login Card */}
        <div className="bg-card rounded-2xl shadow-lg border border-border p-6 md:p-8">
          {/* Mode Tabs */}
          <div className="flex gap-2 mb-6 p-1 bg-muted rounded-lg">
            <button
              type="button"
              onClick={() => { setMode('credentials'); setError(''); }}
              className={cn(
                'flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition-all',
                mode === 'credentials'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Usuário e Senha
            </button>
            <button
              type="button"
              onClick={() => { setMode('shortcode'); setError(''); }}
              className={cn(
                'flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition-all',
                mode === 'shortcode'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Código Rápido
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm animate-slide-up">
              {error}
            </div>
          )}

          {mode === 'credentials' ? (
            <form onSubmit={handleCredentialsLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-sm font-medium">
                  Usuário
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Digite seu usuário"
                    className="pl-10 h-12"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Senha
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="pl-10 pr-10 h-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold"
                disabled={loading}
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleShortCodeLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="shortcode" className="text-sm font-medium">
                  Código de Acesso (3 dígitos)
                </Label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="shortcode"
                    type="text"
                    value={shortCode}
                    onChange={(e) => setShortCode(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="000"
                    className="pl-10 h-14 text-2xl text-center tracking-[0.5em] font-mono"
                    maxLength={3}
                    required
                  />
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Use seu código de 3 dígitos para acesso rápido
                </p>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold"
                disabled={loading || shortCode.length < 3}
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>
          )}

          {/* Demo Credentials */}
          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-xs text-muted-foreground text-center mb-3">
              Usuários de demonstração:
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-muted rounded-lg">
                <p className="font-medium">Admin</p>
                <p className="text-muted-foreground">admin / admin123</p>
                <p className="text-muted-foreground">Código: 001</p>
              </div>
              <div className="p-2 bg-muted rounded-lg">
                <p className="font-medium">Caixa</p>
                <p className="text-muted-foreground">caixa / caixa123</p>
                <p className="text-muted-foreground">Código: 002</p>
              </div>
              <div className="p-2 bg-muted rounded-lg">
                <p className="font-medium">Garçom</p>
                <p className="text-muted-foreground">garcom / garcom123</p>
                <p className="text-muted-foreground">Código: 003</p>
              </div>
              <div className="p-2 bg-muted rounded-lg">
                <p className="font-medium">Funcionário</p>
                <p className="text-muted-foreground">funcionario / func123</p>
                <p className="text-muted-foreground">Código: 004</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
