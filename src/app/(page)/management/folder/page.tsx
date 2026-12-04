"use client";

import { useEffect, useState } from "react";
import Select, { MultiValue } from "react-select";
import {
    FaPencilAlt,
    FaRegTrashAlt,
    FaPlus,
    FaFolder,
    FaFolderOpen,
} from "react-icons/fa";

import CustomModal from "../../../../../components/Modal";
import CustomToast from "../../../../../components/Toas";
import Loading from "../../../../../components/Loading";
import styles from "./page.module.css"

import {
    createRecord,
    getData,
    updateRecord,
    deleteRecord,
} from "@/lib/api/apiEndpoint";

import { showConfirmSwal } from "../../../../../components/CustomSwal";
import { Folder } from "../../../../../types/kenshin/file";
import { Department } from "../../../../../types/kenshin/department";
import { useRouter } from "next/navigation";

import {
    FaSearch,
    FaBuilding,
} from "react-icons/fa";

type DepartmentOption = {
    value: number;
    label: string;
};

export default function FolderManagement() {

    const titleName = "Folder";
    const endpoint = "folder";

    const [showModal, setShowModal] = useState(false);
    const [data, setData] = useState<Folder[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [editingRecord, setEditingRecord] =
        useState<Folder | null>(null);

    const [search, setSearch] = useState("");

    // Toast
    const [showToast, setShowToast] = useState(false);
    const [toastText, setToastText] = useState("");

    const [toastStatus, setToastStatus] = useState<
        "success" | "error" | "warning" | "info"
    >("info");

    const [departmentList, setDepartmentList] = useState<Department[]>([]);

    // Form
    const initialForm = {
        name: "",
        description: "",
        department: [] as number[],
        is_active: "true",
    };

    const [form, setForm] = useState(initialForm);

    // Pagination
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalUsers, setTotalUsers] = useState(0);

    const router = useRouter();

    // Department options for react-select
    const departmentOptions: DepartmentOption[] = departmentList.map(
        (department) => ({
            value: department.id,
            label: department.name,
        })
    );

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
    // Add Folder
    // =====================================

    const showAddModal = () => {
        setEditingRecord(null);
        setForm(initialForm);
        setShowModal(true);
    };

    // =====================================
    // Edit Folder
    // =====================================

    const handleEditRecord = (record: Folder) => {

        setEditingRecord(record);

        // Supports both number[] and [{ id, name }] from the API
        const departmentIds = (
            (record.department ?? []) as unknown as Array<
                number | { id: number }
            >
        ).map((d) => (typeof d === "object" ? d.id : d));

        setForm({
            name: record.name,
            description: record.description ?? "",
            department: departmentIds,
            is_active: String(record.is_active),
        });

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
    // Validation
    // =====================================

    const validateForm = () => {

        if (!form.name.trim()) {
            showMessage("Folder name is required.", "error");
            return false;
        }

        if (form.department.length === 0) {
            showMessage("Please select at least one department.", "error");
            return false;
        }

        if (!form.description.trim()) {
            showMessage("Description is required.", "error");
            return false;
        }

        if (!form.is_active) {
            showMessage("Please select folder status.", "error");
            return false;
        }

        return true;
    };

    // =====================================
    // Save Confirmation
    // =====================================

    const handleSaveConfirm = async () => {

        if (!validateForm()) return;

        const isEditing = editingRecord !== null;

        await showConfirmSwal({
            title: isEditing
                ? "Update Folder?"
                : "Create Folder?",

            text: isEditing
                ? "Are you sure you want to update this folder?"
                : "Are you sure you want to create this folder?",

            confirmButtonText: isEditing
                ? "Yes, Update"
                : "Yes, Save",

            cancelButtonText: "Cancel",

            onConfirm: async () => {
                await handleSave();
            },
        });
    };

    // =====================================
    // Save Folder
    // =====================================

    const handleSave = async () => {

        try {

            setSaving(true);

            const payload = {
                name: form.name.trim(),
                description: form.description.trim(),
                department: form.department, // number[]
                is_active: form.is_active === "true",
            };

            if (editingRecord) {
                try {
                    await updateRecord(
                        endpoint,
                        editingRecord.id,
                        payload
                    );

                    showMessage(
                        "Folder updated successfully.",
                        "success"
                    );
                } catch (error) {
                    showMessage(
                        "You can't edit this folder. Only its owner can make changes.",
                        "error"
                    );
                }
                

                

            } else {

                await createRecord(endpoint, payload);

                showMessage(
                    "Folder created successfully.",
                    "success"
                );
            }

            setShowModal(false);

            await fetchRecord(page);

        } catch (error) {

            console.error("Folder save error:", error);

            showMessage(
                error instanceof Error
                    ? error.message
                    : "Failed to save folder.",
                "error"
            );

        } finally {

            setSaving(false);

        }
    };

    // =====================================
    // Delete Folder
    // =====================================

    const handleDelete = async (record: Folder) => {

        await showConfirmSwal({

            title: "Delete Folder?",

            text: `Are you sure you want to delete "${record.name}"?`,

            confirmButtonText: "Yes, Delete",
            cancelButtonText: "Cancel",

            onConfirm: async () => {

                try {

                    await deleteRecord(endpoint, record.id);

                    showMessage(
                        "Folder deleted successfully.",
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
                        "You can't delete this folder. Only its owner can delete it.",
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

            const response = await getData<Folder>(
                endpoint,
                pageNumber,
                pageSize,
                search
            );

            setData(response.results);
            setTotalUsers(response.count);

        } catch (error) {

            console.error("Folder fetching error:", error);

            showMessage(
                "Failed to load folders.",
                "error"
            );

        } finally {

            setLoading(false);

        }
    };

    // =====================================
    // Fetch Departments
    // =====================================

    const fetchDepartments = async () => {
        try {

            const res = await getData<Department>(
                "department",
                1,
                1000
            );

            setDepartmentList(res.results);

        } catch (error) {

            console.error("Department fetching error:", error);

            showMessage(
                "Failed to load departments.",
                "error"
            );
        }
    };

    const handleFilePage = (id:number) => {
        router.push(`folder/${id}`);
    }

    // Departments: load once
    useEffect(() => {
        fetchDepartments();
    }, []);

    // Folders: debounce on page / size / search change
    useEffect(() => {

        const timeout = setTimeout(() => {
            fetchRecord(page);
        }, 400);

        return () => clearTimeout(timeout);

    }, [page, pageSize, search]);

    const totalPages = Math.ceil(totalUsers / pageSize);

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
                            {/* <div className={styles.folderHeaderIcon}>
                                <FaFolder />
                            </div> */}

                            <h1 className="h3 mb-0 fw-bold">
                                Folder Management
                            </h1>
                        </div>

                        <p className="text-muted mb-0">
                            Manage and organize folders for your files and resources.
                        </p>
                    </div>

                    <button
                        // className={`btn ${styles.folderCreateBtn}`}
                        className="btn btnSuccess"
                        onClick={showAddModal}
                    >
                        <FaPlus className="me-2" />
                        Create Folder
                    </button>

                </div>

                {/* Folder Container */}
                <div className={`card border-0 ${styles.folderMainCard}`}>

                    <div className={`card-body p-4 ${styles.folderMainBody}`}>

                        {/* Toolbar */}
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                            <div>
                                <h5 className="fw-bold mb-1">All Folders</h5>
                                <small className="text-muted">
                                    {totalUsers} folders available
                                </small>
                            </div>

                            <div className={styles.folderSearchBox}>
                                {/* <FaSearch className={styles.searchIcon} /> */}

                                <input
                                    type="text"
                                    className={`form-control ${styles.folderSearchInput}`}
                                    placeholder="Search folders..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                />
                            </div>

                        </div>

                        {/* Folder Grid */}
                        <div className="row g-4">

                            {data.length > 0 ? (

                                data.map((record) => {

                                    const departmentIds = (
                                        (record.department ?? []) as unknown as Array<
                                            number | { id: number; name?: string }
                                        >
                                    ).map((d) =>
                                        typeof d === "object" ? d.id : d
                                    );

                                    const departmentNames = departmentIds.map((id) =>
                                        departmentList.find(
                                            (dept) => dept.id === id
                                        )?.name
                                    ).filter(Boolean);

                                    return (
                                        <div
                                            className="col-12 col-sm-6 col-lg-4 col-xl-3"
                                            key={record.id}
                                            onClick={() => handleFilePage(record.id)}
                                        >

                                            <div className={styles.folderItemCard}>

                                                <div className="d-flex justify-content-between align-items-start">

                                                    <div className={styles.folderIconBox}>
                                                        <FaFolder />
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

                                                </div>

                                                {/* Departments */}
                                                <div className={styles.folderDepartment}>

                                                    <div className="d-flex align-items-center gap-2 mb-2">
                                                        <FaBuilding className="text-muted" />

                                                        <small className="fw-semibold text-muted">
                                                            Departments
                                                        </small>
                                                    </div>

                                                    <div className="d-flex flex-wrap gap-1">

                                                        {departmentNames.length > 0 ? (
                                                            departmentNames.slice(0, 2).map((name, index) => (
                                                                <span
                                                                    className={styles.departmentTag}
                                                                    key={index}
                                                                >
                                                                    {name}
                                                                </span>
                                                            ))
                                                        ) : (
                                                            <small className="text-muted">
                                                                No department assigned
                                                            </small>
                                                        )}

                                                        {departmentNames.length > 2 && (
                                                            <span className={styles.departmentTag}>
                                                                +{departmentNames.length - 2}
                                                            </span>
                                                        )}

                                                    </div>
                                                </div>

                                                {/* Actions */}
                                                <div className={styles.folderActions} onClick={(e) => e.stopPropagation()}>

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
                                            <FaFolderOpen />
                                        </div>

                                        <h6 className="fw-bold mt-3">
                                            No folders found
                                        </h6>

                                        <p className="text-muted mb-3">
                                            Start organizing your resources by creating your first folder.
                                        </p>

                                        <button
                                            className={`btn ${styles.folderCreateBtn}`}
                                            onClick={showAddModal}
                                        >
                                            <FaPlus className="me-2" />
                                            Create Folder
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
                                {totalUsers} folders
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
            {/* Create / Edit Modal */}

            <CustomModal
                show={showModal}
                title={
                    editingRecord
                        ? "Edit Folder"
                        : "Create Folder"
                }
                handleClose={() => setShowModal(false)}
                size="lg"
                content={

                    <>

                        <div className="row">

                            <div className="col-md-6">

                                <label className="form-label">
                                    Folder Name:
                                    <span className="text-danger">*</span>
                                </label>

                                <input
                                    type="text"
                                    className="form-control txtStandard"
                                    name="name"
                                    placeholder="Enter folder name"
                                    value={form.name}
                                    onChange={handleInputChange}
                                />

                            </div>

                            <div className="col-md-6">

                                <label className="form-label">
                                    Department:
                                    <span className="text-danger">*</span>
                                </label>

                                <Select<DepartmentOption, true>
                                    isMulti
                                    instanceId="department-select"
                                    options={departmentOptions}
                                    placeholder="Select departments..."
                                    closeMenuOnSelect={false}
                                    value={departmentOptions.filter((option) =>
                                        form.department.includes(option.value)
                                    )}
                                    onChange={(selected: MultiValue<DepartmentOption>) => {
                                        setForm((prev) => ({
                                            ...prev,
                                            department: selected.map(
                                                (option) => option.value
                                            ),
                                        }));
                                    }}
                                    menuPortalTarget={
                                        typeof document !== "undefined"
                                            ? document.body
                                            : null
                                    }
                                    styles={{
                                        menuPortal: (base) => ({
                                            ...base,
                                            zIndex: 9999,
                                        }),
                                    }}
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
                                    placeholder="Enter folder description..."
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
                        ? "Update Folder"
                        : "Add Folder"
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

            <Loading loading={loading} />

        </>
    );
}