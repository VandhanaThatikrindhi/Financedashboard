package com.financedashboard.service.impl;

import com.financedashboard.dto.CategoryTotalDTO;
import com.financedashboard.dto.DashboardSummaryDTO;
import com.financedashboard.dto.TransactionDTO;
import com.financedashboard.dto.TrendDTO;
import com.financedashboard.mapper.TransactionMapper;
import com.financedashboard.model.TransactionType;
import com.financedashboard.model.User;
import com.financedashboard.repository.TransactionRepository;
import com.financedashboard.repository.UserRepository;
import com.financedashboard.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final TransactionMapper transactionMapper;

    private Long getScopeUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_USER"))) {
            return userRepository.findByUsernameAndIsDeletedFalse(auth.getName())
                    .map(User::getId)
                    .orElse(null);
        }
        return null;
    }

    @Override
    public DashboardSummaryDTO getSummary() {
        Long scope = getScopeUserId();
        BigDecimal totalIncome = transactionRepository.sumByType(TransactionType.INCOME, scope);
        BigDecimal totalExpenses = transactionRepository.sumByType(TransactionType.EXPENSE, scope);
        BigDecimal netBalance = totalIncome.subtract(totalExpenses);
        long totalTransactions = transactionRepository.countActive(scope);

        return DashboardSummaryDTO.builder()
                .totalIncome(totalIncome)
                .totalExpenses(totalExpenses)
                .netBalance(netBalance)
                .totalTransactions(totalTransactions)
                .build();
    }

    @Override
    public List<CategoryTotalDTO> getCategoryTotals() {
        List<Object[]> results = transactionRepository.getCategoryTotals(getScopeUserId());
        return results.stream()
                .map(row -> CategoryTotalDTO.builder()
                        .category((String) row[0])
                        .totalAmount((BigDecimal) row[1])
                        .transactionCount((Long) row[2])
                        .build())
                .toList();
    }

    @Override
    public List<TransactionDTO> getRecentTransactions() {
        return transactionMapper.toDTOList(
                transactionRepository.findRecentTransactions(getScopeUserId()));
    }

    @Override
    public List<TrendDTO> getMonthlyTrends() {
        List<Object[]> results = transactionRepository.getMonthlyTrends(getScopeUserId());

        // Group by period: each row is [period, type, sum]
        Map<String, TrendDTO> trendMap = new LinkedHashMap<>();

        for (Object[] row : results) {
            String period = (String) row[0];
            TransactionType type = (TransactionType) row[1];
            BigDecimal amount = (BigDecimal) row[2];

            TrendDTO trend = trendMap.computeIfAbsent(period, p ->
                    TrendDTO.builder()
                            .period(p)
                            .totalIncome(BigDecimal.ZERO)
                            .totalExpenses(BigDecimal.ZERO)
                            .netBalance(BigDecimal.ZERO)
                            .build());

            if (type == TransactionType.INCOME) {
                trend.setTotalIncome(amount);
            } else {
                trend.setTotalExpenses(amount);
            }
            trend.setNetBalance(trend.getTotalIncome().subtract(trend.getTotalExpenses()));
        }

        return new ArrayList<>(trendMap.values());
    }
}
