package com.sms.controller;

import com.sms.dto.AuthDTO;
import com.sms.entity.User;
import com.sms.entity.UserRole;
import com.sms.exception.DuplicateResourceException;
import com.sms.repository.UserRepository;
import com.sms.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired private AuthenticationManager authenticationManager;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtTokenProvider tokenProvider;
    
    @PostMapping("/login")
    public ResponseEntity<AuthDTO.AuthResponse> login(@RequestBody AuthDTO.LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));
        String token = tokenProvider.generateToken(authentication);
        User user = userRepository.findByUsername(loginRequest.getUsername()).orElseThrow();
        return ResponseEntity.ok(new AuthDTO.AuthResponse(token, user.getUsername(), user.getEmail(), user.getFullName(), user.getRole(), "Login successful"));
    }
    
    @PostMapping("/register")
    public ResponseEntity<AuthDTO.AuthResponse> register(@RequestBody AuthDTO.RegisterRequest registerRequest) {
        if (userRepository.existsByUsername(registerRequest.getUsername())) {
            throw new DuplicateResourceException("User", "username", registerRequest.getUsername());
        }
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new DuplicateResourceException("User", "email", registerRequest.getEmail());
        }
        
        User user = new User(registerRequest.getUsername(), passwordEncoder.encode(registerRequest.getPassword()), registerRequest.getEmail(), registerRequest.getFullName(), registerRequest.getRole() != null ? registerRequest.getRole() : UserRole.STUDENT);
        userRepository.save(user);
        String token = tokenProvider.generateTokenFromUsername(user.getUsername());
        return ResponseEntity.ok(new AuthDTO.AuthResponse(token, user.getUsername(), user.getEmail(), user.getFullName(), user.getRole(), "Registration successful"));
    }
}
