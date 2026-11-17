package com.smart.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BackendInfoController {
    @GetMapping("/")
    Map<String, String> backendInfo() {
        return Map.of(
                "service", "Smart Contact Manager API",
                "status", "UP",
                "frontend", "http://localhost:5173");
    }
}
