'use client'

// A client component: React Router 8's `react-server` entry has no `useInRouterContext`, so in RSC
// mode this module must run on the client (like NextLinkButton). Outside RSC the directive is ignored.
import { Link, useInRouterContext } from 'react-router'

import { buttonClassName, iconSizeMap } from '../Button/Button.shared'
import { Icon } from '../Icon'

import type { LinkButtonProps } from './LinkButton.types'

/**
 * LinkButton — a react-router `<Link>` wearing the Button skin (a routing adapter around the Button
 * presentational core). Use the plain `Button` when you don't need a link.
 *
 * @param props - {@link LinkButtonProps}
 * @returns The rendered router link styled as a button.
 * @throws {Error} When rendered outside a `react-router` router — React Router 8's own `<Link>` would
 *   fail there with an unrelated `TypeError` (it reads the router's `basename` before any check).
 */
export function LinkButton({
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  className,
  children,
  ...rest
}: Readonly<LinkButtonProps>) {
  if (!useInRouterContext()) {
    throw new Error(
      'LinkButton must be rendered inside a react-router <Router> (e.g. <RouterProvider>). ' +
        'Outside a router, use the plain Button.'
    )
  }

  return (
    <Link
      className={buttonClassName({ variant, size, iconPosition, className })}
      {...rest}
    >
      {icon ? <Icon name={icon} size={iconSizeMap[size]} /> : null}
      {children}
    </Link>
  )
}

export default LinkButton
