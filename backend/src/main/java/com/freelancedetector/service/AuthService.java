package com.freelancedetector.service;

import com.freelancedetector.dto.AuthResponse;
import com.freelancedetector.dto.LoginRequest;
import com.freelancedetector.dto.RegisterRequest;
import com.freelancedetector.model.User;
import com.freelancedetector.repository.UserRepository;
import com.freelancedetector.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(AuthenticationManager authenticationManager, UserRepository userRepository,
                       PasswordEncoder passwordEncoder, JwtTokenProvider tokenProvider) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email is already taken!");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        
        if (request.getGender() != null) user.setGender(request.getGender());
        user.setSpecialization(request.getSpecialization());
        if (request.getExperienceLevel() != null) user.setExperienceLevel(request.getExperienceLevel());
        if (request.getExpectedHourlyRate() != null) user.setExpectedHourlyRate(request.getExpectedHourlyRate());
        if (request.getCountry() != null) user.setCountry(request.getCountry());

        User savedUser = userRepository.save(user);

        String token = tokenProvider.generateToken(savedUser.getUserId());
        return new AuthResponse(token, savedUser.getUserId(), savedUser.getName(), savedUser.getEmail());
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = tokenProvider.generateToken(user.getUserId());
        return new AuthResponse(token, user.getUserId(), user.getName(), user.getEmail());
    }
}
