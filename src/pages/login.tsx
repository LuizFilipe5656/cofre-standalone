/**
 * Tela de Login.
 *
 * Esta é a porta de entrada visual do app. Apresenta uma porta de cofre 3D
 * desenhada com Tailwind + framer-motion que roda uma animação cinematográfica
 * em quatro fases quando o usuário envia o formulário:
 *
 *   1. `idle`     — porta parada com pulsos suaves e parafusos brilhando.
 *   2. `spinning` — o disco interno gira como uma combinação sendo digitada.
 *   3. `opening`  — a porta gira no eixo Y (perspectiva), parafusos somem
 *                   e uma luz cyan surge do centro.
 *   4. `flash`    — flash branco/cyan cobre a tela inteira e leva ao
 *                   /dashboard.
 *
 * Como o app é demo, qualquer combinação não vazia de email + senha
 * desbloqueia o cofre.
 */
import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const BOLT_COUNT = 8;

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phase, setPhase] = useState<"idle" | "spinning" | "opening" | "flash">("idle");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || phase !== "idle") return;

    setPhase("spinning");
    setTimeout(() => setPhase("opening"), 1100);
    setTimeout(() => setPhase("flash"), 2100);
    setTimeout(() => setLocation("/dashboard"), 2900);
  };

  const isUnlocking = phase !== "idle";

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      <BackgroundLayer />

      <div className="relative z-10 w-full max-w-md mx-auto p-6">
        <AnimatePresence mode="wait">
          {!isUnlocking && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20, transition: { duration: 0.4 } }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center"
            >
              <VaultDoor phase={phase} />
              <div className="text-center mt-8 mb-6">
                <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-b from-foreground to-foreground/70 bg-clip-text">
                  Acesso ao Cofre
                </h1>
                <p className="text-muted-foreground mt-2">Suas credenciais seguras e criptografadas</p>
              </div>

              <form onSubmit={handleLogin} className="w-full space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-secondary/40 border-border focus-visible:ring-primary"
                    autoComplete="email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Senha mestra</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-secondary/40 border-border focus-visible:ring-primary"
                    autoComplete="current-password"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full mt-2 shadow-[0_0_25px_rgba(6,182,212,0.35)] hover:shadow-[0_0_40px_rgba(6,182,212,0.55)] transition-shadow"
                >
                  Desbloquear cofre
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>

                <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center pt-2">
                  <Sparkles className="h-3 w-3 text-primary/70" />
                  Demonstração — qualquer email e senha desbloqueiam
                </div>

                <p className="text-center text-sm text-muted-foreground pt-2">
                  Ainda não tem um cofre?{" "}
                  <Link href="/register" className="text-primary hover:underline font-medium">
                    Criar conta
                  </Link>
                </p>
              </form>
            </motion.div>
          )}

          {isUnlocking && (
            <motion.div
              key="vault"
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center"
            >
              <VaultDoor phase={phase} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {phase === "flash" && (
          <motion.div
            key="flash"
            className="absolute inset-0 bg-primary z-50 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function BackgroundLayer() {
  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_hsl(189_94%_43%/0.18),_transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,_hsl(280_70%_50%/0.10),_transparent_50%)]" />
      <div className="absolute inset-0 opacity-[0.04]" style={{
        backgroundImage:
          "linear-gradient(hsl(0 0% 100%/0.6) 1px, transparent 1px), linear-gradient(90deg, hsl(0 0% 100%/0.6) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }} />
      {[...Array(18)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute h-1 w-1 rounded-full bg-primary/40"
          initial={{ x: `${(i * 53) % 100}%`, y: `${(i * 31) % 100}%`, opacity: 0 }}
          animate={{ y: ["0%", "100%"], opacity: [0, 0.8, 0] }}
          transition={{ duration: 8 + (i % 6), repeat: Infinity, delay: i * 0.4, ease: "linear" }}
          style={{ left: `${(i * 53) % 100}%` }}
        />
      ))}
    </>
  );
}

function VaultDoor({ phase }: { phase: "idle" | "spinning" | "opening" | "flash" }) {
  const isSpinning = phase === "spinning" || phase === "opening" || phase === "flash";
  const isOpening = phase === "opening" || phase === "flash";

  return (
    <div
      className="relative"
      style={{ perspective: 1000, width: 220, height: 220 }}
    >
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(circle, hsl(189 94% 43% / 0.4), transparent 70%)",
          filter: "blur(20px)",
        }}
        animate={{ scale: isOpening ? [1, 2.4] : [1, 1.15, 1] }}
        transition={isOpening ? { duration: 0.8 } : { duration: 3, repeat: Infinity }}
      />

      <motion.div
        className="absolute inset-0 rounded-full origin-left"
        style={{ transformStyle: "preserve-3d" }}
        animate={
          isOpening
            ? { rotateY: -110 }
            : { rotateY: 0 }
        }
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-secondary to-card border-2 border-border shadow-[inset_0_0_30px_rgba(0,0,0,0.5),0_10px_40px_rgba(0,0,0,0.6)]">
          <motion.div
            className="absolute inset-0 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
          >
            {[...Array(BOLT_COUNT)].map((_, i) => {
              const angle = (i * 360) / BOLT_COUNT;
              return (
                <motion.div
                  key={i}
                  className="absolute top-1/2 left-1/2 h-3 w-3 -ml-1.5 -mt-1.5 rounded-full bg-primary/60 border border-primary shadow-[0_0_8px_rgba(6,182,212,0.6)]"
                  style={{
                    transform: `rotate(${angle}deg) translateY(-92px)`,
                  }}
                  animate={
                    isOpening
                      ? { scale: [1, 0], opacity: [1, 0] }
                      : { opacity: [0.6, 1, 0.6] }
                  }
                  transition={
                    isOpening
                      ? { duration: 0.4, delay: i * 0.04 }
                      : { duration: 2, repeat: Infinity, delay: i * 0.1 }
                  }
                />
              );
            })}
          </motion.div>

          <motion.div
            className="absolute inset-6 rounded-full border-2 border-border"
            animate={{ rotate: isSpinning ? -720 : 0 }}
            transition={{ duration: isSpinning ? 1.4 : 0, ease: "easeInOut" }}
          >
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-card to-background shadow-[inset_0_0_20px_rgba(0,0,0,0.6)]">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2 h-2 w-0.5 -ml-px -mt-1 bg-muted-foreground/40"
                  style={{ transform: `rotate(${i * 30}deg) translateY(-72px)` }}
                />
              ))}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-1 bg-primary rounded-full shadow-[0_0_12px_rgba(6,182,212,0.8)]" />
            </div>
          </motion.div>

          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-16 w-16 rounded-full bg-primary/15 border border-primary/50 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.4)]"
            animate={{ scale: [1, 1.08, 1], boxShadow: [
              "0 0 30px rgba(6,182,212,0.4)",
              "0 0 50px rgba(6,182,212,0.7)",
              "0 0 30px rgba(6,182,212,0.4)",
            ] }}
            transition={{ duration: 2.4, repeat: Infinity }}
          >
            <Shield className="h-7 w-7 text-primary" />
          </motion.div>
        </div>

        <div
          className="absolute inset-0 rounded-full"
          style={{
            transform: "rotateY(180deg) translateZ(-2px)",
            background: "radial-gradient(circle, hsl(189 94% 43% / 0.6), hsl(240 10% 4%))",
          }}
        />
      </motion.div>

      {isOpening && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{
            background: "radial-gradient(circle, hsl(189 94% 80%), hsl(189 94% 43% / 0.3) 60%, transparent 80%)",
          }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: [0, 1, 1], scale: [0.6, 1.2, 1.6] }}
          transition={{ duration: 0.9, delay: 0.2 }}
        />
      )}
    </div>
  );
}
