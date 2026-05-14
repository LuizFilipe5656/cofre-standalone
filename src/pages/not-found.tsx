/**
 * Página 404 ("Compartimento não encontrado").
 *
 * Renderizada quando nenhuma rota do <Switch> bate com a URL atual. Mantém
 * a estética escura do Cofre, com escudo pulsante e um botão para voltar
 * ao painel principal.
 */
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ShieldX, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_hsl(189_94%_43%/0.08),_transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center max-w-md"
      >
        <motion.div
          className="mx-auto w-24 h-24 rounded-full bg-destructive/10 border border-destructive/30 flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(239,68,68,0.2)]"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <ShieldX className="h-12 w-12 text-destructive" />
        </motion.div>
        <h1 className="text-6xl font-bold tracking-tight bg-gradient-to-b from-foreground to-foreground/40 bg-clip-text text-transparent">
          404
        </h1>
        <p className="text-xl font-semibold mt-4">Compartimento não encontrado</p>
        <p className="text-muted-foreground mt-2">
          Esta área do cofre não existe ou foi movida. Volte para um lugar seguro.
        </p>
        <Link href="/dashboard">
          <Button className="mt-6 gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
            <ArrowLeft className="h-4 w-4" />
            Voltar ao painel
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
