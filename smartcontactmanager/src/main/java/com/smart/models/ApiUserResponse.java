package com.smart.models;

public record ApiUserResponse(int id, String name, String email, String about) {
    public static ApiUserResponse from(User user) {
        return new ApiUserResponse(user.getId(), user.getName(), user.getEmail(), user.getAbout());
    }
}
