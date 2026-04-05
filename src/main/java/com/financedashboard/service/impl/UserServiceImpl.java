package com.financedashboard.service.impl;

import com.financedashboard.dto.UserCreateDTO;
import com.financedashboard.dto.UserDTO;
import com.financedashboard.dto.UserUpdateDTO;
import com.financedashboard.exception.DuplicateResourceException;
import com.financedashboard.exception.ResourceNotFoundException;
import com.financedashboard.mapper.UserMapper;
import com.financedashboard.model.Role;
import com.financedashboard.model.User;
import com.financedashboard.repository.UserRepository;
import com.financedashboard.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    public UserDTO createUser(UserCreateDTO dto, boolean encodePassword) {
        log.info("Starting user registration for username: {} with email: {}", dto.getUsername(), dto.getEmail());
        
        if (userRepository.existsByUsernameAndIsDeletedFalse(dto.getUsername())) {
            log.info("Registration failed: Username '{}' already exists", dto.getUsername());
            throw new DuplicateResourceException("Username '" + dto.getUsername() + "' already exists");
        }
        if (userRepository.existsByEmailAndIsDeletedFalse(dto.getEmail())) {
            log.info("Registration failed: Email '{}' already exists", dto.getEmail());
            throw new DuplicateResourceException("Email '" + dto.getEmail() + "' already exists");
        }

        User user = userMapper.toEntity(dto);
        user.setPassword(encodePassword ? passwordEncoder.encode(dto.getPassword()) : dto.getPassword());

        // Robustly set role from DTO, defaulting to USER
        user.setRole(dto.getRole() != null ? dto.getRole() : Role.USER);
        
        // Fallback for full name if not provided
        if (user.getFullName() == null || user.getFullName().isBlank()) {
            user.setFullName(user.getUsername());
        }

        log.info("Saving new user: {} with role: {}", user.getUsername(), user.getRole());
        try {
            User savedUser = userRepository.save(user);
            return userMapper.toDTO(savedUser);
        } catch (Exception e) {
            log.error("CRITICAL: Database save failed for user {} - Error: {}", user.getUsername(), e.getMessage());
            throw e;
        }
    }

    @Override
    @Transactional(readOnly = true)
    public UserDTO getUserById(Long id) {
        User user = findActiveUserById(id);
        return userMapper.toDTO(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserDTO> getAllUsers() {
        List<User> users = userRepository.findAllByIsDeletedFalse();
        return userMapper.toDTOList(users);
    }

    @Override
    public UserDTO updateUser(Long id, UserUpdateDTO dto) {
        User user = findActiveUserById(id);

        if (dto.getFullName() != null) {
            user.setFullName(dto.getFullName());
        }
        if (dto.getEmail() != null) {
            if (!dto.getEmail().equals(user.getEmail())
                    && userRepository.existsByEmailAndIsDeletedFalse(dto.getEmail())) {
                throw new DuplicateResourceException("Email '" + dto.getEmail() + "' already exists");
            }
            user.setEmail(dto.getEmail());
        }
        if (dto.getRole() != null) {
            user.setRole(dto.getRole());
        }
        if (dto.getActive() != null) {
            user.setActive(dto.getActive());
        }
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        User updatedUser = userRepository.save(user);
        return userMapper.toDTO(updatedUser);
    }

    @Override
    public void deleteUser(Long id) {
        User user = findActiveUserById(id);
        user.setDeleted(true);
        user.setActive(false);
        userRepository.save(user);
    }

    @Override
    public UserDTO updateUserRole(Long id, Role role) {
        User user = findActiveUserById(id);
        user.setRole(role);
        User updatedUser = userRepository.save(user);
        return userMapper.toDTO(updatedUser);
    }

    @Override
    public UserDTO updateUserStatus(Long id, boolean active) {
        User user = findActiveUserById(id);
        user.setActive(active);
        User updatedUser = userRepository.save(user);
        return userMapper.toDTO(updatedUser);
    }

    private User findActiveUserById(Long id) {
        return userRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
    }
}
