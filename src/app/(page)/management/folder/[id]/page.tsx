"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
    FaPencilAlt,
    FaRegTrashAlt,
    FaPlus,
    FaDownload,
    FaFile,
    FaFileAlt,
    FaFilePdf,
    FaFileWord,
    FaFileExcel,
    FaFilePowerpoint,
    FaFileImage,
    FaFileArchive,
} from "react-icons/fa";

import CustomModal from "../../../../../../components/Modal";
import CustomToast from "../../../../../../components/Toas";
import Loading from "../../../../../../components/Loading";
import styles from "../page.module.css"

import {
    createRecord,
    getData,
    updateRecord,
    deleteRecord,
} from "@/lib/api/apiEndpoint";

import { showConfirmSwal } from "../../../../../../components/CustomSwal";
// I-adjust ito ayon sa fields ng API mo
// (FileRecord ang pangalan para hindi bumangga sa built-in na "File" ng browser)
type FileRecord = {
    id: number;
    name: string;
    description?: string | null;
    file?: string | null; // URL ng uploaded file
    is_active: boolean;
};

const MAX_FILE_SIZE_MB = 10;

// =====================================
// File Helpers
// =====================================

const getFileName = (url?: string | null) => {
    if (!url) return "";

    const lastPart = url.split("?")[0].split("/").pop() ?? "";

    try {
        return decodeURIComponent(lastPart);
    } catch {
        return lastPart;
    }
};

const getFileIcon = (url?: string | null) => {
    const extension = getFileName(url).split(".").pop()?.toLowerCase();

    switch (extension) {
        case "pdf":
            return <FaFilePdf />;
        case "doc":
        case "docx":
            return <FaFileWord />;
        case "xls":
        case "xlsx":
        case "csv":
            return <FaFileExcel />;
        case "ppt":
        case "pptx":
            return <FaFilePowerpoint />;
        case "jpg":
        case "jpeg":
        case "png":
        case "gif":
        case "webp":
            return <FaFileImage />;
        case "zip":
        case "rar":
        case "7z":
            return <FaFileArchive />;
        case "txt":
            return <FaFileAlt />;
        default:
            return <FaFile />;
    }
};

export default function FileManagement() {

    const endpoint = "file";

    const params = useParams<{ id: string }>();
    const folderId = Number(params.id);

    const [showModal, setShowModal] = useState(false);
    const [data, setData] = useState<FileRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [editingRecord, setEditingRecord] =
        useState<FileRecord | null>(null);

    const [search, setSearch] = useState("");

    // Toast
    const [showToast, setShowToast] = useState(false);
    const [toastText, setToastText] = useState("");

    const [toastStatus, setToastStatus] = useState<
        "success" | "error" | "warning" | "info"
    >("info");

    // Form
    const initialForm = {
        name: "",
        description: "",
        file: null as File | null,
        is_active: "true",
    };

    const [form, setForm] = useState(initialForm);

    // Pang-reset ng file input tuwing bubuksan ang modal
    const [fileInputKey, setFileInputKey] = useState(0);

    // Pagination
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalFiles, setTotalFiles] = useState(0);

    // =====================================
    // Toast Helper
    // =====================================

    const showMessage = (
        message: string,
        status: "success" | "error" | "warning" | "info"
    ) => {
        setToastText(message);
        setToastStatus(status);
        setShowToast(true);
    };

    // =====================================
    // Add File
    // =====================================

    const showAddModal = () => {
        setEditingRecord(null);
        setForm(initialForm);
        setFileInputKey((prev) => prev + 1);
        setShowModal(true);
    };

    // =====================================
    // Edit File
    // =====================================

    const handleEditRecord = (record: FileRecord) => {

        setEditingRecord(record);

        setForm({
            name: record.name,
            description: record.description ?? "",
            file: null, // pipili lang kung papalitan
            is_active: String(record.is_active),
        });

        setFileInputKey((prev) => prev + 1);
        setShowModal(true);
    };

    // =====================================
    // Input Change
    // =====================================

    const handleInputChange = (
        e: React.ChangeEvent<
            HTMLInputElement |
            HTMLTextAreaElement |
            HTMLSelectElement
        >
    ) => {

        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    // =====================================
    // File Change
    // =====================================

    const handleFileChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {

        const selectedFile = e.target.files?.[0] ?? null;

        if (
            selectedFile &&
            selectedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024
        ) {
            showMessage(
                `File must not exceed ${MAX_FILE_SIZE_MB}MB.`,
                "error"
            );
            e.target.value = "";
            setForm(prev => ({ ...prev, file: null }));
            return;
        }

        setForm(prev => ({
            ...prev,
            file: selectedFile,
            // Auto-fill ng name kung wala pang laman
            name:
                prev.name.trim() || !selectedFile
                    ? prev.name
                    : selectedFile.name.replace(/\.[^/.]+$/, ""),
        }));
    };

    // =====================================
    // Validation
    // =====================================

    const validateForm = () => {

        // Required lang ang upload kapag bagong record
        if (!editingRecord && !form.file) {
            showMessage("Please choose a file to upload.", "error");
            return false;
        }

        if (!form.name.trim()) {
            showMessage("File name is required.", "error");
            return false;
        }

        if (!folderId) {
            showMessage("Folder not found.", "error");
            return false;
        }

        if (!form.description.trim()) {
            showMessage("Description is required.", "error");
            return false;
        }

        if (!form.is_active) {
            showMessage("Please select file status.", "error");
            return false;
        }

        return true;
    };

    // =====================================
    // Save Confirmation
    // =====================================

    const handleSaveConfirm = async () => {

        if (saving || !validateForm()) return;

        const isEditing = editingRecord !== null;

        await showConfirmSwal({
            title: isEditing
                ? "Update File?"
                : "Upload File?",

            text: isEditing
                ? "Are you sure you want to update this file?"
                : "Are you sure you want to upload this file?",

            confirmButtonText: isEditing
                ? "Yes, Update"
                : "Yes, Upload",

            cancelButtonText: "Cancel",

            onConfirm: async () => {
                await handleSave();
            },
        });
    };

    // =====================================
    // Save File
    // =====================================

    const handleSave = async () => {

        try {

            setSaving(true);

            // FormData dahil may kasamang file (multipart/form-data)
            const payload = new FormData();

            payload.append("name", form.name.trim());
            payload.append("description", form.description.trim());
            payload.append("folder", String(folderId));
            payload.append("is_active", form.is_active);

            if (form.file) {
                payload.append("file", form.file);
            }

            if (editingRecord) {

                try {
                    await updateRecord(
                        endpoint,
                        editingRecord.id,
                        payload
                    );

                    showMessage(
                        "File updated successfully.",
                        "success"
                    );
                } catch (error) {
                    showMessage(
                        "You cannot edit a file created by another user.",
                        "error"
                    );
                }

                

            } else {

                await createRecord(endpoint, payload);

                showMessage(
                    "File uploaded successfully.",
                    "success"
                );
            }

            setShowModal(false);

            await fetchRecord(page);

        } catch (error) {

            console.error("File save error:", error);

            showMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to save file.",
                "error"
            );

        } finally {

            setSaving(false);

        }
    };

    // =====================================
    // Delete File
    // =====================================

    const handleDelete = async (record: FileRecord) => {

        await showConfirmSwal({

            title: "Delete File?",

            text: `Are you sure you want to delete "${record.name}"?`,

            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",

            onConfirm: async () => {

                try {

                    await deleteRecord(endpoint, record.id);

                    showMessage(
                        "File deleted successfully.",
                        "success"
                    );

                    const nextPage =
                        data.length === 1 && page > 1
                            ? page - 1
                            : page;

                    if (nextPage !== page) {
                        setPage(nextPage);
                    } else {
                        await fetchRecord(page);
                    }

                } catch (error) {

                    showMessage(
                        "You cannot delete a file created by another user.",
                        "error"
                    );
                }
            },
        });
    };

    // =====================================
    // Fetch Records
    // =====================================

    const fetchRecord = async (pageNumber: number) => {

        try {

            setLoading(true);

            const response = await getData<FileRecord>(
                `${endpoint}/?folder=${folderId}`,
                pageNumber,
                pageSize,
                search
            );

            setData(response.results);
            setTotalFiles(response.count);

        } catch (error) {


            showMessage(
                "Failed to load files, You do not have access to this folder.",
                "error"
            );

        } finally {

            setLoading(false);

        }
    };

    // Files: debounce on page / size / search change
    useEffect(() => {

        const timeout = setTimeout(() => {
            fetchRecord(page);
        }, 400);

        return () => clearTimeout(timeout);

    }, [page, pageSize, search, folderId]);

    const totalPages = Math.ceil(totalFiles / pageSize);

    // =====================================
    // Render
    // =====================================

    return (
        <>

            <div className={styles.folderPage}>

                {/* Header */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                    <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <h1 className="h3 mb-0 fw-bold">
                                File Management
                            </h1>
                        </div>

                        <p className="text-muted mb-0">
                            Upload and manage your files and resources.
                        </p>
                    </div>

                    <button
                        className="btn btnSuccess"
                        onClick={showAddModal}
                    >
                        <FaPlus className="me-2" />
                        Upload File
                    </button>

                </div>

                {/* File Container */}
                <div className={`card border-0 ${styles.folderMainCard}`}>

                    <div className={`card-body p-4 ${styles.folderMainBody}`}>

                        {/* Toolbar */}
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                            <div>
                                <h5 className="fw-bold mb-1">All Files</h5>
                                <small className="text-muted">
                                    {totalFiles} files available
                                </small>
                            </div>

                            <div className={styles.folderSearchBox}>
                                <input
                                    type="text"
                                    className={`form-control ${styles.folderSearchInput}`}
                                    placeholder="Search files..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                />
                            </div>

                        </div>

                        {/* File Grid */}
                        <div className="row g-4">

                            {data.length > 0 ? (

                                data.map((record) => {

                                    return (
                                        <div
                                            className="col-12 col-sm-6 col-lg-4 col-xl-3"
                                            key={record.id}
                                        >

                                            <div className={styles.folderItemCard}>

                                                <div className="d-flex justify-content-between align-items-start">

                                                    <div className={styles.folderIconBox}>
                                                        {getFileIcon(record.file)}
                                                    </div>

                                                    <span className={`${styles.folderStatus} ${
                                                        record.is_active
                                                            ? styles.active
                                                            : styles.inactive
                                                    }`}>
                                                        <span className={styles.statusDot}></span>
                                                        {record.is_active ? "Active" : "Inactive"}
                                                    </span>

                                                </div>

                                                <div className="mt-3">

                                                    <h6 className={styles.folderName}>
                                                        {record.name}
                                                    </h6>

                                                    <p className={styles.folderDescription}>
                                                        {record.description || "No description available."}
                                                    </p>

                                                    {record.file ? (
                                                        <a
                                                            href={record.file}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="d-flex align-items-center gap-2 small text-decoration-none mb-3"
                                                            title={getFileName(record.file)}
                                                        >
                                                            <FaDownload className="flex-shrink-0" />
                                                            <span className="text-truncate">
                                                                {getFileName(record.file)}
                                                            </span>
                                                        </a>
                                                    ) : (
                                                        <small className="d-block text-muted mb-3">
                                                            No file attached
                                                        </small>
                                                    )}

                                                </div>

                                                {/* Actions */}
                                                <div className={styles.folderActions}>

                                                    <button
                                                        className={styles.folderEditBtn}
                                                        onClick={() => handleEditRecord(record)}
                                                    >
                                                        <FaPencilAlt />
                                                        Edit
                                                    </button>

                                                    <button
                                                        className={styles.folderDeleteBtn}
                                                        onClick={() => handleDelete(record)}
                                                    >
                                                        <FaRegTrashAlt />
                                                        Delete
                                                    </button>

                                                </div>

                                            </div>

                                        </div>
                                    );
                                })

                            ) : (

                                <div className="col-12">

                                    <div className={styles.folderEmptyState}>

                                        <div className={styles.emptyFolderIcon}>
                                            <FaFile />
                                        </div>

                                        <h6 className="fw-bold mt-3">
                                            No files found
                                        </h6>

                                        <p className="text-muted mb-3">
                                            Start organizing your resources by uploading your first file.
                                        </p>

                                        <button
                                            className={`btn ${styles.folderCreateBtn}`}
                                            onClick={showAddModal}
                                        >
                                            <FaPlus className="me-2" />
                                            Upload File
                                        </button>

                                    </div>

                                </div>

                            )}

                        </div>

                        {/* Pagination */}
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-4 pt-3 border-top">

                            <small className="text-muted">
                                Showing {data.length > 0 ? ((page - 1) * pageSize) + 1 : 0}
                                {" - "}
                                {((page - 1) * pageSize) + data.length}
                                {" of "}
                                {totalFiles} files
                            </small>

                            <div className="d-flex align-items-center gap-2">

                                <select
                                    className="form-select form-select-sm"
                                    style={{ width: "75px" }}
                                    value={pageSize}
                                    onChange={(e) => {
                                        setPageSize(Number(e.target.value));
                                        setPage(1);
                                    }}
                                >
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                    <option value={50}>50</option>
                                </select>

                                <button
                                    className="btn btn-sm btn-outline-secondary"
                                    disabled={page <= 1}
                                    onClick={() => setPage((prev) => prev - 1)}
                                >
                                    Previous
                                </button>

                                <span className="small fw-semibold px-2">
                                    {page} / {Math.max(totalPages, 1)}
                                </span>

                                <button
                                    className="btn btn-sm btn-outline-secondary"
                                    disabled={page >= totalPages || totalPages === 0}
                                    onClick={() => setPage((prev) => prev + 1)}
                                >
                                    Next
                                </button>

                            </div>

                        </div>

                    </div>
                </div>
            </div>

            {/* Upload / Edit Modal */}

            <CustomModal
                show={showModal}
                title={
                    editingRecord
                        ? "Edit File"
                        : "Upload File"
                }
                handleClose={() => setShowModal(false)}
                size="lg"
                content={

                    <>

                        <div className="row">

                            <div className="col">

                                <label className="form-label">
                                    File:
                                    {!editingRecord && (
                                        <span className="text-danger">*</span>
                                    )}
                                </label>

                                <input
                                    key={fileInputKey}
                                    type="file"
                                    className="form-control"
                                    onChange={handleFileChange}
                                />

                                <small className="text-muted">
                                    Maximum size: {MAX_FILE_SIZE_MB}MB.
                                    {editingRecord?.file && (
                                        <>
                                            {" "}Current file: {getFileName(editingRecord.file)}.
                                            Leave empty to keep it.
                                        </>
                                    )}
                                </small>

                            </div>

                        </div>

                        <div className="row mt-3">

                            <div className="col">

                                <label className="form-label">
                                    File Name:
                                    <span className="text-danger">*</span>
                                </label>

                                <input
                                    type="text"
                                    className="form-control txtStandard"
                                    name="name"
                                    placeholder="Enter file name"
                                    value={form.name}
                                    onChange={handleInputChange}
                                />

                            </div>

                        </div>

                        <div className="row mt-3">

                            <div className="col">

                                <label className="form-label">
                                    Description:
                                    <span className="text-danger">*</span>
                                </label>

                                <textarea
                                    className="form-control"
                                    name="description"
                                    rows={4}
                                    placeholder="Enter file description..."
                                    value={form.description}
                                    onChange={handleInputChange}
                                />

                            </div>

                        </div>

                        <div className="row mt-3">

                            <div className="col-md-4">

                                <label className="form-label">
                                    Status:
                                </label>

                                <select
                                    name="is_active"
                                    className="form-control txtStandard"
                                    value={form.is_active}
                                    onChange={handleInputChange}
                                >
                                    <option value="" hidden>
                                        Select Status
                                    </option>

                                    <option value="true">
                                        Active
                                    </option>

                                    <option value="false">
                                        Inactive
                                    </option>

                                </select>

                            </div>

                        </div>

                    </>

                }
                onSave={handleSaveConfirm}
                saveText={
                    editingRecord
                        ? "Update File"
                        : "Upload File"
                }
            />

            {/* Toast */}

            <CustomToast
                show={showToast}
                message={toastText}
                type={toastStatus}
                onClose={() => setShowToast(false)}
            />

            {/* Loading */}

            <Loading loading={loading || saving} />

        </>
    );
}