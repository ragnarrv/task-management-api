import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards, ParseIntPipe } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto } from './dto/tasks.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User, Role } from '@prisma/client';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post('tasks')
  create(@Body() dto: CreateTaskDto, @GetUser() user: User) {
    return this.tasksService.create(dto, user);
  }

  @Get('tasks')
  findAll(@GetUser() user: User) {
    return this.tasksService.findAll(user);
  }

  @Get('tasks/:id')
  findOne(@Param('id', ParseIntPipe) id: number, @GetUser() user: User) {
    return this.tasksService.findOne(id, user);
  }

  @Put('tasks/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTaskDto, @GetUser() user: User) {
    return this.tasksService.update(id, dto, user);
  }

  @Delete('tasks/:id')
  remove(@Param('id', ParseIntPipe) id: number, @GetUser() user: User) {
    return this.tasksService.remove(id, user);
  }

  // Маршрут для ADMIN: Просмотр всех пользователей
  @Get('users')
  @Roles(Role.ADMIN)
  findAllUsers() {
    return this.tasksService.findAllUsers();
  }
}