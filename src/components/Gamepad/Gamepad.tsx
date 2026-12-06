import { memo, useEffect, useRef } from 'react';
import classNames from 'clsx';
import { Buttons, BUTTONS } from '@/types';
import { onKeyDown, onKeyUp } from './utils';
import Dpad from './Dpad';
import styles from './Gamepad.module.scss';

const Gamepad = memo(() => {
  const controlsRef = useRef<HTMLDivElement>(null);
  const buttonARef = useRef<HTMLButtonElement>(null);
  const buttonBRef = useRef<HTMLButtonElement>(null);
  const turboButtonARef = useRef<HTMLButtonElement>(null);
  const turboButtonBRef = useRef<HTMLButtonElement>(null);
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const selectButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controlsElement = controlsRef.current;
    if (!controlsElement) {
      return;
    }

    const buttons = [
      { ref: buttonARef, button: BUTTONS.A },
      { ref: buttonBRef, button: BUTTONS.B },
      { ref: turboButtonARef, button: BUTTONS.TURBO_A },
      { ref: turboButtonBRef, button: BUTTONS.TURBO_B },
      { ref: startButtonRef, button: BUTTONS.START },
      { ref: selectButtonRef, button: BUTTONS.SELECT },
    ];

    const buttonsByElement = new Map<HTMLButtonElement, Buttons>();
    buttons.forEach(({ ref, button }) => {
      if (ref.current) {
        buttonsByElement.set(ref.current, button);
      }
    });

    const activePointers = new Map<number, Buttons | null>();
    const buttonPressCounts = new Map<Buttons, number>();

    const pressButton = (button: Buttons) => {
      const pressCount = buttonPressCounts.get(button) ?? 0;
      if (pressCount === 0) {
        onKeyDown(button);
      }
      buttonPressCounts.set(button, pressCount + 1);
    };

    const releaseButton = (button: Buttons) => {
      const pressCount = buttonPressCounts.get(button);
      if (pressCount === undefined) {
        return;
      }

      if (pressCount === 1) {
        buttonPressCounts.delete(button);
        onKeyUp(button);
      } else {
        buttonPressCounts.set(button, pressCount - 1);
      }
    };

    const getButtonAtPoint = (x: number, y: number) => {
      const element = document.elementFromPoint(x, y)?.closest('button');
      if (!(element instanceof HTMLButtonElement)) {
        return null;
      }

      return buttonsByElement.get(element) ?? null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (!(target instanceof HTMLButtonElement)) {
        return;
      }

      const button = buttonsByElement.get(target);
      if (!button) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      if (activePointers.has(e.pointerId)) {
        return;
      }

      activePointers.set(e.pointerId, button);
      pressButton(button);
      target.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!activePointers.has(e.pointerId)) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const currentButton = activePointers.get(e.pointerId) ?? null;
      const nextButton = getButtonAtPoint(e.clientX, e.clientY);
      if (currentButton === nextButton) {
        return;
      }

      if (currentButton) {
        releaseButton(currentButton);
      }
      if (nextButton) {
        pressButton(nextButton);
      }
      activePointers.set(e.pointerId, nextButton);
    };

    const handlePointerEnd = (e: PointerEvent) => {
      if (!activePointers.has(e.pointerId)) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const button = activePointers.get(e.pointerId);
      activePointers.delete(e.pointerId);
      if (button) {
        releaseButton(button);
      }
    };

    controlsElement.addEventListener('pointerdown', handlePointerDown);
    controlsElement.addEventListener('pointermove', handlePointerMove);
    controlsElement.addEventListener('pointerup', handlePointerEnd);
    controlsElement.addEventListener('pointercancel', handlePointerEnd);
    controlsElement.addEventListener('lostpointercapture', handlePointerEnd);

    return () => {
      controlsElement.removeEventListener('pointerdown', handlePointerDown);
      controlsElement.removeEventListener('pointermove', handlePointerMove);
      controlsElement.removeEventListener('pointerup', handlePointerEnd);
      controlsElement.removeEventListener('pointercancel', handlePointerEnd);
      controlsElement.removeEventListener('lostpointercapture', handlePointerEnd);
      activePointers.forEach((button) => {
        if (button) {
          releaseButton(button);
        }
      });
    };
  }, []);

  return (
    <div className={styles.gamepad}>
      <Dpad />
      <div className={styles.right} ref={controlsRef}>
        <div className={styles.buttonGroup}>
          <button
            className={classNames(styles.button, styles.buttonTurbo)}
            type='button'
            ref={turboButtonBRef}
          >
            B
          </button>
          <button
            className={classNames(styles.button, styles.buttonTurbo)}
            type='button'
            ref={turboButtonARef}
          >
            A
          </button>
        </div>
        <div className={styles.buttonGroup}>
          <button className={styles.button} type='button' ref={buttonBRef}>
            B
          </button>
          <button className={styles.button} type='button' ref={buttonARef}>
            A
          </button>
        </div>
        <div className={styles.buttonGroup}>
          <button
            id='select'
            className={styles.selectButton}
            aria-label='select'
            type='button'
            ref={selectButtonRef}
          />
          <button
            id='start'
            className={styles.selectButton}
            aria-label='start'
            type='button'
            ref={startButtonRef}
          />
        </div>
      </div>
    </div>
  );
});

export default Gamepad;
