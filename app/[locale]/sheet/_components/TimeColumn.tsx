import { SLOT_HEIGHT, TIME_SLOTS } from '../_consts/booking';
import { Clock } from 'lucide-react';
import { Text } from '@/components/design-system/Text';

export default function TimeColumn() {
  return (
    <div className="flex-none w-16 md:w-24 border-r border-border left-0 z-20">
      <div className="h-20 border-b border-border flex items-center justify-center text-muted-foreground">
        <Clock className="w-4 h-4" />
      </div>
      {TIME_SLOTS.map((time, i) => {
        if (time.endsWith(':00')) {
          return (
            <div
              key={time}
              className={`flex items-center justify-center ${i < TIME_SLOTS.length - 2 ? 'border-b border-border' : ''}`}
              style={{ height: `${SLOT_HEIGHT * 2}px` }}
            >
              <Text variant="large">{time.split(':')[0]}hs</Text>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
