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

import {
    createRecord,
    getData,
    updateRecord,
    deleteRecord,
} from "@/lib/api/apiEndpoint";

import { showConfirmSwal } from "../../../../../components/CustomSwal";
import { Folder } from "../../../../../types/kenshin/file";
import { Department } from "../../../../../types/kenshin/department";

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

                await updateRecord(
                    endpoint,
                    editingRecord.id,
                    payload
                );

                showMessage(
                    "Folder updated successfully.",
                    "success"
                );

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

                    console.error("Folder delete error:", error);

                    showMessage(
                        error instanceof Error
                            ? error.message
                            : "Failed to delete folder.",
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

            {/* Header */}

            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>
                    <h1 className="h3 mb-1">
                        Folder Management
                    </h1>

                    <p className="text-muted mb-0">
                        Manage and organize folders for your files and resources.
                    </p>
                </div>

                <button
                    className="btn btnSuccess"
                    onClick={showAddModal}
                >
                    <FaPlus className="me-2" />
                    Create Folder
                </button>

            </div>

            {/* Folder List */}

            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    {/* Search */}

                    <div className="d-flex justify-content-between align-items-center mb-4">

                        <div className="input-group" style={{ maxWidth: "350px" }}>
                            <input
                                type="text"
                                className="form-control txtStandard"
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

                    <div className="row g-3">

                        {data.length > 0 ? (

                            data.map((record) => (

                                <div
                                    className="col-6 col-md-4 col-lg-3 col-xl-2"
                                    key={record.id}
                                >

                                    <div
                                        className="card border-0 shadow-sm h-100 folderCard"
                                        onClick={() => {
                                            // Open folder
                                            console.log("Open folder:", record.id);
                                        }}
                                        style={{ cursor: "pointer" }}
                                    >

                                        <div className="card-body text-center py-4">

                                            <FaFolder
                                                style={{
                                                    fontSize: "55px",
                                                    color: "#D6A43B"
                                                }}
                                            />

                                            <h6 className="mt-3 mb-1 text-truncate">
                                                {record.name}
                                            </h6>

                                            <small className="text-muted">
                                                {record.is_active ? "Active" : "Inactive"}
                                            </small>

                                            <div className="d-flex justify-content-center gap-2 mt-3">

                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    title="Edit Folder"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditRecord(record);
                                                    }}
                                                >
                                                    <FaPencilAlt />
                                                </button>

                                                <button
                                                    className="btn btn-sm btn-outline-danger"
                                                    title="Delete Folder"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(record);
                                                    }}
                                                >
                                                    <FaRegTrashAlt />
                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            ))

                        ) : (

                            <div className="col-12 text-center py-5">

                                <FaFolderOpen
                                    style={{
                                        fontSize: "60px",
                                        color: "#adb5bd"
                                    }}
                                />

                                <p className="text-muted mt-3">
                                    No folders found.
                                </p>

                            </div>

                        )}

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