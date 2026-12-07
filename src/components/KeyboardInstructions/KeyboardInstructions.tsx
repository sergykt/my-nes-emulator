import { memo } from 'react';
import styles from './KeyboardInstructions.module.scss';

const KeyboardInstructions = memo(() => (
  <section className={styles.instructions} aria-label='Keyboard controls'>
    <details className={styles.disclosure}>
      <summary>Game controls</summary>
      <ul className={styles.keyList}>
        <li>
          <span>Move:</span>
          <kbd>Arrow keys</kbd>
        </li>

        <li>
          <span>Start:</span>
          <kbd>Enter</kbd>
        </li>

        <li>
          <span>Select:</span>
          <kbd>Right Shift</kbd>
        </li>

        <li>
          <span>Button A:</span>
          <kbd>S</kbd>
        </li>

        <li>
          <span>Button B:</span>
          <kbd>A</kbd>
        </li>

        <li>
          <span>Turbo A:</span>
          <kbd>X</kbd>
        </li>

        <li>
          <span>Turbo B:</span>
          <kbd>Z</kbd>
        </li>
      </ul>
    </details>

    <details className={styles.disclosure}>
      <summary>Emulator shortcuts</summary>
      <ul className={styles.keyList}>
        <li>
          <span>Pause/Resume:</span>
          <kbd>P</kbd>
        </li>

        <li>
          <span>Mute/Unmute:</span>
          <kbd>M</kbd>
        </li>

        <li>
          <span>Reset:</span>
          <span className={styles.keyCombination}>
            <kbd>Alt/Option</kbd>
            <span>+</span>
            <kbd>Shift</kbd>
            <span>+</span>
            <kbd>R</kbd>
          </span>
        </li>

        <li>
          <span>Save:</span>
          <span className={styles.keyCombination}>
            <kbd>Alt/Option</kbd>
            <span>+</span>
            <kbd>Shift</kbd>
            <span>+</span>
            <kbd>S</kbd>
          </span>
        </li>

        <li>
          <span>Load:</span>
          <span className={styles.keyCombination}>
            <kbd>Alt/Option</kbd>
            <span>+</span>
            <kbd>Shift</kbd>
            <span>+</span>
            <kbd>L</kbd>
          </span>
        </li>
      </ul>
    </details>
  </section>
));

export default KeyboardInstructions;
