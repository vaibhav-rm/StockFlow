package com.warehouse.inventory.repository;

import com.warehouse.inventory.entity.StockReceipt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface StockReceiptRepository extends JpaRepository<StockReceipt, Long> {

    boolean existsByReceiptNumberIgnoreCase(String receiptNumber);

    boolean existsByReceiptNumberIgnoreCaseAndReceiptIdNot(String receiptNumber, Long receiptId);

    boolean existsByItemItemId(Long itemId);

    boolean existsByWarehouseWarehouseId(Long warehouseId);

    @Query("""
            select r from StockReceipt r
            join fetch r.item i join fetch r.warehouse w
            where lower(r.receiptNumber) like lower(concat('%', :q, '%'))
               or lower(i.itemCode) like lower(concat('%', :q, '%'))
               or lower(i.itemName) like lower(concat('%', :q, '%'))
               or lower(w.warehouseName) like lower(concat('%', :q, '%'))
               or lower(coalesce(r.referenceNumber, '')) like lower(concat('%', :q, '%'))
            order by r.receiptDate desc, r.receiptId desc
            """)
    List<StockReceipt> search(@Param("q") String q);

    @Query("select r from StockReceipt r join fetch r.item join fetch r.warehouse order by r.receiptDate desc, r.receiptId desc")
    List<StockReceipt> findAllDetailed();

    @Query("select coalesce(sum(r.quantity), 0) from StockReceipt r")
    BigDecimal totalQuantity();

    @Query(value = "SELECT COALESCE(SUM(quantity), 0) FROM stock_receipts WHERE item_id = :itemId AND warehouse_id = :warehouseId", nativeQuery = true)
    BigDecimal sumQuantity(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId);

    @Query(value = "SELECT COALESCE(SUM(quantity), 0) FROM stock_receipts WHERE item_id = :itemId AND warehouse_id = :warehouseId AND receipt_id <> :excludeId", nativeQuery = true)
    BigDecimal sumQuantityExcluding(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId, @Param("excludeId") Long excludeId);
}
