package com.example.FoodStockManagement.dto.Supplier;

import java.time.LocalDateTime;

public record SupplierResponse(
        Integer supplierId,
        String supplierName,
        String contactPerson,
        String phone,
        String email,
        String address,
        String notes,
        Boolean isActive,
        LocalDateTime createdAt
) {}