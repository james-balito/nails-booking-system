import type { ColumnDef } from "@/interfaces/interface";

export interface TableListProps<T> {
    columns: ColumnDef<T>[];
    data: any[];
    actions?: string[];
    onView?: (item: any) => void;
    onEdit?: (item: any) => void;
    onDelete?: (item: any) => void;
    showIndex?: boolean;
    indexLabel?: string;
    indexStartFrom?: number;
    emptyTableMessage?: {
        icon: React.ReactNode;
        title: string;
        description: string;
        buttonText?: string;
        onActionClick?: () => void;
    } | string;
    useDropdown?: boolean;
};