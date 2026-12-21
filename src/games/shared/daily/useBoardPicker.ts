import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

/** A single tab stop per picker. Measure the rendered row so zoom and wrapping work too. */
export function useBoardPicker(boards: readonly { id: string }[], inMenu: boolean) {
  const [selected, setSelected] = useState<string>();
  const active = boards.some((p) => p.id === selected) ? selected : boards[0]?.id;
  const returnToPicker = useRef(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (inMenu && returnToPicker.current && pickerRef.current) {
      returnToPicker.current = false;
      pickerRef.current.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
    }
  }, [inMenu]);

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const button = event.currentTarget;
    const buttons = Array.from(button.parentElement!.querySelectorAll('button'));
    const i = buttons.indexOf(button);
    let next = i;
    switch (event.key) {
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = buttons.length - 1;
        break;
      case 'ArrowLeft':
        next--;
        break;
      case 'ArrowRight':
        next++;
        break;
      case 'ArrowUp':
      case 'ArrowDown': {
        const columns = buttons.findIndex((b) => b.offsetTop !== buttons[0]!.offsetTop);
        if (columns > 0) next += event.key === 'ArrowDown' ? columns : -columns;
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    buttons[next]?.focus();
  }

  return {
    pickerRef,
    active,
    navigate,
    setSelected,
    playBoard: (id: string, onPlay: () => void) => {
      setSelected(id);
      returnToPicker.current = true;
      onPlay();
    },
  };
}
