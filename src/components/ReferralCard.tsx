import { Card } from "@/components/ui/card";
import StatusBadge from "./StatusBadge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {User} from '@/types/user.type.ts';

interface ReferralCardProps {
  referral: User;
}

const ReferralCard = ({ referral }: ReferralCardProps) => {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1">
          <h3 className="font-semibold text-foreground">{referral.name}</h3>
          <p className="text-sm text-muted-foreground">{referral.phone}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {format(new Date(referral.createdAt), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
        <StatusBadge status={referral.status} />
      </div>
    </Card>
  );
};

export default ReferralCard;
