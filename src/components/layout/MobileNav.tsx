import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { menuItems } from '@/config/menu';

export function MobileNav() {
  const { user, hasPermission } = useAuth();
  const location = useLocation();

  const filteredMenu = menuItems
    .filter((item) => user && item.roles.includes(user.role) && hasPermission(item.key))
    .slice(0, 5); // Show max 5 items on mobile nav

  return (
    <nav className="nav-mobile">
      <div className="flex justify-around items-center">
        {filteredMenu.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === `/${item.key}` || 
            (item.key === 'dashboard' && location.pathname === '/');

          return (
            <Link
              key={item.key}
              to={item.key === 'dashboard' ? '/' : `/${item.key}`}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors',
                isActive
                  ? 'text-primary bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium truncate max-w-[60px]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
