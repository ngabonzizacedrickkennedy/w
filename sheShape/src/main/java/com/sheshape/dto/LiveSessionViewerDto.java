package com.sheshape.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LiveSessionViewerDto {
    private Long id;
    private String email;
    private String fullName;
    private String profilePicture;
}