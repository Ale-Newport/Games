// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Sketchpad } from './Sketchpad';
import type { Stroke } from './doodle';
afterEach(cleanup);

it('only commits the drawing pointer and drops interrupted ink without changing earlier strokes', () => {
  const onStrokes = vi.fn();
  const saved: Stroke[] = [[[9], [14]]];
  const draw = (drawing: boolean) => (
    <Sketchpad strokes={saved} drawing={drawing} onStrokes={onStrokes} label="Paper" />
  );
  const { rerender } = render(draw(true));
  const pad = screen.getByRole('img');
  pad.getBoundingClientRect = () => new DOMRect(0, 0, 256, 256);
  const pen = { pointerId: 5, isPrimary: true, clientX: 21, clientY: 45, button: 0 };
  const other = { ...pen, pointerId: 6, clientX: 180, isPrimary: false };
  fireEvent.pointerDown(pad, pen);
  fireEvent.pointerDown(pad, other);
  fireEvent.pointerMove(pad, other);
  fireEvent.pointerUp(pad, other);
  expect(onStrokes).not.toHaveBeenCalled();
  fireEvent.pointerMove(pad, { ...pen, clientX: 36 });
  fireEvent.pointerUp(pad, pen);
  expect(onStrokes).toHaveBeenCalledExactlyOnceWith([
    ...saved,
    [
      [21, 36],
      [45, 45],
    ],
  ]);
  for (const event of [fireEvent.pointerCancel, fireEvent.lostPointerCapture]) {
    fireEvent.pointerDown(pad, pen);
    event(pad, pen);
    fireEvent.pointerUp(pad, pen);
  }
  fireEvent.pointerDown(pad, { ...pen, button: 2 });
  fireEvent.pointerUp(pad, pen);
  fireEvent.pointerDown(pad, other);
  fireEvent.pointerUp(pad, other);
  fireEvent.pointerDown(pad, pen);
  rerender(draw(false));
  rerender(draw(true));
  fireEvent.pointerUp(pad, pen);
  expect(onStrokes).toHaveBeenCalledTimes(1);
});
