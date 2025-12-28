import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Search, 
  Plus,
  Minus,
  ArrowRightLeft,
  AlertTriangle,
  Package,
  Wine,
  Beef,
  ShoppingBasket
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface StockItem {
  id: string;
  name: string;
  category: string;
  sector: string;
  quantity: number;
  unit: string;
  minStock: number;
}

const mockStock: StockItem[] = [
  { id: '1', name: 'Refrigerante Coca-Cola Lata', category: 'bebidas', sector: 'Bar', quantity: 120, unit: 'un', minStock: 50 },
  { id: '2', name: 'Cerveja Brahma Long Neck', category: 'bebidas', sector: 'Bar', quantity: 30, unit: 'un', minStock: 50 },
  { id: '3', name: 'Água Mineral 500ml', category: 'bebidas', sector: 'Bar', quantity: 200, unit: 'un', minStock: 100 },
  { id: '4', name: 'Picanha', category: 'carnes', sector: 'Cozinha', quantity: 15, unit: 'kg', minStock: 10 },
  { id: '5', name: 'Fraldinha', category: 'carnes', sector: 'Cozinha', quantity: 8, unit: 'kg', minStock: 10 },
  { id: '6', name: 'Costela', category: 'carnes', sector: 'Cozinha', quantity: 20, unit: 'kg', minStock: 15 },
  { id: '7', name: 'Arroz', category: 'ingredientes', sector: 'Cozinha', quantity: 50, unit: 'kg', minStock: 20 },
  { id: '8', name: 'Feijão', category: 'ingredientes', sector: 'Cozinha', quantity: 30, unit: 'kg', minStock: 15 },
];

const categoryIcons: Record<string, any> = {
  bebidas: Wine,
  carnes: Beef,
  ingredientes: ShoppingBasket,
  descartaveis: Package,
};

const sectors = ['Todos', 'Bar', 'Cozinha', 'Salão'];

export default function EstoquePage() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [selectedSector, setSelectedSector] = useState('Todos');
  const [movementDialogOpen, setMovementDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  const [movementType, setMovementType] = useState<'entrada' | 'saida' | 'transferencia' | 'perda'>('entrada');
  const [movementQty, setMovementQty] = useState('');

  const filteredStock = mockStock.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesSector = selectedSector === 'Todos' || item.sector === selectedSector;
    return matchesSearch && matchesSector;
  });

  const lowStockItems = mockStock.filter((item) => item.quantity <= item.minStock);

  const handleMovement = () => {
    if (!selectedItem || !movementQty) return;
    
    toast({
      title: 'Movimentação Registrada',
      description: `${movementType.charAt(0).toUpperCase() + movementType.slice(1)}: ${movementQty} ${selectedItem.unit} de ${selectedItem.name}`,
    });
    
    setMovementDialogOpen(false);
    setMovementQty('');
    setSelectedItem(null);
  };

  const openMovementDialog = (item: StockItem, type: 'entrada' | 'saida' | 'transferencia' | 'perda') => {
    setSelectedItem(item);
    setMovementType(type);
    setMovementDialogOpen(true);
  };

  return (
    <MainLayout title="Estoque">
      <div className="space-y-6 animate-fade-in">
        {/* Low Stock Alert */}
        {lowStockItems.length > 0 && (
          <div className="bg-warning/10 border border-warning/20 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-warning">Estoque Baixo</h3>
                <p className="text-sm text-muted-foreground">
                  {lowStockItems.length} item(s) abaixo do estoque mínimo:{' '}
                  {lowStockItems.map((i) => i.name).join(', ')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar item..."
              className="pl-10 h-12"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            {sectors.map((sector) => (
              <Button
                key={sector}
                variant={selectedSector === sector ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedSector(sector)}
                className="whitespace-nowrap"
              >
                {sector}
              </Button>
            ))}
          </div>
        </div>

        {/* Stock Table */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="table-header border-b border-border">
                  <th className="text-left p-4">Item</th>
                  <th className="text-left p-4">Setor</th>
                  <th className="text-center p-4">Quantidade</th>
                  <th className="text-center p-4">Mínimo</th>
                  <th className="text-right p-4">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredStock.map((item) => {
                  const Icon = categoryIcons[item.category] || Package;
                  const isLow = item.quantity <= item.minStock;
                  
                  return (
                    <tr 
                      key={item.id} 
                      className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            'w-10 h-10 rounded-lg flex items-center justify-center',
                            isLow ? 'bg-warning/10' : 'bg-muted'
                          )}>
                            <Icon className={cn(
                              'w-5 h-5',
                              isLow ? 'text-warning' : 'text-muted-foreground'
                            )} />
                          </div>
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-xs text-muted-foreground capitalize">{item.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground">{item.sector}</td>
                      <td className="p-4 text-center">
                        <span className={cn(
                          'font-bold text-lg',
                          isLow ? 'text-warning' : 'text-foreground'
                        )}>
                          {item.quantity}
                        </span>
                        <span className="text-muted-foreground text-sm ml-1">{item.unit}</span>
                      </td>
                      <td className="p-4 text-center text-muted-foreground">
                        {item.minStock} {item.unit}
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-success hover:text-success hover:bg-success/10"
                            onClick={() => openMovementDialog(item, 'entrada')}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => openMovementDialog(item, 'saida')}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openMovementDialog(item, 'transferencia')}
                          >
                            <ArrowRightLeft className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Movement Dialog */}
        <Dialog open={movementDialogOpen} onOpenChange={setMovementDialogOpen}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle>
                {movementType === 'entrada' && 'Entrada de Estoque'}
                {movementType === 'saida' && 'Saída de Estoque'}
                {movementType === 'transferencia' && 'Transferência'}
                {movementType === 'perda' && 'Registrar Perda'}
              </DialogTitle>
            </DialogHeader>
            {selectedItem && (
              <div className="space-y-4 pt-4">
                <div className="bg-muted rounded-lg p-3">
                  <p className="font-medium">{selectedItem.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Estoque atual: {selectedItem.quantity} {selectedItem.unit}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label>Quantidade</Label>
                  <Input
                    type="number"
                    value={movementQty}
                    onChange={(e) => setMovementQty(e.target.value)}
                    placeholder="0"
                    className="h-12 text-lg"
                  />
                </div>

                {movementType === 'transferencia' && (
                  <div className="space-y-2">
                    <Label>Setor Destino</Label>
                    <Select>
                      <SelectTrigger className="h-12">
                        <SelectValue placeholder="Selecione o setor" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        {sectors.filter(s => s !== 'Todos' && s !== selectedItem.sector).map((sector) => (
                          <SelectItem key={sector} value={sector}>{sector}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <Button onClick={handleMovement} className="w-full h-12">
                  Confirmar Movimentação
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
