package com.sheshape.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LiveSessionDto {
    private Long id;
    private Long trainerId;
    private String trainerName;
    private String trainerProfilePicture;
    private String sessionTitle;
    private String streamKey;
    private String status;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer viewerCount;
}