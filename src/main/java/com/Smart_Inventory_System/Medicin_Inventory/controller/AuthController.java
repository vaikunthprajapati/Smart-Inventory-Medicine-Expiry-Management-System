package com.Smart_Inventory_System.Medicin_Inventory.controller;

import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @GetMapping("/check")
    public Map<String, String> checkLogin(Authentication authentication) {
        return Map.of("username", authentication.getName());
    }
}
