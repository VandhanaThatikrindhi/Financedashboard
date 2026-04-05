package com.financedashboard.service;

import com.financedashboard.dto.TransactionCreateDTO;
import com.financedashboard.dto.TransactionDTO;
import com.financedashboard.dto.TransactionUpdateDTO;
import com.financedashboard.model.TransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;

public interface TransactionService {

    TransactionDTO createTransaction(TransactionCreateDTO dto);

    TransactionDTO getTransactionById(Long id);

    Page<TransactionDTO> getAllTransactions(Pageable pageable);

    Page<TransactionDTO> getFilteredTransactions(
            TransactionType type,
            String category,
            LocalDate startDate,
            LocalDate endDate,
            String search,
            Pageable pageable);

    TransactionDTO updateTransaction(Long id, TransactionUpdateDTO dto);

    void deleteTransaction(Long id);
}
