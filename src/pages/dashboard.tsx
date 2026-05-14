/**
 * Página do Dashboard (Visão Geral de Segurança).
 *
 * Reúne em um único painel:
 *  - Um anel animado com a pontuação de segurança calculada a partir das
 *    credenciais e alertas atuais (penaliza senhas fracas, reutilizadas,
 *    vazadas e alertas ativos).
 *  - Um gráfico de área (recharts) com a evolução nos últimos 30 dias.
 *  - Quatro cartões com estatísticas-chave (total, fracas, reutilizadas,
 *    vazadas) com cores dinâmicas (verde/âmbar/vermelho).
 *  - Lista dos alertas ativos mais relevantes e timeline de atividade.
 *  - Card de recomendação inteligente que muda conforme o estado do cofre.
 */
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  ShieldCheck,
  AlertTriangle,
  KeyRound,
  Activity,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  ShieldAlert,
  Clock,
  Plus,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Credential,
  LeakAlert,
  initialActivity,
  loadAlerts,
  loadCredentials,
  securityTrend,
  severityLabel,
  timeAgo,
} from "@/lib/mockData";

export default function Dashboard() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [alerts, setAlerts] = useState<LeakAlert[]>([]);

  useEffect(() => {
    setCredentials(loadCredentials());
    setAlerts(loadAlerts());
  }, []);

  const stats = useMemo(() => {
    const total = credentials.length;
    const weak = credentials.filter((c) => c.strength === "fraca").length;
    const reused = credentials.filter((c) => c.isReused).length;
    const leaked = credentials.filter((c) => c.isLeaked).length;
    const activeAlerts = alerts.filter((a) => a.status === "ativo").length;
    let score = 100;
    score -= weak * 8;
    score -= reused * 5;
    score -= leaked * 12;
    score -= activeAlerts * 4;
    score = Math.max(20, Math.min(100, score));
    return { total, weak, reused, leaked, activeAlerts, score };
  }, [credentials, alerts]);

  const scoreLabel =
    stats.score >= 85 ? "Excelente" :
    stats.score >= 70 ? "Bom" :
    stats.score >= 50 ? "Atenção" : "Crítico";

  const scoreColor =
    stats.score >= 85 ? "hsl(151 60% 50%)" :
    stats.score >= 70 ? "hsl(189 94% 50%)" :
    stats.score >= 50 ? "hsl(38 92% 55%)" : "hsl(0 84% 60%)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Visão Geral de Segurança</h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            Última verificação há 12 minutos
          </p>
        </div>
        <Link href="/credentials">
          <Button className="gap-2 shadow-[0_0_20px_rgba(6,182,212,0.25)]">
            <Plus className="h-4 w-4" />
            Adicionar credencial
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="bg-gradient-to-br from-card via-card to-primary/10 border-border lg:col-span-1 overflow-hidden">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Pontuação de segurança</p>
            <ScoreRing value={stats.score} color={scoreColor} />
            <p className="text-sm font-medium mt-3" style={{ color: scoreColor }}>{scoreLabel}</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-[200px]">
              Calculada com base em vazamentos, reutilização e força das senhas.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border lg:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Evolução nos últimos 30 dias
              </CardTitle>
              <Badge variant="outline" className="text-xs">+16 pts</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-48 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={securityTrend} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(189 94% 50%)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="hsl(189 94% 50%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(240 10% 15%)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" stroke="hsl(240 5% 65%)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(240 5% 65%)" fontSize={11} tickLine={false} axisLine={false} domain={[40, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(240 10% 6%)",
                      border: "1px solid hsl(240 10% 15%)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    labelStyle={{ color: "hsl(0 0% 98%)" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(189 94% 50%)"
                    strokeWidth={2}
                    fill="url(#scoreGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={KeyRound}
          label="Credenciais"
          value={stats.total}
          hint="Total armazenado"
          tone="primary"
        />
        <StatCard
          icon={AlertTriangle}
          label="Senhas fracas"
          value={stats.weak}
          hint="Recomendado atualizar"
          tone="warn"
        />
        <StatCard
          icon={RefreshCw}
          label="Reutilizadas"
          value={stats.reused}
          hint="Use senhas únicas"
          tone="warn"
        />
        <StatCard
          icon={ShieldAlert}
          label="Vazadas"
          value={stats.leaked}
          hint={stats.leaked > 0 ? "Ação requerida" : "Tudo seguro"}
          tone={stats.leaked > 0 ? "danger" : "good"}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="bg-card border-border lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-destructive" />
                Alertas que precisam de atenção
              </CardTitle>
              <Link href="/alerts" className="text-xs text-primary hover:underline flex items-center gap-1">
                Ver todos <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.filter((a) => a.status === "ativo").slice(0, 3).map((alert) => (
              <div key={alert.id} className="flex items-start gap-3 rounded-lg border border-border bg-secondary/20 p-3">
                <div className={`h-9 w-9 rounded-md flex items-center justify-center shrink-0 ${
                  alert.severity === "critico" ? "bg-destructive/15 text-destructive" :
                  alert.severity === "alto" ? "bg-orange-500/15 text-orange-400" :
                  alert.severity === "medio" ? "bg-amber-500/15 text-amber-400" :
                  "bg-sky-500/15 text-sky-400"
                }`}>
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm truncate">{alert.title}</p>
                    <Badge variant="outline" className="text-[10px] uppercase">
                      {severityLabel(alert.severity)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{alert.description}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{timeAgo(alert.detectedAt)}</span>
              </div>
            ))}
            {alerts.filter((a) => a.status === "ativo").length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">
                <ShieldCheck className="h-8 w-8 text-primary mx-auto mb-2" />
                Nenhum alerta ativo. Você está seguro.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Atividade recente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {initialActivity.slice(0, 6).map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 text-sm">
                  <div className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${
                    entry.type === "leak" ? "bg-destructive" :
                    entry.type === "scan" ? "bg-primary" :
                    "bg-muted-foreground"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground/90">{entry.message}</p>
                    <p className="text-[10px] text-muted-foreground">{timeAgo(entry.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-to-br from-primary/10 via-card to-card border-primary/20">
        <CardContent className="p-6 flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold">Recomendação inteligente</p>
              <p className="text-sm text-muted-foreground">
                {stats.leaked > 0
                  ? `Você tem ${stats.leaked} ${stats.leaked === 1 ? "credencial" : "credenciais"} comprometida${stats.leaked === 1 ? "" : "s"}. Trocar agora aumenta sua pontuação em até ${stats.leaked * 12} pontos.`
                  : "Seu cofre está em ótimo estado. Continue rodando verificações periódicas."}
              </p>
            </div>
          </div>
          <Link href={stats.leaked > 0 ? "/alerts" : "/credentials"}>
            <Button variant="outline" className="border-primary/30 hover:bg-primary/10 gap-2">
              {stats.leaked > 0 ? "Ver alertas" : "Ver cofre"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: typeof KeyRound;
  label: string;
  value: number;
  hint: string;
  tone: "primary" | "warn" | "danger" | "good";
}) {
  const colors = {
    primary: { text: "text-primary", bg: "bg-primary/10", border: "border-primary/20" },
    warn: { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
    danger: { text: "text-destructive", bg: "bg-destructive/10", border: "border-destructive/20" },
    good: { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
  }[tone];

  return (
    <Card className="bg-card border-border overflow-hidden relative group hover:border-primary/30 transition-colors">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
            <p className={`text-3xl font-bold mt-2 ${colors.text}`}>{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{hint}</p>
          </div>
          <div className={`h-9 w-9 rounded-lg ${colors.bg} ${colors.border} border flex items-center justify-center`}>
            <Icon className={`h-4 w-4 ${colors.text}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ScoreRing({ value, color }: { value: number; color: string }) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div className="relative w-44 h-44 mt-4">
      <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="hsl(240 10% 14%)" strokeWidth="10" />
        <motion.circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold" style={{ color }}>{value}</span>
        <span className="text-xs text-muted-foreground uppercase tracking-wider">de 100</span>
      </div>
    </div>
  );
}
