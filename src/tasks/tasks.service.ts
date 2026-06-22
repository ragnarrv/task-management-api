import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto, UpdateTaskDto } from './dto/tasks.dto';
import { User, Role } from '@prisma/client';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(private prisma: PrismaService) {}

  async create(dto: CreateTaskDto, user: User) {
    const task = await this.prisma.task.create({
      data: { ...dto, userId: user.id },
    });
    this.logger.log(`Task created with ID: ${task.id} by User: ${user.email}`);
    return task;
  }

  async findAll(user: User) {
    if (user.role === Role.ADMIN) {
      return this.prisma.task.findMany();
    }
    return this.prisma.task.findMany({ where: { userId: user.id } });
  }

  async findOne(id: number, user: User) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    
    if (user.role !== Role.ADMIN && task.userId !== user.id) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  async update(id: number, dto: UpdateTaskDto, user: User) {
    await this.findOne(id, user); // Проверка прав доступа
    return this.prisma.task.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number, user: User) {
    await this.findOne(id, user); // Проверка прав доступа
    await this.prisma.task.delete({ where: { id } });
    this.logger.log(`Task deleted with ID: ${id} by User: ${user.email}`);
    return { message: 'Task deleted successfully' };
  }

  async findAllUsers() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, role: true, createdAt: true },
    });
  }
}