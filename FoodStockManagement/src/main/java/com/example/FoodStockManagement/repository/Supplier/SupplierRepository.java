package com.example.FoodStockManagement.repository.Supplier;

import com.example.FoodStockManagement.model.Supplier.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SupplierRepository
        extends JpaRepository<Supplier, Integer> {

    List<Supplier> findByIsActiveTrue();

    boolean existsBySupplierNameIgnoreCase(String supplierName);

    boolean existsBySupplierNameIgnoreCaseAndSupplierIdNot(
            String supplierName,
            Integer supplierId
    );
}