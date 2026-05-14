/**
 * Tela de Cadastro ("Crie seu cofre").
 *
 * Coleta nome, e-mail e senha mestra (com confirmação) e roda uma animação
 * de "selamento" — o cofre encolhe, gira e some — antes de redirecionar
 * para o dashboard.
 *
 * Validações locais:
 *  - Nenhum campo pode ficar vazio.
 *  - As duas senhas mestras precisam coincidir.
 *  - A senha mestra não pode ser classificada como "fraca" pelo
 *    `calcStrength`.
 */
import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { Shield, Lock, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calcStrength } from "@/lib/mockData";

export default function Register() {
  const [, setLocation] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [sealing, setSealing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name || !email || !password) {
      setError("Preencha todos os campos.");
      return;
    }
    if (password !== confirm) {
      setError("As senhas não conferem.");
      return;
    }
    if (calcStrength(password) === "fraca") {
      setError("Sua senha mestra é muito fraca. Use pelo menos 12 caracteres com símbolos.");
      return;
    }
    setSealing(true);
    setTimeout(() => setLocation("/dashboard"), 2400);
  };

  const strength = password ? calcStrength(password) : null;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,_hsl(189_94%_43%/0.12),_transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,_hsl(280_70%_50%/0.08),_transparent_50%)]" />

      <motion.div
        className="relative z-10 w-full max-w-md"
        animate={sealing ? { scale: 0.6, opacity: 0, filter: "blur(20px)" } : { scale: 1, opacity: 1 }}
        transition={{ duration: 1.4, ease: "easeInOut" }}
      >
        <div className="flex flex-col items-center mb-8">
          <motion.div
            className="relative w-32 h-32 mb-6"
            animate={sealing ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
          >
            <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
            <motion.div
              className="absolute inset-2 rounded-full border-2 border-primary/40 border-dashed"
              animate={{ rotate: -360 }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                className="h-14 w-14 rounded-full bg-primary/15 border border-primary/40 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.4)]"
                animate={sealing ? { scale: [1, 1.4, 0.8] } : { scale: [1, 1.05, 1] }}
                transition={sealing ? { duration: 1.2 } : { duration: 3, repeat: Infinity }}
              >
                {sealing ? <Lock className="h-7 w-7 text-primary" /> : <Shield className="h-7 w-7 text-primary" />}
              </motion.div>
            </div>
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight">Crie seu cofre</h1>
          <p className="text-muted-foreground mt-2 text-center">
            Sua senha mestra protege todas as outras. Escolha com cuidado.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" className="bg-secondary/50" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" className="bg-secondary/50" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Senha mestra</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" className="bg-secondary/50" />
            {strength && (
              <div className="flex gap-1 items-center pt-1">
                {(["fraca", "media", "forte", "excelente"] as const).map((lvl, i) => {
                  const idx = ["fraca", "media", "forte", "excelente"].indexOf(strength);
                  const colors = ["bg-destructive", "bg-amber-500", "bg-primary", "bg-emerald-400"];
                  return (
                    <div key={lvl} className={`h-1 flex-1 rounded-full ${i <= idx ? colors[idx] : "bg-secondary"}`} />
                  );
                })}
                <span className="text-xs text-muted-foreground ml-2 capitalize">{strength}</span>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm">Confirme a senha mestra</Label>
            <Input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••••••" className="bg-secondary/50" />
          </div>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <Button type="submit" disabled={sealing} className="w-full mt-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] transition-shadow">
            {sealing ? "Selando seu cofre..." : "Criar cofre"} <ArrowRight className="ml-2 h-4 w-4" />
          </Button>

          <Link href="/" className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mt-4">
            <ArrowLeft className="h-3.5 w-3.5" />
            Já tem um cofre? Entrar
          </Link>
        </form>
      </motion.div>
    </div>
  );
}
