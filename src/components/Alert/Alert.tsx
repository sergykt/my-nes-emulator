import { memo } from 'react';
import { useEmulatorStore } from '@/store';
import icons from './icons';
import styles from './Alert.module.scss';

const Alert = memo(() => {
  const type = useEmulatorStore((state) => state.alertType);

  if (!type) {
    return null;
  }

  const Icon = icons[type];

  return (
    <div className={styles.alert} key={type}>
      <Icon className={styles.icon} aria-hidden='true' />
    </div>
  );
});

export default Alert;
