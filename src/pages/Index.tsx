import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CPFInput from "@/components/CPFInput";
import StatusBadge from "@/components/StatusBadge";
import ReferralCard from "@/components/ReferralCard";
import { validateCPF, cleanCPF } from "@/lib/cpf";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo-impacto-telecom.svg";
import { 
  Wifi, 
  Share2, 
  Copy, 
  Users, 
  CheckCircle2, 
  Loader2,
  TrendingUp,
  Shield,
  Gift,
  UserPlus,
  ArrowUpCircle
} from "lucide-react";

interface EligibilityData {
  cpf: string;
  is_valid: boolean;
  eligible: boolean;
  active_contract: boolean;
  referral_code: string;
  share_link: string;
  pincodes: number;
  stats: {
    leads: number;
    activated: number;
  };
}

interface Referral {
  name: string;
  contact: string;
  created_at: string;
  status: "aguardando" | "ativado";
}

const Index = () => {
  const navigate = useNavigate();
  const [cpf, setCpf] = useState("");
  const [cpfError, setCpfError] = useState("");
  const [loading, setLoading] = useState(false);
  const [eligibilityData, setEligibilityData] = useState<EligibilityData | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [filterStatus, setFilterStatus] = useState<"all" | "aguardando" | "ativado">("all");
  const [consent, setConsent] = useState(false);
  const { toast } = useToast();

  // Mock API call - Replace with actual API
  const checkEligibility = async (cpfValue: string) => {
    setLoading(true);
    setCpfError("");

    if (!validateCPF(cpfValue)) {
      setCpfError("CPF inválido");
      setLoading(false);
      return;
    }

    if (!consent) {
      setCpfError("Você precisa autorizar o tratamento dos seus dados");
      setLoading(false);
      return;
    }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock response - 80% chance of being eligible
    const isEligible = Math.random() > 0.2;
    const cleanedCPF = cleanCPF(cpfValue);
    
    if (isEligible) {
      const leads = Math.floor(Math.random() * 10);
      const activated = Math.floor(Math.random() * 5);
      const newSubscriber = 1; // 1 pincode por se cadastrar
      const upgrades = Math.floor(Math.random() * 2); // 0-1 upgrades
      
      const mockData: EligibilityData = {
        cpf: cleanedCPF,
        is_valid: true,
        eligible: true,
        active_contract: true,
        referral_code: cleanedCPF.substring(0, 8),
        share_link: `${window.location.origin}/cadastro?ref=${cleanedCPF.substring(0, 8)}`,
        pincodes: activated + newSubscriber + upgrades, // Total de pincodes acumulados
        stats: {
          leads: leads,
          activated: activated,
        },
      };
      
      setEligibilityData(mockData);
      loadReferrals(mockData.referral_code);
      
      toast({
        title: "Parabéns! 🎉",
        description: "Você é elegível para o programa de indicações!",
      });
    } else {
      setEligibilityData({
        cpf: cleanedCPF,
        is_valid: true,
        eligible: false,
        active_contract: false,
        referral_code: "",
        share_link: "",
        pincodes: 0,
        stats: { leads: 0, activated: 0 },
      });
      
      toast({
        title: "Não elegível",
        description: "No momento você não é elegível. Fale com nosso suporte para saber mais.",
        variant: "destructive",
      });
    }

    setLoading(false);
  };

  const loadReferrals = async (referralCode: string) => {
    // Mock referrals data
    const mockReferrals: Referral[] = [
      {
        name: "Maria Silva",
        contact: "(11) 99999-9999",
        created_at: "2025-10-01T12:30:00Z",
        status: "aguardando",
      },
      {
        name: "João Souza",
        contact: "joao@email.com",
        created_at: "2025-10-02T15:10:00Z",
        status: "ativado",
      },
      {
        name: "Ana Costa",
        contact: "(11) 98888-8888",
        created_at: "2025-10-03T09:20:00Z",
        status: "ativado",
      },
      {
        name: "Pedro Santos",
        contact: "pedro.santos@email.com",
        created_at: "2025-10-05T14:45:00Z",
        status: "aguardando",
      },
    ];
    
    setReferrals(mockReferrals);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Link copiado! 📋",
      description: "O link foi copiado para sua área de transferência.",
    });
  };

  const shareOnWhatsApp = () => {
    if (!eligibilityData) return;
    
    const message = `Ei! Ganhe internet com meu link: ${eligibilityData.share_link}`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    
    toast({
      title: "Compartilhando...",
      description: "Abrindo WhatsApp para compartilhar seu link.",
    });
  };

  const filteredReferrals = referrals.filter(ref => 
    filterStatus === "all" ? true : ref.status === filterStatus
  );

  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={logo} alt="Impacto Telecom" className="h-8 w-auto" />
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => navigate("/cadastro?ref=DEMO123")}
              variant="outline"
              size="sm"
              className="hidden sm:flex"
            >
              <Users className="w-4 h-4 mr-2" />
              Simular Cadastro
            </Button>
            <Badge variant="outline" className="hidden md:flex">
              Programa de Indicações
            </Badge>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
            <span className="text-accent">Black <span className="text-white">Friday</span> Premiada!</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Acumule Promocodes, concorra a prêmios incríveis!<br/>
            Quanto mais você participa, maiores suas chances de ganhar!
          </p>

          {/* CPF Verification Card */}
          <Card className="mt-8 shadow-elegant">
            <CardHeader>
              <CardTitle>Verificar Elegibilidade</CardTitle>
              <CardDescription>
                Digite seu CPF para verificar se você pode participar do programa
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <CPFInput 
                value={cpf}
                onChange={setCpf}
                error={cpfError}
                disabled={loading}
              />
              
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <input 
                  type="checkbox" 
                  id="consent" 
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1"
                />
                <label htmlFor="consent" className="cursor-pointer">
                  Autorizo o tratamento dos meus dados para esta campanha. 
                  <Link to="/politica-privacidade" className="text-accent underline ml-1">
                    Política de Privacidade
                  </Link>
                </label>
              </div>

              <Button 
                onClick={() => checkEligibility(cpf)}
                disabled={loading || !consent}
                className="w-full h-12 text-base bg-gradient-primary hover:opacity-90"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Verificando...
                  </>
                ) : (
                  "Verificar Elegibilidade"
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                <Shield className="w-3 h-3 inline mr-1" />
                Seus dados estão protegidos e serão usados apenas para esta campanha
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Client Dashboard - Shown after verification */}
      {eligibilityData && (
        <section className="container mx-auto px-4 py-8 md:py-12">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Status Card */}
            <Card className="shadow-md">
              <CardHeader>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <CardTitle>Seu Status</CardTitle>
                  <StatusBadge 
                    status={eligibilityData.eligible ? "ativado" : "inelegivel"} 
                  />
                </div>
              </CardHeader>
              <CardContent>
                {eligibilityData.eligible ? (
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      Parabéns! Você é elegível e seu contrato está ativo. 
                      Compartilhe seu link exclusivo e comece a ganhar!
                    </p>
                    
                    {/* Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                      <div className="bg-gradient-to-br from-accent/20 to-accent/10 rounded-lg p-4 border border-accent/30">
                        <div className="flex items-center gap-2 text-accent mb-1">
                          <Gift className="w-5 h-5" />
                          <span className="text-sm font-semibold">Promocodes Totais</span>
                        </div>
                        <p className="text-4xl font-bold text-accent">
                          {eligibilityData.pincodes}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Promocodes acumulados
                        </p>
                      </div>
                      <div className="bg-muted rounded-lg p-4">
                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                          <Users className="w-4 h-4" />
                          <span className="text-sm">Indicações</span>
                        </div>
                        <p className="text-3xl font-bold text-foreground">
                          {eligibilityData.stats.leads}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Total de indicações
                        </p>
                      </div>
                      <div className="bg-muted rounded-lg p-4">
                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="text-sm">Ativações</span>
                        </div>
                        <p className="text-3xl font-bold text-accent">
                          {eligibilityData.stats.activated}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Indicações ativadas
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    No momento você não é elegível para o programa de indicações. 
                    Entre em contato com nosso suporte para mais informações.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Referral Link Card - Only if eligible */}
            {eligibilityData.eligible && (
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle>Seu Link de Indicação</CardTitle>
                  <CardDescription>
                    Compartilhe este link com seus amigos e ganhe 1 promocode a cada ativação
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={eligibilityData.share_link}
                      readOnly
                      className="flex-1 px-4 py-3 bg-muted/80 border border-input rounded-lg text-foreground font-mono text-sm"
                    />
                    <Button 
                      onClick={() => copyToClipboard(eligibilityData.share_link)}
                      variant="outline"
                      size="lg"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>

                  <Button 
                    onClick={shareOnWhatsApp}
                    className="w-full bg-accent hover:bg-accent/90"
                    size="lg"
                  >
                    <Share2 className="w-5 h-5 mr-2" />
                    Compartilhar no WhatsApp
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Referrals List - Only if eligible */}
            {eligibilityData.eligible && (
              <Card className="shadow-md">
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <CardTitle>Suas Indicações</CardTitle>
                      <CardDescription>
                        Acompanhe o status de todas as suas indicações
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="text-base px-4 py-2">
                      Total: {referrals.length}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {referrals.length > 0 ? (
                    <div className="space-y-4">
                      <Tabs defaultValue="all" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 mb-4">
                          <TabsTrigger value="all" onClick={() => setFilterStatus("all")}>
                            Todas ({referrals.length})
                          </TabsTrigger>
                          <TabsTrigger value="aguardando" onClick={() => setFilterStatus("aguardando")}>
                            Aguardando ({referrals.filter(r => r.status === "aguardando").length})
                          </TabsTrigger>
                          <TabsTrigger value="ativado" onClick={() => setFilterStatus("ativado")}>
                            Ativadas ({referrals.filter(r => r.status === "ativado").length})
                          </TabsTrigger>
                        </TabsList>
                        <TabsContent value="all" className="space-y-3">
                          {filteredReferrals.map((referral, index) => (
                            <ReferralCard key={index} referral={referral} />
                          ))}
                        </TabsContent>
                        <TabsContent value="aguardando" className="space-y-3">
                          {filteredReferrals.map((referral, index) => (
                            <ReferralCard key={index} referral={referral} />
                          ))}
                        </TabsContent>
                        <TabsContent value="ativado" className="space-y-3">
                          {filteredReferrals.map((referral, index) => (
                            <ReferralCard key={index} referral={referral} />
                          ))}
                        </TabsContent>
                      </Tabs>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg">Sem indicações ainda.</p>
                      <p className="text-sm">Compartilhe seu link e acompanhe aqui!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      )}

      {/* How to Earn Pincodes Section */}
      <section className="container mx-auto px-4 py-12 md:py-16 bg-gradient-to-b from-transparent to-primary/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Como Acumular <span className="text-accent">Promocodes</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              São 3 formas diferentes de ganhar promocodes e acumular benefícios incríveis!
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Indicação */}
            <Card className="p-6 text-center hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-foreground">Indique Amigos</h3>
              <div className="text-4xl font-bold text-accent mb-3">1 Promocode</div>
              <p className="text-muted-foreground text-sm">
                A cada amigo que se tornar cliente através do seu link de indicação e ativar o serviço
              </p>
            </Card>

            {/* Novo Assinante */}
            <Card className="p-6 text-center hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserPlus className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-foreground">Novo Assinante</h3>
              <div className="text-4xl font-bold text-accent mb-3">1 Promocode</div>
              <p className="text-muted-foreground text-sm">
                Ganhe ao se cadastrar como novo cliente durante o período da campanha de indicações
              </p>
            </Card>

            {/* Upgrade */}
            <Card className="p-6 text-center hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <ArrowUpCircle className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-foreground">Upgrade de Plano</h3>
              <div className="text-4xl font-bold text-accent mb-3">1 Promocode</div>
              <p className="text-muted-foreground text-sm">
                A cada vez que você fizer upgrade do seu plano de internet para velocidades maiores
              </p>
            </Card>
          </div>

          <div className="mt-10 text-center">
            <Card className="p-6 bg-gradient-to-r from-accent/5 to-accent/5 border-accent/20">
              <Gift className="w-12 h-12 text-accent mx-auto mb-3" />
              <p className="text-lg font-semibold text-foreground mb-2">
                Não há limite de promocodes!
              </p>
              <p className="text-muted-foreground">
                Acumule quantos promocodes quiser durante a campanha e troque por benefícios exclusivos.
                Seus promocodes têm validade de 12 meses após o crédito.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="container mx-auto px-4 py-12 md:py-16">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-8">
            Perguntas Frequentes
          </h2>
          
          <Accordion type="single" collapsible className="space-y-4">
            <AccordionItem value="item-1" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                O que são promocodes e como funcionam?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Promocodes são pontos que você acumula participando da nossa campanha. 
                Cada promocode pode ser trocado por benefícios e recompensas exclusivas. 
                Quanto mais promocodes você acumular, maiores serão suas vantagens!
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                Como posso ganhar promocodes?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Existem 3 formas de acumular promocodes:<br/><br/>
                <strong>• Indicação:</strong> Ganhe 1 promocode a cada amigo que se tornar cliente através do seu link e ativar o serviço<br/>
                <strong>• Novo assinante:</strong> Ganhe 1 promocode ao se cadastrar como novo cliente durante o período da campanha<br/>
                <strong>• Upgrade de plano:</strong> Ganhe 1 promocode ao fazer upgrade do seu plano de internet
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                Quando recebo meus promocodes?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Os promocodes são creditados automaticamente após a confirmação da ação:<br/><br/>
                • <strong>Indicações:</strong> 7 a 15 dias úteis após a ativação do serviço do indicado<br/>
                • <strong>Novo assinante:</strong> Imediatamente após aprovação do cadastro<br/>
                • <strong>Upgrade de plano:</strong> Até 48 horas após efetivação do upgrade
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                Existe limite de promocodes que posso acumular?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Não! Você pode acumular quantos promocodes quiser durante o período da campanha.
                Quanto mais você participa, mais promocodes você acumula. Não há limite máximo!
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                Os promocodes têm validade?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Sim, os promocodes acumulados durante a campanha têm validade de 12 meses a partir
                da data de crédito. Fique atento ao prazo para aproveitar todos os seus benefícios!
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                Como meus dados são protegidos?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Seguimos rigorosamente a LGPD. Seus dados são criptografados e utilizados 
                apenas para verificação de elegibilidade e gestão do programa de promocodes. 
                Você pode solicitar a exclusão dos seus dados a qualquer momento.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card/80 backdrop-blur-sm mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Wifi className="w-5 h-5 text-primary" />
              <span className="font-semibold text-foreground">Programa de Pincodes - Indique & Ganhe</span>
            </div>
            
            <div className="flex gap-6">
              <a href="/termos-de-uso" className="hover:text-primary transition-colors">
                Termos de Uso
              </a>
              <Link to="/politica-privacidade" className="hover:text-primary transition-colors">
                Política de Privacidade
              </Link>
              <a href="#" className="hover:text-primary transition-colors">
                Contato
              </a>
            </div>
          </div>
          
          <Separator className="my-4" />
          
          <p className="text-xs text-center text-muted-foreground">
            <Shield className="w-3 h-3 inline mr-1" />
            Você pode solicitar a exclusão dos seus dados a qualquer momento através do nosso canal de atendimento.
            Todos os direitos reservados © 2025
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
