# Cofre — Gerenciador de Credenciais

Aplicação web frontend que simula um gerenciador de senhas profissional,
desenvolvida para fins acadêmicos. Inclui painel de segurança com pontuação
animada, gráfico de evolução, gerenciamento completo de credenciais
(senhas, tokens, chaves de API, chaves SSH), monitoramento de vazamentos
com varredura simulada, configurações de conta e uma cinemática de abertura
de cofre na tela de login.

> Aviso: este projeto **não tem backend**. Todas as credenciais ficam
> armazenadas apenas no `localStorage` do seu navegador. Não use para
> guardar senhas reais.

## Sumário

- [Tecnologias](#tecnologias)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Como executar localmente](#como-executar-localmente)
- [Build de produção](#build-de-produção)
- [Como hospedar](#como-hospedar)
- [Configurações opcionais](#configurações-opcionais)
- [Páginas e fluxos](#páginas-e-fluxos)
- [Reset dos dados](#reset-dos-dados)

## Tecnologias

| Camada              | Ferramenta                              |
| ------------------- | --------------------------------------- |
| Framework UI        | React 19                                |
| Build/dev server    | Vite 7                                  |
| Estilização         | Tailwind CSS v4 + tema escuro custom    |
| Componentes UI      | shadcn/ui (Radix UI por baixo)          |
| Roteamento          | wouter                                  |
| Animações           | framer-motion                           |
| Gráficos            | recharts                                |
| Notificações        | sonner                                  |
| Ícones              | lucide-react                            |
| Tipos               | TypeScript 5.9                          |
| Persistência        | `localStorage` do navegador             |

## Estrutura de pastas

```
cofre/
├── index.html              # Entry HTML (carrega /src/main.tsx)
├── package.json            # Dependências e scripts
├── tsconfig.json           # Configuração do TypeScript
├── vite.config.ts          # Configuração do Vite (porta, base, plugins)
├── components.json         # Config do shadcn/ui (caso queira gerar mais)
├── public/                 # Assets servidos como /favicon.svg etc.
└── src/
    ├── main.tsx            # Ponto de entrada — monta <App/> no #root
    ├── App.tsx             # Cliente do React Query + roteador wouter
    ├── index.css           # Tailwind v4 + variáveis do tema escuro
    ├── components/
    │   ├── layout.tsx      # Sidebar + cabeçalho das páginas privadas
    │   └── ui/             # Componentes do shadcn/ui (button, card, ...)
    ├── hooks/              # use-mobile, use-toast
    ├── lib/
    │   ├── utils.ts        # `cn()` para combinar classes Tailwind
    │   └── mockData.ts     # Tipos, dados-semente e helpers de domínio
    └── pages/
        ├── login.tsx       # Tela com animação cinematográfica do cofre
        ├── register.tsx    # Cadastro com animação de selamento
        ├── dashboard.tsx   # Visão geral, pontuação e gráfico
        ├── credentials.tsx # CRUD do cofre, gerador, força e copiar
        ├── alerts.tsx      # Monitoramento de vazamentos
        ├── settings.tsx    # Perfil, 2FA, notificações, zona de perigo
        └── not-found.tsx   # Página 404
```

## Como executar localmente

Pré-requisitos: **Node.js 20+** (recomendado 24) e um gerenciador de
pacotes (npm, pnpm ou yarn).

```bash
# 1. Instalar as dependências
npm install
# ou
pnpm install
# ou
yarn

# 2. Subir o servidor de desenvolvimento
npm run dev
```

O Vite vai abrir o app em <http://localhost:5173>. Toda alteração nos
arquivos fonte é refletida instantaneamente via HMR.

## Build de produção

```bash
npm run build
```

Os arquivos prontos para deploy aparecem na pasta `dist/`. É um pacote
totalmente estático (HTML + CSS + JS) — pode ser servido por qualquer
servidor web.

Para testar localmente o build:

```bash
npm run preview
```

## Como hospedar

Por ser estático, qualquer plataforma de hosting funciona. Algumas opções
gratuitas testadas:

### Vercel

1. Crie uma conta em <https://vercel.com>.
2. Importe o repositório (ou arraste a pasta) e selecione o framework
   "Vite". O build/output já vão preenchidos automaticamente
   (`npm run build` / `dist`).
3. Pronto.

### Netlify

1. Crie uma conta em <https://app.netlify.com>.
2. "Add new site" → "Deploy manually" e arraste a pasta `dist/` gerada
   pelo `npm run build`. Ou conecte um repositório Git com:
   - Build command: `npm run build`
   - Publish directory: `dist`

### GitHub Pages

1. Suba o projeto para um repositório do GitHub.
2. No `vite.config.ts`, ajuste a base via variável de ambiente:

   ```bash
   VITE_BASE=/nome-do-repositorio/ npm run build
   ```

3. Faça commit do conteúdo da pasta `dist/` em uma branch chamada
   `gh-pages` (ou use uma action de deploy do tipo
   `actions/deploy-pages`).

### Cloudflare Pages

1. Conecte seu repositório no painel da Cloudflare Pages.
2. Build command: `npm run build`. Build output directory: `dist`.

### Servidor próprio (Nginx, Apache, S3 estático)

Basta servir o conteúdo da pasta `dist/`. Como o app usa rotas client-side
(wouter), configure um fallback para `index.html` em qualquer rota
desconhecida (do contrário, recarregar a página em `/dashboard` retorna
404).

Exemplo Nginx:

```nginx
server {
  listen 80;
  root /var/www/cofre/dist;
  index index.html;

  location / {
    try_files $uri /index.html;
  }
}
```

## Configurações opcionais

O `vite.config.ts` lê duas variáveis de ambiente opcionais:

- `VITE_PORT` — porta do servidor de dev (padrão `5173`).
- `VITE_BASE` — caminho base público (padrão `/`). Útil para hospedar em
  subpasta como GitHub Pages.

Exemplo:

```bash
VITE_PORT=4000 VITE_BASE=/cofre/ npm run dev
```

## Páginas e fluxos

| Rota          | Página         | Resumo                                                                 |
| ------------- | -------------- | ---------------------------------------------------------------------- |
| `/`           | Login          | Animação cinematográfica em 4 fases. Qualquer email/senha funciona.    |
| `/register`   | Cadastro       | Animação de "selar" o cofre. Valida força da senha mestra.             |
| `/dashboard`  | Visão geral    | Pontuação animada, gráfico de tendência, alertas e atividade.          |
| `/credentials`| Meu Cofre      | CRUD completo, busca, filtro, gerador, força e copiar para o clipboard.|
| `/alerts`     | Monitoramento  | Varredura simulada, lista de alertas, marcar como resolvido/ignorado.  |
| `/settings`   | Configurações  | Perfil, 2FA, notificações, troca de senha mestra, zona de perigo.      |

## Reset dos dados

Como tudo é mantido em `localStorage`, para apagar o cofre e voltar ao
estado inicial você pode:

1. Usar a opção "Apagar tudo" na zona de perigo da página de
   Configurações.
2. Ou abrir o DevTools do navegador e rodar:

   ```js
   localStorage.removeItem("cofre.credentials.v1");
   localStorage.removeItem("cofre.alerts.v1");
   ```

Em seguida, recarregue a página.

## Licença

Projeto acadêmico de uso livre. Sem garantias.
