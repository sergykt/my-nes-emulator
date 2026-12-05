import { type FC, type ComponentProps, memo } from 'react';
import classNames from 'clsx';
import styles from './FancyLink.module.scss';

type FancyLinkProps = ComponentProps<'a'>;

const FancyLink: FC<FancyLinkProps> = memo((props) => {
  const { children, className, href, ...rest } = props;

  return (
    <a className={classNames(styles.fancyLink, className)} href={href} {...rest}>
      {children}
    </a>
  );
});

export default FancyLink;
