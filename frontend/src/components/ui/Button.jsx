import classNames from '../../utils/classNames';

function Button({
  children,
  variant = 'primary',
  className,
  loading = false,
  disabled = false,
  ...props
}) {
  const styles = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700',
    secondary: 'bg-slate-100 text-slate-800 hover:bg-slate-200',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
    ghost: 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
  };

  return (
    <button
      className={classNames(
        'inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
        styles[variant],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? 'Please wait...' : children}
    </button>
  );
}

export default Button;
