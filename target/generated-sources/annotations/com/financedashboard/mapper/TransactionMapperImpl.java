package com.financedashboard.mapper;

import com.financedashboard.dto.TransactionCreateDTO;
import com.financedashboard.dto.TransactionDTO;
import com.financedashboard.model.Transaction;
import com.financedashboard.model.User;
import java.util.ArrayList;
import java.util.List;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-04-05T22:13:55+0530",
    comments = "version: 1.5.5.Final, compiler: Eclipse JDT (IDE) 3.41.0.v20250213-1140, environment: Java 21.0.6 (Eclipse Adoptium)"
)
@Component
public class TransactionMapperImpl implements TransactionMapper {

    @Override
    public Transaction toEntity(TransactionCreateDTO dto) {
        if ( dto == null ) {
            return null;
        }

        Transaction transaction = new Transaction();

        transaction.setAmount( dto.getAmount() );
        transaction.setCategory( dto.getCategory() );
        transaction.setDate( dto.getDate() );
        transaction.setNotes( dto.getNotes() );
        transaction.setType( dto.getType() );

        transaction.setDeleted( false );

        return transaction;
    }

    @Override
    public TransactionDTO toDTO(Transaction transaction) {
        if ( transaction == null ) {
            return null;
        }

        TransactionDTO transactionDTO = new TransactionDTO();

        transactionDTO.setUsername( transactionUserUsername( transaction ) );
        transactionDTO.setAmount( transaction.getAmount() );
        transactionDTO.setCategory( transaction.getCategory() );
        transactionDTO.setCreatedAt( transaction.getCreatedAt() );
        transactionDTO.setDate( transaction.getDate() );
        transactionDTO.setId( transaction.getId() );
        transactionDTO.setNotes( transaction.getNotes() );
        transactionDTO.setType( transaction.getType() );
        transactionDTO.setUpdatedAt( transaction.getUpdatedAt() );

        return transactionDTO;
    }

    @Override
    public List<TransactionDTO> toDTOList(List<Transaction> transactions) {
        if ( transactions == null ) {
            return null;
        }

        List<TransactionDTO> list = new ArrayList<TransactionDTO>( transactions.size() );
        for ( Transaction transaction : transactions ) {
            list.add( toDTO( transaction ) );
        }

        return list;
    }

    private String transactionUserUsername(Transaction transaction) {
        if ( transaction == null ) {
            return null;
        }
        User user = transaction.getUser();
        if ( user == null ) {
            return null;
        }
        String username = user.getUsername();
        if ( username == null ) {
            return null;
        }
        return username;
    }
}
