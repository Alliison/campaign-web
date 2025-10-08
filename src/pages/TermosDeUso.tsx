import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Wifi, ArrowLeft } from "lucide-react";

const TermosDeUso = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button 
            onClick={() => navigate("/")}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <Wifi className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold text-foreground">Indique & Ganhe Fibra</span>
          </button>
          <Button
            onClick={() => navigate("/")}
            variant="ghost"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Card className="shadow-elegant">
            <CardContent className="p-8 md:p-12">
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Termos de Uso
              </h1>
              <p className="text-muted-foreground mb-8">
                Última atualização: {new Date().toLocaleDateString('pt-BR')}
              </p>

              <Separator className="my-8" />

              <div className="space-y-8 text-foreground">
                {/* Seção 1 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">1. Aceitação dos Termos</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Ao acessar e utilizar o programa "Indique & Ganhe Fibra", você concorda em cumprir 
                    e estar vinculado aos seguintes termos e condições de uso. Se você não concordar 
                    com qualquer parte destes termos, não deve utilizar este programa.
                  </p>
                </section>

                {/* Seção 2 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">2. Sobre o Programa</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    O programa "Indique & Ganhe Fibra" é uma iniciativa destinada a clientes ativos 
                    que desejam indicar amigos e familiares para nossos serviços de internet fibra ótica.
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Apenas clientes com contrato ativo e pagamentos em dia podem participar</li>
                    <li>Cada indicação deve ser de uma pessoa que ainda não seja cliente</li>
                    <li>O benefício será creditado após a ativação confirmada do contrato do indicado</li>
                    <li>Não há limite de indicações por cliente</li>
                  </ul>
                </section>

                {/* Seção 3 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">3. Elegibilidade</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Para participar do programa, você deve:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Ser cliente ativo com contrato em vigor</li>
                    <li>Estar com pagamentos em dia</li>
                    <li>Ter CPF válido cadastrado em nosso sistema</li>
                    <li>Concordar com os presentes Termos de Uso e Política de Privacidade</li>
                  </ul>
                </section>

                {/* Seção 4 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">4. Como Funciona</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    O funcionamento do programa segue as seguintes etapas:
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Você verifica sua elegibilidade através do CPF</li>
                    <li>Recebe um link exclusivo de indicação</li>
                    <li>Compartilha o link com amigos e familiares</li>
                    <li>Quando alguém se cadastra pelo seu link e ativa o serviço, você recebe o benefício</li>
                    <li>Pode acompanhar todas as suas indicações em tempo real</li>
                  </ol>
                </section>

                {/* Seção 5 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">5. Benefícios e Recompensas</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Os benefícios do programa incluem:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Desconto na mensalidade por cada indicação ativada</li>
                    <li>Créditos acumulativos sem limite de indicações</li>
                    <li>Benefícios creditados automaticamente na fatura</li>
                    <li>Validade dos benefícios conforme condições específicas da campanha</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    Os valores e condições específicas dos benefícios serão informados no momento 
                    da verificação de elegibilidade e podem variar conforme a região e campanha vigente.
                  </p>
                </section>

                {/* Seção 6 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">6. Regras e Proibições</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    É expressamente proibido:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Criar cadastros falsos ou fraudulentos</li>
                    <li>Indicar a si mesmo ou pessoas do mesmo endereço</li>
                    <li>Utilizar spam ou métodos invasivos para divulgação</li>
                    <li>Vender ou comercializar o link de indicação</li>
                    <li>Tentar manipular o sistema de qualquer forma</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    O descumprimento dessas regras pode resultar no cancelamento da participação 
                    no programa e perda de todos os benefícios acumulados.
                  </p>
                </section>

                {/* Seção 7 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">7. Prazo de Crédito</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Os benefícios serão creditados na fatura do cliente indicador em até 30 (trinta) 
                    dias após a ativação confirmada e primeiro pagamento realizado pelo indicado. 
                    A empresa se reserva o direito de verificar a autenticidade de cada indicação 
                    antes do crédito do benefício.
                  </p>
                </section>

                {/* Seção 8 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">8. Modificações do Programa</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Reservamo-nos o direito de modificar, suspender ou encerrar o programa a qualquer 
                    momento, com ou sem aviso prévio. Quaisquer alterações nos termos serão publicadas 
                    nesta página e a data de "última atualização" será revisada. O uso continuado do 
                    programa após tais modificações constituirá sua aceitação dos novos termos.
                  </p>
                </section>

                {/* Seção 9 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">9. Limitação de Responsabilidade</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    A empresa não se responsabiliza por problemas técnicos, falhas de sistema, 
                    atrasos na comunicação ou quaisquer outros problemas que possam afetar a 
                    participação no programa. Os benefícios estão sujeitos à disponibilidade e 
                    às condições específicas de cada região.
                  </p>
                </section>

                {/* Seção 10 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">10. Lei Aplicável</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Estes termos são regidos pelas leis da República Federativa do Brasil. 
                    Qualquer disputa relacionada a estes termos será submetida à jurisdição 
                    exclusiva dos tribunais brasileiros.
                  </p>
                </section>

                {/* Seção 11 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">11. Contato</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Para dúvidas, sugestões ou reclamações sobre o programa, entre em contato 
                    através dos nossos canais de atendimento oficial. Estamos à disposição para 
                    esclarecer quaisquer questões relacionadas aos Termos de Uso.
                  </p>
                </section>
              </div>

              <Separator className="my-8" />

              <div className="bg-muted rounded-lg p-6">
                <p className="text-sm text-muted-foreground">
                  Ao utilizar o programa "Indique & Ganhe Fibra", você declara ter lido, 
                  compreendido e concordado com todos os termos e condições aqui apresentados.
                </p>
              </div>

              <div className="mt-8 flex justify-center">
                <Button
                  onClick={() => navigate("/")}
                  size="lg"
                  className="bg-gradient-primary"
                >
                  Voltar para o Início
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TermosDeUso;
