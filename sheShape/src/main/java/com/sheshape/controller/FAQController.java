package com.sheshape.controller;

import com.sheshape.dto.FAQDto;
import com.sheshape.service.ContactService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/faqs")
@RequiredArgsConstructor
public class FAQController {

    private final ContactService contactService;

    @GetMapping
    public ResponseEntity<List<FAQDto>> getAllFAQs() {
        return ResponseEntity.ok(contactService.getAllFAQs());
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<FAQDto>> getFAQsByCategory(@PathVariable String category) {
        return ResponseEntity.ok(contactService.getFAQsByCategory(category));
    }
}