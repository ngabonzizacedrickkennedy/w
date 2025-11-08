package com.sheshape.controller;

import com.sheshape.dto.UserDto;
import com.sheshape.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/permissions")
@PreAuthorize("hasRole('ADMIN')")
public class PermissionController {

    private final UserService userService;

    public PermissionController(UserService userService) {
        this.userService = userService;
    }

    @PutMapping("/user/{userId}/role")
    public ResponseEntity<UserDto> updateUserRole(
            @PathVariable Long userId, 
            @RequestBody Map<String, String> roleUpdate) {
        
        String newRole = roleUpdate.get("role");
        if (newRole == null || newRole.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        
        UserDto updatedUser = userService.updateUserRole(userId, newRole);
        return ResponseEntity.ok(updatedUser);
    }

    @PutMapping("/user/{userId}/activate")
    public ResponseEntity<UserDto> activateUser(@PathVariable Long userId) {
        UserDto updatedUser = userService.toggleUserStatus(userId, true);
        return ResponseEntity.ok(updatedUser);
    }

    @PutMapping("/user/{userId}/deactivate")
    public ResponseEntity<UserDto> deactivateUser(@PathVariable Long userId) {
        UserDto updatedUser = userService.toggleUserStatus(userId, false);
        return ResponseEntity.ok(updatedUser);
    }
}