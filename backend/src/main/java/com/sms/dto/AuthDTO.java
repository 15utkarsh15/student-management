package com.sms.dto;

import com.sms.entity.UserRole;

public class AuthDTO {
    
    public static class LoginRequest {
        private String username;
        private String password;
        
        public LoginRequest() {}
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
    
    public static class RegisterRequest {
        private String username;
        private String password;
        private String email;
        private String fullName;
        private UserRole role;
        
        public RegisterRequest() {}
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public UserRole getRole() { return role; }
        public void setRole(UserRole role) { this.role = role; }
    }
    
    public static class AuthResponse {
        private String token;
        private String username;
        private String email;
        private String fullName;
        private UserRole role;
        private String message;
        
        public AuthResponse() {}
        public AuthResponse(String token, String username, String email, String fullName, UserRole role, String message) {
            this.token = token;
            this.username = username;
            this.email = email;
            this.fullName = fullName;
            this.role = role;
            this.message = message;
        }
        
        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public UserRole getRole() { return role; }
        public void setRole(UserRole role) { this.role = role; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }
}
