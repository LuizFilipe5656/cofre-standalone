/**
 * Layout principal das telas privadas (dashboard, credenciais, alertas,
 * configurações). Renderiza:
 *  - Uma barra lateral com logo, navegação e botão de "Sair";
 *  - Um cabeçalho responsivo com menu hambúrguer no mobile;
 *  - O conteúdo da página recebido via `children`.
 *
 * O item ativo da navegação é destacado comparando a rota atual (useLocation
 * do wouter) com o `href` de cada link.
 */
import React from "react";
import { Link, useLocation } from "wouter";
import { Shield, LayoutDashboard, KeyRound, Bell, Settings, LogOut, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    setLocation("/");
  };

  const NavLinks = () => (
    <>
      <Link href="/dashboard" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location === "/dashboard" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
        <LayoutDashboard className="h-4 w-4" />
        <span className="font-medium text-sm">Visão Geral</span>
      </Link>
      <Link href="/credentials" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location === "/credentials" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
        <KeyRound className="h-4 w-4" />
        <span className="font-medium text-sm">Meu Cofre</span>
      </Link>
      <Link href="/alerts" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location === "/alerts" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
        <Bell className="h-4 w-4" />
        <span className="font-medium text-sm">Monitoramento</span>
      </Link>
      <Link href="/settings" className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${location === "/settings" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
        <Settings className="h-4 w-4" />
        <span className="font-medium text-sm">Configurações</span>
      </Link>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card">
        <div className="flex items-center gap-2 text-primary">
          <Shield className="h-6 w-6" />
          <span className="font-bold text-lg tracking-tight">COFRE</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[240px] bg-card border-r-border p-6 flex flex-col">
            <div className="flex items-center gap-2 text-primary mb-8">
              <Shield className="h-6 w-6" />
              <span className="font-bold text-lg tracking-tight">COFRE</span>
            </div>
            <nav className="flex flex-col gap-2 flex-1">
              <NavLinks />
            </nav>
            <div className="pt-4 border-t border-border">
              <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Sair
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-card border-r border-border p-6">
        <div className="flex items-center gap-3 text-primary mb-10">
          <Shield className="h-8 w-8" />
          <span className="font-bold text-xl tracking-wider">COFRE</span>
        </div>
        <nav className="flex flex-col gap-2 flex-1">
          <NavLinks />
        </nav>
        <div className="mt-auto pt-6 border-t border-border">
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={handleLogout}>
            <LogOut className="mr-3 h-4 w-4" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto relative">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />
        <div className="relative z-10 max-w-5xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
