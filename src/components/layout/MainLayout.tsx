import { ReactNode, useState } from 'react';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';
import { MobileNav } from './MobileNav';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useAuth } from '@/contexts/AuthContext';
import { menuItems } from '@/config/menu';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { ChefHat } from 'lucide-react';

interface MainLayoutProps {
  children: ReactNode;
  title?: string;
}

export function MainLayout({ children, title }: MainLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, hasPermission } = useAuth();
  const location = useLocation();

  const filteredMenu = menuItems.filter(
    (item) => user && item.roles.includes(user.role) && hasPermission(item.key)
  );

  return (
    <div className="min-h-screen flex w-full bg-background">
      {/* Desktop Sidebar */}
      <AppSidebar />

      {/* Mobile Sidebar Sheet */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-72 p-0 bg-sidebar border-sidebar-border">
          <div className="p-4 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sidebar-primary flex items-center justify-center">
                <ChefHat className="w-6 h-6 text-sidebar-primary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-lg text-sidebar-foreground">Churrascaria</h1>
                <p className="text-xs text-sidebar-foreground/60">Sistema de Gestão</p>
              </div>
            </div>
          </div>
          <nav className="p-3 space-y-1">
            {filteredMenu.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === `/${item.key}` || 
                (item.key === 'dashboard' && location.pathname === '/');
              
              return (
                <Link
                  key={item.key}
                  to={item.key === 'dashboard' ? '/' : `/${item.key}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'sidebar-item text-sidebar-foreground',
                    isActive && 'sidebar-item-active'
                  )}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        <AppHeader 
          onMenuClick={() => setMobileMenuOpen(true)} 
          title={title}
        />
        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6 overflow-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <MobileNav />
    </div>
  );
}
