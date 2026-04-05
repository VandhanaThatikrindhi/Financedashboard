package com.financedashboard.service;

import com.financedashboard.dto.CategoryTotalDTO;
import com.financedashboard.dto.DashboardSummaryDTO;
import com.financedashboard.dto.TransactionDTO;
import com.financedashboard.dto.TrendDTO;

import java.util.List;

public interface DashboardService {

    DashboardSummaryDTO getSummary();

    List<CategoryTotalDTO> getCategoryTotals();

    List<TransactionDTO> getRecentTransactions();

    List<TrendDTO> getMonthlyTrends();
}
