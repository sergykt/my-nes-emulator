import { type FC, type ComponentProps, memo } from 'react';
import classNames from 'clsx';
import styles from './Button.module.scss';

type ButtonProps = ComponentProps<'button'> & {
  size?: 'default' | 'icon';
};

const Button: FC<ButtonProps> = memo((props) => {
  const { children, className, size = 'default', type, ...rest } = props;

  return (
    <button
      className={classNames(styles.button, size === 'icon' && styles.iconButton, className)}
      type={type === 'submit' ? 'submit' : 'button'}
      {...rest}
    >
      {children}
    </button>
  );
});

export default Button;
