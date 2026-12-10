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

 @Query(value = """
    SELECT
        s.salesorderid,
        s.orderno,
        s.ordertype,
        s.customername,
        s.orderdate,
        s.collectiondate,
        s.orderstatus,
        s.paymentstatus,
        s.totalamount,
        s.discountamount
    FROM salesorder s
    WHERE
        (CAST(:fromDate AS timestamp) IS NULL
            OR s.orderdate >= CAST(:fromDate AS timestamp))

        AND (CAST(:toDate AS timestamp) IS NULL
            OR s.orderdate <= CAST(:toDate AS timestamp))

        AND (CAST(:orderStatus AS varchar) IS NULL
            OR s.orderstatus = CAST(:orderStatus AS varchar))

        AND (CAST(:paymentStatus AS varchar) IS NULL
            OR s.paymentstatus = CAST(:paymentStatus AS varchar))

        AND (
            CAST(:supplierId AS integer) IS NULL
            OR EXISTS (
                SELECT 1
                FROM salesorderdetail d
                JOIN fooditem f
                    ON f.fooditemid = d.fooditemid
                WHERE d.salesorderid = s.salesorderid
                  AND f.supplierid = CAST(:supplierId AS integer)
            )
        )

        AND (
            CAST(:categoryId AS integer) IS NULL
            OR EXISTS (
                SELECT 1
                FROM salesorderdetail d
                JOIN fooditem f
                    ON f.fooditemid = d.fooditemid
                WHERE d.salesorderid = s.salesorderid
                  AND f.categoryid = CAST(:categoryId AS integer)
            )
        )

        AND (
            CAST(:foodItemId AS integer) IS NULL
            OR EXISTS (
                SELECT 1
                FROM salesorderdetail d
                WHERE d.salesorderid = s.salesorderid
                  AND d.fooditemid = CAST(:foodItemId AS integer)
            )
        )

    ORDER BY s.orderdate DESC
    """, nativeQuery = true)
List<Object[]> getSalesReport(
        @Param("fromDate") LocalDateTime fromDate,
        @Param("toDate") LocalDateTime toDate,
        @Param("orderStatus") String orderStatus,
        @Param("paymentStatus") String paymentStatus,
        @Param("supplierId") Integer supplierId,
        @Param("categoryId") Integer categoryId,
        @Param("foodItemId") Integer foodItemId
);
}