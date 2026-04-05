package com.financedashboard.dto;

import com.financedashboard.model.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransactionUpdateDTO {

    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    private BigDecimal amount;

    private TransactionType type;

    @Size(max = 50, message = "Category must not exceed 50 characters")
    private String category;

    private LocalDate date;

    @Size(max = 255, message = "Notes must not exceed 255 characters")
    private String notes;
}
