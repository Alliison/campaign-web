import { Input } from "@/components/ui/input";
import { ChangeEvent, useMemo } from "react";
import {
  formatTaxId,
  validateTaxId,
  cleanTaxId,
  isCPF,
  isCNPJ,
} from "@/lib/taxid";

interface CPFInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

const CPFInput = ({ value, onChange, error, disabled }: CPFInputProps) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const formatted = formatTaxId(e.target.value);
    onChange(formatted);
  };

  const label = useMemo(() => {
    const digits = cleanTaxId(value);
    if (isCPF(digits)) return "CPF";
    if (isCNPJ(digits)) return "CNPJ";
    return "CPF ou CNPJ";
  }, [value]);

  return (
      <div className="w-full">
        <Input
            type="text"
            placeholder="CPF ou CNPJ"
            value={value}
            onChange={handleChange}
            disabled={disabled}
            // 14 (CPF) ou 18 (CNPJ). Use 18 para cobrir ambos.
            maxLength={18}
            inputMode="numeric"
            className={`text-lg h-14 ${error ? "border-destructive" : ""}`}
            aria-label={label}
            aria-invalid={!!error}
            aria-describedby={error ? "taxid-error" : undefined}
            autoComplete="off"
        />
        {error && (
            <p id="taxid-error" className="text-destructive text-sm mt-2" role="alert">
              {error}
            </p>
        )}
      </div>
  );
};

export default CPFInput;
