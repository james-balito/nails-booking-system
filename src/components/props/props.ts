import type { ReactNode } from "react";
import type { ColumnDef } from "@/interfaces/interface";

// Make the props generic <T> so it knows what "data" is
export interface TableListProps<T> {
    // Use ColumnDef instead of Column
    columns: ColumnDef<T>[];
    
    // Change any[] to T[]
    data: T[];
    
    // Restrict actions to the exact strings we expect
    actions?: ("view" | "edit" | "delete")[];
    
    // Pass the generic T down to the handlers
    onView?: (item: T) => void;
    onEdit?: (item: T) => void;
    onDelete?: (item: T) => void;
    
    showIndex?: boolean;
    indexLabel?: string;
    indexStartFrom?: number;
    
    emptyTableMessage?: {
        icon: ReactNode;
        title: string;
        description: string;
        buttonText?: string;
        onActionClick?: () => void;
    } | string;
    
    useDropdown?: boolean;
}