import { useEffect, useMemo, useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { roleColors, roleLabels } from '@/config/menu';
import { UserRole, User } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Plus, Edit, Trash, Shield, Users, Save, RefreshCw } from 'lucide-react';

interface UserForm {
  id?: string;
  name: string;
  email: string;
  username: string;
  role: UserRole;
  active: boolean;
  shortCode?: string;
  password?: string;
}

export default function AdminPage() {
  const { toast } = useToast();
  const { token, user: currentUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<UserForm>({
    name: '',
    email: '',
    username: '',
    role: 'funcionario',
    active: true,
    shortCode: '',
    password: '',
  });

  const canManage = useMemo(() => currentUser?.role === 'admin', [currentUser]);

  const fetchUsers = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = (await api.getUsers(token)) as User[];
      setUsers(data);
    } catch (err) {
      toast({
        title: 'Erro ao carregar',
        description: 'Nao foi possivel carregar usuarios.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const openNewModal = () => {
    setForm({
      name: '',
      email: '',
      username: '',
      role: 'funcionario',
      active: true,
      shortCode: '',
      password: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setForm({
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      active: user.active,
      shortCode: user.shortCode,
      password: '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!token) return;
    setSaving(true);
    const payload = {
      name: form.name,
      email: form.email,
      username: form.username,
      role: form.role,
      active: form.active,
      shortCode: form.shortCode || undefined,
      ...(form.password ? { password: form.password } : {}),
    };
    try {
      if (form.id) {
        await api.updateUser(token, form.id, payload);
        toast({ title: 'Usuario atualizado' });
      } else {
        if (!form.password) {
          toast({
            title: 'Senha obrigatoria',
            description: 'Defina uma senha para o novo usuario.',
            variant: 'destructive',
          });
          setSaving(false);
          return;
        }
        await api.createUser(token, payload);
        toast({ title: 'Usuario criado' });
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      toast({
        title: 'Erro',
        description: err?.message || 'Falha ao salvar usuario',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    setDeletingId(id);
    try {
      await api.deleteUser(token, id);
      toast({ title: 'Usuario excluido' });
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err: any) {
      toast({
        title: 'Erro ao excluir',
        description: err?.message || 'Falha ao excluir usuario',
        variant: 'destructive',
      });
    } finally {
      setDeletingId(null);
    }
  };

  const renderUserRow = (u: User) => (
    <div
      key={u.id}
      className="grid grid-cols-6 items-center px-4 py-3 border-b border-border last:border-0"
    >
      <div className="col-span-2">
        <p className="font-medium">{u.name}</p>
        <p className="text-xs text-muted-foreground">{u.email}</p>
        <p className="text-xs text-muted-foreground">{u.username}</p>
      </div>
      <div>
        <span
          className={cn(
            'px-2 py-1 rounded-full text-xs font-semibold',
            roleColors[u.role] || 'bg-slate-200 text-slate-900',
          )}
        >
          {roleLabels[u.role] || u.role}
        </span>
      </div>
      <div>
        <p className="text-sm">{u.shortCode || '-'}</p>
      </div>
      <div>
        <p className={cn('text-sm font-semibold', u.active ? 'text-emerald-600' : 'text-muted-foreground')}>
          {u.active ? 'Ativo' : 'Inativo'}
        </p>
      </div>
      <div className="flex gap-2 justify-end">
        <Button size="sm" variant="outline" onClick={() => openEditModal(u)}>
          <Edit className="w-4 h-4 mr-1" /> Editar
        </Button>
        <Button
          size="sm"
          variant="destructive"
          disabled={deletingId === u.id}
          onClick={() => handleDelete(u.id)}
        >
          <Trash className="w-4 h-4 mr-1" />
          {deletingId === u.id ? 'Excluindo...' : 'Excluir'}
        </Button>
      </div>
    </div>
  );

  return (
    <MainLayout title="Administração">
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Shield className="w-7 h-7 text-primary" />
              Administração
            </h1>
            <p className="text-muted-foreground">Gerencie usuários, perfis e acessos.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={fetchUsers} disabled={loading}>
              <RefreshCw className={cn('w-4 h-4 mr-2', loading && 'animate-spin')} />
              Atualizar
            </Button>
            <Button onClick={openNewModal} disabled={!canManage}>
              <Plus className="w-4 h-4 mr-2" />
              Novo usuário
            </Button>
          </div>
        </div>

        <Tabs defaultValue="usuarios">
          <TabsList className="grid w-full grid-cols-2 md:w-1/2">
            <TabsTrigger value="usuarios">
              <Users className="w-4 h-4 mr-2" /> Usuários
            </TabsTrigger>
            <TabsTrigger value="perfis">
              <Shield className="w-4 h-4 mr-2" /> Perfis e permissões
            </TabsTrigger>
          </TabsList>

          <TabsContent value="usuarios" className="mt-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Usuários</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Controle de contas, papeis e status.
                  </p>
                </div>
                <Button size="sm" onClick={openNewModal} disabled={!canManage}>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="grid grid-cols-6 px-4 py-2 text-xs uppercase text-muted-foreground border-b border-border">
                  <span className="col-span-2">Usuário</span>
                  <span>Papel</span>
                  <span>Código</span>
                  <span>Status</span>
                  <span className="text-right">Ações</span>
                </div>
                <div className="divide-y divide-border">
                  {loading ? (
                    <div className="p-6 text-center text-muted-foreground">Carregando...</div>
                  ) : users.length === 0 ? (
                    <div className="p-6 text-center text-muted-foreground">Nenhum usuário encontrado.</div>
                  ) : (
                    users.map(renderUserRow)
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="perfis" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Papeis padrão</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Resumo das permissões atribuídas automaticamente por papel.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  {Object.entries(roleLabels).map(([role, label]) => (
                    <div key={role} className="p-4 rounded-lg border border-border">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-semibold">{label}</div>
                        <span
                          className={cn(
                            'px-2 py-1 rounded-full text-xs font-semibold',
                            roleColors[role as UserRole] || 'bg-slate-200 text-slate-900',
                          )}
                        >
                          {role}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Permissões são definidas automaticamente conforme o papel ao criar ou alterar um usuário.
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{form.id ? 'Editar usuário' : 'Novo usuário'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nome completo"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="email@exemplo.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Usuário</Label>
                <Input
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="login"
                />
              </div>
              <div className="space-y-2">
                <Label>Código rápido (3 dígitos)</Label>
                <Input
                  value={form.shortCode || ''}
                  onChange={(e) =>
                    setForm({ ...form, shortCode: e.target.value.replace(/\D/g, '').slice(0, 3) })
                  }
                  placeholder="001"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Papel</Label>
                <Select
                  value={form.role}
                  onValueChange={(v) => setForm({ ...form, role: v as UserRole })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrador</SelectItem>
                    <SelectItem value="caixa">Caixa</SelectItem>
                    <SelectItem value="garcom">Garçom</SelectItem>
                    <SelectItem value="funcionario">Funcionário</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <div className="flex items-center gap-3 h-10">
                  <Switch
                    checked={form.active}
                    onCheckedChange={(checked) => setForm({ ...form, active: checked })}
                  />
                  <span className="text-sm text-muted-foreground">
                    {form.active ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>{form.id ? 'Nova senha (opcional)' : 'Senha'}</Label>
              <Input
                type="password"
                value={form.password || ''}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={form.id ? 'Deixe em branco para manter' : 'Defina a senha'}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSave} disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Salvando...' : 'Salvar'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
