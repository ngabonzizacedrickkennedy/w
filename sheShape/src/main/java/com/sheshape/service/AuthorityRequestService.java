package com.sheshape.service;

import com.sheshape.dto.AuthorityRequestDTO;
import com.sheshape.dto.CreateAuthorityRequestDTO;

import java.util.List;

public interface AuthorityRequestService {
    AuthorityRequestDTO createRequest(Long userId, CreateAuthorityRequestDTO request);
    List<AuthorityRequestDTO> getAllPendingRequests();
    List<AuthorityRequestDTO> getAllRequests();
    AuthorityRequestDTO approveRequest(Long requestId, Long adminId);
    AuthorityRequestDTO rejectRequest(Long requestId, Long adminId, String comment);
    AuthorityRequestDTO getUserPendingRequest(Long userId);
}