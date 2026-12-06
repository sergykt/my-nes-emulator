import { BUTTONS, Buttons } from '@/types';

// These values were chosen based on the D-pad design and may need adjustments for different sizes or layouts
const LEFT_UP_TRIGGER_SIZE = 57;
const RIGHT_DOWN_TRIGGER_SIZE = 93;

export const getDpadButtons = (e: PointerEvent, dPadRect: DOMRect | null): Buttons[] => {
  const buttons: Buttons[] = [];

  if (!dPadRect) {
    return buttons;
  }

  const posX = e.clientX - dPadRect.left;
  const posY = e.clientY - dPadRect.top;

  if (posY < LEFT_UP_TRIGGER_SIZE) {
    buttons.push(BUTTONS.UP);
  }
  if (posX > RIGHT_DOWN_TRIGGER_SIZE) {
    buttons.push(BUTTONS.RIGHT);
  }
  if (posY > RIGHT_DOWN_TRIGGER_SIZE) {
    buttons.push(BUTTONS.DOWN);
  }
  if (posX < LEFT_UP_TRIGGER_SIZE) {
    buttons.push(BUTTONS.LEFT);
  }

  return buttons;
};

export const onKeyDown = (code: Buttons) => {
  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      code,
    })
  );
};

export const onKeyUp = (code: Buttons) => {
  document.dispatchEvent(
    new KeyboardEvent('keyup', {
      code,
    })
  );
};
