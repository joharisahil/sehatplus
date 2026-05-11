function ToastViewport({ toasts, onClose }) {
  return (
    <div className="fixed right-4 top-4 z-[60] space-y-3">
      {toasts.map((toast) => (
        <div key={toast.id} className="w-80 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-slate-200">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              <p className="mt-1 text-sm text-slate-500">{toast.message}</p>
            </div>
            <button className="text-slate-400 hover:text-slate-600" onClick={() => onClose(toast.id)}>
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ToastViewport;
