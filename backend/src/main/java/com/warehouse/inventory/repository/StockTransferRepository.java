package com.warehouse.inventory.repository;

import com.warehouse.inventory.entity.StockTransfer;
import com.warehouse.inventory.entity.TransferStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface StockTransferRepository extends JpaRepository<StockTransfer, Long> {

    boolean existsByTransferNumberIgnoreCase(String transferNumber);

    boolean existsByTransferNumberIgnoreCaseAndTransferIdNot(String transferNumber, Long transferId);

    boolean existsByItemItemId(Long itemId);

    boolean existsByFromWarehouseWarehouseIdOrToWarehouseWarehouseId(Long fromId, Long toId);

    long countByStatus(TransferStatus status);

    @Query("""
            select t from StockTransfer t
            join fetch t.item i join fetch t.fromWarehouse f join fetch t.toWarehouse d
            where lower(t.transferNumber) like lower(concat('%', :q, '%'))
               or lower(i.itemCode) like lower(concat('%', :q, '%'))
               or lower(i.itemName) like lower(concat('%', :q, '%'))
               or lower(f.warehouseName) like lower(concat('%', :q, '%'))
               or lower(d.warehouseName) like lower(concat('%', :q, '%'))
            order by t.transferDate desc, t.transferId desc
            """)
    List<StockTransfer> search(@Param("q") String q);

    @Query("select t from StockTransfer t join fetch t.item join fetch t.fromWarehouse join fetch t.toWarehouse order by t.transferDate desc, t.transferId desc")
    List<StockTransfer> findAllDetailed();

    @Query(value = "SELECT COALESCE(SUM(quantity), 0) FROM stock_transfers WHERE item_id = :itemId AND to_warehouse_id = :warehouseId AND status = 'COMPLETED'", nativeQuery = true)
    BigDecimal sumCompletedIn(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId);

    @Query(value = "SELECT COALESCE(SUM(quantity), 0) FROM stock_transfers WHERE item_id = :itemId AND from_warehouse_id = :warehouseId AND status = 'COMPLETED'", nativeQuery = true)
    BigDecimal sumCompletedOut(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId);

    @Query(value = "SELECT COALESCE(SUM(quantity), 0) FROM stock_transfers WHERE item_id = :itemId AND to_warehouse_id = :warehouseId AND status = 'COMPLETED' AND transfer_id <> :excludeId", nativeQuery = true)
    BigDecimal sumCompletedInExcluding(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId, @Param("excludeId") Long excludeId);

    @Query(value = "SELECT COALESCE(SUM(quantity), 0) FROM stock_transfers WHERE item_id = :itemId AND from_warehouse_id = :warehouseId AND status = 'COMPLETED' AND transfer_id <> :excludeId", nativeQuery = true)
    BigDecimal sumCompletedOutExcluding(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId, @Param("excludeId") Long excludeId);
}
