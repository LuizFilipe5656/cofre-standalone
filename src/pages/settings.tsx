/**
 * Página de Configurações.
 *
 * Reúne em uma única tela todas as preferências da conta:
 *  - Perfil (nome e e-mail).
 *  - Autenticação de dois fatores (interruptor com instruções).
 *  - Preferências de notificação (e-mail, push, alertas críticos).
 *  - Troca da senha mestra (com medidor de força).
 *  - Zona de perigo (apagar todo o cofre — pede confirmação).
 *
 * Tudo é mock e não persiste em servidor; serve para demonstrar a UX
 * completa de um gerenciador de credenciais real.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import {
  ShieldCheck,
  Bell,
  KeyRound,
  Smartphone,
  Mail,
  MessageCircle,
  LogOut,
  Trash2,
  User,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { calcStrength } from "@/lib/mockData";

export default function Settings() {
  const [, setLocation] = useLocation();
  const [twoFA, setTwoFA] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(false);
  const [notifyCritical, setNotifyCritical] = useState(true);
  const [autoScan, setAutoScan] = useState(true);
  const [name, setName] = useState("Marina Santos");
  const [email, setEmail] = useState("marina.dev@gmail.com");
  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Perfil atualizado com sucesso");
  };

  const changePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPwd || !newPwd) {
      toast.error("Preencha todos os campos");
      return;
    }
    if (newPwd !== confirmPwd) {
      toast.error("A confirmação não corresponde à nova senha");
      return;
    }
    if (calcStrength(newPwd) === "fraca") {
      toast.error("A nova senha mestra é muito fraca");
      return;
    }
    setOldPwd(""); setNewPwd(""); setConfirmPwd("");
    toast.success("Senha mestra atualizada");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
        <p className="text-muted-foreground mt-1">Gerencie sua conta, segurança e preferências.</p>
      </div>

      <Card className="bg-card/70 border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <CardTitle>Perfil</CardTitle>
          </div>
          <CardDescription>Informações da sua conta no Cofre.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <Button type="submit">Salvar perfil</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-card/70 border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <CardTitle>Segurança</CardTitle>
          </div>
          <CardDescription>Camadas de proteção do seu cofre.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <ToggleRow
            icon={Smartphone}
            title="Autenticação de dois fatores"
            description="Use um aplicativo autenticador para uma camada extra de segurança."
            checked={twoFA}
            onChange={(v) => { setTwoFA(v); toast.success(v ? "2FA ativado" : "2FA desativado"); }}
          />
          <Separator className="bg-border" />
          <ToggleRow
            icon={ShieldCheck}
            title="Verificação automática de vazamentos"
            description="Roda diariamente em segundo plano para detectar credenciais comprometidas."
            checked={autoScan}
            onChange={(v) => { setAutoScan(v); toast.success(v ? "Verificação automática ativada" : "Verificação desativada"); }}
          />
        </CardContent>
      </Card>

      <Card className="bg-card/70 border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            <CardTitle>Senha mestra</CardTitle>
          </div>
          <CardDescription>Esta é a única senha que você precisa lembrar. Mantenha-a forte.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={changePassword} className="space-y-4 max-w-md">
            <div className="space-y-2">
              <Label>Senha atual</Label>
              <Input type="password" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Nova senha mestra</Label>
              <Input type="password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Confirme a nova senha</Label>
              <Input type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} />
            </div>
            <Button type="submit" className="gap-2">
              <KeyRound className="h-4 w-4" />
              Atualizar senha mestra
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-card/70 border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <CardTitle>Notificações</CardTitle>
          </div>
          <CardDescription>Como você quer receber alertas de segurança.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <ToggleRow
            icon={Mail}
            title="Notificações por email"
            description="Receba alertas em marina.dev@gmail.com"
            checked={notifyEmail}
            onChange={setNotifyEmail}
          />
          <Separator className="bg-border" />
          <ToggleRow
            icon={MessageCircle}
            title="WhatsApp"
            description="Alertas urgentes diretamente no seu celular."
            checked={notifyWhatsapp}
            onChange={setNotifyWhatsapp}
          />
          <Separator className="bg-border" />
          <ToggleRow
            icon={ShieldCheck}
            title="Apenas alertas críticos"
            description="Reduza ruído — só notifica quando algo realmente importa."
            checked={notifyCritical}
            onChange={setNotifyCritical}
          />
        </CardContent>
      </Card>

      <Card className="bg-destructive/5 border-destructive/30">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-destructive" />
            <CardTitle className="text-destructive">Zona de perigo</CardTitle>
          </div>
          <CardDescription>Ações irreversíveis. Tenha certeza antes de continuar.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            className="gap-2 border-border"
            onClick={() => { setLocation("/"); toast.message("Sessão encerrada"); }}
          >
            <LogOut className="h-4 w-4" />
            Sair de todas as sessões
          </Button>
          <Button
            variant="outline"
            className="gap-2 border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => toast.error("Esta ação está bloqueada na demonstração")}
          >
            <Trash2 className="h-4 w-4" />
            Excluir minha conta
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function ToggleRow({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
}: {
  icon: typeof ShieldCheck;
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-start gap-3 flex-1">
        <div className="h-9 w-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <div>
          <p className="font-medium">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
