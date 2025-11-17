package com.sheshape.controller;

import com.sheshape.dto.LiveSessionDto;
import com.sheshape.dto.LiveSessionViewerDto;
import com.sheshape.service.LiveSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/live")
@RequiredArgsConstructor
public class LiveSessionController {
    
    private final LiveSessionService liveSessionService;
    
    @PostMapping("/start")
    @PreAuthorize("hasRole('TRAINER')")
    public ResponseEntity<LiveSessionDto> startLiveSession(@RequestParam String sessionTitle) {
        return ResponseEntity.ok(liveSessionService.startLiveSession(sessionTitle));
    }
    
    @PostMapping("/end/{sessionId}")
    @PreAuthorize("hasRole('TRAINER')")
    public ResponseEntity<Void> endLiveSession(@PathVariable Long sessionId) {
        liveSessionService.endLiveSession(sessionId);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/all")
    public ResponseEntity<List<LiveSessionDto>> getAllLiveSessions() {
        return ResponseEntity.ok(liveSessionService.getAllLiveSessions());
    }
    
    @GetMapping("/my-session")
    @PreAuthorize("hasRole('TRAINER')")
    public ResponseEntity<LiveSessionDto> getCurrentTrainerSession() {
        LiveSessionDto session = liveSessionService.getCurrentTrainerSession();
        if (session == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(session);
    }
    
    @PostMapping("/{sessionId}/join")
    public ResponseEntity<Void> joinSession(@PathVariable Long sessionId) {
        liveSessionService.joinSession(sessionId);
        return ResponseEntity.ok().build();
    }
    
    @PostMapping("/{sessionId}/leave")
    public ResponseEntity<Void> leaveSession(@PathVariable Long sessionId) {
        liveSessionService.leaveSession(sessionId);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/{sessionId}/viewers")
    @PreAuthorize("hasRole('TRAINER')")
    public ResponseEntity<List<LiveSessionViewerDto>> getSessionViewers(@PathVariable Long sessionId) {
        return ResponseEntity.ok(liveSessionService.getSessionViewers(sessionId));
    }
}