import { MainLayout } from '@/components/layout/MainLayout';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ClipboardList, 
  Scale, 
  Wallet, 
  Users, 
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

const stats = [
  {
    label: 'Comandas Abertas',
    value: '24',
    icon: ClipboardList,
    color: 'text-info',
    bgColor: 'bg-info/10',
  },
  {
    label: 'Faturamento Hoje',
    value: 'R$ 8.450,00',
    icon: DollarSign,
    color: 'text-success',
    bgColor: 'bg-success/10',
  },
  {
    label: 'Clientes Atendidos',
    value: '156',
    icon: Users,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  {
    label: 'Ticket Médio',
    value: 'R$ 54,17',
    icon: TrendingUp,
    color: 'text-accent',
    bgColor: 'bg-accent/10',
  },
];

const recentCommands = [
  { id: '001', status: 'aberta', total: 'R$ 87,50', time: '14:32' },
  { id: '002', status: 'paga', total: 'R$ 124,00', time: '14:28' },
  { id: '003', status: 'aguardando_pagamento', total: 'R$ 56,80', time: '14:15' },
  { id: '004', status: 'aberta', total: 'R$ 43,20', time: '14:10' },
  { id: '005', status: 'paga', total: 'R$ 98,00', time: '14:05' },
];

const statusConfig = {
  aberta: { label: 'Aberta', color: 'bg-info text-info-foreground', icon: Clock },
  paga: { label: 'Paga', color: 'bg-success text-success-foreground', icon: CheckCircle },
  aguardando_pagamento: { label: 'Aguardando', color: 'bg-warning text-warning-foreground', icon: AlertCircle },
};

const quickActions = [
  { label: 'Nova Comanda', icon: ClipboardList, href: '/comandas', color: 'text-primary' },
  { label: 'Lançar Buffet', icon: Scale, href: '/buffet', color: 'text-success' },
  { label: 'Fechar Conta', icon: Wallet, href: '/caixa', color: 'text-info' },
];

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <MainLayout title="Dashboard">
      <div className="space-y-6 animate-fade-in">
        {/* Welcome */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              Olá, {user?.name?.split(' ')[0]}!
            </h2>
            <p className="text-muted-foreground">
              {new Date().toLocaleDateString('pt-BR', { 
                weekday: 'long', 
                day: 'numeric', 
                month: 'long' 
              })}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="stat-card animate-slide-up">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={cn('p-2 rounded-lg', stat.bgColor)}>
                    <Icon className={cn('w-5 h-5', stat.color)} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Ações Rápidas</h3>
          <div className="grid grid-cols-3 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  to={action.href}
                  className="quick-action"
                >
                  <Icon className={cn('w-8 h-8', action.color)} />
                  <span className="text-sm font-medium text-center">{action.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Commands */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold">Comandas Recentes</h3>
            <Link 
              to="/comandas" 
              className="text-sm text-primary hover:underline"
            >
              Ver todas
            </Link>
          </div>
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="table-header border-b border-border">
                    <th className="text-left p-4">Comanda</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-left p-4">Total</th>
                    <th className="text-left p-4">Hora</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCommands.map((cmd) => {
                    const status = statusConfig[cmd.status as keyof typeof statusConfig];
                    const StatusIcon = status.icon;
                    return (
                      <tr 
                        key={cmd.id} 
                        className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors"
                      >
                        <td className="p-4 font-medium">#{cmd.id}</td>
                        <td className="p-4">
                          <span className={cn('status-badge', status.color)}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {status.label}
                          </span>
                        </td>
                        <td className="p-4 font-medium">{cmd.total}</td>
                        <td className="p-4 text-muted-foreground">{cmd.time}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
