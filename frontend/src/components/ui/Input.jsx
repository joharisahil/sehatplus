import React from 'react';

const Input = React.forwardRef(({ label, error, helperText, ...props }, ref) => {
  return (
    <label className="block">
      {label ? (
        <span className="mb-2 block text-sm font-medium text-slate-700">
          {label}
        </span>
      ) : null}

      <input
        ref={ref}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        {...props}
      />

      {error ? (
        <span className="mt-1 block text-sm text-rose-600">
          {error}
        </span>
      ) : null}

      {!error && helperText ? (
        <span className="mt-1 block text-xs text-slate-500">
          {helperText}
        </span>
      ) : null}
    </label>
  );
});

Input.displayName = 'Input';

export default Input;