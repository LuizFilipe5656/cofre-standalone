/**
 * Página "Meu Cofre" — gestão de credenciais.
 *
 * Funcionalidades principais:
 *  - Busca por nome, identificador ou URL.
 *  - Filtro por tipo (senha, token, chave API, SSH, outro).
 *  - CRUD completo (criar, editar, excluir) via diálogo modal.
 *  - Botão de revelar/ocultar a senha de cada item.
 *  - Botão de copiar para a área de transferência (com toast de confirmação).
 *  - Medidor visual de força calculado dinamicamente conforme o usuário digita.
 *  - Gerador embutido de senhas fortes.
 *  - Persistência automática no localStorage.
 */
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  KeyRound,
  Search,
  Plus,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Pencil,
  ShieldAlert,
  Sparkles,
  Globe,
  Terminal,
  Lock,
  Database,
  Key as KeyIcon,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Credential,
  CredentialType,
  calcStrength,
  generatePassword,
  loadCredentials,
  newId,
  saveCredentials,
  timeAgo,
  typeLabel,
} from "@/lib/mockData";

const typeIcon = (t: CredentialType) => {
  switch (t) {
    case "senha": return Lock;
    case "token": return Terminal;
    case "api_key": return KeyIcon;
    case "ssh": return Globe;
    case "outro": return Database;
  }
};

const strengthColor = (s: Credential["strength"]) => {
  switch (s) {
    case "fraca": return "bg-destructive";
    case "media": return "bg-amber-500";
    case "forte": return "bg-primary";
    case "excelente": return "bg-emerald-400";
  }
};

const strengthLabel = (s: Credential["strength"]) => {
  switch (s) {
    case "fraca": return "Fraca";
    case "media": return "Média";
    case "forte": return "Forte";
    case "excelente": return "Excelente";
  }
};

function StrengthBar({ strength }: { strength: Credential["strength"] }) {
  const levels: Credential["strength"][] = ["fraca", "media", "forte", "excelente"];
  const current = levels.indexOf(strength);
  return (
    <div className="flex gap-1 items-center">
      {levels.map((_, i) => (
        <div
          key={i}
          className={`h-1.5 w-6 rounded-full transition-colors ${i <= current ? strengthColor(strength) : "bg-secondary"}`}
        />
      ))}
      <span className="text-xs text-muted-foreground ml-2">{strengthLabel(strength)}</span>
    </div>
  );
}

function MaskedSecret({ secret }: { secret: string }) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      toast.success("Copiado para a área de transferência");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  return (
    <div className="flex items-center gap-2 group">
      <div className="relative flex-1 min-w-0">
        <div
          className={`font-mono text-sm truncate transition-all ${visible ? "blur-0 text-foreground" : "blur-sm text-muted-foreground select-none"}`}
        >
          {visible ? secret : "•".repeat(Math.min(secret.length, 24))}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0"
        onClick={(e) => { e.stopPropagation(); setVisible((v) => !v); }}
      >
        {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0"
        onClick={(e) => { e.stopPropagation(); onCopy(); }}
      >
        {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
      </Button>
    </div>
  );
}

function PasswordGeneratorPanel({ onUse }: { onUse: (pwd: string) => void }) {
  const [length, setLength] = useState(20);
  const [upper, setUpper] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [pwd, setPwd] = useState(() => generatePassword(20));

  const regen = () => setPwd(generatePassword(length, { upper, lower: true, digits, symbols }));

  useEffect(() => { regen(); /* eslint-disable-next-line */ }, [length, upper, digits, symbols]);

  return (
    <div className="rounded-lg border border-border bg-secondary/30 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="h-4 w-4 text-primary" />
          Gerador de senhas
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={regen}>Gerar nova</Button>
      </div>
      <div className="font-mono text-sm break-all rounded-md bg-background border border-border p-3 text-foreground">{pwd}</div>
      <StrengthBar strength={calcStrength(pwd)} />
      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>Comprimento</span><span>{length}</span>
          </div>
          <Slider min={8} max={48} step={1} value={[length]} onValueChange={(v) => setLength(v[0]!)} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <label className="flex items-center justify-between gap-2 text-xs rounded-md border border-border bg-background/50 px-3 py-2">
            <span>Maiúsculas</span>
            <Switch checked={upper} onCheckedChange={setUpper} />
          </label>
          <label className="flex items-center justify-between gap-2 text-xs rounded-md border border-border bg-background/50 px-3 py-2">
            <span>Números</span>
            <Switch checked={digits} onCheckedChange={setDigits} />
          </label>
          <label className="flex items-center justify-between gap-2 text-xs rounded-md border border-border bg-background/50 px-3 py-2">
            <span>Símbolos</span>
            <Switch checked={symbols} onCheckedChange={setSymbols} />
          </label>
        </div>
      </div>
      <Button type="button" className="w-full" onClick={() => onUse(pwd)}>Usar esta senha</Button>
    </div>
  );
}

export default function Credentials() {
  const [items, setItems] = useState<Credential[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CredentialType | "todos">("todos");
  const [editing, setEditing] = useState<Credential | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    setItems(loadCredentials());
  }, []);

  const filtered = useMemo(() => {
    return items.filter((c) => {
      const matchesType = filter === "todos" || c.type === filter;
      const q = query.trim().toLowerCase();
      const matchesQuery = !q ||
        c.name.toLowerCase().includes(q) ||
        c.identifier.toLowerCase().includes(q) ||
        (c.url ?? "").toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [items, query, filter]);

  const persist = (next: Credential[]) => {
    setItems(next);
    saveCredentials(next);
  };

  const handleDelete = (id: string) => {
    persist(items.filter((c) => c.id !== id));
    toast.success("Credencial removida do cofre");
    setEditing(null);
  };

  const handleSave = (cred: Credential) => {
    const exists = items.some((c) => c.id === cred.id);
    const next = exists ? items.map((c) => c.id === cred.id ? cred : c) : [cred, ...items];
    persist(next);
    toast.success(exists ? "Credencial atualizada" : "Credencial salva no cofre");
    setEditing(null);
    setCreating(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meu Cofre</h1>
          <p className="text-muted-foreground mt-1">
            {items.length} credenciais armazenadas e criptografadas
          </p>
        </div>
        <Button onClick={() => setCreating(true)} className="gap-2 shadow-[0_0_20px_rgba(6,182,212,0.25)]">
          <Plus className="h-4 w-4" />
          Adicionar credencial
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, usuário ou domínio..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9 bg-secondary/40 border-border"
          />
        </div>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
          <TabsList className="bg-secondary/40">
            <TabsTrigger value="todos">Todos</TabsTrigger>
            <TabsTrigger value="senha">Senhas</TabsTrigger>
            <TabsTrigger value="token">Tokens</TabsTrigger>
            <TabsTrigger value="api_key">API</TabsTrigger>
            <TabsTrigger value="ssh">SSH</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {filtered.length === 0 ? (
        <Card className="bg-card/60 border-dashed border-border p-12 text-center">
          <Lock className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Nenhuma credencial encontrada com esses filtros.</p>
        </Card>
      ) : (
        <motion.div layout className="grid gap-3">
          <AnimatePresence>
            {filtered.map((c, idx) => {
              const Icon = typeIcon(c.type);
              return (
                <motion.div
                  key={c.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: Math.min(idx * 0.03, 0.3), duration: 0.3 }}
                >
                  <Card
                    className="group bg-card/70 border-border hover:border-primary/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.08)] transition-all cursor-pointer"
                    onClick={() => setEditing(c)}
                  >
                    <div className="p-4 flex items-center gap-4">
                      <div className="h-11 w-11 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold truncate">{c.name}</h3>
                          <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
                            {typeLabel(c.type)}
                          </Badge>
                          {c.isLeaked && (
                            <Badge className="bg-destructive/15 text-destructive border-destructive/30 gap-1">
                              <ShieldAlert className="h-3 w-3" />
                              Vazado
                            </Badge>
                          )}
                          {c.isReused && (
                            <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30">
                              Reutilizada
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">{c.identifier}</p>
                      </div>
                      <div className="hidden md:block w-64">
                        <MaskedSecret secret={c.secret} />
                      </div>
                      <div className="hidden md:block w-32">
                        <StrengthBar strength={c.strength} />
                      </div>
                      <div className="hidden lg:block text-xs text-muted-foreground w-24 text-right">
                        {timeAgo(c.updatedAt)}
                      </div>
                    </div>
                    <div className="md:hidden px-4 pb-4 space-y-2">
                      <MaskedSecret secret={c.secret} />
                      <StrengthBar strength={c.strength} />
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      <CredentialEditor
        open={creating || !!editing}
        existing={editing}
        onClose={() => { setEditing(null); setCreating(false); }}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </motion.div>
  );
}

function CredentialEditor({
  open,
  existing,
  onClose,
  onSave,
  onDelete,
}: {
  open: boolean;
  existing: Credential | null;
  onClose: () => void;
  onSave: (c: Credential) => void;
  onDelete: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [type, setType] = useState<CredentialType>("senha");
  const [identifier, setIdentifier] = useState("");
  const [secret, setSecret] = useState("");
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [showGen, setShowGen] = useState(false);

  useEffect(() => {
    if (open) {
      setName(existing?.name ?? "");
      setType(existing?.type ?? "senha");
      setIdentifier(existing?.identifier ?? "");
      setSecret(existing?.secret ?? "");
      setUrl(existing?.url ?? "");
      setNotes(existing?.notes ?? "");
      setShowGen(false);
    }
  }, [open, existing]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !secret.trim()) {
      toast.error("Nome e segredo são obrigatórios");
      return;
    }
    const next: Credential = {
      id: existing?.id ?? newId(),
      name: name.trim(),
      type,
      identifier: identifier.trim(),
      secret,
      url: url.trim() || undefined,
      notes: notes.trim() || undefined,
      strength: calcStrength(secret),
      isLeaked: existing?.isLeaked ?? false,
      isReused: existing?.isReused ?? false,
      updatedAt: new Date().toISOString(),
    };
    onSave(next);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-primary" />
            {existing ? "Editar credencial" : "Nova credencial"}
          </DialogTitle>
          <DialogDescription>
            {existing ? "Atualize os dados desta credencial." : "Adicione uma nova entrada criptografada ao cofre."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: GitHub" />
            </div>
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={type} onValueChange={(v) => setType(v as CredentialType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="senha">Senha</SelectItem>
                  <SelectItem value="token">Token</SelectItem>
                  <SelectItem value="api_key">Chave API</SelectItem>
                  <SelectItem value="ssh">Chave SSH</SelectItem>
                  <SelectItem value="outro">Outro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Usuário / Identificador</Label>
            <Input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="seu@email.com" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Segredo</Label>
              <Button type="button" size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => setShowGen((s) => !s)}>
                <Sparkles className="h-3 w-3" />
                {showGen ? "Fechar gerador" : "Gerar"}
              </Button>
            </div>
            <Textarea
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="Cole ou digite o segredo..."
              className="font-mono text-sm min-h-[80px]"
            />
            {secret && <StrengthBar strength={calcStrength(secret)} />}
          </div>

          {showGen && (
            <PasswordGeneratorPanel onUse={(p) => { setSecret(p); setShowGen(false); toast.success("Senha gerada e aplicada"); }} />
          )}

          <div className="space-y-2">
            <Label>URL (opcional)</Label>
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
          </div>

          <div className="space-y-2">
            <Label>Notas (opcional)</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anotações privadas..." />
          </div>

          <DialogFooter className="flex-col-reverse sm:flex-row gap-2">
            {existing && (
              <Button type="button" variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-2 mr-auto" onClick={() => onDelete(existing.id)}>
                <Trash2 className="h-4 w-4" />
                Excluir
              </Button>
            )}
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="gap-2">
              <Pencil className="h-4 w-4" />
              {existing ? "Salvar alterações" : "Adicionar ao cofre"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
