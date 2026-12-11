import { router, protectedProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';

export const actionItemsRouter = router({
  markComplete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const item = await ctx.db.actionItem.findUnique({
        where: { id: input.id },
        include: {
          sessionSummary: {
            include: {
              session: {
                include: {
                  booking: {
                    include: {
                      teacher: { select: { userId: true } },
                      learner: { select: { userId: true } },
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!item) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Action item not found' });
      }

      const booking = item.sessionSummary.session.booking;
      const isParticipant =
        booking.learner.userId === ctx.userId || booking.teacher.userId === ctx.userId;

      if (!isParticipant) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Not authorized' });
      }

      return ctx.db.actionItem.update({
        where: { id: input.id },
        data: { isCompleted: true },
      });
    }),
});
