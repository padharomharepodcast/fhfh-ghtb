import Link from 'next/link';
import { Mic, MessageSquare, FileText, BarChart3, Shield, Mail, Twitter, Github, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 md:gap-8 text-center md:text-left">
          {/* Brand Section */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center justify-center md:justify-start space-x-2">
              <Mic className="h-6 w-6 text-accent" />
              <span className="font-bold font-headline text-lg">
                PodDB Community
              </span>
            </Link>
            <p className="text-sm text-muted-foreground">
              The official podcast community platform. Connect, learn, and grow with fellow podcasters worldwide.
            </p>
            <p className="text-xs text-muted-foreground">
              Powered by <a href="https://poddb.pro" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">PodDB Pro</a>
            </p>
            <div className="flex justify-center md:justify-start space-x-4">
              <Link href="mailto:support@poddb.pro" className="text-muted-foreground hover:text-foreground transition-colors">
                <Mail className="h-4 w-4" />
              </Link>
              <Link href="https://twitter.com/poddbcommunity" className="text-muted-foreground hover:text-foreground transition-colors">
                <Twitter className="h-4 w-4" />
              </Link>
              <Link href="https://github.com/poddb-community" className="text-muted-foreground hover:text-foreground transition-colors">
                <Github className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Community Section */}
          <div className="space-y-4">
            <h3 className="font-semibold">Community</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/forum" className="text-muted-foreground hover:text-foreground transition-colors">
                  Forum
                </Link>
              </li>
              <li>
                <Link href="/articles" className="text-muted-foreground hover:text-foreground transition-colors">
                  Articles
                </Link>
              </li>
              <li>
                <Link href="/polls" className="text-muted-foreground hover:text-foreground transition-colors">
                  Polls
                </Link>
              </li>
              <li>
                <Link href="/search" className="text-muted-foreground hover:text-foreground transition-colors">
                  Search
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-foreground transition-colors">
                  About
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources Section */}
          <div className="space-y-4">
            <h3 className="font-semibold">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/ask?tab=question" className="text-muted-foreground hover:text-foreground transition-colors">
                  Ask a Question
                </Link>
              </li>
              <li>
                <Link href="/ask?tab=article" className="text-muted-foreground hover:text-foreground transition-colors">
                  Write Article
                </Link>
              </li>
              <li>
                <Link href="/ask?tab=poll" className="text-muted-foreground hover:text-foreground transition-colors">
                  Create Poll
                </Link>
              </li>
            </ul>
          </div>

          {/* Support Section */}
          <div className="space-y-4">
            <h3 className="font-semibold">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/help" className="text-muted-foreground hover:text-foreground transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/guidelines" className="text-muted-foreground hover:text-foreground transition-colors">
                  Community Guidelines
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-muted-foreground hover:text-foreground transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-border/40">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-center md:text-left">
            <p className="text-sm text-muted-foreground">
              © 2025 PodDB Community. All rights reserved.
            </p>
            <p className="text-sm text-muted-foreground flex items-center justify-center md:justify-start">
              Made with <Heart className="mx-1 h-4 w-4 text-red-500" /> for the podcasting community
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
