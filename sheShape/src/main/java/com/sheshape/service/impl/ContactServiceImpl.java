package com.sheshape.service.impl;

import com.sheshape.dto.ContactFormDto;
import com.sheshape.dto.ContactMessageDto;
import com.sheshape.dto.FAQDto;
import com.sheshape.model.ContactMessage;
import com.sheshape.model.FAQ;
import com.sheshape.repository.ContactMessageRepository;
import com.sheshape.repository.FAQRepository;
import com.sheshape.service.ContactService;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ContactServiceImpl implements ContactService {

    private final JavaMailSender mailSender;
    private final FAQRepository faqRepository;
    private final ContactMessageRepository contactMessageRepository;
    private final String supportEmail = "support@sheshape.com";

    @Override
    public void processContactForm(ContactFormDto contactForm) {
        // Save message to database
        ContactMessage message = new ContactMessage();
        message.setName(contactForm.getName());
        message.setEmail(contactForm.getEmail());
        message.setSubject(contactForm.getSubject());
        message.setMessage(contactForm.getMessage());
        message.setIsRead(false);
        contactMessageRepository.save(message);
        
        // Send email notification to admin
        SimpleMailMessage emailMessage = new SimpleMailMessage();
        emailMessage.setFrom(contactForm.getEmail());
        emailMessage.setTo(supportEmail);
        emailMessage.setSubject("SheShape Contact Form: " + contactForm.getSubject());
        emailMessage.setText(
            "Name: " + contactForm.getName() + "\n" +
            "Email: " + contactForm.getEmail() + "\n\n" +
            "Message: \n" + contactForm.getMessage()
        );
        mailSender.send(emailMessage);

        // Send confirmation email to user
        SimpleMailMessage confirmationMessage = new SimpleMailMessage();
        confirmationMessage.setFrom(supportEmail);
        confirmationMessage.setTo(contactForm.getEmail());
        confirmationMessage.setSubject("Thank you for contacting SheShape");
        confirmationMessage.setText(
            "Dear " + contactForm.getName() + ",\n\n" +
            "Thank you for contacting SheShape. " +
            "We have received your message and will get back to you as soon as possible.\n\n" +
            "Your message: \n" + contactForm.getMessage() + "\n\n" +
            "Best regards,\n" +
            "The SheShape Team"
        );
        mailSender.send(confirmationMessage);
    }

    @Override
    public List<ContactMessageDto> getAllMessages() {
        return contactMessageRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::convertMessageToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<ContactMessageDto> getUnreadMessages() {
        return contactMessageRepository.findByIsReadOrderByCreatedAtDesc(false).stream()
                .map(this::convertMessageToDto)
                .collect(Collectors.toList());
    }

    @Override
    public ContactMessageDto markMessageAsRead(Long messageId) {
        ContactMessage message = contactMessageRepository.findById(messageId)
                .orElseThrow(() -> new RuntimeException("Message not found"));
        message.markAsRead();
        contactMessageRepository.save(message);
        return convertMessageToDto(message);
    }

    @Override
    public Long getUnreadCount() {
        return contactMessageRepository.countByIsRead(false);
    }

    @Override
    public List<FAQDto> getAllFAQs() {
        return faqRepository.findAll().stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<FAQDto> getFAQsByCategory(String category) {
        return faqRepository.findByCategory(category).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    private ContactMessageDto convertMessageToDto(ContactMessage message) {
        ContactMessageDto dto = new ContactMessageDto();
        dto.setId(message.getId());
        dto.setName(message.getName());
        dto.setEmail(message.getEmail());
        dto.setSubject(message.getSubject());
        dto.setMessage(message.getMessage());
        dto.setIsRead(message.getIsRead());
        dto.setCreatedAt(message.getCreatedAt());
        dto.setReadAt(message.getReadAt());
        return dto;
    }

    private FAQDto convertToDto(FAQ faq) {
        FAQDto dto = new FAQDto();
        dto.setId(faq.getId());
        dto.setQuestion(faq.getQuestion());
        dto.setAnswer(faq.getAnswer());
        dto.setCategory(faq.getCategory());
        return dto;
    }
}