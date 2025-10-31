import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Shield } from "lucide-react";
import logo from "@/assets/logo-impacto-telecom.svg";

const PoliticaPrivacidade = () => {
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
              <div className="flex items-center gap-3 mb-4">
                <Shield className="w-10 h-10 text-white" />
                <h1 className="text-4xl font-bold text-foreground">
                  Política de Privacidade
                </h1>
              </div>
              <p className="text-muted-foreground mb-8">
                Última atualização: {new Date().toLocaleDateString('pt-BR')}
              </p>

              <div className="bg-primary/5 border border-primary/20 rounded-lg p-6 mb-8">
                <p className="text-foreground font-medium mb-2">
                  Comprometimento com a LGPD
                </p>
                <p className="text-sm text-muted-foreground">
                  Esta Política de Privacidade foi elaborada em conformidade com a Lei Geral de 
                  Proteção de Dados (LGPD - Lei nº 13.709/2018) e descreve como coletamos, 
                  usamos, armazenamos e protegemos seus dados pessoais.
                </p>
              </div>

              <Separator className="my-8" />

              <div className="space-y-8 text-foreground">
                {/* Seção 1 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">1. Informações que Coletamos</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Para participação no programa "Black Friday Premiada", coletamos as seguintes
                    informações pessoais:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li><strong>CPF:</strong> Para verificação de elegibilidade e identificação única</li>
                    <li><strong>Nome completo:</strong> Para identificação e contato</li>
                    <li><strong>Telefone/WhatsApp:</strong> Para comunicação sobre o programa e indicações</li>
                    <li><strong>Dados de indicação:</strong> Informações sobre as pessoas que você indicou</li>
                    <li><strong>Dados de navegação:</strong> Cookies e informações técnicas do seu dispositivo</li>
                  </ul>
                </section>

                {/* Seção 2 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">2. Como Usamos suas Informações</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Utilizamos seus dados pessoais para as seguintes finalidades:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Verificar sua elegibilidade para participar do programa</li>
                    <li>Gerar e gerenciar seu link exclusivo de indicação</li>
                    <li>Registrar e acompanhar suas indicações</li>
                    <li>Calcular e creditar benefícios em sua conta</li>
                    <li>Enviar comunicações relacionadas ao programa</li>
                    <li>Prevenir fraudes e garantir a segurança do programa</li>
                    <li>Cumprir obrigações legais e regulatórias</li>
                    <li>Melhorar nossos serviços e a experiência do usuário</li>
                  </ul>
                </section>

                {/* Seção 3 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">3. Base Legal para o Tratamento</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    O tratamento dos seus dados pessoais é realizado com base nas seguintes 
                    hipóteses legais previstas na LGPD:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li><strong>Consentimento:</strong> Você autoriza expressamente o tratamento dos seus dados</li>
                    <li><strong>Execução de contrato:</strong> Necessário para a execução do programa de indicações</li>
                    <li><strong>Legítimo interesse:</strong> Para prevenir fraudes e melhorar nossos serviços</li>
                    <li><strong>Cumprimento de obrigação legal:</strong> Quando exigido por lei</li>
                  </ul>
                </section>

                {/* Seção 4 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">4. Compartilhamento de Dados</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Seus dados pessoais podem ser compartilhados nas seguintes situações:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Com prestadores de serviços que nos auxiliam na operação do programa</li>
                    <li>Com autoridades governamentais, quando exigido por lei</li>
                    <li>Em caso de fusão, aquisição ou venda de ativos da empresa</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    <strong>Não vendemos, alugamos ou compartilhamos seus dados pessoais com terceiros 
                    para fins de marketing sem o seu consentimento explícito.</strong>
                  </p>
                </section>

                {/* Seção 5 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">5. Segurança dos Dados</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Implementamos medidas técnicas e organizacionais para proteger seus dados:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Criptografia de dados sensíveis em trânsito e em repouso</li>
                    <li>Controles de acesso rigorosos aos sistemas</li>
                    <li>Monitoramento contínuo de segurança</li>
                    <li>Treinamento regular da equipe sobre proteção de dados</li>
                    <li>Auditorias periódicas de segurança</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    Apesar de todos os esforços, nenhum método de transmissão ou armazenamento 
                    eletrônico é 100% seguro. Comprometemo-nos a notificá-lo em caso de qualquer 
                    violação de dados que possa afetar suas informações pessoais.
                  </p>
                </section>

                {/* Seção 6 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">6. Retenção de Dados</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Seus dados pessoais serão mantidos apenas pelo tempo necessário para cumprir 
                    as finalidades para as quais foram coletados, incluindo:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4 mt-3">
                    <li>Durante a vigência do seu contrato e participação no programa</li>
                    <li>Pelo período exigido por lei (geralmente 5 anos para fins fiscais)</li>
                    <li>Até que você solicite a exclusão dos seus dados</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    Após esse período, os dados serão anonimizados ou excluídos de forma segura.
                  </p>
                </section>

                {/* Seção 7 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">7. Seus Direitos (LGPD)</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    De acordo com a LGPD, você tem os seguintes direitos sobre seus dados pessoais:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li><strong>Acesso:</strong> Confirmar se tratamos seus dados e solicitar uma cópia</li>
                    <li><strong>Correção:</strong> Solicitar a correção de dados incompletos ou incorretos</li>
                    <li><strong>Anonimização ou Exclusão:</strong> Solicitar a eliminação dos seus dados</li>
                    <li><strong>Portabilidade:</strong> Receber seus dados em formato estruturado</li>
                    <li><strong>Revogação do Consentimento:</strong> Retirar seu consentimento a qualquer momento</li>
                    <li><strong>Oposição:</strong> Opor-se ao tratamento dos seus dados</li>
                    <li><strong>Informação:</strong> Saber com quem compartilhamos seus dados</li>
                  </ul>
                </section>

                {/* Seção 8 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">8. Como Exercer seus Direitos</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Para exercer qualquer um dos seus direitos, você pode:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Entrar em contato através dos nossos canais de atendimento</li>
                    <li>Enviar um e-mail para nosso Encarregado de Proteção de Dados (DPO)</li>
                    {/*<li>Utilizar os formulários disponíveis em nosso site</li>*/}
                  </ul>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    Responderemos às suas solicitações em até 15 (quinze) dias úteis.
                  </p>
                </section>

                {/* Seção 9 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">9. Cookies e Tecnologias Similares</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Utilizamos cookies e tecnologias similares para:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                    <li>Manter você conectado durante a sessão</li>
                    <li>Lembrar suas preferências</li>
                    <li>Rastrear indicações através do seu link exclusivo</li>
                    <li>Analisar o uso do site e melhorar a experiência</li>
                  </ul>
                  <p className="text-muted-foreground leading-relaxed mt-3">
                    Você pode configurar seu navegador para recusar cookies, mas isso pode afetar 
                    algumas funcionalidades do programa.
                  </p>
                </section>

                {/* Seção 10 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">10. Dados de Menores</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    O programa "Black Friday Premiada" é destinado apenas a pessoas maiores de 18 anos.
                    Não coletamos intencionalmente dados de menores de idade. Se tomarmos conhecimento 
                    de que coletamos dados de um menor, tomaremos medidas para excluir essas informações 
                    o mais rápido possível.
                  </p>
                </section>

                {/* Seção 11 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">11. Alterações nesta Política</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Podemos atualizar esta Política de Privacidade periodicamente para refletir 
                    mudanças em nossas práticas ou por outros motivos operacionais, legais ou 
                    regulatórios. Notificaremos você sobre alterações significativas através do 
                    e-mail cadastrado ou por meio de aviso destacado em nosso site.
                  </p>
                </section>

                {/* Seção 12 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">12. Encarregado de Dados (DPO)</h2>
                  <p className="text-muted-foreground leading-relaxed mb-3">
                    Nosso Encarregado de Proteção de Dados (DPO) está disponível para esclarecer 
                    dúvidas sobre esta política e sobre o tratamento dos seus dados pessoais:
                  </p>
                  <div className="bg-muted rounded-lg p-4 mt-4">
                    <p className="text-sm text-muted-foreground">
                      <strong>Contato do DPO:</strong><br />
                      E-mail: contato@impactotelecom.com<br />
                      Telefone: (11) 99877-0025 / 0800-123-4040
                    </p>
                  </div>
                </section>

                {/* Seção 13 */}
                <section>
                  <h2 className="text-2xl font-semibold mb-4">13. Autoridade Nacional de Proteção de Dados (ANPD)</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Caso não esteja satisfeito com nossas respostas ou práticas de proteção de dados, 
                    você tem o direito de apresentar uma reclamação à Autoridade Nacional de Proteção 
                    de Dados (ANPD), órgão responsável por zelar pela proteção de dados pessoais no Brasil.
                  </p>
                </section>
              </div>

              <Separator className="my-8" />

              <div className="bg-accent/5 border border-accent/20 rounded-lg p-6">
                <div className="flex items-start gap-3">
                  <Shield className="w-6 h-6 text-white flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-foreground font-medium mb-2">
                      Compromisso com sua Privacidade
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Levamos a proteção dos seus dados muito a sério. Esta política foi desenvolvida 
                      para garantir transparência total sobre como tratamos suas informações pessoais. 
                      Se tiver qualquer dúvida, não hesite em nos contatar.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <Button
                  onClick={() => navigate("/")}
                  size="lg"
                  className="bg-accent hover:bg-accent/80 text-black"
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

export default PoliticaPrivacidade;
