'use client';

import type { ReactNode } from 'react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { UserNav } from '@/components/auth/user-nav';
import { AuthProvider, useAuth } from '@/contexts/auth-context';

type MainLayoutProps = {
  children: ReactNode;
  sidebar?: ReactNode;
};

function MainLayoutContent({ children, sidebar }: MainLayoutProps) {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header user={user} isAuthLoading={loading}>
        <UserNav user={user} loading={loading} />
      </Header>
      <main className="container mx-auto px-4 py-4 md:py-8 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-8">
          <div className="lg:col-span-8 xl:col-span-9 min-h-[400px] md:min-h-[600px]">
            {children}
          </div>
          <aside className="hidden lg:block lg:col-span-4 xl:col-span-3">
            <div className="w-full">
              {sidebar}
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function MainLayout({ children, sidebar }: MainLayoutProps) {
  return (
    <AuthProvider>
      <MainLayoutContent children={children} sidebar={sidebar} />
    </AuthProvider>
  );
}
