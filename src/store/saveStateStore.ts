import { type EmulatorData } from 'jsnes';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { getSaveStateFromDB, saveStateToDB } from '@/utils';
import useEmulatorStore from './emulatorStore';

interface SaveState {
  activeGameId: string | null;
  hasSaveState: boolean;
}

interface SaveStateActions {
  checkSaveState: (gameId: string | null) => Promise<void>;
  saveState: (gameId: string, state: EmulatorData) => Promise<void>;
  loadSaveState: (gameId: string) => Promise<EmulatorData | undefined>;
}

const useSaveStateStore = create<SaveState & SaveStateActions>()(
  immer((set) => {
    let checkRevision = 0;

    return {
      activeGameId: null,
      hasSaveState: false,

      checkSaveState: async (gameId) => {
        const revision = ++checkRevision;
        set({ activeGameId: gameId, hasSaveState: false });

        if (!gameId) {
          return;
        }

        const savedState = await getSaveStateFromDB(gameId);
        if (revision === checkRevision) {
          set((state) => {
            state.hasSaveState = savedState !== undefined;
          });
        }
      },

      saveState: async (gameId, state) => {
        checkRevision += 1;
        useEmulatorStore.getState().setAlertType(null);
        await saveStateToDB(gameId, state);
        set({ activeGameId: gameId, hasSaveState: true });
        useEmulatorStore.getState().setAlertType('save');
      },

      loadSaveState: (gameId) => getSaveStateFromDB(gameId),
    };
  })
);

export default useSaveStateStore;
