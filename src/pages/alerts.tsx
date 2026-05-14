/**
 * Página de Monitoramento de Vazamentos.
 *
 * Permite que o usuário rode uma "varredura" simulada (animação que percorre
 * uma barra de progresso) e veja a lista de alertas detectados, agrupados
 * por severidade e status. Cada alerta exibe a credencial afetada, a fonte,
 * a data de detecção e a recomendação. Ações disponíveis: marcar como
 * resolvido ou ignorar.
 */
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldAlert,
  AlertTriangle,
  RefreshCw,
  Check,
  X,
  Clock,
  Search,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertSeverity,
  LeakAlert,
  loadAlerts,
  saveAlerts,
  severityLabel,
  timeAgo,
} from "@/lib/mockData";

const severityStyle = (s: AlertSeverity) => {
  switch (s) {
    case "critico": return "bg-destructive/15 text-destructive border-destructive/30";
    case "alto": return "bg-orange-500/15 text-orange-400 border-orange-500/30";
    case "medio": return "bg-amber-500/15 text-amber-400 border-amber-500/30";
    case "baixo": return "bg-sky-500/15 text-sky-400 border-sky-500/30";
  }
};

const severityDot = (s: AlertSeverity) => {
  switch (s) {
    case "critico": return "bg-destructive";
    case "alto": return "bg-orange-500";
    case "medio": return "bg-amber-500";
    case "baixo": return "bg-sky-500";
  }
};

export default function Alerts() {
  const [alerts, setAlerts] = useState<LeakAlert[]>([]);
  const [filter, setFilter] = useState<"todos" | "ativo" | "resolvido" | "ignorado">("ativo");
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState<string>(new Date(Date.now() - 12 * 60_000).toISOString());

  useEffect(() => {
    setAlerts(loadAlerts());
  }, []);

  const filtered = useMemo(() => {
    return alerts.filter((a) => filter === "todos" || a.status === filter);
  }, [alerts, filter]);

  const counts = useMemo(() => {
    const ativos = alerts.filter((a) => a.status === "ativo");
    return {
      total: alerts.length,
      ativos: ativos.length,
      criticos: ativos.filter((a) => a.severity === "critico").length,
      altos: ativos.filter((a) => a.severity === "alto").length,
    };
  }, [alerts]);

  const persist = (next: LeakAlert[]) => {
    setAlerts(next);
    saveAlerts(next);
  };

  const updateStatus = (id: string, status: LeakAlert["status"], message: string) => {
    persist(alerts.map((a) => a.id === id ? { ...a, status } : a));
    toast.success(message);
  };

  const runScan = () => {
    setScanning(true);
    toast.message("Iniciando varredura em fontes de vazamento...");
    setTimeout(() => {
      setScanning(false);
      setLastScan(new Date().toISOString());
      toast.success("Varredura concluída — nenhum novo vazamento detectado");
    }, 2400);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Monitoramento de Vazamentos</h1>
        <p className="text-muted-foreground mt-1">
          Acompanhamento contínuo em bases públicas, repositórios e fóruns da dark web.
        </p>
      </div>

      <Card className="bg-gradient-to-br from-card via-card to-primary/5 border-border overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className={`h-14 w-14 rounded-full border-2 border-primary/30 flex items-center justify-center ${scanning ? "animate-pulse" : ""}`}>
                  <Search className={`h-6 w-6 text-primary ${scanning ? "animate-spin" : ""}`} />
                </div>
                {scanning && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-primary"
                    animate={{ scale: [1, 1.6], opacity: [0.6, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                  />
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Última verificação {timeAgo(lastScan)}
                </p>
                <p className="text-lg font-semibold mt-0.5">
                  {scanning ? "Verificando bases de vazamento..." : `${counts.ativos} alertas ativos · ${counts.criticos} críticos`}
                </p>
              </div>
            </div>
            <Button onClick={runScan} disabled={scanning} className="gap-2 shadow-[0_0_20px_rgba(6,182,212,0.25)]">
              <RefreshCw className={`h-4 w-4 ${scanning ? "animate-spin" : ""}`} />
              {scanning ? "Verificando..." : "Verificar agora"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatBox label="Total de alertas" value={counts.total} tone="neutral" />
        <StatBox label="Ativos" value={counts.ativos} tone="warn" />
        <StatBox label="Críticos" value={counts.criticos} tone="danger" />
        <StatBox label="Altos" value={counts.altos} tone="warn" />
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
        <TabsList className="bg-secondary/40">
          <TabsTrigger value="ativo">Ativos</TabsTrigger>
          <TabsTrigger value="resolvido">Resolvidos</TabsTrigger>
          <TabsTrigger value="ignorado">Ignorados</TabsTrigger>
          <TabsTrigger value="todos">Todos</TabsTrigger>
        </TabsList>
      </Tabs>

      {filtered.length === 0 ? (
        <Card className="bg-card/60 border-dashed border-border p-12 text-center">
          <ShieldCheck className="h-10 w-10 text-primary mx-auto mb-3" />
          <p className="font-medium">Nenhum vazamento nesta categoria</p>
          <p className="text-sm text-muted-foreground mt-1">Você está seguro. Continue monitorando.</p>
        </Card>
      ) : (
        <motion.div layout className="space-y-3">
          <AnimatePresence>
            {filtered.map((alert, idx) => (
              <motion.div
                key={alert.id}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ delay: Math.min(idx * 0.04, 0.3) }}
              >
                <Card className="bg-card/70 border-border hover:border-primary/30 transition-all">
                  <CardContent className="p-5">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${severityStyle(alert.severity)}`}>
                          <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="font-semibold">{alert.title}</h3>
                            <Badge className={`${severityStyle(alert.severity)} gap-1`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${severityDot(alert.severity)}`} />
                              {severityLabel(alert.severity)}
                            </Badge>
                            {alert.status === "resolvido" && (
                              <Badge variant="outline" className="text-emerald-400 border-emerald-500/30 bg-emerald-500/10 gap-1">
                                <Check className="h-3 w-3" />
                                Resolvido
                              </Badge>
                            )}
                            {alert.status === "ignorado" && (
                              <Badge variant="outline" className="text-muted-foreground gap-1">
                                Ignorado
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{alert.description}</p>
                          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground flex-wrap">
                            <span className="flex items-center gap-1.5">
                              <AlertTriangle className="h-3 w-3" />
                              {alert.affectedName}
                            </span>
                            <span>Fonte: {alert.source}</span>
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-3 w-3" />
                              {timeAgo(alert.detectedAt)}
                            </span>
                          </div>
                          <div className="mt-3 rounded-md bg-secondary/40 border border-border px-3 py-2 text-xs">
                            <span className="text-primary font-medium">Recomendação:</span>{" "}
                            <span className="text-foreground/80">{alert.recommendation}</span>
                          </div>
                        </div>
                      </div>
                      {alert.status === "ativo" && (
                        <div className="flex md:flex-col gap-2 md:w-44 shrink-0">
                          <Button
                            size="sm"
                            className="flex-1 gap-1.5"
                            onClick={() => updateStatus(alert.id, "resolvido", "Marcado como resolvido")}
                          >
                            <Check className="h-3.5 w-3.5" />
                            Resolver
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 gap-1.5"
                            onClick={() => updateStatus(alert.id, "ignorado", "Alerta ignorado")}
                          >
                            <X className="h-3.5 w-3.5" />
                            Ignorar
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
}

function StatBox({ label, value, tone }: { label: string; value: number; tone: "neutral" | "warn" | "danger" }) {
  const color =
    tone === "danger" ? "text-destructive" :
    tone === "warn" ? "text-amber-400" :
    "text-foreground";
  return (
    <Card className="bg-card/60 border-border">
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
      </CardContent>
    </Card>
  );
}
