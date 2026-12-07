import type { FC, DragEvent, ChangeEvent } from 'react';
import { useEffect, useCallback, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useEmulatorStore, useRomStore, useSaveStateStore } from '@/store';
import games from '@/engine/games';
import PageLayout from '@/components/PageLayout';
import Screen from '@/components/Screen';
import GamesSwiper from '@/components/GamesSwiper';
import LocalRomsList from '@/components/LocalRomsList';
import InputButton from '@/components/InputFileButton';
import Container from '@/components/Container';
import ControlPanel from '@/components/ControlPanel';
import styles from './EmulatorPage.module.scss';

const EmulatorPage: FC = () => {
  const [searchParams] = useSearchParams();
  const params = useParams();
  const {
    gameName,
    isStarted,
    isPaused,
    isMuted,
    gameRom,
    setGameName,
    setGameRom,
    setFullScreen,
    startGame,
    fetchRom,
    togglePause,
    toggleVolume,
    NES,
  } = useEmulatorStore();
  const screenWrapperRef = useRef<HTMLDivElement>(null);

  const { saveRom, getRomById, initRoms } = useRomStore();

  const gameId = params.id === 'local' ? searchParams.get('id') : params.id;
  const saveStateId = gameId ? `${params.id === 'local' ? 'local' : 'game'}:${gameId}` : null;
  const {
    checkSaveState,
    saveState,
    loadSaveState,
    activeGameId,
    hasSaveState: hasSaveStateForActiveGame,
  } = useSaveStateStore();
  const hasSaveState = activeGameId === saveStateId && hasSaveStateForActiveGame;
  const isLoadStateEnabled = Boolean(hasSaveState && NES && saveStateId && gameRom);

  useEffect(() => {
    checkSaveState(saveStateId).catch(console.error);
  }, [checkSaveState, saveStateId]);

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

  const saveStateHandler = useCallback(async () => {
    if (!NES || !saveStateId) {
      throw new Error('Unable to save state without an active game');
    }

    await saveState(saveStateId, NES.getSaveState());
  }, [NES, saveState, saveStateId]);

  const loadStateHandler = useCallback(async () => {
    if (!NES || !saveStateId) {
      throw new Error('Unable to load state without an active game');
    }

    const state = await loadSaveState(saveStateId);
    if (!state) {
      throw new Error(`No saved state found for ${gameName}`);
    }

    if (!isStarted) {
      if (!gameRom) {
        throw new Error('Unable to load state before the game ROM is ready');
      }

      NES.loadRom(gameRom);
      NES.subscribeEvents();
    }

    NES.loadSaveState(state);

    if (!isStarted) {
      await NES.startGame();
      startGame();
    }
  }, [NES, gameName, gameRom, isStarted, loadSaveState, saveStateId, startGame]);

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
            resetHandler={resetHandler}
            volumeHandler={volumeHandler}
            saveStateHandler={saveStateHandler}
            loadStateHandler={loadStateHandler}
            isLoadStateEnabled={isLoadStateEnabled}
            screenWrapperRef={screenWrapperRef}
          />
          <ControlPanel
            isStarted={isStarted}
            isPaused={isPaused}
            isMuted={isMuted}
            isLoadStateEnabled={isLoadStateEnabled}
            onSaveState={saveStateHandler}
            onLoadState={loadStateHandler}
            onPause={pauseHandler}
            onReset={resetHandler}
            onVolume={volumeHandler}
            onFullScreen={fullScreenHandler}
          />
          <div className={styles.description}>
            <p>
              D-Pad: Arrows, Start: Enter, Select: Right Shift, Button A: S, Button B: A, Turbo A:
              X, Turbo B: Z. Pause: P, Mute: M, Reset: Alt/Option+Shift+R, Save: Alt/Option+Shift+S,
              Load: Alt/Option+Shift+L.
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
