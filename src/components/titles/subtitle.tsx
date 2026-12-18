import { Slot, component$ } from '@builder.io/qwik';

export default component$(() => {
  return (
    <h3 class="text-[11px] font-semibold tracking-[0.18em] text-on-surface-variant uppercase">
      <Slot />
    </h3>
  );
});
