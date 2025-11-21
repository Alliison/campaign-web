import {useEffect, useState} from 'react';
import {Link, useNavigate, useSearchParams} from 'react-router-dom';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import logo from '@/assets/logo-impacto-telecom.svg';
import {ArrowLeft, CheckCircle2, Gift, Loader2, Users, User, Instagram, Facebook, Youtube, Shield} from 'lucide-react';
import {promotionService} from '@/services/promotionService.ts';
import {toast} from 'sonner';
import {getUTMs} from '@/lib/utm.ts';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from '@/components/ui/carousel';
import PlanCard from "@/components/PlanCard";
import {Separator} from "@/components/ui/separator.tsx";
import {Config} from "@/config.ts";

const Cadastro = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [nameError, setNameError] = useState('');
    const [phoneError, setPhoneError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [referralCode, setReferralCode] = useState('');

    useEffect(() => {
        const ref = searchParams.get('ref');
        if (ref) {
            setReferralCode(ref);
            // Store in localStorage for tracking
            localStorage.setItem('referralCode', ref);
        } else {
            // Clear referral code if not present in URL
            setReferralCode('');
            localStorage.removeItem('referralCode');
        }
    }, [searchParams]);

    const formatPhone = (value: string): string => {
        const numbers = value.replace(/\D/g, '');
        if (numbers.length <= 10) {
            return numbers
                .replace(/(\d{2})(\d)/, '($1) $2')
                .replace(/(\d{4})(\d)/, '$1-$2');
        } else {
            return numbers
                .replace(/(\d{2})(\d)/, '($1) $2')
                .replace(/(\d{5})(\d)/, '$1-$2')
                .replace(/(-\d{4})\d+?$/, '$1');
        }
    };

    const handlePhoneChange = (value: string) => {
        const formatted = formatPhone(value);
        setPhone(formatted);
        setPhoneError('');
    };

    const validateForm = (): boolean => {
        let isValid = true;

        // Validate name
        if (!name.trim()) {
            setNameError('Nome é obrigatório');
            isValid = false;
        } else if (name.trim().length < 3) {
            setNameError('Nome deve ter pelo menos 3 caracteres');
            isValid = false;
        } else {
            setNameError('');
        }

        // Validate phone
        const phoneNumbers = phone.replace(/\D/g, '');
        if (!phone.trim()) {
            setPhoneError('Telefone é obrigatório');
            isValid = false;
        } else if (phoneNumbers.length < 10) {
            setPhoneError('Telefone inválido');
            isValid = false;
        } else {
            setPhoneError('');
        }

        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);

        try {

            if (referralCode) {
                await promotionService.addIndication({
                    name: name,
                    phone: phone,
                    utm: getUTMs()
                }, referralCode);
            } else {
                await promotionService.selfIndicate({
                    name: name,
                    phone: phone,
                    utm: getUTMs()
                });
            }

            // Conversion tracking
            try {
                // Meta Pixel: Lead
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const w: any = window;
                if (w && typeof w.fbq === 'function') {
                    w.fbq('track', 'Lead');
                }
                // Umami custom event (optional, complements data-umami-event on button)
                if (w?.umami?.track) {
                    w.umami.track('lead-submitted');
                } else if (typeof w?.umami === 'function') {
                    w.umami('lead-submitted');
                }
            } catch (err) {
                // noop: tracking should never break the flow
            }
            setSuccess(true);
            toast.success('Um consultor entrará em contato em breve.');
        } catch (e) {
            const msg = e?.message ?? 'Erro ao tentar salvar indicação';
            toast.error(msg);
        }

        setLoading(false);
    };

    if (success) {
        return (
            <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
                <Card className="max-w-lg w-full shadow-elegant">
                    <CardContent className="pt-12 pb-8">
                        <div className="text-center space-y-6">
                            <div
                                className="mx-auto w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center">
                                <CheckCircle2 className="w-12 h-12 text-accent"/>
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold text-foreground">
                                    Cadastro Realizado!
                                </h2>
                                <p className="text-lg text-muted-foreground">
                                    Obrigado pelo seu interesse<br/> <span
                                    className="font-semibold text-foreground">{name}</span>!
                                </p>
                            </div>

                            <div className="bg-muted rounded-lg p-6 space-y-2">
                                <p className="text-foreground font-medium">
                                    Um de nossos consultores entrará em contato em breve
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Fique atento ao telefone {phone}
                                </p>
                            </div>

                            <div className="pt-4 space-y-3">
                                <p className="text-sm text-muted-foreground">
                                    Prepare-se para aproveitar a melhor internet fibra da região!
                                </p>
                                <Button
                                    onClick={() => navigate('/')}
                                    variant="outline"
                                    className="w-full"
                                >
                                    <ArrowLeft className="w-4 h-4 mr-2"/>
                                    Voltar
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-hero">
            {/* Header */}
            <header className="border-b bg-card/50 backdrop-blur-sm">
                <div className="container mx-auto px-4 py-5 flex items-center justify-between">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                    >
                        <img src={logo} alt="Impacto Telecom" className="h-10 w-auto"/>
                    </button>

                    <div className="flex items-center gap-3">
                        <Button
                            onClick={() => navigate('/')}
                            variant="outline"
                            size="sm"
                            className="flex bg-accent text-black"
                            data-umami-event="go-to-client"
                        >
                            <User className="w-4 h-4"/>
                            Já sou Cliente
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-11 md:py-15">

                <div className="max-w-3xl mx-auto text-center space-y-6">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                        <span className="text-accent">Black <span className="text-white">Friday</span> Premiada!</span>
                    </h1>

                    <div className="flex pb-2">
                        <img alt="banner" src="./banner.jpg"/>
                    </div>
                </div>

                <div className="max-w-2xl mx-auto">

                    {/* Welcome Message */}
                    <div className="text-center mb-8 space-y-6">
                        <p className="text-lg md:text-xl text-muted-foreground py-5">
                            {referralCode
                                ? 'Você foi indicado para a promoção da Black Friday. Corra! Acumule o máximo de Promocodes!'
                                : 'Concorra a prêmios incríveis, como o iPhone 17 ou a Smart TV 4K 65"!\nCorra! Acumule o máximo de Promocodes!'
                            }
                        </p>
                        {referralCode && (
                            <div
                                className="inline-block bg-accent/10 text-accent px-4 py-2 rounded-full text-sm font-medium">
                                Código de indicação: {referralCode}
                            </div>
                        )}
                    </div>

                    {/* Registration Form */}
                    <Card className="shadow-elegant">
                        <CardHeader>
                            <CardTitle className="text-2xl text-center py-2">Complete seu cadastro</CardTitle>
                            <CardDescription>
                                Preencha seus dados que um de nossos consultores entrará em contato,
                                para te apresentar os planos e benefícios exclusivos da Black Friday.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Name Field */}
                                <div className="space-y-2">
                                    <Label htmlFor="name" className="text-base">
                                        Nome completo <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        placeholder="Digite seu nome completo"
                                        value={name}
                                        onChange={(e) => {
                                            setName(e.target.value);
                                            setNameError('');
                                        }}
                                        disabled={loading}
                                        className={`h-12 text-base ${nameError ? 'border-destructive' : ''}`}
                                        aria-invalid={!!nameError}
                                        aria-describedby={nameError ? 'name-error' : undefined}
                                    />
                                    {nameError && (
                                        <p id="name-error" className="text-destructive text-sm" role="alert">
                                            {nameError}
                                        </p>
                                    )}
                                </div>

                                {/* Phone Field */}
                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="text-base">
                                        Telefone/WhatsApp <span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        placeholder="(00) 00000-0000"
                                        value={phone}
                                        onChange={(e) => handlePhoneChange(e.target.value)}
                                        disabled={loading}
                                        maxLength={17}
                                        className={`h-12 text-base ${phoneError ? 'border-destructive' : ''}`}
                                        aria-invalid={!!phoneError}
                                        aria-describedby={phoneError ? 'phone-error' : undefined}
                                        autoComplete="off"
                                        onPaste={(e) => e.preventDefault()}
                                        onDrop={(e) => e.preventDefault()}
                                    />
                                    {phoneError && (
                                        <p id="phone-error" className="text-destructive text-sm" role="alert">
                                            {phoneError}
                                        </p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        Preferimos WhatsApp para contato mais rápido
                                    </p>
                                </div>


                                {/* Submit Button */}
                                <Button
                                    type="submit"
                                    data-umami-event="indication"
                                    disabled={loading}
                                    className="w-full h-12 text-base bg-accent hover:bg-accent/90 text-black"
                                    size="lg"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 mr-2 animate-spin"/>
                                            Enviando...
                                        </>
                                    ) : (
                                        'Quero receber o contato'
                                    )}
                                </Button>

                                <p className="text-xs text-center text-muted-foreground">
                                    Ao prosseguir, você concorda com nossos{' '}
                                    <Link to="/termos-de-uso" className="underline hover:text-accent transition-colors">
                                        Termos de Uso
                                    </Link>
                                    {' '}e{' '}
                                    <Link to="/politica-privacidade"
                                          className="underline hover:text-accent transition-colors">
                                        Política de Privacidade
                                    </Link>
                                </p>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Plans Carousel */}
                    <div className="mt-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-center text-foreground mb-8">
                            Planos Disponíveis na Campanha
                        </h2>
                        <Carousel
                            opts={{
                                align: "start",
                                loop: true,
                            }}
                            className="w-full max-w-5xl mx-auto"
                        >
                            <CarouselContent>
                                <CarouselItem className="md:basis-1/2">
                                    <PlanCard
                                        name="Black139"
                                        speed="600"
                                        price="139"
                                        benefits={[
                                            "( Disney+, HBO Max ou Paramount+ )",
                                            "+ SKY Light com Globo"
                                        ]}
                                        extras="+1 Câmera (Interna ou Externa)"
                                    />
                                </CarouselItem>
                                <CarouselItem className="md:basis-1/2">
                                    <PlanCard
                                        name="Black99"
                                        speed="300"
                                        price="99"
                                    />
                                </CarouselItem>
                            </CarouselContent>
                            <CarouselPrevious
                                className="left-0 md:-left-12 bg-accent/20 hover:bg-accent/40 border-accent"/>
                            <CarouselNext
                                className="right-0 md:-right-12 bg-accent/20 hover:bg-accent/40 border-accent"/>
                        </Carousel>


                        <div className="text-center mt-12 italic">* consulte as condições dos planos<br/> exceto para zonas rurais</div>
                    </div>

                    {/* Social Media Section */}
                    <div className="mt-16">
                        <Card className="bg-card/50 backdrop-blur-sm border-accent/30 shadow-elegant">
                            <CardContent className="py-12 px-6">
                                <div className="text-center space-y-6">
                                    <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                                        Siga nossas redes sociais! 🚀
                                    </h2>
                                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                                        Fique por dentro das novidades, promoções exclusivas e dicas sobre internet de
                                        qualidade.
                                    </p>

                                    <div className="flex items-center justify-center gap-6 pt-4">
                                        <a
                                            href="https://instagram.com/impactotelecomoficial"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex flex-col items-center gap-2 transition-transform hover:scale-110">
                                            <div
                                                className="w-16 h-16 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                                                <Instagram className="w-8 h-8 text-accent"/>
                                            </div>
                                            <span
                                                className="text-sm text-muted-foreground group-hover:text-accent transition-colors">Instagram</span>
                                        </a>

                                        <a
                                            href="https://facebook.com/impactotelecomatibaia"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex flex-col items-center gap-2 transition-transform hover:scale-110"
                                        >
                                            <div
                                                className="w-16 h-16 rounded-full bg-accent/10 border-2 border-accent flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                                                <Facebook className="w-8 h-8 text-accent"/>
                                            </div>
                                            <span
                                                className="text-sm text-muted-foreground group-hover:text-accent transition-colors">Facebook</span>
                                        </a>


                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Footer */}
                <footer className="border-t bg-card/80 backdrop-blur-sm mt-12">
                    <div className="container mx-auto px-4 py-8">
                        <div
                            className="flex flex-col md:flex-row items-center justify-center gap-4 text-sm text-muted-foreground">
                            <div className="flex gap-6">
                                <Link to="/termos-de-uso" className="hover:text-accent transition-colors">
                                    Termos de Uso
                                </Link>
                                <Link data-umami-event="privacy-policy" to="/politica-privacidade"
                                      className="hover:text-accent transition-colors">
                                    Política de Privacidade
                                </Link>
                            </div>
                        </div>

                        <Separator className="my-4"/>

                        <p className="text-xs text-center text-muted-foreground">
                            <Shield className="w-3 h-3 inline mr-1"/>
                            Você pode solicitar a exclusão dos seus dados a qualquer momento através do nosso canal de
                            atendimento.
                            Todos os direitos reservados © 2025
                        </p>

                        <p className="text-xs text-center pt-2 text-gray-500">{Config.APP_VERSION}</p>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default Cadastro;
