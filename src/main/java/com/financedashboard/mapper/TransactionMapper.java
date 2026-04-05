package com.financedashboard.mapper;

import com.financedashboard.dto.TransactionCreateDTO;
import com.financedashboard.dto.TransactionDTO;
import com.financedashboard.model.Transaction;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
@org.springframework.stereotype.Component
public interface TransactionMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "deleted", constant = "false")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "user", ignore = true)
    Transaction toEntity(TransactionCreateDTO dto);

    @Mapping(source = "user.username", target = "username")
    TransactionDTO toDTO(Transaction transaction);

    List<TransactionDTO> toDTOList(List<Transaction> transactions);
}
