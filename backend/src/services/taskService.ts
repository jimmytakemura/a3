import prisma from '../config/database';
import { TaskInput } from '../types';

export class TaskService {
  async getTasks(userId: string, filter?: { status?: string; date?: string }) {
    const where: any = { userId };

    if (filter?.status) {
      where.status = filter.status;
    }

    if (filter?.date) {
      const startDate = new Date(filter.date);
      const endDate = new Date(filter.date);
      endDate.setDate(endDate.getDate() + 1);

      where.date = {
        gte: startDate,
        lt: endDate,
      };
    }

    const tasks = await prisma.task.findMany({
      where,
      orderBy: [{ date: 'asc' }, { createdAt: 'desc' }],
    });

    return tasks;
  }

  async getTask(taskId: string, userId: string) {
    const task = await prisma.task.findFirst({
      where: { id: taskId, userId },
    });

    if (!task) {
      throw new Error('Task not found');
    }

    return task;
  }

  async createTask(userId: string, data: TaskInput) {
    const task = await prisma.task.create({
      data: {
        userId,
        title: data.title,
        description: data.description,
        date: new Date(data.date),
        status: data.status || 'pending',
        priority: data.priority || 'medium',
      },
    });

    return task;
  }

  async updateTask(taskId: string, userId: string, data: Partial<TaskInput>) {
    const existingTask = await this.getTask(taskId, userId);

    const updateData: any = {};

    if (data.title) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.date) updateData.date = new Date(data.date);
    if (data.status) updateData.status = data.status;
    if (data.priority) updateData.priority = data.priority;

    const task = await prisma.task.update({
      where: { id: taskId },
      data: updateData,
    });

    return task;
  }

  async deleteTask(taskId: string, userId: string) {
    await this.getTask(taskId, userId);

    await prisma.task.delete({
      where: { id: taskId },
    });

    return { message: 'Task deleted successfully' };
  }
}
