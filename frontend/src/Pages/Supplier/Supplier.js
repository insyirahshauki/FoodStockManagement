
import React, { useEffect, useState } from "react";
import { FoodService } from "../../Services/FoodService";
import "./Supplier.css";
import DataTable from "../../components/common/DataTable";
import TableActions from "../../components/common/TableActions";
import CommonButton from "../../components/common/CommonButton";

const initialForm = {
    supplierName: "",
    contactPerson: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
    isActive: true
};

const toBoolean = (value) => {
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
        return value.toUpperCase() === "TRUE";
    }
    return false;
};

function Supplier() {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [selectedId, setSelectedId] = useState(null);

    const [formData, setFormData] = useState(initialForm);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadSuppliers();
    }, []);

    const loadSuppliers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await FoodService.getSuppliers();

            setSuppliers(
                Array.isArray(response) ? response : []
            );
        } catch (err) {
            console.error(err);
            setError("Unable to load suppliers.");
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setIsEdit(false);
        setSelectedId(null);
        setFormData({ ...initialForm });
        setError("");
        setShowModal(true);
    };

    const handleEdit = (supplier) => {
        setIsEdit(true);
        setSelectedId(supplier.supplierId);

        setFormData({
            supplierName: supplier.supplierName || "",
            contactPerson: supplier.contactPerson || "",
            phone: supplier.phone || "",
            email: supplier.email || "",
            address: supplier.address || "",
            notes: supplier.notes || "",
            isActive: toBoolean(supplier.isActive)
        });

        setError("");
        setShowModal(true);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleStatusChange = (e) => {
        setFormData(prev => ({
            ...prev,
            isActive: e.target.value === "true"
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const supplierName = formData.supplierName.trim();

        if (!supplierName) {
            setError("Supplier name is required.");
            return;
        }

        if (formData.email.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            setError("Please enter a valid email address.");
            return;
        }

        const data = {
            supplierName,
            contactPerson: formData.contactPerson.trim(),
            phone: formData.phone.trim(),
            email: formData.email.trim(),
            address: formData.address.trim(),
            notes: formData.notes.trim(),
            isActive: formData.isActive
        };

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (isEdit) {
                await FoodService.updateSupplier(selectedId, data);
                setSuccess("Supplier updated successfully.");
            } else {
                await FoodService.createSupplier(data);
                setSuccess("Supplier added successfully.");
            }

            setShowModal(false);
            await loadSuppliers();

        } catch (err) {
            console.error(err);
            setError(err.message || "Unable to save supplier.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (supplier) => {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate "${supplier.supplierName}"?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await FoodService.deleteSupplier(supplier.supplierId);

            setSuccess("Supplier deactivated successfully.");
            await loadSuppliers();

        } catch (err) {
            console.error(err);
            setError(err.message || "Unable to deactivate supplier.");
        }
    };

    const filteredSuppliers = suppliers.filter(supplier => {
        const keyword = search.toLowerCase();

        return (
            supplier.supplierName?.toLowerCase().includes(keyword) ||
            supplier.contactPerson?.toLowerCase().includes(keyword) ||
            supplier.phone?.toLowerCase().includes(keyword) ||
            supplier.email?.toLowerCase().includes(keyword)
        );
    });

    const columns = [
        {
            key: "rowNumber",
            label: "No.",
            width: "80px",
            mobileHidden: true,
        },
        {
            key: "supplierName",
            label: "Supplier Name",
            render: row => (
                <span className="fw-semibold">
                    {row.supplierName}
                </span>
            )
        },
        {
            key: "contactPerson",
            label: "Contact Person",
            render: row => row.contactPerson || "-"
        },
        {
            key: "phone",
            label: "Phone",
            mobileHidden: true,
            render: row => row.phone || "-"
        },
        {
            key: "email",
            label: "Email",
            mobileHidden: true,
            render: row => row.email || "-"
        },
        {
            key: "isActive",
            label: "Status",
            render: row => {
                const active = toBoolean(row.isActive);

                return (
                    <span className={`badge ${active ? "bg-success" : "bg-secondary"
                        }`}>
                        {active ? "Active" : "Inactive"}
                    </span>
                );
            }
        },
        {
            key: "actions",
            label: "Action",
            align: "center",
            width: "150px",
            mobileHidden: true,
            render: row => (
                <TableActions
                    onEdit={() => handleEdit(row)}
                    onDelete={() => handleDelete(row)}
                />
            )
        }
    ];

    return (
        <div className="page-container">

            <div className="page-title">
                <h3 className="fw-bold mb-1">Suppliers</h3>
            </div>

            <div className="page-subtitle">
                <p>Manage your food suppliers and contact details</p>
            </div>

            <div className="card">
                <div className="container-fluid p-4">

                    <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
                        <CommonButton
                            icon="bi bi-plus-lg"
                            onClick={handleAdd}
                        >
                            Add Supplier
                        </CommonButton>
                    </div>

                    {success && (
                        <div className="alert alert-success alert-dismissible fade show">
                            {success}
                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => setSuccess("")}
                            />
                        </div>
                    )}

                    {error && !showModal && (
                        <div className="alert alert-danger alert-dismissible fade show">
                            {error}
                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => setError("")}
                            />
                        </div>
                    )}

                    <div className="card border-0 shadow-sm">

                        <div className="card-header bg-white py-3">
                            <div className="row align-items-center g-3">

                                <div className="col-md-6">
                                    <h5 className="fw-bold mb-0">
                                        Supplier List
                                    </h5>
                                </div>

                                <div className="col-md-6">
                                    <div className="input-group">
                                        <span className="input-group-text bg-white">
                                            <i className="bi bi-search"></i>
                                        </span>

                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Search supplier..."
                                            value={search}
                                            onChange={e => setSearch(e.target.value)}
                                        />
                                    </div>
                                </div>

                            </div>
                        </div>

                        <div className="card-body">

                            {loading ? (
                                <div className="text-center py-5">
                                    <div className="spinner-border text-primary"></div>
                                    <p className="text-muted mt-2">
                                        Loading suppliers...
                                    </p>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <DataTable
                                        columns={columns}
                                        data={filteredSuppliers}
                                        loading={loading}
                                        rowKey="supplierId"
                                        defaultPageSize={10}
                                        emptyMessage="No suppliers found."
                                        expandable={true}
                                        expandedTitle={(row) => row.supplierName}

                                    />
                                </div>
                            )}

                            <div className="text-muted small mt-2">
                                Total suppliers: {filteredSuppliers.length}
                            </div>

                        </div>
                    </div>

                    {showModal && (
                        <div
                            className="supplier-modal-backdrop"
                            onClick={() => !saving && setShowModal(false)}
                        >
                            <div
                                className="supplier-modal"
                                onClick={e => e.stopPropagation()}
                            >

                                <div className="d-flex justify-content-between align-items-center border-bottom p-3">
                                    <h5 className="fw-bold mb-0">
                                        {isEdit ? "Edit Supplier" : "Add Supplier"}
                                    </h5>

                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={() => setShowModal(false)}
                                        disabled={saving}
                                    />
                                </div>

                                <form onSubmit={handleSubmit}>

                                    <div className="p-4">

                                        {error && (
                                            <div className="alert alert-danger">
                                                {error}
                                            </div>
                                        )}

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Supplier Name <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="supplierName"
                                                value={formData.supplierName}
                                                onChange={handleChange}
                                                placeholder="Enter supplier name"
                                                maxLength="150"
                                                required
                                                autoFocus
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Contact Person
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                name="contactPerson"
                                                value={formData.contactPerson}
                                                onChange={handleChange}
                                                placeholder="Enter contact person"
                                                maxLength="100"
                                            />
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label fw-semibold">
                                                    Phone
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="phone"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    placeholder="Enter phone number"
                                                    maxLength="30"
                                                />
                                            </div>

                                            <div className="col-md-6 mb-3">
                                                <label className="form-label fw-semibold">
                                                    Email
                                                </label>
                                                <input
                                                    type="email"
                                                    className="form-control"
                                                    name="email"
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    placeholder="Enter email"
                                                    maxLength="150"
                                                />
                                            </div>
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Address
                                            </label>
                                            <textarea
                                                className="form-control"
                                                name="address"
                                                value={formData.address}
                                                onChange={handleChange}
                                                placeholder="Enter supplier address"
                                                rows="2"
                                                maxLength="500"
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Notes
                                            </label>
                                            <textarea
                                                className="form-control"
                                                name="notes"
                                                value={formData.notes}
                                                onChange={handleChange}
                                                placeholder="Additional notes"
                                                rows="2"
                                                maxLength="500"
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Status
                                            </label>
                                            <select
                                                className="form-select"
                                                name="isActive"
                                                value={String(formData.isActive)}
                                                onChange={handleStatusChange}
                                            >
                                                <option value="true">Active</option>
                                                <option value="false">Inactive</option>
                                            </select>
                                            <small className="text-muted">
                                                Inactive suppliers cannot be selected for new food items.
                                            </small>
                                        </div>

                                    </div>

                                    <div className="d-flex justify-content-end gap-2 border-top p-3">

                                        <CommonButton
                                            variant="outline-secondary"
                                            icon="bi bi-x-lg"
                                            onClick={() => setShowModal(false)}
                                        >
                                            Cancel
                                        </CommonButton>

                                        <CommonButton
                                            type="submit"
                                            icon="bi bi-check-lg"
                                            loading={saving}
                                        >
                                            Save
                                        </CommonButton>

                                    </div>

                                </form>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}

export default Supplier;
