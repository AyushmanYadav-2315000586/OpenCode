import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handleApiError, requireUserId } from '@/lib/api';

export async function GET() {
  try {
    const userId = await requireUserId();

    const [statusCounts, priorityCounts, typeCounts, total, myItems, reportedItems] =
      await Promise.all([
        prisma.item.groupBy({
          by: ['status'],
          _count: { status: true },
        }),
        prisma.item.groupBy({
          by: ['priority'],
          _count: { priority: true },
        }),
        prisma.item.groupBy({
          by: ['type'],
          _count: { type: true },
        }),
        prisma.item.count(),
        prisma.item.count({ where: { assigneeId: userId } }),
        prisma.item.count({ where: { reporterId: userId } }),
      ]);

    return NextResponse.json({
      total,
      myItems,
      reportedItems,
      byStatus: statusCounts.map((s) => ({ status: s.status, count: s._count.status })),
      byPriority: priorityCounts.map((p) => ({ priority: p.priority, count: p._count.priority })),
      byType: typeCounts.map((t) => ({ type: t.type, count: t._count.type })),
    });
  } catch (error) {
    return handleApiError(error, 'Stats error');
  }
}
