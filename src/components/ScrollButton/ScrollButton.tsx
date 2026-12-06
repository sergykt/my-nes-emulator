import { useEffect, useState, memo } from 'react';
import classNames from 'clsx';
import Button from '@/components/Button';
import styles from './ScrollButton.module.scss';

const ScrollButton = memo(() => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;

      if (scrollY > 450) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });

    document.getElementById('main-content')?.focus({
      preventScroll: true,
    });
  };

  const className = classNames(styles.scrollButton, { [styles.visible]: isVisible });

  return (
    <Button
      size='icon'
      className={className}
      aria-label='scroll to top'
      aria-hidden={!isVisible}
      disabled={!isVisible}
      onClick={scrollToTop}
    >
      <span className={styles.arrow} aria-hidden='true'>
        {'>'}
      </span>
    </Button>
  );
});

export default ScrollButton;
