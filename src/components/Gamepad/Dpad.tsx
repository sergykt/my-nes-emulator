import { memo, useEffect, useRef } from 'react';
import { Buttons } from '@/types';
import { getDpadButtons, onKeyDown, onKeyUp } from './utils';
import styles from './Dpad.module.scss';

const Dpad = memo(() => {
  const dpadRef = useRef<HTMLDivElement>(null);
  const dpadRectRef = useRef<DOMRect | null>(null);
  const activeButtonsRef = useRef<Buttons[]>([]);
  const activePointerIdRef = useRef<number | null>(null);

  useEffect(() => {
    const dpadElement = dpadRef.current;
    if (!dpadElement) {
      return;
    }

    const releaseActiveButtons = () => {
      activeButtonsRef.current.forEach(onKeyUp);
      activeButtonsRef.current = [];
    };

    const releasePointer = (pointerId: number) => {
      if (activePointerIdRef.current !== pointerId) {
        return;
      }

      activePointerIdRef.current = null;
      releaseActiveButtons();
      dpadRectRef.current = null;
    };

    const joystickStart = (e: PointerEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (activePointerIdRef.current !== null) {
        return;
      }

      activePointerIdRef.current = e.pointerId;
      dpadRectRef.current = dpadElement.getBoundingClientRect();

      const buttons = getDpadButtons(e, dpadRectRef.current);
      buttons.forEach(onKeyDown);
      activeButtonsRef.current = buttons;
      dpadElement.setPointerCapture(e.pointerId);
    };

    const joystickEnd = (e: PointerEvent) => {
      if (activePointerIdRef.current !== e.pointerId) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      releasePointer(e.pointerId);
    };

    const joystickMove = (e: PointerEvent) => {
      if (activePointerIdRef.current !== e.pointerId) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const buttons = getDpadButtons(e, dpadRectRef.current);
      const addedButtons = buttons.filter((b) => !activeButtonsRef.current.includes(b));
      const removedButtons = activeButtonsRef.current.filter((b) => !buttons.includes(b));

      addedButtons.forEach(onKeyDown);
      removedButtons.forEach(onKeyUp);
      activeButtonsRef.current = buttons;
    };

    const handleLostPointerCapture = (e: PointerEvent) => {
      releasePointer(e.pointerId);
    };

    dpadElement.addEventListener('pointerdown', joystickStart);
    dpadElement.addEventListener('pointerup', joystickEnd);
    dpadElement.addEventListener('pointercancel', joystickEnd);
    dpadElement.addEventListener('pointermove', joystickMove);
    dpadElement.addEventListener('lostpointercapture', handleLostPointerCapture);

    return () => {
      dpadElement.removeEventListener('pointerdown', joystickStart);
      dpadElement.removeEventListener('pointerup', joystickEnd);
      dpadElement.removeEventListener('pointercancel', joystickEnd);
      dpadElement.removeEventListener('pointermove', joystickMove);
      dpadElement.removeEventListener('lostpointercapture', handleLostPointerCapture);
      releaseActiveButtons();
      activePointerIdRef.current = null;
      dpadRectRef.current = null;
    };
  }, []);

  return <div className={styles.dpad} role='button' aria-label='d-pad' ref={dpadRef} />;
});

export default Dpad;
