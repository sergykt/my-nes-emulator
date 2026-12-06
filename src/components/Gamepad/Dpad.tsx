import { memo, useEffect, useRef } from 'react';
import { Buttons } from '@/types';
import { getButtons, onKeyDown, onKeyUp } from './utils';
import styles from './Dpad.module.scss';

const Dpad = memo(() => {
  const dpadRef = useRef<HTMLDivElement>(null);
  const dpadRectRef = useRef<DOMRect | null>(null);
  const activeButtonsRef = useRef<Buttons[]>([]);

  useEffect(() => {
    const dpadElement = dpadRef.current;
    if (!dpadElement) {
      return;
    }

    const releaseActiveButtons = () => {
      activeButtonsRef.current.forEach(onKeyUp);
      activeButtonsRef.current = [];
    };

    const joystickStart = (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();

      dpadRectRef.current = dpadElement.getBoundingClientRect();

      const buttons = getButtons(e, dpadRectRef.current);
      buttons.forEach(onKeyDown);
      activeButtonsRef.current = buttons;
    };

    const joystickEnd = (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();

      releaseActiveButtons();
      dpadRectRef.current = null;
    };

    const joystickMove = (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const buttons = getButtons(e, dpadRectRef.current);
      const addedButtons = buttons.filter((b) => !activeButtonsRef.current.includes(b));
      const removedButtons = activeButtonsRef.current.filter((b) => !buttons.includes(b));

      addedButtons.forEach(onKeyDown);
      removedButtons.forEach(onKeyUp);
      activeButtonsRef.current = buttons;
    };

    dpadElement.addEventListener('touchstart', joystickStart, { passive: false });
    dpadElement.addEventListener('touchend', joystickEnd, { passive: false });
    dpadElement.addEventListener('touchcancel', joystickEnd, { passive: false });
    dpadElement.addEventListener('touchmove', joystickMove, { passive: false });

    return () => {
      dpadElement.removeEventListener('touchstart', joystickStart);
      dpadElement.removeEventListener('touchend', joystickEnd);
      dpadElement.removeEventListener('touchcancel', joystickEnd);
      dpadElement.removeEventListener('touchmove', joystickMove);
      releaseActiveButtons();
      dpadRectRef.current = null;
    };
  }, []);

  return <div className={styles.dpad} role='button' aria-label='d-pad' ref={dpadRef} />;
});

export default Dpad;
