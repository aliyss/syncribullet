import { Slot, component$ } from '@builder.io/qwik';
import type { QwikIntrinsicElements } from '@builder.io/qwik';

export type ButtonProps = QwikIntrinsicElements['button'] & {
  backgroundColour: string;
  borderColour: string;
  icon?: string;
};

export const Button = component$<ButtonProps>(
  ({ icon, backgroundColour, borderColour, ...props }) => {
    const { class: _class, ...rest } = props;
    return (
      <button
        type="button"
        class={`group inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold tracking-tight shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-110 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none active:translate-y-0 ${borderColour} ${backgroundColour} ${_class}`}
        {...rest}
      >
        {icon ? (
          <img
            class="h-4 w-4 shrink-0 object-contain"
            src={icon}
            width="16"
            height="16"
            alt=""
          />
        ) : null}
        <Slot />
      </button>
    );
  },
);
