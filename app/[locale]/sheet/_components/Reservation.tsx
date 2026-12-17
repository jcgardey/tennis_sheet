import { SLOT_HEIGHT } from '../_consts/booking';
import type { CreateReservationData, Reservation } from '@/services/courts';
import { User } from 'lucide-react';
import { Text } from '@/components/design-system/Text';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ReservationForm } from './ReservationForm';
import { useUpdateReservation } from '@/hooks/useUpdateReservation';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { addMinutes, format } from 'date-fns';

interface ReservationProps {
  reservation: Reservation;
  slots: number;
  timeOffset: number;
}

export const ReservationComponent: React.FC<ReservationProps> = ({
  reservation,
  slots,
  timeOffset,
}) => {
  const t = useTranslations('Booking');
  const { isPending, mutateAsync: updateReservation } = useUpdateReservation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const getDefaultValues = () => {
    const defaultValues = {
      court: reservation.court,
      date: reservation.start,
      startTime: format(reservation.start, 'HH:mm'),
      endTime: format(
        addMinutes(reservation.start, reservation.durationMinutes),
        'HH:mm',
      ),
      description: reservation.description ?? '',
      players: reservation.players,
    };

    return reservation.coach === null
      ? {
          ...defaultValues,
          type: 'MATCH' as const,
          coach: null,
        }
      : {
          ...defaultValues,
          type: 'LESSON' as const,
          coach: reservation.coach,
        };
  };

  const handleSubmit = (data: CreateReservationData) => {
    updateReservation({
      id: reservation.id,
      ...data,
    });
    setIsDialogOpen(false);
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger
        render={
          <button
            className="p-1 cursor-pointer absolute left-0 right-0"
            style={{
              height: `${SLOT_HEIGHT * slots}px`,
              top: `${timeOffset}px`,
              zIndex: 10,
            }}
          >
            <div
              className="h-full border text-muted rounded-lg p-3 shadow-sm flex flex-col justify-center gap-2 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-300"
              style={{
                backgroundColor: `var(--${reservation.colorCode})`,
                borderColor: `var(--${reservation.colorCode})`,
              }}
            >
              <div className="flex items-center gap-1.5 font-bold text-sm truncate">
                <User className="w-3.5 h-3.5" />{' '}
                <Text variant="small">
                  {reservation.players.length > 0
                    ? reservation.players
                        .map((player) => player.name)
                        .join(' - ')
                    : reservation.description}
                </Text>
              </div>
              {reservation.coach && (
                <Text variant="small">
                  {t('coach', { name: reservation.coach.name })}
                </Text>
              )}
            </div>
          </button>
        }
      />

      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('editReservation')}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[400px] pr-4">
          <ReservationForm
            onSubmit={handleSubmit}
            onCancel={() => setIsDialogOpen(false)}
            initialData={getDefaultValues()}
            isLoading={isPending}
            action="edit"
          />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
