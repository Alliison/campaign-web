import { Card } from "@/components/ui/card";

interface PlanCardProps {
  name: string;
  speed: string;
  price: string;
  benefits?: string[];
  extras?: string;
}

const PlanCard = ({ name, speed, price, benefits, extras }: PlanCardProps) => {
  return (
    <Card className="bg-background border-2 border-accent rounded-3xl overflow-hidden shadow-elegant mx-2">
      {/* Header */}
      <div className="bg-background px-6 py-6 text-center border-b border-accent">
        <h3 className="text-white text-2xl font-normal mb-2">Plano</h3>
        <h2 className="text-accent text-4xl md:text-5xl font-bold">{name}</h2>
      </div>

      {/* Benefits Section */}
      {benefits && benefits.length > 0 && (
        <div className="bg-accent px-6 py-4">
          {benefits.map((benefit, index) => (
            <p key={index} className="text-background text-base md:text-lg font-medium text-center">
              {benefit}
            </p>
          ))}
        </div>
      )}

      {/* Extras Section */}
      {extras && (
        <div className="bg-background px-6 py-4 border-y border-accent">
          <p className="text-white text-lg md:text-xl font-medium text-center">
            {extras}
          </p>
        </div>
      )}

      {/* Price Grid */}
      <div className="grid grid-cols-2">
        {/* Speed */}
        <div className="bg-background px-6 py-8 flex flex-col items-center justify-center">
          <span className="text-accent text-6xl md:text-7xl font-bold leading-none">
            {speed}
          </span>
          <span className="text-white text-2xl md:text-3xl font-bold mt-2">
            MEGA
          </span>
        </div>

        {/* Price */}
        <div className="bg-accent px-6 py-8 flex flex-col items-center justify-center">
          <span className="text-background text-base md:text-lg font-medium">
            por apenas
          </span>
          <div className="flex items-start">
            <span className="text-background text-5xl md:text-6xl font-bold leading-none">
              {price}
            </span>
            <span className="text-background text-2xl font-bold">,90</span>
          </div>
          <span className="text-background text-base md:text-lg font-medium mt-1">
            por mês
          </span>
        </div>
      </div>
    </Card>
  );
};

export default PlanCard;
