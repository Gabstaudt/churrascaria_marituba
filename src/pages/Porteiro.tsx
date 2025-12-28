import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  QrCode, 
  CheckCircle,
  XCircle,
  AlertTriangle,
  ScanLine
} from 'lucide-react';
import { cn } from '@/lib/utils';

type ComandaStatus = 'idle' | 'paid' | 'unpaid' | 'not_found';

interface ScanResult {
  comandaNumber: string;
  status: ComandaStatus;
  total?: number;
  paidAt?: string;
}

const recentScans: ScanResult[] = [
  { comandaNumber: '002', status: 'paid', total: 124.00, paidAt: '14:45' },
  { comandaNumber: '005', status: 'paid', total: 98.00, paidAt: '14:42' },
  { comandaNumber: '008', status: 'paid', total: 156.00, paidAt: '14:38' },
];

export default function PorteiroPage() {
  const [barcode, setBarcode] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);

  const handleScan = (code: string) => {
    // Simulate different results based on code
    const lastDigit = parseInt(code.slice(-1));
    
    if (isNaN(lastDigit)) {
      setResult({ comandaNumber: code, status: 'not_found' });
    } else if (lastDigit % 2 === 0) {
      setResult({
        comandaNumber: code,
        status: 'paid',
        total: Math.random() * 200 + 50,
        paidAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      });
    } else {
      setResult({
        comandaNumber: code,
        status: 'unpaid',
        total: Math.random() * 200 + 50,
      });
    }
    
    setBarcode('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && barcode.trim()) {
      handleScan(barcode.trim());
    }
  };

  const getStatusDisplay = () => {
    if (!result) return null;

    switch (result.status) {
      case 'paid':
        return (
          <div className="bg-success/10 border-2 border-success rounded-2xl p-8 text-center animate-scale-in">
            <CheckCircle className="w-24 h-24 text-success mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-success mb-2">LIBERADO</h2>
            <p className="text-lg text-foreground">Comanda #{result.comandaNumber}</p>
            <p className="text-muted-foreground">
              Paga às {result.paidAt} • R$ {result.total?.toFixed(2)}
            </p>
          </div>
        );
      case 'unpaid':
        return (
          <div className="bg-destructive/10 border-2 border-destructive rounded-2xl p-8 text-center animate-scale-in">
            <XCircle className="w-24 h-24 text-destructive mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-destructive mb-2">NÃO LIBERADO</h2>
            <p className="text-lg text-foreground">Comanda #{result.comandaNumber}</p>
            <p className="text-destructive font-semibold">
              Pendente: R$ {result.total?.toFixed(2)}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Encaminhe o cliente ao caixa
            </p>
          </div>
        );
      case 'not_found':
        return (
          <div className="bg-warning/10 border-2 border-warning rounded-2xl p-8 text-center animate-scale-in">
            <AlertTriangle className="w-24 h-24 text-warning mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-warning mb-2">NÃO ENCONTRADA</h2>
            <p className="text-lg text-foreground">Código: {result.comandaNumber}</p>
            <p className="text-sm text-muted-foreground mt-2">
              Verifique o código ou consulte o caixa
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <MainLayout title="Porteiro - Saída">
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        {/* Scan Input */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <ScanLine className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Leitura de Saída</h2>
              <p className="text-sm text-muted-foreground">
                Escaneie o código de barras da comanda
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label className="text-base">Código de Barras</Label>
            <div className="relative">
              <QrCode className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
              <Input
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Aguardando leitura..."
                className="h-16 pl-14 text-2xl font-mono text-center"
                autoFocus
              />
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Pressione Enter ou escaneie para verificar
            </p>
          </div>
        </div>

        {/* Result Display */}
        {result && getStatusDisplay()}

        {/* Recent Scans */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Últimas Liberações</h3>
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="divide-y divide-border">
              {recentScans.map((scan, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-success" />
                    <span className="font-bold">#{scan.comandaNumber}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">R$ {scan.total?.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{scan.paidAt}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
