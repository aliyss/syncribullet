import { component$ } from '@builder.io/qwik';
import { Link } from '@builder.io/qwik-city';

import { GithubIcon } from '../icons/github';

export default component$(() => {
  return (
    <header class="sticky top-0 z-30 border-b border-outline/30 bg-background/70 backdrop-blur-xl">
      <div class="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" class="group flex items-center gap-2.5">
          <img
            src="/android-chrome-192x192.png"
            alt="syncribullet logo"
            width="32"
            height="32"
            class="h-8 w-8 rounded-lg object-contain"
          />
          <span class="text-sm font-bold tracking-tight text-on-background transition-colors group-hover:text-primary">
            syncribullet
          </span>
        </Link>
        <nav class="flex items-center gap-2">
          <Link
            href="https://github.com/aliyss/syncribullet"
            target="_blank"
            class="inline-flex items-center gap-2 rounded-lg border border-outline/50 px-3 py-1.5 text-xs font-medium text-on-surface-variant transition-colors hover:border-primary/50 hover:text-on-surface"
          >
            <GithubIcon class="h-3.5 w-3.5" />
            GitHub
          </Link>
        </nav>
      </div>
    </header>
  );
});
