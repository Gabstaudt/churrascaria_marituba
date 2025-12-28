import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Wine, 
  IceCream, 
  Coffee,
  Plus,
  Minus,
  Check,
  Search
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface Product {
  id: string;
  name: string;
  category: 'bebida' | 'sobremesa' | 'outro';
  price: number;
}

const products: Product[] = [
  { id: '1', name: 'Refrigerante Lata', category: 'bebida', price: 6.00 },
  { id: '2', name: 'Refrigerante 600ml', category: 'bebida', price: 8.00 },
  { id: '3', name: 'Água Mineral', category: 'bebida', price: 4.00 },
  { id: '4', name: 'Suco Natural', category: 'bebida', price: 10.00 },
  { id: '5', name: 'Cerveja Long Neck', category: 'bebida', price: 12.00 },
  { id: '6', name: 'Cerveja 600ml', category: 'bebida', price: 15.00 },
  { id: '7', name: 'Pudim', category: 'sobremesa', price: 8.00 },
  { id: '8', name: 'Sorvete', category: 'sobremesa', price: 12.00 },
  { id: '9', name: 'Petit Gateau', category: 'sobremesa', price: 18.00 },
  { id: '10', name: 'Café Expresso', category: 'outro', price: 5.00 },
];

const categoryIcons = {
  bebida: Wine,
  sobremesa: IceCream,
  outro: Coffee,
};

export default function GarcomPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [comandaNumber, setComandaNumber] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'bebida' | 'sobremesa' | 'outro' | 'todos'>('todos');
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [search, setSearch] = useState('');

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'todos' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0);
    });
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleLaunch = () => {
    if (!comandaNumber.trim()) {
      toast({
        title: 'Comanda obrigatória',
        description: 'Digite o número da comanda.',
        variant: 'destructive',
      });
      return;
    }

    if (cart.length === 0) {
      toast({
        title: 'Carrinho vazio',
        description: 'Adicione itens ao pedido.',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Pedido Lançado!',
      description: `${cart.length} item(s) na comanda #${comandaNumber}`,
    });

    setCart([]);
    setComandaNumber('');
  };

  return (
    <MainLayout title="Garçom">
      <div className="grid lg:grid-cols-3 gap-6 animate-fade-in">
        {/* Products Grid */}
        <div className="lg:col-span-2 space-y-4">
          {/* Comanda Input */}
          <div className="bg-card rounded-xl border border-border p-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <Label className="text-sm">Comanda</Label>
                <Input
                  value={comandaNumber}
                  onChange={(e) => setComandaNumber(e.target.value.replace(/\D/g, ''))}
                  placeholder="Número da comanda"
                  className="h-12 text-lg font-bold"
                />
              </div>
              <div className="text-right">
                <Label className="text-sm">Responsável</Label>
                <p className="h-12 flex items-center text-lg font-medium text-primary">
                  {user?.name}
                </p>
              </div>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar produto..."
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              {['todos', 'bebida', 'sobremesa', 'outro'].map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(cat as any)}
                >
                  {cat === 'todos' ? 'Todos' : cat.charAt(0).toUpperCase() + cat.slice(1) + 's'}
                </Button>
              ))}
            </div>
          </div>

          {/* Products */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredProducts.map((product) => {
              const Icon = categoryIcons[product.category];
              const inCart = cart.find((item) => item.product.id === product.id);
              return (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className={cn(
                    'p-4 rounded-xl border-2 transition-all text-left hover:shadow-md',
                    inCart
                      ? 'border-primary bg-primary/5'
                      : 'border-border bg-card hover:border-primary/50'
                  )}
                >
                  <div className="flex items-start justify-between mb-2">
                    <Icon className={cn(
                      'w-5 h-5',
                      inCart ? 'text-primary' : 'text-muted-foreground'
                    )} />
                    {inCart && (
                      <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                        {inCart.quantity}
                      </span>
                    )}
                  </div>
                  <p className="font-medium text-sm line-clamp-2">{product.name}</p>
                  <p className="text-primary font-bold mt-1">
                    R$ {product.price.toFixed(2)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cart */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-xl border border-border p-4 sticky top-20">
            <h3 className="font-semibold text-lg mb-4">Pedido Atual</h3>
            
            {cart.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                Nenhum item adicionado
              </p>
            ) : (
              <div className="space-y-3 mb-4 max-h-[400px] overflow-y-auto">
                {cart.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{item.product.name}</p>
                      <p className="text-xs text-muted-foreground">
                        R$ {item.product.price.toFixed(2)} x {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.product.id, -1)}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <span className="w-6 text-center font-bold">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => updateQuantity(item.product.id, 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-border pt-4 mt-4">
              <div className="flex justify-between text-lg font-bold mb-4">
                <span>Total:</span>
                <span className="text-primary">R$ {cartTotal.toFixed(2)}</span>
              </div>
              <Button
                onClick={handleLaunch}
                className="w-full h-14 text-lg font-semibold"
                disabled={cart.length === 0 || !comandaNumber}
              >
                <Check className="w-5 h-5 mr-2" />
                Lançar Pedido
              </Button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
