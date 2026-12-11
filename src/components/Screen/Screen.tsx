import { useEffect, type FC, type RefObject, useRef, useCallback, memo } from 'react';
import { isMobile, isIOS, isSafari } from 'react-device-detect';
import classNames from 'clsx';
import { useEmulatorStore } from '@/store';
import { useCursor } from '@/hooks';
import { BUTTONS } from '@/types';
import Alert from '@/components/Alert';
import Gamepad from '@/components/Gamepad';
import Button from '@/components/Button';
import styles from './Screen.module.scss';
import MobileControls from '../MobileControls';

interface ScreenProps {
  pauseHandler: () => void;
  resetHandler: () => void;
  volumeHandler: () => void;
  saveStateHandler: () => Promise<void>;
  loadStateHandler: () => Promise<void>;
  isLoadStateEnabled: boolean;
  screenWrapperRef: RefObject<HTMLDivElement>;
}

const Screen: FC<ScreenProps> = memo(
  ({
    pauseHandler,
    resetHandler,
    volumeHandler,
    saveStateHandler,
    loadStateHandler,
    isLoadStateEnabled,
    screenWrapperRef,
  }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const {
      NES,
      gameRom,
      isStarted,
      isMuted,
      isPaused,
      isFullScreen,
      startGame,
      setFullScreen,
      initNES,
    } = useEmulatorStore();

    const { cursorHidden, onMouseMove } = useCursor();

    const startHandler = useCallback(async () => {
      if (NES && gameRom) {
        NES.loadRom(gameRom);
        NES.subscribeEvents();
        await NES.startGame();
      }
      startGame();
    }, [gameRom, NES]);

    const exitFullScreenHandler = useCallback(async () => {
      const screenWrapper = screenWrapperRef.current;
      if (
        screenWrapper &&
        document.fullscreenElement === screenWrapper &&
        document.exitFullscreen
      ) {
        await document.exitFullscreen().catch(console.error);
        return;
      }

      setFullScreen(false);
    }, [screenWrapperRef, setFullScreen]);

    useEffect(() => {
      if (canvasRef.current) {
        initNES({
          canvasEl: canvasRef.current,
          buttons: BUTTONS,
        });
      }

      return () => {
        useEmulatorStore.getState().NES?.unsubscribeEvents();
      };
    }, []);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas || !isStarted) {
        return;
      }

      const onTouchStart = (event: TouchEvent) => {
        event.preventDefault();
        event.stopPropagation();
      };

      canvas.addEventListener('touchstart', onTouchStart, { passive: false });

      return () => {
        canvas.removeEventListener('touchstart', onTouchStart);
      };
    }, [isStarted]);

    useEffect(() => {
      const onFullScreenChange = () => {
        setFullScreen(document.fullscreenElement === screenWrapperRef.current);
      };

      const gestureStart = (e: Event) => {
        e.preventDefault();
      };

      const gestureEnd = (e: Event) => {
        e.preventDefault();
      };

      const gestureChange = (e: Event) => {
        e.preventDefault();
      };

      document.addEventListener('fullscreenchange', onFullScreenChange);
      if (isIOS || isSafari) {
        document.addEventListener('gesturestart', gestureStart, { passive: false });
        document.addEventListener('gestureend', gestureEnd, { passive: false });
        document.addEventListener('gesturechange', gestureChange, { passive: false });
      }

      return () => {
        document.removeEventListener('fullscreenchange', onFullScreenChange);
        if (isIOS || isSafari) {
          document.removeEventListener('gesturestart', gestureStart);
          document.removeEventListener('gestureend', gestureEnd);
          document.removeEventListener('gesturechange', gestureChange);
        }
      };
    }, [screenWrapperRef, setFullScreen]);

    useEffect(() => {
      const onKeyDown = (e: KeyboardEvent) => {
        const target = e.target;
        if (
          target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement ||
          (target instanceof HTMLElement && target.isContentEditable)
        ) {
          return;
        }

        if (e.altKey && e.shiftKey && e.code === 'KeyS') {
          e.preventDefault();
          e.stopPropagation();
          if (isStarted && !e.repeat) {
            saveStateHandler().catch(console.error);
          }
        } else if (e.altKey && e.shiftKey && e.code === 'KeyL') {
          e.preventDefault();
          e.stopPropagation();
          if (isLoadStateEnabled && !e.repeat) {
            loadStateHandler().catch(console.error);
          }
        } else if (e.altKey && e.shiftKey && e.code === 'KeyR') {
          e.preventDefault();
          e.stopPropagation();
          if (isStarted && !e.repeat) {
            resetHandler();
          }
        } else if (isStarted && e.code === 'KeyP') {
          pauseHandler();
        } else if (isStarted && e.code === 'KeyM') {
          volumeHandler();
        }
      };

      document.body.addEventListener('keydown', onKeyDown);

      return () => {
        document.body.removeEventListener('keydown', onKeyDown);
      };
    }, [
      isStarted,
      isLoadStateEnabled,
      loadStateHandler,
      pauseHandler,
      resetHandler,
      saveStateHandler,
      volumeHandler,
    ]);

    const screenClassName = classNames(styles.screen, {
      [styles.fullscreen]: isFullScreen,
      [styles.cursorNone]: isFullScreen && cursorHidden && isStarted,
    });

    return (
      <div className={screenClassName} ref={screenWrapperRef} onMouseMove={onMouseMove}>
        <canvas className={styles.canvas} id='game' width={256} height={240} ref={canvasRef} />
        <Alert />
        {!isStarted && gameRom && (
          <Button className={styles.startButton} onClick={startHandler}>
            Start
          </Button>
        )}
        {isMobile && isStarted && isFullScreen && <Gamepad />}
        {isMobile && isFullScreen && (
          <MobileControls
            isStarted={isStarted}
            isPaused={isPaused}
            isMuted={isMuted}
            isLoadStateEnabled={isLoadStateEnabled}
            saveStateHandler={saveStateHandler}
            loadStateHandler={loadStateHandler}
            resetHandler={resetHandler}
            volumeHandler={volumeHandler}
            pauseHandler={pauseHandler}
            exitFullScreenHandler={exitFullScreenHandler}
          />
        )}
      </div>
    );
  }
);

export default Screen;
