import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft } from "lucide-react";
import logo from "@/assets/logo-impacto-telecom.svg";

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
            <img src={logo} alt="Impacto Telecom" className="h-8 w-auto" />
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
                    Ao acessar e utilizar a promoção "Black Friday Premiada", você concorda em cumprir 
                    e estar vinculado aos seguintes termos e condições de uso. Se você não concordar 
                    com qualquer parte destes termos, não deve utilizar este programa.
                  </p>
                </section>

                {/* Seção 2 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">2. Sobre a Promoção</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    A "Black Friday Premiada" é uma campanha promocional onde participantes acumulam 
                    promocodes através de diferentes ações e concorrem a prêmios exclusivos.
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>A promoção é válida durante o período da campanha de Black Friday</li>
                    <li>Participantes acumulam promocodes através de indicações, cadastros e upgrades</li>
                    <li>Cada promocode é uma entrada para concorrer aos prêmios</li>
                    <li>Não há limite de promocodes que podem ser acumulados</li>
                    <li>Quanto mais promocodes, maiores as chances de ganhar</li>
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
                  <h2 className="text-2xl font-semibold mb-4">4. Como Acumular Promocodes</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Existem 3 formas de acumular promocodes durante a campanha:
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-muted-foreground ml-4">
                    <li><strong>Indicação de Amigos:</strong> Ganhe 1 promocode para cada amigo que se tornar cliente através do seu link de indicação e ativar o serviço</li>
                    <li><strong>Novo Assinante:</strong> Ganhe 1 promocode ao se cadastrar como novo cliente durante o período da campanha</li>
                    <li><strong>Upgrade de Plano:</strong> Ganhe 1 promocode cada vez que você fizer upgrade do seu plano de internet para velocidades maiores ou adicionar um SVA no seu plano.</li>
                  </ol>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    Todos os promocodes acumulados são válidos durante a campanha de Black Friday e 
                    cada promocode representa uma chance de ganhar os prêmios exclusivos.
                  </p>
                </section>

                {/* Seção 5 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">5. Prêmios e Sorteios</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Os prêmios da campanha incluem:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Cada promocode acumulado representa uma entrada para concorrer aos prêmios</li>
                    <li>Quanto mais promocodes você tiver, maiores suas chances de ser sorteado</li>
                    <li>Os prêmios e valores serão divulgados durante a campanha</li>
                    <li>Os sorteios serão realizados ao final do período da Black Friday</li>
                    <li>Os ganhadores serão notificados através dos contatos cadastrados</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    A empresa se reserva o direito de alterar os prêmios oferecidos, desde que 
                    mantenha valor equivalente ou superior. Todos os prêmios estão sujeitos à 
                    disponibilidade e condições específicas que serão informadas aos ganhadores.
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
                  <h2 className="text-2xl font-semibold mb-4">7. Crédito de Promocodes</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Os promocodes serão creditados conforme os seguintes prazos:<br/><br/>
                    • <strong>Indicações:</strong> 2 dias úteis após a ativação do serviço do indicado<br/>
                    • <strong>Novo assinante:</strong> Imediatamente após aprovação do cadastro e ativação da conta<br/>
                    • <strong>Upgrade de plano:</strong> Até 48 horas após efetivação do upgrade<br/><br/>
                    A empresa se reserva o direito de verificar a autenticidade de cada ação 
                    antes do crédito do promocode para garantir a integridade da promoção.
                  </p>
                </section>

                {/* Seção 8 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">8. Modificações da Promoção</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Reservamo-nos o direito de modificar, suspender ou encerrar a promoção a qualquer 
                    momento, com ou sem aviso prévio. Quaisquer alterações nos termos serão publicadas 
                    nesta página e a data de "última atualização" será revisada. A participação continuada 
                    na promoção após tais modificações constituirá sua aceitação dos novos termos. A 
                    campanha é válida durante o período da Black Friday conforme divulgado oficialmente.
                  </p>
                </section>

                {/* Seção 9 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">9. Limitação de Responsabilidade</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    A empresa não se responsabiliza por problemas técnicos, falhas de sistema, 
                    atrasos na comunicação ou quaisquer outros problemas que possam afetar a 
                    participação na promoção. Os prêmios estão sujeitos à disponibilidade e 
                    às condições específicas de cada região. A empresa não se responsabiliza por 
                    impostos ou taxas relacionadas aos prêmios, sendo de responsabilidade exclusiva 
                    dos ganhadores.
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
                    Para dúvidas, sugestões ou reclamações sobre a promoção Black Friday Premiada, 
                    entre em contato através dos nossos canais de atendimento oficial. Estamos à 
                    disposição para esclarecer quaisquer questões relacionadas aos Termos de Uso e 
                    regras da promoção.
                  </p>
                </section>
              </div>

              <Separator className="my-8" />

              <div className="bg-muted rounded-lg p-6">
                <p className="text-sm text-muted-foreground">
                  Ao participar da promoção "Black Friday Premiada", você declara ter lido, 
                  compreendido e concordado com todos os termos e condições aqui apresentados.
                </p>
              </div>

              <div className="mt-8 flex justify-center">
                <Button
                  onClick={() => navigate("/")}
                  size="lg"
                  className="bg-accent hover:bg-accent/90"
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
