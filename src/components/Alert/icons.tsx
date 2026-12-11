import { RiVolumeMuteFill, RiVolumeUpFill } from 'react-icons/ri';
import { IoIosPause, IoIosPlay, IoMdSave } from 'react-icons/io';
import { ALERT_TYPE } from '@/types';

const icons = {
  [ALERT_TYPE.MUTE]: RiVolumeMuteFill,
  [ALERT_TYPE.UNMUTE]: RiVolumeUpFill,
  [ALERT_TYPE.START]: IoIosPlay,
  [ALERT_TYPE.PAUSE]: IoIosPause,
  [ALERT_TYPE.SAVE]: IoMdSave,
} as const;

export default icons;
