package com.sheshape.controller;

import com.sheshape.dto.ContactTrainerDto;
import com.sheshape.dto.UserDto;
import com.sheshape.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/trainers")
@RequiredArgsConstructor
public class TrainerController {

    private final UserService userService;
    private final JavaMailSender mailSender;

    /**
     * Contact a trainer by ID
     * POST /api/trainers/{id}/contact
     */
    @PostMapping("/{id}/contact")
    public ResponseEntity<Map<String, Object>> contactTrainer(
            @PathVariable Long id,
            @Valid @RequestBody ContactTrainerDto contactDto) {

        // Get trainer details
        UserDto trainer = userService.getPublicTrainerById(id);

        // Send email to trainer
        SimpleMailMessage messageToTrainer = new SimpleMailMessage();
        messageToTrainer.setFrom(contactDto.getEmail());
        messageToTrainer.setTo(trainer.getEmail());
        messageToTrainer.setSubject("SheShape - New Message: " + contactDto.getSubject());
        messageToTrainer.setText(
                "You have received a new message through SheShape:\n\n" +
                        "From: " + contactDto.getName() + " (" + contactDto.getEmail() + ")\n" +
                        "Subject: " + contactDto.getSubject() + "\n\n" +
                        "Message:\n" + contactDto.getMessage() + "\n\n" +
                        "---\n" +
                        "This message was sent via SheShape contact form.\n" +
                        "Reply directly to this email to respond to the sender."
        );

        mailSender.send(messageToTrainer);

        // Send confirmation email to sender
        SimpleMailMessage confirmationMessage = new SimpleMailMessage();
        confirmationMessage.setFrom("noreply@sheshape.com");
        confirmationMessage.setTo(contactDto.getEmail());
        confirmationMessage.setSubject("Message Sent to " + trainer.getUsername());
        confirmationMessage.setText(
                "Dear " + contactDto.getName() + ",\n\n" +
                        "Your message has been successfully sent to " + trainer.getUsername() + ".\n\n" +
                        "Subject: " + contactDto.getSubject() + "\n\n" +
                        "The trainer will review your message and get back to you soon.\n\n" +
                        "Best regards,\n" +
                        "SheShape Team"
        );

        mailSender.send(confirmationMessage);

        // Return success response
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Your message has been sent successfully to " + trainer.getUsername());

        return ResponseEntity.ok(response);
    }
}