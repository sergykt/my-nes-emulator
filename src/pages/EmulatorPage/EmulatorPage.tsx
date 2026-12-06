import type { FC, DragEvent, ChangeEvent } from 'react';
import { useEffect, useCallback, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { IoMdPause, IoMdPlay } from 'react-icons/io';
import { RiFullscreenLine, RiRestartFill, RiVolumeMuteFill, RiVolumeUpFill } from 'react-icons/ri';
import { useEmulatorStore, useRomStore } from '@/store';
import games from '@/engine/games';
import Button from '@/components/Button';
import PageLayout from '@/components/PageLayout';
import Screen from '@/components/Screen';
import GamesSwiper from '@/components/GamesSwiper';
import LocalRomsList from '@/components/LocalRomsList';
import InputButton from '@/components/InputFileButton';
import Container from '@/components/Container';
import styles from './EmulatorPage.module.scss';

const EmulatorPage: FC = () => {
  const [searchParams] = useSearchParams();
  const params = useParams();
  const {
    gameName,
    isStarted,
    isPaused,
    isMuted,
    setGameName,
    setGameRom,
    setFullScreen,
    fetchRom,
    togglePause,
    toggleVolume,
    NES,
  } = useEmulatorStore();
  const screenWrapperRef = useRef<HTMLDivElement>(null);

  const { saveRom, getRomById, initRoms } = useRomStore();

  useEffect(() => {
    const getRom = async () => {
      await initRoms();
      const gameNameLink = params.id;
      const idQuery = searchParams.get('id');

      if (idQuery && gameNameLink === 'local') {
        const localRom = getRomById(idQuery);
        if (localRom) {
          setGameName(localRom.name);
          setGameRom(localRom.romData);
        } else {
          setGameName('Not found');
        }
        return;
      }

      const currentGame = games.find((item) => item.shortName === gameNameLink);
      if (currentGame) {
        const { name, shortName } = currentGame;
        const romPath = `/games/${shortName}.nes`;
        setGameName(name);
        await fetchRom(romPath);
      } else {
        setGameName('Not found');
      }
    };

    getRom().catch(console.error);
  }, []);

  const resetHandler = useCallback(() => {
    NES?.reset();
  }, [NES]);

  const pauseHandler = useCallback(async () => {
    togglePause();
    await NES?.togglePause();
  }, [NES]);

  const volumeHandler = useCallback(() => {
    toggleVolume();
    NES?.toggleVolume();
  }, [NES, toggleVolume]);

  const fullScreenHandler = useCallback(async () => {
    const screenWrapper = screenWrapperRef.current;
    if (screenWrapper?.requestFullscreen) {
      await screenWrapper.requestFullscreen().catch(console.error);
      return;
    }

    setFullScreen(true);
  }, [setFullScreen]);

  const dropHandler = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer?.files[0];
    if (file) {
      saveRom(file).catch(console.error);
    }
  };

  const uploadRomHandler = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      saveRom(file).catch(console.error);
    }
  }, []);

  return (
    <PageLayout>
      <div
        className={styles.emulator}
        onDragEnter={(e) => e.preventDefault()}
        onDragLeave={(e) => e.preventDefault()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={dropHandler}
      >
        <Container className={styles.container}>
          <h1 className={styles.gameName}>{gameName}</h1>
          <Screen
            pauseHandler={pauseHandler}
            volumeHandler={volumeHandler}
            screenWrapperRef={screenWrapperRef}
          />
          <div className={styles.controlPanel} role='group' aria-label='Game controls'>
            {isStarted && (
              <Button
                size='icon'
                onClick={pauseHandler}
                aria-label={isPaused ? 'Resume game' : 'Pause game'}
                title={isPaused ? 'Resume' : 'Pause'}
              >
                {isPaused ? <IoMdPlay aria-hidden='true' /> : <IoMdPause aria-hidden='true' />}
              </Button>
            )}
            {isStarted && (
              <Button size='icon' onClick={resetHandler} aria-label='Reset game' title='Reset'>
                <RiRestartFill aria-hidden='true' />
              </Button>
            )}
            <Button
              size='icon'
              onClick={volumeHandler}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? (
                <RiVolumeMuteFill aria-hidden='true' />
              ) : (
                <RiVolumeUpFill aria-hidden='true' />
              )}
            </Button>
            <Button
              size='icon'
              onClick={fullScreenHandler}
              aria-label='Full screen'
              title='Full screen'
            >
              <RiFullscreenLine aria-hidden='true' />
            </Button>
          </div>
          <div className={styles.description}>
            <p>
              D-Pad: Arrows, Start: Enter, Select: Right Shift, Button A: S, Button B: A, Turbo A:
              X, Turbo B: Z. Pause Game: P, Mute: M.
            </p>
            <p>Also you can upload a ROM file to play it.</p>
          </div>
          <InputButton
            accept='.nes'
            name='rom'
            id='rom'
            title='Upload ROM'
            onChange={uploadRomHandler}
          />
          <LocalRomsList />
          <GamesSwiper />
        </Container>
      </div>
    </PageLayout>
  );
};

export default EmulatorPage;
