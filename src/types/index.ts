export type UserRole = 'admin' | 'caixa' | 'garcom' | 'funcionario';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  active: boolean;
  shortCode?: string;
  permissions: Permission[];
  createdAt: Date;
  lastLogin?: Date;
}

export interface Permission {
  module: ModuleKey;
  actions: ('view' | 'create' | 'edit' | 'delete' | 'approve')[];
}

export type ModuleKey = 
  | 'dashboard'
  | 'comandas'
  | 'buffet'
  | 'garcom'
  | 'caixa'
  | 'porteiro'
  | 'estoque'
  | 'relatorios'
  | 'cancelamentos'
  | 'admin';

export interface Comanda {
  id: string;
  number: string;
  barcode: string;
  status: 'disponivel' | 'aberta' | 'aguardando_pagamento' | 'paga' | 'cancelada';
  items: ComandaItem[];
  total: number;
  createdAt: Date;
  closedAt?: Date;
  paidAt?: Date;
  responsibleId?: string;
}

export interface ComandaItem {
  id: string;
  type: 'buffet_kg' | 'buffet_carne' | 'pf' | 'bebida' | 'sobremesa' | 'outro';
  description: string;
  quantity: number;
  weight?: number;
  unitPrice: number;
  total: number;
  addedBy: string;
  addedAt: Date;
  cancelled?: boolean;
  cancelledBy?: string;
  cancelledAt?: Date;
}

export interface PriceConfig {
  kg_comida: number;
  kg_carne: number;
  pf: number;
  lastUpdated: Date;
  updatedBy: string;
}

export interface StockItem {
  id: string;
  name: string;
  category: 'bebidas' | 'carnes' | 'ingredientes' | 'descartaveis' | 'outros';
  sector: string;
  quantity: number;
  unit: string;
  minStock: number;
  lastMovement: Date;
}

export interface StockMovement {
  id: string;
  itemId: string;
  type: 'entrada' | 'saida' | 'transferencia' | 'perda';
  quantity: number;
  reason: string;
  performedBy: string;
  performedAt: Date;
}

export interface AuditLog {
  id: string;
  action: string;
  module: ModuleKey;
  userId: string;
  userName: string;
  details: string;
  timestamp: Date;
}

export interface CancellationRequest {
  id: string;
  comandaId: string;
  itemId?: string;
  reason: string;
  requestedBy: string;
  requestedAt: Date;
  status: 'pendente' | 'aprovado' | 'rejeitado';
  approvedBy?: string;
  approvedAt?: Date;
}

export interface PaymentInfo {
  method: 'dinheiro' | 'pix' | 'credito' | 'debito' | 'multiplo';
  amounts: { method: string; value: number }[];
  total: number;
  change?: number;
}
