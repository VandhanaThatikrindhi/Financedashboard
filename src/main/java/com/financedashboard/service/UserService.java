package com.financedashboard.service;

import com.financedashboard.dto.UserCreateDTO;
import com.financedashboard.dto.UserDTO;
import com.financedashboard.dto.UserUpdateDTO;
import com.financedashboard.model.Role;

import java.util.List;

public interface UserService {

    UserDTO createUser(UserCreateDTO dto, boolean encodePassword);

    UserDTO getUserById(Long id);

    List<UserDTO> getAllUsers();

    UserDTO updateUser(Long id, UserUpdateDTO dto);

    void deleteUser(Long id);

    UserDTO updateUserRole(Long id, Role role);

    UserDTO updateUserStatus(Long id, boolean active);
}
