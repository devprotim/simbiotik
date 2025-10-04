import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Todo, CreateTodoDto, UpdateTodoDto } from '../models/todo.dto';

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private todosSubject = new BehaviorSubject<Todo[]>([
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
  ]);

  public todos$ = this.todosSubject.asObservable();
  private nextId = 4;

  constructor() {}

  getTodos(): Observable<Todo[]> {
    return this.todos$;
  }

  createTodo(createTodoDto: CreateTodoDto): Observable<Todo> {
    return new Observable(observer => {
      const newTodo: Todo = {
        id: this.nextId++,
        title: createTodoDto.title,
        description: createTodoDto.description,
        isCompleted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const currentTodos = this.todosSubject.value;
      this.todosSubject.next([...currentTodos, newTodo]);
      
      observer.next(newTodo);
      observer.complete();
    });
  }

  updateTodo(id: number, updateTodoDto: UpdateTodoDto): Observable<Todo | null> {
    return new Observable(observer => {
      const currentTodos = this.todosSubject.value;
      const todoIndex = currentTodos.findIndex(todo => todo.id === id);
      
      if (todoIndex > -1) {
        const updatedTodo = {
          ...currentTodos[todoIndex],
          ...updateTodoDto,
          updatedAt: new Date()
        };
        
        const updatedTodos = [...currentTodos];
        updatedTodos[todoIndex] = updatedTodo;
        
        this.todosSubject.next(updatedTodos);
        observer.next(updatedTodo);
      } else {
        observer.next(null);
      }
      
      observer.complete();
    });
  }

  deleteTodo(id: number): Observable<boolean> {
    return new Observable(observer => {
      const currentTodos = this.todosSubject.value;
      const filteredTodos = currentTodos.filter(todo => todo.id !== id);
      
      if (filteredTodos.length < currentTodos.length) {
        this.todosSubject.next(filteredTodos);
        observer.next(true);
      } else {
        observer.next(false);
      }
      
      observer.complete();
    });
  }

  getTodoById(id: number): Observable<Todo | null> {
    return new Observable(observer => {
      const currentTodos = this.todosSubject.value;
      const todo = currentTodos.find(t => t.id === id);
      observer.next(todo || null);
      observer.complete();
    });
  }
}