// com.sheshape.controller.FileUploadController.java
package com.sheshape.controller;

import com.sheshape.exception.BadRequestException;
import com.sheshape.service.FileStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/uploads")
public class FileUploadController {

    private final FileStorageService fileStorageService;

    private static final String BLOG_IMAGES_DIRECTORY = "blog-images/";
    private static final String PRODUCT_IMAGES_DIRECTORY = "product-images/";
    private static final String PROGRAM_IMAGES_DIRECTORY = "program-images/";

    public FileUploadController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/blog-image")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER', 'NUTRITIONIST')")
    public ResponseEntity<Map<String, String>> uploadBlogImage(@RequestParam("image") MultipartFile file) {
        // Validate file
        if (file.isEmpty()) {
            throw new BadRequestException("File cannot be empty");
        }

        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Only image files are allowed");
        }

        // Upload file to S3
        String fileKey = fileStorageService.uploadFile(file, BLOG_IMAGES_DIRECTORY);

        // Get the file URL
        String imageUrl = fileStorageService.getFileUrl(fileKey);

        // Return response
        Map<String, String> response = new HashMap<>();
        response.put("imageUrl", imageUrl);
        response.put("fileKey", fileKey);
        response.put("message", "Image uploaded successfully");

        return ResponseEntity.ok(response);
    }

    @PostMapping("/product-image")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> uploadProductImage(@RequestParam("image") MultipartFile file) {
        // Validate file
        if (file.isEmpty()) {
            throw new BadRequestException("File cannot be empty");
        }

        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Only image files are allowed");
        }

        // Upload file to S3
        String fileKey = fileStorageService.uploadFile(file, PRODUCT_IMAGES_DIRECTORY);

        // Get the file URL
        String imageUrl = fileStorageService.getFileUrl(fileKey);

        // Return response
        Map<String, String> response = new HashMap<>();
        response.put("imageUrl", imageUrl);
        response.put("fileKey", fileKey);
        response.put("message", "Product image uploaded successfully");

        return ResponseEntity.ok(response);
    }
    @PostMapping("/session-video")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER')")
    public ResponseEntity<Map<String, String>> uploadSessionVideo(@RequestParam("video") MultipartFile file) {
        // Validate file
        if (file.isEmpty()) {
            throw new BadRequestException("Video file cannot be empty");
        }

        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("video/")) {
            throw new BadRequestException("Only video files are allowed");
        }

        // Validate file size (100MB max)
        if (file.getSize() > 100 * 1024 * 1024) {
            throw new BadRequestException("Video file size must not exceed 100MB");
        }

        // Upload file to S3
        String fileKey = fileStorageService.uploadFile(file, "session-videos/");

        // Get the file URL
        String videoUrl = fileStorageService.getFileUrl(fileKey);

        // Return response
        Map<String, String> response = new HashMap<>();
        response.put("videoUrl", videoUrl);
        response.put("fileKey", fileKey);
        response.put("message", "Video uploaded successfully");

        return ResponseEntity.ok(response);
    }
    @PostMapping("/program-image")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRAINER')")
    public ResponseEntity<Map<String, String>> uploadProgramImage(@RequestParam("image") MultipartFile file) {
        // Validate file
        if (file.isEmpty()) {
            throw new BadRequestException("File cannot be empty");
        }

        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Only image files are allowed");
        }

        // Validate file size (5MB max)
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new BadRequestException("File size should not exceed 5MB");
        }

        // Upload file to S3
        String fileKey = fileStorageService.uploadFile(file, PROGRAM_IMAGES_DIRECTORY);

        // Get the file URL
        String imageUrl = fileStorageService.getFileUrl(fileKey);

        // Return response
        Map<String, String> response = new HashMap<>();
        response.put("imageUrl", imageUrl);
        response.put("fileKey", fileKey);
        response.put("message", "Program image uploaded successfully");

        return ResponseEntity.ok(response);
    }
    @PostMapping("/meal-image")
    @PreAuthorize("hasAnyRole('ADMIN', 'NUTRITIONIST')")
    public ResponseEntity<Map<String, String>> uploadMealImage(@RequestParam("image") MultipartFile file) {
        // Validate file
        if (file.isEmpty()) {
            throw new BadRequestException("File cannot be empty");
        }

        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BadRequestException("Only image files are allowed");
        }

        // Validate file size (5MB max)
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new BadRequestException("File size should not exceed 5MB");
        }

        // Upload file to S3
        String fileKey = fileStorageService.uploadFile(file, "meal-images/");

        // Get the file URL
        String imageUrl = fileStorageService.getFileUrl(fileKey);

        // Return response
        Map<String, String> response = new HashMap<>();
        response.put("imageUrl", imageUrl);
        response.put("fileKey", fileKey);
        response.put("message", "Meal image uploaded successfully");

        return ResponseEntity.ok(response);
    }
    @PostMapping("/authority-request-file")

public ResponseEntity<Map<String, String>> uploadAuthorityRequestFile(@RequestParam("file") MultipartFile file) {
    // Validate file
    if (file.isEmpty()) {
        throw new BadRequestException("File cannot be empty");
    }

    // Validate file type (images, videos, PDFs)
    String contentType = file.getContentType();
    if (contentType == null || 
        !(contentType.startsWith("image/") || 
          contentType.startsWith("video/") || 
          contentType.equals("application/pdf"))) {
        throw new BadRequestException("Only image, video, and PDF files are allowed");
    }

    // Validate file size (100MB max for videos, 10MB for images/PDFs)
    long maxSize = contentType.startsWith("video/") ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.getSize() > maxSize) {
        throw new BadRequestException("File size exceeds maximum allowed size");
    }

    // Upload file to S3
    String fileKey = fileStorageService.uploadFile(file, "authority-requests/");

    // Get the file URL
    String fileUrl = fileStorageService.getFileUrl(fileKey);

    // Return response
    Map<String, String> response = new HashMap<>();
    response.put("fileUrl", fileUrl);
    response.put("fileKey", fileKey);
    response.put("message", "File uploaded successfully");

    return ResponseEntity.ok(response);
}
@PostMapping("/about-story-image")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<Map<String, String>> uploadAboutStoryImage(@RequestParam("image") MultipartFile file) {
    // Validate file
    if (file.isEmpty()) {
        throw new BadRequestException("File cannot be empty");
    }

    // Validate file type
    String contentType = file.getContentType();
    if (contentType == null || !contentType.startsWith("image/")) {
        throw new BadRequestException("Only image files are allowed");
    }

    // Validate file size (5MB max)
    if (file.getSize() > 5 * 1024 * 1024) {
        throw new BadRequestException("File size should not exceed 5MB");
    }

    // Upload file to S3
    String fileKey = fileStorageService.uploadFile(file, "about/");

    // Get the file URL
    String imageUrl = fileStorageService.getFileUrl(fileKey);

    // Return response
    Map<String, String> response = new HashMap<>();
    response.put("imageUrl", imageUrl);
    response.put("fileKey", fileKey);
    response.put("message", "About story image uploaded successfully");

    return ResponseEntity.ok(response);
}
}