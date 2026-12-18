import { component$ } from '@builder.io/qwik';

import { manifest } from '~/utils/manifest';

export default component$(() => {
  return (
    <div class="flex flex-col items-center gap-4 text-center">
      <h1 class="text-3xl font-bold text-on-background md:text-6xl">
        <span class="bg-primary text-on-background text-shadow-lg/30">S</span>
        <span class="bg-[#ed1c24] text-on-background text-shadow-lg/30">y</span>
        <span class="bg-[#2e51a2] text-on-background text-shadow-lg/30">n</span>
        <span class="bg-[#00cdff] text-on-background text-shadow-lg/30">c</span>
        <span class="bg-[#FF5B38] text-on-background text-shadow-lg/30">r</span>
        <span class="bg-[#0C0F11] text-on-background text-shadow-lg/30">i</span>
        Bullet
        <span class="ml-2 text-base">(v{manifest.version})</span>
      </h1>
      <p class="max-w-xl text-sm text-on-surface-variant md:text-base">
        Connect your trackers, choose what to expose, and install the addon in
        Stremio. Changes are packed into the install link — no account needed.
      </p>
    </div>
  );
});
