import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Search, 
  CreditCard,
  Banknote,
  QrCode,
  Smartphone,
  Check,
  Printer,
  Split,
  Calculator
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type PaymentMethod = 'dinheiro' | 'pix' | 'credito' | 'debito';

const paymentMethods: { key: PaymentMethod; label: string; icon: any }[] = [
  { key: 'dinheiro', label: 'Dinheiro', icon: Banknote },
  { key: 'pix', label: 'PIX', icon: QrCode },
  { key: 'credito', label: 'Crédito', icon: CreditCard },
  { key: 'debito', label: 'Débito', icon: Smartphone },
];

interface ComandaItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

const mockComandaItems: ComandaItem[] = [
  { id: '1', description: 'Buffet Comida (0.450kg)', quantity: 1, unitPrice: 26.96, total: 26.96 },
  { id: '2', description: 'Buffet Carne (0.320kg)', quantity: 1, unitPrice: 28.77, total: 28.77 },
  { id: '3', description: 'Refrigerante Lata', quantity: 2, unitPrice: 6.00, total: 12.00 },
  { id: '4', description: 'Cerveja Long Neck', quantity: 3, unitPrice: 12.00, total: 36.00 },
  { id: '5', description: 'Pudim', quantity: 1, unitPrice: 8.00, total: 8.00 },
];

export default function CaixaPage() {
  const { toast } = useToast();
  const [comandaNumber, setComandaNumber] = useState('');
  const [comandaLoaded, setComandaLoaded] = useState(false);
  const [items, setItems] = useState<ComandaItem[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('dinheiro');
  const [amountReceived, setAmountReceived] = useState('');
  const [splitDialogOpen, setSplitDialogOpen] = useState(false);
  const [numberOfPeople, setNumberOfPeople] = useState('2');

  const total = items.reduce((sum, item) => sum + item.total, 0);
  const change = amountReceived ? Math.max(0, parseFloat(amountReceived) - total) : 0;
  const splitValue = numberOfPeople ? total / parseInt(numberOfPeople) : 0;

  const handleSearchComanda = () => {
    if (comandaNumber.trim()) {
      setItems(mockComandaItems);
      setComandaLoaded(true);
    }
  };

  const handleFinishPayment = () => {
    toast({
      title: 'Pagamento Finalizado!',
      description: `Comanda #${comandaNumber} paga com sucesso.`,
    });
    setComandaNumber('');
    setComandaLoaded(false);
    setItems([]);
    setAmountReceived('');
  };

  return (
    <MainLayout title="Caixa">
      <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
        {/* Search Comanda */}
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <Label className="text-sm">Buscar Comanda</Label>
              <div className="flex gap-2">
                <Input
                  value={comandaNumber}
                  onChange={(e) => setComandaNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="Número ou código de barras"
                  className="h-12 text-lg"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchComanda()}
                />
                <Button onClick={handleSearchComanda} className="h-12 px-6">
                  <Search className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {comandaLoaded && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Items List */}
            <div className="lg:col-span-2">
              <div className="bg-card rounded-xl border border-border overflow-hidden">
                <div className="p-4 border-b border-border bg-muted/30">
                  <h3 className="font-semibold text-lg">Comanda #{comandaNumber}</h3>
                </div>
                <div className="divide-y divide-border max-h-[400px] overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="p-4 flex justify-between items-center">
                      <div>
                        <p className="font-medium">{item.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.quantity}x R$ {item.unitPrice.toFixed(2)}
                        </p>
                      </div>
                      <p className="font-bold text-lg">R$ {item.total.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
                <div className="p-4 border-t border-border bg-primary/5">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-semibold">Total:</span>
                    <span className="text-3xl font-bold text-primary">
                      R$ {total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Split Button */}
              <Button
                variant="outline"
                className="w-full mt-4 h-12"
                onClick={() => setSplitDialogOpen(true)}
              >
                <Split className="w-5 h-5 mr-2" />
                Dividir Conta
              </Button>
            </div>

            {/* Payment Section */}
            <div className="space-y-4">
              <div className="bg-card rounded-xl border border-border p-4">
                <h3 className="font-semibold mb-4">Forma de Pagamento</h3>
                <div className="grid grid-cols-2 gap-3">
                  {paymentMethods.map((method) => {
                    const Icon = method.icon;
                    const isSelected = selectedPayment === method.key;
                    return (
                      <button
                        key={method.key}
                        onClick={() => setSelectedPayment(method.key)}
                        className={cn(
                          'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                          isSelected
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        )}
                      >
                        <Icon className={cn(
                          'w-6 h-6',
                          isSelected ? 'text-primary' : 'text-muted-foreground'
                        )} />
                        <span className={cn(
                          'text-sm font-medium',
                          isSelected ? 'text-primary' : 'text-foreground'
                        )}>
                          {method.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedPayment === 'dinheiro' && (
                <div className="bg-card rounded-xl border border-border p-4 space-y-4">
                  <div>
                    <Label>Valor Recebido</Label>
                    <Input
                      type="number"
                      value={amountReceived}
                      onChange={(e) => setAmountReceived(e.target.value)}
                      placeholder="0,00"
                      className="h-14 text-2xl text-center font-bold mt-2"
                    />
                  </div>
                  {parseFloat(amountReceived) > 0 && (
                    <div className="bg-success/10 rounded-lg p-4 text-center border border-success/20">
                      <p className="text-sm text-muted-foreground">Troco</p>
                      <p className="text-3xl font-bold text-success">
                        R$ {change.toFixed(2)}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3">
                <Button
                  onClick={handleFinishPayment}
                  className="w-full h-14 text-lg font-semibold"
                >
                  <Check className="w-5 h-5 mr-2" />
                  Finalizar Pagamento
                </Button>
                <Button variant="outline" className="w-full h-12">
                  <Printer className="w-5 h-5 mr-2" />
                  Imprimir NFC-e
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Split Dialog */}
        <Dialog open={splitDialogOpen} onOpenChange={setSplitDialogOpen}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                Dividir Conta
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label>Número de Pessoas</Label>
                <Input
                  type="number"
                  value={numberOfPeople}
                  onChange={(e) => setNumberOfPeople(e.target.value)}
                  min="2"
                  className="h-12 text-lg mt-2"
                />
              </div>
              <div className="bg-muted rounded-xl p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-muted-foreground">Total da conta:</span>
                  <span className="font-bold">R$ {total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg">
                  <span className="font-medium">Valor por pessoa:</span>
                  <span className="font-bold text-primary">R$ {splitValue.toFixed(2)}</span>
                </div>
              </div>
              <Button 
                className="w-full h-12" 
                onClick={() => setSplitDialogOpen(false)}
              >
                Confirmar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
