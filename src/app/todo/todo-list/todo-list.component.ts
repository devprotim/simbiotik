import { Component } from '@angular/core';
import { Todo, CreateTodoDto, UpdateTodoDto } from '../models/todo.dto';

@Component({
  selector: 'app-todo-list',
  templateUrl: './todo-list.component.html',
  styleUrls: ['./todo-list.component.css']
})
export class TodoListComponent {
  newTodo: CreateTodoDto = {
    title: '',
    description: ''
  };

  // Modal properties
  isModalOpen = false;
  selectedTodo: Todo | null = null;

  todos: Todo[] = [
    {
      id: 1,
      title: 'Learn Angular',
      description: 'Complete Angular fundamentals course and build sample projects',
      isCompleted: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-02')
    },
    {
      id: 2,
      title: 'Build a TODO app',
      description: 'Create a full-featured TODO application with CRUD operations',
      isCompleted: false,
      createdAt: new Date('2024-01-03'),
      updatedAt: new Date('2024-01-03')
    },
    {
      id: 3,
      title: 'Add CRUD operations',
      description: 'Implement Create, Read, Update, and Delete functionality',
      isCompleted: false,
      createdAt: new Date('2024-01-04'),
      updatedAt: new Date('2024-01-04')
    }
  ];

  private nextId = 4;

  addTodo(): void {
    if (this.newTodo.title.trim()) {
      const todo: Todo = {
        id: this.nextId++,
        title: this.newTodo.title.trim(),
        description: this.newTodo.description.trim(),
        isCompleted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.todos.push(todo);
      this.resetForm();
    }
  }

  deleteTodo(id: number): void {
    const index = this.todos.findIndex(todo => todo.id === id);
    if (index > -1) {
      this.todos.splice(index, 1);
    }
  }

  updateTodo(id: number, updates: UpdateTodoDto): void {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      Object.assign(todo, updates, { updatedAt: new Date() });
    }
  }

  toggleComplete(id: number): void {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      this.updateTodo(id, { isCompleted: !todo.isCompleted });
    }
  }

  editTodo(id: number): void {
    const todo = this.todos.find(t => t.id === id);
    if (!todo) return;

    const newTitle = prompt('Edit title:', todo.title);
    if (newTitle === null) return;

    const newDescription = prompt('Edit description:', todo.description);
    if (newDescription === null) return;

    if (newTitle.trim()) {
      this.updateTodo(id, {
        title: newTitle.trim(),
        description: newDescription.trim()
      });
    }
  }

  openTodoModal(todo: Todo): void {
    this.selectedTodo = todo;
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedTodo = null;
  }

  private resetForm(): void {
    this.newTodo = {
      title: '',
      description: ''
    };
  }
}
