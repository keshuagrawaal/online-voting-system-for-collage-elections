package com.college.voting.service;

import com.college.voting.dto.AuthResponse;
import com.college.voting.dto.LoginRequest;
import com.college.voting.dto.RegisterRequest;
import com.college.voting.model.Role;
import com.college.voting.model.Status;
import com.college.voting.model.User;
import com.college.voting.repository.UserRepository;
import com.college.voting.security.JwtTokenProvider;
import com.college.voting.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
    }

    /**
     * Registers a new Student or Administrator.
     */
    @Transactional
    public User registerUser(RegisterRequest request) {
        // 1. Email check
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email address is already in use.");
        }

        // 2. Role extraction and validations
        Role role = Role.STUDENT;
        if (request.getRole() != null && request.getRole().equalsIgnoreCase("ADMIN")) {
            role = Role.ADMIN;
        }

        String studentId = null;
        Status status = Status.PENDING;

        if (role == Role.STUDENT) {
            if (request.getStudentId() == null || request.getStudentId().trim().isEmpty()) {
                throw new IllegalArgumentException("Student ID is required for voter registration.");
            }
            if (userRepository.existsByStudentId(request.getStudentId())) {
                throw new IllegalArgumentException("Student ID is already registered.");
            }
            studentId = request.getStudentId().trim();
        } else {
            // Admins are auto-approved
            status = Status.APPROVED;
        }

        // 3. Password hashing
        String encodedPassword = passwordEncoder.encode(request.getPassword());

        // 4. Save User
        User user = new User(studentId, request.getFullName().trim(), request.getEmail().trim(), encodedPassword, role, status);
        return userRepository.save(user);
    }

    /**
     * Authenticates credentials and returns a JWT along with user details.
     */
    public AuthResponse authenticateUser(LoginRequest request) {
        // 1. Authenticate credentials via CustomUserDetailsService
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().trim(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        // 2. Generate token
        String jwt = tokenProvider.generateToken(authentication);

        // 3. Extract metadata
        UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
        User user = userPrincipal.getUser();

        return new AuthResponse(
                jwt,
                user.getId(),
                user.getStudentId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.getStatus().name()
        );
    }

    /**
     * Retrieves all student users by their approval status. (Admin operation)
     */
    @Transactional(readOnly = true)
    public List<User> getStudentsByStatus(Status status) {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.STUDENT && u.getStatus() == status)
                .toList();
    }

    /**
     * Updates student voter approval status. (Admin operation)
     */
    @Transactional
    public User updateStudentStatus(Long studentUserId, Status newStatus) {
        User student = userRepository.findById(studentUserId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id: " + studentUserId));

        if (student.getRole() != Role.STUDENT) {
            throw new IllegalArgumentException("Only student registration accounts can be approved or rejected.");
        }

        student.setStatus(newStatus);
        return userRepository.save(student);
    }
}
