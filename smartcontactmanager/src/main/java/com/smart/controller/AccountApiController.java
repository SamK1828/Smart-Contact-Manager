package com.smart.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.smart.dao.UserRepository;
import com.smart.models.ApiUserResponse;
import com.smart.models.PasswordChangeForm;
import com.smart.models.ProfileForm;
import com.smart.models.User;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/user")
public class AccountApiController {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AccountApiController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/profile")
    ApiUserResponse profile(@AuthenticationPrincipal UserDetails principal) {
        return ApiUserResponse.from(currentUser(principal));
    }

    @PutMapping("/profile")
    ApiUserResponse updateProfile(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody ProfileForm form) {
        User user = currentUser(principal);
        user.setName(form.getName().trim());
        user.setAbout(form.getAbout().trim());
        return ApiUserResponse.from(userRepository.save(user));
    }

    @PostMapping("/password")
    void changePassword(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody PasswordChangeForm form) {
        User user = currentUser(principal);
        if (!passwordEncoder.matches(form.getCurrentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }
        if (!form.getNewPassword().equals(form.getConfirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The new passwords do not match.");
        }
        user.setPassword(passwordEncoder.encode(form.getNewPassword()));
        userRepository.save(user);
    }

    private User currentUser(UserDetails principal) {
        return userRepository.findByEmailIgnoreCase(principal.getUsername())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }
}
