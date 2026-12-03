import type { ChangeEventHandler } from 'react';

type InputFieldProps = {
  id: string;
  label: string;
  name: string;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  type?: 'text' | 'email' | 'tel' | 'number';
  min?: number;
  step?: number;
  required?: boolean;
  error?: string;
  hint?: string;
};

export default function InputField({
  id,
  label,
  name,
  value,
  onChange,
  type = 'text',
  min,
  step,
  required = false,
  error,
  hint,
}: InputFieldProps) {
  const descriptionId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-[#1b2433]">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        min={min}
        step={step}
        value={value}
        onChange={onChange}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={descriptionId}
        className="min-h-11 w-full rounded-lg border border-[#d9dde4] bg-white px-3 py-2 text-sm text-[#1b2433] outline-none focus-visible:border-[#24427a] focus-visible:ring-2 focus-visible:ring-[#24427a]/20"
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-[#a23b32]">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-sm text-[#586274]">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
