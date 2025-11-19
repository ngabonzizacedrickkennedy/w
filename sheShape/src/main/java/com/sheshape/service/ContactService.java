package com.sheshape.service;

import com.sheshape.dto.ContactFormDto;
import com.sheshape.dto.ContactMessageDto;
import com.sheshape.dto.FAQDto;

import java.util.List;

public interface ContactService {
    void processContactForm(ContactFormDto contactForm);
    List<FAQDto> getAllFAQs();
    List<FAQDto> getFAQsByCategory(String category);
    
    // New methods
    List<ContactMessageDto> getAllMessages();
    List<ContactMessageDto> getUnreadMessages();
    ContactMessageDto markMessageAsRead(Long messageId);
    Long getUnreadCount();
}