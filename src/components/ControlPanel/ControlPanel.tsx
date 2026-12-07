import { memo, type FC } from 'react';
import { MdUnarchive } from 'react-icons/md';
import { IoMdPause, IoMdPlay, IoMdSave } from 'react-icons/io';
import { RiFullscreenLine, RiRestartFill, RiVolumeMuteFill, RiVolumeUpFill } from 'react-icons/ri';
import Button from '@/components/Button';
import styles from './ControlPanel.module.scss';

interface ControlPanelProps {
  isStarted: boolean;
  isPaused: boolean;
  isMuted: boolean;
  isLoadStateEnabled: boolean;
  onSaveState: () => Promise<void>;
  onLoadState: () => Promise<void>;
  onPause: () => void;
  onReset: () => void;
  onVolume: () => void;
  onFullScreen: () => void;
}

const ControlPanel: FC<ControlPanelProps> = memo((props) => {
  const {
    isStarted,
    isPaused,
    isMuted,
    isLoadStateEnabled,
    onSaveState,
    onLoadState,
    onPause,
    onReset,
    onVolume,
    onFullScreen,
  } = props;

  return (
    <div className={styles.controlPanel} role='group' aria-label='Game controls'>
      {isStarted && (
        <Button
          size='icon'
          onClick={onPause}
          aria-label={isPaused ? 'Resume game' : 'Pause game'}
          title={isPaused ? 'Resume' : 'Pause'}
        >
          {isPaused ? <IoMdPlay aria-hidden='true' /> : <IoMdPause aria-hidden='true' />}
        </Button>
      )}
      {isStarted && (
        <Button
          size='icon'
          onClick={onReset}
          aria-label='Reset game'
          title='Reset (Alt/Option + Shift + R)'
        >
          <RiRestartFill aria-hidden='true' />
        </Button>
      )}
      {isStarted && (
        <Button
          size='icon'
          onClick={() => onSaveState().catch(console.error)}
          aria-label='Save game state'
          title='Save (Alt/Option + Shift + S)'
        >
          <IoMdSave aria-hidden='true' />
        </Button>
      )}
      <Button
        size='icon'
        onClick={() => onLoadState().catch(console.error)}
        disabled={!isLoadStateEnabled}
        aria-label='Load game state'
        title='Load (Alt/Option + Shift + L)'
      >
        <MdUnarchive aria-hidden='true' />
      </Button>
      <Button
        size='icon'
        onClick={onVolume}
        aria-label={isMuted ? 'Unmute' : 'Mute'}
        title={isMuted ? 'Unmute' : 'Mute'}
      >
        {isMuted ? <RiVolumeMuteFill aria-hidden='true' /> : <RiVolumeUpFill aria-hidden='true' />}
      </Button>
      <Button size='icon' onClick={onFullScreen} aria-label='Full screen' title='Full screen'>
        <RiFullscreenLine aria-hidden='true' />
      </Button>
    </div>
  );
});

export default ControlPanel;
