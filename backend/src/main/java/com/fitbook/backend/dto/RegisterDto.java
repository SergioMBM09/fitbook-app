package com.fitbook.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Locale;

public class RegisterDto {
    @NotBlank @Size(max = 100)
    private String name;
    @NotBlank @Email @Size(max = 180)
    private String email;
    @NotBlank @Size(min = 8, max = 100)
    private String password;

    public RegisterDto() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) {
        this.email = email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}