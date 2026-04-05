package com.financedashboard.mapper;

import com.financedashboard.dto.UserCreateDTO;
import com.financedashboard.dto.UserDTO;
import com.financedashboard.model.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "active", constant = "true")
    @Mapping(target = "deleted", constant = "false")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    User toEntity(UserCreateDTO dto);

    UserDTO toDTO(User user);

    List<UserDTO> toDTOList(List<User> users);
}
