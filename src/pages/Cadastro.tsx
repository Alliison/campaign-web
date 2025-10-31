import {useEffect, useState} from 'react';
import {Link, useNavigate, useSearchParams} from 'react-router-dom';
import {Button} from '@/components/ui/button';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import logo from '@/assets/logo-impacto-telecom.svg';
import {ArrowLeft, CheckCircle2, Gift, Loader2} from 'lucide-react';
import {promotionService} from '@/services/promotionService.ts';
import {toast} from 'sonner';
import {getUTMs} from '@/lib/utm.ts';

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
                                <CheckCircle2 className="w-12 h-12 text-accent" />
                            </div>

                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold text-foreground">
                                    Cadastro Realizado!
                                </h2>
                                <p className="text-lg text-muted-foreground">
                                    Obrigado pelo seu interesse, <span
                                    className="font-semibold text-foreground">{name}</span>!
                                </p>
                            </div>

                            <div className="bg-muted rounded-lg p-6 space-y-2">
                                <p className="text-foreground font-medium">
                                    📞 Um de nossos consultores entrará em contato em breve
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
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Voltar para a página inicial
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
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                    >
                        <img src={logo} alt="Impacto Telecom" className="h-8 w-auto" />
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-12 md:py-20">
                <div className="max-w-2xl mx-auto">
                    {/* Welcome Message */}
                    <div className="text-center mb-8 space-y-4">
                        <h1 className="text-4xl md:text-5xl font-bold text-foreground">
                            Bem-vindo! 👋
                        </h1>
                        <p className="text-lg md:text-xl text-muted-foreground">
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
                            <CardTitle className="text-2xl">Complete seu cadastro</CardTitle>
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
                                        maxLength={15}
                                        className={`h-12 text-base ${phoneError ? 'border-destructive' : ''}`}
                                        aria-invalid={!!phoneError}
                                        aria-describedby={phoneError ? 'phone-error' : undefined}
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

                                {/* Info Box */}
                                <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
                                    <p className="text-sm text-foreground">
                                        <strong>Por que pedimos esses dados?</strong>
                                    </p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Com seu nome e telefone, nosso consultor poderá apresentar as melhores
                                        ofertas disponíveis para sua região e tirar todas as suas dúvidas.
                                    </p>
                                </div>

                                {/* Submit Button */}
                                <Button
                                    type="submit"
                                    data-umami-event="indication"
                                    disabled={loading}
                                    className="w-full h-12 text-base bg-accent hover:bg-accent/90"
                                    size="lg"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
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

                    {/* Promotional Banner */}
                    <div className="mt-8">
                        <Card
                            className="bg-gradient-to-r from-accent/20 via-accent/10 to-accent/20 border-accent/30 shadow-elegant overflow-hidden">
                            <CardContent className="p-8 text-center">
                                <div className="flex items-center justify-center gap-2 mb-4">
                                    <span className="text-4xl">🎉</span>
                                    <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                                        Black <span className="text-accent">Friday</span> Premiada!
                                    </h2>
                                    <span className="text-4xl">🎁</span>
                                </div>
                                <p className="text-lg md:text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
                                    Acumule promocodes e concorra a prêmios exclusivos! Quanto mais você participa,
                                    maiores suas chances de ganhar.
                                </p>
                                <div
                                    className="inline-flex items-center gap-2 bg-accent/10 border border-accent/30 rounded-full px-6 py-3">
                                    <Gift className="w-5 h-5 text-accent" />
                                    <span className="text-accent font-semibold">
                    Participe agora e garanta seus promocodes!
                  </span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cadastro;
