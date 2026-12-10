package com.example.FoodStockManagement.repository.Food;

import com.example.FoodStockManagement.model.Food.FoodItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import com.example.FoodStockManagement.model.Supplier.Supplier;

public interface FoodItemRepository extends JpaRepository<FoodItem, Integer> {

    List<FoodItem> findByIsActiveTrue();

    //boolean existsByCode(String code);
    Optional<FoodItem> findByFoodItemIdAndIsActiveTrue(Integer foodItemId);
    List<FoodItem> findByIsActiveTrueAndCategory_IsActiveTrue();
    boolean existsBySupplier_SupplierId(Integer supplierId);
}