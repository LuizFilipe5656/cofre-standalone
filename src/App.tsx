/**
 * Componente raiz da aplicação Cofre.
 *
 * Define:
 *  - O cliente do React Query (mantido vazio porque o app é totalmente
 *    frontend, mas deixado pronto para futura integração com backend).
 *  - O provedor de tooltips do shadcn/ui.
 *  - O sistema de notificações (sonner) configurado no tema escuro.
 *  - O roteador wouter com as rotas públicas (/, /register) e privadas
 *    (/dashboard, /credentials, /alerts, /settings) — estas últimas envoltas
 *    pelo <Layout/> que adiciona a barra lateral.
 *
 * Também força o modo escuro adicionando a classe `dark` no <html>, já que
 * todo o tema visual do Cofre foi desenhado para uma estética noturna.
 */
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";

// Páginas da aplicação
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Credentials from "@/pages/credentials";
import Alerts from "@/pages/alerts";
import Settings from "@/pages/settings";

// Cliente do React Query — preparado para chamadas futuras a uma API.
const queryClient = new QueryClient();

/**
 * Define o mapeamento URL -> componente de página.
 * Páginas privadas são envolvidas por <Layout/> (sidebar + cabeçalho).
 */
function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard">
        <Layout><Dashboard /></Layout>
      </Route>
      <Route path="/credentials">
        <Layout><Credentials /></Layout>
      </Route>
      <Route path="/alerts">
        <Layout><Alerts /></Layout>
      </Route>
      <Route path="/settings">
        <Layout><Settings /></Layout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Garante que o tema escuro esteja sempre ativo, independente do SO.
  if (typeof document !== "undefined") {
    document.documentElement.classList.add("dark");
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {/*
          O `base` é lido da variável BASE_URL do Vite — assim o app funciona
          tanto na raiz "/" quanto em subpastas (ex.: GitHub Pages).
        */}
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster theme="dark" richColors />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
