import {
  useState,
  memo,
  useCallback,
  type FC,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
} from 'react';
import { FaSearch } from 'react-icons/fa';
import { IoIosCloseCircle } from 'react-icons/io';
import classNames from 'clsx';
import games from '@/engine/games';
import styles from './SearchBar.module.scss';

const SearchBar: FC = memo(() => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  const handleClear = () => {
    setSearchQuery('');
    document.getElementById('game-name')?.focus();
  };

  const handleClose = useCallback(() => {
    setIsOpen(false);
    window.requestAnimationFrame(() => openerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    inputRef.current?.focus();

    const dialog = dialogRef.current;
    const handleDialogKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
        return;
      }

      if (event.key !== 'Tab' || !dialog) {
        return;
      }

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element.getClientRects().length > 0);
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) {
        event.preventDefault();
      } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    dialog?.addEventListener('keydown', handleDialogKeyDown);

    return () => {
      dialog?.removeEventListener('keydown', handleDialogKeyDown);
    };
  }, [handleClose, isOpen]);

  const filteredGames = games
    .filter(
      ({ name }) => searchQuery.length > 1 && name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .slice(0, 8);

  const getSearchResultsCount = (): string => {
    if (searchQuery.length === 0) {
      return '';
    }
    if (filteredGames.length > 0) {
      const plural = filteredGames.length > 1 ? 's' : '';
      return `${filteredGames.length} result${plural}`;
    }
    return 'No results';
  };

  const searchResultsCount = getSearchResultsCount();

  return (
    <div
      id='game-search-dialog'
      ref={dialogRef}
      className={classNames(styles.body, { [styles.open]: isOpen })}
      role={isOpen ? 'dialog' : undefined}
      aria-modal={isOpen || undefined}
      aria-label='Search games'
    >
      <button
        ref={openerRef}
        className={styles.mobileSearchButton}
        type='button'
        aria-label='Open game search'
        aria-haspopup='dialog'
        aria-controls='game-search-dialog'
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <FaSearch aria-hidden='true' size={18} />
      </button>
      <form id='searchForm' className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.formControl}>
          <label id='searchLabel' htmlFor='game-name' className={styles.label}>
            <span className='sr-only'>Search games</span>
            <span className={styles.icon}>
              <FaSearch aria-hidden='true' size={18} />
            </span>
            <input
              ref={inputRef}
              id='game-name'
              className={styles.input}
              type='text'
              name='gameName'
              placeholder='Search'
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              value={searchQuery}
              autoComplete='off'
              aria-describedby='search-results-count'
            />
          </label>
          {searchQuery.length > 0 && (
            <button
              className={styles.clearButton}
              type='button'
              aria-label='Clear search input'
              onClick={handleClear}
            >
              <IoIosCloseCircle aria-hidden='true' size={25} />
            </button>
          )}
        </div>
        <button className={styles.closeButton} type='button' onClick={handleClose}>
          Close
        </button>
      </form>
      {filteredGames.length > 0 && (
        <div className={styles.listBody}>
          <ul className={styles.list}>
            {filteredGames.map(({ id, name, shortName }) => (
              <li key={id}>
                <a className={styles.link} href={`/emulator/${shortName}`}>
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div id='search-results-count' className='sr-only' aria-live='polite'>
        {searchResultsCount}
      </div>
    </div>
  );
});

export default SearchBar;
