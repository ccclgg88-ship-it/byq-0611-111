import { Menu, Flower2, BookHeart } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';
import MeritSidebar from '@/components/MeritSidebar';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { toggleSidebar } = useAppStore();
  const location = useLocation();

  const isHome = location.pathname === '/';
  const isFavorites = location.pathname === '/favorites';

  return (
    <div className="min-h-screen bg-zen-bg">
      <header className="sticky top-0 z-30 bg-zen-bg/80 backdrop-blur-md border-b border-zen-line/50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-zen-ochre/10 flex items-center justify-center">
                  <span className="text-xl">☸</span>
                </div>
                <div>
                  <h1 className="text-lg md:text-xl font-serif font-bold text-zen-ink">
                    每日一偈
                  </h1>
                  <p className="text-xs text-zen-ink-light hidden sm:block">
                    佛法开示 · 智慧人生
                  </p>
                </div>
              </div>

              <nav className="flex items-center gap-2 ml-4 border-l border-zen-line pl-4">
                <Link
                  to="/"
                  className={cn(
                    'flex items-center gap-3 transition-colors duration-200',
                    'text-zen-ink-light hover:text-zen-ochre',
                    'pb-1 border-b-2',
                    isHome
                      ? 'text-zen-ochre border-zen-ochre'
                      : 'border-transparent'
                  )}
                >
                  <Flower2 className="w-5 h-5" />
                  <span className="hidden md:inline">每日一偈</span>
                </Link>
                <Link
                  to="/favorites"
                  className={cn(
                    'flex items-center gap-3 transition-colors duration-200',
                    'text-zen-ink-light hover:text-zen-ochre',
                    'pb-1 border-b-2',
                    isFavorites
                      ? 'text-zen-ochre border-zen-ochre'
                      : 'border-transparent'
                  )}
                >
                  <BookHeart className="w-5 h-5" />
                  <span className="hidden md:inline">我的收藏</span>
                </Link>
              </nav>
            </div>

            <button
              onClick={toggleSidebar}
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center',
                'text-zen-ink-light hover:text-zen-ochre hover:bg-zen-ochre/10',
                'transition-colors duration-200'
              )}
              aria-label="打开侧栏"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 md:py-8">
        {children}
      </main>

      <MeritSidebar />
    </div>
  );
}
