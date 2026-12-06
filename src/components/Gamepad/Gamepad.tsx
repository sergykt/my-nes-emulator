import { memo, useEffect, useRef } from 'react';
import classNames from 'clsx';
import { Buttons, BUTTONS } from '@/types';
import { onKeyDown, onKeyUp } from './utils';
import Dpad from './Dpad';
import styles from './Gamepad.module.scss';

const Gamepad = memo(() => {
  const buttonARef = useRef<HTMLButtonElement>(null);
  const buttonBRef = useRef<HTMLButtonElement>(null);
  const turboButtonARef = useRef<HTMLButtonElement>(null);
  const turboButtonBRef = useRef<HTMLButtonElement>(null);
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const selectButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const activeButtons = new Set<Buttons>();
    const buttons = [
      { ref: buttonARef, button: BUTTONS.A },
      { ref: buttonBRef, button: BUTTONS.B },
      { ref: turboButtonARef, button: BUTTONS.TURBO_A },
      { ref: turboButtonBRef, button: BUTTONS.TURBO_B },
      { ref: startButtonRef, button: BUTTONS.START },
      { ref: selectButtonRef, button: BUTTONS.SELECT },
    ];

    const releaseButton = (button: Buttons) => {
      if (activeButtons.delete(button)) {
        onKeyUp(button);
      }
    };

    const handleTouchStart = (button: Buttons) => (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!activeButtons.has(button)) {
        activeButtons.add(button);
        onKeyDown(button);
      }
    };

    const handleTouchEnd = (button: Buttons) => (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      releaseButton(button);
    };

    const subscriptions: {
      element: HTMLButtonElement;
      button: Buttons;
      onTouchStart: (e: TouchEvent) => void;
      onTouchEnd: (e: TouchEvent) => void;
    }[] = [];

    buttons.forEach(({ ref, button }) => {
      const element = ref.current;
      if (element) {
        const onTouchStart = handleTouchStart(button);
        const onTouchEnd = handleTouchEnd(button);
        subscriptions.push({ element, button, onTouchStart, onTouchEnd });

        element.addEventListener('touchstart', onTouchStart, { passive: false });
        element.addEventListener('touchend', onTouchEnd, { passive: false });
        element.addEventListener('touchcancel', onTouchEnd, { passive: false });
      }
    });

    return () => {
      subscriptions.forEach(({ element, onTouchStart, onTouchEnd }) => {
        element.removeEventListener('touchstart', onTouchStart);
        element.removeEventListener('touchend', onTouchEnd);
        element.removeEventListener('touchcancel', onTouchEnd);
      });
      [...activeButtons].forEach(releaseButton);
    };
  }, []);

  return (
    <div className={styles.gamepad}>
      <Dpad />
      <div className={styles.right}>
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
