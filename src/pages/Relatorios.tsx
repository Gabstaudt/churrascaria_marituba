import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { 
  BarChart3, 
  TrendingUp,
  DollarSign,
  Users,
  Calendar,
  Download,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const salesData = [
  { day: 'Seg', vendas: 4200 },
  { day: 'Ter', vendas: 3800 },
  { day: 'Qua', vendas: 5100 },
  { day: 'Qui', vendas: 4700 },
  { day: 'Sex', vendas: 6200 },
  { day: 'Sáb', vendas: 8500 },
  { day: 'Dom', vendas: 7200 },
];

const paymentData = [
  { name: 'Dinheiro', value: 3500, color: 'hsl(142, 70%, 40%)' },
  { name: 'PIX', value: 4200, color: 'hsl(210, 80%, 50%)' },
  { name: 'Crédito', value: 2800, color: 'hsl(38, 90%, 50%)' },
  { name: 'Débito', value: 1950, color: 'hsl(352, 60%, 35%)' },
];

const topProducts = [
  { name: 'Buffet Comida (kg)', qty: 156, revenue: 9360 },
  { name: 'Buffet Carne (kg)', qty: 89, revenue: 8010 },
  { name: 'Cerveja Long Neck', qty: 234, revenue: 2808 },
  { name: 'Refrigerante Lata', qty: 312, revenue: 1872 },
  { name: 'Prato Feito', qty: 67, revenue: 1675 },
];

const stats = [
  { label: 'Faturamento Total', value: 'R$ 39.700', icon: DollarSign, change: '+12%', positive: true },
  { label: 'Comandas Fechadas', value: '487', icon: BarChart3, change: '+8%', positive: true },
  { label: 'Ticket Médio', value: 'R$ 81,52', icon: TrendingUp, change: '+5%', positive: true },
  { label: 'Clientes Atendidos', value: '523', icon: Users, change: '+15%', positive: true },
];

export default function RelatoriosPage() {
  const [period, setPeriod] = useState('semana');

  return (
    <MainLayout title="Relatórios">
      <div className="space-y-6 animate-fade-in">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-muted-foreground" />
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="hoje">Hoje</SelectItem>
                <SelectItem value="semana">Esta Semana</SelectItem>
                <SelectItem value="mes">Este Mês</SelectItem>
                <SelectItem value="ano">Este Ano</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="stat-card">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <p className={cn(
                  'text-sm mt-2',
                  stat.positive ? 'text-success' : 'text-destructive'
                )}>
                  {stat.change} vs período anterior
                </p>
              </div>
            );
          })}
        </div>

        {/* Charts */}
        <Tabs defaultValue="vendas" className="space-y-4">
          <TabsList>
            <TabsTrigger value="vendas">Vendas</TabsTrigger>
            <TabsTrigger value="pagamentos">Pagamentos</TabsTrigger>
            <TabsTrigger value="produtos">Produtos</TabsTrigger>
          </TabsList>

          <TabsContent value="vendas">
            <div className="bg-card rounded-xl border border-border p-4 md:p-6">
              <h3 className="text-lg font-semibold mb-4">Vendas por Dia</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                      formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Vendas']}
                    />
                    <Bar dataKey="vendas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="pagamentos">
            <div className="bg-card rounded-xl border border-border p-4 md:p-6">
              <h3 className="text-lg font-semibold mb-4">Formas de Pagamento</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={paymentData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {paymentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                        formatter={(value: number) => [`R$ ${value.toFixed(2)}`, 'Valor']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {paymentData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-medium">{item.name}</span>
                      </div>
                      <span className="font-bold">R$ {item.value.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="produtos">
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <div className="p-4 border-b border-border">
                <h3 className="text-lg font-semibold">Produtos Mais Vendidos</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="table-header border-b border-border">
                      <th className="text-left p-4">#</th>
                      <th className="text-left p-4">Produto</th>
                      <th className="text-center p-4">Quantidade</th>
                      <th className="text-right p-4">Receita</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((product, idx) => (
                      <tr 
                        key={product.name} 
                        className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors"
                      >
                        <td className="p-4">
                          <span className={cn(
                            'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
                            idx === 0 ? 'bg-warning text-warning-foreground' :
                            idx === 1 ? 'bg-muted-foreground/20 text-muted-foreground' :
                            idx === 2 ? 'bg-primary/20 text-primary' :
                            'bg-muted text-muted-foreground'
                          )}>
                            {idx + 1}
                          </span>
                        </td>
                        <td className="p-4 font-medium">{product.name}</td>
                        <td className="p-4 text-center">{product.qty}</td>
                        <td className="p-4 text-right font-bold text-primary">
                          R$ {product.revenue.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
