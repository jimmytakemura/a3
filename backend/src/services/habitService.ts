import prisma from '../config/database';
import { HabitInput } from '../types';

export class HabitService {
  async getHabits(userId: string) {
    const habits = await prisma.habit.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return habits;
  }

  async getHabit(habitId: string, userId: string) {
    const habit = await prisma.habit.findFirst({
      where: { id: habitId, userId },
    });

    if (!habit) {
      throw new Error('Habit not found');
    }

    return habit;
  }

  async createHabit(userId: string, data: HabitInput) {
    const habit = await prisma.habit.create({
      data: {
        userId,
        name: data.name,
        frequency: data.frequency || 'daily',
      },
    });

    return habit;
  }

  async updateHabit(habitId: string, userId: string, data: Partial<HabitInput>) {
    await this.getHabit(habitId, userId);

    const updateData: any = {};

    if (data.name) updateData.name = data.name;
    if (data.frequency) updateData.frequency = data.frequency;

    const habit = await prisma.habit.update({
      where: { id: habitId },
      data: updateData,
    });

    return habit;
  }

  async completeHabit(habitId: string, userId: string) {
    const habit = await this.getHabit(habitId, userId);

    const now = new Date();
    const lastCompleted = habit.lastCompleted;

    let newStreak = habit.currentStreak;

    if (lastCompleted) {
      const daysDiff = Math.floor(
        (now.getTime() - lastCompleted.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysDiff === 1) {
        newStreak += 1;
      } else if (daysDiff > 1) {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    const longestStreak = Math.max(habit.longestStreak, newStreak);

    const updatedHabit = await prisma.habit.update({
      where: { id: habitId },
      data: {
        currentStreak: newStreak,
        longestStreak,
        lastCompleted: now,
      },
    });

    return updatedHabit;
  }

  async deleteHabit(habitId: string, userId: string) {
    await this.getHabit(habitId, userId);

    await prisma.habit.delete({
      where: { id: habitId },
    });

    return { message: 'Habit deleted successfully' };
  }
}
