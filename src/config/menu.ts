import { 
  LayoutDashboard, 
  ClipboardList, 
  Scale, 
  UtensilsCrossed,
  Wallet,
  DoorOpen,
  Package,
  BarChart3,
  XCircle,
  Settings,
  LucideIcon
} from 'lucide-react';
import { ModuleKey, UserRole } from '@/types';

interface MenuItem {
  key: ModuleKey;
  label: string;
  icon: LucideIcon;
  roles: UserRole[];
}

export const menuItems: MenuItem[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    roles: ['admin', 'caixa', 'garcom', 'funcionario'],
  },
  {
    key: 'comandas',
    label: 'Comandas',
    icon: ClipboardList,
    roles: ['admin', 'caixa', 'garcom'],
  },
  {
    key: 'buffet',
    label: 'Buffet KG',
    icon: Scale,
    roles: ['admin', 'funcionario'],
  },
  {
    key: 'garcom',
    label: 'Garçom',
    icon: UtensilsCrossed,
    roles: ['admin', 'garcom'],
  },
  {
    key: 'caixa',
    label: 'Caixa',
    icon: Wallet,
    roles: ['admin', 'caixa'],
  },
  {
    key: 'porteiro',
    label: 'Porteiro',
    icon: DoorOpen,
    roles: ['admin', 'funcionario'],
  },
  {
    key: 'estoque',
    label: 'Estoque',
    icon: Package,
    roles: ['admin', 'funcionario'],
  },
  {
    key: 'relatorios',
    label: 'Relatórios',
    icon: BarChart3,
    roles: ['admin', 'caixa'],
  },
  {
    key: 'cancelamentos',
    label: 'Cancelamentos',
    icon: XCircle,
    roles: ['admin', 'caixa', 'garcom'],
  },
  {
    key: 'admin',
    label: 'Administração',
    icon: Settings,
    roles: ['admin'],
  },
];

export const roleLabels: Record<UserRole, string> = {
  admin: 'Administrador',
  caixa: 'Caixa',
  garcom: 'Garçom',
  funcionario: 'Funcionário',
};

export const roleColors: Record<UserRole, string> = {
  admin: 'bg-primary text-primary-foreground',
  caixa: 'bg-info text-info-foreground',
  garcom: 'bg-success text-success-foreground',
  funcionario: 'bg-warning text-warning-foreground',
};
