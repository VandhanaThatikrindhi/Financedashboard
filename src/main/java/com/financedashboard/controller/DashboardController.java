package com.financedashboard.controller;

import com.financedashboard.dto.CategoryTotalDTO;
import com.financedashboard.dto.DashboardSummaryDTO;
import com.financedashboard.dto.TransactionDTO;
import com.financedashboard.dto.TrendDTO;
import com.financedashboard.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Dashboard", description = "Dashboard analytics and aggregation endpoints")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    @Operation(summary = "Get dashboard summary (total income, expenses, net balance)")
    public ResponseEntity<DashboardSummaryDTO> getSummary() {
        return ResponseEntity.ok(dashboardService.getSummary());
    }

    @GetMapping("/category-totals")
    @Operation(summary = "Get category-wise transaction totals")
    public ResponseEntity<List<CategoryTotalDTO>> getCategoryTotals() {
        return ResponseEntity.ok(dashboardService.getCategoryTotals());
    }

    @GetMapping("/recent")
    @Operation(summary = "Get 10 most recent transactions")
    public ResponseEntity<List<TransactionDTO>> getRecentTransactions() {
        return ResponseEntity.ok(dashboardService.getRecentTransactions());
    }

    @GetMapping("/trends")
    @Operation(summary = "Get monthly income/expense trends")
    public ResponseEntity<List<TrendDTO>> getMonthlyTrends() {
        return ResponseEntity.ok(dashboardService.getMonthlyTrends());
    }
}
