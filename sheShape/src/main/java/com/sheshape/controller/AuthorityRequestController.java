package com.sheshape.controller;

import com.sheshape.dto.AuthorityRequestDTO;
import com.sheshape.dto.CreateAuthorityRequestDTO;
import com.sheshape.dto.response.ApiResponse;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.User;
import com.sheshape.repository.UserRepository;
import com.sheshape.security.JwtUtil;
import com.sheshape.service.AuthorityRequestService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/authority-requests")
@RequiredArgsConstructor
@Slf4j
public class AuthorityRequestController {

    private final AuthorityRequestService authorityRequestService;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    
    @PostMapping
    @Operation(summary = "Submit authority request")
    public ResponseEntity<ApiResponse<AuthorityRequestDTO>> createRequest(
            @RequestHeader("Authorization") String token,
            @Valid @RequestBody CreateAuthorityRequestDTO request) {
        try {
            Long userId = extractUserIdFromToken(token);
            AuthorityRequestDTO result = authorityRequestService.createRequest(userId, request);
            
            return ResponseEntity.ok(ApiResponse.<AuthorityRequestDTO>builder()
                .success(true)
                .message("Authority request submitted successfully")
                .data(result)
                .build());
        } catch (Exception e) {
            log.error("Failed to create authority request", e);
            return ResponseEntity.badRequest().body(ApiResponse.<AuthorityRequestDTO>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build());
        }
    }
    
    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all pending authority requests (Admin only)")
    public ResponseEntity<ApiResponse<List<AuthorityRequestDTO>>> getPendingRequests() {
        List<AuthorityRequestDTO> requests = authorityRequestService.getAllPendingRequests();
        return ResponseEntity.ok(ApiResponse.<List<AuthorityRequestDTO>>builder()
            .success(true)
            .message("Pending requests retrieved")
            .data(requests)
            .build());
    }
    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all authority requests (Admin only)")
    public ResponseEntity<ApiResponse<List<AuthorityRequestDTO>>> getAllRequests() {
        List<AuthorityRequestDTO> requests = authorityRequestService.getAllRequests();
        return ResponseEntity.ok(ApiResponse.<List<AuthorityRequestDTO>>builder()
            .success(true)
            .message("All requests retrieved")
            .data(requests)
            .build());
    }
    
    @GetMapping("/my-request")
    @Operation(summary = "Get user's pending request")
    public ResponseEntity<ApiResponse<AuthorityRequestDTO>> getMyRequest(
            @RequestHeader("Authorization") String token) {
        try {
            Long userId = extractUserIdFromToken(token);
            AuthorityRequestDTO request = authorityRequestService.getUserPendingRequest(userId);
            
            return ResponseEntity.ok(ApiResponse.<AuthorityRequestDTO>builder()
                .success(true)
                .message(request != null ? "Request found" : "No pending request")
                .data(request)
                .build());
        } catch (Exception e) {
            log.error("Failed to get user request", e);
            return ResponseEntity.badRequest().body(ApiResponse.<AuthorityRequestDTO>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build());
        }
    }
    
    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Approve authority request (Admin only)")
    public ResponseEntity<ApiResponse<AuthorityRequestDTO>> approveRequest(
            @PathVariable Long id,
            @RequestHeader("Authorization") String token) {
        try {
            Long adminId = extractUserIdFromToken(token);
            AuthorityRequestDTO result = authorityRequestService.approveRequest(id, adminId);
            
            return ResponseEntity.ok(ApiResponse.<AuthorityRequestDTO>builder()
                .success(true)
                .message("Request approved successfully")
                .data(result)
                .build());
        } catch (Exception e) {
            log.error("Failed to approve request", e);
            return ResponseEntity.badRequest().body(ApiResponse.<AuthorityRequestDTO>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build());
        }
    }
    
    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Reject authority request (Admin only)")
    public ResponseEntity<ApiResponse<AuthorityRequestDTO>> rejectRequest(
            @PathVariable Long id,
            @RequestHeader("Authorization") String token,
            @RequestBody Map<String, String> body) {
        try {
            Long adminId = extractUserIdFromToken(token);
            String comment = body.getOrDefault("comment", "Request rejected");
            
            AuthorityRequestDTO result = authorityRequestService.rejectRequest(id, adminId, comment);
            
            return ResponseEntity.ok(ApiResponse.<AuthorityRequestDTO>builder()
                .success(true)
                .message("Request rejected")
                .data(result)
                .build());
        } catch (Exception e) {
            log.error("Failed to reject request", e);
            return ResponseEntity.badRequest().body(ApiResponse.<AuthorityRequestDTO>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build());
        }
    }
    
    private Long extractUserIdFromToken(String token) {
        String jwt = token.replace("Bearer ", "");
        String email = jwtUtil.extractUsername(jwt);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return user.getId();
    }
}