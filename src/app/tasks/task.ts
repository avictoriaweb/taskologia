export type TaskPriorityType = 'low' | 'medium' | 'high' | null;

export type Task = {
  id: number;
  title: string;
  completed: boolean;
  description: string;
  createdAt: string;
  deadline: string | null;
  priority: TaskPriorityType;
};

export type TaskBaseModel = {
  title: string;
  description: string;
  priority: TaskPriorityType;
  deadLine: string | null;
};

export type TaskCreateUpdateModel = {
  title?: string;
  completed?: boolean;
  description?: string;
  deadline?: string | null;
  priority?: TaskPriorityType;
}
