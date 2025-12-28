import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Scale, 
  Beef,
  Utensils,
  Check,
  RotateCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

type BuffetCategory = 'comida' | 'carne' | 'pf';

const categories: { key: BuffetCategory; label: string; icon: any; price: number }[] = [
  { key: 'comida', label: 'Buffet Comida', icon: Utensils, price: 59.90 },
  { key: 'carne', label: 'Buffet Carne', icon: Beef, price: 89.90 },
  { key: 'pf', label: 'Prato Feito', icon: Scale, price: 25.00 },
];

const recentLaunches = [
  { comanda: '001', category: 'comida', weight: '0.450', total: 26.96, time: '14:35' },
  { comanda: '004', category: 'carne', weight: '0.320', total: 28.77, time: '14:32' },
  { comanda: '007', category: 'comida', weight: '0.580', total: 34.74, time: '14:28' },
  { comanda: '003', category: 'pf', weight: '1', total: 25.00, time: '14:25' },
];

export default function BuffetPage() {
  const { toast } = useToast();
  const [comandaNumber, setComandaNumber] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<BuffetCategory>('comida');
  const [weight, setWeight] = useState('');
  const [lastLaunch, setLastLaunch] = useState<typeof recentLaunches[0] | null>(null);

  const selectedCategoryData = categories.find(c => c.key === selectedCategory)!;
  
  const calculatedTotal = weight 
    ? selectedCategory === 'pf' 
      ? selectedCategoryData.price 
      : parseFloat(weight) * selectedCategoryData.price
    : 0;

  const handleLaunch = () => {
    if (!comandaNumber.trim() || !weight.trim()) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Preencha o número da comanda e o peso.',
        variant: 'destructive',
      });
      return;
    }

    const launch = {
      comanda: comandaNumber,
      category: selectedCategory,
      weight: weight,
      total: calculatedTotal,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    setLastLaunch(launch);
    toast({
      title: 'Lançamento Realizado!',
      description: `Comanda #${comandaNumber}: R$ ${calculatedTotal.toFixed(2)}`,
    });

    // Reset for next launch
    setComandaNumber('');
    setWeight('');
  };

  const handleReset = () => {
    setComandaNumber('');
    setWeight('');
    setSelectedCategory('comida');
  };

  return (
    <MainLayout title="Buffet por KG">
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        {/* Main Input Card */}
        <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
          <div className="grid gap-6">
            {/* Comanda Input */}
            <div className="space-y-2">
              <Label className="text-base font-medium">Número da Comanda</Label>
              <Input
                value={comandaNumber}
                onChange={(e) => setComandaNumber(e.target.value.replace(/\D/g, ''))}
                placeholder="Digite ou escaneie a comanda"
                className="h-16 text-2xl text-center font-bold"
                maxLength={4}
              />
            </div>

            {/* Category Selection */}
            <div className="space-y-3">
              <Label className="text-base font-medium">Categoria</Label>
              <div className="grid grid-cols-3 gap-3">
                {categories.map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = selectedCategory === cat.key;
                  return (
                    <button
                      key={cat.key}
                      onClick={() => setSelectedCategory(cat.key)}
                      className={cn(
                        'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                        isSelected
                          ? 'border-primary bg-primary/5 shadow-sm'
                          : 'border-border hover:border-primary/50'
                      )}
                    >
                      <Icon className={cn(
                        'w-8 h-8',
                        isSelected ? 'text-primary' : 'text-muted-foreground'
                      )} />
                      <span className={cn(
                        'text-sm font-medium',
                        isSelected ? 'text-primary' : 'text-foreground'
                      )}>
                        {cat.label}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        R$ {cat.price.toFixed(2)}/kg
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Weight Input */}
            <div className="space-y-2">
              <Label className="text-base font-medium">
                {selectedCategory === 'pf' ? 'Quantidade' : 'Peso (kg)'}
              </Label>
              <div className="relative">
                <Input
                  value={weight}
                  onChange={(e) => setWeight(e.target.value.replace(/[^\d.]/g, ''))}
                  placeholder={selectedCategory === 'pf' ? '1' : '0.000'}
                  className="h-20 text-4xl text-center font-bold pr-16"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xl text-muted-foreground">
                  {selectedCategory === 'pf' ? 'un' : 'kg'}
                </span>
              </div>
            </div>

            {/* Calculated Total */}
            <div className="bg-primary/5 rounded-xl p-6 text-center border border-primary/20">
              <p className="text-sm text-muted-foreground mb-1">Valor a Lançar</p>
              <p className="text-5xl font-bold text-primary">
                R$ {calculatedTotal.toFixed(2)}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleReset}
                className="h-14 flex-1"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Limpar
              </Button>
              <Button
                onClick={handleLaunch}
                className="h-14 flex-[2] text-lg font-semibold"
                disabled={!comandaNumber || !weight}
              >
                <Check className="w-5 h-5 mr-2" />
                Lançar
              </Button>
            </div>
          </div>
        </div>

        {/* Last Launch Feedback */}
        {lastLaunch && (
          <div className="bg-success/10 border border-success/20 rounded-xl p-4 animate-scale-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
                <Check className="w-5 h-5 text-success" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-success">Último Lançamento</p>
                <p className="text-sm text-muted-foreground">
                  Comanda #{lastLaunch.comanda} • {lastLaunch.weight}kg • R$ {lastLaunch.total.toFixed(2)}
                </p>
              </div>
              <span className="text-sm text-muted-foreground">{lastLaunch.time}</span>
            </div>
          </div>
        )}

        {/* Recent Launches */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Lançamentos Recentes</h3>
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="divide-y divide-border">
              {recentLaunches.map((launch, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-primary">#{launch.comanda}</span>
                    <span className="text-sm text-muted-foreground capitalize">
                      {launch.category}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">R$ {launch.total.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">{launch.weight}kg • {launch.time}</p>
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
