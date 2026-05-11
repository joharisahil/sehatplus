import { useState } from 'react';

export function useModal(initialValue = false) {
  const [open, setOpen] = useState(initialValue);

  return {
    open,
    onOpen: () => setOpen(true),
    onClose: () => setOpen(false),
    setOpen
  };
}
