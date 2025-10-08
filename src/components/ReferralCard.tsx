import { Card } from "@/components/ui/card";
import StatusBadge from "./StatusBadge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Referral {
  name: string;
  contact: string;
  created_at: string;
  status: "aguardando" | "ativado";
}

interface ReferralCardProps {
  referral: Referral;
}

const ReferralCard = ({ referral }: ReferralCardProps) => {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1">
          <h3 className="font-semibold text-foreground">{referral.name}</h3>
          <p className="text-sm text-muted-foreground">{referral.contact}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {format(new Date(referral.created_at), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
        <StatusBadge status={referral.status} />
      </div>
    </Card>
  );
};

export default ReferralCard;
