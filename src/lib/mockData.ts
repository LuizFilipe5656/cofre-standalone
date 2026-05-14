/**
 * Camada de dados mock do Cofre.
 *
 * Como o app é totalmente frontend (sem backend), tudo o que o usuário cria,
 * altera ou apaga é mantido em memória e persistido no `localStorage` do
 * navegador. Este arquivo concentra:
 *
 *  - Definições de tipos (Credential, LeakAlert, ActivityEntry).
 *  - Conjuntos iniciais (semente) para popular a tela na primeira visita.
 *  - Funções de leitura/gravação no localStorage.
 *  - Utilitários de domínio (calcStrength, generatePassword, timeAgo,
 *    typeLabel, severityLabel).
 *
 * Para trocar por uma API real basta substituir `loadCredentials` /
 * `saveCredentials` / `loadAlerts` / `saveAlerts` por chamadas HTTP.
 */

/** Tipo da credencial guardada no cofre. */
export type CredentialType = "senha" | "token" | "api_key" | "ssh" | "outro";

/**
 * Representa um item do cofre.
 * `secret` é o valor sigiloso (senha, token, chave) — fica visível somente
 * quando o usuário aciona o botão de revelar na UI.
 */
export interface Credential {
  /** Identificador único gerado localmente. */
  id: string;
  /** Nome amigável ("GitHub", "Gmail Pessoal"). */
  name: string;
  /** Categoria que define o ícone e o rótulo na lista. */
  type: CredentialType;
  /** Login, e-mail, alias ou descrição do contexto da credencial. */
  identifier: string;
  /** Conteúdo sigiloso. */
  secret: string;
  /** URL associada ao serviço, se houver. */
  url?: string;
  /** Anotações livres do usuário. */
  notes?: string;
  /** Força calculada da senha — usada no medidor visual. */
  strength: "fraca" | "media" | "forte" | "excelente";
  /** Marcado como verdadeiro quando aparece em algum vazamento. */
  isLeaked: boolean;
  /** Indica que o mesmo segredo está em outra credencial. */
  isReused: boolean;
  /** Data ISO da última modificação. */
  updatedAt: string;
}

/** Severidade do alerta de vazamento. */
export type AlertSeverity = "critico" | "alto" | "medio" | "baixo";
/** Estado atual do alerta no fluxo de tratamento. */
export type AlertStatus = "ativo" | "resolvido" | "ignorado";

/** Alerta gerado pelo monitoramento de vazamentos. */
export interface LeakAlert {
  id: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  status: AlertStatus;
  source: string;
  affectedCredentialId?: string;
  affectedName: string;
  detectedAt: string;
  recommendation: string;
}

/** Entrada da timeline de atividade recente exibida no dashboard. */
export interface ActivityEntry {
  id: string;
  type: "scan" | "create" | "update" | "delete" | "leak" | "login";
  message: string;
  timestamp: string;
}

/** Gera um id curto e legível para uso interno (não criptográfico). */
const ID = () => Math.random().toString(36).slice(2, 11);

/**
 * Conjunto inicial de credenciais usado para popular o cofre na primeira
 * vez que o usuário abre a aplicação. Contém exemplos diversos (senhas
 * fracas, fortes, vazadas, reutilizadas) para ilustrar todos os estados
 * que a interface sabe representar.
 */
export const initialCredentials: Credential[] = [
  {
    id: ID(),
    name: "GitHub",
    type: "senha",
    identifier: "marina.dev@gmail.com",
    secret: "Tr0ub4dor&3-Hunter",
    url: "https://github.com",
    strength: "excelente",
    isLeaked: false,
    isReused: false,
    updatedAt: "2026-04-12T10:23:00Z",
  },
  {
    id: ID(),
    name: "Gmail Pessoal",
    type: "senha",
    identifier: "marina.dev@gmail.com",
    secret: "marina2020",
    url: "https://mail.google.com",
    strength: "fraca",
    isLeaked: true,
    isReused: true,
    updatedAt: "2025-09-04T08:11:00Z",
  },
  {
    id: ID(),
    name: "Figma",
    type: "senha",
    identifier: "marina@studio.io",
    secret: "F1gm@-Design#2025",
    url: "https://figma.com",
    strength: "forte",
    isLeaked: false,
    isReused: false,
    updatedAt: "2026-03-28T14:55:00Z",
  },
  {
    id: ID(),
    name: "AWS Console",
    type: "senha",
    identifier: "root@studio-prod",
    secret: "kP9!mZ2qLx#7vBn$Rt4",
    url: "https://aws.amazon.com",
    strength: "excelente",
    isLeaked: false,
    isReused: false,
    updatedAt: "2026-04-20T09:00:00Z",
  },
  {
    id: ID(),
    name: "Stripe Dashboard",
    type: "senha",
    identifier: "billing@studio.io",
    secret: "Stripe!Pay-2024",
    url: "https://stripe.com",
    strength: "media",
    isLeaked: false,
    isReused: false,
    updatedAt: "2026-02-11T16:30:00Z",
  },
  {
    id: ID(),
    name: "OpenAI API",
    type: "api_key",
    identifier: "Production",
    secret: "sk-proj-7Kx9mQvL2pNwR4tYzB8cFhJ6dVgXaSeUiOpQrTyAjKlMnBvCx",
    strength: "excelente",
    isLeaked: true,
    isReused: false,
    updatedAt: "2026-04-15T11:42:00Z",
  },
  {
    id: ID(),
    name: "Vercel Token",
    type: "token",
    identifier: "Deploy CI",
    secret: "vrc_8KxLm2N9pQrT4vB7cF3jHd6gXa1SeUw",
    strength: "excelente",
    isLeaked: false,
    isReused: false,
    updatedAt: "2026-04-22T13:15:00Z",
  },
  {
    id: ID(),
    name: "Supabase Anon Key",
    type: "api_key",
    identifier: "studio-prod",
    secret: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiIsImlhdCI6MTcxMjM0NTY3OH0",
    strength: "excelente",
    isLeaked: false,
    isReused: false,
    updatedAt: "2026-01-05T07:50:00Z",
  },
  {
    id: ID(),
    name: "Servidor Production",
    type: "ssh",
    identifier: "marina@198.51.100.42",
    secret: "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBxK9pLm2Nq7Rt4vYzB8cFhJ6dVgXaSeUiOpQrTyAj",
    strength: "excelente",
    isLeaked: false,
    isReused: false,
    updatedAt: "2026-04-01T18:20:00Z",
  },
  {
    id: ID(),
    name: "PostgreSQL Production",
    type: "outro",
    identifier: "Connection String",
    secret: "postgresql://admin:Sup3r-S3cret!@db.studio.io:5432/main",
    strength: "forte",
    isLeaked: false,
    isReused: false,
    updatedAt: "2026-03-15T12:00:00Z",
  },
  {
    id: ID(),
    name: "LinkedIn",
    type: "senha",
    identifier: "marina.santos@outlook.com",
    secret: "marina2020",
    url: "https://linkedin.com",
    strength: "fraca",
    isLeaked: true,
    isReused: true,
    updatedAt: "2024-11-02T20:00:00Z",
  },
  {
    id: ID(),
    name: "Notion Workspace",
    type: "senha",
    identifier: "marina@studio.io",
    secret: "Notion#Studio-2025!",
    url: "https://notion.so",
    strength: "forte",
    isLeaked: false,
    isReused: false,
    updatedAt: "2026-02-28T10:30:00Z",
  },
  {
    id: ID(),
    name: "Cloudflare API",
    type: "token",
    identifier: "DNS Edit",
    secret: "cf_2Ka7Mn9PqR3vXz5BcF8jHd6gYa1UeWmOpQrTyAjKlNbVcXz",
    strength: "excelente",
    isLeaked: false,
    isReused: false,
    updatedAt: "2026-04-25T14:00:00Z",
  },
  {
    id: ID(),
    name: "Discord",
    type: "senha",
    identifier: "marina#4521",
    secret: "DiscordPass123",
    url: "https://discord.com",
    strength: "media",
    isLeaked: false,
    isReused: false,
    updatedAt: "2025-12-10T22:45:00Z",
  },
];

/** Conjunto inicial de alertas exibidos na página de monitoramento. */
export const initialAlerts: LeakAlert[] = [
  {
    id: ID(),
    title: "Senha do LinkedIn comprometida",
    description: "Sua senha apareceu no vazamento Collection #1 contendo mais de 770 milhões de credenciais.",
    severity: "critico",
    status: "ativo",
    source: "Have I Been Pwned",
    affectedName: "LinkedIn",
    detectedAt: "2026-04-26T08:12:00Z",
    recommendation: "Trocar a senha imediatamente e ativar autenticação de dois fatores.",
  },
  {
    id: ID(),
    title: "Token OpenAI exposto em repositório público",
    description: "Sua chave da API OpenAI foi detectada em commit público no GitHub há 3 horas.",
    severity: "critico",
    status: "ativo",
    source: "GitHub Public Scanner",
    affectedName: "OpenAI API",
    detectedAt: "2026-04-28T05:33:00Z",
    recommendation: "Revogar o token agora e gerar uma nova chave no dashboard da OpenAI.",
  },
  {
    id: ID(),
    title: "Email encontrado em base vazada",
    description: "Seu email principal apareceu em um vazamento da Adobe de 2023 contendo 153 milhões de registros.",
    severity: "alto",
    status: "ativo",
    source: "Have I Been Pwned",
    affectedName: "Gmail Pessoal",
    detectedAt: "2026-04-22T19:45:00Z",
    recommendation: "Trocar a senha do Gmail e revisar contas que usam o mesmo email.",
  },
  {
    id: ID(),
    title: "Senha reutilizada detectada",
    description: "A mesma senha está sendo usada em LinkedIn e Gmail Pessoal. Reutilização aumenta o risco.",
    severity: "medio",
    status: "ativo",
    source: "Análise interna",
    affectedName: "LinkedIn / Gmail",
    detectedAt: "2026-04-20T11:30:00Z",
    recommendation: "Use o gerador para criar senhas únicas para cada conta.",
  },
  {
    id: ID(),
    title: "Domínio Discord em base de phishing",
    description: "Foi detectada atividade suspeita relacionada à credencial do Discord.",
    severity: "baixo",
    status: "resolvido",
    source: "Dark Web Monitor",
    affectedName: "Discord",
    detectedAt: "2026-04-10T14:20:00Z",
    recommendation: "Monitorar acessos suspeitos.",
  },
];

/** Linha do tempo de atividade recente exibida no dashboard. */
export const initialActivity: ActivityEntry[] = [
  { id: ID(), type: "scan", message: "Verificação automática de vazamentos concluída", timestamp: "2026-04-28T07:48:00Z" },
  { id: ID(), type: "leak", message: "Novo vazamento detectado: OpenAI API", timestamp: "2026-04-28T05:33:00Z" },
  { id: ID(), type: "update", message: "Senha atualizada: Cloudflare API", timestamp: "2026-04-25T14:00:00Z" },
  { id: ID(), type: "create", message: "Nova credencial adicionada: Vercel Token", timestamp: "2026-04-22T13:15:00Z" },
  { id: ID(), type: "leak", message: "Vazamento detectado: LinkedIn (Collection #1)", timestamp: "2026-04-26T08:12:00Z" },
  { id: ID(), type: "scan", message: "Varredura semanal completa", timestamp: "2026-04-21T03:00:00Z" },
  { id: ID(), type: "login", message: "Sessão iniciada de São Paulo, BR", timestamp: "2026-04-28T07:45:00Z" },
];

/**
 * Série temporal usada pelo gráfico de evolução da pontuação de segurança
 * no dashboard. Cada ponto representa um snapshot em uma data específica.
 */
export const securityTrend = [
  { day: "30/03", score: 62 },
  { day: "03/04", score: 64 },
  { day: "07/04", score: 68 },
  { day: "11/04", score: 71 },
  { day: "15/04", score: 70 },
  { day: "19/04", score: 75 },
  { day: "23/04", score: 78 },
  { day: "26/04", score: 73 },
  { day: "28/04", score: 78 },
];

// Chaves usadas no localStorage. Mudar a versão (.v1) força um reset.
const STORAGE_KEY = "cofre.credentials.v1";
const ALERTS_KEY = "cofre.alerts.v1";

/**
 * Carrega as credenciais do localStorage; se ainda não existirem, retorna o
 * conjunto inicial (semente) com 14 itens de exemplo.
 */
export function loadCredentials(): Credential[] {
  if (typeof window === "undefined") return initialCredentials;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialCredentials;
    return JSON.parse(raw) as Credential[];
  } catch {
    return initialCredentials;
  }
}

/** Persiste a lista completa de credenciais no localStorage. */
export function saveCredentials(creds: Credential[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(creds));
}

/** Carrega os alertas do localStorage ou devolve o conjunto inicial. */
export function loadAlerts(): LeakAlert[] {
  if (typeof window === "undefined") return initialAlerts;
  try {
    const raw = localStorage.getItem(ALERTS_KEY);
    if (!raw) return initialAlerts;
    return JSON.parse(raw) as LeakAlert[];
  } catch {
    return initialAlerts;
  }
}

/** Persiste a lista completa de alertas no localStorage. */
export function saveAlerts(alerts: LeakAlert[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
}

/** Helper público para criar novos ids quando uma página adiciona itens. */
export function newId() {
  return ID();
}

/**
 * Heurística simples de força de senha. Soma pontos por:
 *  - tamanho mínimo (8) e tamanho confortável (14);
 *  - presença simultânea de letras minúsculas e maiúsculas;
 *  - presença de dígitos;
 *  - presença de símbolos.
 * Devolve um rótulo de 4 níveis usado no medidor visual.
 */
export function calcStrength(password: string): Credential["strength"] {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 14) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  if (score <= 1) return "fraca";
  if (score === 2) return "media";
  if (score === 3 || score === 4) return "forte";
  return "excelente";
}

/**
 * Gera uma senha aleatória do tamanho pedido, podendo ligar/desligar
 * conjuntos de caracteres. Quando disponível, usa `crypto.getRandomValues`
 * (criptograficamente seguro); cai para `Math.random` em ambientes que não
 * tenham a API.
 */
export function generatePassword(length = 20, opts = { upper: true, lower: true, digits: true, symbols: true }) {
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const digits = "0123456789";
  const symbols = "!@#$%^&*()-_=+[]{}<>?";
  let pool = "";
  if (opts.lower) pool += lower;
  if (opts.upper) pool += upper;
  if (opts.digits) pool += digits;
  if (opts.symbols) pool += symbols;
  if (!pool) pool = lower + upper + digits;
  let out = "";
  const cryptoObj = typeof window !== "undefined" ? window.crypto : undefined;
  for (let i = 0; i < length; i++) {
    if (cryptoObj) {
      const arr = new Uint32Array(1);
      cryptoObj.getRandomValues(arr);
      out += pool[arr[0] % pool.length];
    } else {
      out += pool[Math.floor(Math.random() * pool.length)];
    }
  }
  return out;
}

/**
 * Converte uma data ISO em uma frase relativa em português:
 *  "agora mesmo", "há 5 min", "há 3h", "há 2d" ou data formatada pt-BR.
 */
export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.max(0, now - then);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const week = 7 * day;
  if (diff < minute) return "agora mesmo";
  if (diff < hour) return `há ${Math.floor(diff / minute)} min`;
  if (diff < day) return `há ${Math.floor(diff / hour)}h`;
  if (diff < week) return `há ${Math.floor(diff / day)}d`;
  return new Date(iso).toLocaleDateString("pt-BR");
}

/** Rótulo amigável (com acentuação correta) para o tipo da credencial. */
export function typeLabel(t: CredentialType): string {
  switch (t) {
    case "senha": return "Senha";
    case "token": return "Token";
    case "api_key": return "Chave API";
    case "ssh": return "Chave SSH";
    case "outro": return "Outro";
  }
}

/** Rótulo amigável (com acentuação correta) para a severidade do alerta. */
export function severityLabel(s: AlertSeverity): string {
  switch (s) {
    case "critico": return "Crítico";
    case "alto": return "Alto";
    case "medio": return "Médio";
    case "baixo": return "Baixo";
  }
}
