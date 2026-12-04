export interface Folder {
    id: number;
    name: string;
    description: string;
    department: number[];
    is_active: boolean;
}

export interface FolderForm {
    name: string;
    description: string;
    department: number[];
    is_active: string;
}