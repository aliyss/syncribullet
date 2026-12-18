import type { SenderInfo } from '~/utils/sender/sender';
import { Senders } from '~/utils/sender/types/senders';

export const senderInfo: SenderInfo = {
  id: Senders.STREMIO,
  icon: '/icons/stremio.svg',
  text: 'Stremio',
  backgroundColour: 'bg-[#8152A3]/60',
  borderColour: 'border-[#8152A3]',
};
