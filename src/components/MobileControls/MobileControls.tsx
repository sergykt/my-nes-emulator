import { memo, type FC } from 'react';
import { BiExitFullscreen } from 'react-icons/bi';
import { IoMdPause, IoMdPlay, IoMdSave } from 'react-icons/io';
import { MdUnarchive } from 'react-icons/md';
import { RiRestartFill, RiVolumeMuteFill, RiVolumeUpFill } from 'react-icons/ri';
import styles from './MobileControls.module.scss';

interface MobileControlsProps {
  isStarted: boolean;
  isPaused: boolean;
  isMuted: boolean;
  isLoadStateEnabled: boolean;
  saveStateHandler: () => Promise<void>;
  loadStateHandler: () => Promise<void>;
  volumeHandler: () => void;
  pauseHandler: () => void;
  resetHandler: () => void;
  exitFullScreenHandler: () => void;
}

const MobileControls: FC<MobileControlsProps> = memo((props) => {
  const {
    isStarted,
    isPaused,
    isMuted,
    isLoadStateEnabled,
    saveStateHandler,
    loadStateHandler,
    resetHandler,
    volumeHandler,
    pauseHandler,
    exitFullScreenHandler,
  } = props;

  return (
    <div className={styles.wrapper}>
      <div className={styles.controls}>
        {isStarted && (
          <button
            className={styles.controlsButton}
            onClick={resetHandler}
            type='button'
            aria-label='reset game'
          >
            <RiRestartFill aria-hidden='true' />
          </button>
        )}
        {isStarted && (
          <button
            className={styles.controlsButton}
            onClick={saveStateHandler}
            type='button'
            aria-label='save state'
          >
            <IoMdSave aria-hidden='true' />
          </button>
        )}
        {isLoadStateEnabled && (
          <button
            className={styles.controlsButton}
            onClick={loadStateHandler}
            type='button'
            aria-label='load state'
          >
            <MdUnarchive aria-hidden='true' />
          </button>
        )}
      </div>
      <div className={styles.controls}>
        <button
          className={styles.controlsButton}
          onClick={volumeHandler}
          type='button'
          aria-label={isMuted ? 'unmute' : 'mute'}
        >
          {isMuted ? (
            <RiVolumeMuteFill aria-hidden='true' />
          ) : (
            <RiVolumeUpFill aria-hidden='true' />
          )}
        </button>
        {isStarted && (
          <button
            className={styles.controlsButton}
            onClick={pauseHandler}
            type='button'
            aria-label={isPaused ? 'resume game' : 'pause game'}
          >
            {isPaused ? <IoMdPlay aria-hidden='true' /> : <IoMdPause aria-hidden='true' />}
          </button>
        )}
        <button
          className={styles.controlsButton}
          onClick={exitFullScreenHandler}
          type='button'
          aria-label='leave full screen'
        >
          <BiExitFullscreen aria-hidden='true' />
        </button>
      </div>
    </div>
  );
});

export default MobileControls;
