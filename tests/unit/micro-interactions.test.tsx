import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Handoff } from '@/components/motion/Handoff';
import { Button } from '@/components/ui/button';
import { HoldButton } from '@/components/ui/hold-button';

const note = vi.hoisted(() => vi.fn());
vi.mock('@/lib/toast', () => ({ toast: { note } }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  Element.prototype.animate = vi.fn(
    () => ({ pause: vi.fn(), cancel: vi.fn() }) as unknown as Animation,
  ) as typeof Element.prototype.animate;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  note.mockClear();
});

const wait = (time: number) => act(() => vi.advanceTimersByTime(time));

describe('HoldButton', () => {
  const setup = () => {
    const onHold = vi.fn();
    render(
      <HoldButton onHold={onHold} warning="Delete it?">
        Delete
      </HoldButton>,
    );
    return { onHold, button: screen.getByRole('button', { name: 'Delete' }) };
  };

  it('acts once after a full press, and explains a short one', () => {
    const { onHold, button } = setup();
    fireEvent.pointerDown(button, { button: 0 });
    wait(300);
    fireEvent.pointerUp(button);
    wait(2000);
    expect(onHold).not.toHaveBeenCalled();
    expect(note).toHaveBeenCalledOnce();

    fireEvent.pointerDown(button, { button: 0 });
    wait(1000);
    fireEvent.pointerUp(button);
    fireEvent.click(button, { detail: 1 });
    expect(onHold).toHaveBeenCalledOnce();
    expect(note).toHaveBeenCalledOnce();
  });

  it('does nothing when the finger slides off or starts to scroll', () => {
    const { onHold, button } = setup();
    for (const leave of [fireEvent.pointerLeave, fireEvent.pointerCancel]) {
      fireEvent.pointerDown(button, { button: 0 });
      wait(300);
      leave(button);
      wait(2000);
    }
    expect(onHold).not.toHaveBeenCalled();
    expect(note).not.toHaveBeenCalled();
  });

  it('can be held with the keyboard', () => {
    const { onHold, button } = setup();
    fireEvent.keyDown(button, { key: 'Enter' });
    wait(500);
    fireEvent.keyDown(button, { key: 'Enter', repeat: true });
    wait(500);
    expect(onHold).toHaveBeenCalledOnce();
  });

  it('asks a screen reader, which can only click', () => {
    const { onHold, button } = setup();
    const ask = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    fireEvent.click(button, { detail: 0 });
    expect(onHold).not.toHaveBeenCalled();
    fireEvent.click(button, { detail: 0 });
    expect(ask).toHaveBeenCalledWith('Delete it?');
    expect(onHold).toHaveBeenCalledOnce();
  });
});

it('a button keeps its name and its place while it shows the tick', () => {
  render(<Button done>Save</Button>);
  const button = screen.getByRole('button', { name: 'Save' });
  expect(button).toBeEnabled();
  expect(button.querySelector('.check-draw')).toBeInTheDocument();
});

it('a skeleton hands over once, and never shows when the content was there from the start', () => {
  const ghost = <span>ghost</span>;
  const { rerender, unmount } = render(
    <Handoff ready={false} ghost={ghost}>
      {null}
    </Handoff>,
  );
  rerender(
    <Handoff ready ghost={ghost}>
      content
    </Handoff>,
  );
  expect(screen.getByText('content')).toBeInTheDocument();
  // The test browser only knows the older name of this event.
  for (const name of ['animationend', 'webkitAnimationEnd']) {
    const ghostNode = screen.queryByText('ghost')?.parentElement;
    if (ghostNode) fireEvent(ghostNode, new Event(name, { bubbles: true }));
  }
  expect(screen.queryByText('ghost')).not.toBeInTheDocument();
  unmount();
  render(
    <Handoff ready ghost={ghost}>
      content
    </Handoff>,
  );
  expect(screen.queryByText('ghost')).not.toBeInTheDocument();
});
