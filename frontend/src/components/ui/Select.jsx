import React from 'react';

const Select = React.forwardRef(
  ({ label, error, options = [], ...props }, ref) => {
    return (
      <label className="block">
        {label ? (
          <span className="mb-2 block text-sm font-medium text-slate-700">
            {label}
          </span>
        ) : null}

        <select
          ref={ref}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        {error ? (
          <span className="mt-1 block text-sm text-rose-600">
            {error}
          </span>
        ) : null}
      </label>
    );
  }
);

Select.displayName = 'Select';

export default Select;