import { Item, User, Project, Label, Comment } from '@prisma/client';

export type PublicUser = Pick<User, 'id' | 'name' | 'email' | 'avatarUrl'>;

export type ItemWithRelations = Item & {
  assignee: PublicUser | null;
  reporter: PublicUser;
  project: Project | null;
  labels: Label[];
  _count: {
    comments: number;
  };
};

export type CommentWithAuthor = Comment & {
  author: PublicUser;
};

export type UserSession = {
  id: string;
  email: string;
  name: string | null;
  avatarUrl?: string | null;
  createdAt?: string | null;
};

export type ProjectWithCount = Project & {
  _count: { items: number };
};

export type LabelWithCount = Label & {
  _count: { items: number };
};

export type ApiResponse<T> = {
  data?: T;
  error?: string;
  message?: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type StatusCount = {
  status: string;
  count: number;
};

export type PriorityCount = {
  priority: string;
  count: number;
};
