import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Plus, 
  QrCode,
  Clock,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Eye
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

type ComandaStatus = 'disponivel' | 'aberta' | 'aguardando_pagamento' | 'paga';

interface Comanda {
  id: string;
  number: string;
  status: ComandaStatus;
  total: number;
  items: number;
  openedAt?: string;
}

const mockComandas: Comanda[] = [
  { id: '1', number: '001', status: 'aberta', total: 87.50, items: 3, openedAt: '14:32' },
  { id: '2', number: '002', status: 'paga', total: 124.00, items: 5, openedAt: '14:28' },
  { id: '3', number: '003', status: 'aguardando_pagamento', total: 56.80, items: 2, openedAt: '14:15' },
  { id: '4', number: '004', status: 'aberta', total: 43.20, items: 2, openedAt: '14:10' },
  { id: '5', number: '005', status: 'disponivel', total: 0, items: 0 },
  { id: '6', number: '006', status: 'disponivel', total: 0, items: 0 },
  { id: '7', number: '007', status: 'aberta', total: 156.00, items: 6, openedAt: '13:45' },
  { id: '8', number: '008', status: 'paga', total: 98.00, items: 4, openedAt: '13:30' },
];

const statusConfig: Record<ComandaStatus, { label: string; color: string; icon: any }> = {
  disponivel: { label: 'Disponível', color: 'bg-muted text-muted-foreground', icon: Clock },
  aberta: { label: 'Aberta', color: 'bg-info text-info-foreground', icon: Clock },
  aguardando_pagamento: { label: 'Aguardando', color: 'bg-warning text-warning-foreground', icon: AlertCircle },
  paga: { label: 'Paga', color: 'bg-success text-success-foreground', icon: CheckCircle },
};

export default function ComandasPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [selectedComanda, setSelectedComanda] = useState<Comanda | null>(null);
  const [filter, setFilter] = useState<ComandaStatus | 'todas'>('todas');
  const [newComandaOpen, setNewComandaOpen] = useState(false);
  const [newComandaNumber, setNewComandaNumber] = useState('');

  const filteredComandas = mockComandas.filter((c) => {
    const matchesSearch = c.number.includes(search);
    const matchesFilter = filter === 'todas' || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleOpenComanda = () => {
    if (newComandaNumber.trim()) {
      toast({
        title: 'Comanda Aberta',
        description: `Comanda #${newComandaNumber} aberta com sucesso.`,
      });
      setNewComandaOpen(false);
      setNewComandaNumber('');
    }
  };

  return (
    <MainLayout title="Comandas">
      <div className="space-y-6 animate-fade-in">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Buscar por número..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-12"
            />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="h-12">
              <QrCode className="w-5 h-5 mr-2" />
              Ler Código
            </Button>
            <Dialog open={newComandaOpen} onOpenChange={setNewComandaOpen}>
              <DialogTrigger asChild>
                <Button className="h-12">
                  <Plus className="w-5 h-5 mr-2" />
                  Nova Comanda
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card">
                <DialogHeader>
                  <DialogTitle>Abrir Nova Comanda</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label>Número da Comanda</Label>
                    <Input
                      value={newComandaNumber}
                      onChange={(e) => setNewComandaNumber(e.target.value)}
                      placeholder="Ex: 009"
                      className="h-12 text-lg"
                    />
                  </div>
                  <Button onClick={handleOpenComanda} className="w-full h-12">
                    Abrir Comanda
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {['todas', 'disponivel', 'aberta', 'aguardando_pagamento', 'paga'].map((status) => (
            <Button
              key={status}
              variant={filter === status ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(status as ComandaStatus | 'todas')}
              className="whitespace-nowrap"
            >
              {status === 'todas' ? 'Todas' : statusConfig[status as ComandaStatus].label}
            </Button>
          ))}
        </div>

        {/* Comandas Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filteredComandas.map((comanda) => {
            const status = statusConfig[comanda.status];
            const StatusIcon = status.icon;
            return (
              <button
                key={comanda.id}
                onClick={() => setSelectedComanda(comanda)}
                className={cn(
                  'p-4 rounded-xl border-2 transition-all hover:shadow-md text-left',
                  comanda.status === 'disponivel' 
                    ? 'border-dashed border-border hover:border-primary/50'
                    : 'border-border bg-card hover:border-primary',
                  selectedComanda?.id === comanda.id && 'border-primary ring-2 ring-primary/20'
                )}
              >
                <div className="text-center mb-3">
                  <span className="text-3xl font-bold text-foreground">#{comanda.number}</span>
                </div>
                <div className={cn('status-badge w-full justify-center text-xs', status.color)}>
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {status.label}
                </div>
                {comanda.status !== 'disponivel' && (
                  <div className="mt-3 pt-3 border-t border-border space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Itens:</span>
                      <span className="font-medium">{comanda.items}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total:</span>
                      <span className="font-bold text-primary">
                        R$ {comanda.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Comanda Details */}
        {selectedComanda && selectedComanda.status !== 'disponivel' && (
          <div className="fixed bottom-20 md:bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-card rounded-xl shadow-lg border border-border p-4 animate-slide-up z-30">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Comanda #{selectedComanda.number}</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedComanda(null)}
              >
                ✕
              </Button>
            </div>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <span className={cn('status-badge', statusConfig[selectedComanda.status].color)}>
                  {statusConfig[selectedComanda.status].label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Aberta às:</span>
                <span>{selectedComanda.openedAt}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Itens:</span>
                <span>{selectedComanda.items}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-primary">R$ {selectedComanda.total.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1">
                <Eye className="w-4 h-4 mr-2" />
                Detalhes
              </Button>
              {selectedComanda.status === 'aberta' && (
                <Button className="flex-1">
                  <DollarSign className="w-4 h-4 mr-2" />
                  Fechar
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
