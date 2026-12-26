import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Todo, TodoCreate, User } from '../models/todo';

@Injectable({ providedIn: 'root' })
export class TodoApi {
  private readonly http = inject(HttpClient);
  private readonly todosUrl = 'https://gorest.co.in/public/v2/todos';
  private readonly usersUrl = 'https://gorest.co.in/public/v2/users';

  loadTodos() { return this.http.get<Todo[]>(`${this.todosUrl}?per_page=100`); }
  loadUsers() { return this.http.get<User[]>(`${this.usersUrl}?per_page=100`); }
  create(todo: TodoCreate) { return this.http.post<Todo>(this.todosUrl, todo); }
  update(id: number, changes: Partial<Todo>) {
    return this.http.patch<Todo>(`${this.todosUrl}/${id}`, changes);
  }
  remove(id: number) { return this.http.delete(`${this.todosUrl}/${id}`); }
}

