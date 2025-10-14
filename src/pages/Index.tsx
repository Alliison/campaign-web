import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
            <svg width="120" height="35" viewBox="0 0 961 275" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-8 w-auto">
              <path d="M942.676 73.604C942.676 71.2472 942.464 69.2995 942.024 67.7598C941.585 66.2204 940.858 64.9672 939.822 64.0135C938.799 63.0599 937.385 62.3924 935.608 62.0246C933.831 61.6568 931.635 61.4797 929.034 61.4797H899.849C897.001 61.4797 894.682 61.6568 892.905 62.0246C891.127 62.3924 889.721 63.0599 888.691 64.0135C887.669 64.9672 886.969 66.2204 886.612 67.7598C886.262 69.2995 886.084 71.2472 886.084 73.604V95.7686C886.084 98.1934 886.262 100.195 886.612 101.776C886.969 103.356 887.669 104.609 888.691 105.522C889.721 106.435 891.127 107.062 892.905 107.389C894.682 107.715 896.988 107.893 899.849 107.893H929.034C931.649 107.893 933.831 107.729 935.608 107.389C937.385 107.062 938.799 106.435 939.822 105.522C940.844 104.596 941.585 103.356 942.024 101.776C942.464 100.195 942.676 98.1934 942.676 95.7686V73.604ZM899.026 122.238C893.097 122.238 888.142 121.774 884.197 120.861C880.244 119.935 877.074 118.478 874.706 116.447C872.346 114.418 870.657 111.775 869.662 108.505C868.681 105.236 868.173 101.204 868.173 96.4354V72.8409C868.173 68.1413 868.667 64.1362 869.662 60.8258C870.644 57.5155 872.332 54.8454 874.706 52.8292C877.087 50.8131 880.244 49.3418 884.197 48.4155C888.142 47.5027 893.097 47.0396 899.026 47.0396H929.748C935.759 47.0396 940.734 47.5027 944.687 48.4155C948.64 49.3418 951.81 50.7994 954.177 52.8292C956.552 54.8454 958.24 57.5155 959.221 60.8258C960.202 64.1362 960.696 68.1413 960.696 72.8409V96.4354C960.696 101.217 960.202 105.236 959.221 108.505C958.24 111.775 956.552 114.418 954.177 116.447C951.81 118.464 948.64 119.935 944.687 120.861C940.734 121.774 935.746 122.238 929.748 122.238H899.026ZM807.34 122.238V61.4797H773.406V47.0259H859.41V61.4797H825.477V122.238H807.326H807.34ZM710.425 122.238C704.489 122.238 699.541 121.774 695.589 120.861C691.643 119.935 688.466 118.478 686.103 116.447C683.738 114.418 682.056 111.775 681.058 108.505C680.074 105.236 679.582 101.204 679.582 96.4354V72.8409C679.582 68.1413 680.074 64.1362 681.058 60.8258C682.042 57.5155 683.724 54.8454 686.103 52.8292C688.479 50.8131 691.643 49.3418 695.589 48.4155C699.541 47.5027 704.489 47.0396 710.425 47.0396H766.53V61.4933H711.241C708.483 61.4933 706.198 61.6976 704.42 62.0928C702.643 62.5014 701.236 63.1825 700.214 64.1362C699.184 65.0897 698.478 66.3567 698.079 67.9369C697.681 69.5174 697.489 71.4514 697.489 73.7264V95.7816C697.489 98.1384 697.695 100.087 698.079 101.626C698.478 103.165 699.184 104.419 700.214 105.372C701.236 106.326 702.657 106.994 704.475 107.361C706.294 107.729 708.592 107.92 711.351 107.92H766.516V122.251H710.411L710.425 122.238ZM596.655 92.0223H635.808L616.231 62.3652L596.655 92.0223ZM644.215 104.923H588.22L576.708 122.238H555.956L602.929 52.7611C604.351 50.636 606.046 48.865 608.029 47.4754C609.997 46.0859 612.854 45.3776 616.573 45.3776C620.292 45.3776 623.012 46.0723 624.994 47.4754C626.977 48.865 628.672 50.636 630.094 52.7611L676.834 122.238H655.958L644.215 104.923ZM545.402 71.9553C545.402 67.9096 544.472 65.1579 542.613 63.6866C540.754 62.2153 537.418 61.4797 532.592 61.4797H486.33V87.172H532.839C537.583 87.172 540.863 86.4913 542.681 85.1287C544.5 83.7667 545.416 81.1102 545.416 77.1323V71.9553H545.402ZM486.33 100.741V122.251H468.298V47.0259H533.071C538.853 47.0259 543.666 47.4482 547.549 48.2928C551.417 49.1374 554.548 50.527 556.913 52.4751C559.292 54.4231 560.973 56.9433 561.958 60.0357C562.942 63.1281 563.434 66.8743 563.434 71.2885V77.7999C563.434 82.2817 562.956 86.0005 562.012 88.943C561.055 91.8855 559.415 94.2292 557.09 95.9996C554.753 97.7575 551.649 98.9971 547.781 99.6915C543.912 100.387 539.004 100.741 533.071 100.741H486.33ZM437.935 122.251V72.7185L398.439 120.685C396.622 122.823 393.969 123.886 390.497 123.886C387.024 123.886 384.372 122.823 382.554 120.685L343.168 72.7185V122.238H326.79V52.2162C326.79 49.8594 327.72 48.1294 329.579 47.0259C331.438 45.9225 333.749 45.3776 336.524 45.3776C338.657 45.3776 340.352 45.65 341.623 46.2086C342.881 46.7671 344.043 47.6662 345.069 48.9059L390.743 105.25L436.773 48.9059C437.798 47.6525 438.892 46.7535 440.04 46.2086C441.188 45.6636 442.788 45.3776 444.839 45.3776C447.6 45.3776 449.925 45.9361 451.784 47.0259C453.643 48.1294 454.572 49.8594 454.572 52.2162V122.238H437.962L437.935 122.251ZM294.636 47.0396H312.669V122.238H294.636V47.0259V47.0396Z" fill="currentColor" className="text-primary"/>
              <path d="M931.223 226.561V188.362L894.627 225.375C892.946 227.024 890.482 227.841 887.257 227.841C884.032 227.841 881.582 227.024 879.887 225.375L843.401 188.362V226.561H828.228V172.533C828.228 170.721 829.086 169.385 830.808 168.527C832.531 167.683 834.679 167.247 837.231 167.247C839.215 167.247 840.786 167.465 841.966 167.887C843.14 168.309 844.203 169.005 845.15 169.971L887.463 213.455L930.112 169.971C931.072 169.005 932.067 168.309 933.138 167.887C934.201 167.465 935.677 167.247 937.591 167.247C940.165 167.247 942.299 167.669 944.021 168.527C945.744 169.372 946.601 170.707 946.601 172.533V226.561H931.209H931.223ZM799.215 189.043C799.215 187.232 799.009 185.719 798.611 184.534C798.22 183.349 797.533 182.382 796.58 181.646C795.619 180.911 794.322 180.393 792.668 180.12C791.014 179.834 788.99 179.698 786.568 179.698H759.531C756.889 179.698 754.741 179.834 753.101 180.12C751.461 180.407 750.15 180.911 749.21 181.646C748.249 182.382 747.611 183.349 747.281 184.534C746.952 185.733 746.787 187.232 746.787 189.043V206.14C746.787 208.006 746.952 209.559 747.281 210.772C747.611 211.998 748.249 212.951 749.21 213.66C750.164 214.368 751.461 214.859 753.101 215.104C754.754 215.363 756.902 215.485 759.531 215.485H786.568C788.99 215.485 791.028 215.363 792.668 215.104C794.308 214.845 795.619 214.368 796.58 213.66C797.533 212.951 798.206 211.984 798.611 210.772C799.009 209.559 799.215 208.006 799.215 206.14V189.043ZM758.762 226.561C753.265 226.561 748.688 226.207 745.024 225.498C741.359 224.79 738.436 223.659 736.233 222.093C734.031 220.539 732.473 218.496 731.56 215.962C730.641 213.442 730.188 210.335 730.188 206.644V188.43C730.188 184.807 730.641 181.715 731.56 179.154C732.473 176.606 734.031 174.549 736.233 172.982C738.436 171.416 741.359 170.285 745.024 169.577C748.688 168.868 753.265 168.514 758.762 168.514H787.226C792.792 168.514 797.41 168.868 801.074 169.577C804.739 170.285 807.662 171.416 809.865 172.982C812.068 174.549 813.625 176.592 814.538 179.154C815.458 181.715 815.924 184.793 815.924 188.43V206.644C815.924 210.335 815.458 213.442 814.538 215.962C813.625 218.482 812.068 220.526 809.865 222.093C807.662 223.659 804.739 224.79 801.074 225.498C797.41 226.207 792.792 226.561 787.226 226.561H758.762ZM667.975 226.561C662.479 226.561 657.899 226.207 654.235 225.498C650.572 224.79 647.646 223.659 645.445 222.093C643.244 220.539 641.686 218.496 640.77 215.962C639.854 213.442 639.403 210.335 639.403 206.644V188.43C639.403 184.807 639.854 181.715 640.77 179.154C641.686 176.606 643.244 174.549 645.445 172.982C647.646 171.416 650.572 170.285 654.235 169.577C657.899 168.868 662.479 168.514 667.975 168.514H719.963V179.657H668.74C666.17 179.657 664.065 179.82 662.424 180.12C660.77 180.434 659.471 180.951 658.515 181.687C657.557 182.423 656.901 183.404 656.532 184.63C656.163 185.842 655.985 187.34 655.985 189.098V206.113C655.985 207.924 656.163 209.437 656.532 210.622C656.901 211.807 657.557 212.774 658.515 213.51C659.471 214.245 660.784 214.749 662.479 215.036C664.16 215.322 666.293 215.458 668.85 215.458H719.963V226.519H667.975V226.561ZM576.858 226.561C571.362 226.561 566.783 226.207 563.119 225.498C559.455 224.79 556.516 223.659 554.328 222.093C552.128 220.539 550.569 218.496 549.653 215.962C548.737 213.442 548.272 210.335 548.272 206.644V188.43C548.272 184.807 548.737 181.715 549.653 179.154C550.569 176.606 552.128 174.549 554.328 172.982C556.529 171.416 559.455 170.285 563.119 169.577C566.783 168.868 571.362 168.514 576.858 168.514H595.327V179.494H576.858C574.438 179.494 572.456 179.658 570.925 179.957C569.38 180.27 568.163 180.761 567.247 181.442C566.331 182.123 565.702 183.036 565.374 184.166C565.046 185.297 564.882 186.714 564.882 188.417V192.326H628.739V202.625H564.882V206.712C564.882 208.47 565.046 209.913 565.374 211.044C565.702 212.175 566.304 213.088 567.193 213.769C568.068 214.45 569.298 214.913 570.87 215.172C572.443 215.431 574.438 215.554 576.858 215.554H629.177V226.533H576.858V226.561ZM494.204 226.561C488.708 226.561 484.128 226.207 480.464 225.498C476.8 224.79 473.875 223.659 471.674 222.093C469.473 220.539 467.914 218.496 466.998 215.962C466.082 213.442 465.618 210.335 465.618 206.644V168.527H482.214V206.14C482.214 207.843 482.419 209.273 482.816 210.431C483.226 211.589 483.936 212.556 484.962 213.319C485.988 214.082 487.368 214.641 489.091 214.981C490.813 215.322 492.987 215.499 495.639 215.499H540.152V226.561H494.204ZM402.868 226.561C397.372 226.561 392.792 226.207 389.129 225.498C385.465 224.79 382.54 223.659 380.338 222.093C378.138 220.539 376.579 218.496 375.663 215.962C374.747 213.442 374.282 210.335 374.282 206.644V188.43C374.282 184.807 374.747 181.715 375.663 179.154C376.579 176.606 378.138 174.549 380.338 172.982C382.54 171.416 385.465 170.285 389.129 169.577C392.792 168.868 397.372 168.514 402.868 168.514H421.338V179.494H402.868C400.449 179.494 398.466 179.658 396.935 179.957C395.391 180.27 394.174 180.761 393.258 181.442C392.342 182.123 391.713 183.036 391.384 184.166C391.056 185.297 390.892 186.714 390.892 188.417V192.326H454.749V202.625H390.892V206.712C390.892 208.47 391.056 209.913 391.384 211.044C391.713 212.175 392.314 213.088 393.203 213.769C394.078 214.45 395.308 214.913 396.88 215.172C398.452 215.431 400.449 215.554 402.868 215.554H455.186V226.533H402.868V226.561ZM317.904 226.561V179.671H286.474V168.527H366.162V179.671H334.733V226.561H317.917H317.904Z" fill="currentColor" className="text-accent"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M137.818 212.542C135.903 215.404 133.607 218.128 131.297 220.634C128.166 224.027 124.803 227.242 121.358 230.321C115.411 235.647 109.122 240.688 102.738 245.482C99.7986 247.689 96.7916 249.91 93.7564 251.994L93.2232 252.362L92.6488 252.076C85.3076 248.425 78.1991 244.093 71.6642 239.148C69.8052 237.731 67.973 236.274 66.2231 234.721C65.5806 234.149 64.9107 233.563 64.3092 232.95L63.1472 231.792L64.6646 231.179C83.8721 223.414 101.645 211.548 117.093 197.843C122.192 193.321 127.1 188.539 131.72 183.54C133.033 182.109 134.331 180.665 135.589 179.18C136.054 178.636 136.519 178.091 136.956 177.532L137.285 177.123H137.804C138.378 177.123 138.679 177.532 139.007 177.9C139.363 178.295 139.704 178.69 140.046 179.085C141.331 180.543 142.63 181.987 143.943 183.418C148.577 188.417 153.471 193.199 158.57 197.749C173.991 211.494 191.722 223.427 210.943 231.192L212.461 231.805L211.299 232.963C210.684 233.576 210.028 234.162 209.385 234.734C207.635 236.274 205.803 237.745 203.944 239.161C197.409 244.107 190.286 248.425 182.959 252.09L182.385 252.376L181.851 252.008C178.817 249.924 175.809 247.717 172.87 245.496C166.486 240.701 160.197 235.661 154.25 230.334C150.805 227.255 147.442 224.04 144.312 220.648C142.001 218.141 139.704 215.431 137.791 212.556" fill="currentColor" className="text-accent"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M157.051 255.836C157.051 266.421 148.438 275.003 137.816 275.003C127.194 275.003 118.581 266.421 118.581 255.836C118.581 245.251 127.194 236.668 137.816 236.668C148.438 236.668 157.051 245.251 157.051 255.836Z" fill="currentColor" className="text-accent"/>
            </svg>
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
            Acumule <span className="text-primary">Pincodes</span> e{" "}
            <span className="text-accent">Ganhe Benefícios</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Ganhe pincodes indicando amigos, fazendo upgrade do seu plano ou como novo assinante!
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
                  <a href="/politica-privacidade" className="text-primary underline ml-1">
                    Política de Privacidade
                  </a>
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
                      <div className="bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg p-4 border border-primary/30">
                        <div className="flex items-center gap-2 text-primary mb-1">
                          <Gift className="w-5 h-5" />
                          <span className="text-sm font-semibold">Pincodes Totais</span>
                        </div>
                        <p className="text-4xl font-bold text-primary">
                          {eligibilityData.pincodes}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Pincodes acumulados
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
                    Compartilhe este link com seus amigos e ganhe 1 pincode a cada ativação
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={eligibilityData.share_link}
                      readOnly
                      className="flex-1 px-4 py-3 bg-muted rounded-lg text-foreground font-mono text-sm"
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
              Como Acumular <span className="text-primary">Pincodes</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              São 3 formas diferentes de ganhar pincodes e acumular benefícios incríveis!
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Indicação */}
            <Card className="p-6 text-center hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-foreground">Indique Amigos</h3>
              <div className="text-4xl font-bold text-primary mb-3">1 Pincode</div>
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
              <div className="text-4xl font-bold text-accent mb-3">1 Pincode</div>
              <p className="text-muted-foreground text-sm">
                Ganhe ao se cadastrar como novo cliente durante o período da campanha de indicações
              </p>
            </Card>

            {/* Upgrade */}
            <Card className="p-6 text-center hover:shadow-lg transition-all hover:-translate-y-1">
              <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <ArrowUpCircle className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-foreground">Upgrade de Plano</h3>
              <div className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-3">1 Pincode</div>
              <p className="text-muted-foreground text-sm">
                A cada vez que você fizer upgrade do seu plano de internet para velocidades maiores
              </p>
            </Card>
          </div>

          <div className="mt-10 text-center">
            <Card className="p-6 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
              <Gift className="w-12 h-12 text-primary mx-auto mb-3" />
              <p className="text-lg font-semibold text-foreground mb-2">
                Não há limite de pincodes!
              </p>
              <p className="text-muted-foreground">
                Acumule quantos pincodes quiser durante a campanha e troque por benefícios exclusivos.
                Seus pincodes têm validade de 12 meses após o crédito.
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
                O que são pincodes e como funcionam?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Pincodes são pontos que você acumula participando da nossa campanha. 
                Cada pincode pode ser trocado por benefícios e recompensas exclusivas. 
                Quanto mais pincodes você acumular, maiores serão suas vantagens!
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                Como posso ganhar pincodes?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Existem 3 formas de acumular pincodes:<br/><br/>
                <strong>• Indicação:</strong> Ganhe 1 pincode a cada amigo que se tornar cliente através do seu link e ativar o serviço<br/>
                <strong>• Novo assinante:</strong> Ganhe 1 pincode ao se cadastrar como novo cliente durante o período da campanha<br/>
                <strong>• Upgrade de plano:</strong> Ganhe 1 pincode ao fazer upgrade do seu plano de internet
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                Quando recebo meus pincodes?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Os pincodes são creditados automaticamente após a confirmação da ação:<br/><br/>
                • <strong>Indicações:</strong> 7 a 15 dias úteis após a ativação do serviço do indicado<br/>
                • <strong>Novo assinante:</strong> Imediatamente após aprovação do cadastro<br/>
                • <strong>Upgrade de plano:</strong> Até 48 horas após efetivação do upgrade
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                Existe limite de pincodes que posso acumular?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Não! Você pode acumular quantos pincodes quiser durante o período da campanha.
                Quanto mais você participa, mais pincodes você acumula. Não há limite máximo!
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                Os pincodes têm validade?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Sim, os pincodes acumulados durante a campanha têm validade de 12 meses a partir
                da data de crédito. Fique atento ao prazo para aproveitar todos os seus benefícios!
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="bg-card rounded-lg px-6 border">
              <AccordionTrigger className="text-left hover:no-underline">
                Como meus dados são protegidos?
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                Seguimos rigorosamente a LGPD. Seus dados são criptografados e utilizados 
                apenas para verificação de elegibilidade e gestão do programa de pincodes. 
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
              <a href="/politica-privacidade" className="hover:text-primary transition-colors">
                Política de Privacidade
              </a>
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
