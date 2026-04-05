package com.financedashboard.repository;

import com.financedashboard.model.Transaction;
import com.financedashboard.model.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    @Query("SELECT t FROM Transaction t JOIN FETCH t.user WHERE t.id = :id AND t.isDeleted = false")
    Optional<Transaction> findByIdAndIsDeletedFalse(@Param("id") Long id);

    // ==================== Filtering ====================

    @Query("SELECT t FROM Transaction t JOIN FETCH t.user WHERE t.isDeleted = false " +
           "AND (:userId IS NULL OR t.user.id = :userId) " +
           "AND (:type IS NULL OR t.type = :type) " +
           "AND (:category IS NULL OR t.category = :category) " +
           "AND (:startDate IS NULL OR t.date >= :startDate) " +
           "AND (:endDate IS NULL OR t.date <= :endDate) " +
           "AND (:search IS NULL OR LOWER(t.notes) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "     OR LOWER(t.category) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Transaction> findAllWithFilters(
            @Param("userId") Long userId,
            @Param("type") TransactionType type,
            @Param("category") String category,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("search") String search,
            Pageable pageable);

    // ==================== Aggregation ====================

    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t " +
           "WHERE t.type = :type AND t.isDeleted = false " +
           "AND (:userId IS NULL OR t.user.id = :userId)")
    BigDecimal sumByType(@Param("type") TransactionType type, @Param("userId") Long userId);

    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.isDeleted = false AND (:userId IS NULL OR t.user.id = :userId)")
    long countActive(@Param("userId") Long userId);

    // ==================== Category Aggregation ====================

    @Query("SELECT t.category, SUM(t.amount), COUNT(t) FROM Transaction t " +
           "WHERE t.isDeleted = false AND (:userId IS NULL OR t.user.id = :userId) " +
           "GROUP BY t.category ORDER BY SUM(t.amount) DESC")
    List<Object[]> getCategoryTotals(@Param("userId") Long userId);

    @Query("SELECT t.category, SUM(t.amount), COUNT(t) FROM Transaction t " +
           "WHERE t.isDeleted = false AND t.type = :type AND (:userId IS NULL OR t.user.id = :userId) " +
           "GROUP BY t.category ORDER BY SUM(t.amount) DESC")
    List<Object[]> getCategoryTotalsByType(@Param("type") TransactionType type, @Param("userId") Long userId);

    // ==================== Recent Transactions ====================
    
    @Query("SELECT t FROM Transaction t JOIN FETCH t.user WHERE t.isDeleted = false " +
           "AND (:userId IS NULL OR t.user.id = :userId) " +
           "ORDER BY t.date DESC, t.createdAt DESC LIMIT 10")
    List<Transaction> findRecentTransactions(@Param("userId") Long userId);

    // ==================== Monthly Trends ====================

    @Query("SELECT FUNCTION('DATE_FORMAT', t.date, '%Y-%m'), t.type, SUM(t.amount) " +
           "FROM Transaction t WHERE t.isDeleted = false AND (:userId IS NULL OR t.user.id = :userId) " +
           "GROUP BY FUNCTION('DATE_FORMAT', t.date, '%Y-%m'), t.type " +
           "ORDER BY FUNCTION('DATE_FORMAT', t.date, '%Y-%m') DESC")
    List<Object[]> getMonthlyTrends(@Param("userId") Long userId);
}
