import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { createAction, createFeatureSelector, createReducer, createSelector, on, props } from '@ngrx/store';
import { catchError, map, mergeMap, of, switchMap } from 'rxjs';
import { StatusFilter, Todo, TodoCreate, User } from '../models/todo';
import { TodoApi } from '../services/todo-api';

export const loadTodos = createAction('[Todos] Load');
export const loadTodosSuccess = createAction('[Todos] Load Success', props<{ todos: Todo[] }>());
export const loadUsers = createAction('[Todos] Load Users');
export const loadUsersSuccess = createAction('[Todos] Load Users Success', props<{ users: User[] }>());
export const createTodo = createAction('[Todos] Create', props<{ todo: TodoCreate }>());
export const createTodoSuccess = createAction('[Todos] Create Success', props<{ todo: Todo }>());
export const updateTodo = createAction('[Todos] Update', props<{ id: number; changes: Partial<Todo> }>());
export const updateTodoSuccess = createAction('[Todos] Update Success', props<{ todo: Todo }>());
export const deleteTodo = createAction('[Todos] Delete', props<{ id: number }>());
export const deleteTodoSuccess = createAction('[Todos] Delete Success', props<{ id: number }>());
export const failure = createAction('[Todos] Failure', props<{ error: string }>());
export const setStatusFilter = createAction('[Todos] Status', props<{ status: StatusFilter }>());
export const setSearch = createAction('[Todos] Search', props<{ search: string }>());
export const setUserId = createAction('[Todos] User', props<{ userId: number | null }>());

export interface TodosState {
  todos: Todo[];
  users: User[];
  loading: boolean;
  error: string | null;
  status: StatusFilter;
  search: string;
  userId: number | null;
}

export const initialState: TodosState = {
  todos: [], users: [], loading: false, error: null,
  status: 'all', search: '', userId: null,
};

const start = (state: TodosState) => ({ ...state, loading: true, error: null });
export const todosReducer = createReducer(
  initialState,
  on(loadTodos, loadUsers, createTodo, updateTodo, deleteTodo, start),
  on(loadTodosSuccess, (state, { todos }) => ({ ...state, todos, loading: false })),
  on(loadUsersSuccess, (state, { users }) => ({ ...state, users, loading: false })),
  on(createTodoSuccess, (state, { todo }) => ({ ...state, todos: [todo, ...state.todos], loading: false })),
  on(updateTodoSuccess, (state, { todo }) => ({
    ...state, todos: state.todos.map(item => item.id === todo.id ? todo : item), loading: false,
  })),
  on(deleteTodoSuccess, (state, { id }) => ({
    ...state, todos: state.todos.filter(todo => todo.id !== id), loading: false,
  })),
  on(failure, (state, { error }) => ({ ...state, loading: false, error })),
  on(setStatusFilter, (state, { status }) => ({ ...state, status })),
  on(setSearch, (state, { search }) => ({ ...state, search })),
  on(setUserId, (state, { userId }) => ({ ...state, userId })),
);

const selectState = createFeatureSelector<TodosState>('todos');
export const selectTodos = createSelector(selectState, state => state.todos);
export const selectUsers = createSelector(selectState, state => state.users);
export const selectLoading = createSelector(selectState, state => state.loading);
export const selectError = createSelector(selectState, state => state.error);
export const selectStatus = createSelector(selectState, state => state.status);
export const selectSearch = createSelector(selectState, state => state.search);
export const selectUserId = createSelector(selectState, state => state.userId);
export const selectFilteredTodos = createSelector(
  selectTodos, selectStatus, selectSearch, selectUserId,
  (todos, status, search, userId) => todos.filter(todo =>
    (status === 'all' || todo.status === status) &&
    todo.title.toLowerCase().includes(search.trim().toLowerCase()) &&
    (userId === null || todo.user_id === userId)),
);

@Injectable()
export class TodosEffects {
  private actions = inject(Actions);
  private api = inject(TodoApi);

  loadTodos$ = createEffect(() => this.actions.pipe(
    ofType(loadTodos),
    switchMap(() =>
      this.api.loadTodos().pipe(
        map(todos => loadTodosSuccess({ todos })),
        catchError(error => of(failure({ error: this.message(error) }))),
      ),
    ),
  ));

  loadUsers$ = createEffect(() => this.actions.pipe(
    ofType(loadUsers),
    switchMap(() =>
      this.api.loadUsers().pipe(
        map(users => loadUsersSuccess({ users })),
        catchError(error => of(failure({ error: this.message(error) }))),
      ),
    ),
  ));

  create$ = createEffect(() => this.actions.pipe(
    ofType(createTodo),
    mergeMap(({ todo }) =>
      this.api.create(todo).pipe(
        map(created => createTodoSuccess({ todo: created })),
        catchError(error => of(failure({ error: this.message(error) }))),
      ),
    ),
  ));

  update$ = createEffect(() => this.actions.pipe(
    ofType(updateTodo),
    mergeMap(({ id, changes }) =>
      this.api.update(id, changes).pipe(
        map(todo => updateTodoSuccess({ todo })),
        catchError(error => of(failure({ error: this.message(error) }))),
      ),
    ),
  ));

  delete$ = createEffect(() => this.actions.pipe(
    ofType(deleteTodo),
    mergeMap(({ id }) =>
      this.api.remove(id).pipe(
        map(() => deleteTodoSuccess({ id })),
        catchError(error => of(failure({ error: this.message(error) }))),
      ),
    ),
  ));

  private message(error: unknown) {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as { message?: string } | null;
      if (body?.message) return body.message;
      if (error.status === 401) return 'Unauthorized: missing or invalid GoREST Bearer token';
      if (error.message) return error.message;
    }
    return error instanceof Error ? error.message : 'Request failed';
  }
}
