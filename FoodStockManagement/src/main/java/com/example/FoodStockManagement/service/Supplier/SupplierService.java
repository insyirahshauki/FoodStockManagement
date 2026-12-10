package com.example.FoodStockManagement.service.Supplier;

import com.example.FoodStockManagement.dto.Supplier.SupplierRequest;
import com.example.FoodStockManagement.dto.Supplier.SupplierResponse;
import com.example.FoodStockManagement.model.Supplier.Supplier;
import com.example.FoodStockManagement.repository.Supplier.SupplierRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SupplierService {

    private final SupplierRepository supplierRepository;

    public SupplierService(SupplierRepository supplierRepository) {
        this.supplierRepository = supplierRepository;
    }

    @Transactional(readOnly = true)
    public List<SupplierResponse> getAllSuppliers() {

        return supplierRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SupplierResponse> getActiveSuppliers() {

        return supplierRepository.findByIsActiveTrue()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public SupplierResponse getSupplierById(Integer id) {

        Supplier supplier = getSupplier(id);

        return mapToResponse(supplier);
    }

    @Transactional
    public SupplierResponse createSupplier(SupplierRequest request) {

        validateRequest(request);

        String name = request.supplierName().trim();

        if (supplierRepository.existsBySupplierNameIgnoreCase(name)) {
            throw new IllegalArgumentException(
                    "Supplier name already exists.");
        }

        Supplier supplier = new Supplier();

        supplier.setSupplierName(name);
        supplier.setContactPerson(trimToNull(request.contactPerson()));
        supplier.setPhone(trimToNull(request.phone()));
        supplier.setEmail(trimToNull(request.email()));
        supplier.setAddress(trimToNull(request.address()));
        supplier.setNotes(trimToNull(request.notes()));
        supplier.setIsActive(true);

        return mapToResponse(supplierRepository.save(supplier));
    }

    @Transactional
    public SupplierResponse updateSupplier(
            Integer id,
            SupplierRequest request) {

        validateRequest(request);

        Supplier supplier = getSupplier(id);

        String name = request.supplierName().trim();

        if (supplierRepository
                .existsBySupplierNameIgnoreCaseAndSupplierIdNot(name, id)) {

            throw new IllegalArgumentException(
                    "Supplier name already exists.");
        }

        supplier.setSupplierName(name);
        supplier.setContactPerson(trimToNull(request.contactPerson()));
        supplier.setPhone(trimToNull(request.phone()));
        supplier.setEmail(trimToNull(request.email()));
        supplier.setAddress(trimToNull(request.address()));
        supplier.setNotes(trimToNull(request.notes()));

        if (request.isActive() != null) {
            supplier.setIsActive(request.isActive());
        }

        return mapToResponse(supplierRepository.save(supplier));
    }

    @Transactional
    public void deleteSupplier(Integer id) {

        Supplier supplier = getSupplier(id);

        // Soft delete: keep existing FoodItem relationships intact.
        supplier.setIsActive(false);

        supplierRepository.save(supplier);
    }

    private Supplier getSupplier(Integer id) {

        return supplierRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Supplier not found."));
    }

    private void validateRequest(SupplierRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Request is required.");
        }

        if (request.supplierName() == null
                || request.supplierName().isBlank()) {

            throw new IllegalArgumentException(
                    "Supplier name is required.");
        }

        if (request.supplierName().trim().length() > 150) {
            throw new IllegalArgumentException(
                    "Supplier name cannot exceed 150 characters.");
        }
    }

    private String trimToNull(String value) {

        return value == null || value.isBlank()
                ? null
                : value.trim();
    }

    private SupplierResponse mapToResponse(Supplier supplier) {

        return new SupplierResponse(
                supplier.getSupplierId(),
                supplier.getSupplierName(),
                supplier.getContactPerson(),
                supplier.getPhone(),
                supplier.getEmail(),
                supplier.getAddress(),
                supplier.getNotes(),
                supplier.getIsActive(),
                supplier.getCreatedAt()
        );
    }
}