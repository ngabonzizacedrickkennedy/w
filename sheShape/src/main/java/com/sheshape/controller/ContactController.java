package com.sheshape.controller;

import com.sheshape.dto.ContactFormDto;
import com.sheshape.dto.ContactMessageDto;
import com.sheshape.service.ContactService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contact")
@RequiredArgsConstructor
public class ContactController {

    private final ContactService contactService;

    // PUBLIC endpoint - submit contact form
    @PostMapping
    public ResponseEntity<Map<String, String>> submitContactForm(
            @Valid @RequestBody ContactFormDto contactForm) {
        contactService.processContactForm(contactForm);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Message sent successfully");
        return ResponseEntity.ok(response);
    }

    // ADMIN endpoints
    @GetMapping("/messages")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ContactMessageDto>> getAllMessages() {
        return ResponseEntity.ok(contactService.getAllMessages());
    }

    @GetMapping("/messages/unread")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ContactMessageDto>> getUnreadMessages() {
        return ResponseEntity.ok(contactService.getUnreadMessages());
    }

    @GetMapping("/messages/unread-count")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Long>> getUnreadCount() {
        Map<String, Long> response = new HashMap<>();
        response.put("count", contactService.getUnreadCount());
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/messages/{id}/read")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ContactMessageDto> markAsRead(@PathVariable Long id) {
        return ResponseEntity.ok(contactService.markMessageAsRead(id));
    }
}