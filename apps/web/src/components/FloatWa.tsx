'use client';

import { waLink } from '@pdf-wallah/shared';
import { Icon } from './BrandIcons';

export function FloatWa() {
  return (
    <a
      className="float-wa"
      href={waLink('Namaste, mujhe demo chahiye. Kripya jaankari bhejiye.')}
      target="_blank"
      rel="noopener"
      aria-label="WhatsApp par demo ke liye message karo"
    >
      <Icon name="wa" /> Demo Dekho
    </a>
  );
}
