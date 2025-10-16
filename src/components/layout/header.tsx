'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Mic, Plus, Edit, MicVocal, MessageSquare, Shield, Menu } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { SearchInput } from './search-input';
import type { User } from '@/lib/types';

interface HeaderProps { 
  children?: React.ReactNode;
  user?: User | null;
  isAuthLoading?: boolean;
}

export function Header({ children, user, isAuthLoading }: HeaderProps) {

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Logo and Brand */}
        <div className="flex items-center">
          <Link href="/" className="flex items-center space-x-2">
            <Mic className="h-6 w-6 text-accent" />
            <span className="font-bold font-headline text-lg">
              PodDB Community
            </span>
          </Link>
        </div>

        {/* Navigation - Responsive */}
        <nav className="hidden md:flex items-center space-x-4 lg:space-x-6 text-sm font-medium ml-4 lg:ml-8">
          <Link href="/forum" className="transition-colors hover:text-foreground/80 text-foreground/60">
            Forum
          </Link>
          <Link href="/articles" className="transition-colors hover:text-foreground/80 text-foreground/60">
            Articles
          </Link>
          <Link href="/polls" className="transition-colors hover:text-foreground/80 text-foreground/60">
            Polls
          </Link>
          <Link href="/admin" className="transition-colors hover:text-foreground/80 text-foreground/60 flex items-center">
            <Shield className="mr-1 h-4 w-4" />
            <span className="hidden lg:inline">Admin</span>
          </Link>
        </nav>

        {/* Search Bar - Hidden on mobile */}
        <div className="hidden md:flex flex-1 items-center justify-center max-w-md mx-4">
          <SearchInput />
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center space-x-2 ml-auto">
          {/* Mobile Navigation Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="ghost" className="md:hidden">
                <Menu className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48" align="end" forceMount>
              <DropdownMenuItem asChild>
                <Link href="/forum">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  <span>Forum</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/articles">
                  <Edit className="mr-2 h-4 w-4" />
                  <span>Articles</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/polls">
                  <MicVocal className="mr-2 h-4 w-4" />
                  <span>Polls</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/admin">
                  <Shield className="mr-2 h-4 w-4" />
                  <span>Admin</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Create Button - Only show when logged in and not loading */}
          {user && !isAuthLoading && (
            <>
              {/* Create Button - Responsive */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" className="hidden sm:flex">
                    <Plus className="mr-2 h-4 w-4" /> Create
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuItem asChild>
                    <Link href="/ask?tab=question">
                      <MessageSquare className="mr-2 h-4 w-4" />
                      <span>Ask a Question</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/ask?tab=poll">
                      <MicVocal className="mr-2 h-4 w-4" />
                      <span>Create a Poll</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/ask?tab=article">
                      <Edit className="mr-2 h-4 w-4" />
                      <span>Post an Article</span>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Mobile Create Button */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" className="sm:hidden">
                    <Plus className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48" align="end" forceMount>
                  <DropdownMenuItem asChild>
                    <Link href="/ask?tab=question">
                      <MessageSquare className="mr-2 h-4 w-4" />
                      <span>Ask Question</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/ask?tab=poll">
                      <MicVocal className="mr-2 h-4 w-4" />
                      <span>Create Poll</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/ask?tab=article">
                      <Edit className="mr-2 h-4 w-4" />
                      <span>Post Article</span>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}

          {children}
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden border-t border-border/40 bg-background/95 px-4 py-2">
        <SearchInput />
      </div>
    </header>
  );
}
