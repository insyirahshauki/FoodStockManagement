package com.example.FoodStockManagement.dto.Supplier;

public record SupplierRequest(
        String supplierName,
        String contactPerson,
        String phone,
        String email,
        String address,
        String notes,
        Boolean isActive
) {}