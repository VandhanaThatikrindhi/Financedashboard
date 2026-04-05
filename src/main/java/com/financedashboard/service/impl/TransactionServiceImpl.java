package com.financedashboard.service.impl;

import com.financedashboard.dto.TransactionCreateDTO;
import com.financedashboard.dto.TransactionDTO;
import com.financedashboard.dto.TransactionUpdateDTO;
import com.financedashboard.exception.ResourceNotFoundException;
import com.financedashboard.mapper.TransactionMapper;
import com.financedashboard.model.Transaction;
import com.financedashboard.model.TransactionType;
import com.financedashboard.model.User;
import com.financedashboard.repository.TransactionRepository;
import com.financedashboard.repository.UserRepository;
import com.financedashboard.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Transactional
public class TransactionServiceImpl implements TransactionService {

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
        return null; // Analyst or Admin
    }

    private User getCurrentUserEntity() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return userRepository.findByUsernameAndIsDeletedFalse(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User", 0L));
    }

    @Override
    public TransactionDTO createTransaction(TransactionCreateDTO dto) {
        Transaction transaction = transactionMapper.toEntity(dto);
        transaction.setUser(getCurrentUserEntity());
        Transaction saved = transactionRepository.save(transaction);
        return transactionMapper.toDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionDTO getTransactionById(Long id) {
        Transaction transaction = findActiveByIdAndScope(id);
        return transactionMapper.toDTO(transaction);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TransactionDTO> getAllTransactions(Pageable pageable) {
        return transactionRepository.findAllWithFilters(getScopeUserId(), null, null, null, null, null, pageable)
                .map(transactionMapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TransactionDTO> getFilteredTransactions(
            TransactionType type,
            String category,
            LocalDate startDate,
            LocalDate endDate,
            String search,
            Pageable pageable) {
        return transactionRepository.findAllWithFilters(getScopeUserId(), type, category, startDate, endDate, search, pageable)
                .map(transactionMapper::toDTO);
    }

    @Override
    public TransactionDTO updateTransaction(Long id, TransactionUpdateDTO dto) {
        throw new UnsupportedOperationException("Transactions are immutable and cannot be edited once created.");
    }

    @Override
    public void deleteTransaction(Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        
        if (!isAdmin) {
            throw new UnsupportedOperationException("Only administrators can delete transactions.");
        }

        Transaction transaction = transactionRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", id));
                
        transaction.setDeleted(true);
        transactionRepository.save(transaction);
    }

    private Transaction findActiveByIdAndScope(Long id) {
        Transaction tx = transactionRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", id));
        Long scopeId = getScopeUserId();
        if (scopeId != null && !tx.getUser().getId().equals(scopeId)) {
            throw new ResourceNotFoundException("Transaction", id);
        }
        return tx;
    }
}
