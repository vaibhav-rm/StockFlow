package com.warehouse.inventory.repository;

import com.warehouse.inventory.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ItemRepository extends JpaRepository<Item, Long> {

    boolean existsByItemCodeIgnoreCase(String itemCode);

    boolean existsByItemCodeIgnoreCaseAndItemIdNot(String itemCode, Long itemId);

    Optional<Item> findByItemCodeIgnoreCase(String itemCode);

    long countByActiveTrue();

    List<Item> findAllByOrderByItemNameAsc();

    @Query("""
            select i from Item i
            where lower(i.itemCode) like lower(concat('%', :q, '%'))
               or lower(i.itemName) like lower(concat('%', :q, '%'))
               or lower(i.category) like lower(concat('%', :q, '%'))
            order by i.itemName asc
            """)
    List<Item> search(@Param("q") String q);
}
