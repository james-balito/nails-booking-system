export type ActionType = "view" | "edit" | "delete" | "show" | "hide";

export interface ColumnDef<T> {
  label: string;
  key: keyof T | string;
  render?: (value: any, item: T) => React.ReactNode;
  className?: string;
}

export interface TableListProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  
  // 👇 Allow actions to be an array OR a function that returns an array
  actions?: ActionType[] | ((item: T) => ActionType[]);
  
  onView?: (item: T) => void;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onShowHide?: (item: T) => void;
  
  showIndex?: boolean;
  indexLabel?: string;
  indexStartFrom?: number;
  emptyTableMessage?: string | {
    icon: React.ReactNode;
    title: string;
    description: string;
    buttonText?: string;
    onActionClick?: () => void;
  };
  useDropdown?: boolean;
  showActionColumn?: boolean;
}
