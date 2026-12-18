import { Slot, component$, useSignal } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

export interface TabProps<T extends string = string> {
  activeTab: T;
  tabs: T[];
  onTabChange$: PropFunction<(tab: T) => void>;
  overflow?: boolean;
}

export default component$<TabProps>(
  ({ activeTab, tabs, onTabChange$, overflow = true }) => {
    const tabRef = useSignal<Element | undefined>(undefined);

    return (
      <div class="flex w-full flex-col gap-4">
        <div
          class="inline-flex w-full flex-row gap-1 overflow-x-auto rounded-2xl border border-outline/40 bg-surface-container-low/60 p-1"
          ref={tabRef}
        >
          {Object.values(tabs).map((tab) => (
            <button
              key={tab}
              onClick$={() => {
                onTabChange$(tab);
                setTimeout(() => {
                  if (tabRef.value) {
                    tabRef.value.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                      inline: 'start',
                    });
                  }
                }, 300);
              }}
              class={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                activeTab === tab
                  ? 'bg-surface-container-highest text-on-background shadow-sm ring-1 ring-primary/30'
                  : 'text-on-surface-variant hover:bg-surface-container-high/60 hover:text-on-surface'
              }`}
            >
              {activeTab === tab && (
                <span class="h-1.5 w-1.5 rounded-full bg-primary" />
              )}
              {tab}
            </button>
          ))}
        </div>
        <div
          class={`flex flex-col ${overflow ? 'max-h-[34rem] overflow-y-auto pr-1' : ''}`}
        >
          <Slot />
        </div>
      </div>
    );
  },
);
