import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

interface StatusBadgeProps {
  status: "ativado" | "aguardando" | "inelegivel";
  className?: string;
}

const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const config = {
    ativado: {
      icon: CheckCircle2,
      label: "Ativado",
      variant: "default" as const,
      className: "bg-accent text-accent-foreground",
    },
    aguardando: {
      icon: Clock,
      label: "Aguardando",
      variant: "secondary" as const,
      className: "bg-warning text-warning-foreground",
    },
    inelegivel: {
      icon: XCircle,
      label: "Não Elegível",
      variant: "destructive" as const,
      className: "bg-destructive text-destructive-foreground",
    },
  };

  const { icon: Icon, label, className: badgeClassName } = config[status];

  return (
    <Badge className={`${badgeClassName} ${className} flex items-center gap-1.5 px-3 py-1`}>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </Badge>
  );
};

export default StatusBadge;
