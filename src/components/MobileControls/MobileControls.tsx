import { memo, type FC } from 'react';
import { BiExitFullscreen } from 'react-icons/bi';
import { IoMdPause, IoMdPlay } from 'react-icons/io';
import { RiVolumeMuteFill, RiVolumeUpFill } from 'react-icons/ri';
import styles from './MobileControls.module.scss';

interface MobileControlsProps {
  isStarted: boolean;
  isPaused: boolean;
  isMuted: boolean;
  volumeHandler: () => void;
  pauseHandler: () => void;
  exitFullScreenHandler: () => void;
}

const MobileControls: FC<MobileControlsProps> = memo((props) => {
  const { isStarted, isPaused, isMuted, volumeHandler, pauseHandler, exitFullScreenHandler } =
    props;

  return (
    <div className={styles.controls}>
      <button
        className={styles.controlsButton}
        onClick={volumeHandler}
        type='button'
        aria-label={isMuted ? 'unmute' : 'mute'}
      >
        {isMuted ? <RiVolumeMuteFill aria-hidden='true' /> : <RiVolumeUpFill aria-hidden='true' />}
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
  );
});

export default MobileControls;
