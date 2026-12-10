
import React, { useEffect, useState } from "react";
import Pagination from "./Pagination";
import "./DataTable.css";

const DataTable = ({
    columns = [],
    data = [],
    loading = false,
    emptyMessage = "No data available.",
    rowKey = "id",
    showPagination = true,
    defaultPageSize = 10,
    className = "",
    expandable = false,
    expandedTitle
}) => {

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(defaultPageSize);
    const [expandedRows, setExpandedRows] = useState({});

    const totalRecords = data.length;
    const totalPages = Math.ceil(totalRecords / pageSize);

    useEffect(() => {
        setCurrentPage(1);
    }, [data]);

    useEffect(() => {
        setCurrentPage(1);
    }, [pageSize]);

    const toggleRow = (id) => {
        setExpandedRows(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    const paginatedData = showPagination
        ? data.slice(
            (currentPage - 1) * pageSize,
            currentPage * pageSize
        )
        : data;

    const renderCell = (column, row, index) => {
        if (column.render) {
            return column.render(
                row,
                (currentPage - 1) * pageSize + index
            );
        }

        if (column.key === "rowNumber") {
            return (currentPage - 1) * pageSize + index + 1;
        }

        return row[column.key] ?? "-";
    };

    const detailColumns = columns.filter(
        column => column.mobileHidden && column.key !== "rowNumber"
    );

    return (
        <div className="datatable-container">

            <div className="table-responsive">

                <table className={`table common-data-table table-hover align-middle ${className}`}>

                    <thead className="table-light">
                        <tr>
                            {expandable && (
                                <th className="text-center d-md-none">
                                    Details
                                </th>
                            )}
                            {columns.map(column => (
                                <th
                                    key={column.key}
                                    className={`${column.className || ""} ${column.mobileHidden ? "d-none d-md-table-cell" : ""
                                        }`}
                                    style={{
                                        width: column.width,
                                        textAlign: column.align || "left"
                                    }}
                                >
                                    {column.label}
                                </th>
                            ))}


                        </tr>
                    </thead>

                    <tbody>

                        {loading ? (
                            <tr>
                                <td
                                    colSpan={columns.length + (expandable ? 1 : 0)}
                                    className="text-center py-5"
                                >
                                    <div className="spinner-border spinner-border-sm me-2" />
                                    Loading...
                                </td>
                            </tr>
                        ) : paginatedData.length > 0 ? (

                            paginatedData.map((row, index) => {
                                const id = row[rowKey] ?? index;
                                const expanded = !!expandedRows[id];

                                return (
                                    <React.Fragment key={id}>

                                        <tr>
                                            {expandable && (
                                                <td className="text-center d-md-none">
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() => toggleRow(id)}
                                                    >
                                                        <i className={`bi ${expanded
                                                            ? "bi-chevron-up"
                                                            : "bi-chevron-down"
                                                            }`} />
                                                    </button>
                                                </td>
                                            )}
                                            {columns.map(column => (
                                                <td
                                                    key={column.key}
                                                    className={`${column.cellClassName || ""
                                                        } ${column.mobileHidden
                                                            ? "d-none d-md-table-cell"
                                                            : ""
                                                        }`}
                                                    style={{
                                                        textAlign: column.align || "left"
                                                    }}
                                                >
                                                    {renderCell(column, row, index)}
                                                </td>
                                            ))}


                                        </tr>

                                        {expandable && expanded && (
                                            <tr className="expanded-detail-row d-md-none">
                                                <td colSpan={columns.length + 1}>
                                                    <div className="p-3">
                                                        <h6 className="fw-bold mb-3">
                                                            {expandedTitle
                                                                ? expandedTitle(row)
                                                                : "Item Details"}
                                                        </h6>

                                                        <div className="row g-3">
                                                            {detailColumns.map(column => (
                                                                <div
                                                                    key={column.key}
                                                                    className="col-6 col-md-4"
                                                                >
                                                                    <div className="small text-muted mb-1">
                                                                        {column.label}
                                                                    </div>

                                                                    <div className="fw-semibold">
                                                                        {renderCell(column, row, index)}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}

                                    </React.Fragment>
                                );
                            })

                        ) : (
                            <tr>
                                <td
                                    colSpan={columns.length + (expandable ? 1 : 0)}
                                    className="text-center text-muted py-5"
                                >
                                    <i className="bi bi-inbox fs-2 d-block mb-2"></i>
                                    {emptyMessage}
                                </td>
                            </tr>
                        )}

                    </tbody>

                </table>

            </div>

            {!loading && showPagination && totalRecords > 0 && (
                <Pagination
                    currentPage={Math.min(currentPage, totalPages)}
                    totalPages={totalPages}
                    totalRecords={totalRecords}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={setPageSize}
                />
            )}

        </div>
    );
};

export default DataTable;
