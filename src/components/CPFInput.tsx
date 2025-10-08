import { Input } from "@/components/ui/input";
import { formatCPF } from "@/lib/cpf";
import { ChangeEvent } from "react";

interface CPFInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

const CPFInput = ({ value, onChange, error, disabled }: CPFInputProps) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    onChange(formatted);
  };

  return (
    <div className="w-full">
      <Input
        type="text"
        placeholder="000.000.000-00"
        value={value}
        onChange={handleChange}
        disabled={disabled}
        maxLength={14}
        className={`text-lg h-14 ${error ? 'border-destructive' : ''}`}
        aria-label="CPF"
        aria-invalid={!!error}
        aria-describedby={error ? "cpf-error" : undefined}
      />
      {error && (
        <p id="cpf-error" className="text-destructive text-sm mt-2" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};

export default CPFInput;
