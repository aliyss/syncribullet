import { component$ } from '@builder.io/qwik';
import { Link } from '@builder.io/qwik-city';

import { manifest } from '~/utils/manifest';

export default component$(() => {
  return (
    <footer class="border-t border-outline/30 py-6">
      <div class="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-on-surface-variant sm:flex-row">
        <p>syncribullet v{manifest.version} — mixing up synchronisation</p>
        <Link
          href="https://github.com/aliyss/syncribullet"
          target="_blank"
          class="transition-colors hover:text-primary"
        >
          Built with Qwik
        </Link>
      </div>
    </footer>
  );
});
