import type { ChangeEventHandler } from 'react';

type TextAreaProps = {
  id: string;
  label: string;
  name: string;
  value: string;
  onChange: ChangeEventHandler<HTMLTextAreaElement>;
  required?: boolean;
  error?: string;
};

export default function TextArea({
  id,
  label,
  name,
  value,
  onChange,
  required = false,
  error,
}: TextAreaProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-[#1b2433]">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        rows={5}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full resize-y rounded-lg border border-[#d9dde4] bg-white px-3 py-2 text-sm leading-6 text-[#1b2433] outline-none focus-visible:border-[#24427a] focus-visible:ring-2 focus-visible:ring-[#24427a]/20"
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-[#a23b32]">
          {error}
        </p>
      )}
    </div>
  );
}
