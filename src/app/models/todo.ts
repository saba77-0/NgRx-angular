export type TodoStatus = 'pending' | 'completed';
export type StatusFilter = 'all' | TodoStatus;

export interface Todo {
  id: number;
  user_id: number;
  title: string;
  due_on: string | null;
  status: TodoStatus;
}

export interface User {
  id: number;
  name: string;
  email: string;
  status: string;
}

export interface TodoCreate {
  user_id: number;
  title: string;
  status: TodoStatus;
  due_on?: string;
}

