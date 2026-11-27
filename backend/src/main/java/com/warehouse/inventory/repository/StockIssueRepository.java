package com.warehouse.inventory.repository;

import com.warehouse.inventory.entity.StockIssue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface StockIssueRepository extends JpaRepository<StockIssue, Long> {

    boolean existsByIssueNumberIgnoreCase(String issueNumber);

    boolean existsByIssueNumberIgnoreCaseAndIssueIdNot(String issueNumber, Long issueId);

    boolean existsByItemItemId(Long itemId);

    boolean existsByWarehouseWarehouseId(Long warehouseId);

    @Query("""
            select s from StockIssue s
            join fetch s.item i join fetch s.warehouse w
            where lower(s.issueNumber) like lower(concat('%', :q, '%'))
               or lower(i.itemCode) like lower(concat('%', :q, '%'))
               or lower(i.itemName) like lower(concat('%', :q, '%'))
               or lower(w.warehouseName) like lower(concat('%', :q, '%'))
               or lower(s.issuedTo) like lower(concat('%', :q, '%'))
            order by s.issueDate desc, s.issueId desc
            """)
    List<StockIssue> search(@Param("q") String q);

    @Query("select s from StockIssue s join fetch s.item join fetch s.warehouse order by s.issueDate desc, s.issueId desc")
    List<StockIssue> findAllDetailed();

    @Query("select coalesce(sum(s.quantity), 0) from StockIssue s")
    BigDecimal totalQuantity();

    @Query(value = "SELECT COALESCE(SUM(quantity), 0) FROM stock_issues WHERE item_id = :itemId AND warehouse_id = :warehouseId", nativeQuery = true)
    BigDecimal sumQuantity(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId);

    @Query(value = "SELECT COALESCE(SUM(quantity), 0) FROM stock_issues WHERE item_id = :itemId AND warehouse_id = :warehouseId AND issue_id <> :excludeId", nativeQuery = true)
    BigDecimal sumQuantityExcluding(@Param("itemId") Long itemId, @Param("warehouseId") Long warehouseId, @Param("excludeId") Long excludeId);
}
