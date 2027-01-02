package com.university.ticketbooking.service;

import com.university.ticketbooking.exception.BusinessException;
import com.university.ticketbooking.exception.ResourceNotFoundException;
import com.university.ticketbooking.model.User;
import com.university.ticketbooking.model.UserRole;
import com.university.ticketbooking.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional
    public User createUser(String name, String email, UserRole role) {
        if (userRepository.existsByEmail(email)) {
            throw new BusinessException("Email deja utilise : " + email);
        }
        return userRepository.save(new User(name, email, role == null ? UserRole.USER : role));
    }

    @Transactional
    public User updateProfile(Long id, String name, String city) {
        User user = getById(id);
        user.updateProfile(name, city);
        return user;
    }

    @Transactional(readOnly = true)
    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable : " + id));
    }

    @Transactional(readOnly = true)
    public User getByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable : " + email));
    }

    @Transactional(readOnly = true)
    public List<User> getAll() {
        return userRepository.findAll();
    }
}
