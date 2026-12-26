import { Component, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { StatusFilter, Todo, TodoStatus } from './models/todo';
import {
  createTodo, deleteTodo, loadTodos, loadUsers, setSearch, setStatusFilter,
  setUserId, updateTodo, selectError, selectFilteredTodos, selectLoading,
  selectUsers,
} from './store/todos.store';

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private store = inject(Store);
  protected todos = toSignal(this.store.select(selectFilteredTodos), { initialValue: [] });
  protected users = toSignal(this.store.select(selectUsers), { initialValue: [] });
  protected loading = toSignal(this.store.select(selectLoading), { initialValue: false });
  protected error = toSignal(this.store.select(selectError), { initialValue: null });

  protected title = '';
  protected userId = 0;
  protected status: TodoStatus = 'pending';
  protected editingId = signal<number | null>(null);
  protected editTitle = '';
  protected editStatus: TodoStatus = 'pending';

  ngOnInit() {
    this.store.dispatch(loadTodos());
    this.store.dispatch(loadUsers());
  }

  create() {
    if (!this.title.trim() || !this.userId) return;
    this.store.dispatch(createTodo({
      todo: { title: this.title.trim(), user_id: this.userId, status: this.status },
    }));
    this.title = '';
  }

  setCreateUser(event: Event) {
    this.userId = Number((event.target as HTMLSelectElement).value);
  }

  setCreateStatus(event: Event) {
    this.status = (event.target as HTMLSelectElement).value as TodoStatus;
  }

  filterStatus(event: Event) {
    this.store.dispatch(setStatusFilter({ status: (event.target as HTMLSelectElement).value as StatusFilter }));
  }

  search(event: Event) {
    this.store.dispatch(setSearch({ search: (event.target as HTMLInputElement).value }));
  }

  filterUser(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.store.dispatch(setUserId({ userId: value ? Number(value) : null }));
  }

  edit(todo: Todo) {
    this.editingId.set(todo.id);
    this.editTitle = todo.title;
    this.editStatus = todo.status;
  }

  save(id: number) {
    if (!this.editTitle.trim()) return;
    this.store.dispatch(updateTodo({
      id,
      changes: { title: this.editTitle.trim(), status: this.editStatus },
    }));
    this.editingId.set(null);
  }

  toggle(todo: Todo) {
    this.store.dispatch(updateTodo({
      id: todo.id,
      changes: { status: todo.status === 'pending' ? 'completed' : 'pending' },
    }));
  }

  remove(id: number) {
    this.store.dispatch(deleteTodo({ id }));
  }
}
