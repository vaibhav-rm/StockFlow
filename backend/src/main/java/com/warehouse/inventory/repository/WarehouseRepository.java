package com.warehouse.inventory.repository;

import com.warehouse.inventory.entity.Warehouse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface WarehouseRepository extends JpaRepository<Warehouse, Long> {

    boolean existsByWarehouseCodeIgnoreCase(String warehouseCode);

    boolean existsByWarehouseCodeIgnoreCaseAndWarehouseIdNot(String warehouseCode, Long warehouseId);

    long countByActiveTrue();

    List<Warehouse> findAllByOrderByWarehouseNameAsc();

    @Query("""
            select w from Warehouse w
            where lower(w.warehouseCode) like lower(concat('%', :q, '%'))
               or lower(w.warehouseName) like lower(concat('%', :q, '%'))
               or lower(coalesce(w.city, '')) like lower(concat('%', :q, '%'))
            order by w.warehouseName asc
            """)
    List<Warehouse> search(@Param("q") String q);
}
