import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Users, 
  Shield,
  DollarSign,
  FileText,
  Plus,
  Edit,
  Power,
  Search,
  Check,
  X,
  Save
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { roleLabels, roleColors } from '@/config/menu';
import { UserRole } from '@/types';

interface User {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  active: boolean;
  shortCode: string;
}

const mockUsers: User[] = [
  { id: '1', name: 'Administrador', username: 'admin', role: 'admin', active: true, shortCode: '001' },
  { id: '2', name: 'Maria Caixa', username: 'caixa', role: 'caixa', active: true, shortCode: '002' },
  { id: '3', name: 'João Garçom', username: 'garcom', role: 'garcom', active: true, shortCode: '003' },
  { id: '4', name: 'Pedro Balança', username: 'funcionario', role: 'funcionario', active: true, shortCode: '004' },
  { id: '5', name: 'Ana Silva', username: 'ana', role: 'garcom', active: false, shortCode: '005' },
];

interface PriceConfig {
  kg_comida: number;
  kg_carne: number;
  pf: number;
  lastUpdated: string;
}

const mockPrices: PriceConfig = {
  kg_comida: 59.90,
  kg_carne: 89.90,
  pf: 25.00,
  lastUpdated: '15/12/2024 às 10:30',
};

interface AuditLog {
  id: string;
  action: string;
  user: string;
  details: string;
  timestamp: string;
}

const mockAuditLogs: AuditLog[] = [
  { id: '1', action: 'Lançamento', user: 'Pedro Balança', details: 'Comanda #001 - Buffet Comida 0.450kg', timestamp: '14:35' },
  { id: '2', action: 'Pagamento', user: 'Maria Caixa', details: 'Comanda #002 - R$ 124,00 (PIX)', timestamp: '14:28' },
  { id: '3', action: 'Cancelamento', user: 'Admin', details: 'Comanda #003 - Cerveja Long Neck aprovado', timestamp: '14:15' },
  { id: '4', action: 'Alteração Preço', user: 'Admin', details: 'kg_carne: R$ 85,90 → R$ 89,90', timestamp: '10:30' },
  { id: '5', action: 'Estoque', user: 'Pedro Balança', details: 'Entrada: 50 un Refrigerante Coca-Cola', timestamp: '09:45' },
];

const modules = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'comandas', label: 'Comandas' },
  { key: 'buffet', label: 'Buffet KG' },
  { key: 'garcom', label: 'Garçom' },
  { key: 'caixa', label: 'Caixa' },
  { key: 'porteiro', label: 'Porteiro' },
  { key: 'estoque', label: 'Estoque' },
  { key: 'relatorios', label: 'Relatórios' },
  { key: 'cancelamentos', label: 'Cancelamentos' },
];

export default function AdminPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState(mockUsers);
  const [prices, setPrices] = useState(mockPrices);
  const [search, setSearch] = useState('');
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState({
    name: '',
    username: '',
    password: '',
    role: 'funcionario' as UserRole,
    shortCode: '',
  });

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveUser = () => {
    if (!newUser.name || !newUser.username) {
      toast({
        title: 'Campos obrigatórios',
        description: 'Preencha nome e usuário.',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: editingUser ? 'Usuário Atualizado' : 'Usuário Criado',
      description: `${newUser.name} foi ${editingUser ? 'atualizado' : 'criado'} com sucesso.`,
    });

    setUserDialogOpen(false);
    setEditingUser(null);
    setNewUser({ name: '', username: '', password: '', role: 'funcionario', shortCode: '' });
  };

  const toggleUserStatus = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u))
    );
    toast({
      title: 'Status Alterado',
      description: 'O status do usuário foi atualizado.',
    });
  };

  const handleSavePrices = () => {
    toast({
      title: 'Preços Atualizados',
      description: 'Os valores foram salvos com sucesso.',
    });
    setPrices({ ...prices, lastUpdated: new Date().toLocaleString('pt-BR') });
  };

  return (
    <MainLayout title="Administração">
      <div className="space-y-6 animate-fade-in">
        <Tabs defaultValue="users" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Usuários</span>
            </TabsTrigger>
            <TabsTrigger value="permissions" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">Permissões</span>
            </TabsTrigger>
            <TabsTrigger value="prices" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              <span className="hidden sm:inline">Preços</span>
            </TabsTrigger>
            <TabsTrigger value="audit" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Auditoria</span>
            </TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar usuário..."
                  className="pl-10 h-12"
                />
              </div>
              <Button onClick={() => setUserDialogOpen(true)} className="h-12">
                <Plus className="w-4 h-4 mr-2" />
                Novo Usuário
              </Button>
            </div>

            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="table-header border-b border-border">
                      <th className="text-left p-4">Usuário</th>
                      <th className="text-left p-4">Perfil</th>
                      <th className="text-center p-4">Código</th>
                      <th className="text-center p-4">Status</th>
                      <th className="text-right p-4">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr 
                        key={user.id} 
                        className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors"
                      >
                        <td className="p-4">
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-sm text-muted-foreground">@{user.username}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={cn('status-badge', roleColors[user.role])}>
                            {roleLabels[user.role]}
                          </span>
                        </td>
                        <td className="p-4 text-center font-mono">{user.shortCode}</td>
                        <td className="p-4 text-center">
                          <span className={cn(
                            'status-badge',
                            user.active ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
                          )}>
                            {user.active ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => {
                                setEditingUser(user);
                                setNewUser({
                                  name: user.name,
                                  username: user.username,
                                  password: '',
                                  role: user.role,
                                  shortCode: user.shortCode,
                                });
                                setUserDialogOpen(true);
                              }}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className={cn(
                                'h-8 w-8',
                                user.active ? 'text-destructive hover:text-destructive' : 'text-success hover:text-success'
                              )}
                              onClick={() => toggleUserStatus(user.id)}
                            >
                              <Power className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* Permissions Tab */}
          <TabsContent value="permissions" className="space-y-4">
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="font-semibold">Permissões por Perfil</h3>
                <p className="text-sm text-muted-foreground">Configure o acesso a cada módulo por perfil</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="table-header border-b border-border">
                      <th className="text-left p-4">Módulo</th>
                      <th className="text-center p-4">Admin</th>
                      <th className="text-center p-4">Caixa</th>
                      <th className="text-center p-4">Garçom</th>
                      <th className="text-center p-4">Funcionário</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modules.map((module) => (
                      <tr key={module.key} className="border-b border-border last:border-0">
                        <td className="p-4 font-medium">{module.label}</td>
                        <td className="p-4 text-center">
                          <Check className="w-5 h-5 text-success mx-auto" />
                        </td>
                        <td className="p-4 text-center">
                          <Switch 
                            defaultChecked={['dashboard', 'comandas', 'caixa', 'relatorios'].includes(module.key)}
                          />
                        </td>
                        <td className="p-4 text-center">
                          <Switch 
                            defaultChecked={['dashboard', 'comandas', 'garcom'].includes(module.key)}
                          />
                        </td>
                        <td className="p-4 text-center">
                          <Switch 
                            defaultChecked={['dashboard', 'buffet', 'porteiro', 'estoque'].includes(module.key)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-border">
                <Button>
                  <Save className="w-4 h-4 mr-2" />
                  Salvar Permissões
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Prices Tab */}
          <TabsContent value="prices" className="space-y-4">
            <div className="max-w-xl">
              <div className="bg-card rounded-xl border border-border p-6 space-y-6">
                <div>
                  <h3 className="font-semibold text-lg mb-1">Gestão de Preços</h3>
                  <p className="text-sm text-muted-foreground">
                    Última atualização: {prices.lastUpdated}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Buffet Comida (por kg)</Label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                      <Input
                        type="number"
                        value={prices.kg_comida}
                        onChange={(e) => setPrices({ ...prices, kg_comida: parseFloat(e.target.value) || 0 })}
                        className="h-14 pl-12 text-xl font-bold"
                        step="0.10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Buffet Carne (por kg)</Label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                      <Input
                        type="number"
                        value={prices.kg_carne}
                        onChange={(e) => setPrices({ ...prices, kg_carne: parseFloat(e.target.value) || 0 })}
                        className="h-14 pl-12 text-xl font-bold"
                        step="0.10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Prato Feito (PF)</Label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">R$</span>
                      <Input
                        type="number"
                        value={prices.pf}
                        onChange={(e) => setPrices({ ...prices, pf: parseFloat(e.target.value) || 0 })}
                        className="h-14 pl-12 text-xl font-bold"
                        step="0.50"
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={handleSavePrices} className="w-full h-12">
                  <Save className="w-4 h-4 mr-2" />
                  Salvar Alterações
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Audit Tab */}
          <TabsContent value="audit" className="space-y-4">
            <div className="flex gap-4 flex-wrap">
              <Select defaultValue="todos">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="lancamento">Lançamento</SelectItem>
                  <SelectItem value="pagamento">Pagamento</SelectItem>
                  <SelectItem value="cancelamento">Cancelamento</SelectItem>
                  <SelectItem value="estoque">Estoque</SelectItem>
                </SelectContent>
              </Select>
              <Select defaultValue="hoje">
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Período" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="hoje">Hoje</SelectItem>
                  <SelectItem value="semana">Esta Semana</SelectItem>
                  <SelectItem value="mes">Este Mês</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="divide-y divide-border">
                {mockAuditLogs.map((log) => (
                  <div key={log.id} className="p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="status-badge bg-muted text-muted-foreground">
                            {log.action}
                          </span>
                          <span className="font-medium">{log.user}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{log.details}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">{log.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* User Dialog */}
        <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle>
                {editingUser ? 'Editar Usuário' : 'Novo Usuário'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Nome Completo</Label>
                <Input
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="Ex: João Silva"
                  className="h-12"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Usuário</Label>
                  <Input
                    value={newUser.username}
                    onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                    placeholder="Ex: joao"
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Código Rápido</Label>
                  <Input
                    value={newUser.shortCode}
                    onChange={(e) => setNewUser({ ...newUser, shortCode: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                    placeholder="000"
                    className="h-12 text-center font-mono"
                    maxLength={3}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>{editingUser ? 'Nova Senha (deixe vazio para manter)' : 'Senha'}</Label>
                <Input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="••••••••"
                  className="h-12"
                />
              </div>
              <div className="space-y-2">
                <Label>Perfil</Label>
                <Select 
                  value={newUser.role} 
                  onValueChange={(v) => setNewUser({ ...newUser, role: v as UserRole })}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="admin">Administrador</SelectItem>
                    <SelectItem value="caixa">Caixa</SelectItem>
                    <SelectItem value="garcom">Garçom</SelectItem>
                    <SelectItem value="funcionario">Funcionário</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleSaveUser} className="w-full h-12">
                <Save className="w-4 h-4 mr-2" />
                {editingUser ? 'Atualizar' : 'Criar'} Usuário
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
