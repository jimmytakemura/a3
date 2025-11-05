import prisma from '../config/database';

export class StatsService {
  async getStats(userId: string) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 30);

    const [
      totalTasks,
      completedTasks,
      todayTasks,
      todayCompleted,
      weekTasks,
      weekCompleted,
      habits,
      activeHabits,
    ] = await Promise.all([
      prisma.task.count({ where: { userId } }),
      prisma.task.count({ where: { userId, status: 'completed' } }),
      prisma.task.count({ where: { userId, date: { gte: today } } }),
      prisma.task.count({
        where: { userId, date: { gte: today }, status: 'completed' },
      }),
      prisma.task.count({ where: { userId, date: { gte: weekAgo } } }),
      prisma.task.count({
        where: { userId, date: { gte: weekAgo }, status: 'completed' },
      }),
      prisma.habit.count({ where: { userId } }),
      prisma.habit.count({
        where: { userId, currentStreak: { gt: 0 } },
      }),
    ]);

    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    const todayCompletionRate = todayTasks > 0 ? (todayCompleted / todayTasks) * 100 : 0;
    const weekCompletionRate = weekTasks > 0 ? (weekCompleted / weekTasks) * 100 : 0;

    const topHabits = await prisma.habit.findMany({
      where: { userId },
      orderBy: { currentStreak: 'desc' },
      take: 5,
    });

    const recentTasks = await prisma.task.findMany({
      where: { userId, date: { gte: weekAgo } },
      orderBy: { date: 'desc' },
      take: 10,
    });

    const tasksByDay = await this.getTasksByDay(userId, weekAgo);

    return {
      overview: {
        totalTasks,
        completedTasks,
        completionRate: Math.round(completionRate),
        totalHabits: habits,
        activeHabits,
      },
      today: {
        tasks: todayTasks,
        completed: todayCompleted,
        completionRate: Math.round(todayCompletionRate),
      },
      week: {
        tasks: weekTasks,
        completed: weekCompleted,
        completionRate: Math.round(weekCompletionRate),
      },
      topHabits,
      recentTasks,
      tasksByDay,
    };
  }

  private async getTasksByDay(userId: string, startDate: Date) {
    const tasks = await prisma.task.findMany({
      where: {
        userId,
        date: { gte: startDate },
      },
    });

    const tasksByDay: { [key: string]: { total: number; completed: number } } = {};

    tasks.forEach((task) => {
      const dateKey = task.date.toISOString().split('T')[0];
      if (!tasksByDay[dateKey]) {
        tasksByDay[dateKey] = { total: 0, completed: 0 };
      }
      tasksByDay[dateKey].total += 1;
      if (task.status === 'completed') {
        tasksByDay[dateKey].completed += 1;
      }
    });

    return Object.entries(tasksByDay).map(([date, data]) => ({
      date,
      ...data,
    }));
  }
}
