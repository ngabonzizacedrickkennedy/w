package com.sheshape.repository;

import com.sheshape.model.AuthorityRequest;
import com.sheshape.model.AuthorityRequest.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AuthorityRequestRepository extends JpaRepository<AuthorityRequest, Long> {
    List<AuthorityRequest> findByStatus(RequestStatus status);
    List<AuthorityRequest> findByUserId(Long userId);
    Optional<AuthorityRequest> findByUserIdAndStatus(Long userId, RequestStatus status);
}