package com.smart.models;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegistrationRequest(
        @NotBlank(message = "Please enter your name.")
        @Size(min = 2, max = 60, message = "Name must be between 2 and 60 characters.")
        String name,
        @NotBlank(message = "Please enter your email.")
        @Email(message = "Enter a valid email address.")
        @Size(max = 254, message = "Email must be at most 254 characters.")
        String email,
        @NotBlank(message = "Please enter a password.")
        @Size(min = 10, max = 72, message = "Password must be between 10 and 72 characters.")
        String password,
        @Size(max = 500, message = "About must be at most 500 characters.")
        String about,
        @AssertTrue(message = "Accept the terms to create an account.")
        boolean agreement) {
}
