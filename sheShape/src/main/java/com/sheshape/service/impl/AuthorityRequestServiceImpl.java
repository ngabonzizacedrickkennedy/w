package com.sheshape.service.impl;

import com.sheshape.dto.AuthorityRequestDTO;
import com.sheshape.dto.CreateAuthorityRequestDTO;
import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.Authority;
import com.sheshape.model.AuthorityRequest;
import com.sheshape.model.User;
import com.sheshape.repository.AuthorityRepository;
import com.sheshape.repository.AuthorityRequestRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.service.AuthorityRequestService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthorityRequestServiceImpl implements AuthorityRequestService {

    private final AuthorityRequestRepository authorityRequestRepository;
    private final UserRepository userRepository;
    private final AuthorityRepository authorityRepository;
    
    @Override
    @Transactional
    public AuthorityRequestDTO createRequest(Long userId, CreateAuthorityRequestDTO dto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        // Check if user already has pending request
        authorityRequestRepository.findByUserIdAndStatus(userId, AuthorityRequest.RequestStatus.PENDING)
            .ifPresent(req -> {
                throw new BadRequestException("You already have a pending authority request");
            });
        
        // Validate requested role
        AuthorityRequest.RequestedRole requestedRole;
        try {
            requestedRole = AuthorityRequest.RequestedRole.valueOf(dto.getRequestedRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid role: " + dto.getRequestedRole());
        }
        
        // Validate required fields based on role
        if (requestedRole == AuthorityRequest.RequestedRole.NUTRITIONIST) {
            if (dto.getCertificateUrl() == null || dto.getCertificateUrl().isEmpty()) {
                throw new BadRequestException("Certificate is mandatory for nutritionist role");
            }
        }
        
        AuthorityRequest request = new AuthorityRequest();
        request.setUser(user);
        request.setRequestedRole(requestedRole);
        request.setExperience(dto.getExperience());
        request.setCertificateUrl(dto.getCertificateUrl());
        request.setFitnessImageUrl(dto.getFitnessImageUrl());
        request.setWorkoutVideoUrl(dto.getWorkoutVideoUrl());
        request.setWorkLinks(dto.getWorkLinks());
        request.setStatus(AuthorityRequest.RequestStatus.PENDING);
        
        AuthorityRequest saved = authorityRequestRepository.save(request);
        
        // Update user flag
        user.setAuthorityRequestSubmitted(true);
        userRepository.save(user);
        
        log.info("Authority request created for user {} requesting {}", userId, requestedRole);
        
        return new AuthorityRequestDTO(saved);
    }
    
    @Override
    public List<AuthorityRequestDTO> getAllPendingRequests() {
        return authorityRequestRepository.findByStatus(AuthorityRequest.RequestStatus.PENDING)
            .stream()
            .map(AuthorityRequestDTO::new)
            .collect(Collectors.toList());
    }
    
    @Override
    public List<AuthorityRequestDTO> getAllRequests() {
        return authorityRequestRepository.findAll()
            .stream()
            .map(AuthorityRequestDTO::new)
            .collect(Collectors.toList());
    }
    
    @Override
    @Transactional
    public AuthorityRequestDTO approveRequest(Long requestId, Long adminId) {
        AuthorityRequest request = authorityRequestRepository.findById(requestId)
            .orElseThrow(() -> new ResourceNotFoundException("Authority request not found"));
        
        if (request.getStatus() != AuthorityRequest.RequestStatus.PENDING) {
            throw new BadRequestException("Only pending requests can be approved");
        }
        
        User user = request.getUser();
        
        // Update user role
        User.Role newRole = request.getRequestedRole() == AuthorityRequest.RequestedRole.TRAINER 
            ? User.Role.TRAINER 
            : User.Role.NUTRITIONIST;
        
        user.setRole(newRole);
        
        // Update authorities
        Set<Authority> authorities = new HashSet<>();
        String roleName = "ROLE_" + newRole.name();
        
        Authority roleAuthority = authorityRepository.findByName(roleName)
            .orElseGet(() -> {
                Authority newAuthority = new Authority(roleName);
                return authorityRepository.save(newAuthority);
            });
        
        authorities.add(roleAuthority);
        user.setAuthorities(authorities);
        
        userRepository.save(user);
        
        // Update request status
        request.setStatus(AuthorityRequest.RequestStatus.APPROVED);
        request.setReviewedAt(LocalDateTime.now());
        request.setReviewedBy(adminId);
        
        AuthorityRequest updated = authorityRequestRepository.save(request);
        
        log.info("Authority request {} approved by admin {}", requestId, adminId);
        
        return new AuthorityRequestDTO(updated);
    }
    
    @Override
    @Transactional
    public AuthorityRequestDTO rejectRequest(Long requestId, Long adminId, String comment) {
        AuthorityRequest request = authorityRequestRepository.findById(requestId)
            .orElseThrow(() -> new ResourceNotFoundException("Authority request not found"));
        
        if (request.getStatus() != AuthorityRequest.RequestStatus.PENDING) {
            throw new BadRequestException("Only pending requests can be rejected");
        }
        
        request.setStatus(AuthorityRequest.RequestStatus.REJECTED);
        request.setReviewedAt(LocalDateTime.now());
        request.setReviewedBy(adminId);
        request.setAdminComment(comment);
        
        // Reset user flag
        User user = request.getUser();
        user.setAuthorityRequestSubmitted(false);
        userRepository.save(user);
        
        AuthorityRequest updated = authorityRequestRepository.save(request);
        
        log.info("Authority request {} rejected by admin {}", requestId, adminId);
        
        return new AuthorityRequestDTO(updated);
    }
    
    @Override
    public AuthorityRequestDTO getUserPendingRequest(Long userId) {
        return authorityRequestRepository.findByUserIdAndStatus(userId, AuthorityRequest.RequestStatus.PENDING)
            .map(AuthorityRequestDTO::new)
            .orElse(null);
    }
}