package com.example.FoodStockManagement.repository.Report;

import com.example.FoodStockManagement.model.Stock.StockBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ReportRepository extends JpaRepository<StockBatch, Integer> {

    @Query("""
    SELECT
        f.foodItemId,
        f.foodName,
        f.unit,
        COALESCE(SUM(b.quantityRemaining), 0),
        f.minimumStock,
        c.categoryName
    FROM FoodItem f
    LEFT JOIN StockBatch b
        ON b.foodItem.foodItemId = f.foodItemId
    LEFT JOIN f.category c
    WHERE f.isActive = true
    GROUP BY
        f.foodItemId,
        f.foodName,
        f.unit,
        f.minimumStock,
        c.categoryName
    ORDER BY f.foodName
    """)
List<Object[]> getStockBalanceReport();

    @Query("""
            SELECT
                t.stockTransactionId,
                t.transactionDate,
                t.transactionType,
                f.foodName,
                f.unit,
                b.batchNo,
                t.quantity,
                t.referenceNo,
                t.notes,
                c.categoryName
            FROM StockTransaction t
            JOIN t.stockBatch b
            JOIN b.foodItem f
            JOIN f.category c
            ORDER BY t.transactionDate DESC
            """)
    List<Object[]> getStockMovementReport();

    @Query("""
            SELECT
                b.stockBatchId,
                f.foodItemId,
                f.foodName,
                f.unit,
                b.batchNo,
                b.expiryDate,
                b.quantityRemaining,
                C.categoryName
            FROM StockBatch b
            JOIN b.foodItem f
            JOIN f.category C
            WHERE f.isActive = true
              AND b.quantityRemaining > 0
              AND b.expiryDate IS NOT NULL
            ORDER BY b.expiryDate ASC
            """)
    List<Object[]> getStockExpiryReport();

    @Query("""
            SELECT
                s.salesOrderId,
                s.orderNo,
                s.orderType,
                s.customerName,
                s.orderDate,
                s.collectionDate,
                s.orderStatus,
                s.paymentStatus,
                s.totalAmount
            FROM SalesOrder s
            WHERE
                (:fromDate IS NULL OR s.orderDate >= :fromDate)
                AND
                (:toDate IS NULL OR s.orderDate <= :toDate)
                AND
                (:orderStatus IS NULL OR s.orderStatus = :orderStatus)
                AND
                (:paymentStatus IS NULL OR s.paymentStatus = :paymentStatus)
            ORDER BY s.orderDate DESC
            """)
    List<Object[]> getSalesReport(
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate,
            @Param("orderStatus") String orderStatus,
            @Param("paymentStatus") String paymentStatus);
}