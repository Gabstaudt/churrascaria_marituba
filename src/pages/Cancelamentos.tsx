import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  XCircle, 
  Clock,
  CheckCircle,
  AlertCircle,
  Lock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface CancellationRequest {
  id: string;
  comandaNumber: string;
  item: string;
  value: number;
  reason: string;
  requestedBy: string;
  requestedAt: string;
  status: 'pendente' | 'aprovado' | 'rejeitado';
}

const mockRequests: CancellationRequest[] = [
  {
    id: '1',
    comandaNumber: '001',
    item: 'Cerveja Long Neck (2x)',
    value: 24.00,
    reason: 'Cliente desistiu do pedido',
    requestedBy: 'João Garçom',
    requestedAt: '14:35',
    status: 'pendente',
  },
  {
    id: '2',
    comandaNumber: '007',
    item: 'Buffet Carne (0.320kg)',
    value: 28.77,
    reason: 'Erro de lançamento - peso incorreto',
    requestedBy: 'Pedro Balança',
    requestedAt: '14:20',
    status: 'pendente',
  },
  {
    id: '3',
    comandaNumber: '003',
    item: 'Refrigerante Lata (1x)',
    value: 6.00,
    reason: 'Produto com defeito',
    requestedBy: 'Maria Caixa',
    requestedAt: '13:50',
    status: 'aprovado',
  },
];

const statusConfig = {
  pendente: { label: 'Pendente', color: 'bg-warning text-warning-foreground', icon: Clock },
  aprovado: { label: 'Aprovado', color: 'bg-success text-success-foreground', icon: CheckCircle },
  rejeitado: { label: 'Rejeitado', color: 'bg-destructive text-destructive-foreground', icon: XCircle },
};

export default function CancelamentosPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [requests, setRequests] = useState(mockRequests);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<CancellationRequest | null>(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [newRequestOpen, setNewRequestOpen] = useState(false);
  const [newRequest, setNewRequest] = useState({
    comandaNumber: '',
    item: '',
    value: '',
    reason: '',
  });

  const isAdmin = user?.role === 'admin';

  const handleApprove = (approved: boolean) => {
    if (!selectedRequest) return;
    
    if (adminPassword !== 'admin123') {
      toast({
        title: 'Senha incorreta',
        description: 'A senha do administrador está incorreta.',
        variant: 'destructive',
      });
      return;
    }

    setRequests((prev) =>
      prev.map((r) =>
        r.id === selectedRequest.id
          ? { ...r, status: approved ? 'aprovado' : 'rejeitado' }
          : r
      )
    );

    toast({
      title: approved ? 'Cancelamento Aprovado' : 'Cancelamento Rejeitado',
      description: `Comanda #${selectedRequest.comandaNumber}`,
    });

    setApproveDialogOpen(false);
    setAdminPassword('');
    setSelectedRequest(null);
  };

  const handleNewRequest = () => {
    if (!newRequest.comandaNumber || !newRequest.item || !newRequest.reason) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Preencha todos os campos.',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Solicitação Enviada',
      description: 'Aguardando aprovação do administrador.',
    });

    setNewRequestOpen(false);
    setNewRequest({ comandaNumber: '', item: '', value: '', reason: '' });
  };

  const pendingCount = requests.filter((r) => r.status === 'pendente').length;

  return (
    <MainLayout title="Cancelamentos">
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div>
            {pendingCount > 0 && (
              <div className="flex items-center gap-2 text-warning">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">{pendingCount} solicitação(ões) pendente(s)</span>
              </div>
            )}
          </div>
          <Button onClick={() => setNewRequestOpen(true)}>
            <XCircle className="w-4 h-4 mr-2" />
            Nova Solicitação
          </Button>
        </div>

        {/* Requests List */}
        <div className="space-y-4">
          {requests.map((request) => {
            const status = statusConfig[request.status];
            const StatusIcon = status.icon;
            
            return (
              <div
                key={request.id}
                className={cn(
                  'bg-card rounded-xl border p-4 transition-all',
                  request.status === 'pendente' ? 'border-warning/50' : 'border-border'
                )}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-lg text-primary">
                        #{request.comandaNumber}
                      </span>
                      <span className={cn('status-badge', status.color)}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {status.label}
                      </span>
                    </div>
                    <p className="font-medium">{request.item}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Motivo: {request.reason}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <span>Solicitado por: {request.requestedBy}</span>
                      <span>às {request.requestedAt}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Valor</p>
                      <p className="text-xl font-bold text-destructive">
                        R$ {request.value.toFixed(2)}
                      </p>
                    </div>
                    {request.status === 'pendente' && isAdmin && (
                      <Button
                        onClick={() => {
                          setSelectedRequest(request);
                          setApproveDialogOpen(true);
                        }}
                      >
                        <Lock className="w-4 h-4 mr-2" />
                        Avaliar
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Approve Dialog */}
        <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5" />
                Autorização de Cancelamento
              </DialogTitle>
            </DialogHeader>
            {selectedRequest && (
              <div className="space-y-4 pt-4">
                <div className="bg-muted rounded-lg p-4">
                  <p className="font-bold">Comanda #{selectedRequest.comandaNumber}</p>
                  <p>{selectedRequest.item}</p>
                  <p className="text-destructive font-bold mt-2">
                    Valor: R$ {selectedRequest.value.toFixed(2)}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Motivo: {selectedRequest.reason}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Senha do Administrador</Label>
                  <Input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Digite a senha"
                    className="h-12"
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleApprove(false)}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Rejeitar
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => handleApprove(true)}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Aprovar
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* New Request Dialog */}
        <Dialog open={newRequestOpen} onOpenChange={setNewRequestOpen}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle>Nova Solicitação de Cancelamento</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Número da Comanda</Label>
                <Input
                  value={newRequest.comandaNumber}
                  onChange={(e) => setNewRequest({ ...newRequest, comandaNumber: e.target.value })}
                  placeholder="Ex: 001"
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label>Item a Cancelar</Label>
                <Input
                  value={newRequest.item}
                  onChange={(e) => setNewRequest({ ...newRequest, item: e.target.value })}
                  placeholder="Ex: Cerveja Long Neck (2x)"
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label>Valor (R$)</Label>
                <Input
                  type="number"
                  value={newRequest.value}
                  onChange={(e) => setNewRequest({ ...newRequest, value: e.target.value })}
                  placeholder="0,00"
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label>Motivo do Cancelamento</Label>
                <Textarea
                  value={newRequest.reason}
                  onChange={(e) => setNewRequest({ ...newRequest, reason: e.target.value })}
                  placeholder="Descreva o motivo..."
                  rows={3}
                />
              </div>
              <Button onClick={handleNewRequest} className="w-full h-12">
                Enviar Solicitação
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
